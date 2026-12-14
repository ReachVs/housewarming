import { readFileSync } from "node:fs"
import { join } from "node:path"

interface GuestRecord {
  id: string
  name: string
}

const SITE_NAME = "ពិធីឡើងគេហដ្ឋានថ្មី"
const DEFAULT_TITLE = "ពិធីឡើងគេហដ្ឋានថ្មី"
const DEFAULT_DESCRIPTION = "សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយស — ថ្ងៃចន្ទ ទី៨ ខែមីនា ឆ្នាំ២០២៧"
const INVITE_RATE_WINDOW_MS = 60 * 1000
const INVITE_MAX_REQ_PER_WINDOW = 60
const INVITE_MAX_TRACKED_IPS = 4000

const inviteRateByIp = new Map<string, { count: number; resetAt: number }>()

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0].trim()
  return request.headers.get("x-real-ip")?.trim() || "unknown"
}

function checkInviteRateLimit(ip: string): number | null {
  const now = Date.now()
  if (inviteRateByIp.size > INVITE_MAX_TRACKED_IPS) {
    for (const [k, v] of inviteRateByIp) {
      if (v.resetAt <= now) inviteRateByIp.delete(k)
    }
    if (inviteRateByIp.size > INVITE_MAX_TRACKED_IPS) inviteRateByIp.clear()
  }
  const existing = inviteRateByIp.get(ip)
  if (!existing || existing.resetAt <= now) {
    inviteRateByIp.set(ip, { count: 1, resetAt: now + INVITE_RATE_WINDOW_MS })
    return null
  }
  existing.count += 1
  if (existing.count > INVITE_MAX_REQ_PER_WINDOW) {
    return Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
  }
  return null
}

function loadGuestMap(): Map<string, string> {
  try {
    const raw = readFileSync(join(process.cwd(), "src/data/guests.json"), "utf8")
    const list = JSON.parse(raw) as GuestRecord[]
    return new Map(list.map((g) => [String(g.id).trim().toLowerCase(), String(g.name)]))
  } catch {
    return new Map()
  }
}

const GUEST_BY_ID = loadGuestMap()

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

interface GuestResolution {
  guestName: string | null
  matchedId: string | null
  redirectToId: string | null
  notFound: boolean
}

const LAST_INVITE_STORAGE_KEY = "hw_last_invite_id"

function resolveGuest(url: URL): GuestResolution {
  const pathMatch = url.pathname.match(/^\/invite\/([^/]+)\/?$/i)
  let pathCode: string | null = null
  if (pathMatch) {
    try {
      pathCode = decodeURIComponent(pathMatch[1])
    } catch {
      return { guestName: null, matchedId: null, redirectToId: null, notFound: true }
    }
  }

  const code = url.searchParams.get("code") ?? url.searchParams.get("g") ?? pathCode

  if (code !== null) {
    const normalized = code.trim().toLowerCase()
    const matched = normalized ? GUEST_BY_ID.get(normalized) : undefined
    if (matched) {
      return { guestName: matched, matchedId: normalized, redirectToId: null, notFound: false }
    }

    // Auto-fix leading-zero typos for numeric guest IDs (e.g. /invite/6 -> /invite/006)
    if (/^\d{1,3}$/.test(normalized)) {
      const padded = normalized.padStart(3, "0")
      if (GUEST_BY_ID.has(padded)) {
        return { guestName: null, matchedId: null, redirectToId: padded, notFound: false }
      }
    }

    return { guestName: null, matchedId: null, redirectToId: null, notFound: true }
  }

  const direct = url.searchParams.get("guest")?.trim()
  if (direct) {
    return {
      guestName: direct.slice(0, 140),
      matchedId: null,
      redirectToId: null,
      notFound: false,
    }
  }

  return { guestName: null, matchedId: null, redirectToId: null, notFound: false }
}

function buildNotFoundResponse(): Response {
  const html = `<!doctype html>
<html lang="km">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>404 — ${escapeHtml(DEFAULT_TITLE)}</title>
  <style>
    body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;font-family:system-ui,-apple-system,sans-serif;background:linear-gradient(180deg,#fbf7ef 0%,#f9f1ea 55%,#f3dfdd 100%);color:#6e3b48;text-align:center}
    main{max-width:420px;width:100%;background:rgba(255,255,255,.86);border:1px solid rgba(167,122,38,.3);border-radius:24px;padding:32px 24px;box-shadow:0 10px 30px rgba(110,59,72,.08)}
    .code{font-size:13px;font-weight:700;letter-spacing:.2em;color:#a77a26;margin:0 0 8px}
    h1{font-size:20px;margin:0 0 10px;color:#94661c;line-height:1.5}
    p{font-size:14px;line-height:1.65;margin:0;opacity:.85}
    a{display:inline-block;margin-top:22px;padding:10px 20px;border-radius:12px;background:#a77a26;color:#fff;text-decoration:none;font-size:14px;font-weight:600}
    a[hidden]{display:none}
    a:hover{background:#94661c}
  </style>
</head>
<body>
  <main>
    <p class="code">404</p>
    <h1>រកមិនឃើញធៀបអញ្ជើញទេ<br />Invitation Not Found</h1>
    <p>តំណភ្ជាប់អញ្ជើញនេះមិនត្រឹមត្រូវ ឬមិនមានក្នុងបញ្ជីទេ។ សូមបើកតំណភ្ជាប់ផ្ទាល់ខ្លួនដែលម្ចាស់កម្មវិធីបានផ្ញើជូន។<br />This invitation link is invalid. Please open the personal link sent by the host.</p>
    <a id="invite-home-link" hidden>ត្រឡប់ទៅធៀបអញ្ជើញរបស់អ្នក / Return to Your Invitation</a>
  </main>
  <script>
    (function(){try{localStorage.removeItem("${LAST_INVITE_STORAGE_KEY}");var id=sessionStorage.getItem("${LAST_INVITE_STORAGE_KEY}");if(id&&/^[a-z0-9_-]{1,32}$/i.test(id)){var a=document.getElementById("invite-home-link");if(a){a.href="/invite/"+encodeURIComponent(id);a.hidden=false;}}}catch(e){}})();
  </script>
</body>
</html>`

  return new Response(html, {
    status: 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, s-maxage=300",
      "x-robots-tag": "noindex, nofollow, noarchive",
      "x-content-type-options": "nosniff",
      "x-frame-options": "SAMEORIGIN",
      "referrer-policy": "strict-origin-when-cross-origin",
      "strict-transport-security": "max-age=31536000; includeSubDomains",
    },
  })
}

