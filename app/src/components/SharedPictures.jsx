// Pictures that came in from the phone's Share sheet (DR-2543): seen here, and sent as feedback with one tap.
import React, { useEffect, useState } from 'react';
import { compressImageFile } from '../lib/image.js';
import { uploadFeedback } from '../lib/feedback-sync.js';

export default function SharedPictures({ shared, send = uploadFeedback, shrink = compressImageFile }) {
  const [shots, setShots] = useState([]);
  const [words, setWords] = useState('');
  const [said, setSaid] = useState('');
  useEffect(() => {
    let over = false;
    Promise.all((shared.pictures || []).map((p) => shrink(p).catch(() => null))).then((all) => !over && setShots(all.filter(Boolean)));
    return () => {
      over = true;
    };
  }, [shared, shrink]);
  if (!shared.pictures?.length && !shared.missed) return null;
  return (
    <div className="mt-2 border border-[#1A1815] bg-white p-3" data-testid="shared-pictures">
      {shared.missed && (
        <p role="alert" className="text-sm text-[#7A1F1F]">
          What was shared did not all arrive. Share it once more.
        </p>
      )}
      {shots.length > 0 && said !== 'sent' && (
        <>
          <div className="flex flex-wrap gap-2">
            {shots.map((s, i) => (
              <img key={i} src={s} alt={`Shared picture ${i + 1}`} className="h-32 w-auto border border-[#C9C2B6]" />
            ))}
          </div>
          <label className="mt-2 block text-sm text-[#1A1815]">
            What about it?
            <textarea
              rows={2}
              value={words}
              onChange={(e) => setWords(e.target.value)}
              className="mt-1 w-full border border-[#C9C2B6] bg-white p-2 text-base text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#1A1815]"
            />
          </label>
          <button
            type="button"
            disabled={said === 'sending'}
            className="mt-2 min-h-[44px] border border-[#1A1815] bg-[#1A1815] px-4 text-sm text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
            onClick={async () => {
              setSaid('sending');
              const got = await send(
                { text: words.trim() || 'A picture shared from the phone', whatsNot: words.trim() || 'A picture shared from the phone', currentView: 'shared' },
                { screenshots: shots, activeTab: 'shared' }
              ).catch(() => null);
              setSaid(got && !got.error && !got.skipped ? 'sent' : 'not');
            }}
          >
            {said === 'sending' ? 'Sending…' : 'Send as feedback'}
          </button>
        </>
      )}
      <p role="status" className="mt-1 text-sm text-[#1A1815]">
        {said === 'sent' ? 'Sent. It is under Your feedback.' : said === 'not' ? 'That did not go. Try again.' : ''}
      </p>
    </div>
  );
}
