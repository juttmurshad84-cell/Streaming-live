"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { OFFICIAL_CATEGORIES, OFFICIAL_VIDEOS, type OfficialVideo } from "@/lib/videos/official-catalog";

type Category = typeof OFFICIAL_CATEGORIES[number]["id"];

/** Only direct feeds/files provided with the necessary distribution permissions. */
function AuthorizedVideo({ url, title, poster }: { url: string; title: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let disposed = false;
    let destroy = () => {};
    setError("");

    if (/\.m3u8(?:\?|$)/i.test(url) && !video.canPlayType("application/vnd.apple.mpegurl")) {
      (async () => {
        try {
          const { default: Hls } = await import("hls.js");
          if (disposed) return;
          if (!Hls.isSupported()) {
            setError("HLS playback is not supported by this browser.");
            return;
          }
          const hls = new Hls();
          destroy = () => hls.destroy();
          hls.loadSource(url);
          hls.attachMedia(video);
          hls.on(Hls.Events.ERROR, (_event, details) => {
            if (details.fatal) setError("This authorized stream is unavailable or its server is blocking playback.");
          });
        } catch {
          if (!disposed) setError("Could not initialize the video player.");
        }
      })();
    } else {
      video.src = url;
    }

    return () => { disposed = true; destroy(); video.removeAttribute("src"); video.load(); };
  }, [url]);

  return <div className="aspect-video w-full bg-black">
    {error ? <div className="grid h-full place-items-center p-6 text-center text-sm text-white" role="alert">{error}</div> :
      <video ref={ref} controls playsInline preload="metadata" poster={poster} aria-label={title} className="h-full w-full" onError={() => setError("Video playback failed. Check the source URL, format, HTTPS and CORS settings.")} />}
  </div>;
}

export function OfficialVideoHighlights({ initialSport = "all", limit }: { initialSport?: string; limit?: number }) {
  const normalizedSport = initialSport === "esports" ? "pubg-mobile" : initialSport;
  const defaultCategory = OFFICIAL_CATEGORIES.find(c => c.id === normalizedSport)?.id ?? "all";
  const [category, setCategory] = useState<Category>(defaultCategory);
  const [playing, setPlaying] = useState<OfficialVideo | null>(null);
  const visible = useMemo(() => {
    const vids = OFFICIAL_VIDEOS.filter(v => category === "all" || v.sport === category);
    return limit && category === "all" ? vids.slice(0, limit) : vids;
  }, [category, limit]);

  useEffect(() => {
    if (!playing) return;
    const close = (ev: KeyboardEvent) => { if (ev.key === "Escape") setPlaying(null); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [playing]);

  return <section className="mb-7 space-y-4" aria-label="Official sports replay library">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold sm:text-xl">Official highlights &amp; replays</h2>
        <p className="mt-1 text-xs text-muted">Authorized ArenaLive replays play here without a YouTube embed. Publisher-only videos open at their official source.</p>
      </div>
      <span className="chip">{OFFICIAL_VIDEOS.length} official selections</span>
    </div>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter highlights by sport">
      {OFFICIAL_CATEGORIES.map(c => <button type="button" key={c.id} onClick={() => setCategory(c.id)} aria-pressed={category === c.id} className={`rounded-full border px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${category === c.id ? "border-accent bg-accent/15 text-accent" : "border-line bg-card text-muted hover:text-accent"}`}>{c.label}</button>)}
    </div>
    <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {visible.map(v => <article key={v.id} className="group min-w-0">
        {v.directUrl ?
          <button type="button" onClick={() => setPlaying(v)} className="block w-full cursor-pointer text-left" aria-label={`Play ${v.title} on ArenaLive`}>
            <span className="relative block aspect-video overflow-hidden rounded-2xl border border-line bg-surface">
              <img src={v.artwork} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" />
              <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-black/65 text-xl text-white transition group-hover:scale-110">▶</span>
              <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-2 py-1 text-[10px] font-bold text-white">ArenaLive player</span>
            </span>
          </button> :
          <a href={v.publisherUrl} target="_blank" rel="noopener noreferrer" className="block" aria-label={`View ${v.title} on official publisher site`}>
            <span className="relative block aspect-video overflow-hidden rounded-2xl border border-line bg-surface">
              <img src={v.videoId ? `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg` : v.artwork} onError={ev => { ev.currentTarget.src = v.artwork; }} alt="" className="h-full w-full object-cover" loading="lazy" />
              <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-2 py-1 text-[10px] font-bold text-white">Official source ↗</span>
            </span>
          </a>}
        <h3 className="mt-3 line-clamp-2 text-sm font-semibold leading-snug">{v.title}</h3>
        <p className="mt-1 text-xs text-muted">{v.publisher} · {v.date} · {OFFICIAL_CATEGORIES.find(c => c.id === v.sport)?.label}</p>
        {v.directUrl ?
          <button type="button" className="mt-2 text-xs font-semibold text-accent hover:underline" onClick={() => setPlaying(v)}>Play on ArenaLive →</button> :
          <a className="mt-2 inline-block text-xs font-semibold text-accent hover:underline" href={v.publisherUrl} target="_blank" rel="noopener noreferrer">View official replay ↗</a>}
      </article>)}
    </div>
    {limit && category === "all" && <Link href="/videos" className="inline-block text-sm font-semibold text-accent hover:underline">Browse all sports videos →</Link>}
    {playing?.directUrl && <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/90 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={`Watch ${playing.title}`} onMouseDown={event => { if (event.target === event.currentTarget) setPlaying(null); }}>
      <div className="w-full max-w-5xl overflow-hidden rounded-2xl border border-white/20 bg-[#0b1221] shadow-2xl">
        <div className="flex items-center justify-between gap-3 px-4 py-3 text-white"><h3 className="line-clamp-2 text-sm font-semibold sm:text-base">{playing.title}</h3><button type="button" onClick={() => setPlaying(null)} autoFocus aria-label="Close player" className="rounded-lg border border-white/30 px-3 py-1.5 text-sm hover:bg-white/15">✕</button></div>
        <AuthorizedVideo url={playing.directUrl} title={playing.title} poster={playing.artwork} />
        <div className="px-4 py-3 text-xs text-white/75">ArenaLive native playback · Licensed or self-produced source</div>
      </div>
    </div>}
  </section>;
}
