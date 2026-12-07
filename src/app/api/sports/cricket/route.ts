import { sportmonksCricketMatches } from "@/lib/sports/sportmonks-cricket";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const data = await sportmonksCricketMatches();
  // Credential remains strictly server-side; response contains public match data only.
  return Response.json(data, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
