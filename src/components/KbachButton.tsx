import { useId } from "react"

interface KbachButtonProps {
  label: string
  href?: string
  onClick?: () => void
  type?: "button" | "submit"
}

const KBACH_PATH =
  "M 46 8 L 354 8 Q 358 16 366 16 C 378 16 380 26 392 40 C 380 54 378 64 366 64 Q 358 64 354 72 L 46 72 Q 42 64 34 64 C 22 64 20 54 8 40 C 20 26 22 16 34 16 Q 42 16 46 8 Z"

export function KbachButton({
  label,
  href,
  onClick,
  type = "button",
}: KbachButtonProps) {
  const uid = useId().replace(/:/g, "")

  const svgChrome = (
    <>
      <svg
        viewBox="0 0 400 80"
        className="absolute inset-0 h-full w-full drop-shadow-[0_3px_4px_rgba(0,0,0,0.25)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`kbach-fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cfb688" />
            <stop offset="0.45" stopColor="#b28a40" />
            <stop offset="0.55" stopColor="#a47825" />
            <stop offset="1" stopColor="#89641f" />
          </linearGradient>
          <radialGradient
            id={`kbach-sheen-${uid}`}
            cx="0.5"
            cy="0.42"
            r="0.5"
            gradientTransform="matrix(1 0 0 0.35 0 0.27)"
          >
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`kbach-clip-${uid}`}>
            <path d={KBACH_PATH} />
          </clipPath>
          <linearGradient id={`kbach-glint-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path d={KBACH_PATH} fill={`url(#kbach-fill-${uid})`} />
        <path d={KBACH_PATH} fill={`url(#kbach-sheen-${uid})`} />
        <g clipPath={`url(#kbach-clip-${uid})`}>
          <g transform="skewX(-25)">
            <rect x="-120" y="-10" width="70" height="100" fill={`url(#kbach-glint-${uid})`}>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; 560 0; 560 0"
                keyTimes="0; 0.45; 1"
                calcMode="spline"
                keySplines="0.45 0 0.55 1; 0 0 1 1"
                dur="6s"
                repeatCount="indefinite"
              />
            </rect>
          </g>
        </g>
        <path d={KBACH_PATH} fill="none" stroke="#6d4f19" strokeWidth="1.6" />
        <path
          d={KBACH_PATH}
          fill="none"
          stroke="#75551b"
          strokeOpacity="0.6"
          strokeWidth="1.2"
          transform="translate(200 40) scale(0.955 0.8) translate(-200 -40)"
        />
        <path
          d={KBACH_PATH}
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.45"
          strokeWidth="0.8"
          transform="translate(200 41) scale(0.955 0.8) translate(-200 -40)"
        />
      </svg>
      <span
        className="relative"
        style={{ textShadow: "rgba(0, 0, 0, 0.3) 0px 1px 2px" }}
      >
        {label}
      </span>
    </>
  )

  const sharedClass =
    "relative flex w-[min(270px,82vw)] cursor-pointer items-center justify-center text-xs transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] sm:w-[290px] md:w-[310px] md:text-sm"
  const sharedStyle = {
    aspectRatio: "5 / 1",
    fontFamily: "Moul, serif",
    color: "#ffffff",
  }

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={sharedClass}
        style={sharedStyle}
      >
        {svgChrome}
      </a>
    )
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={sharedClass}
      style={sharedStyle}
    >
      {svgChrome}
    </button>
  )
}
