import type { Metadata } from "next";
import { LiveSportsHome } from "@/components/LiveSportsHome";
import { WatchOnlyChannels } from "@/components/WatchOnlyChannels";
import { getWatchChannels } from "@/lib/live/watch-channels";
import { PageHeader, Pagination } from "@/components/blocks";
import { StreamCard } from "@/components/cards";
import { FilterBar } from "@/components/FilterBar";
import { listSports } from "@/lib/data/sports";
import { listPublicStreams } from "@/lib/data/streams";
import { readParams, type SearchParams } from "@/lib/params";

export const metadata: Metadata = { title: "Watch Live Sports", description: "Watch authorized ArenaLive live match channels in the native player and browse scores and fixtures." };
export const dynamic = "force-dynamic";

export default async function LivePage({ searchParams }: { searchParams: SearchParams }) {
  const { get, page } = await readParams(searchParams);
  const filters = { sport: get("sport"), language: get("language"), q: get("q"), sort: get("sort") === "recent" ? ("recent" as const) : ("viewers" as const) };
  const [sports, res] = await Promise.all([listSports(), listPublicStreams({ status: "live", ...filters, page })]);
  const ownFeed = getWatchChannels();
  return (
    <div className="container-page py-8">
      <PageHeader eyebrow="Live" title="Watch live sports" description="Watch connected ArenaLive match feeds, or browse live scores and upcoming fixtures. Streams play here only when an authorized source is available." />
      <WatchOnlyChannels channels={ownFeed} sport={filters.sport || undefined} />
      {res.items.length > 0 && <h2 className="mt-9 mb-4 text-xl font-bold">Other public live channels</h2>}
      {res.items.length > 0 && <FilterBar action="/live" sports={sports} values={{ q: filters.q, sport: filters.sport, language: filters.language, sort: filters.sort }} sorts={[{ value: "viewers", label: "Most watched" }, { value: "recent", label: "Recently started" }]} />}
      {res.items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{res.items.map((s) => <StreamCard key={s.id} stream={s} />)}</div>
      ) : null}
      {res.total > 0 && <Pagination page={res.page} total={res.total} pageSize={res.pageSize} basePath="/live" params={{ ...filters, sort: get("sort") }} />}
      <LiveSportsHome />
    </div>
  );
}
