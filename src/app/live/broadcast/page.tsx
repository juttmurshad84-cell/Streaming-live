import type { Metadata } from "next";
import Link from "next/link";
import { AuthorizedHlsBroadcast } from "@/components/AuthorizedHlsBroadcast";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "ArenaLive Broadcast | Live Sports",
  description: "Watch broadcasts licensed for distribution on ArenaLive.",
};

/** Only an operator-controlled HTTPS HLS source is accepted.
 * This does not fetch or bypass publisher-controlled video streams.
 */
function configuredSource() {
  const raw = process.env.ARENALIVE_BROADCAST_HLS_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || !url.pathname.toLowerCase().endsWith(".m3u8")) return null;
    if (url.username || url.password) return null;
    return url.href;
  } catch { return null; }
}

export default function ArenaBroadcastPage() {
  const source = configuredSource();
  const title = process.env.ARENALIVE_BROADCAST_TITLE?.trim().slice(0, 120) || "ArenaLive Official Broadcast";
  const sport = process.env.ARENALIVE_BROADCAST_SPORT?.trim().slice(0, 60) || "Sports";
  return (
    <main className="container-page space-y-6 py-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">ArenaLive · {sport}</p>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-muted">A native player for streams ArenaLive is permitted to broadcast. Playback availability depends on the broadcaster.</p>
        </div>
        <Link className="btn-secondary" href="/live">All live streams</Link>
      </div>
      {source ? (
        <AuthorizedHlsBroadcast url={source} title={title} />
      ) : (
        <div className="card flex aspect-video flex-col items-center justify-center gap-3 p-6 text-center">
          <span className="text-4xl" aria-hidden="true">▶</span>
          <h2 className="text-xl font-bold">Broadcast not configured</h2>
          <p className="max-w-lg text-sm text-muted">No licensed live HLS feed has been connected. ArenaLive will not display an unverified match as LIVE.</p>
          <Link href="/live" className="btn-secondary">Browse live streams</Link>
        </div>
      )}
      <p className="text-xs text-muted">For original content or broadcasts distributed with permission. A separate stream host and sufficient bandwidth are required; video cannot be generated from match fixtures alone.</p>
    </main>
  );
}
