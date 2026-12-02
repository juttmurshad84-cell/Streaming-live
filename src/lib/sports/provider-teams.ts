import "server-only";
import { providerJson, getTeamPlayers } from "@/lib/sports/public-feed";
import { normalizeEvent, type ProviderEvent } from "@/lib/sports/thesportsdb";

export interface LimitedTeam {idTeam:string;strTeam:string;strBadge?:string;strCountry?:string;strLeague?:string;strDescriptionEN?:string;strStadium?:string;strWebsite?:string;strSport?:string}
const countries:Record<string,{sport:string;countries:string[]}>= {
 cricket:{sport:"Cricket",countries:["India","Pakistan","Australia"]},
 rugby:{sport:"Rugby",countries:["England","New Zealand","Australia"]},
 volleyball:{sport:"Volleyball",countries:["Italy","Brazil","United States"]},
 badminton:{sport:"Badminton",countries:["India","Indonesia","China"]},
 tennis:{sport:"Tennis",countries:["United States","United Kingdom","Spain"]},
};
export async function providerSportTeams(slug:string):Promise<LimitedTeam[]>{
 const s=countries[slug];if(!s)return [];
 const responses=await Promise.all(s.countries.map(c=>providerJson<{teams?:LimitedTeam[]|null}>("search_all_teams",{s:s.sport,c},3600)));
 const unique=new Map<string,LimitedTeam>();
 for(const r of responses)for(const team of r?.teams||[])if(team.idTeam&&team.strTeam)unique.set(team.idTeam,team);
 return [...unique.values()].slice(0,30);
}
export async function providerTeamProfile(id:string){
 if(!/^\d{1,14}$/.test(id))return null;
 const [details,players,next,last]=await Promise.all([
  providerJson<{teams?:LimitedTeam[]|null}>("lookupteam",{id},3600),
  getTeamPlayers(id),
  providerJson<{events?:ProviderEvent[]|null}>("eventsnext",{id},900),
  providerJson<{results?:ProviderEvent[]|null}>("eventslast",{id},900),
 ]);
 const team=details?.teams?.[0]||null;
 return {team,players,next:(next?.events||[]).map(e=>normalizeEvent(e)).filter(Boolean),last:(last?.results||[]).map(e=>normalizeEvent(e)).filter(Boolean)};
}
