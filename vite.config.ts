import { defineConfig, loadEnv, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { readFileSync } from "node:fs"
import path from "node:path"

function localApiDevPlugin(mode: string): Plugin {
  return {
    name: "local-api-dev",
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), "")
      if (env.GUESTS_PASSCODE && !process.env.GUESTS_PASSCODE) {
        process.env.GUESTS_PASSCODE = env.GUESTS_PASSCODE
      }
      if (env.GUESTS_SESSION_SECRET && !process.env.GUESTS_SESSION_SECRET) {
        process.env.GUESTS_SESSION_SECRET = env.GUESTS_SESSION_SECRET
      }

      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url || "/"
        if (!rawUrl.startsWith("/api/guests")) {
          return next()
        }

        try {
          const freshEnv = loadEnv(mode, process.cwd(), "")
          if (freshEnv.GUESTS_PASSCODE) {
            process.env.GUESTS_PASSCODE = freshEnv.GUESTS_PASSCODE
          }
          if (freshEnv.GUESTS_SESSION_SECRET) {
            process.env.GUESTS_SESSION_SECRET = freshEnv.GUESTS_SESSION_SECRET
          }

          const mod = await server.ssrLoadModule("/api/guests.ts")
          const method = (req.method || "GET").toUpperCase()
          const handler = mod[method] as ((request: Request) => Promise<Response>) | undefined
          if (!handler) {
            res.statusCode = 405
            res.end("Method Not Allowed")
            return
          }

          const chunks: Buffer[] = []
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
          }
          const body = chunks.length > 0 ? Buffer.concat(chunks) : undefined

          const headers = new Headers()
          for (const [k, v] of Object.entries(req.headers)) {
            if (typeof v === "string") headers.set(k, v)
            else if (Array.isArray(v)) headers.set(k, v.join(", "))
          }

          const fullUrl = `http://${req.headers.host || "localhost:5173"}${rawUrl}`
          const webReq = new Request(fullUrl, {
            method,
            headers,
            body: method === "GET" || method === "HEAD" ? undefined : body,
          })

          const webRes = await handler(webReq)
          res.statusCode = webRes.status
          webRes.headers.forEach((value, key) => {
            res.setHeader(key, value)
          })
          const out = Buffer.from(await webRes.arrayBuffer())
          res.end(out)
        } catch (err) {
          next(err as Error)
        }
      })
    },
    transformIndexHtml(html, ctx) {
      const reqUrl = ctx.originalUrl || ""
      const url = new URL(reqUrl, "http://localhost")
      const pathMatch = url.pathname.match(/^\/invite\/([^/]+)\/?$/i)
      const code =
        url.searchParams.get("code") ??
        url.searchParams.get("g") ??
        (pathMatch ? decodeURIComponent(pathMatch[1]) : null)
      if (!code) return html

      try {
        const raw = readFileSync(path.join(process.cwd(), "src/data/guests.json"), "utf8")
        const list = JSON.parse(raw) as Array<{ id: string; name: string }>
        const found = list.find(
          (g) => String(g.id).trim().toLowerCase() === code.trim().toLowerCase(),
        )
        if (!found) return html
        const safeJson = JSON.stringify(found.name)
          .replace(/</g, "\\u003c")
          .replace(/>/g, "\\u003e")
          .replace(/&/g, "\\u0026")
        return html.replace(
          "</head>",
          `    <script>window.__INVITE_GUEST__ = ${safeJson};</script>\n  </head>`,
        )
      } catch {
        return html
      }
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localApiDevPlugin(mode)],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    host: true,
    allowedHosts: true,
  },
  preview: {
    host: true,
    allowedHosts: true,
  },
}))
