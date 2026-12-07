import Link from "next/link";
import stories from "@/lib/pubg/coverage.json";

export function PmgcCoverage(){
  return <div className="arena-home-coverage-grid">{stories.map(s=>
    <Link key={s.slug} href={`/pubg-mobile/coverage/${s.slug}`} className="group arena-home-coverage-card block min-w-0">
      <img src={`/pmgc-coverage/${s.slug}.webp`} alt="" width="618" height="347" className="aspect-video w-full rounded-xl object-cover" loading="lazy"/>
      <h3 className="mt-2 font-bold group-hover:text-accent">PMGC 2026 · {s.title}</h3><time className="text-xs text-muted" dateTime={s.date}>{s.date}</time>
    </Link>)}</div>;
}
