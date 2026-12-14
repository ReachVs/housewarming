import { type FormEvent, useEffect, useMemo, useRef, useState } from "react"
import {
  buildCustomInviteUrl,
  buildGuestInviteUrl,
  type GuestEntry,
} from "../utils/guestLookup"
import { getHighlightSegments, searchGuests } from "../utils/guestSearch"

const SENT_STORAGE_KEY = "housewarming_sent_guests_v1"
const IDLE_LOCK_MS = 5 * 60 * 1000 // Auto-lock after 5 minutes of inactivity
const HIDDEN_LOCK_MS = 2 * 60 * 1000 // Auto-lock if tab stays hidden for 2 minutes

type AuthState = "checking" | "locked" | "authenticated" | "unconfigured"
type StatusFilter = "all" | "unsent" | "sent"
type SortMode = "default" | "name" | "unsent-first"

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

function HighlightedText({ text, query }: { text: string; query: string }) {
  const segments = useMemo(() => getHighlightSegments(text, query), [text, query])
  return (
    <>
      {segments.map((seg, idx) =>
        seg.highlighted ? (
          <mark
            key={idx}
            className="rounded bg-[#e8c673]/55 px-0.5 text-[#5b2a37]"
          >
            {seg.text}
          </mark>
        ) : (
          <span key={idx}>{seg.text}</span>
        ),
      )}
    </>
  )
}

