import guestsData from "../data/guests.json"
import { COPY } from "../data/invitationData"

export interface GuestEntry {
  id: string
  name: string
}

export const GUESTS: GuestEntry[] = guestsData as GuestEntry[]

const GUEST_MAP = new Map(GUESTS.map((g) => [g.id.toLowerCase(), g.name]))

/**
 * Resolves the personalized guest name from:
 * 1. /invite/:code  (clean short link)
 * 2. /?g=:code      (query short link)
 * 3. /?guest=...    (ad-hoc custom name)
 * Falls back to COPY.kh.guestName if none provided.
 */
export function resolveGuestNameFromLocation(): string {
  if (typeof window === "undefined") return COPY.kh.guestName

  const pathMatch = window.location.pathname.match(/^\/invite\/([^/]+)\/?$/i)
  if (pathMatch) {
    const code = decodeURIComponent(pathMatch[1]).trim().toLowerCase()
    const found = GUEST_MAP.get(code)
    if (found) return found
  }

  const params = new URLSearchParams(window.location.search)
  const qCode = (params.get("code") ?? params.get("g"))?.trim().toLowerCase()
  if (qCode) {
    const found = GUEST_MAP.get(qCode)
    if (found) return found
  }

  const direct = params.get("guest")?.trim()
  if (direct) return direct.slice(0, 140)

  return COPY.kh.guestName
}

export function buildGuestInviteUrl(id: string): string {
  const origin = typeof window !== "undefined" ? window.location.origin : ""
  return `${origin}/invite/${encodeURIComponent(id)}`
}

export function buildCustomInviteUrl(name: string): string {
  const origin = typeof window !== "undefined" ? window.location.origin : ""
  return `${origin}/?guest=${encodeURIComponent(name.trim())}`
}
