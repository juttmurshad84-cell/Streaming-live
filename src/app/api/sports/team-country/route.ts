import {providerJson} from "@/lib/sports/public-feed";

export async function GET(request:Request) {
  const id=new URL(request.url).searchParams.get("id");
  if(!id || !/^\d{1,14}$/.test(id)) return Response.json({country:null},{status:400});
  const data=await providerJson<{teams?:{idTeam:string;strCountry?:string}[]}>("lookupteam",{id},86400);
  const country=data?.teams?.find(team=>team.idTeam===id)?.strCountry || null;
  return Response.json({country},{headers:{"Cache-Control":country?"public, max-age=86400":"public, max-age=60"}});
}
