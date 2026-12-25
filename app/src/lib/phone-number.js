// A typed phone number as digits, a US ten-digit number with its leading 1. '' when it
// cannot be a real number. Pure, and alone in its file so the server can use it too.
export function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D+/g, '');
  if (digits.length === 10) return '1' + digits;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return '';
}
