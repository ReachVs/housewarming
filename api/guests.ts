import {
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

interface GuestRecord {
  id: string
  name: string
}

const HTTP_COOKIE_NAME = "hw_guests_session"
const HTTPS_COOKIE_NAME = "__Host-hw_guests_session"
const SESSION_TTL_SECONDS = 60 * 60 * 12 // 12 hours
const MAX_FAILED_ATTEMPTS = 5
const LOCKOUT_MS = 5 * 60 * 1000 // 5 minutes
const MAX_BODY_BYTES = 2048
const MAX_PASSCODE_LENGTH = 256
const MAX_TRACKED_IPS = 2000

interface RateLimitEntry {
  failures: number
  lockedUntil: number
}

const rateLimitByIp = new Map<string, RateLimitEntry>()
const revokedJtis = new Map<string, number>() // jti -> exp (unix seconds)

function loadGuests(): GuestRecord[] {
  const raw = readFileSync(join(process.cwd(), "src/data/guests.json"), "utf8")
  const parsed = JSON.parse(raw) as GuestRecord[]
  return parsed.map((g) => ({
    id: String(g.id).trim(),
    name: String(g.name).trim(),
  }))
}

function getPasscode(): string | null {
  const raw = process.env.GUESTS_PASSCODE?.trim()
  return raw && raw.length > 0 ? raw : null
}

function getSigningSecret(passcode: string): Buffer {
  const explicit = process.env.GUESTS_SESSION_SECRET?.trim()
  if (explicit && explicit.length >= 32) {
    return createHash("sha256").update(`hw-session-key::${explicit}`, "utf8").digest()
  }
  return createHash("sha256").update(`hw-session-key::${passcode}`, "utf8").digest()
}

function derivePasscodeKey(value: string, salt: Buffer): Buffer {
  return scryptSync(value, salt, 32, { N: 16384, r: 8, p: 1 })
}

function safeComparePasscode(input: string, expected: string): boolean {
  const salt = createHash("sha256").update("hw-guests-passcode-v1", "utf8").digest()
  const a = derivePasscodeKey(input, salt)
  const b = derivePasscodeKey(expected, salt)
  return timingSafeEqual(a, b)
}

interface SessionPayload {
  v: 1
  jti: string
  iat: number
  exp: number
}

function createSessionToken(secret: Buffer): string {
  const now = Math.floor(Date.now() / 1000)
  const payloadObj: SessionPayload = {
    v: 1,
    jti: randomBytes(16).toString("hex"),
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  }
  const payload = Buffer.from(JSON.stringify(payloadObj), "utf8").toString("base64url")
  const sig = createHmac("sha256", secret).update(payload).digest("base64url")
  return `${payload}.${sig}`
}

function verifySessionToken(token: string, secret: Buffer): SessionPayload | null {
  const parts = token.split(".")
  if (parts.length !== 2) return null
  const [payload, sig] = parts
  if (!payload || !sig) return null

  const expectedSig = createHmac("sha256", secret).update(payload).digest("base64url")
  const sigBuf = Buffer.from(sig, "utf8")
  const expBuf = Buffer.from(expectedSig, "utf8")
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as Partial<SessionPayload>
    const now = Math.floor(Date.now() / 1000)
    if (
      parsed.v !== 1 ||
      typeof parsed.jti !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= now
    ) {
      return null
    }
    if (revokedJtis.has(parsed.jti)) return null
    return parsed as SessionPayload
  } catch {
    return null
  }
}

function pruneMaps(): void {
  const nowMs = Date.now()
  if (rateLimitByIp.size > MAX_TRACKED_IPS) {
    for (const [ip, entry] of rateLimitByIp) {
      if (entry.lockedUntil > 0 && entry.lockedUntil <= nowMs) {
        rateLimitByIp.delete(ip)
      }
    }
    if (rateLimitByIp.size > MAX_TRACKED_IPS) {
      rateLimitByIp.clear()
    }
  }
  const nowSec = Math.floor(nowMs / 1000)
  for (const [jti, exp] of revokedJtis) {
    if (exp <= nowSec) revokedJtis.delete(jti)
  }
}

function parseCookie(header: string | null, name: string): string | null {
  if (!header) return null
  for (const part of header.split(";")) {
    const idx = part.indexOf("=")
    if (idx === -1) continue
    const key = part.slice(0, idx).trim()
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim())
      } catch {
        return null
      }
    }
  }
  return null
}

function isSecureRequest(request: Request): boolean {
  const proto = request.headers.get("x-forwarded-proto")
  if (proto) return proto.split(",")[0].trim() === "https"
  try {
    return new URL(request.url).protocol === "https:"
  } catch {
    return process.env.NODE_ENV === "production"
  }
}

function getCookieName(secure: boolean): string {
  return secure ? HTTPS_COOKIE_NAME : HTTP_COOKIE_NAME
}

function buildSessionCookie(value: string, maxAge: number, secure: boolean): string {
  const name = getCookieName(secure)
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${maxAge}`,
  ]
  if (secure) attrs.push("Secure")
  return attrs.join("; ")
}

function getExpectedOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0].trim()
  const host = forwardedHost || request.headers.get("host")?.trim()
  const proto = isSecureRequest(request) ? "https" : "http"
  if (host) return `${proto}://${host}`
  return new URL(request.url).origin
}

/**
 * Verifies same-origin for state-changing requests (POST/DELETE) to mitigate CSRF.
 */
