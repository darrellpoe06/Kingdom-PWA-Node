// The buttons and boxes the wall's controls share (DR-2529).
export const RING = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
export const BTN = `min-h-[44px] px-4 text-sm font-semibold border border-[#1A1815] bg-white text-[#1A1815] disabled:opacity-50 ${RING}`;
/** The one that is chosen. */
export const ON = `min-h-[44px] px-4 text-sm font-semibold border border-[#1A1815] bg-[#1A1815] text-white ${RING}`;
export const MAIN = `min-h-[52px] px-5 text-base font-bold border-2 border-[#1A1815] bg-[#1A1815] text-white disabled:opacity-50 ${RING}`;
export const FIELD = `w-full min-h-[44px] px-3 border border-[#5A5751] bg-white text-[#1A1815] text-base ${RING}`;
export const CARD = 'bg-white border border-[#1A1815] p-4';
export const cover = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