export function GuestLinksPage() {
  const [authState, setAuthState] = useState<AuthState>("checking")
  const [guests, setGuests] = useState<GuestEntry[]>([])
  const [passcode, setPasscode] = useState("")
  const [showPasscode, setShowPasscode] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<StatusFilter>("all")
  const [sortMode, setSortMode] = useState<SortMode>("default")
  const [sentIds, setSentIds] = useState<Set<string>>(() => loadSentIds())
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [customName, setCustomName] = useState("")

  const searchInputRef = useRef<HTMLInputElement>(null)
  const passcodeInputRef = useRef<HTMLInputElement>(null)

  // Ensure search engines never index the /guests page
  useEffect(() => {
    const meta = document.createElement("meta")
    meta.name = "robots"
    meta.content = "noindex, nofollow, noarchive"
    document.head.appendChild(meta)
    return () => {
      document.head.removeChild(meta)
    }
  }, [])

  // Verify server configuration on mount and clear any legacy session cookie; always require passcode
  useEffect(() => {
    let cancelled = false
    const checkServer = async () => {
      try {
        const res = await fetch("/api/guests", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        })
        const data = (await res.json().catch(() => ({}))) as {
          configured?: boolean
          error?: string
        }
        if (cancelled) return

        if (res.status === 503 || data.configured === false) {
          setAuthState("unconfigured")
          setAuthError(
            data.error ||
              "Server passcode is not configured. Set GUESTS_PASSCODE in Vercel environment variables.",
          )
          return
        }

        setAuthState("locked")
      } catch {
        if (!cancelled) {
          setAuthState("locked")
          setAuthError("Unable to reach authentication server. Please try again.")
        }
      }
    }
    void checkServer()
    return () => {
      cancelled = true
    }
  }, [])

  // Auto-lock after inactivity or when the tab is hidden for too long
  useEffect(() => {
    if (authState !== "authenticated") return

    let idleTimer: number | undefined
    let hiddenAt: number | null = null

    const lockNow = () => {
      setGuests([])
      setQuery("")
      setPasscode("")
      setAuthError(null)
      setAuthState("locked")
    }

    const resetIdleTimer = () => {
      if (idleTimer !== undefined) window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(lockNow, IDLE_LOCK_MS)
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        hiddenAt = Date.now()
      } else if (hiddenAt !== null) {
        const elapsed = Date.now() - hiddenAt
        hiddenAt = null
        if (elapsed >= HIDDEN_LOCK_MS) {
          lockNow()
        } else {
          resetIdleTimer()
        }
      }
    }

    const activityEvents = ["pointerdown", "keydown", "touchstart", "scroll"] as const
    for (const evt of activityEvents) {
      window.addEventListener(evt, resetIdleTimer, { passive: true })
    }
    document.addEventListener("visibilitychange", onVisibilityChange)
    resetIdleTimer()

    return () => {
      if (idleTimer !== undefined) window.clearTimeout(idleTimer)
      for (const evt of activityEvents) {
        window.removeEventListener(evt, resetIdleTimer)
      }
      document.removeEventListener("visibilitychange", onVisibilityChange)
    }
  }, [authState])

  // Focus passcode input when locked
  useEffect(() => {
    if (authState === "locked") {
      passcodeInputRef.current?.focus()
    }
  }, [authState])

  // Keyboard shortcuts for search ("/" or Cmd/Ctrl+K to focus, Esc to clear)
  useEffect(() => {
    if (authState !== "authenticated") return
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isTypingField =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
        return
      }

      if (e.key === "/" && !isTypingField) {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [authState])

  useEffect(() => {
    try {
      window.localStorage.setItem(SENT_STORAGE_KEY, JSON.stringify([...sentIds]))
    } catch {
      // Ignore storage quota errors
    }
  }, [sentIds])

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = passcode.trim()
    if (!trimmed || submitting) return

    setSubmitting(true)
    setAuthError(null)
    try {
      const res = await fetch("/api/guests", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ passcode: trimmed }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        authenticated?: boolean
        configured?: boolean
        guests?: GuestEntry[]
        error?: string
        remainingAttempts?: number
      }

      if (res.status === 503 || data.configured === false) {
        setAuthState("unconfigured")
        setAuthError(
          data.error ||
            "Server passcode is not configured. Set GUESTS_PASSCODE in Vercel environment variables.",
        )
        return
      }

      if (res.ok && data.authenticated && Array.isArray(data.guests)) {
        setGuests(data.guests)
        setPasscode("")
        setAuthState("authenticated")
        return
      }

      setAuthError(data.error || "Incorrect passcode. Please try again.")
      setPasscode("")
      passcodeInputRef.current?.focus()
    } catch {
      setAuthError("Network error while verifying passcode. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const handleLock = async () => {
    try {
      await fetch("/api/guests", {
        method: "DELETE",
        credentials: "same-origin",
      })
    } catch {
      // Proceed to clear local state regardless
    }
    setGuests([])
    setQuery("")
    setPasscode("")
    setAuthError(null)
    setAuthState("locked")
  }

  const counts = useMemo(() => {
    let sent = 0
    for (const g of guests) {
      if (sentIds.has(g.id)) sent++
    }
    return {
      all: guests.length,
      sent,
      unsent: guests.length - sent,
    }
  }, [guests, sentIds])

  const filtered = useMemo(() => {
    const matches = searchGuests(guests, query)
    const statusFiltered = matches.filter(({ guest }) => {
      const isSent = sentIds.has(guest.id)
      if (filter === "sent" && !isSent) return false
      if (filter === "unsent" && isSent) return false
      return true
    })

    // When a search query is active, keep relevance ranking unless user explicitly sorts
    if (query.trim() && sortMode === "default") {
      return statusFiltered.map((m) => m.guest)
    }

    const list = statusFiltered.map((m) => m.guest)
    if (sortMode === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, "km"))
    }
    if (sortMode === "unsent-first") {
      return [...list].sort((a, b) => {
        const aSent = sentIds.has(a.id) ? 1 : 0
        const bSent = sentIds.has(b.id) ? 1 : 0
        return aSent - bSent
      })
    }
    return list
  }, [guests, query, filter, sortMode, sentIds])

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

  const pageBackgroundStyle = {
    background:
      "linear-gradient(180deg, rgb(251, 247, 239) 0%, rgb(249, 241, 234) 55%, rgb(243, 223, 221) 100%)",
    color: "#6e3b48",
  }

  // Checking session spinner
  if (authState === "checking") {
    return (
      <div
        className="flex min-h-dvh w-full items-center justify-center px-4"
        style={pageBackgroundStyle}
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="size-9 animate-spin rounded-full border-2 border-[#a77a26]/30 border-t-[#a77a26]" />
          <p className="text-sm font-medium text-[#6e3b48]/80">
            កំពុងផ្ទៀងផ្ទាត់សិទ្ធិចូលប្រើ... / Verifying access...
          </p>
        </div>
      </div>
    )
  }

  // Locked or Unconfigured Security Gate
  if (authState === "locked" || authState === "unconfigured") {
    return (
      <div
        className="flex min-h-dvh w-full items-center justify-center px-4 py-10"
        style={pageBackgroundStyle}
      >
        <div className="w-full max-w-md rounded-3xl border border-[#a77a26]/30 bg-white/85 p-6 shadow-lg backdrop-blur-md sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="grid size-14 place-items-center rounded-2xl border border-[#a77a26]/30 bg-[#fbf7ef] text-[#94661c] shadow-xs">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-7"
              >
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                <circle cx="12" cy="16" r="1" fill="currentColor" />
              </svg>
            </div>

            <h1
              className="mt-4 text-xl sm:text-2xl"
              style={{ fontFamily: "Moul, serif", color: "#94661c" }}
            >
              សិទ្ធិចូលប្រើម្ចាស់កម្មវិធី
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6e3b48]/80 sm:text-sm">
              Host-only access · Enter the passcode to manage guest invitations.
            </p>
          </div>

          {authState === "unconfigured" ? (
            <div className="mt-6 rounded-2xl border border-amber-600/30 bg-amber-50/90 p-4 text-xs leading-relaxed text-amber-950">
              <p className="font-semibold">Passcode not configured on server</p>
              <p className="mt-1 opacity-90">{authError}</p>
            </div>
          ) : (
            <form onSubmit={(e) => void handleUnlock(e)} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="guests-passcode"
                  className="mb-1.5 block text-xs font-semibold text-[#6e3b48]"
                >
                  លេខសម្ងាត់ / Passcode
                </label>
                <div className="relative">
                  <input
                    id="guests-passcode"
                    ref={passcodeInputRef}
                    type={showPasscode ? "text" : "password"}
                    autoComplete="current-password"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={256}
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value)
                      if (authError) setAuthError(null)
                    }}
                    placeholder="បញ្ចូលលេខសម្ងាត់... / Enter passcode"
                    className="w-full rounded-xl border border-[#a77a26]/35 bg-white py-2.5 pl-3.5 pr-16 text-sm text-[#6e3b48] placeholder:text-[#6e3b48]/45 focus:border-[#a77a26] focus:ring-2 focus:ring-[#a77a26]/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-[#94661c] hover:bg-[#fbf7ef]"
                  >
                    {showPasscode ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/30 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={!passcode.trim() || submitting}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#a77a26] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#94661c] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Verifying...
                  </>
                ) : (
                  "ដោះសោ / Unlock Guest List"
                )}
              </button>
            </form>
          )}

          <div className="mt-6 text-center">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6e3b48]/75 transition hover:text-[#6e3b48]"
            >
              ← ត្រឡប់ទៅធៀបអញ្ជើញ / Back to Invitation
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh w-full px-4 py-8 sm:px-6" style={pageBackgroundStyle}>
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Header */}
        <header className="flex flex-col items-center text-center">
          <div className="mb-3 flex w-full items-center justify-between gap-2">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#a77a26]/35 bg-white/75 px-3.5 py-1.5 text-xs font-medium text-[#6e3b48] transition hover:bg-white"
            >
              ← ត្រឡប់ទៅធៀបអញ្ជើញ / Invitation
            </a>
            <button
              type="button"
              onClick={() => void handleLock()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#6e3b48]/25 bg-white/75 px-3.5 py-1.5 text-xs font-semibold text-[#6e3b48] transition hover:bg-white"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-3.5"
              >
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              ចាក់សោ / Lock
            </button>
          </div>
          <h1
            className="text-2xl sm:text-3xl"
            style={{ fontFamily: "Moul, serif", color: "#94661c" }}
          >
            បញ្ជីតំណភ្ជាប់ភ្ញៀវកិត្តិយស
          </h1>
          <p className="mt-1 text-xs opacity-80 sm:text-sm">
            Guest Invite Links Manager · Sent {counts.sent} / {counts.all}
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

        {/* Guest Name Search Engine */}
        <section
          aria-label="Guest search engine"
          className="space-y-3 rounded-2xl border border-[#a77a26]/30 bg-white/80 p-4 shadow-sm backdrop-blur-sm"
        >
          <div className="relative">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-[#94661c]/75"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref={searchInputRef}
              type="text"
              role="searchbox"
              aria-label="Search guest name or ID"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.preventDefault()
                  setQuery("")
                }
              }}
              placeholder="ស្វែងរកឈ្មោះភ្ញៀវ ឬ លេខកូដ (ឧ. សុខ, លីហ្សា, 006)... / Search guest name or ID"
              className="w-full rounded-xl border border-[#a77a26]/35 bg-white py-2.5 pl-10 pr-20 text-sm text-[#6e3b48] placeholder:text-[#6e3b48]/45 focus:border-[#a77a26] focus:ring-2 focus:ring-[#a77a26]/20 focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("")
                  searchInputRef.current?.focus()
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg bg-[#6e3b48]/10 px-2 py-1 text-xs font-semibold text-[#6e3b48] transition hover:bg-[#6e3b48]/20"
              >
                × Clear
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-[#a77a26]/30 bg-[#fbf7ef] px-1.5 py-0.5 text-[11px] font-medium text-[#94661c] sm:inline-block">
                /
              </kbd>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex rounded-xl border border-[#a77a26]/25 bg-[#fbf7ef]/80 p-1 text-xs font-semibold">
              {(
                [
                  ["all", "All", counts.all],
                  ["unsent", "Unsent", counts.unsent],
                  ["sent", "Sent", counts.sent],
                ] as const
              ).map(([tab, label, count]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 transition ${
                    filter === tab
                      ? "bg-[#a77a26] text-white shadow-xs"
                      : "text-[#6e3b48] hover:bg-white"
                  }`}
                >
                  {label}{" "}
                  <span
                    className={`ml-0.5 text-[11px] ${
                      filter === tab ? "text-white/85" : "text-[#6e3b48]/60"
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="guest-sort" className="text-[#6e3b48]/70">
                Sort:
              </label>
              <select
                id="guest-sort"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="cursor-pointer rounded-lg border border-[#a77a26]/30 bg-white px-2.5 py-1.5 text-xs font-medium text-[#6e3b48] focus:border-[#a77a26] focus:outline-none"
              >
                <option value="default">{query.trim() ? "Best match" : "Default #"}</option>
                <option value="name">Name (A–Z)</option>
                <option value="unsent-first">Unsent first</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[#6e3b48]/75">
            <span>
              Showing <strong className="text-[#6e3b48]">{filtered.length}</strong> of{" "}
              <strong className="text-[#6e3b48]">{guests.length}</strong> guests
              {query.trim() ? ` for “${query.trim()}”` : ""}
            </span>
            {(query.trim() || filter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setQuery("")
                  setFilter("all")
                }}
                className="cursor-pointer font-semibold text-[#94661c] hover:underline"
              >
                Reset filters
              </button>
            )}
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
                      #<HighlightedText text={guest.id} query={query} />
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
                    <HighlightedText text={guest.name} query={query} />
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
            <div className="rounded-2xl border border-dashed border-[#a77a26]/30 bg-white/60 px-6 py-10 text-center">
              <p className="text-sm font-medium text-[#6e3b48]">
                រកមិនឃើញភ្ញៀវដែលត្រូវនឹងការស្វែងរកទេ / No guests match “{query.trim() || filter}”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("")
                  setFilter("all")
                }}
                className="mt-3 cursor-pointer rounded-xl border border-[#a77a26]/40 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#94661c] transition hover:bg-[#fbf7ef]"
              >
                Show all guests
              </button>
            </div>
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
