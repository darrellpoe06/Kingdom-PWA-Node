// Choose pictures of clothes, from the camera or the phone's photos, and see them before they are saved.
import React, { useEffect, useMemo } from 'react';
import { BTN, RING } from '../wall/wall-look.js';

export default function ClothesPictures({ files, setFiles }) {
  const add = (e) => {
    const more = [...e.target.files];
    e.target.value = '';
    setFiles((f) => [...f, ...more].slice(0, 6));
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
      <p className="text-sm mt-1">Up to 6. The clothes only, never the person.</p>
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
