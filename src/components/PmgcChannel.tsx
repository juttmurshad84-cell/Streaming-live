"use client";
import {useEffect,useState} from "react";

export function PmgcChannel(){
  const [host,setHost]=useState("");
  useEffect(()=>setHost(window.location.hostname),[]);
  return <section className="space-y-3" aria-label="PUBG Mobile Esports broadcast">
    <div className="aspect-video min-h-[300px] overflow-hidden rounded-2xl bg-black">
      {host && <iframe title="PUBG MOBILE Esports official Twitch channel" className="block h-full w-full" style={{minHeight:300}} src={`https://player.twitch.tv/?channel=pubgmobileesports&parent=${encodeURIComponent(host)}&autoplay=true&muted=true`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />}
    </div>
    <div className="flex flex-wrap gap-4 text-sm text-accent"><a href="https://www.twitch.tv/pubgmobileesports" target="_blank" rel="noopener noreferrer">Open broadcast on Twitch ↗</a><a href="https://esports.pubgmobile.com/" target="_blank" rel="noopener noreferrer">Official PUBG Mobile Esports ↗</a></div>
  </section>;
}
