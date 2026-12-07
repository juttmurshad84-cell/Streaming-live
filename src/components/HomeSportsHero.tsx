"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/** The supplied reference artwork is used without redrawing the initial desktop slide. */
export type FeaturedHeroStream = {
  title: string;
  description?: string;
  href: string;
  image?: string | null;
  label: string;
  cta?: string;
};

type Slide = { key: string; name: string; heading: string; description: string; image: string; card: string; mobileImage: string; href: string };
const slides: Slide[] = [
  {
    key: "football",
    name: "UEFA Matchday",
    heading: "STREAM THE BIGGEST MATCHES",
    description: "Live games, upcoming fixtures, highlights and premium matchday coverage across football, cricket, basketball and esports.",
    image: "/banners/arena-reference-exact.png",
    card: "/banners/arena-card-football.webp",
    mobileImage: "/banners/arena-mobile-football.webp",
    href: "/sports/football",
  },
  {
    key: "cricket",
    name: "ICC Cricket",
    heading: "EVERY BALL. EVERY ROAR.",
    description: "Cricket fixtures, match coverage and replays.",
    image: "/banners/arena-slide-cricket.webp",
    card: "/banners/arena-card-cricket.webp",
    mobileImage: "/banners/arena-mobile-cricket.webp",
    href: "/sports/cricket",
  },
  {
    key: "basketball",
    name: "NBA Tonight",
    heading: "OWN THE COURT.",
    description: "Basketball scores, fixtures and highlights.",
    image: "/banners/arena-slide-basketball.webp",
    card: "/banners/arena-card-basketball.webp",
    mobileImage: "/banners/arena-mobile-basketball.webp",
    href: "/sports/basketball",
  },
  {
    key: "esports",
    name: "PMGC Finals",
    heading: "PLAY FOR GLORY.",
    description: "Competitive gaming and tournament coverage.",
    image: "/banners/arena-slide-esports.webp",
    card: "/banners/arena-card-esports.webp",
    mobileImage: "/banners/arena-mobile-esports.webp",
    href: "/sports/esports",
  },
];

const AUTO_ADVANCE_MS = 8500;
const region = (left: number, top: number, width: number, height: number) => ({
  left: `${(left / 1579) * 100}%`,
  top: `${(top / 828) * 100}%`,
  width: `${(width / 1579) * 100}%`,
  height: `${(height / 828) * 100}%`,
});

const navItems = [
  { title: "ArenaLive home", href: "/", rect: [57, 16, 224, 70] },
  { title: "Home", href: "/", rect: [838, 20, 67, 55] },
  { title: "Live", href: "/live", rect: [927, 20, 62, 55] },
  { title: "Fixtures", href: "/upcoming", rect: [999, 20, 105, 55] },
  { title: "Highlights", href: "/videos", rect: [1110, 20, 120, 55] },
  { title: "Sports", href: "/sports", rect: [1229, 20, 100, 55] },
  { title: "Subscribe", href: "/register", rect: [1345, 20, 98, 55] },
  { title: "Search", href: "/search", rect: [1467, 20, 47, 55] },
  { title: "Account", href: "/dashboard", rect: [1514, 20, 59, 55] },
] as const;

const cardRects = [
  [636, 297, 231, 401],
  [876, 297, 227, 401],
  [1116, 297, 232, 401],
  [1360, 297, 219, 401],
] as const;

