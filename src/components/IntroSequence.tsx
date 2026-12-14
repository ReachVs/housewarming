import { useCallback, useEffect, useMemo, useState } from "react"
import { COPY, GALLERY_PHOTOS, Language } from "../data/invitationData"

interface IntroSequenceProps {
  language: Language
  guestName: string
  onInteract?: () => void
  onComplete: () => void
}

type IntroPhase = "greeting" | "slideshow" | "exiting"

const GREETING_MS = 4000
const SLIDE_MS = 3000
const EXIT_MS = 850
const RING_RADIUS = 24
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

const PAN_VECTORS: [string, string][] = [
  ["0%, 0%", "-0.6%, -0.5%"],
  ["0.6%, 0.4%", "-0.4%, 0%"],
  ["-0.6%, 0.4%", "0.5%, -0.4%"],
  ["0%, 0.6%", "0%, -0.5%"],
]

const NAME_SPARKLES: Array<{
  top?: string
  bottom?: string
  left?: string
  right?: string
  size: number
  delay: string
  duration: string
}> = [
  { top: "-14%", left: "6%", size: 12, delay: "0s", duration: "2.6s" },
  { top: "-20%", left: "32%", size: 9, delay: "1.1s", duration: "3.2s" },
  { top: "-14%", left: "60%", size: 11, delay: "0.4s", duration: "2.2s" },
  { top: "-10%", right: "6%", size: 10, delay: "1.7s", duration: "2.9s" },
  { top: "32%", right: "-4%", size: 11, delay: "0.8s", duration: "3.4s" },
  { bottom: "-14%", right: "12%", size: 12, delay: "2.1s", duration: "2.4s" },
  { bottom: "-18%", left: "60%", size: 9, delay: "0.2s", duration: "3s" },
  { bottom: "-12%", left: "32%", size: 11, delay: "1.4s", duration: "2.7s" },
  { bottom: "-8%", left: "8%", size: 9, delay: "2.5s", duration: "1.8s" },
  { top: "38%", left: "-4%", size: 10, delay: "0.6s", duration: "3.1s" },
]

function SparkleStar({ size, fill = "#d9ae48" }: { size: number; fill?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      style={{ filter: "drop-shadow(0 0 3px rgba(217, 174, 72, 0.85))" }}
    >
      <path
        d="M12 0 C12.8 7.5 16.5 11.2 24 12 C16.5 12.8 12.8 16.5 12 24 C11.2 16.5 7.5 12.8 0 12 C7.5 11.2 11.2 7.5 12 0Z"
        fill={fill}
      />
    </svg>
  )
}

function IntroDivider({ active }: { active: boolean }) {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      <span
        className="h-px w-16 origin-right sm:w-20"
        style={{
          background: "linear-gradient(to right, transparent, var(--scratch-line))",
          transform: active ? "scaleX(1)" : "scaleX(0)",
          transition: "transform 1050ms cubic-bezier(0.22, 1, 0.36, 1) 150ms",
        }}
      />
      <span
        className="size-1.5 rotate-45"
        style={{
          background: "var(--scratch-line)",
          opacity: active ? 1 : 0,
          transition: "opacity 500ms ease 100ms",
        }}
      />
      <span
        className="h-px w-16 origin-left sm:w-20"
        style={{
          background: "linear-gradient(to left, transparent, var(--scratch-line))",
          transform: active ? "scaleX(1)" : "scaleX(0)",
          transition: "transform 1050ms cubic-bezier(0.22, 1, 0.36, 1) 150ms",
        }}
      />
    </div>
  )
}

