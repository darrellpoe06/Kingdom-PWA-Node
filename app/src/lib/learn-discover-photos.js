// =============================================================================
// learn-discover-photos — which EXISTING approved lesson photograph fronts each
// discovery category and the welcome banner
// =============================================================================
// Nothing here is new art. Every picture is a lesson cover already shipped in
// public/learn-thumbs, named by the lesson it belongs to, so the file is read
// from the derived index (learn-discover-index.json `im`) and a lesson whose
// picture is ever withdrawn simply falls back to the next one. These are
// STAND-INS chosen from the library as it is; the photograph audit
// (docs/design/learn-discover/PHOTO-NEEDS.md) lists where the library is
// repetitive and what new category photographs would improve.
// =============================================================================

export const HERO_LESSON = 'whohe14-for-ever';

/** category id -> the lesson whose cover fronts it, then fallbacks. */
export const CATEGORY_PHOTO = Object.freeze({
  faith: ['whohe5-the-prophets'],
  marriage: ['ll122-does-she-feel-like-your-favorite-person-preferring-one-another-and-the-first-works'],
  parenting: ['lil3-big-and-small-goliath-and-the-mustard-seed'],
  wellness: ['mit5-those-who-know-their-god'],
  purpose: ['pm14-whose-measure-the-benchmark-the-census-and-the-kpis'],
  money: ['fin6-usury-and-who-your-brother-is'],
  business: ['rto2-what-rent-to-own-actually-is-and-the-just-weight'],
  realestate: ['buy2-two-sets-of-weights-in-one-bag'],
  leadership: ['bc2-camera-and-image'],
  bible: ['pv-williams'],
  history: ['wi-historical-trauma-two-aftermaths'],
  tech: ['wk6-build-something'],
});

/** The lesson row (from the derived index) that fronts a category, or the strongest member with a picture. */
export function categoryPhotoRow(P, catId, memberIds = []) {
  for (const id of CATEGORY_PHOTO[catId] || []) {
    const L = P.byId.get(id);
    if (L && L.raw.im) return L.raw;
  }
  for (const id of memberIds) {
    const L = P.byId.get(id);
    if (L && L.raw.im) return L.raw;
  }
  return null;
}

/** srcset for a shipped cover: only the two widths that exist (640, 1280). */
export function photoSrc(im, base = '') {
  if (!im) return null;
  const b = String(base || '').replace(/\/?$/, '/');
  const big = `${b}${im}`;
  const small = big.replace(/w1280\.webp$/, 'w640.webp');
  return { src: small, srcSet: `${small} 640w, ${big} 1280w` };
}

// =============================================================================
// The Learning Zone photography package (Darrell 2026-11-26; made sharp 2026-11-30, DR-1711)
// =============================================================================
// Photographs that front the discovery page only. They live in public/learn-discover/photos/, each named by the
// slot it fills, so replacing a file with a larger version of the same picture changes nothing in code. They do NOT
// replace or touch any lesson cover (public/learn-thumbs) or any course photograph.
// A category with no slot photograph (Technology) keeps its existing lesson cover.
//
// SHARPNESS (DR-1711). The first package was cropped from the 1024px mockup: 311x175 files (306x107 for the banner)
// drawn up to 4.96x their pixels on a phone. Until Darrell's full-resolution originals drop in, each slot holds the
// sharpest approved picture the house already has: a shipped lesson cover (w1280 + w640, byte-for-byte) whose subject
// matches the mockup photograph (STAND_INS, and the folder README). Today's Word is a crop of one cover, not resampled up.
// Each slot ships two files: `<slot>.webp` (full) and `<slot>-w640.webp` (the same picture, 640 wide), so a phone tile
// does not download a banner-sized file. scripts/photo-sharpness-probe.mjs measures every slot at three widths.
// =============================================================================
export const PHOTO_DIR = 'learn-discover/photos/';
export const BANNER_PHOTO = 'welcome-banner';
export const WORD_PHOTO = 'todays-word';
// The open Bible over the banner (desktop) is the Today's Word picture: the Bible-study tile now shows people studying.
export const BIBLE_PHOTO = WORD_PHOTO;

/** The width of each slot's full file, as shipped (the srcset descriptor). A larger original dropped in is still sharp. */
export const SLOT_FULL_WIDTH = Object.freeze({ default: 1280, [WORD_PHOTO]: 704, [BANNER_PHOTO]: 908 });

/** slot -> a real photograph used as it is (not a lesson cover). Empty: the banner was Darrell's family photo for a day
 * (DR-1711); he asked for a library family instead (DR-1747), so it is a crop of an approved cover again. */
