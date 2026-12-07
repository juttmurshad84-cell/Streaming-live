import type { Metadata } from "next";
import { LiveSportsHome } from "@/components/LiveSportsHome";
import { WatchOnlyChannels } from "@/components/WatchOnlyChannels";
import { AutoDiscoveredLiveMatches } from "@/components/AutoDiscoveredLiveMatches";
import { SportmonksCricketBoard } from "@/components/SportmonksCricketBoard";
import { getOnlineWatchChannels } from "@/lib/live/watch-availability";
import { PageHeader } from "@/components/blocks";
import { readParams, type SearchParams } from "@/lib/params";

export const metadata: Metadata = { title: "Live Matches & Scores", description: "Automatically discover live match scores and watch available authorized ArenaLive channels." };
export const dynamic = "force-dynamic";

export default async function LivePage({ searchParams }: { searchParams: SearchParams }) {
  const { get } = await readParams(searchParams);
  const channels = await getOnlineWatchChannels();
  return (
    <main className="container-page py-8">
      <PageHeader eyebrow="Live" title="Live sports on ArenaLive" description="Live match discovery and automatically verified ArenaLive video channels. No YouTube or Twitch playback." />
      <WatchOnlyChannels channels={channels} sport={get("sport") || undefined} />
      <AutoDiscoveredLiveMatches />
      <SportmonksCricketBoard />
      <LiveSportsHome />
    </main>
  );
}
