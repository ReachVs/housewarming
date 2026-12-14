import { readFileSync } from "node:fs"
import { join } from "node:path"

interface GuestRecord {
  id: string
  name: string
}

const SITE_NAME = "ពិធីឡើងគេហដ្ឋានថ្មី"
const DEFAULT_TITLE = "ពិធីឡើងគេហដ្ឋានថ្មី"
const DEFAULT_DESCRIPTION = "សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយស — ថ្ងៃសុក្រ ទី២៥ ខែធ្នូ ឆ្នាំ២០២៦"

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

function resolveGuestName(url: URL): string | null {
  const pathMatch = url.pathname.match(/^\/invite\/([^/]+)\/?$/i)
  const code =
    url.searchParams.get("code") ??
    url.searchParams.get("g") ??
    (pathMatch ? decodeURIComponent(pathMatch[1]) : null)

  if (code) {
    const matched = GUEST_BY_ID.get(code.trim().toLowerCase())
    if (matched) return matched
  }

  const direct = url.searchParams.get("guest")?.trim()
  if (direct) return direct.slice(0, 140)

  return null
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
    const url = new URL(request.url)
    const origin = getOrigin(request, url)
    const guestName = resolveGuestName(url)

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
      html = html.replace(
        "</head>",
        `    <script>window.__INVITE_GUEST__ = ${safeJson};</script>\n  </head>`,
      )
    }

    return new Response(html, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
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
