import { PmgcCoverage } from "@/components/PmgcCoverage";
import { HomeUpcomingFixtures } from "@/components/HomeUpcomingFixtures";
import { LiveSportsHome } from "@/components/LiveSportsHome";
import { UpcomingStreamShowcase } from "@/components/UpcomingStreamShowcase";
import Link from "next/link";
import { hoursAgoIso } from "@/lib/time";
import { Section } from "@/components/blocks";
import { MatchCard, SportCard, StreamCard, VideoCard } from "@/components/cards";
import { StatusBadge, Thumbnail } from "@/components/media";
import { CalendarIcon, PlayIcon, VideoIcon } from "@/components/icons";

import { listMatches, reminderSet } from "@/lib/data/matches";
import { listSportsWithCounts } from "@/lib/data/sports";
import { listPublicStreams, listTrendingStreams } from "@/lib/data/streams";
import { listPublicVideos } from "@/lib/data/videos";
import { formatCount, formatDateTime } from "@/lib/format";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, live, sports, trending, upcoming, videos] = await Promise.all([
    getCurrentUser(),
    listPublicStreams({ status: "live", sort: "viewers", pageSize: 8 }),
    listSportsWithCounts(),
    listTrendingStreams(6),
    listMatches({ status: "upcoming", from: hoursAgoIso(3), pageSize: 8 }),
    listPublicVideos({ sort: "newest", pageSize: 8 }),
  ]);

  const reminders = await reminderSet(user?.id ?? null, upcoming.items.map((m) => m.id));
  const hero = live.items[0] ?? null;
  const nextMatch = upcoming.items[0] ?? null;

  const ticker = [
    { label: "CHEL vs LIV", score: "2 – 1", status: "78'" },
    { label: "NYY vs BOS", score: "5 – 3", status: "Final" },
    { label: "LAL vs GSW", score: "98 – 102", status: "Q4 · 2:14" },
    { label: "MCI vs ARS", score: "1 – 1", status: "63'" },
    { label: "Real vs Barça", score: "0 – 0", status: "31'" },
  ];

  return (
    <div className="container-page">
      {/* Broadcast ticker strip */}
      <div className="arena-ticker mb-6 arena-fade-in">
        <div className="ticker-track">
          {ticker.map((t, i) => (
            <div key={i} className="arena-ticker-item">
              <span className="arena-ticker-dot" aria-hidden />
              <span className="mr-1">{t.label}</span>
              <span className="arena-ticker-score">{t.score}</span>
              <span className="text-muted">{t.status}</span>
            </div>
          ))}
          {ticker.map((t, i) => (
            <div key={`b-${i}`} className="arena-ticker-item">
              <span className="arena-ticker-dot" aria-hidden />
              <span className="mr-1">{t.label}</span>
              <span className="arena-ticker-score">{t.score}</span>
              <span className="text-muted">{t.status}</span>
            </div>
          ))}
        </div>
      </div>

      <section aria-label="Featured" className="pt-6 sm:pt-8 arena-fade-in">
        {hero ? (
          <div className="arena-studio-hero grid overflow-hidden lg:grid-cols-[1.7fr_1fr]">
            <div className="studio-glow" aria-hidden />
            <Link href={`/watch/${hero.id}`} className="group relative block">
              <Thumbnail src={hero.thumbnail_url} alt={hero.thumbnail_alt || hero.title} focusX={hero.thumbnail_focus_x} focusY={hero.thumbnail_focus_y} sportSlug={hero.sport?.slug} priority sizes="(min-width:1024px) 60vw, 100vw" className="h-full min-h-60 rounded-none lg:aspect-auto">
                <div className="arena-live-strip"><StatusBadge status="live" isFixture={hero.isFixture} /></div>
              </Thumbnail>
            </Link>
            <div className="studio-side" aria-hidden />
            <div className="flex flex-col justify-center gap-4 p-6 sm:p-8 lg:p-10 z-10">
              <p className="text-xs font-semibold uppercase tracking-widest text-volt">{hero.isFixture ? "Sample stream" : "Featured · Live now"}</p>
              <h1 className="arena-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{hero.title}</h1>
              {hero.description && <p className="line-clamp-3 text-sm text-muted">{hero.description}</p>}
              <p className="text-sm text-muted">{hero.owner?.display_name}{hero.sport && <> · {hero.sport.name}</>}{!hero.isFixture && hero.viewers != null && <> · {formatCount(hero.viewers) || 0} watching</>}</p>
              <div><Link href={`/watch/${hero.id}`} className="btn-primary px-6 py-3"><PlayIcon width={18} height={18} />Watch now</Link></div>
            </div>
          </div>
        ) : (
          <div className="arena-studio-hero relative overflow-hidden rounded-3xl border border-line p-8 shadow-card sm:p-12 lg:py-16 z-10 arena-fade-in">
            <p className="text-xs font-semibold uppercase tracking-widest text-volt">ArenaLive</p>
            <h1 className="arena-display mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">Live sports, fixtures and replays in one place.</h1>
            <p className="mt-3 max-w-xl text-muted">Nothing is live right now. {nextMatch ? <>Next up: <strong className="text-fg">{nextMatch.title}</strong> — {formatDateTime(nextMatch.starts_at)} UTC.</> : "Check back soon, or browse replays below."}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {nextMatch ? <Link href={`/matches/${nextMatch.id}`} className="btn-primary"><CalendarIcon width={18} height={18} />View next match</Link> : <Link href="/upcoming" className="btn-primary"><CalendarIcon width={18} height={18} />Upcoming fixtures</Link>}
              <Link href="/videos" className="btn-outline-volt"><VideoIcon width={18} height={18} />Browse replays</Link>
            </div>
          </div>
        )}
      </section>

      <Section id="live-now" title="Live now" href="/live" live className="arena-section-premium arena-fade-in">
        {live.items.length > (hero ? 1 : 0) ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{live.items.slice(hero ? 1 : 0, 8).map((s) => <StreamCard key={s.id} stream={s} priority />)}</div>
        ) : (
          <UpcomingStreamShowcase />
        )}
      </Section>

      <LiveSportsHome />

      <Section id="browse-sports" title="Browse sports" href="/sports" className="arena-section-premium arena-fade-in">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">{sports.map((s) => <SportCard key={s.id} sport={s} />)}</div>
      </Section>

      {trending.length > 0 && (
        <Section id="trending" title="Trending" href="/live?sort=viewers" className="arena-section-premium arena-fade-in">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{trending.map((s) => <StreamCard key={s.id} stream={s} />)}</div>
        </Section>
      )}

      {/* Upcoming matches — proper broadcast scoreboard section */}
      <Section id="upcoming" title="Upcoming matches" href="/upcoming" className="arena-section-premium arena-fade-in">
        {upcoming.items.length > 0 ? (
          <div className="space-y-2">
            {upcoming.items.map((m) => (
              <MatchCard key={m.id} match={m} reminder={{ enabled: Boolean(user), set: reminders.has(m.id) }} />
            ))}
          </div>
        ) : (
          <HomeUpcomingFixtures hasLocal={false} />
        )}
      </Section>

      {/* Latest videos — premium thumbnail section */}
      <Section id="latest-videos" title="Latest videos" href="/videos" className="arena-section-premium arena-fade-in">
        <PmgcCoverage />
        {videos.items.length > 0 && (
          <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{videos.items.map((v) => <VideoCard key={v.id} video={v} />)}</div>
        )}
      </Section>
    </div>
  );
}
