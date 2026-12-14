import { useEffect, useRef, useState } from "react"

/**
 * Top luminous antique-gold reading progress bar.
 * Tracks vertical scroll progress cleanly via requestAnimationFrame.
 */
export function ScrollProgressBar({ visible }: { visible: boolean }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!visible) {
      setProgress(0)
      return
    }

    let rafId = 0
    const update = () => {
      rafId = 0
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      if (docHeight <= 0) {
        setProgress(0)
        return
      }
      setProgress(Math.min(1, Math.max(0, scrollTop / docHeight)))
    }

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [visible])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] transition-opacity duration-500"
      style={{
        opacity: visible && progress > 0.005 ? 1 : 0,
        backgroundColor: "rgba(167, 122, 38, 0.14)",
      }}
    >
      <div
        className="relative h-full origin-left"
        style={{
          width: `${(progress * 100).toFixed(2)}%`,
          background:
            "linear-gradient(90deg, rgba(167,122,38,0.65) 0%, #d9ae48 55%, #f5dc93 100%)",
          boxShadow: "0 0 10px rgba(217, 174, 72, 0.55)",
          transition: "width 120ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <span
          className="absolute right-0 top-1/2 size-2 -translate-y-1/2 translate-x-1/2 rounded-full"
          style={{
            backgroundColor: "#fff8e1",
            boxShadow: "0 0 0 2px #d9ae48, 0 0 10px 2px rgba(217, 174, 72, 0.85)",
          }}
        />
      </div>
    </div>
  )
}

/**
 * 800px lookahead scroll lazy-loader (from PlanEssential's `useInView({ margin: "800px 0px" })`).
 * Defers heavy embeds (Google Maps iframe, etc.) until the visitor scrolls near them,
 * showing a blush-gold shimmer placeholder in the meantime.
 */
export function ScrollLazyLoad({
  children,
  minHeightClass = "min-h-[280px]",
  lookaheadPx = 650,
  className = "",
}: {
  children: React.ReactNode
  minHeightClass?: string
  lookaheadPx?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || mounted) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true)
          observer.disconnect()
        }
      },
      { rootMargin: `${lookaheadPx}px 0px`, threshold: 0 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [lookaheadPx, mounted])

  return (
    <div ref={ref} className={`relative w-full ${className}`}>
      {mounted ? (
        children
      ) : (
        <div
          aria-hidden="true"
          className={`scroll-shimmer w-full rounded-xl border border-[#a77a26]/20 ${minHeightClass}`}
        />
      )}
    </div>
  )
}

/**
 * Progressive scroll-loaded image with blush-gold shimmer skeleton & silk blur-to-sharp fade-in.
 */
export function ScrollShimmerImage({
  src,
  alt,
  className = "",
  containerClassName = "",
  width,
  height,
}: {
  src: string
  alt: string
  className?: string
  containerClassName?: string
  width?: number
  height?: number
}) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className={`relative overflow-hidden ${containerClassName}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="scroll-shimmer absolute inset-0 rounded-[inherit]"
        />
      )}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`${className} transition-all duration-700`}
        style={{
          opacity: loaded ? 1 : 0,
          filter: loaded ? "blur(0px)" : "blur(6px)",
          transform: loaded ? "scale(1)" : "scale(1.03)",
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
    </div>
  )
}

/**
 * Ornamental Diamond Divider that unfurls smoothly outward from center when scrolled into view.
 */
export function AnimatedDiamondDivider() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: "0px 0px -24px 0px", threshold: 0.1 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className="flex justify-center py-3">
      <div className="flex items-center gap-2" aria-hidden="true">
        <span
          className="h-px w-16 origin-right sm:w-24"
          style={{
            background: "linear-gradient(to right, transparent, var(--scratch-line))",
            transform: visible ? "scaleX(1)" : "scaleX(0)",
            transition: "transform 1050ms cubic-bezier(0.22, 1, 0.36, 1) 120ms",
          }}
        />
        <span
          className="size-1.5 rotate-45"
          style={{
            background: "var(--scratch-line)",
            opacity: visible ? 1 : 0,
            transform: visible ? "rotate(45deg) scale(1)" : "rotate(45deg) scale(0)",
            transition:
              "opacity 500ms ease 50ms, transform 600ms cubic-bezier(0.22, 1, 0.36, 1) 50ms",
          }}
        />
        <span
          className="h-px w-16 origin-left sm:w-24"
          style={{
            background: "linear-gradient(to left, transparent, var(--scratch-line))",
            transform: visible ? "scaleX(1)" : "scaleX(0)",
            transition: "transform 1050ms cubic-bezier(0.22, 1, 0.36, 1) 120ms",
          }}
        />
      </div>
    </div>
  )
}
