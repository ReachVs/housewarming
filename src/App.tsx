import { FormEvent, useEffect, useRef, useState } from "react"
import { FallingPetals } from "./components/FallingPetals"
import { GoldCoupleMark } from "./components/GoldCoupleMark"
import { KbachButton } from "./components/KbachButton"
import { Reveal } from "./components/Reveal"
import {
  CALENDAR_URL,
  COPY,
  EVENT_DATE_ISO,
  GALLERY_PHOTOS,
  INITIAL_WISHES,
  Language,
  MAP_EMBED_URL,
  MAP_URL,
  TIMELINE,
  toKhmerDigits,
} from "./data/invitationData"

const SQUIRCLE_PATH =
  "M100.00 50.00L99.93 58.12L99.71 62.87L99.36 66.82L98.86 70.31L98.21 73.46L97.43 76.36L96.50 79.03L95.43 81.50L94.21 83.79L92.85 85.91L91.34 87.88L89.69 89.69L87.88 91.34L85.91 92.85L83.79 94.21L81.50 95.43L79.03 96.50L76.36 97.43L73.46 98.21L70.31 98.86L66.82 99.36L62.87 99.71L58.12 99.93L50.00 100.00L41.88 99.93L37.13 99.71L33.18 99.36L29.69 98.86L26.54 98.21L23.64 97.43L20.97 96.50L18.50 95.43L16.21 94.21L14.09 92.85L12.12 91.34L10.31 89.69L8.66 87.88L7.15 85.91L5.79 83.79L4.57 81.50L3.50 79.03L2.57 76.36L1.79 73.46L1.14 70.31L0.64 66.82L0.29 62.87L0.07 58.12L0.00 50.00L0.07 41.88L0.29 37.13L0.64 33.18L1.14 29.69L1.79 26.54L2.57 23.64L3.50 20.97L4.57 18.50L5.79 16.21L7.15 14.09L8.66 12.12L10.31 10.31L12.12 8.66L14.09 7.15L16.21 5.79L18.50 4.57L20.97 3.50L23.64 2.57L26.54 1.79L29.69 1.14L33.18 0.64L37.13 0.29L41.88 0.07L50.00 0.00L58.12 0.07L62.87 0.29L66.82 0.64L70.31 1.14L73.46 1.79L76.36 2.57L79.03 3.50L81.50 4.57L83.79 5.79L85.91 7.15L87.88 8.66L89.69 10.31L91.34 12.12L92.85 14.09L94.21 16.21L95.43 18.50L96.50 20.97L97.43 23.64L98.21 26.54L98.86 29.69L99.36 33.18L99.71 37.13L99.93 41.88Z"

const SQUIRCLE_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${SQUIRCLE_PATH}'/></svg>`,
)}")`

const WAVE_RIGHT_PATH =
  "M19.00 0.00 L20.96 4.17 L22.88 8.33 L24.74 12.50 L26.50 16.67 L28.13 20.83 L29.61 25.00 L30.90 29.17 L31.99 33.33 L32.86 37.50 L33.49 41.67 L33.87 45.83 L34.00 50.00 L33.87 54.17 L33.49 58.33 L32.86 62.50 L31.99 66.67 L30.90 70.83 L29.61 75.00 L28.13 79.17 L26.50 83.33 L24.74 87.50 L22.88 91.67 L20.96 95.83 L19.00 100.00"

const WAVE_LEFT_PATH =
  "M19.00 0.00 L17.04 4.17 L15.12 8.33 L13.26 12.50 L11.50 16.67 L9.87 20.83 L8.39 25.00 L7.10 29.17 L6.01 33.33 L5.14 37.50 L4.51 41.67 L4.13 45.83 L4.00 50.00 L4.13 54.17 L4.51 58.33 L5.14 62.50 L6.01 66.67 L7.10 70.83 L8.39 75.00 L9.87 79.17 L11.50 83.33 L13.26 87.50 L15.12 91.67 L17.04 95.83 L19.00 100.00"

function DiamondDivider() {
  return (
    <div className="flex justify-center py-3">
      <div className="flex items-center gap-2" aria-hidden="true">
        <span
          className="h-px w-16 sm:w-24"
          style={{
            background: "linear-gradient(to right, transparent, var(--scratch-line))",
          }}
        />
        <span
          className="size-1.5 rotate-45"
          style={{ background: "var(--scratch-line)" }}
        />
        <span
          className="h-px w-16 sm:w-24"
          style={{
            background: "linear-gradient(to left, transparent, var(--scratch-line))",
          }}
        />
      </div>
    </div>
  )
}