export function HomeSportsHero({ featured }: { featured?: FeaturedHeroStream | null }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const swipeX = useRef<number | null>(null);
  const count = slides.length;
  const slide = slides[active] ?? slides[0];
  const select = (index: number) => setActive((index + count) % count);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (paused || mq.matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setActive((value) => (value + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [paused, active, count]);

  return (
    <section
      className="arena-reference-hero"
      aria-label="Explore sports on ArenaLive"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}
      onTouchStart={(event) => { swipeX.current = event.touches[0]?.clientX ?? null; }}
      onTouchEnd={(event) => {
        if (swipeX.current === null) return;
        const end = event.changedTouches[0]?.clientX ?? swipeX.current;
        if (Math.abs(end - swipeX.current) >= 55) select(active + (end < swipeX.current ? 1 : -1));
        swipeX.current = null;
      }}
    >
      {/* On desktop, the exact approved screenshot is the initial state. The hotspot layer
          makes its baked-in navigation, CTA and slider controls actually functional. */}
      <div className="arena-reference-hero__desktop">
        {slides.map((s, index) => (
          <img
            key={s.key}
            src={s.image}
            width={1579}
            height={828}
            alt=""
            fetchPriority={index === 0 ? "high" : undefined}
            loading={index === 0 ? "eager" : "lazy"}
            className={`arena-reference-hero__slide ${active === index ? "is-current" : ""}`}
          />
        ))}
        <nav aria-label="Banner navigation" className="arena-reference-hero__hotspots">
          {navItems.map((item) => (
            <Link key={item.title} href={item.href} aria-label={item.title}
              className="arena-reference-hero__hotspot"
              style={region(item.rect[0], item.rect[1], item.rect[2], item.rect[3])} />
          ))}
        </nav>
        <Link href="/upcoming" aria-label="Explore matches" className="arena-reference-hero__hotspot"
          style={region(63, 625, 280, 67)} />
        <div className="arena-reference-hero__hotspots" role="group" aria-label="Select sport slide">
          {cardRects.map((rect, index) => (
            <button key={slides[index].key} type="button"
              aria-label={`Show ${slides[index].name} slide`}
              aria-pressed={active === index}
              onClick={() => select(index)}
              className={`arena-reference-hero__hotspot arena-reference-hero__card-hotspot ${active === index ? "is-active" : ""}`}
              style={region(rect[0], rect[1], rect[2], rect[3])} />
          ))}
        </div>
        <button type="button" aria-label="Previous sport" className="arena-reference-hero__hotspot"
          style={region(657, 729, 69, 68)} onClick={() => select(active - 1)} />
        <button type="button" aria-label="Next sport" className="arena-reference-hero__hotspot"
          style={region(742, 729, 69, 68)} onClick={() => select(active + 1)} />
        <div className="arena-reference-hero__hotspots" role="group" aria-label="Choose slide">
          {slides.map((s, index) => (
            <button key={s.key} type="button" aria-label={`Go to slide ${index + 1}: ${s.name}`}
              aria-current={active === index ? "true" : undefined}
              onClick={() => select(index)}
              className="arena-reference-hero__hotspot"
              style={region(840 + index * 151, 746, 147, 36)} />
          ))}
        </div>
        <span className="sr-only" aria-live="polite">{`Slide ${active + 1} of ${count}: ${slide.heading}`}</span>
      </div>

      {/* Responsive version keeps the screenshot's dark/red palette, dramatic imagery,
          readable headline, red action, and the same four sport cards. */}
      <div className="arena-reference-hero__mobile">
        <div className="arena-reference-hero__mobile-photo" aria-hidden="true"
          style={{ backgroundImage: `linear-gradient(0deg,#07101b 4%,rgba(3,8,17,.36) 70%,rgba(3,8,17,.38)),url('${slide.mobileImage}')` }} />
        <div className="arena-reference-hero__mobile-content">
          <div className="arena-reference-hero__mobile-kicker"><span />Live Sports Hub</div>
          <h1>{slide.heading}</h1>
          <p>{slide.description}</p>
          <Link className="arena-reference-hero__mobile-cta" href="/upcoming">
            <span className="arena-reference-hero__mobile-play" aria-hidden="true">▶</span>
            Explore Matches
          </Link>
          {featured && <Link href={featured.href} className="arena-reference-hero__mobile-featured">{featured.title} ↗</Link>}
          <div className="arena-reference-hero__mobile-cards" aria-label="Choose a sport">
            {slides.map((s, index) => (
              <button key={s.key} type="button" onClick={() => select(index)}
                aria-label={`Show ${s.name}`} aria-pressed={active === index}
                className={active === index ? "is-active" : ""}>
                <img src={s.card} alt="" loading="lazy" />
              </button>
            ))}
          </div>
          <div className="arena-reference-hero__mobile-bottom">
            <div className="arena-reference-hero__mobile-arrows">
              <button type="button" aria-label="Previous slide" onClick={() => select(active - 1)}>‹</button>
              <button type="button" aria-label="Next slide" onClick={() => select(active + 1)}>›</button>
            </div>
            <div className="arena-reference-hero__mobile-progress" aria-label={`Slide ${active + 1} of ${count}`}>
              {slides.map((s, index) => <button type="button" key={s.key}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={active === index ? "true" : undefined}
                onClick={() => select(index)} className={active === index ? "is-active" : ""} />)}
            </div>
            <strong>{String(active + 1).padStart(2, "0")}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
