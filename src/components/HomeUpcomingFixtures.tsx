import Link from "next/link";
import { scoreboard, todayKey, LEAGUE_KEYS } from "@/lib/sports/espn";
import { getUpcomingFeed } from "@/lib/sports/public-feed";
import { nextLeagueCricket } from "@/lib/sports/mixed";
import { selectUpcoming, type FixtureTile } from "@/lib/sports/upcoming-home";
import { TeamCountryFlag } from "./TeamCountryFlag";

export async function HomeUpcomingFixtures({hasLocal}:{hasLocal:boolean}) {
  // A league's default scoreboard and its next dated board can cover different fixtures.
  const [publicRows, boards] = await Promise.all([
    getUpcomingFeed(24),
    Promise.all(LEAGUE_KEYS.flatMap(k=>[scoreboard(k),scoreboard(k,todayKey(1)),scoreboard(k,todayKey(2))])),
  ]);
  const cricket = publicRows.some(m=>m.sportSlug==="cricket") ? [] : await nextLeagueCricket();
  const rows:FixtureTile[] = boards.flat().filter(m=>m.state==="scheduled").map(m=>({
    sport:m.sport || "other",league:m.leagueName,date:m.date,href:`/scores/espn/${m.league}/${m.id}`,
    home:m.home.short,away:m.away.short,homeLogo:m.home.logo,awayLogo:m.away.logo,
  }));
  for(const m of [...publicRows,...cricket]) {
    if(m.status!=="scheduled") continue;
    const names=m.title.split(/\s+(?:vs?\.?|versus)\s+/i);
    rows.push({sport:m.sportSlug,league:m.league?.name || m.sportSlug,date:m.startsAt,href:`/scores/${m.externalId}`,
      home:m.home?.name || names[0],away:m.away?.name || names[1] || "TBC",homeLogo:m.home?.logo,awayLogo:m.away?.logo});
  }
  const matches=selectUpcoming(rows,Date.now());
  if(!matches.length) return hasLocal ? null : <p className="text-sm text-muted">Upcoming fixtures are currently unavailable.</p>;
  return <div className="grid gap-3 w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">{matches.map(m=>
    <Link href={m.href} key={m.href} className="fixture-card card flex min-h-48 min-w-0 flex-col justify-between p-4 hover:border-accent/50">
      <span className="flex justify-between gap-2 text-xs text-muted"><span className="truncate">{m.league}</span><span>UPCOMING</span></span>
      <span className="flex items-center justify-between gap-2 text-sm font-medium">
        <span className="flex min-w-0 items-center gap-1.5">{m.homeLogo && <img alt="" src={m.homeLogo} className="h-6 w-6 shrink-0 object-contain"/>}<span className="truncate">{m.home}</span><TeamCountryFlag teamName={m.home} league={m.league}/></span>
        <strong>vs</strong>
        <span className="flex min-w-0 items-center gap-1.5"><TeamCountryFlag teamName={m.away} league={m.league}/><span className="truncate">{m.away}</span>{m.awayLogo && <img alt="" src={m.awayLogo} className="h-6 w-6 shrink-0 object-contain"/>}</span>
      </span>
      <span className="text-xs text-accent">{new Date(m.date).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"UTC"})} UTC</span>
    </Link>
  )}</div>;
}
