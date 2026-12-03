import { PmgcCoverage } from "@/components/PmgcCoverage";
import { HomeUpcomingFixtures } from "@/components/HomeUpcomingFixtures";
import { LiveSportsHome } from "@/components/LiveSportsHome";
import { UpcomingStreamShowcase } from "@/components/UpcomingStreamShowcase";
import { OfficialVideoHighlights } from "@/components/OfficialVideoHighlights";
import Link from "next/link";
import { hoursAgoIso } from "@/lib/time";
import { Section } from "@/components/blocks";
import { MatchCard, SportCard, StreamCard, StreamerCard, VideoCard } from "@/components/cards";
import { StatusBadge } from "@/components/media";
import { CalendarIcon, PlayIcon } from "@/components/icons";

import { listMatches, reminderSet } from "@/lib/data/matches";
import { listFeaturedStreamers } from "@/lib/data/profiles";
import { listSportsWithCounts } from "@/lib/data/sports";
import { listPublicStreams, listTrendingStreams } from "@/lib/data/streams";
import { listPublicVideos } from "@/lib/data/videos";
import { formatCount, formatDateTime } from "@/lib/format";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, live, sports, trending, upcoming, videos, streamers, scheduled] = await Promise.all([
    getCurrentUser(),
    listPublicStreams({ status: "live", sort: "viewers", pageSize: 8 }),
    listSportsWithCounts(),
    listTrendingStreams(6),
    listMatches({ status: "upcoming", from: hoursAgoIso(3), pageSize: 6 }),
    listPublicVideos({ sort: "newest", pageSize: 8 }),
    listFeaturedStreamers(6),
    listPublicStreams({ status: "scheduled", pageSize: 12 }),
  ]);
 
  const reminders = await reminderSet(user?.id ?? null, upcoming.items.map((m) => m.id));
  // "Featured" is editorial-free and honest: the most-watched live stream, else the next fixture.
  const hero = live.items[0] ?? null;
  const nextMatch = upcoming.items[0] ?? null;

  return (
    <div className="arena-home-page">
      <section className="broadcast-lead" aria-labelledby="featured-title">
        {hero?.thumbnail_url && <img className="lead-art" src={hero.thumbnail_url} alt="" fetchPriority="high"
          style={{ objectPosition: `${hero.thumbnail_focus_x ?? 50}% ${hero.thumbnail_focus_y ?? 50}%` }} />}
        <div className="container-page lead-inner">
          <div className="lead-copy">
            {hero ? <StatusBadge status="live" isFixture={hero.isFixture} /> : <span className="lead-label">{nextMatch ? "Next fixture" : "Match centre"}</span>}
            <h1 id="featured-title">{hero?.title ?? nextMatch?.title ?? "Live sports, scores & replays"}</h1>
            <p>{hero ? [hero.sport?.name, hero.owner?.display_name,
              !hero.isFixture && hero.viewers != null ? `${formatCount(hero.viewers) || 0} watching` : null].filter(Boolean).join(" · ")
              : nextMatch ? `${formatDateTime(nextMatch.starts_at)} UTC` : "Check today’s scores or find the next match."}</p>
            {hero?.description && <p className="line-clamp-2">{hero.description}</p>}
            <div className="lead-actions">
              {hero ? <Link className="lead-primary" href={`/watch/${hero.id}`}><PlayIcon />Watch stream</Link>
                : <Link className="lead-primary" href={nextMatch ? `/matches/${nextMatch.id}` : "/upcoming"}><CalendarIcon />{nextMatch ? "Match details" : "Upcoming matches"}</Link>}
              <Link className="lead-secondary" href="/scores">Match centre →</Link>
            </div>
          </div>
        </div>
      </section>
      <div className="container-page arena-home-content">
      {upcoming.items.length > 0 && <aside className="fixture-strip" aria-label="Next fixtures">
        <Link href="/upcoming" className="fixture-strip-heading">Up next <span aria-hidden>→</span></Link>
        {upcoming.items.slice(0, 3).map(m => <Link key={m.id} href={`/matches/${m.id}`} className="fixture-strip-item">
          <time dateTime={m.starts_at}>{formatDateTime(m.starts_at)} UTC</time>
          <strong>{m.title}</strong>
        </Link>)}
      </aside>}
      <Section id="live-now" title={live.items.length > (hero ? 1 : 0) ? "Live now" : "Upcoming broadcasts"} href="/live">
        {live.items.length > (hero ? 1 : 0) ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{live.items.slice(hero ? 1 : 0, 8).map((s) => <StreamCard key={s.id} stream={s} />)}</div>
        ) : (
          <UpcomingStreamShowcase streams={scheduled.items} matches={upcoming.items} />
        )}
      </Section>

      <LiveSportsHome />

      <Section id="upcoming" title="Upcoming matches" href="/upcoming">
        <HomeUpcomingFixtures hasLocal={upcoming.items.length > 0} />
        {upcoming.items.length ? (
          <div className="grid gap-4 w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-h-48">{upcoming.items.map((m) => <MatchCard key={m.id} match={m} reminder={{ enabled: Boolean(user), set: reminders.has(m.id) }} />)}</div>
        ) : null}
      </Section>


      <Section id="latest-videos" title="Latest videos" href="/videos">
        <OfficialVideoHighlights />
        <PmgcCoverage />
        {videos.items.length > 0 && <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{videos.items.map(v=><VideoCard key={v.id} video={v}/>)}</div>}
      </Section>

      <Section id="browse-sports" title="Browse sports" href="/sports">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">{sports.map((s) => <SportCard key={s.id} sport={s} />)}</div>
      </Section>

      {trending.length > 0 && (
        <Section id="trending" title="Trending" href="/live?sort=viewers">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{trending.map((s) => <StreamCard key={s.id} stream={s} />)}</div>
        </Section>
      )}

      {streamers.length > 0 && (
        <Section id="streamers" title="Featured streamers">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">{streamers.map((s) => <StreamerCard key={s.id} streamer={s} />)}</div>
        </Section>
      )}
      </div>
    </div>
  );
}
