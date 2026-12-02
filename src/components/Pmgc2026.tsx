const rounds = [
  { name: "The Gauntlet", date: "26–27 Nov 2026" },
  { name: "Group Stage", date: "29–30 Nov & 2–3 Dec 2026" },
  { name: "Last Chance", date: "5–6 Dec 2026" },
  { name: "Grand Finals", date: "11–13 Dec 2026" },
];

const qualifiedAsOfDec2 = [
  { stage: "Gauntlet", teams: "AK Gold Esports · All Gamers · 4Thrives Esports · S2G Esports · Sharper Esports · Team SouL" },
  { stage: "Group Green", teams: "Team Flash · Old Not · eArena" },
  { stage: "Host invite", teams: "ULF Esports" },
];
/** Editorial qualification snapshot verified as of Dec 2; NOT automatic live standings. */
export function Pmgc2026() {
  return (
    <section className="card mt-7 overflow-hidden">
      <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">PUBG Mobile · Esports calendar</p>
          <h2 className="mt-1 text-xl font-bold sm:text-2xl">PUBG Mobile Global Championship 2026</h2>
          <p className="mt-2 text-sm text-muted">26 November – 13 December 2026 · Istanbul, Türkiye. Official tournament stages and dates, not a live scoreboard.</p>
        </div>
        <a href="https://esports.pubgmobile.com/" target="_blank" rel="noopener noreferrer" className="btn-secondary text-center">Official PUBG Mobile Esports ↗</a>
      </div>
      <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
        {rounds.map((round) => <div key={round.name} className="bg-card px-5 py-4">
          <p className="text-sm font-semibold">{round.name}</p>
          <p className="mt-1 text-xs text-muted">{round.date}</p>
        </div>)}
      </div>
      <div className="border-t border-line p-5">
        <h3 className="font-semibold">Grand Finals qualification · verified snapshot</h3>
        <p className="mt-1 text-xs text-muted">Confirmed as reported 2 December 2026 — NOT a live-updating table. Qualification changes as remaining stages finish.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{qualifiedAsOfDec2.map(q=><div key={q.stage} className="rounded-xl border border-line p-3"><p className="text-xs font-bold uppercase text-accent">{q.stage}</p><p className="mt-2 text-sm">{q.teams}</p></div>)}</div>
        <a href="https://www.talkesport.com/wiki/pubg-mobile/pmgc/2026/" rel="noopener noreferrer" target="_blank" className="mt-3 inline-block text-sm text-accent underline">Source · Updated tournament progress</a>
      </div>
      <p className="px-5 py-3 text-xs text-muted">Individual match scores, kills, placements and player stats require a reliable PUBG Mobile tournament data license; they are not populated from TheSportsDB.</p>
    </section>
  );
}
