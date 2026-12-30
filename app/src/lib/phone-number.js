// A typed phone number as digits, a US ten-digit number with its leading 1. '' when it
// cannot be a real number. Pure, and alone in its file so the server can use it too.
export function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D+/g, '');
  if (digits.length === 10) return '1' + digits;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return '';
}

// Format normalized phone digits as (xxx) xxx-xxxx for display; leaves anything
// non-standard untouched. Pure — never throws.
export function formatPhoneDisplay(rawPhone) {
  const d = String(rawPhone || '').replace(/\D+/g, '');
  const local = d.length === 11 && d[0] === '1' ? d.slice(1) : d;
  if (local.length === 10) return `(${local.slice(0, 3)}) ${local.slice(3, 6)}-${local.slice(6)}`;
  return String(rawPhone || '');
}