export const ORIGINALS = Object.freeze({});

/** Slots cut from their stand-in cover (not byte copies): the README records each crop. */
export const CROPPED = Object.freeze([WORD_PHOTO, BANNER_PHOTO]);

/** slot -> the approved lesson cover (public/learn-thumbs/<path>/w1280.webp) standing in until the original arrives. */
export const STAND_INS = Object.freeze({
  'welcome-banner': 'who-he-is/whohe14-for-ever',
  'todays-word': 'living-lessons/ll188-the-acceptable-year-and-the-whole-counsel',
  'topic-bible-study-scripture': 'living-lessons/ll188-the-acceptable-year-and-the-whole-counsel',
  'topic-business-entrepreneurship': 'topics/business',
  'topic-faith-spiritual-growth': 'made-in-time/mit5-those-who-know-their-god',
  'topic-history-understanding-world': 'topics/history-math',
  'topic-leadership-ministry': 'living-lessons/ll169-pour-it-out-every-seat-worked-feed-my-sheep-and-be-the-best-in-this-too',
  'topic-marriage-relationships': 'living-lessons/ll122-does-she-feel-like-your-favorite-person-preferring-one-another-and-the-first-works',
  'topic-mental-emotional-wellness': 'eternal-gospels/ea-gh-stand-on-word',
  'topic-money-financial-stewardship': 'topics/finance',
  'topic-parenting-family': 'living-lessons/ll333-heavenly-cheat-codes-life-his-way',
  'topic-purpose-personal-growth': 'living-lessons/ll332-give-me-this-mountain',
  'topic-real-estate-homeownership': 'topics/realestate',
  'series-biblical-money-management': 'financing-debt/fin1-the-head-and-the-tail',
  'series-identity-purpose': 'eternal-torah/ea-gh-made-in-his-image',
  'series-overcoming-anxiety': 'living-lessons/ll287-spoken-in-the-break-heard-in-the-light',
  'series-walking-in-gods-plan': 'eternal-torah/ea-gh-obedience-blessing',
});

/** category id -> slot file (no extension). */
export const CATEGORY_NEW_PHOTO = Object.freeze({
  faith: 'topic-faith-spiritual-growth',
  wellness: 'topic-mental-emotional-wellness',
  marriage: 'topic-marriage-relationships',
  parenting: 'topic-parenting-family',
  purpose: 'topic-purpose-personal-growth',
  money: 'topic-money-financial-stewardship',
  business: 'topic-business-entrepreneurship',
  realestate: 'topic-real-estate-homeownership',
  leadership: 'topic-leadership-ministry',
  bible: 'topic-bible-study-scripture',
  history: 'topic-history-understanding-world',
});

/** series id -> slot file. The package has no marriage-series photograph, so that series shares the marriage topic photograph. */
export const SERIES_NEW_PHOTO = Object.freeze({
  anxiety: 'series-overcoming-anxiety',
  marriage: 'topic-marriage-relationships',
  money: 'series-biblical-money-management',
  identity: 'series-identity-purpose',
  plan: 'series-walking-in-gods-plan',
});

export function newPhotoUrl(slot, base = '') {
  if (!slot) return null;
  return `${String(base || '').replace(/\/?$/, '/')}${PHOTO_DIR}${slot}.webp`;
}

/** src + srcset for a slot: the 640 copy and the full file, each described by its real width. */
export function newPhotoSrc(slot, base = '') {
  const big = newPhotoUrl(slot, base);
  if (!big) return null;
  const small = big.replace(/\.webp$/, '-w640.webp');
  const w = SLOT_FULL_WIDTH[slot] || SLOT_FULL_WIDTH.default;
  return { src: small, srcSet: `${small} 640w, ${big} ${w}w` };
}

// What each picture slot is really drawn at (CSS px), so the browser picks the file that is sharp and no bigger.
// Measured by scripts/photo-sharpness-probe.mjs at 390 @3x, 750 @2.6x and 1280 @1x (DR-1711); a cover-fitted box that is
// taller than 16:9 draws its picture wider than the box, so those widths count the overflow, not the box.
export const PHOTO_SIZES = Object.freeze({
  banner: '(max-width: 479px) 320px, (max-width: 759px) 62vw, 58vw',
  bible: '210px',
  word: '128px',
  tile: '(max-width: 759px) 170px, 270px',
  series: '(max-width: 759px) 170px, 310px',
  card: '(max-width: 759px) 170px, 210px',
  side: '(max-width: 759px) 40vw, 380px',
});

