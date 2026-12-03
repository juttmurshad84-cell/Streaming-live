import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyState, Section } from "@/components/blocks";
import { StreamCard, VideoCard } from "@/components/cards";
import { Avatar } from "@/components/media";
import { ReportButton, ShareButton } from "@/components/ShareReport";
import { FollowButton } from "@/components/ToggleButtons";
import { getCurrentUser } from "@/lib/auth";
import { getProfileByUsername, isFollowing } from "@/lib/data/profiles";
import { listPublicStreams } from "@/lib/data/streams";
import { listPublicVideos } from "@/lib/data/videos";
import { formatCount, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProfileByUsername((await params).username);
  return p ? { title: p.display_name, description: p.bio?.slice(0, 160) ?? `${p.display_name} on ArenaLive` } : { title: "Streamer not found" };
}

export default async function StreamerPage({ params }: Props) {
  const { username } = await params;
  const profile = await getProfileByUsername(username);
  if (!profile) notFound();
  const user = await getCurrentUser();
  const [following, live, upcoming, past, videos] = await Promise.all([
    isFollowing(user?.id ?? null, profile.id),
    listPublicStreams({ ownerId: profile.id, status: "live", pageSize: 4 }),
    listPublicStreams({ ownerId: profile.id, status: "scheduled", pageSize: 4 }),
    listPublicStreams({ ownerId: profile.id, status: "ended", pageSize: 4 }),
    listPublicVideos({ ownerId: profile.id, pageSize: 8 }),
  ]);
  const path = `/streamer/${profile.username}`;
  const isSelf = user?.id === profile.id;
  return (
    <div>
      {/* The gradient belongs to the lower edge of the banner only, never the avatar. */}
      <div className="relative isolate h-44 w-full overflow-hidden bg-gradient-to-r from-[#0a1f46] via-[#214b8a] to-[#0a344d] sm:h-56 md:h-64">
        {profile.banner_url && (
          <img src={profile.banner_url} alt="" loading="eager" decoding="async" className="absolute inset-0 z-0 h-full w-full object-cover object-center" />
        )}
        <div aria-hidden="true" className="container-page pointer-events-none absolute inset-x-0 bottom-0 z-10">
          <div className="relative h-28 w-24">
            <div className="absolute bottom-0 left-1/2 h-full w-64 -translate-x-1/2" style={{ background: "radial-gradient(ellipse at 50% 100%, rgba(8,20,39,.78), transparent 72%)" }} />
          </div>
        </div>
      </div>
      <div className="container-page relative z-20">
        <div className="channel-heading grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
          <div className="relative z-30 -mt-12 isolate rounded-full bg-bg p-1 shadow-lg shadow-black/20">
            <Avatar src={profile.avatar_url} name={profile.display_name} size={96} />
          </div>
          <div className="min-w-0 pt-3">
            <h1 className="break-words text-2xl font-bold">{profile.display_name}</h1>
            <p className="break-words text-sm text-muted">@{profile.username} · {formatCount(profile.follower_count) || 0} followers · Joined {formatDate(profile.created_at)}</p>
          </div>
          <div className="col-span-2 flex flex-wrap gap-2 sm:col-span-1 sm:pt-3">
            <FollowButton streamerId={profile.id} initial={following} signedIn={Boolean(user)} isSelf={isSelf} next={path} />
            <ShareButton title={profile.display_name} path={path} />
            {!isSelf && <ReportButton targetType="profile" targetId={profile.id} signedIn={Boolean(user)} next={path} />}
          </div>
        </div>
        {profile.bio && <p className="mt-4 max-w-3xl whitespace-pre-line text-sm text-muted">{profile.bio}</p>}
        {live.items.length > 0 && <Section title="Live now"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{live.items.map((s) => <StreamCard key={s.id} stream={s} />)}</div></Section>}
        {upcoming.items.length > 0 && <Section title="Scheduled"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{upcoming.items.map((s) => <StreamCard key={s.id} stream={s} />)}</div></Section>}
        <Section title="Videos">{videos.items.length ? <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">{videos.items.map((v) => <VideoCard key={v.id} video={v} />)}</div> : <EmptyState title="No public videos yet" />}</Section>
        {past.items.length > 0 && <Section title="Past broadcasts"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{past.items.map((s) => <StreamCard key={s.id} stream={s} />)}</div></Section>}
      </div>
    </div>
  );
}
