import Link from "next/link";

// Links to rights holders' own public uploads or archive pages (not ripped/rehosted).
// Dates are the verified publication/event dates as of 3 December 2026.
const officialVideos = [
  { id: "w1tTwxwIGP0", title: "PMGC 2026 · Group Red Day 2", sport: "Esports", date: "3 Dec 2026", source: "PUBG MOBILE Esports", href: "https://www.youtube.com/watch?v=w1tTwxwIGP0", artwork: "/sports/pubg-mobile.webp", kind: "Full stream" },
  { id: "lfmKgnct9Mo", title: "PMGC 2026 · Group Green Day 2", sport: "Esports", date: "30 Nov 2026", source: "PUBG MOBILE", href: "https://www.youtube.com/watch?v=lfmKgnct9Mo", artwork: "/sports/pubg-mobile.webp", kind: "Full stream" },
  { id: "EVOFXZFZudw", title: "Knicks at Bucks · Full game highlights", sport: "Basketball", date: "2 Dec 2026", source: "NBA", href: "https://www.youtube.com/watch?v=EVOFXZFZudw", artwork: "/sports/basketball.webp", kind: "Highlights" },
  { id: "QbX3NjG2auE", title: "Kings at Suns · Full game highlights", sport: "Basketball", date: "2 Dec 2026", source: "NBA", href: "https://www.youtube.com/watch?v=QbX3NjG2auE", artwork: "/sports/basketball.webp", kind: "Highlights" },
  { id: "icc-archive", title: "Cricket match highlights · Official archive", sport: "Cricket", date: "Updated by ICC", source: "International Cricket Council", href: "https://www.icc-cricket.com/videos", artwork: "/sports/cricket.webp", kind: "Official archive" },
  { id: "fifa-archive", title: "Football match highlights · Official archive", sport: "Football", date: "Updated by FIFA", source: "FIFA", href: "https://www.youtube.com/channel/UCpcTrCXblq78GZrTUTLWeBw/videos", artwork: "/sports/football.webp", kind: "Official archive" },
];

export function OfficialVideoHighlights() {
  return (
    <div className="replay-desk">
      {officialVideos.map((v, index) => (
        <Link href={v.href} target="_blank" rel="noopener noreferrer" key={v.id}
          className={index === 0 ? "replay-lead" : "replay-row"}>
          <div className="replay-still">
            <img src={v.id === "w1tTwxwIGP0" ? "/pmgc-coverage/red-day-2.webp" : v.id === "lfmKgnct9Mo" ? "/pmgc-coverage/green-day-2.webp" : v.id.length === 11 ? `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` : v.artwork} alt="" loading="lazy" />
          </div>
          <div className="replay-copy">
            <small>{v.sport} · {v.kind}</small>
            <h3>{v.title}</h3>
            <p>{v.source} · {v.date}</p>
            {index === 0 && <span>Watch on official source ↗</span>}
          </div>
        </Link>
      ))}
    </div>
  );
}