function getOrigin(request: Request, url: URL): string {
  const forwardedHost = request.headers.get("x-forwarded-host")
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https"
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`
  }
  return url.origin
}

async function loadIndexHtml(origin: string): Promise<string> {
  try {
    return readFileSync(join(process.cwd(), "dist/index.html"), "utf8")
  } catch {
    const res = await fetch(`${origin}/index.html`)
    return await res.text()
  }
}

export async function GET(request: Request): Promise<Response> {
  try {
    const retryAfter = checkInviteRateLimit(getClientIp(request))
    if (retryAfter !== null) {
      return new Response("Too Many Requests", {
        status: 429,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "retry-after": String(retryAfter),
          "cache-control": "no-store",
        },
      })
    }

    const url = new URL(request.url)
    if (url.search.length > 512) {
      return new Response("URI Too Long", {
        status: 414,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
      })
    }

    const origin = getOrigin(request, url)
    const { guestName, matchedId, redirectToId, notFound } = resolveGuest(url)
    if (redirectToId) {
      return new Response(null, {
        status: 302,
        headers: {
          location: `/invite/${encodeURIComponent(redirectToId)}`,
          "cache-control": "public, s-maxage=3600",
        },
      })
    }
    if (notFound) {
      return buildNotFoundResponse()
    }

    const title = DEFAULT_TITLE
    const description = guestName ? `សូមគោរពអញ្ជើញ ${guestName}` : DEFAULT_DESCRIPTION
    const imageUrl = `${origin}/assets/og-cover.jpg`

    const code = url.searchParams.get("code")
    const shareUrl = code
      ? `${origin}/invite/${encodeURIComponent(code)}`
      : `${origin}${url.pathname === "/api/invite" ? "/" : url.pathname}${url.search}`

    const ogBlock = [
      "<!-- OG_META_START -->",
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
      `<meta property="og:title" content="${escapeHtml(title)}" />`,
      `<meta property="og:description" content="${escapeHtml(description)}" />`,
      `<meta property="og:url" content="${escapeHtml(shareUrl)}" />`,
      `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
      `<meta property="og:image:type" content="image/jpeg" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
      `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
      `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
      "<!-- OG_META_END -->",
    ].join("\n    ")

    const pageTitle = guestName ? `${title} — ${guestName}` : title

    let html = await loadIndexHtml(origin)
    html = html.replace(/<!-- OG_META_START -->[\s\S]*?<!-- OG_META_END -->/, ogBlock)
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(pageTitle)}</title>`)

    if (guestName) {
      const safeJson = JSON.stringify(guestName)
        .replace(/</g, "\\u003c")
        .replace(/>/g, "\\u003e")
        .replace(/&/g, "\\u0026")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029")
      const idAssignment = matchedId
        ? ` window.__INVITE_ID__ = ${JSON.stringify(matchedId)}; try{localStorage.removeItem("${LAST_INVITE_STORAGE_KEY}"); sessionStorage.setItem("${LAST_INVITE_STORAGE_KEY}", ${JSON.stringify(matchedId)});}catch(e){}`
        : ` try{localStorage.removeItem("${LAST_INVITE_STORAGE_KEY}"); sessionStorage.removeItem("${LAST_INVITE_STORAGE_KEY}");}catch(e){}`
      html = html.replace(
        "</head>",
        `    <script>window.__INVITE_GUEST__ = ${safeJson};${idAssignment}</script>\n  </head>`,
      )
    } else {
      html = html.replace(
        "</head>",
        `    <script>(function(){try{var id=sessionStorage.getItem("${LAST_INVITE_STORAGE_KEY}");if(id&&/^[a-z0-9_-]{1,32}$/i.test(id)){window.location.replace("/invite/"+encodeURIComponent(id));}}catch(e){}})();</script>\n  </head>`,
      )
    }

    return new Response(html, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
        "x-content-type-options": "nosniff",
        "x-frame-options": "SAMEORIGIN",
        "referrer-policy": "strict-origin-when-cross-origin",
        "strict-transport-security": "max-age=31536000; includeSubDomains",
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return new Response(`Invite render error: ${message}`, {
      status: 500,
      headers: { "content-type": "text/plain; charset=utf-8" },
    })
  }
}
