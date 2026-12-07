import { InternationalSportsCalendar } from "@/components/InternationalSportsCalendar";
import { PublicFeedSection } from "@/components/ProviderMatches";
import { UpcomingLeagueCards } from "@/components/UpcomingLeagueCards";
import { LEAGUES, validLeague } from "@/lib/sports/espn";
import type { Metadata } from "next";
import { hoursAgoIso } from "@/lib/time";
import { PageHeader, Pagination } from "@/components/blocks";
import { MatchCard } from "@/components/cards";
import { FilterBar } from "@/components/FilterBar";
import { getCurrentUser } from "@/lib/auth";
import { listMatches, reminderSet } from "@/lib/data/matches";
import { listSports } from "@/lib/data/sports";
import { readParams, type SearchParams } from "@/lib/params";

export const metadata: Metadata = { title: "Upcoming matches", description: "Fixtures from the sports-data feed and events scheduled by streamers. Times are UTC. A fixture appearing here does not mean it will be streamed on ArenaLive." };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const { get, page } = await readParams(searchParams);
  const filters = { sport: get("sport"), language: get("language"), q: get("q"), competition: get("competition") };
  const [user, sports, res] = await Promise.all([getCurrentUser(), listSports(), listMatches({ status: "upcoming", from: hoursAgoIso(3), ...filters, page })]);
  const reminders = await reminderSet(user?.id ?? null, res.items.map((m) => m.id));
  const league = validLeague(get("league") || "") ? get("league") as keyof typeof LEAGUES : undefined;
  return (
    <div className="container-page py-8">
      <PageHeader eyebrow="Fixtures" title="Upcoming matches" description="Fixtures from the sports-data feed and events scheduled by streamers. Times are UTC. A fixture appearing here does not mean it will be streamed on ArenaLive." />
      <FilterBar action="/upcoming" sports={sports} values={filters} showLanguage={false} />
      <section className="mt-6 space-y-4"><h2 className="text-xl font-bold">International cricket &amp; esports events</h2><InternationalSportsCalendar sport={filters.sport || undefined} /></section>
      {res.items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{res.items.map((m) => <MatchCard key={m.id} match={m} reminder={{ enabled: Boolean(user), set: reminders.has(m.id) }} />)}</div>
      ) : (
        <p className="card p-4 text-sm text-muted">No imported fixtures match these filters. Verified public-feed fixtures are shown below when available.</p>
      )}
      <PublicFeedSection sport={filters.sport || undefined} title="Upcoming across sports" mode="upcoming" limit={36} />
      <UpcomingLeagueCards league={league} sport={filters.sport || undefined} />
      <Pagination page={res.page} total={res.total} pageSize={res.pageSize} basePath="/upcoming" params={filters} />
    </div>
  );
}
