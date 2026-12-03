import { PmgcCoverage } from "@/components/PmgcCoverage";
import { HomeUpcomingFixtures } from "@/components/HomeUpcomingFixtures";
import { LiveSportsHome } from "@/components/LiveSportsHome";
import { UpcomingStreamShowcase } from "@/components/UpcomingStreamShowcase";
import { OfficialVideoHighlights } from "@/components/OfficialVideoHighlights";
import Link from "next/link";
import { hoursAgoIso } from "@/lib/time";
import { Section } from "@/components/blocks";
import { MatchCard, SportCard, StreamCard, StreamerCard, VideoCard } from "@/components/cards";
import { StatusBadge, Thumbnail } from "@/components/media";
import { CalendarIcon, PlayIcon, VideoIcon } from "@/components/icons";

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
      <div className="arena-signal-strip container-page" aria-label="ArenaLive navigation and event status">
        <span className="arena-signal-identity"><span className="arena-signal-led" /> ARENA / SIGNAL</span>
        <span className="arena-signal-line" />
        <span className="arena-signal-copy">{live.items.length > 0 ? `${live.items.length} live broadcasts` : "No verified live broadcasts right now"}</span>
        <Link href="/scores" className="arena-signal-score">MATCH CENTRE <span aria-hidden>↗</span></Link>
      </div>
      <section aria-label="Featured" className="arena-home-hero arena-hero-fullbleed">
        <div className="arena-hero-stage-inner">
        <div className="arena-home-topline">
          <span className="arena-kicker"><span className="arena-kicker-dot" /> THE GLOBAL SPORTS CLUBHOUSE</span>
          <span className="arena-edition">THE ACTION, ALL IN ONE PLACE</span>
        </div>
        <div className="arena-home-hero-grid">
          <div className="arena-home-feature">
            {hero ? (
              <div className="arena-home-feature-media">
                <Link href={`/watch/${hero.id}`} className="arena-home-feature-image group" aria-label={`Watch ${hero.title}`}>
                  <Thumbnail src={hero.thumbnail_url} alt={hero.thumbnail_alt || hero.title} focusX={hero.thumbnail_focus_x} focusY={hero.thumbnail_focus_y} sportSlug={hero.sport?.slug} priority sizes="(min-width:1024px) 60vw, 100vw" className="h-full min-h-72 rounded-none lg:aspect-auto">
                    <div className="absolute left-5 top-5"><StatusBadge status="live" isFixture={hero.isFixture} /></div>
                  </Thumbnail>
                </Link>
                <div className="arena-home-feature-content">
                  <span className="arena-feature-label">{hero.isFixture ? "SAMPLE COVERAGE" : "ON AIR NOW"}</span>
                  <h1 className="arena-feature-heading">{hero.title}</h1>
                  {hero.description && <p className="arena-feature-description line-clamp-2">{hero.description}</p>}
                  <p className="arena-feature-meta">{hero.owner?.display_name}{hero.sport && <> · {hero.sport.name}</>}{!hero.isFixture && hero.viewers != null && <> · {formatCount(hero.viewers) || 0} watching</>}</p>
                  <Link href={`/watch/${hero.id}`} className="arena-feature-button"><PlayIcon width={18} height={18} /> Watch stream <span aria-hidden>↗</span></Link>
                </div>
              </div>
            ) : (
              <div className="arena-home-feature-empty">
                <div className="arena-feature-graphic" aria-hidden="true"><span>AL<span className="text-accent">.</span></span></div>
                <div className="arena-feature-empty-inner">
                  <span className="arena-feature-label">WELCOME TO THE ARENA</span>
                  <h1 className="arena-feature-heading">Feel every moment.<br /><em>Own the game.</em></h1>
                  <p className="arena-feature-description">Live sports, fixtures and replays in one place. {nextMatch ? <>Next up: <strong className="text-white">{nextMatch.title}</strong> · {formatDateTime(nextMatch.starts_at)} UTC.</> : "Nothing is broadcasting right now — explore the upcoming action."}</p>
                  <div className="arena-feature-actions">
                    {nextMatch ? <Link href={`/matches/${nextMatch.id}`} className="arena-feature-button"><CalendarIcon width={18} height={18} /> Next match <span aria-hidden>↗</span></Link> : <Link href="/upcoming" className="arena-feature-button"><CalendarIcon width={18} height={18} /> Upcoming matches <span aria-hidden>↗</span></Link>}
                    <Link href="/videos" className="arena-feature-text-link"><VideoIcon width={18} height={18} /> Watch replays</Link>
                  </div>
                </div>
              </div>
            )}
          </div>
          <aside className="arena-home-sidebar" aria-label="Explore ArenaLive">
            <div className="arena-home-side-header"><span className="arena-kicker">YOUR FRONT ROW SEAT</span><span aria-hidden>✦</span></div>
            <h2 className="arena-home-side-title">What's happening <em>next?</em></h2>
            <p className="arena-home-side-description">Jump into the action — from live broadcasts to the next big fixture.</p>
            <div className="arena-home-quicklinks">
              <Link href="/live" className="arena-home-quicklink"><span className="arena-quick-number">01</span><span className="arena-quick-label"><strong>Live streams</strong><small>Watch what's on now</small></span><span className="arena-quick-arrow" aria-hidden>↗</span></Link>
              <Link href="/upcoming" className="arena-home-quicklink"><span className="arena-quick-number">02</span><span className="arena-quick-label"><strong>Upcoming fixtures</strong><small>Matches & schedules</small></span><span className="arena-quick-arrow" aria-hidden>↗</span></Link>
              <Link href="/scores" className="arena-home-quicklink"><span className="arena-quick-number">03</span><span className="arena-quick-label"><strong>Match centre</strong><small>Results & standings</small></span><span className="arena-quick-arrow" aria-hidden>↗</span></Link>
              <Link href="/videos" className="arena-home-quicklink"><span className="arena-quick-number">04</span><span className="arena-quick-label"><strong>Latest videos</strong><small>Replays & highlights</small></span><span className="arena-quick-arrow" aria-hidden>↗</span></Link>
            </div>
            <div className="arena-home-side-foot"><span className="arena-status-pip" /> STAY IN THE GAME <span>ARENA / LIVE</span></div>
          </aside>
        </div>
        </div>
      </section>

      <div className="container-page arena-home-content">
      <div className="arena-score-ribbon" aria-label="Quick access to upcoming fixtures">
        <div className="arena-score-ribbon-label"><span className="arena-ribbon-dot"/> NEXT IN PLAY <small>THE FIXTURE RADAR</small></div>
        <div className="arena-score-ribbon-items">
          {upcoming.items.length ? upcoming.items.slice(0,3).map((m) => (
            <Link href={`/matches/${m.id}`} key={m.id} className="arena-score-ribbon-item">
              <span className="arena-ribbon-competition">{m.competition?.name ?? m.sport?.name ?? "MATCH"}</span>
              <strong>{m.home_team?.short_name ?? m.home_team?.name ?? "TBC"} <span>vs</span> {m.away_team?.short_name ?? m.away_team?.name ?? "TBC"}</strong>
              <time dateTime={m.starts_at}>{formatDateTime(m.starts_at)}</time>
            </Link>
          )) : <div className="arena-ribbon-empty">Fixtures will appear here when confirmed. <Link href="/upcoming">See schedule ↗</Link></div>}
        </div>
        <Link href="/upcoming" className="arena-score-ribbon-more" aria-label="All upcoming fixtures">↗</Link>
      </div>
      <nav aria-label="Explore sports coverage" className="arena-discovery-nav">
        <span>EXPLORE THE ARENA</span>
        <Link href="/live">01 / LIVE <span aria-hidden>↗</span></Link>
        <Link href="/scores">02 / SCORES <span aria-hidden>↗</span></Link>
        <Link href="/upcoming">03 / FIXTURES <span aria-hidden>↗</span></Link>
        <Link href="/videos">04 / REPLAYS <span aria-hidden>↗</span></Link>
      </nav>

      <Section id="live-now" title="Live now" href="/live">
        {live.items.length > (hero ? 1 : 0) ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{live.items.slice(hero ? 1 : 0, 8).map((s) => <StreamCard key={s.id} stream={s} />)}</div>
        ) : (
          <UpcomingStreamShowcase streams={scheduled.items} matches={upcoming.items} />
        )}
      </Section>

      <div className="arena-section-banner"><div><span className="arena-panel-eyebrow">THE BIGGER PICTURE</span><h2>Every score.<br /><em>Every story.</em></h2></div><p>From the opening whistle to the final buzzer—follow the games that matter to you.</p><Link href="/scores">OPEN MATCH CENTRE <span aria-hidden>↗</span></Link></div>
      <LiveSportsHome />

      <Section id="browse-sports" title="Browse sports" href="/sports">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">{sports.map((s) => <SportCard key={s.id} sport={s} />)}</div>
      </Section>

      {trending.length > 0 && (
        <Section id="trending" title="Trending" href="/live?sort=viewers">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{trending.map((s) => <StreamCard key={s.id} stream={s} />)}</div>
        </Section>
      )}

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

      {streamers.length > 0 && (
        <Section id="streamers" title="Featured streamers">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">{streamers.map((s) => <StreamerCard key={s.id} streamer={s} />)}</div>
        </Section>
      )}
      </div>
    </div>
  );
}
