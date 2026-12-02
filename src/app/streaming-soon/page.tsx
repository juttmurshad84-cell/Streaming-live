import Link from "next/link";
export const metadata = { title: "Streaming coming soon" };
export default function StreamingSoon() {
  return <div className="container-page py-10 sm:py-16"><section className="arena-hero relative overflow-hidden rounded-3xl border border-line px-6 py-16 text-white shadow-card sm:px-12 sm:py-24">
    <p className="relative text-xs font-bold uppercase tracking-[.2em] text-sky-300">ArenaLive streaming</p>
    <h1 className="relative mt-4 max-w-xl text-4xl font-black tracking-tight sm:text-5xl">We’re getting the arena ready.</h1>
    <p className="arena-hero-subtitle relative mt-4 max-w-xl text-sm sm:text-base">Our own branded live-stream player and broadcast experience are coming soon. No stream is being simulated here.</p>
    <div className="relative mt-7 flex flex-wrap gap-3"><Link href="/scores" className="btn-primary">Explore match scores</Link><Link href="/sports" className="btn-secondary">Browse sports</Link></div>
  </section></div>;
}