export function IntroSequence({
  language,
  guestName,
  onInteract,
  onComplete,
}: IntroSequenceProps) {
  const kh = language === "kh"
  const t = COPY[language]

  const [phase, setPhase] = useState<IntroPhase>("greeting")
  const [greetingEntered, setGreetingEntered] = useState(false)
  const [slideIndex, setSlideIndex] = useState(0)
  const [captionVisible, setCaptionVisible] = useState(false)

  // Deterministic ambient stars avoiding the center guest-name area
  const bgStars = useMemo(() => {
    const stars: Array<{
      x: number
      y: number
      size: number
      isStar: boolean
      duration: number
      delay: number
    }> = []
    let seed = 42
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    while (stars.length < 18) {
      const x = rand() * 100
      const y = rand() * 100
      const dx = (x - 50) / 34
      const dy = (y - 48) / 26
      if (dx * dx + dy * dy < 1) continue
      const isStar = stars.length % 3 !== 2
      stars.push({
        x,
        y,
        size: isStar ? 8 + rand() * 8 : 3 + rand() * 2,
        isStar,
        duration: 3.2 + rand() * 3.2,
        delay: rand() * 4,
      })
    }
    return stars
  }, [])

  // Preload slideshow photos immediately during the greeting stage
  useEffect(() => {
    GALLERY_PHOTOS.forEach((src) => {
      const img = new window.Image()
      img.src = src
      img.decode?.().catch(() => {})
    })
  }, [])

  const finishIntro = useCallback(() => {
    setPhase((prev) => {
      if (prev === "exiting") return prev
      return "exiting"
    })
  }, [])

  // Stage 1: Guest Greeting entrance + 4s auto-advance
  useEffect(() => {
    if (phase !== "greeting") return
    const raf = window.requestAnimationFrame(() => setGreetingEntered(true))
    const timer = window.setTimeout(() => setPhase("slideshow"), GREETING_MS)
    return () => {
      window.cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [phase])

  // Stage 2: Ken Burns slideshow progression + calligraphy caption trigger
  useEffect(() => {
    if (phase !== "slideshow") return
    const raf = window.requestAnimationFrame(() => setCaptionVisible(true))
    return () => window.cancelAnimationFrame(raf)
  }, [phase])

  useEffect(() => {
    if (phase !== "slideshow") return
    const timer = window.setTimeout(() => {
      if (slideIndex + 1 < GALLERY_PHOTOS.length) {
        setSlideIndex((i) => i + 1)
      } else {
        finishIntro()
      }
    }, SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [phase, slideIndex, finishIntro])

  // Stage 3: Smooth fade-out into main invitation
  useEffect(() => {
    if (phase !== "exiting") return
    const timer = window.setTimeout(onComplete, EXIT_MS)
    return () => window.clearTimeout(timer)
  }, [phase, onComplete])

  const handleAdvanceFromGreeting = () => {
    onInteract?.()
    setPhase("slideshow")
  }

  const handleSkipAll = () => {
    onInteract?.()
    finishIntro()
  }

  const [fromPan, toPan] = PAN_VECTORS[slideIndex % PAN_VECTORS.length]
  const hostLine = kh
    ? `${t.mr}${t.groomFather} និង ${t.mrs}${t.groomMother}`
    : `${t.mr}${t.groomFather} & ${t.mrs}${t.groomMother}`

  return (
    <div
      className="fixed inset-0 z-[70] overflow-hidden select-none"
      style={{
        opacity: phase === "exiting" ? 0 : 1,
        transition: `opacity ${EXIT_MS}ms ease-in-out`,
        pointerEvents: phase === "exiting" ? "none" : "auto",
      }}
    >
      {/* STAGE 1: GUEST GREETING + 4s CIRCULAR PROGRESS LOADER */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-700"
        style={{
          opacity: phase === "greeting" ? 1 : 0,
          pointerEvents: phase === "greeting" ? "auto" : "none",
          background:
            "linear-gradient(rgb(251, 247, 239) 0%, rgb(249, 241, 234) 45%, rgb(243, 223, 221) 100%)",
        }}
      >
        <img
          alt=""
          aria-hidden="true"
          src="/assets/blush-paper.jpeg"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 60% at 50% 48%, rgba(251,247,239,0.55) 20%, rgba(243,223,221,0.35) 100%)",
          }}
        />

        {/* Twinkling Golden Starfield */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {bgStars.map((s, idx) => (
            <div
              key={idx}
              className="name-sparkle -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                animationDuration: `${s.duration}s`,
                animationDelay: `${s.delay}s`,
              }}
            >
              {s.isStar ? (
                <SparkleStar size={s.size} />
              ) : (
                <div
                  className="rounded-full bg-[#e2c27a]"
                  style={{
                    width: s.size,
                    height: s.size,
                    boxShadow: "0 0 6px 2px rgba(217, 174, 72, 0.55)",
                  }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Center Personalized Guest Greeting */}
        <div
          className="relative z-10 flex max-w-md flex-col items-center gap-3.5"
          style={{
            opacity: greetingEntered ? 1 : 0,
            transform: greetingEntered ? "translateY(0px)" : "translateY(16px)",
            filter: greetingEntered ? "blur(0px)" : "blur(6px)",
            transition:
              "opacity 850ms cubic-bezier(0.22, 1, 0.36, 1), transform 850ms cubic-bezier(0.22, 1, 0.36, 1), filter 850ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <IntroDivider active={greetingEntered} />

          <p
            className="text-sm tracking-wide sm:text-base"
            style={{
              color: "var(--scratch-ink-soft)",
              fontFamily: kh ? "Battambang, sans-serif" : "Ovo, serif",
            }}
          >
            {kh ? "សូមគោរពអញ្ជើញ" : "With love, we invite"}
          </p>

          <div className="relative px-7 py-2">
            {NAME_SPARKLES.map(({ size, delay, duration, ...pos }, idx) => (
              <div
                key={idx}
                className="name-sparkle z-10"
                style={{ ...pos, animationDelay: delay, animationDuration: duration }}
              >
                <SparkleStar size={size} fill="#d9ae48" />
              </div>
            ))}
            <h2
              className="glint-text relative text-xl leading-relaxed sm:text-2xl"
              data-glint={guestName}
              style={{
                fontFamily: "Moul, serif",
                backgroundImage: "var(--scratch-gold)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                filter: "drop-shadow(0 2px 6px rgba(167, 122, 38, 0.22))",
              }}
            >
              {guestName}
            </h2>
          </div>

          <IntroDivider active={greetingEntered} />
        </div>

        {/* Bottom 4s Circular SVG Progress Ring (Tap to Advance) */}
        <button
          type="button"
          onClick={handleAdvanceFromGreeting}
          aria-label={kh ? "បន្តទៅមុខ" : "Continue"}
          className="absolute bottom-12 z-10 flex cursor-pointer flex-col items-center gap-3 rounded-2xl px-6 py-2 transition-transform active:scale-95"
          style={{
            bottom: "max(2.75rem, calc(env(safe-area-inset-bottom) + 1.5rem))",
            opacity: greetingEntered ? 1 : 0,
            transform: greetingEntered ? "translateY(0px)" : "translateY(10px)",
            transition:
              "opacity 800ms cubic-bezier(0.22, 1, 0.36, 1) 450ms, transform 800ms cubic-bezier(0.22, 1, 0.36, 1) 450ms",
          }}
        >
          <div className="relative flex size-[54px] items-center justify-center">
            {/* Two concentric pulsing gold halos */}
            <span
              className="intro-ring-pulse absolute inset-0 rounded-full border"
              style={{ borderColor: "var(--scratch-line)", animationDelay: "0s" }}
            />
            <span
              className="intro-ring-pulse absolute inset-0 rounded-full border"
              style={{ borderColor: "var(--scratch-line)", animationDelay: "0.9s" }}
            />

            {/* 4-second circular progress SVG */}
            <svg viewBox="0 0 52 52" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle
                cx="26"
                cy="26"
                r={RING_RADIUS}
                strokeWidth="1.5"
                fill="rgba(255, 255, 255, 0.55)"
                stroke="var(--scratch-track)"
              />
              <circle
                cx="26"
                cy="26"
                r={RING_RADIUS}
                fill="none"
                stroke="#a77a26"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={greetingEntered ? 0 : RING_CIRCUMFERENCE}
                style={{
                  transition: `stroke-dashoffset ${GREETING_MS}ms linear`,
                  filter: "drop-shadow(0 0 3px rgba(167, 122, 38, 0.75))",
                }}
              />
            </svg>

            {/* Gently bobbing photo/gallery icon */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-bounce-gentle relative size-5"
              style={{ color: "var(--scratch-ink)" }}
            >
              <path d="M18 22H4a2 2 0 0 1-2-2V6" />
              <path d="m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18" />
              <circle cx="12" cy="8" r="2" />
              <rect width="16" height="16" x="6" y="2" rx="2" />
            </svg>
          </div>

          <p
            className="text-[13px] leading-relaxed sm:text-sm"
            style={{
              color: "var(--scratch-ink)",
              fontFamily: kh ? "Battambang, sans-serif" : "Ovo, serif",
            }}
          >
            {kh
              ? "អនុស្សាវរីយ៍ដ៏ស្រស់ស្អាតរបស់យើងកំពុងរង់ចាំអ្នក"
              : "Our cherished moments are up next"}
          </p>

          {/* Animated triple chevrons */}
          <div className="flex items-center" aria-hidden="true">
            {[0, 1, 2].map((idx) => (
              <svg
                key={idx}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#a77a26"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="intro-chevron -mx-1 size-4"
                style={{ animationDelay: `${idx * 200}ms` }}
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            ))}
          </div>
        </button>
      </div>

      {/* STAGE 2: KEN BURNS PHOTO SLIDESHOW + CALLIGRAPHY WIPE CAPTION */}
      <div
        className="absolute inset-0 overflow-hidden bg-[#2b1a1f] transition-opacity duration-900"
        style={{
          opacity: phase === "slideshow" ? 1 : 0,
          pointerEvents: phase === "slideshow" ? "auto" : "none",
        }}
      >
        {GALLERY_PHOTOS.map((src, idx) => {
          const isActive = phase === "slideshow" && idx === slideIndex
          return (
            <div
              key={src}
              className="absolute inset-0 overflow-hidden transition-opacity duration-1000"
              style={{
                opacity: isActive ? 1 : 0,
                transitionTimingFunction: "cubic-bezier(0.45, 0, 0.2, 1)",
              }}
            >
              {/* Layer 1: Full-bleed blurred ambient backdrop (prevents black bars on any screen ratio) */}
              <div
                aria-hidden="true"
                className="absolute inset-0 scale-110 bg-cover bg-center opacity-55 blur-2xl"
                style={{ backgroundImage: `url(${src})` }}
              />

              {/* Layer 2: Responsive full-frame uncropped 2:3 portrait photo (fits mobile, tablet & desktop) */}
              <div className="relative flex h-full w-full items-center justify-center sm:p-4 md:p-6">
                <div
                  className="relative overflow-hidden sm:rounded-2xl sm:shadow-2xl sm:ring-1 sm:ring-[#e2c27a]/35"
                  style={{
                    width: "min(100vw, calc(100dvh * 2 / 3))",
                    height: "min(100dvh, calc(100vw * 3 / 2))",
                    maxWidth: "100%",
                    maxHeight: "100%",
                  }}
                >
                  <img
                    src={src}
                    alt=""
                    draggable={false}
                    className="h-full w-full object-contain object-center"
                    style={{
                      transformOrigin: "50% 35%",
                      transform: isActive
                        ? `translate(${toPan}) scale(1.04)`
                        : `translate(${fromPan}) scale(1)`,
                      transition: "transform 4000ms linear",
                    }}
                  />
                </div>
              </div>
            </div>
          )
        })}

        {/* Warm burgundy-tinted radial vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 85% 75% at 50% 45%, transparent 52%, rgba(43, 22, 28, 0.45) 100%)",
          }}
        />
        {/* Top subtle scrim for Skip button legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#2b1a1f]/45 to-transparent"
        />

        {/* Bottom Scrim + Calligraphy Wipe Caption */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 text-center"
          style={{
            paddingBottom: "max(3rem, calc(env(safe-area-inset-bottom) + 2rem))",
          }}
        >
          <div className="absolute inset-x-0 bottom-0 h-[140%] bg-gradient-to-t from-[#26141a]/80 via-[#26141a]/40 to-transparent" />

          <div className="relative flex flex-col items-center gap-2.5 px-6">
            {/* Top expanding gold line + diamond */}
            <div className="flex items-center gap-2" aria-hidden="true">
              <span
                className="h-px w-12 origin-right bg-gradient-to-r from-transparent to-[#f0d48f]"
                style={{
                  transform: captionVisible ? "scaleX(1)" : "scaleX(0)",
                  transition: "transform 1100ms cubic-bezier(0.22, 1, 0.36, 1) 200ms",
                }}
              />
              <span
                className="size-1.5 rotate-45 bg-[#f0d48f]"
                style={{
                  opacity: captionVisible ? 1 : 0,
                  transition: "opacity 600ms ease 450ms",
                }}
              />
              <span
                className="h-px w-12 origin-left bg-gradient-to-l from-transparent to-[#f0d48f]"
                style={{
                  transform: captionVisible ? "scaleX(1)" : "scaleX(0)",
                  transition: "transform 1100ms cubic-bezier(0.22, 1, 0.36, 1) 200ms",
                }}
              />
            </div>

            {/* Calligraphy Clip-Path Wipe Title */}
            <h2
              className="px-2 leading-snug text-[#fff8eb]"
              style={{
                fontFamily: kh ? "Moul, serif" : "'Great Vibes', cursive",
                fontSize: kh ? "clamp(22px, 6vw, 30px)" : "clamp(34px, 9vw, 48px)",
                textShadow: "0 2px 12px rgba(0, 0, 0, 0.45)",
                clipPath: captionVisible
                  ? "inset(-20% 0% -20% 0%)"
                  : "inset(-20% 100% -20% 0%)",
                opacity: captionVisible ? 1 : 0.35,
                transition:
                  "clip-path 1600ms cubic-bezier(0.5, 0, 0.3, 1) 550ms, opacity 1400ms ease 550ms",
              }}
            >
              {t.cardTitle}
            </h2>

            {/* Gold Gradient Host Names */}
            <p
              className="text-sm leading-relaxed sm:text-base"
              style={{
                fontFamily: kh ? "Moul, serif" : "Ovo, serif",
                backgroundImage: "linear-gradient(180deg, #fff3d1 0%, #f0d48f 55%, #d9ae48 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                filter: "drop-shadow(0 1px 6px rgba(0,0,0,0.4))",
                opacity: captionVisible ? 1 : 0,
                transform: captionVisible ? "translateY(0)" : "translateY(8px)",
                transition:
                  "opacity 850ms ease 1450ms, transform 850ms cubic-bezier(0.22, 1, 0.36, 1) 1450ms",
              }}
            >
              {hostLine}
            </p>

            {/* Dot-Separated Date */}
            <div className="flex items-center gap-3 pt-0.5">
              <span
                className="h-px w-8 origin-right bg-gradient-to-r from-transparent to-[#f0d48f]/80"
                style={{
                  transform: captionVisible ? "scaleX(1)" : "scaleX(0)",
                  transition: "transform 900ms cubic-bezier(0.22, 1, 0.36, 1) 1900ms",
                }}
              />
              <span
                className="text-xs tracking-[0.28em] text-[#fff6e5]/90 sm:text-sm"
                style={{
                  fontFamily: "Ovo, serif",
                  opacity: captionVisible ? 1 : 0,
                  transition: "opacity 800ms ease 1900ms",
                }}
              >
                08 · 03 · 2027
              </span>
              <span
                className="h-px w-8 origin-left bg-gradient-to-l from-transparent to-[#f0d48f]/80"
                style={{
                  transform: captionVisible ? "scaleX(1)" : "scaleX(0)",
                  transition: "transform 900ms cubic-bezier(0.22, 1, 0.36, 1) 1900ms",
                }}
              />
            </div>

            {/* Slide progress dots */}
            <div className="mt-2 flex items-center gap-1.5" aria-hidden="true">
              {GALLERY_PHOTOS.map((_, idx) => (
                <span
                  key={idx}
                  className="h-1 rounded-full transition-all duration-500"
                  style={{
                    width: idx === slideIndex ? "20px" : "6px",
                    backgroundColor:
                      idx === slideIndex ? "#f0d48f" : "rgba(255, 248, 235, 0.35)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top-Right Frosted Burgundy-Gold Skip Pill (available in both stages) */}
      <button
        type="button"
        onClick={handleSkipAll}
        className="absolute z-20 flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e2c27a]/45 bg-[#4b3033]/70 px-4 py-2 text-xs font-medium text-[#fbf7ef] shadow-lg backdrop-blur-md transition hover:bg-[#4b3033]/85 active:scale-95"
        style={{
          top: "max(1rem, env(safe-area-inset-top))",
          right: "max(0.75rem, env(safe-area-inset-right))",
        }}
      >
        <span>{kh ? "រំលង" : "Skip"}</span>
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
          <polygon points="5 4 15 12 5 20 5 4" />
          <line x1="19" x2="19" y1="5" y2="19" />
        </svg>
      </button>
    </div>
  )
}
