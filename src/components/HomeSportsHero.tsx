"use client";

import Link from "next/link";
import { Avatar } from "@/components/media";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, TouchEvent as ReactTouchEvent } from "react";

export type HeroAccount = { displayName: string; avatarUrl: string | null };

export type FeaturedHeroStream = {
  title: string;
  description?: string;
  href: string;
  image?: string | null;
  label: string;
  cta?: string;
};

type HeroSlide = {
  id: string;
  category: string;
  title: string;
  cardTitle: string;
  description: string;
  background: string;
  thumbnail: string;
  href: string;
  cta: string;
  imagePosition: string;
};

// Curated editorial destinations, not a claim that an event is currently broadcasting.
const SLIDES: HeroSlide[] = [
  {
    id: "arena",
    cardTitle: "ARENALIVE\nSPORTS HUB",
    category: "Live Sports Hub",
    title: "STREAM THE\nBIGGEST MATCHES",
    description: "Live games, upcoming fixtures, highlights and premium matchday coverage across football, cricket, basketball and esports.",
    background: "/banners/arenalive-hero-poster.webp",
    thumbnail: "/banners/arena-card-hub-clean.webp",
    href: "/upcoming",
    cta: "Explore Matches",
    imagePosition: "center center",
  },
  {
    id: "football",
    cardTitle: "UEFA\nMATCHDAY",
    category: "Football / Match Centre",
    title: "UEFA\nMATCHDAY",
    description: "Big match energy, tournament fixtures, results, and moments worth watching again.",
    background: "/banners/arena-mobile-football.webp",
    thumbnail: "/banners/arena-card-football-clean.webp",
    href: "/sports/football",
    cta: "Explore Football",
    imagePosition: "center center",
  },
  {
    id: "cricket",
    cardTitle: "ICC\nCRICKET",
    category: "Cricket / Match Centre",
    title: "ICC\nCRICKET",
    description: "Every ball matters. Follow cricket fixtures, match coverage, scores and highlights.",
    background: "/banners/arena-mobile-cricket.webp",
    thumbnail: "/banners/arena-card-cricket-clean.webp",
    href: "/sports/cricket",
    cta: "Explore Cricket",
    imagePosition: "center center",
  },
  {
    id: "basketball",
    cardTitle: "NBA\nTONIGHT",
    category: "Basketball / Match Centre",
    title: "NBA\nTONIGHT",
    description: "Courtside intensity, upcoming basketball games, results and standout plays.",
    background: "/banners/arena-mobile-basketball.webp",
    thumbnail: "/banners/arena-card-basketball-clean.webp",
    href: "/sports/basketball",
    cta: "Explore Basketball",
    imagePosition: "center center",
  },
  {
    id: "esports",
    cardTitle: "PMGC\nFINALS",
    category: "Esports / Tournament Centre",
    title: "PMGC\nFINALS",
    description: "Step into the esports arena for tournament updates, match schedules and video highlights.",
    background: "/banners/arena-mobile-esports.webp",
    thumbnail: "/banners/arena-card-esports-clean.webp",
    href: "/sports/esports",
    cta: "Explore Esports",
    imagePosition: "center center",
  },
];

const AUTOPLAY_MS = 9800;
// Keep the ArenaLive intro slide visible long enough for the supplied video to play.
const VIDEO_SLIDE_MS = 25000;
const ZOOM_MS = 1380;

type Zoom = {
  target: number;
  from: { left: number; top: number; width: number; height: number };
  expanding: boolean;
};

const navLinks = [
  { text: "Home", href: "/" },
  { text: "Live", href: "/live" },
  { text: "Fixtures", href: "/upcoming" },
  { text: "Highlights", href: "/videos" },
  { text: "Sports", href: "/sports" },
  { text: "Subscribe", href: "/register" },
];

