import Link from "next/link";
import { broadcasts } from "@/lib/pubg/broadcasts";
import { PmgcRefresh } from "@/components/PmgcRefresh";

export const metadata={title:"PMGC 2026 match broadcasts"};
export default async function PubgWatch({searchParams}:{searchParams:Promise<{v?:string}>}) {
  const [{live,items},query] = await Promise.all([broadcasts(),searchParams]);
  const matches = live ? [live,...items] : items;
  const selected = matches.find(b=>b.id===query.v) || matches[0];
  return <main className="container-page space-y-6 py-8">
    <PmgcRefresh />
    <Link href="/pubg-mobile" className="text-sm text-accent">← Tournament centre</Link>
    <h1 className="text-3xl font-bold">PMGC 2026 match broadcasts</h1>
    {live && <Link className="btn-primary" href="/pubg-mobile/watch">● Live now · {live.title}</Link>}
    <section className="space-y-3">
      <iframe key={selected.id} title={selected.title} className="aspect-video w-full rounded-2xl bg-black" src={`https://www.youtube-nocookie.com/embed/${selected.id}`} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">{selected.title}</h2><a className="text-sm text-accent" href={`https://www.youtube.com/watch?v=${selected.id}`} target="_blank" rel="noreferrer">Watch on YouTube ↗</a></div>
    </section>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{matches.map(b=><Link className="card overflow-hidden" href={`/pubg-mobile/watch?v=${b.id}`} key={b.id} aria-current={b.id===selected.id?"true":undefined}>
      <img className="aspect-video w-full object-cover" src={`https://i.ytimg.com/vi/${b.id}/hqdefault.jpg`} alt="" loading="lazy"/>
      <div className="p-4"><p className="text-xs text-muted">{b.id===live?.id?"● LIVE":b.date}</p><h3 className="mt-1 font-semibold">{b.title}</h3></div>
    </Link>)}</div>
    <a className="text-sm text-accent" href="https://www.youtube.com/@PUBGMOBILEEsports/streams" target="_blank" rel="noreferrer">All official broadcasts ↗</a>
  </main>;
}
