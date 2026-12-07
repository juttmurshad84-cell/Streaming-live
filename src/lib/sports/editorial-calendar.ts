/**
 * Editorial fixtures verified against organizer fixture/event pages on 8 Dec 2026.
 * This is a dated, finite calendar (not an automatically maintained rights feed).
 * A start time is included ONLY when verified. The listed event dates are not
 * a promise that any match will be available to watch on ArenaLive.
 */
export type FeaturedSport = "cricket" | "pubg-mobile" | "football" | "basketball" | "motorsport" | "badminton" | "esports";
export interface FeaturedEvent {
  id: string;
  sport: FeaturedSport;
  competition: string;
  title: string;
  detail: string;
  dateStart: string;
  dateEnd?: string;
  timeUTC?: string;
  image: string;
  sourceUrl: string;
  sourceName: string;
  localHref?: string;
}

const EVENTS: FeaturedEvent[] = [
  {
    id:"india-sa-w-test", sport:"cricket",competition:"International · Women's Test",
    title:"South Africa Women vs India Women",detail:"One-off Test · Gqeberha",
    dateStart:"2026-12-09",dateEnd:"2026-12-12",timeUTC:"08:00",
    image:"/sports/cricket.webp",
    sourceUrl:"https://www.bcci.tv/matches/9d88cd92-4d2b-4901-bad2-884652a5f226/south-africa-women-vs-india-women/match-details",sourceName:"BCCI",
  },
  {
    id:"pak-wi-w-t20", sport:"cricket",competition:"International · Women's T20I",
    title:"West Indies Women vs Pakistan Women",detail:"T20I series · Roseau, Dominica",
    dateStart:"2026-12-10",timeUTC:"22:30",
    image:"/sports/cricket.webp",sourceUrl:"https://www.icc-cricket.com/fixtures-results",sourceName:"ICC",
  },
  {
    id:"india-sri-lanka-odi", sport:"cricket",competition:"International · Men's ODI",
    title:"India vs Sri Lanka",detail:"ODI series · December fixture",
    dateStart:"2026-12-13",image:"/sports/cricket.webp",sourceUrl:"https://www.bcci.tv/matches",sourceName:"BCCI",
  },
  {
    id:"india-sa-w-odi", sport:"cricket",competition:"International · Women's ODI",
    title:"South Africa Women vs India Women",detail:"ODI series · 1st ODI",
    dateStart:"2026-12-16",image:"/sports/cricket.webp",sourceUrl:"https://www.icc-cricket.com/tournaments/icc-womens-championship/matches",sourceName:"ICC",
  },
  {
    id:"south-africa-england-test", sport:"cricket",competition:"International · Men's Test",
    title:"South Africa vs England",detail:"First Test · Johannesburg",
    dateStart:"2026-12-17",dateEnd:"2026-12-21",timeUTC:"08:00",
    image:"/sports/cricket.webp",sourceUrl:"https://www.ecb.co.uk/england/men/fixtures",sourceName:"ECB",
  },
  {
    id:"pmgc-2026-final", sport:"pubg-mobile",competition:"PUBG Mobile · World Championship",
    title:"PMGC 2026 · Grand Finals",detail:"Istanbul · 16 teams compete for the world title",
    dateStart:"2026-12-11",dateEnd:"2026-12-13",image:"/sports/pubg-mobile.webp",
    sourceUrl:"https://press.levelinfinite.com/en-US/2026-PUBG-MOBILE-GLOBAL-CHAMPIONSHIP-FORMAT-AND-DETAILS-REVEALED---WHO",sourceName:"PUBG MOBILE",localHref:"/pubg-mobile/watch",
  },
  {
    id:"bwf-2026-tour-finals",sport:"badminton",competition:"Badminton · World Tour Finals",
    title:"BWF World Tour Finals 2026",detail:"Hangzhou · Elite year-end badminton tournament",
    dateStart:"2026-12-09",dateEnd:"2026-12-13",image:"/sports/badminton.webp",
    sourceUrl:"https://www.youtube.com/watch?v=-fRyGGXDFkk",sourceName:"BWF TV",
  },
  {
    id:"pgc-2026-final",sport:"esports",competition:"PUBG PC · World Championship",
    title:"PGC 2026 · Grand Finals",detail:"Istanbul · PUBG: BATTLEGROUNDS (PC)",
    dateStart:"2026-12-11",dateEnd:"2026-12-13",timeUTC:"11:00",image:"/sports/esports.webp",
    sourceUrl:"https://pubgesports.com/en/news/11316",sourceName:"PUBG Esports",
  },
];

export const EVENT_SPORTS: {value: string; label:string}[] = [
  {value:"all",label:"All sports"},
  {value:"cricket",label:"Cricket"},
  {value:"pubg-mobile",label:"PUBG Mobile"},
  {value:"football",label:"Football"},
  {value:"basketball",label:"Basketball"},
  {value:"badminton",label:"Badminton"},
  {value:"esports",label:"Esports"},
];

// Exclude expired entries. Multi-day events stay visible through the last day;
// never equate an ongoing tournament with a verified live broadcast.
export function editorialEvents(now = Date.now(), sport?:string):FeaturedEvent[] {
  const today = new Date(now).toISOString().slice(0,10);
  return EVENTS.filter(e => (e.dateEnd??e.dateStart) >= today && (!sport || sport==="all" || sport===e.sport))
    .sort((a,b)=>a.dateStart.localeCompare(b.dateStart) || a.title.localeCompare(b.title));
}
export function eventDateText(e:FeaturedEvent):string {
  const date=(s:string)=>new Date(`${s}T12:00:00Z`).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
  return `${date(e.dateStart)}${e.dateEnd && e.dateEnd!==e.dateStart ? ` – ${date(e.dateEnd)}` : ""}${e.timeUTC ? ` · ${e.timeUTC} UTC${e.dateEnd ? " (opening day)" : ""}` : " · Time TBC"}`;
}
