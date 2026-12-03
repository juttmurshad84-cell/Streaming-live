import { Section } from "./blocks";
import { mixedScores } from "@/lib/sports/mixed";
import { LiveSportsHomeClient } from "@/components/LiveSportsHomeClient";

export async function LiveSportsHome() {
  const {events,feed} = await mixedScores();
  return <Section id="live-scores" title="Live scores & today’s results" href="/scores" hrefLabel="All scores">
    <LiveSportsHomeClient initial={events} initialFeed={feed} />
  </Section>;
}
