import type { CSSProperties } from "react"

interface PetalConfig {
  left: string
  fallDuration: string
  swayDuration: string
  tumbleDuration: string
  delay: string
  axis: string
  opacity: number
  size: number
  fillIndex: 0 | 1 | 2
}

const PETALS: PetalConfig[] = [
  { left: "4.1%", fallDuration: "18.15s", swayDuration: "5.17s", tumbleDuration: "14.85s", delay: "-5.07s", axis: "-0.76, 0.73, 0.55", opacity: 0.78, size: 16.3, fillIndex: 0 },
  { left: "93.4%", fallDuration: "19.36s", swayDuration: "5.47s", tumbleDuration: "13.89s", delay: "-19.81s", axis: "-0.78, 1.37, 0.17", opacity: 0.79, size: 16.7, fillIndex: 1 },
  { left: "18.4%", fallDuration: "18.37s", swayDuration: "5.33s", tumbleDuration: "9.21s", delay: "-12.93s", axis: "0.81, 0.60, 0.25", opacity: 0.85, size: 19.6, fillIndex: 0 },
  { left: "79.7%", fallDuration: "23.23s", swayDuration: "7.43s", tumbleDuration: "9.14s", delay: "-0.82s", axis: "0.08, 0.63, 0.31", opacity: 0.8, size: 19.4, fillIndex: 1 },
  { left: "28.6%", fallDuration: "20.94s", swayDuration: "5.60s", tumbleDuration: "13.94s", delay: "-2.57s", axis: "0.58, 0.42, 0.06", opacity: 0.67, size: 25.4, fillIndex: 2 },
  { left: "69.9%", fallDuration: "23.25s", swayDuration: "5.56s", tumbleDuration: "9.51s", delay: "-6.41s", axis: "-0.24, 0.47, 0.35", opacity: 0.67, size: 21.4, fillIndex: 0 },
  { left: "13.5%", fallDuration: "21.50s", swayDuration: "7.04s", tumbleDuration: "10.56s", delay: "-23.38s", axis: "0.49, 0.99, 0.19", opacity: 0.79, size: 21.7, fillIndex: 1 },
  { left: "86.0%", fallDuration: "16.97s", swayDuration: "7.79s", tumbleDuration: "9.86s", delay: "-10.27s", axis: "-0.89, 1.27, 0.32", opacity: 0.71, size: 21.7, fillIndex: 0 },
  { left: "50.1%", fallDuration: "22.76s", swayDuration: "7.02s", tumbleDuration: "13.02s", delay: "-0.08s", axis: "0.68, 0.95, 0.24", opacity: 0.78, size: 21.7, fillIndex: 1 },
  { left: "38.2%", fallDuration: "20.10s", swayDuration: "6.10s", tumbleDuration: "11.40s", delay: "-8.50s", axis: "-0.45, 0.85, 0.22", opacity: 0.72, size: 18.5, fillIndex: 2 },
  { left: "61.5%", fallDuration: "19.80s", swayDuration: "6.40s", tumbleDuration: "12.20s", delay: "-15.10s", axis: "0.62, 0.71, 0.30", opacity: 0.74, size: 20.2, fillIndex: 0 },
]

const PETAL_PATH =
  "M21 38C15.5 35.5 8.5 29.5 6.2 21.5 4.4 15 6 9.2 10.2 6.2 12.6 4.5 15.2 4.8 17.4 5.4 19.8 4 23.2 3.4 26.6 4.6 31.8 6.4 35 11.6 34 18.4 32.9 26.4 27.6 33.8 21 38Z"

export function FallingPetals() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden"
      style={{ perspective: "700px", contain: "strict" }}
    >
      <svg width="0" height="0" className="absolute">
        <defs>
          <radialGradient id="petal-fill-0" cx="55%" cy="38%" r="70%">
            <stop offset="0%" stopColor="#fde6ea" />
            <stop offset="60%" stopColor="#f4b6c4" />
            <stop offset="100%" stopColor="#d98ba1" />
          </radialGradient>
          <radialGradient id="petal-fill-1" cx="55%" cy="38%" r="70%">
            <stop offset="0%" stopColor="#f9d0d9" />
            <stop offset="60%" stopColor="#e894a9" />
            <stop offset="100%" stopColor="#c46783" />
          </radialGradient>
          <radialGradient id="petal-fill-2" cx="55%" cy="38%" r="70%">
            <stop offset="0%" stopColor="#ee9fb0" />
            <stop offset="60%" stopColor="#cf5d7a" />
            <stop offset="100%" stopColor="#97304f" />
          </radialGradient>
          <linearGradient id="petal-curl" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2a0010" stopOpacity="0.35" />
            <stop offset="30%" stopColor="#2a0010" stopOpacity="0" />
            <stop offset="80%" stopColor="#2a0010" stopOpacity="0" />
            <stop offset="100%" stopColor="#2a0010" stopOpacity="0.25" />
          </linearGradient>
          <linearGradient id="petal-base" x1="0.2" y1="0" x2="0.5" y2="1">
            <stop offset="62%" stopColor="#fff4e8" stopOpacity="0" />
            <stop offset="100%" stopColor="#fff4e8" stopOpacity="0.75" />
          </linearGradient>
        </defs>
      </svg>

      {PETALS.map((petal, idx) => (
        <div
          key={idx}
          className="absolute -top-12"
          style={{
            left: petal.left,
            animation: `${petal.fallDuration} linear ${petal.delay} infinite normal none running petal-fall, ${petal.swayDuration} ease-in-out ${petal.delay} infinite alternate none running petal-sway`,
          }}
        >
          <div
            style={
              {
                "--petal-axis": petal.axis,
                animation: `${petal.tumbleDuration} linear ${petal.delay} infinite normal none running petal-tumble`,
                opacity: petal.opacity,
              } as CSSProperties
            }
          >
            <svg width={petal.size} height={petal.size} viewBox="0 0 40 40">
              <path d={PETAL_PATH} fill={`url(#petal-fill-${petal.fillIndex})`} />
              <path d={PETAL_PATH} fill="url(#petal-curl)" />
              <path d={PETAL_PATH} fill="url(#petal-base)" />
              <path d="M21 37C19 28 15 17 11 9" stroke="#2a0010" strokeOpacity="0.07" strokeWidth="0.6" fill="none" />
              <path d="M21 37C21 27 21 16 20 7" stroke="#2a0010" strokeOpacity="0.07" strokeWidth="0.6" fill="none" />
              <path d="M21 37C24 28 27 17 30 9" stroke="#2a0010" strokeOpacity="0.07" strokeWidth="0.6" fill="none" />
              <path
                d="M8.5 13C10 8 13.5 6 17 6.6M19.8 5.2C23.5 3.9 29 5 32.2 9.5"
                stroke="white"
                strokeOpacity="0.2"
                strokeWidth="1.1"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </div>
        </div>
      ))}
    </div>
  )
}
