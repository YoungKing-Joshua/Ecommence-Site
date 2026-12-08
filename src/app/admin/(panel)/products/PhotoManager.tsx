"use client";

import { useRef, useState } from "react";
import { uploadPhotoAction } from "../../actions";

const MAX_PHOTOS = 10;

/** Shrinks big photos in the browser first (max 1600px, WebP) so uploads are quick and fit server limits. */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.85));
    return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" }) : file;
  } catch {
    return file; // the server still validates and resizes
  }
}

/** Photo list for a product. The first photo is the main one. Submits as a hidden JSON field. */
export function PhotoManager({ initial }: { initial: string[] }) {
  const [photos, setPhotos] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [link, setLink] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setMsg("");
    const errors: string[] = [];
    for (const f of Array.from(files)) {
      if (photos.length + 1 > MAX_PHOTOS) { errors.push(`Up to ${MAX_PHOTOS} photos per product.`); break; }
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { errors.push(`${f.name}: only JPG, PNG or WebP.`); continue; }
      const fd = new FormData();
      fd.set("file", await shrink(f));
      const r = await uploadPhotoAction(fd);
      if (r.url) setPhotos((p) => [...p, r.url!]);
      else errors.push(`${f.name}: ${r.error}`);
    }
    setMsg(errors.join(" "));
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  function addLink() {
    const v = link.trim();
    if (!/^https:\/\/[^\s]+$/.test(v)) { setMsg("Enter a link starting with https://"); return; }
    setPhotos((p) => [...p, v]);
    setLink("");
    setMsg("");
  }

  const makeMain = (i: number) => setPhotos((p) => [p[i], ...p.filter((_, k) => k !== i)]);
  const remove = (i: number) => setPhotos((p) => p.filter((_, k) => k !== i));

  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1.5 text-sm font-medium">Photos (the first one is the main photo)</legend>
      <input type="hidden" name="photos" value={JSON.stringify(photos)} />
      {photos.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3">
          {photos.map((u, i) => (
            <li key={u + i} className="overflow-hidden rounded-control border border-line bg-white">
              <div className="relative h-24 bg-tint">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt="" className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-navy px-1.5 py-0.5 text-[11px] font-semibold text-white">Main</span>}
              </div>
              <div className="flex">
                {i > 0 && <button type="button" onClick={() => makeMain(i)} className="min-h-11 flex-1 text-xs font-medium text-navy hover:bg-tint">Make main</button>}
                <button type="button" onClick={() => remove(i)} className="min-h-11 flex-1 text-xs font-medium text-red-700 hover:bg-red-50">Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <label className="btn btn-outline cursor-pointer px-4 text-sm has-[:disabled]:opacity-60">
          {busy ? "Uploading…" : "Upload photos"}
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={(e) => onFiles(e.target.files)} className="sr-only" />
        </label>
        <span className="text-xs text-muted">JPG, PNG or WebP, under 4 MB each. Large photos are shrunk automatically.</span>
      </div>
      <div className="flex gap-2">
        <label htmlFor="photo-link" className="sr-only">Photo link</label>
        <input id="photo-link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Or paste an https:// photo link" className="field min-w-0 flex-1" />
        <button type="button" onClick={addLink} className="btn btn-outline px-4 text-sm">Add link</button>
      </div>
      <div role="alert" className="min-h-5 text-sm text-red-700">{msg}</div>
    </fieldset>
  );
}