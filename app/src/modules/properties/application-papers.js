// The papers an applicant sends: pay stubs, benefit and voucher letters (DR-2281, 0364).
import supabase from '../../lib/supabase.js';
import { compressImageFile, isLikelyImageFile } from '../../lib/image.js';

export const PAPER_KINDS = Object.freeze([
  { id: 'paystub', label: 'Pay stub' },
  { id: 'benefits', label: 'Benefit or award letter' },
  { id: 'voucher', label: 'Housing voucher' },
  { id: 'landlord-letter', label: 'Letter from a landlord' },
  { id: 'other', label: 'Something else' },
]);
export const MOST_PAPERS = 12;
const MOST_BYTES = 5 * 1024 * 1024;
const TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

const asDataUrl = (file) =>
  new Promise((done) => {
    const r = new FileReader();
    r.onload = () => done(String(r.result || ''));
    r.onerror = () => done('');
    r.readAsDataURL(file);
  });

/** A chosen file made ready to send, or why it cannot be. A phone photo is made smaller first. */
export async function readyPaper(file, kind, shrink = compressImageFile) {
  let url = '';
  if (isLikelyImageFile(file)) {
    try {
      url = String((await shrink(file, 2000, 0.82)) || '');
    } catch {
      url = '';
    }
  }
  if (!url) {
    if (file.size > MOST_BYTES) return { ok: false, why: `${file.name} is over 5 MB. Take a picture of it instead.` };
    url = await asDataUrl(file);
  }
  const mime = (/^data:([^;,]+);base64,/.exec(url) || [])[1] || '';
  if (!TYPES.includes(mime)) return { ok: false, why: `${file.name} is not a picture or a PDF. Take a picture of it, or save it as a PDF.` };
  return { ok: true, paper: { kind, title: file.name.slice(0, 200), mime, data: url } };
}

export async function sendPaper(applicationId, paper, client = supabase) {
  try {
    const { error } = await client.rpc('send_application_document', {
      p_application: applicationId,
      p_kind: paper.kind,
      p_title: paper.title,
      p_mime: paper.mime,
      p_data: paper.data,
    });
    return error ? { ok: false, reason: error.message } : { ok: true };
  } catch (e) {
    return { ok: false, reason: String(e?.message || e) };
  }
}

/** Send each one; what did not go comes back, so nothing chosen is lost. */
export async function sendPapers(applicationId, papers = [], send = sendPaper) {
  const left = [];
  for (const p of papers) if (!(await send(applicationId, p)).ok) left.push(p);
  return { sent: papers.length - left.length, left };
}

export async function myPapers(applicationId, client = supabase) {
  try {
    const { data, error } = await client.rpc('my_application_papers', { p_application: applicationId });
    return error ? { ok: false } : { ok: true, papers: data || [] };
  } catch {
    return { ok: false };
  }
}

/** The landlord's list: never the bytes until one is opened. */
export async function loadPapers(applicationId, client = supabase) {
  try {
    const { data, error } = await client
      .from('application_documents')
      .select('id, kind, title, mime_type, sent_at')
      .eq('application_id', applicationId)
      .order('sent_at');
    return error ? { ok: false } : { ok: true, papers: data || [] };
  } catch {
    return { ok: false };
  }
}
export async function openPaper(id, client = supabase) {
  try {
    const { data, error } = await client.from('application_documents').select('id, title, file_data').eq('id', id).single();
    return error ? { ok: false } : { ok: true, doc: { id: data.id, title: data.title, storage_path: data.file_data } };
  } catch {
    return { ok: false };
  }
}
