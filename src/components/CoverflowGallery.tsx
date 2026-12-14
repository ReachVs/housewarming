import { useCallback, useEffect, useRef, useState } from "react"
import { toKhmerDigits } from "../data/invitationData"
import { ScrollShimmerImage } from "./ScrollLoading"

interface CoverflowGalleryProps {
  photos: string[]
  kh?: boolean
  lightboxOpen?: boolean
  onSelectPhoto: (index: number) => void
  autoPlayMs?: number
}

const OFFSETS = [0, 58, 96, 124]
const ROTATES = [0, 22, 34, 42]
const SCALES = [1, 0.84, 0.72, 0.62]
const OPACITIES = [1, 0.92, 0.65, 0.35]

function wrapDelta(index: number, current: number, total: number) {
  let d = index - current
  if (d > total / 2) d -= total
  if (d < -total / 2) d += total
  return d
}

export function CoverflowGallery({
  photos,
  kh = true,
  lightboxOpen = false,
  onSelectPhoto,
  autoPlayMs = 3000,
}: CoverflowGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const dragStartXRef = useRef<number | null>(null)
  const didDragRef = useRef(false)

  const [inView, setInView] = useState(false)
  const [state, setState] = useState({ current: 0, prev: 0 })
  const [hovered, setHovered] = useState(false)
  const [interacted, setInteracted] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  const total = photos.length

  useEffect(() => {
    setReducedMotion(
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches),
    )
  }, [])

  // Viewport-gated autoplay (matches PlanEssential's useInView)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.25 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const goTo = useCallback(
    (nextIndex: number) => {
      setState((prev) => ({
        current: ((nextIndex % total) + total) % total,
        prev: prev.current,
      }))
    },
    [total],
  )

  const step = useCallback(
    (delta: number, userTriggered = true) => {
      if (userTriggered) setInteracted(true)
      setState((prev) => ({
        current: (prev.current + delta + total) % total,
        prev: prev.current,
      }))
    },
    [total],
  )

  // Auto-advance every 3s while in view, until hovered/interacted/lightbox open
  useEffect(() => {
    if (total < 2 || !inView || hovered || interacted || reducedMotion || lightboxOpen) {
      return
    }
    const id = window.setInterval(() => step(1, false), autoPlayMs)
    return () => window.clearInterval(id)
  }, [total, inView, hovered, interacted, reducedMotion, lightboxOpen, autoPlayMs, step])

  if (total === 0) return null

  const formatIndex = (n: number) => (kh ? toKhmerDigits(n) : String(n))

  return (
    <div
      ref={containerRef}
      className="w-full overflow-x-clip py-4 sm:py-6"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={kh ? "កម្រងរូបភាព" : "Photo gallery"}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1)
          if (e.key === "ArrowLeft") step(-1)
        }}
        onPointerDown={(e) => {
          dragStartXRef.current = e.clientX
          didDragRef.current = false
        }}
        onPointerMove={(e) => {
          if (dragStartXRef.current !== null && Math.abs(e.clientX - dragStartXRef.current) > 12) {
            didDragRef.current = true
          }
        }}
        onPointerUp={(e) => {
          if (dragStartXRef.current === null) return
          const dx = e.clientX - dragStartXRef.current
          dragStartXRef.current = null
          if (dx < -45) step(1)
          else if (dx > 45) step(-1)
          window.setTimeout(() => {
            didDragRef.current = false
          }, 0)
        }}
        onPointerCancel={() => {
          dragStartXRef.current = null
          didDragRef.current = false
        }}
        className="relative mx-auto aspect-[2/3] w-[66%] max-w-[360px] touch-pan-y select-none outline-none"
        style={{ perspective: "1400px" }}
      >
        {photos.map((src, idx) => {
          const delta = wrapDelta(idx, state.current, total)
          const prevDelta = wrapDelta(idx, state.prev, total)
          const abs = Math.min(Math.abs(delta), 4)
          const hidden = abs > 3
          const clamped = Math.min(abs, 3)
          const sign = Math.sign(delta)
          const isWrapJump = Math.abs(delta - prevDelta) > total / 2
          const isCenter = delta === 0

          return (
            <div
              key={src}
              aria-hidden={!isCenter}
              onClick={() => {
                if (didDragRef.current) return
                if (isCenter) {
                  onSelectPhoto(idx)
                } else {
                  setInteracted(true)
                  goTo(idx)
                }
              }}
              className={`absolute inset-0 will-change-transform ${
                hidden ? "pointer-events-none" : "cursor-pointer"
              }`}
              style={{
                transform: `translateX(${sign * (OFFSETS[clamped] + (hidden ? 20 : 0))}%) rotateY(${
                  -sign * ROTATES[clamped]
                }deg) scale(${SCALES[clamped]})`,
                opacity: hidden ? 0 : OPACITIES[clamped],
                zIndex: 100 - abs,
                backfaceVisibility: "hidden",
                transition:
                  isWrapJump || reducedMotion
                    ? "none"
                    : "transform 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <div className="group relative h-full w-full overflow-hidden rounded-2xl border border-[#e2c27a]/40 bg-[#fbf7ef] shadow-[0_14px_34px_rgba(75,48,51,0.22)] ring-1 ring-white/30">
                <ScrollShimmerImage
                  src={src}
                  alt={`Housewarming photo ${idx + 1}`}
                  containerClassName="h-full w-full rounded-2xl"
                  className={`h-full w-full object-cover transition-transform duration-700 ${
                    isCenter ? "group-hover:scale-105" : ""
                  }`}
                />
                {/* Soft scrim on non-center cards so center portrait stands out */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#2b1a1f]"
                  style={{
                    opacity: isCenter ? 0 : 0.24 + 0.1 * clamped,
                    transition:
                      isWrapJump || reducedMotion ? "none" : "opacity 500ms ease",
                  }}
                />
              </div>
            </div>
          )
        })}

        {/* Left / Right frosted circular navigation buttons */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                step(-1)
              }}
              aria-label={kh ? "រូបភាពមុន" : "Previous photo"}
              className="absolute left-0 top-1/2 z-[120] grid size-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[#e2c27a]/55 bg-[#4b3033]/55 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-[#4b3033]/75 active:scale-95 sm:size-11"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                step(1)
              }}
              aria-label={kh ? "រូបភាពបន្ទាប់" : "Next photo"}
              className="absolute right-0 top-1/2 z-[120] grid size-10 -translate-y-1/2 translate-x-1/2 cursor-pointer place-items-center rounded-full border border-[#e2c27a]/55 bg-[#4b3033]/55 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-[#4b3033]/75 active:scale-95 sm:size-11"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Counter below carousel */}
      {total > 1 && (
        <p
          className="mt-7 text-center text-sm tracking-[0.18em] tabular-nums"
          style={{
            color: "var(--scratch-ink)",
            fontFamily: kh ? "Battambang, sans-serif" : "Ovo, serif",
          }}
          aria-live="polite"
        >
          {formatIndex(state.current + 1)} / {formatIndex(total)}
        </p>
      )}
    </div>
  )
}
