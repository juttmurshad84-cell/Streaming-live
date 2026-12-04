export function mixSports<T>(items: T[], sportOf: (item: T) => string, limit = Infinity): T[] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const sport = sportOf(item);
    if (!groups.has(sport)) groups.set(sport, []);
    groups.get(sport)!.push(item);
  }
  const priority = (sport: string) => sport === "football" ? 0 : sport === "cricket" ? 1 : 2;
  const sports = [...groups.keys()].sort((a,b) => priority(a) - priority(b));
  const ordered: T[] = [];
  for (let round = 0; ordered.length < items.length && ordered.length < limit; round++) {
    for (const sport of sports) {
      const group = groups.get(sport)!;
      if (round < group.length && ordered.length < limit) ordered.push(group[round]);
    }
  }
  return ordered;
}

export function resultLine(sport: string, home: string, away: string, h: unknown, a: unknown, detail = "") {
  if (/\b(won by|win by|wins by|on penalties|no result|abandoned|drawn|tied)\b/i.test(detail)) return detail;
  if (sport === "cricket" && detail && !/^(ft|finished|final|ended|match finished)$/i.test(detail)) return detail;
  if (sport === "cricket" || !/^\d+$/.test(String(h)) || !/^\d+$/.test(String(a))) return "";
  const diff = Number(h) - Number(a);
  if (diff === 0) return sport === "football" ? "Scores level" : "Tied score";
  const units: Record<string,string> = {football:"goal", hockey:"goal", basketball:"point", baseball:"run", rugby:"point", "american-football":"point", tennis:"set", volleyball:"set"};
  const winner = diff > 0 ? home : away;
  const unit = units[sport];
  return unit ? winner + " won by " + Math.abs(diff) + " " + unit + (Math.abs(diff) === 1 ? "" : "s") : winner + " won";
}