function App() {
  const [language, setLanguage] = useState<Language>("kh")
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [khqrCurrency, setKhqrCurrency] = useState<"usd" | "khr">("usd")
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [wishes, setWishes] = useState(INITIAL_WISHES)
  const [showWishForm, setShowWishForm] = useState(false)
  const [attendance, setAttendance] = useState<"yes" | "no">("yes")
  const [wishSubmitted, setWishSubmitted] = useState(false)
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  })

  const audioRef = useRef<HTMLAudioElement>(null)
  const kh = language === "kh"
  const t = COPY[language]

  // Live countdown timer
  useEffect(() => {
    const update = () => {
      const target = new Date(EVENT_DATE_ISO).getTime()
      const diff = Math.max(0, target - Date.now())
      setTimeLeft({
        days: Math.floor(diff / 86_400_000),
        hours: Math.floor((diff / 3_600_000) % 24),
        minutes: Math.floor((diff / 60_000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      })
    }
    update()
    const id = window.setInterval(update, 1000)
    return () => window.clearInterval(id)
  }, [])

  // Fade out hero scroll hint after user scrolls natively
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Keyboard navigation for gallery lightbox
  useEffect(() => {
    if (lightbox === null) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null)
      if (e.key === "ArrowLeft") {
        setLightbox((i) =>
          i === null ? null : (i + GALLERY_PHOTOS.length - 1) % GALLERY_PHOTOS.length,
        )
      }
      if (e.key === "ArrowRight") {
        setLightbox((i) => (i === null ? null : (i + 1) % GALLERY_PHOTOS.length))
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [lightbox])

  const toggleMusic = async () => {
    if (!audioRef.current) return
    if (musicPlaying) {
      audioRef.current.pause()
      setMusicPlaying(false)
    } else {
      try {
        await audioRef.current.play()
        setMusicPlaying(true)
      } catch {
        setMusicPlaying(false)
      }
    }
  }

  const handleWishSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const name = String(form.get("name") || "").trim()
    const message = String(form.get("message") || "").trim()
    if (!name || !message) return
    const now = new Date()
    const dd = String(now.getDate()).padStart(2, "0")
    const mm = String(now.getMonth() + 1).padStart(2, "0")
    const yyyy = now.getFullYear()
    const hh = String(now.getHours()).padStart(2, "0")
    const min = String(now.getMinutes()).padStart(2, "0")
    const ampm = now.getHours() >= 12 ? "PM" : "AM"
    setWishes((prev) => [
      {
        name,
        message,
        timestamp: `${dd}-${mm}-${yyyy} | ${hh}:${min}${ampm}`,
      },
      ...prev,
    ])
    setWishSubmitted(true)
    e.currentTarget.reset()
  }

  const formatNum = (n: number) => (kh ? toKhmerDigits(n) : String(n).padStart(2, "0"))

  return (
    <div className="relative min-h-dvh w-full overflow-x-clip">
      <audio
        id="welcome-music"
        ref={audioRef}
        loop
        preload="auto"
        playsInline
        src="/assets/wedding.mp3"
      />

      {/* Full-viewport fixed floral paper backdrop — fits every screen from 320px phones to 4K PC */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10"
        style={{
          background:
            "linear-gradient(rgb(251, 247, 239) 0%, rgb(249, 241, 234) 45%, rgb(243, 223, 221) 100%)",
        }}
      >
        <img
          alt=""
          className="h-full w-full object-cover object-bottom"
          src="/assets/blush-paper.jpeg"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(rgba(251, 247, 239, 0.08) 30%, rgba(249, 241, 234, 0.65) 100%)",
          }}
        />
      </div>

      {/* 3D Falling Rose Petals across full viewport */}
      <FallingPetals />

      {/* Safe-area-aware floating music & language buttons */}
      <div
        className="fixed z-50 flex flex-col gap-2"
        style={{
          top: "max(1rem, env(safe-area-inset-top))",
          right: "max(0.75rem, env(safe-area-inset-right))",
        }}
      >
        <button
          type="button"
          aria-label={musicPlaying ? "Pause music" : "Play music"}
          onClick={toggleMusic}
          className="grid size-10 cursor-pointer place-items-center rounded-full border border-white/50 bg-[#4b3033]/60 text-white shadow-lg backdrop-blur-md transition hover:scale-105 md:size-11"
        >
          <svg
            aria-hidden="true"
            className={`size-5 ${musicPlaying ? "animate-spin-slow" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              d="M9 18V5l11-2v13"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
            <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="17" cy="16" r="3" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Toggle language"
          onClick={() => setLanguage(kh ? "en" : "kh")}
          className="grid size-10 cursor-pointer place-items-center rounded-full border border-white/50 bg-[#4b3033]/60 text-[11px] font-medium text-white shadow-lg backdrop-blur-md transition hover:scale-105 md:size-11 md:text-xs"
          style={{ fontFamily: "Ovo, serif" }}
        >
          {kh ? "EN" : "ខ្មែរ"}
        </button>
      </div>

      {/* 1. FULL-BLEED RESPONSIVE HERO COVER SECTION */}
      <section className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden px-5 text-center sm:px-8">
        {/* Hero cover floral background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-bottom bg-no-repeat"
          style={{
            backgroundImage:
              'url("/assets/blush-cover.jpeg"), linear-gradient(rgb(251, 247, 239) 0%, rgb(249, 241, 234) 45%, rgb(243, 223, 221) 100%)',
          }}
        />
        {/* Soft bottom fade into continuous floral paper on all aspect ratios */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
          style={{
            background:
              "linear-gradient(to bottom, transparent, rgba(251, 247, 239, 0.72))",
          }}
        />

        <div
          className="relative z-10 flex w-full max-w-xl flex-col items-center"
          style={{
            paddingTop: "max(13svh, calc(env(safe-area-inset-top) + 3.5rem))",
          }}
        >
          <div className="w-full flex justify-center animate-fade-in-up">
            <GoldCoupleMark
              firstName={t.coupleShortOne}
              secondName={t.coupleShortTwo}
              size="hero"
            />
          </div>

          <h1
            className="mt-6 animate-fade-in-up animation-delay-300 md:mt-8"
            style={{
              fontFamily: "Moul, serif",
              fontSize: "clamp(19px, 4.8vw, 28px)",
              lineHeight: 1.8,
              color: "rgb(110, 59, 72)",
            }}
          >
            {t.mainTitle}
          </h1>

          <p
            className="mt-2 animate-fade-in-up animation-delay-300 sm:mt-3"
            style={{
              fontFamily: "Moul, serif",
              fontSize: "clamp(13px, 3.6vw, 18px)",
              lineHeight: 1.9,
              color: "rgb(110, 59, 72)",
            }}
          >
            {t.subtitle}
          </p>

          <div className="mt-6 flex animate-fade-in-up flex-col items-center gap-1 animation-delay-500 sm:mt-8">
            <img
              alt=""
              width={220}
              height={16}
              className="block w-[min(220px,62vw)] sm:w-[250px]"
              src="/assets/star-divider.png"
            />
            <span
              className="mt-1.5 px-2"
              style={{
                fontFamily: "Moul, serif",
                fontSize: "clamp(16px, 4.4vw, 23px)",
                lineHeight: 2,
                color: "rgb(110, 59, 72)",
              }}
            >
              {t.guestName}
            </span>
            <span
              className="h-px w-32 sm:w-44"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(167, 122, 38, 0.6), transparent)",
              }}
            />
          </div>
        </div>

        {/* Scroll down pill hint with safe-area bottom clearance */}
        <a
          href="#invitation"
          className="relative z-10 transition-all duration-500"
          style={{
            marginBottom: "max(11svh, calc(env(safe-area-inset-bottom) + 2rem))",
            opacity: scrolled ? 0 : 1,
            transform: scrolled ? "scale(0.92)" : "scale(1)",
            pointerEvents: scrolled ? "none" : "auto",
          }}
        >
          <div className="flex animate-fade-in-up items-center gap-2.5 rounded-full bg-black/30 px-4 py-2 shadow backdrop-blur-xs animation-delay-700">
            <img
              alt=""
              width={44}
              height={24}
              src="/assets/scroll.gif"
              className="h-6 w-11 object-contain"
            />
            <div className="text-left">
              <span className="block text-sm leading-tight text-white sm:text-base">
                {t.scrollHintKh}
              </span>
              <div className="text-[11px] text-white/90 sm:text-xs">{t.scrollHintSub}</div>
            </div>
          </div>
        </a>
      </section>

      {/* MAIN RESPONSIVE CONTENT CONTAINER — fluid from 320px phones to wide PC monitors */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center gap-8 sm:gap-10 md:gap-12">
        {/* 2. FORMAL INVITATION CARD SECTION */}
        <section
          id="invitation"
          className="relative -mt-8 flex w-full max-w-2xl flex-col items-center px-5 pb-8 pt-6 text-center sm:px-8 md:px-10"
          style={{ color: "rgb(110, 59, 72)" }}
        >
          <Reveal variant="blur-up" className="w-full flex justify-center">
            <GoldCoupleMark
              firstName={t.coupleShortOne}
              secondName={t.coupleShortTwo}
              size="card"
            />
          </Reveal>

          <Reveal variant="blur-up" delayMs={80} className="mt-4">
            <h2
              style={{
                fontFamily: "Moul, serif",
                fontSize: "clamp(21px, 5.5vw, 32px)",
                lineHeight: 1.7,
                color: "var(--gold-heading)",
              }}
            >
              {t.mainTitle}
            </h2>
          </Reveal>

          {/* Parents Grid */}
          <Reveal
            variant="blur-up"
            delayMs={140}
            className="mt-5 grid w-full max-w-lg grid-cols-2 gap-3 sm:gap-6"
          >
            <div className="flex flex-col items-center">
              <p
                style={{
                  fontFamily: "Moul, serif",
                  fontSize: "clamp(12px, 3.2vw, 15px)",
                  lineHeight: 1.9,
                  color: "var(--gold-heading)",
                }}
              >
                <span className="font-sans font-bold">{t.mr}</span>
                {t.groomFather}
              </p>
              <p
                style={{
                  fontFamily: "Moul, serif",
                  fontSize: "clamp(12px, 3.2vw, 15px)",
                  lineHeight: 1.9,
                  color: "var(--gold-heading)",
                }}
              >
                <span className="font-sans font-bold">{t.mrs}</span>
                {t.groomMother}
              </p>
            </div>
            <div className="flex flex-col items-center">
              <p
                style={{
                  fontFamily: "Moul, serif",
                  fontSize: "clamp(12px, 3.2vw, 15px)",
                  lineHeight: 1.9,
                  color: "var(--gold-heading)",
                }}
              >
                <span className="font-sans font-bold">{t.mr}</span>
                {t.brideFather}
              </p>
              <p
                style={{
                  fontFamily: "Moul, serif",
                  fontSize: "clamp(12px, 3.2vw, 15px)",
                  lineHeight: 1.9,
                  color: "var(--gold-heading)",
                }}
              >
                <span className="font-sans font-bold">{t.mrs}</span>
                {t.brideMother}
              </p>
            </div>
          </Reveal>

          {/* Invitation Message */}
          <Reveal variant="blur-up" delayMs={180} className="mt-6 max-w-xl">
            <p
              style={{
                fontFamily: "Moul, serif",
                fontSize: "clamp(16px, 4.2vw, 22px)",
                lineHeight: 1.9,
                color: "var(--gold-heading)",
              }}
            >
              {t.invitationTitle}
            </p>
            <p className="mt-2 text-sm leading-[1.95] sm:text-base">{t.invitationMessage}</p>
          </Reveal>

          {/* Groom & Bride with Couple Heart */}
          <Reveal variant="blur-up" delayMs={220} className="mt-7 w-full max-w-lg">
            <div className="grid w-full grid-cols-[minmax(0,1fr)_36px_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_48px_minmax(0,1fr)]">
              <div className="flex flex-col items-center">
                <p
                  style={{
                    fontFamily: "Moul, serif",
                    fontSize: "clamp(11px, 3vw, 14px)",
                    lineHeight: 1.9,
                    color: "var(--gold-heading)",
                  }}
                >
                  {t.groomLabel}
                </p>
                <p
                  className="mt-0.5"
                  style={{
                    fontFamily: "Moul, serif",
                    fontSize: "clamp(14px, 3.6vw, 19px)",
                    lineHeight: 1.9,
                    color: "rgb(110, 59, 72)",
                  }}
                >
                  {t.groomName}
                </p>
              </div>
              <img
                alt=""
                width={40}
                height={47}
                src="/assets/couple-heart.png"
                className="mx-auto w-8 sm:w-11"
              />
              <div className="flex flex-col items-center">
                <p
                  style={{
                    fontFamily: "Moul, serif",
                    fontSize: "clamp(11px, 3vw, 14px)",
                    lineHeight: 1.9,
                    color: "var(--gold-heading)",
                  }}
                >
                  {t.brideLabel}
                </p>
                <p
                  className="mt-0.5"
                  style={{
                    fontFamily: "Moul, serif",
                    fontSize: "clamp(14px, 3.6vw, 19px)",
                    lineHeight: 1.9,
                    color: "rgb(110, 59, 72)",
                  }}
                >
                  {t.brideName}
                </p>
              </div>
            </div>
          </Reveal>

          {/* Date & Venue */}
          <Reveal
            variant="blur-up"
            delayMs={260}
            className="mt-7 flex flex-col items-center"
          >
            <div id="date-card" className="flex flex-col items-center">
              <p
                className="mt-1"
                style={{
                  fontFamily: "Moul, serif",
                  fontSize: "clamp(15px, 4vw, 20px)",
                  lineHeight: 1.9,
                  color: "var(--gold-heading)",
                }}
              >
                {t.dateText}
              </p>
              <p
                className="mt-1"
                style={{
                  fontFamily: "Moul, serif",
                  fontSize: "clamp(14px, 3.6vw, 18px)",
                  lineHeight: 1.9,
                  color: "rgb(110, 59, 72)",
                }}
              >
                {t.timeText}
              </p>
            </div>
            <p
              className="mt-2 max-w-md whitespace-pre-line text-sm leading-[1.9] sm:text-base"
              style={{ color: "var(--gold-heading)" }}
            >
              {t.venue}
            </p>
          </Reveal>
        </section>

        {/* 3. COUNTDOWN SECTION */}
        <section
          id="countdown"
          className="mx-auto flex w-full max-w-xl flex-col items-center justify-center px-4 pb-4"
        >
          <Reveal variant="fade-up" className="w-full pb-6 text-center">
            <h2
              style={{
                fontFamily: "Moul, serif",
                fontSize: "clamp(17px, 4.2vw, 23px)",
                color: "rgb(110, 59, 72)",
              }}
            >
              {t.countdownTitle}
            </h2>

            <div className="mt-5 flex justify-center gap-2 sm:gap-3.5 md:gap-5">
              {[
                [timeLeft.days, t.days],
                [timeLeft.hours, t.hours],
                [timeLeft.minutes, t.minutes],
                [timeLeft.seconds, t.seconds],
              ].map(([val, label], idx) => (
                <Reveal key={String(label)} variant="scale" delayMs={idx * 70}>
                  <div
                    className="relative flex aspect-square w-[min(19vw,76px)] flex-col items-center justify-center text-white sm:w-20 md:w-24"
                    style={{
                      backgroundColor: "rgba(167, 122, 38, 0.9)",
                      maskImage: SQUIRCLE_MASK,
                      WebkitMaskImage: SQUIRCLE_MASK,
                      maskSize: "100% 100%",
                      WebkitMaskSize: "100% 100%",
                    }}
                  >
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute left-1 top-1 h-[calc(100%-0.5rem)] w-[calc(100%-0.5rem)]"
                      aria-hidden="true"
                    >
                      <path
                        d={SQUIRCLE_PATH}
                        fill="none"
                        stroke="white"
                        strokeOpacity="0.6"
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                    <span className="text-lg font-bold leading-none sm:text-2xl md:text-3xl">
                      {formatNum(Number(val))}
                    </span>
                    <span
                      className="mt-1 text-[10px] uppercase sm:text-xs md:text-sm"
                      style={{ fontFamily: "Moul, serif" }}
                    >
                      {label}
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </Reveal>

          <div className="flex w-full justify-center">
            <KbachButton label={t.addToCalendar} href={CALENDAR_URL} />
          </div>
        </section>

        {/* 4. SCHEDULE / WAVY TIMELINE SECTION */}
        <section id="schedule" className="relative w-full max-w-2xl px-4 py-2 sm:px-8">
          <Reveal variant="fade-up" className="text-center">
            <h2
              className="mb-3"
              style={{
                fontFamily: "Moul, serif",
                fontSize: "clamp(17px, 4.2vw, 23px)",
                color: "rgb(110, 59, 72)",
              }}
            >
              {t.scheduleTitle}
            </h2>
            <p
              className="text-sm leading-relaxed sm:text-base"
              style={{ fontFamily: "Moul, serif", color: "rgb(110, 59, 72)" }}
            >
              {t.scheduleDate}
            </p>
            <DiamondDivider />
          </Reveal>

          <div className="mx-auto w-full max-w-xl pt-2">
            {TIMELINE.map((item, idx) => {
              const isRight = idx % 2 === 0
              const timeText = kh ? item.timeKh : item.timeEn
              const titleText = kh ? item.titleKh : item.titleEn

              return (
                <div
                  key={item.timeEn}
                  className="grid min-h-16 items-center sm:min-h-20"
                  style={{
                    gridTemplateColumns: "minmax(0px, 1fr) 38px minmax(0px, 1fr)",
                  }}
                >
                  {/* Left Column */}
                  <div className="pr-2 sm:pr-4">
                    {!isRight && (
                      <Reveal variant="left" className="text-right">
                        <p
                          className="text-xs leading-relaxed sm:text-sm"
                          style={{
                            fontFamily: "Moul, serif",
                            backgroundImage: "var(--scratch-gold)",
                            WebkitBackgroundClip: "text",
                            backgroundClip: "text",
                            color: "transparent",
                          }}
                        >
                          {t.timePrefix}
                          <span className="whitespace-nowrap">{timeText}</span>
                        </p>
                        <p
                          className="mt-1 text-[13px] leading-relaxed sm:text-[15px]"
                          style={{
                            color: "rgb(110, 59, 72)",
                            fontFamily: "Battambang, sans-serif",
                          }}
                        >
                          {titleText}
                        </p>
                      </Reveal>
                    )}
                  </div>

                  {/* Center Golden Sine Wave */}
                  <div className="relative self-stretch">
                    <svg
                      viewBox="0 0 38 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 h-full w-full overflow-visible"
                      aria-hidden="true"
                    >
                      <path
                        d={isRight ? WAVE_RIGHT_PATH : WAVE_LEFT_PATH}
                        strokeLinejoin="round"
                        fill="none"
                        stroke="#e2c27a"
                        strokeWidth="1.2"
                        strokeOpacity="0.75"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                    <span
                      className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{
                        left: isRight ? "34px" : "4px",
                        backgroundColor: "rgb(226, 194, 122)",
                        boxShadow: "rgb(226, 194, 122) 0px 0px 8px",
                      }}
                    />
                  </div>

                  {/* Right Column */}
                  <div className="pl-2 sm:pl-4">
                    {isRight && (
                      <Reveal variant="right" className="text-left">
                        <p
                          className="text-xs leading-relaxed sm:text-sm"
                          style={{
                            fontFamily: "Moul, serif",
                            backgroundImage: "var(--scratch-gold)",
                            WebkitBackgroundClip: "text",
                            backgroundClip: "text",
                            color: "transparent",
                          }}
                        >
                          {t.timePrefix}
                          <span className="whitespace-nowrap">{timeText}</span>
                        </p>
                        <p
                          className="mt-1 text-[13px] leading-relaxed sm:text-[15px]"
                          style={{
                            color: "rgb(110, 59, 72)",
                            fontFamily: "Battambang, sans-serif",
                          }}
                        >
                          {titleText}
                        </p>
                      </Reveal>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* 5. LOCATION SECTION WITH REAL GOOGLE MAPS EMBED */}
        <section
          id="location"
          className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-4 sm:px-8"
        >
          <Reveal variant="fade-up" className="w-full text-center">
            <h2
              className="text-center"
              style={{
                fontFamily: "Moul, serif",
                fontSize: "clamp(17px, 4.2vw, 23px)",
                color: "rgb(110, 59, 72)",
              }}
            >
              {t.locationTitle}
            </h2>
            <p
              className="mx-auto max-w-lg whitespace-pre-line px-2 py-2 text-center text-sm leading-relaxed sm:text-base"
              style={{ color: "rgb(110, 59, 72)" }}
            >
              {t.venue}
            </p>
          </Reveal>

          <Reveal variant="scale" className="w-full py-4">
            <iframe
              title="Event Location Map"
              src={MAP_EMBED_URL}
              className="h-[280px] w-full rounded-xl border-0 shadow-md sm:h-[340px] md:h-[400px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </Reveal>

          <div className="mt-2 flex w-full justify-center">
            <KbachButton label={t.openGoogleMap} href={MAP_URL} />
          </div>
        </section>

        {/* 6. PHOTO GALLERY SECTION — 2 columns on mobile, 4 columns on tablet/PC */}
        <section
          id="gallery"
          className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 sm:px-8"
        >
          <Reveal variant="fade-up">
            <h2
              className="mb-5 text-center"
              style={{
                fontFamily: "Moul, serif",
                fontSize: "clamp(17px, 4.2vw, 23px)",
                color: "rgb(110, 59, 72)",
              }}
            >
              {t.galleryTitle}
            </h2>
          </Reveal>

          <div className="my-2 grid w-full grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-5">
            {GALLERY_PHOTOS.map((src, index) => (
              <Reveal key={src} variant="fade-up" delayMs={index * 80}>
                <button
                  type="button"
                  onClick={() => setLightbox(index)}
                  aria-label={`Open photo ${index + 1}`}
                  className="block w-full cursor-pointer overflow-hidden rounded-xl shadow-sm transition-shadow hover:shadow-md"
                >
                  <img
                    alt={`Wedding portrait ${index + 1}`}
                    loading="lazy"
                    src={src}
                    className="aspect-[9/16] w-full rounded-xl object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                </button>
              </Reveal>
            ))}
          </div>

          <div className="pt-4">
            <DiamondDivider />
          </div>
        </section>

        {/* 7. GRATITUDE & APOLOGY SECTION */}
        <section id="gratitude" className="w-full max-w-2xl px-6 py-4 text-center sm:px-8">
          <Reveal variant="fade-up">
            <h2
              className="mb-4"
              style={{
                fontFamily: "Moul, serif",
                fontSize: "clamp(17px, 4.2vw, 23px)",
                color: "rgb(110, 59, 72)",
              }}
            >
              {t.gratitudeTitle}
            </h2>
            <p
              className="text-sm leading-[1.95] sm:text-base"
              style={{ color: "rgb(110, 59, 72)" }}
            >
              {t.gratitudeMessage}
            </p>
          </Reveal>
        </section>

        {/* 8. KHQR GIFT SECTION */}
        <section id="khqr" className="flex w-full max-w-xl flex-col items-center gap-4 px-4">
          <Reveal variant="fade-up" className="flex flex-col items-center gap-4">
            <h2
              className="text-center"
              style={{
                fontFamily: "Moul, serif",
                fontSize: "clamp(17px, 4.2vw, 23px)",
                color: "rgb(110, 59, 72)",
              }}
            >
              {t.khqrTitle}
            </h2>

            {/* Animated sliding USD / KHR currency pill toggle */}
            <div
              className="relative inline-flex items-center rounded-lg p-1"
              style={{ backgroundColor: "rgba(167, 122, 38, 0.2)" }}
            >
              <div
                className="absolute top-1 h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-md transition-all duration-300 ease-out"
                style={{
                  backgroundColor: "rgb(167, 122, 38)",
                  left: khqrCurrency === "usd" ? "4px" : "calc(50%)",
                }}
              />
              <button
                type="button"
                onClick={() => setKhqrCurrency("usd")}
                className="relative z-10 min-w-[80px] cursor-pointer px-4 py-1.5 text-sm font-bold transition-colors duration-300"
                style={{
                  color: khqrCurrency === "usd" ? "#ffffff" : "rgb(167, 122, 38)",
                }}
              >
                {t.usdLabel}
              </button>
              <button
                type="button"
                onClick={() => setKhqrCurrency("khr")}
                className="relative z-10 min-w-[80px] cursor-pointer px-4 py-1.5 text-sm font-bold transition-colors duration-300"
                style={{
                  color: khqrCurrency === "khr" ? "#ffffff" : "rgb(167, 122, 38)",
                }}
              >
                {t.khrLabel}
              </button>
            </div>

            <div className="flex w-full flex-col items-center pt-2">
              <div className="relative overflow-hidden rounded-2xl border border-[#a77a26]/30 bg-white/80 p-3 shadow-sm">
                <img
                  alt={`KHQR Code (${khqrCurrency.toUpperCase()})`}
                  width={220}
                  height={220}
                  src="/assets/qr-blur.png"
                  className="w-[min(220px,65vw)] rounded-xl"
                />
                <span
                  className="mt-2 block text-center text-xs font-semibold sm:text-sm"
                  style={{ color: "rgb(167, 122, 38)" }}
                >
                  {khqrCurrency === "usd" ? "ABA / KHQR · USD ($)" : "ABA / KHQR · KHR (៛)"}
                </span>
              </div>
            </div>
          </Reveal>

          <DiamondDivider />
        </section>

        {/* 9. GUEST WISHES & RSVP SECTION — 1 column on mobile, 2 columns on tablet/PC */}
        <section
          id="messages"
          className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 sm:px-8"
        >
          <Reveal variant="fade-up" className="w-full text-center">
            <h2
              className="mb-4 text-center"
              style={{
                fontFamily: "Moul, serif",
                fontSize: "clamp(17px, 4.2vw, 23px)",
                color: "rgb(110, 59, 72)",
              }}
            >
              {t.messagesTitle}
            </h2>

            <button
              type="button"
              onClick={() => {
                setShowWishForm((v) => !v)
                setWishSubmitted(false)
              }}
              className="mb-4 cursor-pointer rounded-full border border-[#a77a26]/50 bg-[#a77a26]/15 px-5 py-2.5 text-xs font-semibold text-[#6e3b48] transition hover:bg-[#a77a26]/25 sm:text-sm"
              style={{ fontFamily: "Moul, serif" }}
            >
              {t.writeWishBtn}
            </button>
          </Reveal>

          {showWishForm && (
            <div className="mb-5 w-full max-w-lg rounded-xl border border-[#a77a26]/35 bg-white/75 p-4 shadow-sm backdrop-blur-sm sm:p-5">
              {wishSubmitted ? (
                <p className="py-3 text-center text-sm font-medium text-[#6e3b48]">
                  {t.wishSent}
                </p>
              ) : (
                <form onSubmit={handleWishSubmit} className="flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttendance("yes")}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium transition sm:text-sm ${
                        attendance === "yes"
                          ? "border-[#a77a26] bg-[#a77a26] text-white"
                          : "border-[#a77a26]/35 bg-white/80 text-[#6e3b48]"
                      }`}
                    >
                      ✓ {t.attendingYes}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("no")}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium transition sm:text-sm ${
                        attendance === "no"
                          ? "border-[#6e3b48] bg-[#6e3b48] text-white"
                          : "border-[#a77a26]/35 bg-white/80 text-[#6e3b48]"
                      }`}
                    >
                      × {t.attendingNo}
                    </button>
                  </div>
                  <input
                    name="name"
                    required
                    placeholder={t.namePlaceholder}
                    className="w-full rounded-lg border border-[#a77a26]/35 bg-white/90 px-3.5 py-2.5 text-base text-[#6e3b48] outline-none focus:border-[#a77a26] sm:text-sm"
                  />
                  <textarea
                    name="message"
                    required
                    rows={3}
                    placeholder={t.messagePlaceholder}
                    className="w-full rounded-lg border border-[#a77a26]/35 bg-white/90 px-3.5 py-2.5 text-base text-[#6e3b48] outline-none focus:border-[#a77a26] sm:text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-lg bg-[#a77a26] py-2.5 text-sm font-semibold text-white transition hover:bg-[#8e661d]"
                  >
                    {t.sendWish}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Masked Glassmorphic Wishes Feed */}
          <div
            className="mx-auto mt-1 w-full"
            style={{ "--primary-color": "#a77a26" } as React.CSSProperties}
          >
            <div
              className="scrollbar-hide relative max-h-[580px] overflow-y-auto rounded-xl bg-white/5 backdrop-blur-sm md:max-h-[640px]"
              style={{
                maskImage:
                  "linear-gradient(transparent, black 40px, black calc(100% - 40px), transparent)",
                WebkitMaskImage:
                  "linear-gradient(transparent, black 40px, black calc(100% - 40px), transparent)",
              }}
            >
              <div className="grid w-full grid-cols-1 gap-4 p-3 py-8 sm:p-4 sm:py-8 md:grid-cols-2">
                {wishes.map((wish, idx) => (
                  <article
                    key={`${wish.name}-${idx}`}
                    className="flex flex-col justify-between rounded-xl p-5 backdrop-blur-sm transition-all duration-300"
                    style={{
                      backgroundColor:
                        "color-mix(in srgb, var(--primary-color) 20%, transparent)",
                      border:
                        "1px solid color-mix(in srgb, var(--primary-color) 35%, transparent)",
                    }}
                  >
                    <div>
                      <div
                        className="mb-2 text-base font-semibold"
                        style={{ color: "var(--primary-color)" }}
                      >
                        {wish.name}
                      </div>
                      <div
                        className="mb-3 border-b-2"
                        style={{
                          borderColor:
                            "color-mix(in srgb, var(--primary-color) 55%, transparent)",
                        }}
                      />
                      <div
                        className="mb-3 text-base italic leading-relaxed"
                        style={{ color: "var(--primary-color)" }}
                      >
                        "{wish.message}"
                      </div>
                    </div>
                    <div
                      className="text-right text-xs font-medium"
                      style={{
                        color:
                          "color-mix(in srgb, var(--primary-color) 75%, transparent)",
                      }}
                    >
                      {wish.timestamp}
                    </div>
                  </article>
                ))}
                <div className="col-span-full flex justify-center py-4">
                  <div
                    className="text-sm font-medium"
                    style={{
                      color:
                        "color-mix(in srgb, var(--primary-color) 65%, transparent)",
                    }}
                  >
                    {t.endOfWishes}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10. FOOTER with safe-area bottom padding */}
        <footer
          className="relative w-full px-4 pt-8 text-center"
          style={{
            paddingBottom: "max(4rem, calc(env(safe-area-inset-bottom) + 2.5rem))",
          }}
        >
          <DiamondDivider />
          <div
            className="mt-4 text-4xl sm:text-5xl"
            style={{ fontFamily: "'Great Vibes', cursive", color: "#a77a26" }}
          >
            S <span className="text-xl sm:text-2xl">♥</span> L
          </div>
          <p
            className="mx-auto mt-3 max-w-sm text-xs leading-loose sm:text-sm"
            style={{ fontFamily: "Moul, serif", color: "rgb(110, 59, 72)" }}
          >
            {t.footerNote}
          </p>
          <small
            className="mt-2 block text-xs tracking-[0.28em] sm:text-sm"
            style={{ fontFamily: "Ovo, serif", color: "rgba(167, 122, 38, 0.85)" }}
          >
            25 · 12 · 2026
          </small>
        </footer>
      </main>

      {/* GALLERY LIGHTBOX MODAL */}
      {lightbox !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Wedding photo viewer"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231318]/95 p-4 sm:p-8"
        >
          <button
            type="button"
            aria-label="Close photo"
            onClick={() => setLightbox(null)}
            className="absolute right-4 top-4 grid size-11 cursor-pointer place-items-center rounded-full bg-white/15 text-2xl text-white transition hover:bg-white/25"
            style={{ top: "max(1rem, env(safe-area-inset-top))" }}
          >
            ×
          </button>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation()
              setLightbox((lightbox + GALLERY_PHOTOS.length - 1) % GALLERY_PHOTOS.length)
            }}
            className="absolute left-3 top-1/2 grid h-14 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-lg bg-white/15 text-3xl text-white transition hover:bg-white/25"
          >
            ‹
          </button>
          <img
            alt={`Wedding portrait ${lightbox + 1}`}
            src={GALLERY_PHOTOS[lightbox]}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[86dvh] max-w-[90vw] rounded-lg object-contain shadow-2xl"
          />
          <button
            type="button"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation()
              setLightbox((lightbox + 1) % GALLERY_PHOTOS.length)
            }}
            className="absolute right-3 top-1/2 grid h-14 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-lg bg-white/15 text-3xl text-white transition hover:bg-white/25"
          >
            ›
          </button>
        </div>
      )}
    </div>
  )
}

export default App
