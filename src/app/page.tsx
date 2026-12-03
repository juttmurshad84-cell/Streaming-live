import { LiveSportsHome } from "@/components/LiveSportsHome";
import Link from "next/link";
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
    listMatches({ status: "upcoming", from: new Date().toISOString(), pageSize: 6 }),
    listPublicVideos({ sort: "newest", pageSize: 6 }),
  ]);

  const reminders = await reminderSet(user?.id ?? null, upcoming.items.map((m) => m.id));
  const nextMatch = upcoming.items[0] ?? null;

  return (
    <div className="container-page">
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

      {/* Latest videos */}
      <Section id="latest-videos" title="Latest videos" href="/videos">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{videos.items.map((v) => <VideoCard key={v.id} video={v} />)}</div>
      </Section>

      {/* Quick upcoming link if there's a next match */}
      {nextMatch && (
        <section className="pt-8 sm:pt-10 arena-fade-in">
          <div className="stream-card flex items-center justify-between p-6 sm:p-8 h-64 sm:h-80">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">Next up</p>
              <h1 className="arena-display mt-1 text-2xl font-bold leading-tight tracking-tight sm:text-4xl">{nextMatch.title}</h1>
              <p className="mt-3 text-xs text-muted">{formatDateTime(nextMatch.starts_at)} UTC</p>
            </div>
            <div>
              <Link href={`/matches/${nextMatch.id}`} className="btn-primary px-6 py-3"><CalendarIcon width={18} height={18} />View match</Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
