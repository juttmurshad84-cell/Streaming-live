const rounds = [
  { name: "The Gauntlet", date: "26–27 Nov 2026" },
  { name: "Group Stage", date: "29–30 Nov & 2–3 Dec 2026" },
  { name: "Last Chance", date: "5–6 Dec 2026" },
  { name: "Grand Finals", date: "11–13 Dec 2026" },
];

/** 2026 event-calendar editorial: confirmed stage dates, NOT automatically updated scores or placements. */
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
      <p className="px-5 py-3 text-xs text-muted">For confirmed teams, standings and individual match start times, check the official tournament updates. PUBG Mobile uses placement/kill points rather than traditional two-team W/D/L tables; ArenaLive does not invent those values.</p>
    </section>
  );
}
