import { useEffect, useRef, useState } from "react"

type RevealVariant = "blur-up" | "fade-up" | "scale" | "left" | "right"

interface RevealProps {
  children: React.ReactNode
  variant?: RevealVariant
  delayMs?: number
  className?: string
}

const VARIANT_CLASS: Record<RevealVariant, string> = {
  "blur-up": "reveal-blur-up",
  "fade-up": "reveal-fade-up",
  scale: "reveal-scale",
  left: "reveal-left",
  right: "reveal-right",
}

export function Reveal({
  children,
  variant = "blur-up",
  delayMs = 0,
  className = "",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.unobserve(entry.target)
          }
        }
      },
      {
        root: null,
        rootMargin: "0px 0px -30px 0px",
        threshold: 0.06,
      },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`${VARIANT_CLASS[variant]} ${visible ? "is-visible" : ""} ${className}`}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  )
}
