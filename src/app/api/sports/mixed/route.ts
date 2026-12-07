import { mixedScores } from "@/lib/sports/mixed";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json({...await mixedScores(), updatedAt:new Date().toISOString()}, {headers:{"Cache-Control":"no-store, max-age=0"}});
}
