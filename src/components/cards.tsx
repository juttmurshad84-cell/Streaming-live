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
    <article className="stream-card">
      <Link href={`/watch/${stream.id}`} className="block">
        <div className="relative aspect-video overflow-hidden bg-surface">
          <Thumbnail src={stream.thumbnail_url} alt={stream.thumbnail_alt || stream.title} focusX={stream.thumbnail_focus_x} focusY={stream.thumbnail_focus_y} sportSlug={stream.sport?.slug} priority={priority} className="absolute inset-0 h-full w-full object-cover">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            {isLive && <div className="absolute left-3 top-3"><StatusBadge status="live" isFixture={stream.isFixture} /></div>}
            {isLive && stream.viewers != null && <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/60 px-2 py-1 backdrop-blur-sm"><EyeIcon width={13} height={13} /><span className="text-xs font-medium">{formatCount(stream.viewers) || 0}</span></span>}
            {isLive && stream.started_at && <span className="absolute right-3 bottom-3 rounded-full bg-black/60 px-2 py-1 backdrop-blur-sm text-[11px] font-medium tabular-nums">{liveDuration(stream.started_at)}</span>}
          </Thumbnail>
        </div>
        <div className="space-y-2 p-3">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{stream.title}</h3>
          {m && (
            <div className="flex items-center gap-2 text-xs text-muted">
              <TeamLogo team={m.home_team} size={18} /><span className="truncate text-xs">{m.home_team?.short_name ?? m.home_team?.name}</span>
              <span className="text-fg/50">vs</span>
              <TeamLogo team={m.away_team} size={18} /><span className="truncate text-xs">{m.away_team?.short_name ?? m.away_team?.name}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-xs text-muted">
            {stream.owner && <><Avatar src={stream.owner.avatar_url} name={stream.owner.display_name} size={20} /><span className="truncate">{stream.owner.display_name}</span></>}
            {stream.language && <span className="chip">{languageName(stream.language)}</span>}
          </div>
        </div>
      </Link>
    </article>
  );
}

export function VideoCard({ video }: { video: Video }) {
  return (
    <article className="video-card">
      <Link href={`/videos/${video.id}`} className="block">
        <div className="relative aspect-video overflow-hidden bg-surface rounded-2xl">
          <Thumbnail src={video.thumbnail_url} alt={video.thumbnail_alt || video.title} focusX={video.thumbnail_focus_x} focusY={video.thumbnail_focus_y} sportSlug={video.sport?.slug} className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-300">
            {video.duration_seconds ? <span className="absolute right-3 bottom-3 rounded-full bg-black/60 px-2 py-1 backdrop-blur-sm text-[11px] font-medium tabular-nums">{formatDuration(video.duration_seconds)}</span> : null}
            {video.isFixture && <span className="absolute left-3 top-3"><StatusBadge status="" isFixture /></span>}
          </Thumbnail>
        </div>
        <div className="mt-3">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-primary">{video.title}</h3>
          <p className="mt-1 text-xs text-muted">{video.owner?.display_name}</p>
          <p className="text-xs text-muted">
            {!video.isFixture && <>{formatCount(video.view_count) || 0} views · </>}{timeAgo(video.published_at)}{video.sport && <> · {video.sport.name}</>}
          </p>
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
    <Link href={`/matches/${match.id}`} className="match-row">
      <div className="flex min-w-0 flex-col items-center gap-1 text-center">
        <TeamLogo team={match.home_team} size={32} />
        <span className="line-clamp-1 text-sm font-medium">{home}</span>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center gap-1 text-center">
        {showScore ? (
          <span className="text-xl font-bold tabular-nums">{match.home_score}<span className="mx-1 text-muted">–</span>{match.away_score}</span>
        ) : (
          <span className="text-sm font-semibold text-muted">vs</span>
        )}
        {match.status === "live" && match.period && <span className="text-[10px] font-bold uppercase text-live">{match.period}</span>}
      </div>
      <div className="flex min-w-0 flex-col items-center gap-1 text-center">
        <TeamLogo team={match.away_team} size={32} />
        <span className="line-clamp-1 text-sm font-medium">{away}</span>
      </div>
      <div className="flex items-center justify-end gap-2">
        {match.status === "scheduled" && reminder && <ReminderButton matchId={match.id} initial={reminder.set} enabled={reminder.enabled} />}
        <span className="text-xs text-muted whitespace-nowrap"><Countdown to={match.starts_at} /></span>
      </div>
    </Link>
  );
}

export function SportCard({ sport }: { sport: SportWithCounts }) {
  const meta = sportMeta(sport.slug);
  const artwork = Object.prototype.hasOwnProperty.call(SPORT_META, sport.slug) ? meta.image : sport.image_url;
  return (
    <Link href={`/sports/${sport.slug}`} className="sport-card" aria-label={`Explore ${sport.name}`}>
      <div className="relative aspect-[4/3] w-full overflow-hidden" style={{ background: `linear-gradient(135deg, ${meta.from}, ${meta.to})` }}>
        {artwork && <img src={artwork} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/30 text-xl backdrop-blur-sm" aria-hidden>{meta.emoji}</span>
        <div className="absolute inset-x-3 bottom-3 z-10">
          <h3 className="arena-display text-base font-bold text-white drop-shadow-sm">{sport.name}</h3>
          <p className="text-xs text-white/90">{sport.live_count > 0 && <span className="font-semibold text-red-300">{sport.live_count} live · </span>}{sport.total_count > 0 ? `${sport.total_count} events` : "Fixtures & results"}</p>
        </div>
      </div>
    </Link>
  );
}

export function StreamerCard({ streamer }: { streamer: FeaturedStreamer }) {
  return (
    <Link href={`/streamer/${streamer.username}`} className="card flex flex-col items-center gap-2 p-4 text-center transition hover:border-primary/40 hover:shadow-hover">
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
