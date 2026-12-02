import "server-only";
import { hasServiceRole, hasCloudflare } from "@/lib/env";
import { recordingAllowedFor } from "@/lib/recording";
import { listSports } from "./sports";
import { listMatches } from "./matches";
import { errMessage, logger } from "@/lib/log";

/** Everything the stream form needs, for new and edit pages. */
export async function streamFormData(ownerId: string) {
  const [sportsResult, matchesResult, recResult] = await Promise.allSettled([
    listSports(),
    listMatches({ status: "upcoming", from: new Date(Date.now() - 6 * 3600_000).toISOString(), pageSize: 100 }),
    hasServiceRole() ? recordingAllowedFor(ownerId) : Promise.resolve({ allowed: false, reason: "Recording requires the database service role to be configured." }),
  ]);
  const errors: string[] = [];
  if (sportsResult.status === "rejected") { errors.push("sports categories"); logger.error("stream form load failed", { section: "sports", error: errMessage(sportsResult.reason) }); }
  if (matchesResult.status === "rejected") { errors.push("upcoming matches"); logger.error("stream form load failed", { section: "matches", error: errMessage(matchesResult.reason) }); }
  if (recResult.status === "rejected") { errors.push("recording settings"); logger.error("stream form load failed", { section: "recording", error: errMessage(recResult.reason) }); }
  const sports = sportsResult.status === "fulfilled" ? sportsResult.value : [];
  const matches = matchesResult.status === "fulfilled" ? matchesResult.value : { items: [] };
  const rec = recResult.status === "fulfilled" ? recResult.value : { allowed: false, reason: "Recording settings are temporarily unavailable." };
  return {
    sports,
    errors,
    matches: matches.items.map((m) => ({ id: m.id, title: m.title, sport_slug: m.sport?.slug ?? null, starts_at: m.starts_at })),
    platformReady: hasCloudflare() && hasServiceRole(),
    recordingAllowed: rec.allowed && hasCloudflare(),
    recordingNote: rec.reason,
  };
}
