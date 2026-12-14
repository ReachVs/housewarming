import { useEffect, useMemo, useState } from "react"
import {
  buildCustomInviteUrl,
  buildGuestInviteUrl,
  GUESTS,
} from "../utils/guestLookup"

const SENT_STORAGE_KEY = "housewarming_sent_guests_v1"

function loadSentIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(SENT_STORAGE_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set()
  } catch {
    return new Set()
  }
}

export function GuestLinksPage() {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<"all" | "unsent" | "sent">("all")
  const [sentIds, setSentIds] = useState<Set<string>>(() => loadSentIds())
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [customName, setCustomName] = useState("")

  useEffect(() => {
    try {
      window.localStorage.setItem(SENT_STORAGE_KEY, JSON.stringify([...sentIds]))
    } catch {
      // Ignore storage quota errors
    }
  }, [sentIds])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return GUESTS.filter((g) => {
      const isSent = sentIds.has(g.id)
      if (filter === "sent" && !isSent) return false
      if (filter === "unsent" && isSent) return false
      if (!q) return true
      return g.id.toLowerCase().includes(q) || g.name.toLowerCase().includes(q)
    })
  }, [query, filter, sentIds])

  const copyText = async (key: string, text: string, markId?: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement("textarea")
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand("copy")
      document.body.removeChild(ta)
    }
    setCopiedKey(key)
    if (markId) {
      setSentIds((prev) => new Set(prev).add(markId))
    }
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr))
    }, 1800)
  }

  const toggleSent = (id: string) => {
    setSentIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const buildTelegramShare = (url: string, name: string) => {
    const text = `សូមគោរពអញ្ជើញ ${name} ចូលរួមក្នុងពិធីឡើងគេហដ្ឋានថ្មី`
    return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
  }

  const customUrl = customName.trim() ? buildCustomInviteUrl(customName) : ""

  return (
    <div
      className="min-h-dvh w-full px-4 py-8 sm:px-6"
      style={{
        background:
          "linear-gradient(180deg, rgb(251, 247, 239) 0%, rgb(249, 241, 234) 55%, rgb(243, 223, 221) 100%)",
        color: "#6e3b48",
      }}
    >
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Header */}
        <header className="flex flex-col items-center text-center">
          <a
            href="/"
            className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#a77a26]/35 bg-white/70 px-3.5 py-1 text-xs font-medium text-[#6e3b48] transition hover:bg-white"
          >
            ← ត្រឡប់ទៅធៀបអញ្ជើញ / Back to Invitation
          </a>
          <h1
            className="text-2xl sm:text-3xl"
            style={{ fontFamily: "Moul, serif", color: "#94661c" }}
          >
            បញ្ជីតំណភ្ជាប់ភ្ញៀវកិត្តិយស
          </h1>
          <p className="mt-1 text-xs opacity-80 sm:text-sm">
            Guest Invite Links Manager · Sent {sentIds.size} / {GUESTS.length}
          </p>
        </header>

        {/* Quick Custom Guest Link Generator */}
        <section className="rounded-2xl border border-[#a77a26]/30 bg-white/75 p-4 shadow-sm backdrop-blur-sm">
          <h2 className="text-sm font-semibold text-[#94661c]">
            បង្កើតតំណភ្ជាប់ភ្លាមៗ / Quick Custom Guest Link
          </h2>
          <p className="mt-0.5 text-xs opacity-75">
            Type any guest name to generate an instant personalized link without editing code:
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="ឧ. លោក សុខា និងភរិយា"
              className="flex-1 rounded-xl border border-[#a77a26]/30 bg-white px-3.5 py-2 text-sm text-[#6e3b48] placeholder:text-[#6e3b48]/45 focus:border-[#a77a26] focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!customUrl}
                onClick={() => customUrl && void copyText("custom", customUrl)}
                className="cursor-pointer rounded-xl bg-[#a77a26] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#94661c] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {copiedKey === "custom" ? "✓ Copied!" : "Copy Link"}
              </button>
              {customUrl && (
                <a
                  href={buildTelegramShare(customUrl, customName.trim())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-xl border border-[#a77a26]/40 bg-[#fbf7ef] px-3.5 py-2 text-xs font-semibold text-[#6e3b48] transition hover:bg-white"
                >
                  Telegram
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Search & Filter */}
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ស្វែងរកឈ្មោះ ឬ លេខកូដ... / Search name or ID"
            className="w-full rounded-xl border border-[#a77a26]/30 bg-white/85 px-3.5 py-2 text-sm text-[#6e3b48] placeholder:text-[#6e3b48]/45 focus:border-[#a77a26] focus:outline-none sm:max-w-xs"
          />
          <div className="inline-flex rounded-xl border border-[#a77a26]/25 bg-white/70 p-1 text-xs font-semibold">
            {(["all", "unsent", "sent"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 capitalize transition ${
                  filter === tab
                    ? "bg-[#a77a26] text-white shadow-xs"
                    : "text-[#6e3b48] hover:bg-[#fbf7ef]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </section>

        {/* Guest List */}
        <section className="space-y-2.5">
          {filtered.map((guest) => {
            const url = buildGuestInviteUrl(guest.id)
            const isSent = sentIds.has(guest.id)
            const isCopied = copiedKey === guest.id

            return (
              <div
                key={guest.id}
                className={`flex flex-col gap-3 rounded-2xl border p-4 shadow-xs transition sm:flex-row sm:items-center sm:justify-between ${
                  isSent
                    ? "border-[#a77a26]/20 bg-white/55 opacity-85"
                    : "border-[#a77a26]/30 bg-white/85"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#a77a26]/15 px-2 py-0.5 text-[11px] font-bold text-[#94661c]">
                      #{guest.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSent(guest.id)}
                      className={`cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                        isSent
                          ? "bg-emerald-700/15 text-emerald-800"
                          : "bg-[#6e3b48]/10 text-[#6e3b48]/70 hover:bg-[#6e3b48]/20"
                      }`}
                    >
                      {isSent ? "✓ Sent" : "Mark sent"}
                    </button>
                  </div>
                  <p className="mt-1.5 truncate text-base font-semibold text-[#6e3b48]">
                    {guest.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#6e3b48]/60">{url}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void copyText(guest.id, url, guest.id)}
                    className="cursor-pointer rounded-xl bg-[#a77a26] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#94661c] active:scale-95"
                  >
                    {isCopied ? "✓ Copied!" : "Copy Link"}
                  </button>
                  <a
                    href={buildTelegramShare(url, guest.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setSentIds((prev) => new Set(prev).add(guest.id))}
                    className="rounded-xl border border-[#a77a26]/35 bg-[#fbf7ef] px-3 py-2 text-xs font-semibold text-[#6e3b48] transition hover:bg-white"
                  >
                    Telegram
                  </a>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-[#6e3b48]/20 bg-white px-3 py-2 text-xs font-medium text-[#6e3b48] transition hover:bg-[#fbf7ef]"
                  >
                    Preview
                  </a>
                </div>
              </div>
            )
          })}

          {filtered.length === 0 && (
            <p className="py-10 text-center text-sm opacity-70">No guests match your filter.</p>
          )}
        </section>

        <footer className="pb-6 pt-2 text-center text-xs opacity-65">
          Edit <code className="rounded bg-white/70 px-1.5 py-0.5">src/data/guests.json</code> to
          add your 100+ guests, then push to Vercel.
        </footer>
      </div>
    </div>
  )
}
