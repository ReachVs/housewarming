import { useEffect, useRef, useState } from "react"

export type RevealVariant =
  | "blur-up"
  | "fade-up"
  | "scale"
  | "left"
  | "right"
  | "clip-wipe"
  | "tilt-left"
  | "tilt-right"

interface RevealProps {
  children: React.ReactNode
  variant?: RevealVariant
  delayMs?: number
  once?: boolean
  rootMargin?: string
  threshold?: number
  className?: string
}

const VARIANT_CLASS: Record<RevealVariant, string> = {
  "blur-up": "reveal-blur-up",
  "fade-up": "reveal-fade-up",
  scale: "reveal-scale",
  left: "reveal-left",
  right: "reveal-right",
  "clip-wipe": "reveal-clip-wipe",
  "tilt-left": "reveal-tilt-left",
  "tilt-right": "reveal-tilt-right",
}

export function Reveal({
  children,
  variant = "blur-up",
  delayMs = 0,
  once = true,
  rootMargin = "0px 0px -36px 0px",
  threshold = 0.08,
  className = "",
}: RevealProps) {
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
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            if (once) observer.unobserve(entry.target)
          } else if (!once) {
            setVisible(false)
          }
        }
      },
      {
        root: null,
        rootMargin,
        threshold,
      },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [once, rootMargin, threshold])

  return (
    <div
      ref={ref}
      className={`${VARIANT_CLASS[variant]} ${visible ? "is-visible" : ""} ${className}`}
      style={delayMs ? { transitionDelay: `${visible ? delayMs : 0}ms` } : undefined}
    >
      {children}
    </div>
  )
}
