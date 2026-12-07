/** Public uploads from identified official rights holders. We only embed their
 * own YouTube players when embedding is allowed; we never copy/rehost footage.
 * This is a curated snapshot (updated 8 December 2026), not an auto-ingesting API.
 */
export type OfficialSport = "pubg-mobile"|"cricket"|"football"|"basketball"|"hockey"|"motorsport"|"tennis"|"badminton";
export type OfficialVideo = {
 id:string; title:string; sport:OfficialSport; kind:"Full replay"|"Highlights"|"Official channel";
 publisher:string; date:string; videoId?:string; publisherUrl:string; artwork:string;
 /** Optional direct MP4 or HLS URL for content ArenaLive is authorized to host/play. */
 directUrl?: string;
};

export const OFFICIAL_CATEGORIES:{id:"all"|OfficialSport;label:string}[]=[
 {id:"all",label:"All sports"},{id:"pubg-mobile",label:"PUBG Mobile"},{id:"cricket",label:"Cricket"},
 {id:"football",label:"Football"},{id:"basketball",label:"Basketball"},{id:"hockey",label:"Hockey"},
 {id:"motorsport",label:"Motorsport"},{id:"tennis",label:"Tennis"},{id:"badminton",label:"Badminton"},
];

const youTube=(id:string)=>`https://www.youtube.com/watch?v=${id}`;
const videoCatalog: OfficialVideo[] = [
 {id:"pmgc-red2",title:"PMGC 2026 · Group Red · Day 2 (Full Stream)",sport:"pubg-mobile",kind:"Full replay",publisher:"PUBG MOBILE Esports",date:"2026-12-03",videoId:"w1tTwxwIGP0",publisherUrl:youTube("w1tTwxwIGP0"),artwork:"/sports/pubg-mobile.webp"},
 {id:"nba-lakers-thunder",title:"Lakers at Thunder · Full Game Highlights",sport:"basketball",kind:"Highlights",publisher:"NBA",date:"2026-12-06",videoId:"wSxeehGIQNQ",publisherUrl:youTube("wSxeehGIQNQ"),artwork:"/sports/basketball.webp"},
 {id:"f1-abu-dhabi",title:"2026 Abu Dhabi Grand Prix · Race Highlights",sport:"motorsport",kind:"Highlights",publisher:"FORMULA 1",date:"2026-12-06",videoId:"gYVEQWkpIMA",publisherUrl:youTube("gYVEQWkpIMA"),artwork:"/sports/other.webp"},
 {id:"nhl-leafs-canes",title:"Maple Leafs vs Hurricanes · Game Highlights",sport:"hockey",kind:"Highlights",publisher:"Sportsnet",date:"2026-12-05",videoId:"HVmelqEAWrY",publisherUrl:youTube("HVmelqEAWrY"),artwork:"/sports/hockey.webp"},
 {id:"pmgc-green2",title:"PMGC 2026 · Group Green · Day 2 (Full Stream)",sport:"pubg-mobile",kind:"Full replay",publisher:"PUBG MOBILE Esports",date:"2026-11-30",videoId:"q4iQMC7cevM",publisherUrl:youTube("q4iQMC7cevM"),artwork:"/sports/pubg-mobile.webp"},
 {id:"pmgc-map-red",title:"PMGC 2026 · Group Red · Map Feed",sport:"pubg-mobile",kind:"Full replay",publisher:"PUBG MOBILE Esports",date:"2026-12-03",videoId:"Bi92xkJHZ_o",publisherUrl:youTube("Bi92xkJHZ_o"),artwork:"/sports/pubg-mobile.webp"},
 {id:"icc-ind-nz",title:"India vs New Zealand · T20 World Cup Final Highlights",sport:"cricket",kind:"Highlights",publisher:"ICC",date:"2026-03-08",videoId:"5ACv6Yp_rDo",publisherUrl:youTube("5ACv6Yp_rDo"),artwork:"/sports/cricket.webp"},
 {id:"icc-pak-usa",title:"Pakistan vs USA · T20 World Cup 2026 Highlights",sport:"cricket",kind:"Highlights",publisher:"ICC",date:"2026-02-10",videoId:"VpZ2iUlLsRw",publisherUrl:youTube("VpZ2iUlLsRw"),artwork:"/sports/cricket.webp"},
 {id:"uefa-md1",title:"Every Champions League Goal · Matchday 1",sport:"football",kind:"Highlights",publisher:"UEFA",date:"2026-09-11",videoId:"DLOUfAVwuXA",publisherUrl:youTube("DLOUfAVwuXA"),artwork:"/sports/football.webp"},
 {id:"nba-knicks-bucks",title:"Knicks at Bucks · Full Game Highlights",sport:"basketball",kind:"Highlights",publisher:"NBA",date:"2026-12-02",videoId:"EVOFXZFZudw",publisherUrl:youTube("EVOFXZFZudw"),artwork:"/sports/basketball.webp"},
 {id:"tennis-atp-finals",title:"Zverev vs Shelton · ATP Finals 2026 Highlights",sport:"tennis",kind:"Highlights",publisher:"Tennis TV",date:"2026-11-18",videoId:"7BQvfXHOb28",publisherUrl:youTube("7BQvfXHOb28"),artwork:"/sports/tennis.webp"},
 {id:"bwf-best",title:"Badminton World Championships 2026 · Five Top Matches",sport:"badminton",kind:"Highlights",publisher:"BWF TV",date:"2026-10-07",videoId:"ue6kRUf9boI",publisherUrl:youTube("ue6kRUf9boI"),artwork:"/sports/badminton.webp"},
];

export const OFFICIAL_VIDEOS: OfficialVideo[] = videoCatalog.sort((a,b)=>b.date.localeCompare(a.date));
