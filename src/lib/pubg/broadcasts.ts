import "server-only";

const channel = "UCmeeY9kzNswUpbYyJntb3Aw";
const validId = (id:string) => /^[\w-]{11}$/.test(id);
const tournament = (title:string) => /2026/.test(title) && /PMGC|PUBG MOBILE Global Championship/i.test(title);
export interface Broadcast {id:string; title:string; date:string}
const archive:Broadcast[] = [
  {id:"w1tTwxwIGP0",title:"Group Red · Day 2",date:"2026-12-03"},
  {id:"EJbBM2bpk_M",title:"Group Red · Day 1",date:"2026-12-02"},
  {id:"q4iQMC7cevM",title:"Group Green · Day 2",date:"2026-11-30"},
  {id:"rz3WpKWskLA",title:"Group Green · Day 1",date:"2026-11-29"},
  {id:"wrlMMXyweKs",title:"The Gauntlet · Day 2",date:"2026-11-27"},
  {id:"xndWYGgglL8",title:"The Gauntlet · Day 1",date:"2026-11-26"},
];

async function read(url:string) {
  try {
    const response = await fetch(url,{next:{revalidate:90},signal:AbortSignal.timeout(6500)});
    return response.ok ? await response.text() : "";
  } catch { return ""; }
}

export function feedEntries(xml:string):Broadcast[] {
  const entries:Broadcast[] = [];
  for(const [,entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = entry.match(/<yt:videoId>([^<]+)</)?.[1] || "";
    const title = (entry.match(/<title>([^<]+)</)?.[1] || "").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'");
    const date = entry.match(/<published>(\d{4}-\d\d-\d\d)/)?.[1];
    if(date && validId(id) && tournament(title) && !/highlights|interview|trailer|teaser|recap|shorts/i.test(title) && /day\s*\d|finals|last chance|gauntlet|group (green|red)/i.test(title)) entries.push({id,title,date});
  }
  return entries;
}

export function activeBroadcast(html:string):Broadcast|null {
  const start = html.match(/"videoDetails"\s*:\s*\{/);
  if(!start || start.index===undefined) return null;
  const data = html.slice(start.index+start[0].length);
  // Decode only the complete videoDetails object; nested thumbnail arrays contain braces.
  const token = /"(?:\\.|[^"\\])*"|[{}]/g;
  let depth = 1;
  for(const part of data.matchAll(token)) {
    if(part[0]==="{") depth++;
    if(part[0]!=="}" || --depth!==0) continue;
    try {
      const v = JSON.parse("{"+data.slice(0,part.index+1));
      if(v.channelId===channel && v.isLive===true && validId(v.videoId) && tournament(v.title)) return {id:v.videoId,title:v.title,date:""};
    } catch {}
    break;
  }
  return null;
}

export async function broadcasts() {
  const [xml,html] = await Promise.all([
    read("https://www.youtube.com/feeds/videos.xml?channel_id="+channel),
    read("https://www.youtube.com/channel/"+channel+"/live"),
  ]);
  const rows = new Map(archive.map(b=>[b.id,b]));
  for(const b of feedEntries(xml)) if(!rows.has(b.id)) rows.set(b.id,b);
  const live = activeBroadcast(html);
  const items = [...rows.values()].sort((a,b)=>b.date.localeCompare(a.date)).filter(b=>b.id!==live?.id);
  return {live,items};
}
