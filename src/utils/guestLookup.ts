import { COPY } from "../data/invitationData"

export interface GuestEntry {
  id: string
  name: string
}

const LAST_INVITE_STORAGE_KEY = "hw_last_invite_id"

declare global {
  interface Window {
    __INVITE_GUEST__?: string
    __INVITE_ID__?: string
  }
}

/**
 * Resolves the personalized guest name for the public invitation page without
 * bundling the full guest list into client-side JavaScript:
 * 1. window.__INVITE_GUEST__ (injected server-side by api/invite.ts for /invite/:code and /?g=:code)
 * 2. /?guest=...             (ad-hoc custom name)
 * Falls back to COPY.kh.guestName if none provided.
 */
export function resolveGuestNameFromLocation(): string {
  if (typeof window === "undefined") return COPY.kh.guestName

  const injectedId =
    typeof window.__INVITE_ID__ === "string" ? window.__INVITE_ID__.trim() : ""
  if (injectedId && /^[a-z0-9_-]{1,32}$/i.test(injectedId)) {
    try {
      window.localStorage.removeItem(LAST_INVITE_STORAGE_KEY)
      window.sessionStorage.setItem(LAST_INVITE_STORAGE_KEY, injectedId)
    } catch {
      // Ignore storage restrictions (e.g. private browsing)
    }
  }

  const injected = typeof window.__INVITE_GUEST__ === "string" ? window.__INVITE_GUEST__.trim() : ""
  if (injected) return injected.slice(0, 140)

  const params = new URLSearchParams(window.location.search)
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
