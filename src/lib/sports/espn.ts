import "server-only";
import { resultLine } from "./match-order";

/**
 * ESPN site API is an UNDOCUMENTED public website endpoint, not a licensed
 * commercial sports-data feed. Data availability, rights, rate limits and
 * response shapes can change without notice. Never present as official/live
 * if the source does not provide an explicit in-progress status.
 */
export const LEAGUES = {
  "nba": { label:"NBA", sport:"basketball", apiLeague:"nba", category:"basketball" },
  "wnba": { label:"WNBA", sport:"basketball", apiLeague:"wnba", category:"basketball" },
  "ncaab": { label:"NCAA Basketball", sport:"basketball", apiLeague:"mens-college-basketball", category:"basketball" },
  "nfl": { label:"NFL", sport:"football", apiLeague:"nfl", category:"other" },
  "nhl": { label:"NHL", sport:"hockey", apiLeague:"nhl", category:"hockey" },
  "mlb": { label:"MLB", sport:"baseball", apiLeague:"mlb", category:"baseball" },
  "premier-league": { label:"Premier League", sport:"soccer", apiLeague:"eng.1", category:"football" },
  "la-liga": { label:"La Liga", sport:"soccer", apiLeague:"esp.1", category:"football" },
  "serie-a": { label:"Serie A", sport:"soccer", apiLeague:"ita.1", category:"football" },
  "bundesliga": { label:"Bundesliga", sport:"soccer", apiLeague:"ger.1", category:"football" },
  "ligue-1": { label:"Ligue 1", sport:"soccer", apiLeague:"fra.1", category:"football" },
  "champions-league": { label:"Champions League", sport:"soccer", apiLeague:"uefa.champions", category:"football" },
  "mls": { label:"MLS", sport:"soccer", apiLeague:"usa.1", category:"football" },
} as const;
export type LeagueKey = keyof typeof LEAGUES;
export const validLeague = (s:string):s is LeagueKey => Object.prototype.hasOwnProperty.call(LEAGUES,s);
export const LEAGUE_KEYS = Object.keys(LEAGUES) as LeagueKey[];
export function forSport(sport:string): LeagueKey[] {return LEAGUE_KEYS.filter(key=>LEAGUES[key].category===sport);}

type J = Record<string,unknown>;
const obj=(v:unknown):J => (v && typeof v==="object" && !Array.isArray(v)) ? v as J : {};
const arr=(v:unknown):unknown[]=>Array.isArray(v)?v:[];
const txt=(v:unknown):string=>v===null || v===undefined ? "" : String(v);
const logo=(v:unknown):string|null=>{const u=txt(v); return /^https:\/\/[^\s]+$/.test(u)?u:null;};
const num=(v:unknown):number|null=>v===null||v===undefined||v===""||!Number.isFinite(Number(v))?null:Number(v);
export { obj as asObject, arr as asArray, txt as asText };

async function getJSON<T>(url:string, seconds:number):Promise<T|null>{
  try {
    const response=await fetch(url,{next:{revalidate:seconds}, signal:AbortSignal.timeout(9000), headers:{"Accept":"application/json"}});
    if(!response.ok)return null;
    return await response.json() as T;
  }catch{return null;}
}
function base(k:LeagueKey){const l=LEAGUES[k];return `https://site.api.espn.com/apis/site/v2/sports/${l.sport}/${l.apiLeague}`;}
function standingsBase(k:LeagueKey){const l=LEAGUES[k];return `https://site.api.espn.com/apis/v2/sports/${l.sport}/${l.apiLeague}`;}
function validID(id:string){return /^\d{1,14}$/.test(id);}

export interface EspnTeam { id:string; name:string; short:string; abbreviation:string; logo:string|null; record:string|null; country?:string|null; }
export interface EspnMatch { id:string; league:LeagueKey; leagueName:string; name:string; date:string; state:"live"|"scheduled"|"final"|"postponed"; sport?:string; result?:string; statusText:string; period:string; clock:string; home:EspnTeam; away:EspnTeam; homeScore:string|null; awayScore:string|null; venue:string|null; }

const t=(raw:unknown):EspnTeam=>{
 const c=obj(raw),team=obj(c.team);
 const records=arr(c.records).map(obj);
 return {id:txt(team.id||c.id),name:txt(team.displayName||team.name||"TBD"), short:txt(team.shortDisplayName||team.name||"TBD"), abbreviation:txt(team.abbreviation),logo:logo(team.logo||obj(arr(team.logos)[0]).href),country:txt(obj(team.country).name||team.country)||null,record:txt(obj(records[0]).summary)||null};
};
export async function scoreboard(league:LeagueKey, date?:string):Promise<EspnMatch[]>{
 const query=date && /^\d{8}$/.test(date)?`?dates=${date}&limit=100`:"?limit=100";
 const data=await getJSON<J>(`${base(league)}/scoreboard${query}`, 15);
 return arr(obj(data).events).flatMap(raw=>{
  const e=obj(raw),c=obj(arr(e.competitions)[0]),teams=arr(c.competitors).map(obj);
  const home=teams.find(x=>txt(x.homeAway)==="home"),away=teams.find(x=>txt(x.homeAway)==="away");
  if(!home||!away||!validID(txt(e.id)))return [];
  const st=obj(e.status),type=obj(st.type),rawState=txt(type.state).toLowerCase(),name=txt(type.name).toLowerCase();
  const state:EspnMatch["state"]=name.includes("postpon")||name.includes("cancel")?"postponed":rawState==="in"?"live":rawState==="post"?"final":"scheduled";
  const d=txt(e.date||c.date);if(!d||Number.isNaN(Date.parse(d)))return [];
  const h=t(home),a=t(away);
  const sport = league === "nfl" ? "american-football" : LEAGUES[league].category;
  const winner = home.winner === true ? h.short : away.winner === true ? a.short : "";
  const penalties = /penalt|shootout/i.test(txt(type.detail) + " " + txt(type.shortDetail));
  const result = state !== "final" ? "" : penalties && winner ? winner + " won on " + (sport === "football" ? "penalties" : "a shootout") : resultLine(sport,h.short,a.short,home.score,away.score);
  return [{id:txt(e.id),sport,result,league,leagueName:LEAGUES[league].label,name:txt(e.name)||`${h.name} vs ${a.name}`,date:d,state,statusText:txt(type.shortDetail||type.detail||type.description||type.name||"Scheduled"),period:txt(st.period),clock:txt(st.displayClock),home:h,away:a,homeScore:state!=="scheduled"?txt(home.score)||null:null,awayScore:state!=="scheduled"?txt(away.score)||null:null,venue:txt(obj(c.venue).fullName)||null}];
 });
}

