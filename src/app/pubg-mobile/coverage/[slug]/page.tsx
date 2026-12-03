import Link from "next/link";
import {notFound} from "next/navigation";
import stories from "@/lib/pubg/coverage.json";
import {matchStream} from "@/lib/pubg/match-stream";

export const dynamic="force-dynamic";
export default async function Story({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const s=stories.find(row=>row.slug===slug);
  if(!s) notFound();
  const standings=slug==="green-standings";
  const stream=await matchStream(slug);
  return <article className="container-page max-w-4xl space-y-6 py-8">
    <Link className="text-sm text-accent" href="/#latest-videos">← Latest videos</Link>
    <header><h1 className="text-3xl font-bold">PMGC 2026 · {s.title}</h1><p className="mt-2 text-sm text-muted">Istanbul · TalkEsport coverage · {s.date}</p></header>
    {stream ? <div className="aspect-video w-full rounded-xl bg-surface flex items-center justify-center">Broadcast unavailable</div> : <img className="aspect-video w-full rounded-xl object-cover" src={`/pmgc-coverage/${slug}.webp`} alt={s.title}/>}
    {!standings && !stream && <p className="text-sm text-muted">This matchday’s replay is currently unavailable. <Link href="/pubg-mobile/watch" className="text-accent">Open the live channel on ArenaLive →</Link></p>}
    <section><h2 className="text-xl font-bold">Match schedule</h2><table className="mt-3 w-full text-left text-sm"><thead><tr><th>Match</th><th>Map</th><th>Start time (IST)</th></tr></thead><tbody>{s.maps.map(m=><tr key={m.n} className="border-t border-line"><td className="py-2">{m.n}</td><td>{m.map}</td><td>{m.time}</td></tr>)}</tbody></table></section>
    <section><h2 className="text-xl font-bold">Teams</h2><ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{s.teams.map(t=><li className="text-sm" key={t}>{t}</li>)}</ul></section>
    <p className="text-sm text-muted">After 12 group matches, the top three advance to the Grand Finals. Teams in fourth through eleventh enter Last Chance.</p>
    {s.points.length>0 && <section><h2 className="text-xl font-bold">{standings?"Final standings · 12 matches":"Standings entering Day 2 · 6 matches"}</h2><ol className="mt-3 space-y-1">{s.points.map((t,i)=><li className="flex justify-between border-b border-line py-1 text-sm" key={t.name}><span>{i+1}. {t.name}</span><strong>{t.points} pts</strong></li>)}</ol></section>}
    <a href={s.url} className="text-sm text-accent">Source · TalkEsport coverage ↗</a>
  </article>;
}
