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
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {matches.map(m => {
      const starts = new Date(m.date);
      return <Link href={m.href} key={m.href} className="match-ticket">
        <time dateTime={m.date} className="ticket-date">
          <span>{starts.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}</span>
          <strong>{starts.getUTCDate()}</strong>
          <span>{starts.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })}</span>
          <small>UTC</small>
        </time>
        <div className="ticket-match">
          <small>{m.league}</small>
          {[[m.home, m.homeLogo], [m.away, m.awayLogo]].map(([name, logo], index) => (
            <div className="ticket-team" key={index}>
              {logo && <img src={logo} alt="" loading="lazy" />}
              <strong>{name}</strong><TeamCountryFlag teamName={name ?? undefined} league={m.league} />
            </div>
          ))}
          <span className="ticket-link">Match details →</span>
        </div>
      </Link>;
    })}
  </div>;
}
