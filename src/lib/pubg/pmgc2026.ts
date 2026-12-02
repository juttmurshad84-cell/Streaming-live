/** PMGC 2026 editorial snapshot, assembled from published event rosters and
 * The Gauntlet results as of 02 December 2026. NOT A LIVE DATA FEED.
 * https://esportstats.in/tournaments/PMGC2026
 * https://www.esportsverse.live/tournaments/pubg-mobile/pubg-mobile-global-championship-2026
 * https://phoneocean.in/esports/pubg-mobile-global-championship/standings
 */
export const PMGC_SOURCE="https://esportstats.in/tournaments/PMGC2026";
export const PMGC_ROSTER_DATE="2026-12-02";
export type PubgTeam={name:string; region:string;country:string|null;stage:"The Gauntlet"|"Group Stage"|"Host Invite"; players:string[];qualification:string};
const raw: [string,string,PubgTeam["stage"],string,string][]=[
 ["ULF Esports","TR Points","Host Invite","EREN7, KECTH222, SCARFACE, SOULLESS, CALSE","Grand Finals · host invite"],
 ["Team SouL","BMSD 2026","The Gauntlet","NAKUL, LEGIT, GOBLIN, JOKER, THUNDER","Grand Finals · Gauntlet top 6"],
 ["Nongshim RedForce","BMIC 2026","The Gauntlet","XZY, TIZ1, HYUNBIN, SOEZ, JANCHI","Group Stage after Gauntlet"],
 ["AK Gold Esports","SEA Points","The Gauntlet","Satar, Vinz, Zao, Ametz, Grumpy","Grand Finals · Gauntlet top 6"],
 ["Sharper Esports","SEA Points","The Gauntlet","SAKURA, Nc2, Newwyyy, CH4CO, Vintorez","Grand Finals · Gauntlet top 6"],
 ["4Thrives Esports","SA Points","The Gauntlet","IQ, FALAK, T24, HUZAIFA, NOCKI","Grand Finals · Gauntlet top 6"],
 ["The MongolZ","EECA Points","The Gauntlet","DeSSeRT, Raindrop, NIRZED, JIROv2, Noah","Group Stage after Gauntlet"],
 ["Aurora Gaming","EECA Points","The Gauntlet","DOK, ZYOLL, TOP, REFUS, EAST","Group Stage after Gauntlet"],
 ["4K Esports","MENA Points","The Gauntlet","MARCO, DIAR, S7, ALAA, AZHY","Group Stage after Gauntlet"],
 ["iKURD Esports","MENA Points","The Gauntlet","HiwaKalar, LAWA, NARUTO, MAN, ASAD","Group Stage after Gauntlet"],
 ["S2G Esports","TR Points","The Gauntlet","LOST, KAMIKAZE, HAMSIG, SOLKAY3, RIPSEVINNN","Grand Finals · Gauntlet top 6"],
 ["Gaming Stars","TR Points","The Gauntlet","ROLEX, YUSEPH, MANI4C, SWASH, LATION","Group Stage after Gauntlet"],
 ["Hustler Crew","WEU Points","The Gauntlet","LOCO, VINNIE, KAL3Y, AAZZMMM, JMSON","Group Stage after Gauntlet"],
 ["Wolves Esports","AM Points","The Gauntlet","SLONIK, NCSSRY, BATON, LMNTRIXXX, JUANCHO","Group Stage after Gauntlet"],
 ["RoW Esports","AM Points","The Gauntlet","Mythic, Lenen, Bruno, Magrelin, Escanor","Group Stage after Gauntlet"],
 ["XForce Rejects","AF Points","The Gauntlet","SHIVA, DEVIL, BABY, REVERB, KUZA","Group Stage after Gauntlet"],
 ["AG.AL International","PEL Points","The Gauntlet","AGUANG, FLOWERH, LYU, XZZ, MAPLE","Grand Finals · Gauntlet top 6"],
 ["Dplus KIA","BMIC 2026","Group Stage","FAVIAN, NOLBU, PORICO, CHPZ, CYXAE","Group Red · in progress"],
 ["BIGETRON BY VITALITY","SEA Points","Group Stage","FEDERALES8, REYZAK, REIZY, AXEL, V3XXY","Group Red · in progress"],
 ["eArena","SEA Points","Group Stage","JOWKER, MORMAN, SCHWEPXZ, TERNYK, RVENCLAW","Grand Finals · Group Green top 3"],
 ["Team Flash","SEA Points","Group Stage","ZHIUS, WIN, BOWZ, TOPZ, HADE","Grand Finals · Group Green top 3"],
 ["Horaa Esports","SA Points","Group Stage","NOFEAR911, SKY, SLEEPYY, JIGGL3, HAITDAMI","Group Green · group stage complete"],
 ["Trained to Kill","SA Points","Group Stage","Subba, Klaw, Fearless, Igneous, WRAITH33","Group Red · in progress"],
 ["Old Not","EECA Points","Group Stage","MOLODOY, MUZAFCIK, RUZEN, RAMZES, ASLAMBOI","Grand Finals · Group Green top 3"],
 ["GOAT Team","EECA Points","Group Stage","FOOPSMAN, FORCE77, MOXXXYY7, AYATO77, KILLERJOE","Group Red · in progress"],
 ["AlUla Club Esports","MENA Points","Group Stage","QUICK, Y4SR, KLAWSINHO, R3B, KHATTAB","Group Green · group stage complete"],
 ["Geekay Esports","MENA Points","Group Stage","EZ4BADBOY, SAFG, RAGNAROK, KEVIN, SALEH","Group Red · in progress"],
 ["Nigma Galaxy","MENA Points","Group Stage","4YDO, LORD, SATAN33, RAOUF, KOOPS","Group Green · group stage complete"],
 ["R8 Esports","MENA Points","Group Stage","Amoori, Marth, PrEStlGe, SKTON, RAGNAR","Group Red · in progress"],
 ["Selibon Esports","TR Points","Group Stage","Symphony, KissYou, Mercyless, Freedom, Mert","Group Red · in progress"],
 ["BUF Esports","TR Points","Group Stage","Zebtimus, Falconist, Rookie, S1MPLE, ABSENT","Group Red · in progress"],
 ["BRX MSM Esports","PMYY 2026","Group Stage","Acron, Raven, Quantum, Jades, Sefkan","Group Green · group stage complete"],
 ["Boars Gaming","WEU Points","Group Stage","Snowix, robbzOP, Terminuz, WAGNERZADA, Bamb1ni","Group Green · group stage complete"],
 ["FURIA","AM Points","Group Stage","CHIEFF, HIGORZD, AYALA, SILENCE, NIGHTT","Group Green · group stage complete"],
 ["Alpha7 Esports","AM Points","Group Stage","CARRILHO, OBSCURE, GUIZAO, REVO77K, NOUTHZ","Group Red · in progress"],
 ["Weibo Gaming","PEL Points","Group Stage","Suk, 33z, SuKi, BAY, XinN","Group Green · group stage complete"],
 ["LGD Gaming","PEL Points","Group Stage","MvM, RuruTia, Afu, LingS, HAT","Group Red · in progress"],
 ["Kiwoom DRX","PMPS S2 2026","Group Stage","BINI, HOXY, TRE, QXZZZ, BIGFAFA","Group Green · group stage complete"],
 ["VARREL","PMJL P2 2026","Group Stage","DOKC, MISSILE, P1R, CHIPOMARU, TAISHIN","Group Red · in progress"]
];
export const slug=(s:string)=>s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
/** Club affiliation, not the citizenship of each player. Source snapshots:
 * esportfilter.com/story/pmgc-2026-qualified-teams-list;
 * liquipedia.net/pubgmobile/XForce_Rejects (ZA). */
