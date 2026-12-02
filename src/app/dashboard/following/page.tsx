import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, Notice, PageHeader } from "@/components/blocks";
import { StreamerCard } from "@/components/cards";
import { requireUser } from "@/lib/auth";
import { errMessage, logger } from "@/lib/log";
import { listFollowing } from "@/lib/data/profiles";

export const metadata: Metadata = { title: "Following", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function FollowingPage() {
  const user = await requireUser("/dashboard/following");
  let list: Awaited<ReturnType<typeof listFollowing>> = [];
  let loadFailed = false;
  try { list = (await listFollowing(user.id)).sort((a, b) => Number(b.isLive) - Number(a.isLive)); }
  catch (error) { loadFailed = true; logger.error("following page query failed", { userId: user.id, error: errMessage(error) }); }
  return (
    <div>
      <PageHeader title="Following" description="Streamers you follow. Live channels are listed first." />
      {loadFailed ? <Notice tone="error" title="Following unavailable">The database request failed. Please refresh after applying the dashboard-access migration.</Notice> : list.length ? <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">{list.map((p) => <StreamerCard key={p.id} streamer={{ ...p, follower_count: p.follower_count ?? 0, sports: [] }} />)}</div> : <EmptyState title="You’re not following anyone yet" description="Follow streamers to get notified when they go live." action={<Link href="/live" className="btn-primary btn-sm">Find streams</Link>} />}
    </div>
  );
}
