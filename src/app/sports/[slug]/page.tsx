import { PublicFeedSection } from "@/components/ProviderMatches";
import { SportmonksCricketBoard } from "@/components/SportmonksCricketBoard";
import type { Metadata } from "next";
import { hoursAgoIso } from "@/lib/time";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState, PageHeader, Section } from "@/components/blocks";
import { MatchCard, StreamCard, VideoCard } from "@/components/cards";
import { FavoriteButton } from "@/components/ToggleButtons";
import { getCurrentUser } from "@/lib/auth";
import { listMatches, reminderSet } from "@/lib/data/matches";
import { isFavorite } from "@/lib/data/profiles";
import { getSportBySlug, listCompetitions } from "@/lib/data/sports";
import { listPublicStreams } from "@/lib/data/streams";
import { listPublicVideos } from "@/lib/data/videos";
import { SPORT_META, sportMeta } from "@/lib/sports-meta";
import { TeamFormLeaderboard } from "@/components/MatchIntelligence";
import { Pmgc2026 } from "@/components/Pmgc2026";
import { LEAGUES, forSport } from "@/lib/sports/espn";
import { LimitedProviderTeamSection } from "@/components/ProviderTeams";
import { EspnLiveBoard } from "@/components/EspnLiveBoard";
import { scoreboard, todayKey } from "@/lib/sports/espn";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const sport = await getSportBySlug((await params).slug);
  return sport ? { title: sport.name, description: `Live ${sport.name.toLowerCase()} streams, fixtures and replays.` } : { title: "Sport not found" };
}

export default async function SportPage({ params }: Props) {
  const { slug } = await params;
  const sport = await getSportBySlug(slug);
  if (!sport) notFound();
  const user = await getCurrentUser();
  const [live, upcoming, finished, videos, comps, fav, history] = await Promise.all([
    listPublicStreams({ status: "live", sport: slug, pageSize: 8 }),
    listMatches({ status: "upcoming", sport: slug, from: hoursAgoIso(3), pageSize: 6 }),
    listMatches({ status: "completed", sport: slug, pageSize: 6 }),
    listPublicVideos({ sport: slug, pageSize: 8 }),
    listCompetitions(sport.id),
    isFavorite(user?.id ?? null, "sport", sport.id),
    listMatches({ status: "completed", sport: slug, pageSize: 220 }),
  ]);
  const reminders = await reminderSet(user?.id ?? null, upcoming.items.map((m) => m.id));
  const meta = sportMeta(slug);
  const leagueKeys = forSport(slug);
  const topLeague = leagueKeys[0];
  const matchDay = todayKey();
  const sourceGames = topLeague ? await scoreboard(topLeague, matchDay) : [];
  return (
    <div className="container-page py-8">
      <div className="arena-category-banner relative mb-2 overflow-hidden rounded-3xl border border-line px-6 py-10 shadow-card sm:px-9 sm:py-14">
        <img src={SPORT_META[slug]?.image ?? sport.image_url ?? meta.image} alt="" className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-center" loading="eager" />
        <PageHeader eyebrow="Sport" title={`${meta.emoji} ${sport.name}`} description="Team profiles, league standings, schedules, available player statistics & ArenaLive broadcasts" actions={<FavoriteButton kind="sport" id={sport.id} initial={fav} signedIn={Boolean(user)} next={`/sports/${slug}`} label="Favorite sport" />} />
        {comps.length > 0 && <div className="flex flex-wrap gap-2">{comps.slice(0, 12).map((c) => <Link key={c.id} href={`/upcoming?sport=${slug}&competition=${c.id}`} className="chip hover:text-fg">{c.name}</Link>)}</div>}
      </div>
      {(slug === "esports" || slug === "pubg-mobile") && <div className="mt-5"><Link className="btn-primary" href="/pubg-mobile">Open PMGC 2026 — 39 teams, rosters, player stats and qualification →</Link><Pmgc2026 /></div>}
      {leagueKeys.length > 0 && <section className="mt-7 space-y-4"><h2 className="text-xl font-bold">Leagues, standings & teams</h2><p className="text-sm text-muted">Explore verified schedules, reported league tables and club player rosters, subject to data-source coverage.</p><div className="flex flex-wrap gap-2">{leagueKeys.map(k=><Link key={k} className="btn-secondary btn-sm" href={`/leagues/${k}`}>{LEAGUES[k].label} →</Link>)}</div></section>}
      {slug === "cricket" && <SportmonksCricketBoard />}
      {topLeague && <div className="mt-8 space-y-3"><h2 className="text-xl font-bold">{LEAGUES[topLeague].label} · latest scoreboard</h2><EspnLiveBoard league={topLeague} date={matchDay} initial={sourceGames}/></div>}
      {["cricket","rugby","volleyball","badminton","tennis"].includes(slug) && <LimitedProviderTeamSection sport={slug}/>}
      <Section title="Live now" href={`/live?sport=${slug}`}>
        {live.items.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{live.items.map((s) => <StreamCard key={s.id} stream={s} />)}</div> : <EmptyState title={`No live ${sport.name.toLowerCase()} streams`} description="Check upcoming fixtures below." />}
      </Section>
      <Section title="Upcoming" href={`/upcoming?sport=${slug}`}>
        {upcoming.items.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{upcoming.items.map((m) => <MatchCard key={m.id} match={m} reminder={{ enabled: Boolean(user), set: reminders.has(m.id) }} />)}</div> : <EmptyState title="No upcoming fixtures" description="Fixtures are imported from the sports-data provider when it is configured." />}
      </Section>
      {slug !== "esports" && slug !== "pubg-mobile" && <PublicFeedSection sport={slug} title="Latest publicly listed fixtures" mode="upcoming" limit={9} />}
      {slug === "football" && <p className="my-5 text-sm"><Link href="/leagues/premier-league" className="text-accent underline">View Premier League standings, teams & rosters</Link></p>}
      {history.items.length > 0 && <div className="mt-8"><TeamFormLeaderboard matches={history.items} sport={slug} /></div>}
      {finished.items.length > 0 && <Section title="Recent results" href={`/completed?sport=${slug}`}><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{finished.items.map((m) => <MatchCard key={m.id} match={m} />)}</div></Section>}
      <Section title="Replays" href={`/videos?sport=${slug}`}>
        {videos.items.length ? <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">{videos.items.map((v) => <VideoCard key={v.id} video={v} />)}</div> : <EmptyState title="No replays yet" />}
      </Section>
    </div>
  );
}
