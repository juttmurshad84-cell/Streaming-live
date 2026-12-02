import { mixSports } from "./match-order";

export interface FixtureTile {
  sport:string; league:string; date:string; href:string;
  home:string; away:string; homeLogo?:string|null; awayLogo?:string|null;
}
export function selectUpcoming(rows:FixtureTile[], now:number, limit=6) {
  const seen = new Set<string>();
  const unique = rows.filter(row=>{
    if (!(Date.parse(row.date)>now)) return false;
    const teams = [row.home,row.away].map(n=>n.trim().toLowerCase()).sort().join("|");
    const key = row.sport+"|"+Date.parse(row.date)+"|"+teams;
    if (seen.has(key) || seen.has(row.href)) return false;
    seen.add(key);
    seen.add(row.href);
    return true;
  }).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
  const cricket = unique.find(m=>m.sport==="cricket");
  const rest = mixSports(unique.filter(m=>m!==cricket && m.sport!=="cricket"),m=>m.sport,limit);
  if (cricket) rest.splice(1,0,cricket);
  return [...rest,...unique.filter(m=>m.sport==="cricket" && m!==cricket)].slice(0,limit);
}
