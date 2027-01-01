// Choose pictures of clothes, from the camera or the phone's photos, and see them before they are saved.
import React, { useEffect, useMemo } from 'react';
import { BTN, RING } from '../wall/wall-look.js';

/** As many as there are (DR-2648). A hundred is only so a mistake cannot fill the shelf. */
export const MOST = 100;
export default function ClothesPictures({ files, setFiles, hint = 'As many as you need. The clothes only, never the person.' }) {
  const add = (e) => {
    const more = [...e.target.files];
    e.target.value = '';
    setFiles((f) => [...f, ...more].slice(0, MOST));
  };
  const seen = useMemo(() => files.map((f) => ({ f, url: URL.createObjectURL(f) })), [files]);
  useEffect(() => () => seen.forEach((s) => URL.revokeObjectURL(s.url)), [seen]);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <label className={`${BTN} inline-flex items-center cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-[#B85838]`}>
          Take a picture
          <input type="file" accept="image/*" capture="environment" className={`sr-only focus:outline ${RING}`} onChange={add} />
        </label>
        <label className={`${BTN} inline-flex items-center cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-[#B85838]`}>
          Choose pictures
          <input type="file" accept="image/*,.heic,.heif" multiple className={`sr-only focus:outline ${RING}`} onChange={add} />
        </label>
      </div>
      <p className="text-sm mt-1">
        {hint}
        {files.length > 0 && ` ${files.length} ${files.length === 1 ? 'picture' : 'pictures'} so far.`}
      </p>
      <div className="flex flex-wrap gap-2 mt-2">
        {seen.map((s, i) => (
          <span key={s.url} className="inline-flex flex-col items-center gap-1">
            <img src={s.url} alt={`Picture ${i + 1}`} className="w-24 h-24 object-cover border border-[#5A5751]" />
            <button type="button" className={`${BTN} focus:outline`} onClick={() => setFiles((f) => f.filter((x) => x !== s.f))}>
              Leave out
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