export function HomeSportsHero({ featured, account }: { featured?: FeaturedHeroStream | null; account?: HeroAccount | null }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [zoom, setZoom] = useState<Zoom | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const backgroundVideoRef = useRef<HTMLVideoElement>(null);
  const cardRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const activeRef = useRef(0);
  const zoomBusy = useRef(false);
  const current = SLIDES[active];

  const cancelTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  useEffect(() => () => cancelTimers(), [cancelTimers]);

  // Keep the timeline paused in background tabs so its visual fill and slide
  // change never get out of sync when the user returns.
  useEffect(() => {
    const update = () => setPageHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  // Play only on the intro slide. Respect browser motion settings, manual pause,
  // slide transitions and background tabs; retain the image poster as fallback.
  useEffect(() => {
    const video = backgroundVideoRef.current;
    if (!video) return;

    if (active === 0 && !reducedMotion && !pageHidden && !paused && !menuOpen && !zoom) {
      void video.play().catch(() => {
        // Autoplay can be rejected by a browser; poster image remains visible.
      });
    } else {
      video.pause();
      if (active !== 0) video.currentTime = 0;
    }
  }, [active, reducedMotion, pageHidden, paused, menuOpen, zoom]);

  const choose = useCallback((rawIndex: number, origin?: HTMLElement | null) => {
    if (zoomBusy.current) return;
    const index = (rawIndex + SLIDES.length) % SLIDES.length;
    if (index === activeRef.current) return;

    const host = heroRef.current;
    const node = origin ?? cardRefs.current.get(index);
    if (!host || !node || reducedMotion) {
      activeRef.current = index;
      setActive(index);
      return;
    }

    const hostRect = host.getBoundingClientRect();
    const cardRect = node.getBoundingClientRect();
    zoomBusy.current = true;
    cancelTimers();
    setZoom({
      target: index,
      expanding: false,
      from: {
        left: cardRect.left - hostRect.left,
        top: cardRect.top - hostRect.top,
        width: cardRect.width,
        height: cardRect.height,
      },
    });

    // Two RAF ticks guarantee the browser paints the card-sized starting frame.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      setZoom((previous) => previous ? { ...previous, expanding: true } : previous);
    }));
    timers.current.push(setTimeout(() => {
      activeRef.current = index;
      setActive(index);
    }, Math.round(ZOOM_MS * .68)));
    timers.current.push(setTimeout(() => {
      setZoom(null);
      zoomBusy.current = false;
    }, ZOOM_MS));
  }, [cancelTimers, reducedMotion]);

  // The five segments are the autoplay clock. Advancing on animationend
  // means pauses, slide selection and the fill can never drift apart.
  const timelinePaused = paused || menuOpen || Boolean(zoom) || reducedMotion || pageHidden;
  const onTimelineComplete = useCallback((index: number) => {
    if (timelinePaused || index !== activeRef.current) return;
    choose(index + 1);
  }, [timelinePaused, choose]);

  const otherSlides = Array.from({ length: SLIDES.length - 1 }, (_, offset) => {
    const index = (active + offset + 1) % SLIDES.length;
    return { slide: SLIDES[index], index };
  });

  const handleTouchStart = (event: ReactTouchEvent<HTMLElement>) => {
    const finger = event.touches[0];
    if (finger) touchStart.current = { x: finger.clientX, y: finger.clientY };
  };
  const handleTouchEnd = (event: ReactTouchEvent<HTMLElement>) => {
    if (!touchStart.current || event.target instanceof Element && event.target.closest(".arena-kinetic-hero__rail")) {
      touchStart.current = null;
      return;
    }
    const finger = event.changedTouches[0];
    if (!finger) return;
    const dx = finger.clientX - touchStart.current.x;
    const dy = finger.clientY - touchStart.current.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      choose(active + (dx < 0 ? 1 : -1));
    }
    touchStart.current = null;
  };

  const zoomStyle = zoom ? {
    "--zoom-left": `${zoom.from.left}px`,
    "--zoom-top": `${zoom.from.top}px`,
    "--zoom-width": `${zoom.from.width}px`,
    "--zoom-height": `${zoom.from.height}px`,
    "--zoom-scene": `url("${SLIDES[zoom.target].background}")`,
    backgroundImage: `url("${SLIDES[zoom.target].thumbnail}")`,
    backgroundPosition: "center center",
  } as CSSProperties : undefined;

  return (
    <section
      ref={heroRef}
      className="arena-kinetic-hero"
      aria-label="ArenaLive sports slider"
      aria-roledescription="carousel"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="arena-kinetic-hero__backgrounds" aria-hidden="true">
        {SLIDES.map((slide, index) => <div
          key={slide.id}
          className={`arena-kinetic-hero__background ${index === active ? "is-active" : ""}`}
          style={{ backgroundImage: `url("${slide.background}")`, backgroundPosition: slide.imagePosition }}
        >
          {index === 0 && !reducedMotion && (
            <video
              ref={backgroundVideoRef}
              src="/banners/arenalive-hero-video.mp4"
              poster="/banners/arenalive-hero-poster.webp"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              tabIndex={-1}
              style={{
                display: "block",
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center center",
                pointerEvents: "none",
              }}
            />
          )}
        </div>)}
      </div>
      <div className="arena-kinetic-hero__shade" aria-hidden="true" />
      {zoom && <div aria-hidden="true" className={`arena-kinetic-hero__zoom ${zoom.expanding ? "is-expanding" : ""}`} style={zoomStyle} />}

      <div className="arena-kinetic-hero__inner">
        <header className="arena-kinetic-hero__header">
          <Link href="/" className="arena-kinetic-hero__logo" aria-label="ArenaLive home">
            <img src="/arenalive-mark.svg" width={40} height={40} alt="" />
            <span>Arena<span>Live</span></span>
          </Link>
          <nav className={`arena-kinetic-hero__nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
            {navLinks.map((item) => <Link key={item.href} href={item.href} aria-current={item.href === "/" ? "page" : undefined} onClick={() => setMenuOpen(false)}>{item.text}</Link>)}
          </nav>
          <div className="arena-kinetic-hero__utilities">
            <Link href="/search" aria-label="Search ArenaLive" className="arena-kinetic-hero__utility">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.7"/><path d="m16 16 5.2 5.2"/></svg>
            </Link>
            <Link href="/dashboard" aria-label={account ? `${account.displayName}'s account` : "My account"} className={`arena-kinetic-hero__utility${account ? " arena-kinetic-hero__utility--avatar" : ""}`}>
              {account ? (
                <Avatar src={account.avatarUrl} name={account.displayName} size={30} />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="7.2" r="3.2"/><path d="M4.5 21v-2.3a7.5 7.5 0 0 1 15 0V21"/></svg>
              )}
            </Link>
            <button className="arena-kinetic-hero__menu-toggle" type="button" aria-expanded={menuOpen} aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen((value) => !value)}>
              <span/><span/><span/>
            </button>
          </div>
        </header>

        <div className="arena-kinetic-hero__main">
          <div className="arena-kinetic-hero__story" key={current.id}>
            <div className="arena-kinetic-hero__eyebrow"><i aria-hidden="true" />{current.category}</div>
            <h1>{current.title.split("\n").map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}</h1>
            <p>{current.description}</p>
            <div className="arena-kinetic-hero__actions">
              <Link href={current.href} className="arena-kinetic-hero__cta"><span className="arena-kinetic-hero__play" aria-hidden="true"><svg viewBox="0 0 20 20"><path fill="currentColor" d="M6 3.9 16.1 10 6 16.1z"/></svg></span><span>{current.cta}</span></Link>
              {featured && !featured.label.toLowerCase().includes("preview") && <Link href={featured.href} className="arena-kinetic-hero__featured">{featured.cta ?? "Featured stream"} <span aria-hidden="true">↗</span></Link>}
            </div>
          </div>

          <div className="arena-kinetic-hero__rail" key={`rail-${active}`} aria-label="Select a sport">
            {otherSlides.map(({ slide, index }) => <button
              key={slide.id}
              ref={(element) => { if (element) cardRefs.current.set(index, element); else cardRefs.current.delete(index); }}
              type="button"
              onClick={(event) => choose(index, event.currentTarget)}
              className="arena-kinetic-hero__card"
              aria-label={`Show ${slide.category}: ${slide.title.replace("\n", " ")}`}
              disabled={Boolean(zoom)}
            >
              <img src={slide.thumbnail} alt="" loading="lazy" />
              <span className="arena-kinetic-hero__card-copy" aria-hidden="true">
                <span className="arena-kinetic-hero__card-title">
                  {slide.cardTitle.split("\n").map((line) => <span key={line}>{line}</span>)}
                </span>
                <span className="arena-kinetic-hero__card-rule" />
              </span>
              <span className="arena-kinetic-hero__card-shine" aria-hidden="true" />
            </button>)}
          </div>
        </div>

        <div className="arena-kinetic-hero__footer">
          <div className="arena-kinetic-hero__controls" aria-label="Slider controls">
            <button type="button" aria-label="Previous slide" disabled={Boolean(zoom)} onClick={() => choose(active - 1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m14 5-7 7 7 7"/></svg></button>
            <button type="button" aria-label="Next slide" disabled={Boolean(zoom)} onClick={() => choose(active + 1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m10 5 7 7-7 7"/></svg></button>
          </div>
          <div className="arena-kinetic-hero__steps" role="group" aria-label="Jump to slide">
            {SLIDES.map((slide, index) => (
              <button
                type="button"
                key={slide.id}
                onClick={() => {
                  if (index === active) setPaused(value => !value);
                  else { setPaused(false); choose(index); }
                }}
                disabled={Boolean(zoom)}
                aria-label={index === active ? (paused ? "Resume autoplay" : "Pause autoplay") : `Go to slide ${index + 1}: ${slide.category}`}
                aria-current={active === index ? "step" : undefined}
                className={index === active ? "is-active" : index < active ? "is-complete" : ""}
              >
                <span
                  key={`${slide.id}-${active}`}
                  style={index === active ? {
                    animationDuration: `${active === 0 ? VIDEO_SLIDE_MS : AUTOPLAY_MS}ms`,
                    animationPlayState: timelinePaused ? "paused" : "running",
                  } : undefined}
                  onAnimationEnd={index === active ? (event) => {
                    if (event.target === event.currentTarget && event.animationName === "arena-step-fill") {
                      onTimelineComplete(index);
                    }
                  } : undefined}
                />
              </button>
            ))}
          </div>
          <div className="arena-kinetic-hero__count" aria-label={`Slide ${active + 1} of ${SLIDES.length}`}><strong>{String(active + 1).padStart(2, "0")}</strong><span>/ {String(SLIDES.length).padStart(2, "0")}</span></div>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">Now showing {current.category}</span>
    </section>
  );
}