export const todayKey=(offset=0):string=>{const d=new Date();d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10).replace(/-/g,"");};
export async function scoreboardWindow(league:LeagueKey):Promise<EspnMatch[]>{
 const dates=[todayKey(-1),todayKey(),todayKey(1),todayKey(2)];
 const results=await Promise.all(dates.map(d=>scoreboard(league,d)));
 const seen=new Map<string,EspnMatch>();for(const m of results.flat())seen.set(m.id,m);
 return [...seen.values()].sort((a,b)=>a.date.localeCompare(b.date));
}
export async function teamDirectory(league:LeagueKey):Promise<EspnTeam[]>{
 const j=await getJSON<J>(`${base(league)}/teams?limit=250`,3600);
 const group=arr(obj(arr(obj(j).sports)[0]).leagues)[0];
 return arr(obj(group).teams).map(raw=>t({team:obj(raw).team})).filter(team=>team.id&&team.name!=="TBD").sort((a,b)=>a.name.localeCompare(b.name));
}

export interface EspnStandRow {team:EspnTeam; rank:string; played:string; wins:string; losses:string; draws:string; points:string; differential:string; note:string}
export async function leagueStandings(league:LeagueKey):Promise<EspnStandRow[]>{
 const data=await getJSON<J>(`${standingsBase(league)}/standings`,900);
 const groups=arr(obj(data).children);
 const roots=[obj(data),...groups.map(obj),...groups.flatMap(g=>arr(obj(g).children).map(obj))];
 const out:EspnStandRow[]=[];
 for(const g of roots)for(const raw of arr(obj(g.standings).entries)){
  const r=obj(raw), team=obj(r.team); const stats=arr(r.stats).map(obj);
  const stat=(...keys:string[])=>{
   const found=stats.find(s=>keys.some(k=>k===txt(s.name)||k===txt(s.abbreviation)||k===txt(s.type)))||{};
   return txt(found.displayValue??found.value);
  };
  const id=txt(team.id),record=stat("overall","record","Record");
  if(!id||out.some(row=>row.team.id===id))continue;
  out.push({team:{id,name:txt(team.displayName||team.name),short:txt(team.shortDisplayName||team.name),abbreviation:txt(team.abbreviation),logo:logo(team.logo),country:txt(obj(team.country).name||team.country)||null,record:record||null},rank:stat("rank","playoffSeed","Rank","seed"),played:stat("gamesPlayed","GP","played"),wins:stat("wins","W"),losses:stat("losses","L"),draws:stat("ties","draws","D"),points:stat("points","PTS","Pts","pointsFor"),differential:stat("pointDifferential","differential","goalDifference","GD"),note:txt(r.note)});
 }
 return out;
}
export async function teamRoster(league:LeagueKey,teamId:string){
 if(!validID(teamId))return null;
 return getJSON<J>(`${base(league)}/teams/${teamId}/roster`,3600);
}
export async function matchSummary(league:LeagueKey,id:string){
 if(!validID(id))return null;
 return getJSON<J>(`${base(league)}/summary?event=${id}`,15);
}
export async function athleteProfile(league:LeagueKey,id:string){
 if(!validID(id))return null;
 const l=LEAGUES[league];
 return getJSON<J>(`https://site.web.api.espn.com/apis/common/v3/sports/${l.sport}/${l.apiLeague}/athletes/${id}/overview`,3600);
}
export function parseRoster(json:J|null):{id:string,name:string,position:string,number:string,headshot:string|null,stats:string[]}[]{
 if(!json)return [];
 const rows=arr(json.athletes).flatMap(a=>Array.isArray(obj(a).items)?arr(obj(a).items):[a]);
 return rows.map(item=>{
  const p=obj(item),athlete=obj(p.athlete);
  const main=athlete.id?athlete:p;
  return {id:txt(main.id),name:txt(main.displayName||main.fullName||main.name),position:txt(obj(main.position).displayName||obj(main.position).abbreviation),number:txt(main.jersey),headshot:logo(obj(main.headshot).href||main.headshot),stats:arr(main.statistics).map(x=>txt(obj(x).displayValue)).filter(Boolean)};
 }).filter(p=>validID(p.id)&&p.name);
}
