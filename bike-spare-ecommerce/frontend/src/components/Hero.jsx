import { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";

const holdMs = 3000;
const slides = [
  {
    style: "",
    label: "motocross rider",
    kicker: "MOTORCYCLE SPARE PARTS",
    title: "KEEP YOUR",
    accent: "RIDE RUNNING.",
    text: "Find the right parts for your bike, from everyday",
    end: "maintenance to a complete rebuild.",
  },
  {
    style: "lineup",
    label: "bike lineup",
    kicker: "SHOP BY BRAND",
    title: "ALL BRANDS.",
    accent: "ONE SHOP.",
    text: "Find spare parts for all bike brands.",
    end: "Choose your model to get started.",
  },
  {
    style: "lineup exhaust",
    label: "exhaust silencers",
    kicker: "FEATURED SILENCERS",
    title: "YOUR BIKE.",
    accent: "YOUR SOUND.",
    text: "Explore exhaust silencers by bike model",
    end: "and compare prices in one place.",
    category: "Silencer",
  },
];

export default function Hero({ browse }) {
  const [slide, setSlide] = useState(0);
  const [moving, setMoving] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (focused || reducedMotion || moving) return;
    const timer = setTimeout(() => {
      setMoving(true);
      setSlide((current) => (current + 1) % slides.length);
    }, holdMs);
    return () => clearTimeout(timer);
  }, [focused, reducedMotion, moving, slide]);
  return (
    <section
      className="banner"
      aria-label="Featured motorcycle parts"
      aria-roledescription="carousel"
    >
      {slides.map((item, index) => (
        <div
          key={index}
          className={"hero " + item.style}
          data-position={(index - slide + slides.length) % slides.length}
          aria-hidden={slide !== index}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && index === slide)
              setMoving(false);
          }}
        >
          <div className="wrap">
            <div className="kicker">{item.kicker}</div>
            <h1>
              {item.title}
              <br />
              <span>{item.accent}</span>
            </h1>
            <p>
              {item.text}
              <br className="wide" /> {item.end}
            </p>
            <button
              tabIndex={slide === index ? 0 : -1}
              className="cta"
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onClick={() => browse(item.category)}
            >
              {item.category ? "Shop silencers" : "Shop all parts"}{" "}
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      ))}
      <div className="banner-controls">
        {slides.map((item, index) => (
          <button
            key={index}
            aria-label={"Show " + item.label}
            aria-pressed={slide === index}
            onClick={() => {
              setMoving(false);
              setSlide(index);
            }}
          />
        ))}
      </div>
    </section>
  );
}
