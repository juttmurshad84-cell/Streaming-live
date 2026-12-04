import { NextRequest, NextResponse } from "next/server";
import { scoreboard, validLeague } from "@/lib/sports/espn";
export const dynamic="force-dynamic";
export async function GET(request:NextRequest){
 const league=request.nextUrl.searchParams.get("league")||"nba";
 if(!validLeague(league))return NextResponse.json({error:"Unsupported league"},{status:400});
 const date=request.nextUrl.searchParams.get("date")||"";
 if(date&&!/^\d{8}$/.test(date))return NextResponse.json({error:"Invalid date"},{status:400});
 const events=await scoreboard(league,date||undefined);
 return NextResponse.json({league,date,events,updatedAt:new Date().toISOString(),notice:"Third-party website feed. Availability, usage rights and update delays are not guaranteed."},{headers:{"Cache-Control":"public,max-age=20,stale-while-revalidate=40"}});
}
