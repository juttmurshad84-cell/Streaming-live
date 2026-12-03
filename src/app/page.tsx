import { HomeUpcomingFixtures } from "@/components/HomeUpcomingFixtures";
import { LiveSportsHome } from "@/components/LiveSportsHome";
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
  const [user, live, sports, upcoming, videos] = await Promise.all([
    getCurrentUser(),
    listPublicStreams({ status: "live", sort: "viewers", pageSize: 6 }),
    listSportsWithCounts(),
    listMatches({ status: "upcoming", from: hoursAgoIso(3), pageSize: 6 }),
    listPublicVideos({ sort: "newest", pageSize: 6 }),
  ]);

  const reminders = await reminderSet(user?.id ?? null, upcoming.items.map((m) => m.id));
  const hero = live.items[0] ?? null;
  const nextMatch = upcoming.items[0] ?? null;

  return (
    <div className="container-page">
      {/* Hero - featured live stream or CTA */}
      <section className="pt-6 sm:pt-10">
        {hero ? (
          <div className="stream-card relative overflow-hidden h-80 sm:h-[420px] lg:h-[520px]">
            <Link href={`/watch/${hero.id}`} className="block h-full">
              <Thumbnail src={hero.thumbnail_url} alt={hero.thumbnail_alt || hero.title} focusX={hero.thumbnail_focus_x} focusY={hero.thumbnail_focus_y} sportSlug={hero.sport?.slug} priority className="absolute inset-0 h-full w-full object-cover">
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute left-4 top-4"><StatusBadge status="live" isFixture={hero.isFixture} /></div>
                <div className="absolute right-4 bottom-4 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 backdrop-blur-sm"><span className="live-dot" aria-hidden /><span className="text-sm font-semibold">{formatCount(hero.viewers) || 0} watching</span></div>
              </Thumbnail>
            </Link>
            <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-8 z-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">Featured · Live now</p>
                <h1 className="arena-display mt-1 text-2xl font-bold leading-tight tracking-tight sm:text-4xl">{hero.title}</h1>
                {hero.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{hero.description}</p>}
                <p className="mt-3 text-xs text-muted">{hero.owner?.display_name}{hero.sport && <> · {hero.sport.name}</>}</p>
              </div>
              <div><Link href={`/watch/${hero.id}`} className="btn-primary px-6 py-3"><PlayIcon width={18} height={18} />Watch now</Link></div>
            </div>
          </div>
        ) : (
          <div className="stream-card flex items-center justify-between p-8 sm:p-12 h-80 sm:h-[420px] lg:h-[520px]">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">ArenaLive</p>
              <h1 className="arena-display mt-1 text-2xl font-bold leading-tight tracking-tight sm:text-4xl">Live sports, fixtures and replays in one place.</h1>
              <p className="mt-3 max-w-xl text-muted">Nothing is live right now. {nextMatch ? <>Next up: <strong className="text-fg">{nextMatch.title}</strong> — {formatDateTime(nextMatch.starts_at)} UTC.</> : "Check back soon, or browse replays below."}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {nextMatch ? <Link href={`/matches/${nextMatch.id}`} className="btn-primary"><CalendarIcon width={18} height={18} />View next match</Link> : <Link href="/upcoming" className="btn-primary"><CalendarIcon width={18} height={18} />Upcoming fixtures</Link>}
                <Link href="/videos" className="btn-secondary"><VideoIcon width={18} height={18} />Browse replays</Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Live now */}
      <Section id="live-now" title="Live now" href="/live">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {live.items.map((s) => <StreamCard key={s.id} stream={s} />)}
        </div>
      </Section>

      {/* Live scores */}
      <LiveSportsHome />

      {/* Browse sports */}
      <Section id="browse-sports" title="Browse sports" href="/sports">
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">{sports.map((s) => <SportCard key={s.id} sport={s} />)}</div>
      </Section>

      {/* Upcoming matches */}
      <Section id="upcoming" title="Upcoming matches" href="/upcoming">
        {upcoming.items.length > 0 ? (
          <div className="space-y-2">{upcoming.items.map((m) => <MatchCard key={m.id} match={m} reminder={{ enabled: Boolean(user), set: reminders.has(m.id) }} />)}</div>
        ) : (
          <HomeUpcomingFixtures hasLocal={false} />
        )}
      </Section>

      {/* Latest videos */}
      <Section id="latest-videos" title="Latest videos" href="/videos">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{videos.items.map((v) => <VideoCard key={v.id} video={v} />)}</div>
      </Section>
    </div>
  );
}
