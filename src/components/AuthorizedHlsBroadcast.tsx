"use client";

import { useEffect, useRef, useState } from "react";

/** Native ArenaLive player for a broadcast ArenaLive is authorized to distribute.
 * The source is configured by the operator, never scraped from another broadcaster.
 */
export function AuthorizedHlsBroadcast({ url, title }: { url: string; title: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"connecting" | "playing" | "offline">("connecting");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let closed = false;
    let dispose = () => {};
    setStatus("connecting");

    const connect = async () => {
      try {
        // Safari supports HLS directly, including on iOS.
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = url;
          video.load();
          return;
        }
        const { default: Hls } = await import("hls.js");
        if (closed) return;
        if (!Hls.isSupported()) { setStatus("offline"); return; }
        const hls = new Hls({ lowLatencyMode: true, enableWorker: true, backBufferLength: 30 });
        dispose = () => hls.destroy();
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (closed || !data.fatal) return;
          // A disconnection never turns into a fake LIVE indicator.
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hls.recoverMediaError();
          } else {
            setStatus("offline");
            hls.destroy();
          }
        });
        hls.loadSource(url);
        hls.attachMedia(video);
      } catch {
        if (!closed) setStatus("offline");
      }
    };

    void connect();
    return () => {
      closed = true;
      dispose();
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [url, attempt]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-black shadow-card">
      <video
        ref={videoRef}
        className="h-full w-full object-contain"
        aria-label={title}
        controls
        playsInline
        autoPlay
        muted
        onPlaying={() => setStatus("playing")}
        onError={() => setStatus("offline")}
        onStalled={() => setStatus((current) => current === "playing" ? "connecting" : current)}
      />
      <div className="pointer-events-none absolute left-3 top-3">
        <span className={`rounded-full border px-3 py-1 text-xs font-bold backdrop-blur-md ${status === "playing" ? "border-blue-400/50 bg-blue-600/80 text-white" : "border-white/20 bg-black/65 text-white"}`}>
          {status === "playing" ? "● LIVE" : status === "connecting" ? "CONNECTING" : "OFFLINE"}
        </span>
      </div>
      {status === "offline" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 p-6 text-center text-white">
          <p className="text-lg font-semibold">Broadcast is not available</p>
          <p className="max-w-sm text-sm text-white/70">The broadcaster may be offline, or the stream may need HTTPS and cross-origin playback permission.</p>
          <button className="btn-primary pointer-events-auto" type="button" onClick={() => setAttempt((count) => count + 1)}>Reconnect</button>
        </div>
      )}
      {status === "connecting" && (
        <div className="pointer-events-none absolute bottom-14 left-3 rounded-lg bg-black/60 px-3 py-2 text-xs text-white">Connecting to ArenaLive broadcast…</div>
      )}
    </div>
  );
}
