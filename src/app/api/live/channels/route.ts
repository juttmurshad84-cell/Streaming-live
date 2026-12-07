import { getOnlineWatchChannels } from "@/lib/live/watch-availability";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const channels = await getOnlineWatchChannels();
  return Response.json({ channels, checkedAt: new Date().toISOString() }, {
    headers: { "Cache-Control": "no-store, max-age=0", "X-Content-Type-Options": "nosniff" },
  });
}
