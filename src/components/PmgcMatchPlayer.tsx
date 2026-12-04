"use client";
import {useEffect,useState} from "react";
export function PmgcMatchPlayer({video,channel}:{video?:string;channel?:string}){
  const [host,setHost]=useState("");
  useEffect(()=>setHost(window.location.hostname),[]);
  const params=new URLSearchParams({parent:host,autoplay:"true",muted:"true",...(video?{video:"v"+video}:{channel:channel || "pubgmobileesports"})});
  return host && <iframe title={video?"Matchday replay":"Matchday live broadcast"} src={"https://player.twitch.tv/?"+params} className="aspect-video min-h-[300px] w-full rounded-xl" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen/>;
}
