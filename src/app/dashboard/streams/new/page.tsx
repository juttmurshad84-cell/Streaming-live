import type { Metadata } from "next";
import { Notice, PageHeader } from "@/components/blocks";
import { StreamForm } from "@/components/StreamForm";
import { requireRole } from "@/lib/auth";
import { streamFormData } from "@/lib/data/forms";

export const metadata: Metadata = { title: "New stream", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NewStreamPage() {
  const user = await requireRole("streamer", "/dashboard/streams/new");
  const d = await streamFormData(user.id);
  return (
    <div className="max-w-3xl">
      <PageHeader title="Create a stream" description="Set up the listing first. Nothing is public until you publish it." />
      {d.errors.length > 0 && <div className="mb-6"><Notice tone="warn" title="Some form options could not load">Currently unavailable: {d.errors.join(", ")}. Please refresh after database access is corrected. Your account remains active.</Notice></div>}
      {!d.platformReady && <div className="mb-6"><Notice tone="warn" title="Platform broadcasting is not configured">Direct OBS and browser broadcasting require a connected streaming provider. You can still set up your channel and use an external source URL. No broadcast is simulated.</Notice></div>}
      <StreamForm sports={d.sports} matches={d.matches} platformReady={d.platformReady} recordingAllowed={d.recordingAllowed} recordingNote={d.recordingNote} />
    </div>
  );
}
