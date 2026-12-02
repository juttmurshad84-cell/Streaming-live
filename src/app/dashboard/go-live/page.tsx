import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, Notice, PageHeader } from "@/components/blocks";
import { GoLivePanel } from "@/components/GoLivePanel";
import { requireRole } from "@/lib/auth";
import { listOwnerStreams } from "@/lib/data/streams";
import { hasCloudflare, hasServiceRole } from "@/lib/env";
import { first } from "@/lib/params";
import { errMessage, logger } from "@/lib/log";

export const metadata: Metadata = { title: "Go live", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function GoLivePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireRole("streamer", "/dashboard/go-live");
  const sp = await searchParams;
  let ownerStreams: Awaited<ReturnType<typeof listOwnerStreams>> = [];
  let loadFailed = false;
  try {
    ownerStreams = await listOwnerStreams(user.id);
  } catch (error) {
    loadFailed = true;
    logger.error("go-live stream query failed", { userId: user.id, error: errMessage(error) });
  }
  const all = ownerStreams.filter((s) => s.source_type.startsWith("platform") && s.status !== "disabled");
  const candidates = all.filter((s) => s.status !== "ended" || s.id === first(sp.stream));
  const selected = candidates.find((s) => s.id === first(sp.stream)) ?? candidates.find((s) => s.status === "live") ?? candidates[0];
  const configured = hasCloudflare() && hasServiceRole();
  return (
    <div className="max-w-3xl">
      <PageHeader title="Go live" description="Broadcast from OBS or straight from your browser." />
      {loadFailed && <div className="mb-6"><Notice tone="error" title="Could not load your streams">Your login is working, but the stream records could not be read. Apply the dashboard-access SQL migration, then refresh.</Notice></div>}
      {!configured && <div className="mb-6"><Notice tone="warn" title="Streaming provider not configured">OBS and browser broadcasting need a configured live-ingest provider. Your account and dashboard can still work without one. No broadcast will be simulated.</Notice></div>}
      {!selected && !loadFailed ? (
        <EmptyState title="No platform streams ready" description={configured ? "Create a stream with the OBS or Browser option to get started." : "Direct broadcasting needs a live-ingest provider. You can set up your channel and external source listings now."} action={<Link href="/dashboard/streams/new" className="btn-primary btn-sm">Create a stream</Link>} />
      ) : selected ? (
        <div className="space-y-5">
          {candidates.length > 1 && (
            <form className="flex items-end gap-2"><div className="flex-1"><label htmlFor="stream" className="label">Stream</label><select id="stream" name="stream" defaultValue={selected.id} className="input">{candidates.map((s) => <option key={s.id} value={s.id}>{s.title} ({s.source_type === "platform_rtmps" ? "OBS" : "Browser"}, {s.status})</option>)}</select></div><button className="btn-secondary">Switch</button></form>
          )}
          {!selected.is_published && <Notice tone="warn" title="This stream is unpublished">Viewers can’t find or watch it until you <Link className="underline" href={`/dashboard/streams/${selected.id}/edit`}>publish it</Link>.</Notice>}
          {configured ? <GoLivePanel key={selected.id} streamId={selected.id} sourceType={selected.source_type as "platform_rtmps" | "platform_webrtc"} initialStatus={selected.status} recording={selected.recording_enabled} title={selected.title} /> : <Notice tone="info" title="Broadcast setup is pending">This stream is saved, but direct live ingest cannot start until a streaming provider is connected.</Notice>}
        </div>
      ) : null}
    </div>
  );
}
