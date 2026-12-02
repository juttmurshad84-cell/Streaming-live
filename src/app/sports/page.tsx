import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/blocks";
import { SportCard } from "@/components/cards";
import { listSportsWithCounts } from "@/lib/data/sports";

export const metadata: Metadata = { title: "Sports", description: "Browse live streams, fixtures and replays by sport." };
export const dynamic = "force-dynamic";

export default async function SportsPage() {
  const sports = await listSportsWithCounts();
  return (
    <div className="container-page py-8">
      <div className="arena-category-banner relative mb-8 overflow-hidden rounded-3xl border border-line px-6 py-10 shadow-card sm:px-9 sm:py-14">
        <img src="/sports/football.webp" alt="" className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        <PageHeader eyebrow="Browse" title="Explore every arena." description="Teams, fixtures, scores, player profiles and the next generation of live sports in one place." />
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-2"><Link href="/pubg-mobile" className="group relative block overflow-hidden rounded-2xl border border-line"><div className="relative min-h-40 bg-[#131a37] p-6 sm:p-8"><img className="absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-500 group-hover:scale-105" src="/sports/pubg-mobile.webp" alt=""/><div className="absolute inset-0 bg-gradient-to-r from-black/90 to-black/20"/><div className="relative"><p className="text-xs font-bold uppercase tracking-widest text-accent">Featured tournament</p><h2 className="mt-2 text-2xl font-bold">PUBG Mobile · PMGC 2026</h2><p className="mt-2 text-sm text-white/80">39 teams · Player rosters · Qualification · Team & player stats</p><span className="mt-4 inline-block text-sm font-bold text-accent">Open tournament centre →</span></div></div></Link><Link href="/standings" className="card flex flex-col justify-center p-6 sm:p-8 hover:border-accent/50"><h2 className="text-2xl font-bold">League standings & team profiles</h2><p className="mt-2 text-sm text-muted">NBA, WNBA, NFL, NHL, MLB, Premier League, La Liga and more</p><span className="mt-4 text-sm font-semibold text-accent">Explore teams and players →</span></Link></div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{sports.map((s) => <SportCard key={s.id} sport={s} />)}</div>
    </div>
  );
}
