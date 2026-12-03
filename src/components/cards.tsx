import Link from "next/link";
import { cn } from "@/lib/cn";
import { formatCount, formatDateTime, formatDuration, languageName, liveDuration, timeAgo } from "@/lib/format";
import type { Match, SportWithCounts, Stream, Video } from "@/lib/types";
import { SPORT_META, sportMeta } from "@/lib/sports-meta";
import type { FeaturedStreamer } from "@/lib/data/profiles";
import { Avatar, SportEmoji, StatusBadge, TeamLogo, Thumbnail } from "./media";
import { Countdown } from "./Countdown";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";
import { ReminderButton } from "./ReminderButton";
import { EyeIcon } from "./icons";

export function StreamCard({ stream, priority }: { stream: Stream; priority?: boolean }) {
  const m = stream.match;
  const isLive = stream.status === "live" && !stream.isFixture;
  return (
    <article className={`group arena-stream-item ${isLive ? "arena-card-live" : ""}`}>
      <Link href={`/watch/${stream.id}`} className="block overflow-hidden rounded-2xl border border-line bg-card shadow-card transition duration-200 hover:bg-card-hover hover:border-accent/50">
        <Thumbnail src={stream.thumbnail_url} alt={stream.thumbnail_alt || stream.title} focusX={stream.thumbnail_focus_x} focusY={stream.thumbnail_focus_y} sportSlug={stream.sport?.slug} priority={priority}>
          <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5"><StatusBadge status={stream.status} isFixture={stream.isFixture} /></div>
          <div className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-sm backdrop-blur"><SportEmoji slug={stream.sport?.slug} /></div>
          {stream.status === "live" && !stream.isFixture && stream.viewers != null && (
            <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-xs font-medium backdrop-blur"><EyeIcon width={13} height={13} />{formatCount(stream.viewers) || 0}</span>
          )}
          {stream.status === "live" && stream.started_at && <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/70 px-2 py-0.5 text-xs font-medium tabular-nums backdrop-blur" suppressHydrationWarning>{liveDuration(stream.started_at)}</span>}
        </Thumbnail>
        <div className="space-y-2 p-3.5">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{stream.title}</h3>
          {m && (
            <div className="flex items-center gap-2 text-xs text-muted">
              <TeamLogo team={m.home_team} size={20} /><TeamCountryFlag country={m.home_team?.country} teamName={m.home_team?.name} /><span className="truncate">{m.home_team?.short_name ?? m.home_team?.name}</span>
              <span className="text-fg/60">vs</span>
              <TeamLogo team={m.away_team} size={20} /><TeamCountryFlag country={m.away_team?.country} teamName={m.away_team?.name} /><span className="truncate">{m.away_team?.short_name ?? m.away_team?.name}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-xs text-muted">
            {stream.owner && <><Avatar src={stream.owner.avatar_url} name={stream.owner.display_name} size={20} /><span className="truncate">{stream.owner.display_name}</span></>}
            {stream.language && <span className="chip ml-auto shrink-0 py-0.5">{languageName(stream.language)}</span>}
          </div>
        </div>
      </Link>
    </article>
  );
}

export function VideoCard({ video }: { video: Video }) {
  return (
    <article className="group arena-video-item">
      <Link href={`/videos/${video.id}`} className="block">
        <div className="arena-video-thumb">
          <Thumbnail src={video.thumbnail_url} alt={video.thumbnail_alt || video.title} focusX={video.thumbnail_focus_x} focusY={video.thumbnail_focus_y} sportSlug={video.sport?.slug} className="absolute inset-0 h-full w-full">
            {video.duration_seconds ? <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium tabular-nums">{formatDuration(video.duration_seconds)}</span> : null}
            {video.isFixture && <span className="absolute left-2.5 top-2.5"><StatusBadge status="" isFixture /></span>}
          </Thumbnail>
        </div>
        <h3 className="arena-video-title">{video.title}</h3>
        <div className="arena-video-meta">
          <span className="views">{!video.isFixture && <>{formatCount(video.view_count) || 0} views</>}</span>
          <span>{timeAgo(video.published_at)}</span>
          {video.sport && <span>· {video.sport.name}</span>}
        </div>
      </Link>
    </article>
  );
}

export function MatchCard({ match, reminder }: { match: Match; reminder?: { enabled: boolean; set: boolean } }) {
  const showScore = match.home_score != null && match.away_score != null && match.status !== "scheduled";
  const home = match.home_team?.name ?? "TBC";
  const away = match.away_team?.name ?? "TBC";
  return (
    <Link href={`/matches/${match.id}`} className="arena-match-row arena-fade-in group" aria-label={`${home} vs ${away}`}>
      <time dateTime={match.starts_at} className="arena-match-time">
        {match.status === "scheduled" ? <Countdown to={match.starts_at} /> : <span>{formatDateTime(match.starts_at)}</span>}
      </time>
      <div className="arena-match-teams">
        <div className="arena-match-team">
          {match.home_team?.logo_url && <img src={match.home_team.logo_url} alt="" />}
          <strong>{home}</strong>
          <TeamCountryFlag country={match.home_team?.country} teamName={match.home_team?.name} />
        </div>
        <span className="text-fg/50 text-xs">vs</span>
        <div className="arena-match-team">
          {match.away_team?.logo_url && <img src={match.away_team.logo_url} alt="" />}
          <strong>{away}</strong>
          <TeamCountryFlag country={match.away_team?.country} teamName={match.away_team?.name} />
        </div>
      </div>
      <span className="arena-match-league">{match.competition?.name ?? match.sport?.name}</span>
      <div className="arena-match-status hidden sm:block">
        {showScore ? (
          <>
            <span className="arena-score-value">{match.home_score}<span className="mx-1 text-muted">–</span>{match.away_score}</span>
            {match.status === "live" && match.period && <span className="arena-score-status text-live">{match.period}</span>}
          </>
        ) : (
          <span className="arena-score-status text-muted">vs</span>
        )}
      </div>
      <div className="arena-match-actions">
        {match.status === "scheduled" && reminder && <ReminderButton matchId={match.id} initial={reminder.set} enabled={reminder.enabled} />}
        <Link href={`/watch-match/local/${match.id}`} className="rounded-lg border border-line px-2.5 py-1 text-[11px] font-semibold text-accent hover:border-accent group-hover:bg-accent/5">Watch</Link>
      </div>
    </Link>
  );
}

export function SportCard({ sport }: { sport: SportWithCounts }) {
  const meta = sportMeta(sport.slug);
  // Premium local artwork takes priority for the stock sport categories.
  // A custom category can still use its admin-uploaded image.
  const artwork = Object.prototype.hasOwnProperty.call(SPORT_META, sport.slug)
    ? meta.image
    : sport.image_url;
  return (
    <Link href={`/sports/${sport.slug}`} className="group relative block overflow-hidden rounded-2xl border border-line" aria-label={`Explore ${sport.name}`}>
      <div className="relative aspect-[4/3] w-full" style={{ background: `linear-gradient(135deg, ${meta.from}, ${meta.to})` }}>
        {artwork && <img src={artwork} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]" />}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/5" />
        <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-black/30 text-xl backdrop-blur-sm" aria-hidden>{meta.emoji}</span>
        <div className="absolute inset-x-3 bottom-3">
          <h3 className="text-base font-bold text-white drop-shadow-sm">{sport.name}</h3>
          <p className="text-xs text-white/80">{sport.live_count > 0 && <span className="font-semibold text-red-300">{sport.live_count} live · </span>}{sport.total_count > 0 ? `${sport.total_count} imported ${sport.total_count === 1 ? "event" : "events"}` : "Explore fixtures & results"}</p>
        </div>
      </div>
    </Link>
  );
}

export function StreamerCard({ streamer }: { streamer: FeaturedStreamer }) {
  return (
    <Link href={`/streamer/${streamer.username}`} className="card flex flex-col items-center gap-2 p-4 text-center transition hover:border-accent/50 hover:bg-card-hover">
      <div className="relative">
        <Avatar src={streamer.avatar_url} name={streamer.display_name} size={64} className={cn(streamer.isLive && "ring-2 ring-live ring-offset-2 ring-offset-card")} />
        {streamer.isLive && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded bg-live px-1.5 text-[10px] font-bold">LIVE</span>}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{streamer.display_name}</p>
        <p className="text-xs text-muted">{formatCount(streamer.follower_count) || 0} followers</p>
        {streamer.sports.length > 0 && <p className="mt-1 truncate text-xs text-muted">{streamer.sports.join(" · ")}</p>}
      </div>
    </Link>
  );
}
