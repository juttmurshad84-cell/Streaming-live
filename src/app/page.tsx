import { PmgcCoverage } from "@/components/PmgcCoverage";
import { InternationalSportsCalendar } from "@/components/InternationalSportsCalendar";
import { OfficialVideoHighlights } from "@/components/OfficialVideoHighlights";
import { HomeSportsHero } from "@/components/HomeSportsHero";
import { HomeUpcomingFixtures } from "@/components/HomeUpcomingFixtures";
import { LiveSportsHome } from "@/components/LiveSportsHome";
import { WatchOnlyChannels } from "@/components/WatchOnlyChannels";
import { getWatchChannels } from "@/lib/live/watch-channels";
import { UpcomingStreamShowcase } from "@/components/UpcomingStreamShowcase";
import { hoursAgoIso } from "@/lib/time";
import { Section } from "@/components/blocks";
import { MatchCard, SportCard, StreamCard, StreamerCard, VideoCard } from "@/components/cards";

import { listMatches, reminderSet } from "@/lib/data/matches";
import { listFeaturedStreamers } from "@/lib/data/profiles";
import { listSportsWithCounts } from "@/lib/data/sports";
import { listPublicStreams, listTrendingStreams } from "@/lib/data/streams";
import { listPublicVideos } from "@/lib/data/videos";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, live, sports, trending, upcoming, videos, streamers] = await Promise.all([
    getCurrentUser(),
    listPublicStreams({ status: "live", sort: "viewers", pageSize: 8 }),
    listSportsWithCounts(),
    listTrendingStreams(6),
    listMatches({ status: "upcoming", from: hoursAgoIso(3), pageSize: 6 }),
    listPublicVideos({ sort: "newest", pageSize: 8 }),
    listFeaturedStreamers(6),
  ]);
 
  const watchChannels = getWatchChannels();
  const reminders = await reminderSet(user?.id ?? null, upcoming.items.map((m) => m.id));
  // "Featured" is editorial-free and honest: the most-watched live stream, else the next fixture.
  const hero = live.items[0] ?? null;

  return (
    <>
      <HomeSportsHero featured={hero ? {
        title: hero.title,
        description: hero.description || undefined,
        href: `/watch/${hero.id}`,
        image: hero.thumbnail_url,
        label: hero.isFixture ? "FEATURED STREAM / PREVIEW" : "BROADCASTING NOW / FEATURED",
        cta: hero.isFixture ? "Explore preview" : "Watch live",
      } : null} account={user ? { displayName: user.profile.display_name, avatarUrl: user.profile.avatar_url } : null} />
      <div className="container-page">
      <Section id="live-now" title="Live now" href="/live">
        {watchChannels.length > 0 ? (
          <WatchOnlyChannels channels={watchChannels} compact />
        ) : live.items.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{live.items.slice(0, 8).map((s) => <StreamCard key={s.id} stream={s} />)}</div>
        ) : (
          <UpcomingStreamShowcase />
        )}
      </Section>

      <LiveSportsHome />

      <Section id="browse-sports" title="Browse sports" href="/sports">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">{sports.map((s) => <SportCard key={s.id} sport={s} />)}</div>
      </Section>

      {trending.length > 0 && (
        <Section id="trending" title="Trending" href="/live?sort=viewers">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{trending.map((s) => <StreamCard key={s.id} stream={s} />)}</div>
        </Section>
      )}

      <Section id="upcoming" title="Upcoming matches" href="/upcoming" className="arena-home-bottom-section">
        <InternationalSportsCalendar compact />
        <div className="mt-6"><h3 className="mb-3 text-base font-bold">More fixtures across sports</h3></div>
        <HomeUpcomingFixtures hasLocal={upcoming.items.length > 0} />
        {upcoming.items.length ? (
          <div className="arena-home-fixtures-grid mt-4">{upcoming.items.map((m) => <MatchCard key={m.id} match={m} reminder={{ enabled: Boolean(user), set: reminders.has(m.id) }} />)}</div>
        ) : null}
      </Section>


      <Section id="latest-videos" title="Latest videos" href="/videos" className="arena-home-bottom-section">
        <OfficialVideoHighlights limit={8} />
        <h3 className="mb-3 mt-7 text-lg font-bold">PUBG Mobile championship coverage</h3>
        <PmgcCoverage />
        {videos.items.length > 0 && <div className="arena-home-video-grid mt-5">{videos.items.map(v=><VideoCard key={v.id} video={v}/>)}</div>}
      </Section>

      {streamers.length > 0 && (
        <Section id="streamers" title="Featured streamers">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">{streamers.map((s) => <StreamerCard key={s.id} streamer={s} />)}</div>
        </Section>
      )}
      </div>
    </>
  );
}
