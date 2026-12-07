import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorizedHlsBroadcast } from "@/components/AuthorizedHlsBroadcast";
import { getWatchChannels, watchSportLabel } from "@/lib/live/watch-channels";
import { isWatchChannelOnline } from "@/lib/live/watch-availability";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ channelId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { channelId } = await params;
  const channel = getWatchChannels().find((item) => item.id === channelId);
  if (!channel) return { title: "Channel unavailable", robots: { index: false } };
  return { title: `${channel.title} | Watch on ArenaLive`, description: `Watch ${channel.title} on ArenaLive when the authorized video feed is available.` };
}

export default async function LiveWatchPage({ params }: Props) {
  const { channelId } = await params;
  const channel = getWatchChannels().find((item) => item.id === channelId);
  if (!channel) notFound();
  const online = await isWatchChannelOnline(channel);
  return (
    <main className="container-page space-y-6 py-6 sm:py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link href="/live" className="hover:text-accent">Live channels</Link> <span aria-hidden> / </span> {watchSportLabel(channel.sport)}</nav>
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-accent">ArenaLive · {watchSportLabel(channel.sport)}</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-4xl">{channel.title}</h1>
        {channel.competition && <p className="mt-2 text-sm text-muted">{channel.competition}</p>}
        {(channel.home || channel.away) && <p className="mt-2 text-base font-medium">{[channel.home, channel.away].filter(Boolean).join(" vs ")}</p>}
      </div>
      {online ? <AuthorizedHlsBroadcast title={channel.title} url={channel.hlsUrl} /> : (
        <div className="card flex aspect-video flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-xl font-bold">This channel is offline</p>
          <p className="max-w-md text-sm text-muted">Its HLS broadcast is not currently active. Offline channels are removed from the live listing automatically.</p>
          <Link href="/live" className="btn-secondary">Browse live matches</Link>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <p>Native ArenaLive player · Playback starts when the configured source is online.</p>
        <Link href="/live" className="font-semibold text-accent hover:underline">View all live channels →</Link>
      </div>
    </main>
  );
}