function isValidSameOrigin(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site")
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false
  }

  const origin = request.headers.get("origin")
  const expected = getExpectedOrigin(request)
  if (origin) {
    return origin === expected
  }

  const referer = request.headers.get("referer")
  if (referer) {
    try {
      return new URL(referer).origin === expected
    } catch {
      return false
    }
  }

  return true
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0].trim()
  return request.headers.get("x-real-ip")?.trim() || "unknown"
}

function jsonResponse(
  body: unknown,
  status: number,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store, no-cache, must-revalidate, private",
      pragma: "no-cache",
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
      "referrer-policy": "no-referrer",
      "x-robots-tag": "noindex, nofollow, noarchive",
      ...extraHeaders,
    },
  })
}

export async function GET(request: Request): Promise<Response> {
  pruneMaps()
  const passcode = getPasscode()
  if (!passcode) {
    return jsonResponse(
      {
        authenticated: false,
        configured: false,
        error: "Server passcode is not configured. Set GUESTS_PASSCODE in Vercel environment variables.",
      },
      503,
    )
  }

  const secure = isSecureRequest(request)
  const secret = getSigningSecret(passcode)
  const token = parseCookie(request.headers.get("cookie"), getCookieName(secure))
  if (!token || !verifySessionToken(token, secret)) {
    return jsonResponse({ authenticated: false, configured: true }, 401)
  }

  try {
    const guests = loadGuests()
    return jsonResponse({ authenticated: true, configured: true, guests }, 200)
  } catch {
    return jsonResponse({ error: "Failed to load guest list" }, 500)
  }
}

export async function POST(request: Request): Promise<Response> {
  pruneMaps()

  if (!isValidSameOrigin(request)) {
    return jsonResponse({ authenticated: false, error: "Forbidden origin" }, 403)
  }

  const contentType = request.headers.get("content-type") || ""
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonResponse({ authenticated: false, error: "Unsupported media type" }, 415)
  }

  const passcode = getPasscode()
  if (!passcode) {
    return jsonResponse(
      {
        authenticated: false,
        configured: false,
        error: "Server passcode is not configured. Set GUESTS_PASSCODE in Vercel environment variables.",
      },
      503,
    )
  }

  const ip = getClientIp(request)
  const now = Date.now()
  const entry = rateLimitByIp.get(ip)
  if (entry && entry.lockedUntil > now) {
    const retryAfterSec = Math.ceil((entry.lockedUntil - now) / 1000)
    return jsonResponse(
      {
        authenticated: false,
        error: `Too many failed attempts. Please try again in ${retryAfterSec}s.`,
        retryAfterSec,
      },
      429,
      { "retry-after": String(retryAfterSec) },
    )
  }

  let submitted = ""
  try {
    const rawBody = await request.text()
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return jsonResponse({ authenticated: false, error: "Payload too large" }, 413)
    }
    const body = JSON.parse(rawBody) as { passcode?: unknown }
    if (typeof body.passcode !== "string" || body.passcode.length > MAX_PASSCODE_LENGTH) {
      return jsonResponse({ authenticated: false, error: "Invalid passcode format" }, 400)
    }
    submitted = body.passcode.trim()
  } catch {
    return jsonResponse({ authenticated: false, error: "Invalid request body" }, 400)
  }

  if (!submitted || !safeComparePasscode(submitted, passcode)) {
    // Constant-time-ish delay on failure to deter brute-force attempts
    await new Promise((resolve) => setTimeout(resolve, 450))

    const failures = (entry && entry.lockedUntil <= now ? entry.failures : 0) + 1
    const lockedUntil = failures >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0
    rateLimitByIp.set(ip, { failures: lockedUntil ? 0 : failures, lockedUntil })

    if (lockedUntil) {
      const retryAfterSec = Math.ceil(LOCKOUT_MS / 1000)
      return jsonResponse(
        {
          authenticated: false,
          error: "Too many failed attempts. Locked for 5 minutes.",
          retryAfterSec,
        },
        429,
        { "retry-after": String(retryAfterSec) },
      )
    }

    return jsonResponse(
      {
        authenticated: false,
        error: "Incorrect passcode. Please try again.",
      },
      401,
    )
  }

  rateLimitByIp.delete(ip)

  const secure = isSecureRequest(request)
  const secret = getSigningSecret(passcode)
  const token = createSessionToken(secret)
  const cookie = buildSessionCookie(token, SESSION_TTL_SECONDS, secure)

  try {
    const guests = loadGuests()
    return jsonResponse(
      { authenticated: true, configured: true, guests },
      200,
      { "set-cookie": cookie },
    )
  } catch {
    return jsonResponse({ error: "Failed to load guest list" }, 500)
  }
}

export async function DELETE(request: Request): Promise<Response> {
  if (!isValidSameOrigin(request)) {
    return jsonResponse({ authenticated: false, error: "Forbidden origin" }, 403)
  }

  const secure = isSecureRequest(request)
  const passcode = getPasscode()
  if (passcode) {
    const secret = getSigningSecret(passcode)
    const token = parseCookie(request.headers.get("cookie"), getCookieName(secure))
    const session = token ? verifySessionToken(token, secret) : null
    if (session) {
      revokedJtis.set(session.jti, session.exp)
    }
  }

  const cookie = buildSessionCookie("", 0, secure)
  return jsonResponse({ authenticated: false }, 200, { "set-cookie": cookie })
}