const TEAM_COUNTRIES: Record<string,string> = {
 "ULF Esports":"TR", "Team SouL":"IN", "Nongshim RedForce":"KR",
 "AK Gold Esports":"ID", "Sharper Esports":"TH", "4Thrives Esports":"PK",
 "The MongolZ":"MN", "Aurora Gaming":"MN", "4K Esports":"IQ", "iKURD Esports":"IQ",
 "S2G Esports":"TR", "Gaming Stars":"TR", "Hustler Crew":"GB", "Wolves Esports":"US",
 "RoW Esports":"BR", "XForce Rejects":"ZA", "AG.AL International":"CN",
 "Dplus KIA":"KR", "BIGETRON BY VITALITY":"ID", "eArena":"TH", "Team Flash":"VN",
 "Horaa Esports":"NP", "Trained to Kill":"NP", "Old Not":"UZ", "GOAT Team":"UZ",
 "AlUla Club Esports":"SA", "Geekay Esports":"SA", "Nigma Galaxy":"AE", "R8 Esports":"SA",
 "Selibon Esports":"TR", "BUF Esports":"TR", "BRX MSM Esports":"TR", "Boars Gaming":"FR",
 "FURIA":"BR", "Alpha7 Esports":"BR", "Weibo Gaming":"CN", "LGD Gaming":"CN",
 "Kiwoom DRX":"KR", "VARREL":"JP",
};
export const PMGC_TEAMS:PubgTeam[]=raw.map(([name,region,stage,players,qualification])=>({name,region,country:TEAM_COUNTRIES[name]??null,stage,players:players.split(", "),qualification}));
export const findTeam=(id:string)=>PMGC_TEAMS.find(t=>slug(t.name)===id);
export type GauntletRow={name:string; total:number; finishes:number; placement:number; wins:number; matches:number};
export const GAUNTLET:GauntletRow[]=[
 ["AK Gold Esports",108,63,45,1,12],["AG.AL International",105,73,32,1,12],["4Thrives Esports",102,61,41,2,12],
 ["S2G Esports",94,55,39,1,12],["Sharper Esports",93,49,44,3,12],["Team SouL",91,71,20,1,12],
 ["Nongshim RedForce",82,54,28,1,12],["The MongolZ",78,60,18,0,12],["Gaming Stars",71,51,20,0,12],
 ["4K Esports",58,33,25,0,12],["Hustler Crew",54,36,18,1,12],["Aurora Gaming",54,40,14,1,12],
 ["iKURD Esports",54,47,7,0,12],["XForce Rejects",50,36,14,0,12],["Wolves Esports",49,38,11,0,12],["RoW Esports",43,35,8,0,12]
].map(([name,total,finishes,placement,wins,matches])=>({name:name as string,total:total as number,finishes:finishes as number,placement:placement as number,wins:wins as number,matches:matches as number}));
/** All numeric stats below are completed Gauntlet (26–27 Nov) only. No invented stats for remaining players. */
export type PubgPlayerStat={name:string;finishes:number;matches:number;damage:number;knocks:number;assists:number};
export const GAUNTLET_PLAYER_STATS:PubgPlayerStat[]=[
 ["FlowerH",32,12,5893,28,10],["Satar",24,12,3751,12,5],["JOKER",23,12,4699,21,8],
 ["HUZAIFA",23,12,3941,19,11],["LEGIT",22,12,4751,22,12],["SWASH",22,12,4161,25,6],
 ["Zao",22,12,4107,25,12],["NARUTO",21,12,5352,21,7],["Maple",21,12,3898,20,10],
 ["KAMIKAZE",20,12,4714,27,11],["SOEZ",20,12,3126,14,5],["NIRZED",19,12,4792,18,11],
 ["NAKUL",18,12,2468,14,4],["LOCO",17,12,2702,13,7],["DeSSeRT",16,12,4525,19,7],
 ["HAMSIG",16,12,3986,18,14],["XZY",16,12,3901,17,8],["Nc2",16,12,3200,15,3],
 ["ALAA",14,12,4838,22,9],["ROLEX",14,12,3867,12,16],["IQ",14,12,3712,11,7]
].map(([name,finishes,matches,damage,knocks,assists])=>({name:name as string,finishes:finishes as number,matches:matches as number,damage:damage as number,knocks:knocks as number,assists:assists as number}));
export const playerStats=(player:string,team:PubgTeam)=>team.stage==="The Gauntlet"?GAUNTLET_PLAYER_STATS.find(p=>p.name.toLowerCase()===player.toLowerCase()):undefined;
export const PMGC_SCHEDULE=[
 {stage:"The Gauntlet",date:"2026-11-26",until:"2026-11-27",status:"Completed"},
 {stage:"Group Green",date:"2026-11-29",until:"2026-11-30",status:"Completed"},
 {stage:"Group Red",date:"2026-12-02",until:"2026-12-03",status:"Scheduled / in progress; see current source"},
 {stage:"Last Chance",date:"2026-12-05",until:"2026-12-06",status:"Upcoming"},
 {stage:"Grand Finals",date:"2026-12-11",until:"2026-12-13",status:"Upcoming"},
];
/** Group Red snapshot reported after FOUR matches on 2 Dec 2026.
 * This is a historical partial-stage table, NOT a current/live ranking. */
export const GROUP_RED_SNAPSHOT:GauntletRow[]=[
 ["Gaming Stars",55,34,21,2,4],["Dplus KIA",48,26,22,2,4],["VARREL",33,16,17,0,4],
 ["RoW Esports",32,24,8,0,4],["Aurora Gaming",30,23,7,0,4],["LGD Gaming",27,17,10,0,4],
 ["The MongolZ",26,19,7,0,4],["Alpha7 Esports",25,22,3,0,4],["Geekay Esports",23,11,12,0,4],
 ["Trained to Kill",22,19,3,0,4],["BUF Esports",17,14,3,0,4],["Selibon Esports",17,14,3,0,4],
 ["R8 Esports",17,15,2,0,4],["BIGETRON BY VITALITY",15,10,5,0,4],["GOAT Team",12,7,5,0,4],
 ["iKURD Esports",9,9,0,0,4]
].map(([name,total,finishes,placement,wins,matches])=>({name:name as string,total:total as number,finishes:finishes as number,placement:placement as number,wins:wins as number,matches:matches as number}));
