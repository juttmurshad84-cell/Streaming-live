"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import "./HomeSportsHero.css";

// Keep these exported props compatible with the existing homepage.
export type HeroAccount = { displayName: string; avatarUrl: string | null };
export type FeaturedHeroStream = {
  title: string;
  description?: string;
  href: string;
  image?: string | null;
  label: string;
  cta?: string;
};

/**
 * The uploaded footage is the ONE homepage hero now.
 * Navigation belongs to the shared Navbar in src/app/layout.tsx;
 * deliberately do NOT render a second navbar, slider, or old sport-card rail here.
 */
export function HomeSportsHero({ featured }: {
  featured?: FeaturedHeroStream | null;
  account?: HeroAccount | null;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // A static poster is presented to visitors who prefer reduced motion.
  // Also stop decoding/playing when the page isn't visible.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPlayback = () => {
      if (motion.matches || document.hidden) {
        video.pause();
        return;
      }
      void video.play().catch(() => {
        // Browser may reject autoplay. The poster remains the fallback.
      });
    };

    syncPlayback();
    motion.addEventListener?.("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      video.pause();
      motion.removeEventListener?.("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, []);

  const canWatchFeatured = Boolean(featured && !featured.label.toLowerCase().includes("preview"));

  return (
    <section className="arena-video-hero" aria-label="ArenaLive homepage banner">
      <video
        ref={videoRef}
        className="arena-video-hero__video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/banners/arenalive-hero-poster.webp"
        aria-hidden="true"
        tabIndex={-1}
      >
        <source src="/banners/arenalive-hero-video.mp4" type="video/mp4" />
      </video>
      <div className="arena-video-hero__shade" aria-hidden="true" />
      <div className="arena-video-hero__content">
        <span className="arena-video-hero__eyebrow"><span className="arena-video-hero__signal" /> ARENALIVE SPORTS HUB</span>
        <h1>THE GAME<br /><span>STARTS HERE.</span></h1>
        <p>Every fixture. Every moment. Follow matchday action, live scores and highlights across your favorite sports.</p>
        <div className="arena-video-hero__actions">
          <Link href="/upcoming" className="arena-video-hero__primary">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></svg>
            Upcoming matches
          </Link>
          <Link href="/videos" className="arena-video-hero__secondary">
            Watch highlights
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </Link>
          {canWatchFeatured && featured && (
            <Link href={featured.href} className="arena-video-hero__secondary">
              {featured.cta ?? "Featured stream"}
            </Link>
          )}
        </div>
      </div>
      <div className="arena-video-hero__edge" aria-hidden="true" />
    </section>
  );
}
