import {PMGC_SCHEDULE} from "@/lib/pubg/pmgc2026";

export function PmgcDays(){
  return <section className="space-y-3"><h2 className="text-xl font-bold">PMGC 2026 matchdays</h2>
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{PMGC_SCHEDULE.flatMap(stage=>{
      const start=Date.parse(stage.date+"T00:00:00Z");
      const end=Date.parse(stage.until+"T00:00:00Z");
      return Array.from({length:1+Math.round((end-start)/86400000)},(_,i)=>{
        const date=new Date(start+i*86400000);
        return <li key={stage.stage+i} className="card px-4 py-3"><p className="font-semibold">{stage.stage} · Day {i+1}</p><time className="text-sm text-muted" dateTime={date.toISOString().slice(0,10)}>{date.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"})}</time></li>;
      });
    })}</ol>
  </section>;
}
