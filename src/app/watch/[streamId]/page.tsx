import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Section } from "@/components/blocks";
import { StreamCard } from "@/components/cards";
import { LiveChat } from "@/components/LiveChat";
import { Avatar, StatusBadge, TeamLogo } from "@/components/media";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";
import { Player } from "@/components/Player";
import { ReportButton, ShareButton } from "@/components/ShareReport";
import { FavoriteButton, FollowButton } from "@/components/ToggleButtons";
import { ViewerCount } from "@/components/ViewerHeartbeat";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { isFavorite, isFollowing } from "@/lib/data/profiles";
import { getStreamForViewer } from "@/lib/data/streams";
import { listPublicStreams } from "@/lib/data/streams";
import { formatCount, formatDateTime, languageName } from "@/lib/format";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ streamId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { streamId } = await params;
  const user = await getCurrentUser();
  const s = await getStreamForViewer(streamId, { id: user?.id ?? null, staff: hasRole(user, "moderator") });
  if (!s) return { title: "Stream not found", robots: { index: false } };
  return { title: s.title, description: s.description?.slice(0, 160) ?? `Watch ${s.title} on ArenaLive.`, robots: s.visibility === "public" ? undefined : { index: false, follow: false }, openGraph: { title: s.title, images: s.thumbnail_url ? [s.thumbnail_url] : undefined } };
}

export default async function WatchPage({ params }: Props) {
  const { streamId } = await params;
  const user = await getCurrentUser();
  const stream = await getStreamForViewer(streamId, { id: user?.id ?? null, staff: hasRole(user, "moderator") });
  if (!stream) notFound();
  const path = `/watch/${stream.id}`;
  const isOwner = user?.id === stream.owner_id;
  const [following, fav, related] = await Promise.all([
    isFollowing(user?.id ?? null, stream.owner_id),
    isFavorite(user?.id ?? null, "stream", stream.id),
    listPublicStreams({ status: "live", sport: stream.sport?.slug, excludeId: stream.id, pageSize: 4 }),
  ]);
  const live = stream.status === "live";
  const m = stream.match;

  return (
    <div className="container-page py-4 sm:py-6">
      {/* Broadcast player header */}
      <div className="watch-player-frame arena-fade-in">
        <Player kind="stream" id={stream.id} title={stream.title} poster={stream.thumbnail_url} />
      </div>

      <div className="mt-4">
        <div className="flex flex-wrap items-center gap-2"><StatusBadge status={stream.status} isFixture={stream.isFixture} />{stream.visibility !== "public" && <span className="chip capitalize">{stream.visibility}</span>}{stream.sport && <Link href={`/sports/${stream.sport.slug}`} className="chip hover:text-fg">{stream.sport.name}</Link>}{stream.language && <span className="chip">{languageName(stream.language)}</span>}</div>
        <h1 className="arena-display mt-2 text-2xl font-bold leading-tight sm:text-3xl">{stream.title}</h1>
      </div>

      {/* Match highlight - clean broadcast scoreboard */}
      {m && (
        <div className="mt-6 match-highlight arena-fade-in">
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-line">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">{m.competition?.name ?? stream.sport?.name}</span>
            <span className="inline-flex items-center gap-1 rounded-md bg-live/20 text-live border border-live/40 px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase">
              <span className="live-dot" aria-hidden />
              {m.status === "live" ? "LIVE" : m.status === "scheduled" ? "UPCOMING" : "FINISHED"}
            </span>
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 py-4">
            <div className="flex min-w-0 flex-col items-center gap-1 text-center"><TeamLogo team={m.home_team} size={32} /><span className="line-clamp-1 text-sm font-medium">{m.home_team?.name ?? "TBC"}</span></div>
            <div className="text-center">
              {m.home_score != null && m.away_score != null && m.status !== "scheduled" ? (
                <span className="text-2xl font-bold tabular-nums">{m.home_score}<span className="mx-1 text-muted">–</span>{m.away_score}</span>
              ) : (
                <span className="text-sm font-semibold text-muted">vs</span>
              )}
              {m.status === "live" && (m as { period?: string | null }).period && <p className="mt-0.5 text-[10px] font-bold uppercase text-live">{ (m as { period?: string | null }).period }</p>}
            </div>
            <div className="flex min-w-0 flex-col items-center gap-1 text-center"><TeamLogo team={m.away_team} size={32} /><span className="line-clamp-1 text-sm font-medium">{m.away_team?.name ?? "TBC"}</span></div>
          </div>
          <div className="px-4 pb-3 flex items-center justify-between text-xs text-muted">
            <time dateTime={(m as { starts_at?: string }).starts_at} suppressHydrationWarning>{(m as { starts_at?: string }).starts_at && formatDateTime((m as { starts_at?: string }).starts_at)} UTC</time>
            <Link href={`/matches/${m.id}`} className="rounded-lg border border-line px-2.5 py-1 text-[11px] font-semibold text-accent hover:border-accent">Match details</Link>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-4">
          <div className="watch-details space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {stream.owner && (
                <div className="flex items-center gap-3">
                  <Link href={`/streamer/${stream.owner.username}`}><Avatar src={stream.owner.avatar_url} name={stream.owner.display_name} size={44} /></Link>
                  <div>
                    <Link href={`/streamer/${stream.owner.username}`} className="font-semibold hover:text-accent">{stream.owner.display_name}</Link>
                    <p className="text-xs text-muted">{formatCount(stream.owner.follower_count) || 0} followers</p>
                  </div>
                  <FollowButton streamerId={stream.owner_id} initial={following} signedIn={Boolean(user)} isSelf={isOwner} next={path} compact />
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                {!stream.isFixture && <ViewerCount streamId={stream.id} initial={stream.viewers} live={live} />}
                <FavoriteButton kind="stream" id={stream.id} initial={fav} signedIn={Boolean(user)} next={path} />
                <ShareButton title={stream.title} path={path} />
                {!isOwner && <ReportButton targetType="stream" targetId={stream.id} signedIn={Boolean(user)} next={path} />}
                {isOwner && <Link href={`/dashboard/streams/${stream.id}/edit`} className="btn-secondary">Manage</Link>}
              </div>
            </div>
            {stream.description && <div className="card whitespace-pre-line p-4 text-sm text-muted">{stream.description}</div>}
            {stream.scheduled_start && !live && stream.status !== "ended" && <p className="text-sm text-muted">Scheduled for {formatDateTime(stream.scheduled_start)} UTC.</p>}
            <p className="text-xs text-muted/80">Streamed by its owner, who has confirmed they hold the rights to broadcast this content. Think it infringes? <Link href="/copyright-policy#complaint" className="text-accent hover:underline">File a copyright complaint</Link>.</p>
          </div>
        </div>

        <aside className="min-w-0 lg:h-[calc(100vh-7rem)] lg:max-h-[46rem]">
          {stream.isFixture ? (
            <div className="card p-4 text-sm text-muted">Chat is disabled for sample fixtures.</div>
          ) : (
            <LiveChat streamId={stream.id} enabled={stream.chat_enabled} slowMode={stream.chat_slow_mode_seconds} signedIn={Boolean(user)} userId={user?.id ?? null} canModerate={isOwner || hasRole(user, "moderator")} next={path} />
          )}
        </aside>
      </div>

      {related.items.length > 0 && <Section title={`More live${stream.sport ? ` in ${stream.sport.name}` : ""}`} href="/live" className="mt-8"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{related.items.map((s) => <StreamCard key={s.id} stream={s} />)}</div></Section>}
    </div>
  );
}
