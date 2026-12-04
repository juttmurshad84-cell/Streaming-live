"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PMGC_TEAMS, slug } from "@/lib/pubg/pmgc2026";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";
import { countryDisplayName } from "@/lib/country-flags";
export function PubgDirectory(){
 const [query,setQuery]=useState("");const [filter,setFilter]=useState("all");
 const filtered=useMemo(()=>PMGC_TEAMS.filter(t=>{
  if(filter==="finals"&&!t.qualification.includes("Grand Finals"))return false;
  if(filter==="gauntlet"&&t.stage!=="The Gauntlet")return false;
  if(filter==="groups"&&t.stage!=="Group Stage")return false;
  const hay=[t.name,t.region,t.country??"",t.qualification,...t.players].join(" ").toLowerCase();return hay.includes(query.toLowerCase().trim());
 }),[query,filter]);
 return <section className="space-y-4"><div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-2xl font-bold">PUBG Mobile teams & full listed rosters</h2><p className="mt-1 text-sm text-muted">39 teams · 5 listed players each · Roster snapshot 2 Dec 2026; not an automated live feed.</p></div><label className="block"><span className="sr-only">Search PUBG teams and players</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search teams or players..." className="input w-full sm:w-72"/></label></div>
  <div className="flex flex-wrap gap-2">{[{key:"all",label:"All teams"},{key:"finals",label:"Qualified for finals"},{key:"gauntlet",label:"Gauntlet"},{key:"groups",label:"Group Stage"}].map(f=><button type="button" key={f.key} onClick={()=>setFilter(f.key)} className={filter===f.key?"btn-primary btn-sm":"btn-secondary btn-sm"}>{f.label}</button>)}</div>
  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(t=><Link key={t.name} href={`/pubg-mobile/teams/${slug(t.name)}`} className="card block p-4 hover:border-accent/50"><div className="flex items-center justify-between gap-3"><h3 className="flex min-w-0 items-center gap-2 text-base font-bold"><TeamCountryFlag country={t.country} /><span>{t.name}</span></h3><span className="rounded-md bg-surface px-2 py-1 text-[11px] text-muted">{t.stage}</span></div><p className="mt-1 text-xs text-muted">{countryDisplayName(t.country)??"Country unverified"} · {t.region}</p><p className={t.qualification.includes("Grand Finals")?"mt-2 text-xs font-semibold text-green-400":"mt-2 text-xs text-muted"}>{t.qualification}</p><p className="mt-3 line-clamp-2 text-xs text-muted">{t.players.join(" · ")}</p><span className="mt-3 inline-block text-xs font-semibold text-accent">View team + player details →</span></Link>)}</div>
  {!filtered.length&&<div className="card p-5 text-sm text-muted">No teams or players match your search.</div>}
 </section>;
}
