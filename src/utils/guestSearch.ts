import type { GuestEntry } from "./guestLookup"

const KHMER_DIGITS = "០១២៣៤៥៦៧៨៩"
const INVISIBLE_CHARS_RE = /[\u200b\u200c\u200d\ufeff]/g

export function normalizeKhmerDigits(input: string): string {
  let out = ""
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    const idx = KHMER_DIGITS.indexOf(ch)
    out += idx >= 0 ? String(idx) : ch
  }
  return out
}

/**
 * Normalizes Khmer & Latin text for search:
 * - Strips Khmer zero-width spaces (\u200b) and invisible joiners
 * - Converts Khmer numerals to ASCII digits
 * - Lowercases and collapses whitespace
 */
export function normalizeForSearch(input: string): string {
  return normalizeKhmerDigits(input)
    .replace(INVISIBLE_CHARS_RE, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
}

function stripAllSpaces(input: string): string {
  return input.replace(/\s+/g, "")
}

export interface SearchMatch {
  guest: GuestEntry
  score: number
}

export function searchGuests(guests: GuestEntry[], rawQuery: string): SearchMatch[] {
  const normalizedQuery = normalizeForSearch(rawQuery)
  if (!normalizedQuery) {
    return guests.map((guest) => ({ guest, score: 0 }))
  }

  const cleanedIdQuery = normalizedQuery.replace(/^#/, "")
  const compactQuery = stripAllSpaces(normalizedQuery)
  const tokens = normalizedQuery.split(" ").filter(Boolean)

  const results: SearchMatch[] = []

  for (const guest of guests) {
    const normId = normalizeForSearch(guest.id)
    const numericId = normId.replace(/^0+/, "") || "0"
    const numericQuery = cleanedIdQuery.replace(/^0+/, "") || "0"

    const normName = normalizeForSearch(guest.name)
    const compactName = stripAllSpaces(normName)

    let score = 0

    // 1. Exact or numeric ID match
    if (normId === cleanedIdQuery || (/^\d+$/.test(cleanedIdQuery) && numericId === numericQuery)) {
      score = Math.max(score, 1000)
    } else if (normId.startsWith(cleanedIdQuery)) {
      score = Math.max(score, 850)
    } else if (cleanedIdQuery.length >= 2 && normId.includes(cleanedIdQuery)) {
      score = Math.max(score, 700)
    }

    // 2. Full phrase match on guest name (with or without spaces/ZWSP)
    if (normName === normalizedQuery || compactName === compactQuery) {
      score = Math.max(score, 980)
    } else if (normName.startsWith(normalizedQuery) || compactName.startsWith(compactQuery)) {
      score = Math.max(score, 900)
    } else {
      const idx = normName.indexOf(normalizedQuery)
      if (idx >= 0) {
        // Boost matches that begin at a word boundary
        const atWordBoundary = idx === 0 || normName[idx - 1] === " "
        score = Math.max(score, atWordBoundary ? 820 : 760)
      } else if (compactQuery.length >= 2 && compactName.includes(compactQuery)) {
        score = Math.max(score, 720)
      }
    }

    // 3. Multi-token match (all tokens present in name or ID in any order)
    if (score === 0 && tokens.length > 1) {
      const allMatch = tokens.every((tok) => {
        const cleanTok = tok.replace(/^#/, "")
        return (
          normName.includes(tok) ||
          compactName.includes(tok) ||
          (cleanTok.length > 0 && normId.includes(cleanTok))
        )
      })
      if (allMatch) {
        score = 620
      }
    }

    if (score > 0) {
      results.push({ guest, score })
    }
  }

  results.sort((a, b) => b.score - a.score)
  return results
}

export interface HighlightSegment {
  text: string
  highlighted: boolean
}

/**
 * Splits display text into highlighted and plain segments for matched search tokens,
 * mapping accurately through Khmer zero-width spaces and Khmer digits.
 */
export function getHighlightSegments(text: string, rawQuery: string): HighlightSegment[] {
  const normalizedQuery = normalizeForSearch(rawQuery)
  if (!normalizedQuery) return [{ text, highlighted: false }]

  // Build a normalized string alongside a map back to original character indices
  const normChars: string[] = []
  const origIndices: number[] = []

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (INVISIBLE_CHARS_RE.test(ch)) {
      INVISIBLE_CHARS_RE.lastIndex = 0
      continue
    }
    const mapped = normalizeKhmerDigits(ch).toLowerCase()
    normChars.push(mapped)
    origIndices.push(i)
  }

  const normText = normChars.join("")
  const matchedMask = new Array<boolean>(text.length).fill(false)

  const terms = [
    normalizedQuery,
    ...normalizedQuery
      .split(" ")
      .map((t) => t.replace(/^#/, ""))
      .filter((t) => t.length > 0),
  ]

  for (const term of terms) {
    if (!term) continue
    let start = 0
    while (start < normText.length) {
      const found = normText.indexOf(term, start)
      if (found === -1) break
      const origStart = origIndices[found]
      const origEnd = origIndices[found + term.length - 1]
      for (let k = origStart; k <= origEnd; k++) {
        matchedMask[k] = true
      }
      start = found + term.length
    }
  }

  const segments: HighlightSegment[] = []
  for (let i = 0; i < text.length; i++) {
    const isHit = matchedMask[i]
    const last = segments[segments.length - 1]
    if (last && last.highlighted === isHit) {
      last.text += text[i]
    } else {
      segments.push({ text: text[i], highlighted: isHit })
    }
  }

  return segments
}
