import Link from "next/link";
import { providerSportTeams } from "@/lib/sports/provider-teams";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";
export async function LimitedProviderTeamSection({sport}:{sport:string}){
 const teams=await providerSportTeams(sport);
 return <section className="mt-8 space-y-4"><div><h2 className="text-xl font-bold">{sport[0]?.toUpperCase()+sport.slice(1)} teams · limited public directory</h2><p className="mt-1 text-xs text-muted">TheSportsDB free feed returns only a capped selection by country. This is NOT a complete worldwide list or official team ranking. Individual sports may have no team rosters.</p></div>
 {teams.length?<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{teams.map(t=><Link href={`/teams/source/${t.idTeam}`} key={t.idTeam} className="card flex items-center gap-3 p-4 hover:border-accent/50">{t.strBadge?<img className="h-11 w-11 object-contain" alt="" src={t.strBadge}/>:null}<div><h3 className="flex items-center gap-2 text-sm font-semibold"><TeamCountryFlag country={t.strCountry} teamName={t.strTeam} /><span>{t.strTeam}</span></h3><p className="text-xs text-muted">{t.strCountry||""} {t.strLeague?`· ${t.strLeague}`:""}</p></div></Link>)}</div>:<p className="card p-5 text-sm text-muted">The public feed does not list teams for this sport/country selection. Full team and player coverage needs a dedicated data provider.</p>}</section>;
}
