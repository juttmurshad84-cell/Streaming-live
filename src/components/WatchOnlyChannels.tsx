import Link from "next/link";
import { type WatchChannel, type WatchSport, watchSportLabel } from "@/lib/live/watch-channels";

/** Watch-only cards: fixtures alone never count as playable streams. */
export function WatchOnlyChannels({ channels, compact = false, sport }: { channels: WatchChannel[]; compact?: boolean; sport?: string }) {
  const filtered = sport ? channels.filter((ch) => ch.sport === sport || (sport === "esports" && ch.sport === "pubg-mobile")) : channels;
  const availableSports = [...new Set(channels.map((ch) => ch.sport))] as WatchSport[];
  return (
    <section aria-label="ArenaLive authorized live channels" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {!compact && <h2 className="text-xl font-bold sm:text-2xl">Watch matches on ArenaLive</h2>}
          <p className="mt-1 text-sm text-muted">Watch-only channels from ArenaLive video feeds. A fixture or score alone is not a live broadcast.</p>
        </div>
        <span className="chip">{channels.length} connected {channels.length === 1 ? "channel" : "channels"}</span>
      </div>
      {!compact && channels.length > 0 && availableSports.length > 1 && (
        <nav aria-label="Watch channel sports" className="flex flex-wrap gap-2">
          <Link href="/live" className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${!sport ? "border-accent bg-accent/15 text-accent" : "border-line bg-card text-muted hover:text-accent"}`}>All sports</Link>
          {availableSports.map((name) => (
            <Link key={name} href={`/live?sport=${encodeURIComponent(name)}`} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${sport === name ? "border-accent bg-accent/15 text-accent" : "border-line bg-card text-muted hover:text-accent"}`}>{watchSportLabel(name)}</Link>
          ))}
        </nav>
      )}
      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {(compact ? filtered.slice(0, 4) : filtered).map((channel) => (
            <Link href={`/live/watch/${channel.id}`} key={channel.id} className="group block overflow-hidden rounded-2xl border border-line bg-card shadow-card transition hover:-translate-y-0.5 hover:border-accent/60">
              <div className="relative aspect-video overflow-hidden bg-surface">
                <img src={channel.artwork} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white">WATCH CHANNEL</span>
                <span className="absolute bottom-3 left-3 text-sm font-semibold text-white">{watchSportLabel(channel.sport)}</span>
                <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-blue-600 text-white transition group-hover:scale-110" aria-hidden="true">▶</span>
              </div>
              <div className="space-y-1 p-4">
                <h3 className="line-clamp-2 font-bold leading-snug">{channel.title}</h3>
                {channel.competition && <p className="truncate text-xs text-muted">{channel.competition}</p>}
                {(channel.home || channel.away) && <p className="truncate text-xs font-medium">{[channel.home, channel.away].filter(Boolean).join(" vs ")}</p>}
                <p className="pt-2 text-xs font-semibold text-accent">Open ArenaLive player →</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-card px-5 py-8 text-center sm:px-8">
          <p className="font-semibold">{channels.length ? "No channels for this sport" : "No live match video connected yet"}</p>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-muted">{channels.length ? "Choose another sport to see available channels." : "ArenaLive will show a Watch button once an authorized live video feed is connected. Check scores and upcoming fixtures below in the meantime."}</p>
          <Link href={channels.length ? "/live" : "/upcoming"} className="mt-4 inline-flex rounded-xl border border-line px-4 py-2 text-sm font-semibold text-accent hover:border-accent/60">{channels.length ? "All channels" : "Upcoming matches"}</Link>
        </div>
      )}
    </section>
  );
}
