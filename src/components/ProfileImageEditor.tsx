"use client";
import { useEffect, useState } from "react";

/** Profile image preview + signed-in server action upload. Uses form-native inputs. */
function ProfileImageField({
  field, title, current, shape,
}: {field: "avatar" | "banner"; title: string; current: string | null; shape: "circle" | "wide"}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const [remove, setRemove] = useState(false);
  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  const image = remove && !file && !url ? null : preview || current;
  return (
    <fieldset className="space-y-3 rounded-2xl border border-line bg-surface p-4">
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      <div className={shape === "circle" ? "flex items-center gap-4" : "space-y-3"}>
        <div className={shape === "circle"
          ? "grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-card text-3xl text-muted"
          : "grid aspect-[4/1] w-full place-items-center overflow-hidden rounded-xl border border-line bg-card text-xl text-muted"}>
          {image ? <img src={image} alt={`${title} preview`} className="h-full w-full object-cover" /> : <span aria-hidden>{shape === "circle" ? "👤" : "▧"}</span>}
        </div>
        <p className="text-xs text-muted">{shape === "circle" ? "Square profile photo · displayed at 256 × 256" : "Channel cover · displayed at 1600 × 400"}</p>
      </div>
      <div>
        <label htmlFor={field} className="label">Choose image from device</label>
        <input id={field} name={field} type="file" accept="image/png,image/jpeg,image/webp" className="input py-2 text-xs"
          onChange={(e) => {
            const selected = e.currentTarget.files?.[0] || null;
            setFile(selected); setRemove(false);
            setError(selected && selected.size > 5 * 1024 * 1024 ? "Choose an image under 5 MB." : "");
          }} />
      </div>
      <div>
        <label htmlFor={`${field}_url`} className="label">Or paste a custom image URL (HTTPS)</label>
        <input id={`${field}_url`} name={`${field}_url`} type="url" value={url} onChange={e => {setUrl(e.target.value);setRemove(false);}} placeholder="https://example.com/my-image.jpg" className="input" />
        <p className="hint">Device upload takes priority if both are provided. JPG, PNG or WebP · max 5 MB.</p>
      </div>
      {current && <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" name={`remove_${field}`} checked={remove} onChange={e => {setRemove(e.target.checked); if (e.target.checked) {setFile(null); setUrl(""); const el=document.getElementById(field) as HTMLInputElement | null;if(el)el.value="";}}} className="accent-primary" />Remove current {title.toLowerCase()}</label>}
      {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
    </fieldset>
  );
}

export function ProfileImageEditor({avatar, banner}: {avatar:string|null;banner:string|null}) {
  return <div className="space-y-4">
    <ProfileImageField field="avatar" title="Profile photo" current={avatar} shape="circle" />
    <ProfileImageField field="banner" title="Custom channel banner" current={banner} shape="wide" />
  </div>;
}
