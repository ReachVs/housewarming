interface GoldCoupleMarkProps {
  firstName: string
  secondName: string
  size?: "hero" | "card"
}

export function GoldCoupleMark({
  firstName,
  secondName,
  size = "hero",
}: GoldCoupleMarkProps) {
  const fontSize =
    size === "hero"
      ? "clamp(32px, 9.5vw, 54px)"
      : "clamp(28px, 8vw, 44px)"

  return (
    <div
      role="img"
      aria-label={`${firstName} & ${secondName}`}
      className="w-full max-w-[380px] select-none"
    >
      <div
        aria-hidden="true"
        className="text-center"
        style={{
          fontFamily: "Fasthand, cursive",
          fontSize,
          lineHeight: 1.32,
          transform: "translateX(0.14em)",
        }}
      >
        <p className="pr-[1.05em]">
          <img
            alt=""
            width={40}
            height={41}
            className="mr-[-0.3em] inline-block h-[0.88em] w-auto align-[-0.05em]"
            src="/assets/name-curl.png"
          />
          <span
            className="relative -mx-[0.38em] -my-[0.6em] inline-grid"
            style={{
              filter:
                "drop-shadow(rgb(122, 84, 23) 0px 1px 0px) drop-shadow(rgba(111, 85, 39, 0.35) 0px 3px 3px)",
            }}
          >
            <span
              className="col-start-1 row-start-1 px-[0.5em] py-[0.6em]"
              style={{
                color: "rgb(154, 109, 31)",
                WebkitTextStroke: "1.5px rgb(154, 109, 31)",
              }}
            >
              {firstName}
            </span>
            <span
              className="col-start-1 row-start-1 px-[0.5em] py-[0.6em]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(164deg, rgb(251, 233, 166) 0.71em, rgb(224, 182, 74) 1.18em, rgb(183, 132, 42) 1.65em, rgb(217, 174, 72) 2.05em, rgb(183, 132, 42) 2.45em, rgb(224, 182, 74) 2.92em, rgb(251, 233, 166) 3.39em)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {firstName}
            </span>
          </span>
          <img
            alt=""
            width={37}
            height={31}
            className="ml-[0.1em] inline-block h-auto w-[0.8em] align-[0.3em]"
            src="/assets/name-heart.png"
          />
        </p>

        <p className="mt-[0.1em] pb-[0.42em] pl-[0.6em]">
          <span className="relative inline-block">
            <img
              alt=""
              width={204}
              height={57}
              className="pointer-events-none absolute top-full w-[4.2em] max-w-none -translate-y-[67%]"
              src="/assets/name-swash.png"
              style={{ left: "min(-0.85em, 50% - 2.4em)" }}
            />
            <span
              className="relative -mx-[0.38em] -my-[0.6em] inline-grid"
              style={{
                filter:
                  "drop-shadow(rgb(122, 84, 23) 0px 1px 0px) drop-shadow(rgba(111, 85, 39, 0.35) 0px 3px 3px)",
              }}
            >
              <span
                className="col-start-1 row-start-1 px-[0.5em] py-[0.6em]"
                style={{
                  color: "rgb(154, 109, 31)",
                  WebkitTextStroke: "1.5px rgb(154, 109, 31)",
                }}
              >
                {secondName}
              </span>
              <span
                className="col-start-1 row-start-1 px-[0.5em] py-[0.6em]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(164deg, rgb(251, 233, 166) 1.88em, rgb(224, 182, 74) 2.35em, rgb(183, 132, 42) 2.82em, rgb(217, 174, 72) 3.22em, rgb(183, 132, 42) 3.62em, rgb(224, 182, 74) 4.09em, rgb(251, 233, 166) 4.56em)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                {secondName}
              </span>
            </span>
          </span>
        </p>
      </div>
    </div>
  )
}
