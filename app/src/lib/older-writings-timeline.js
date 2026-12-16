// older-writings-timeline -- where and when each older book says its events
// took place, set on the house's one timeline with the places in the Word to
// read beside it (DR-1944).
//
// Every book on the older shelves must have an entry here: a test refuses a
// book that joins without one. `basis: 'text'` means the book's own words on
// disk place it there (`proof` names the chapter and the words, and the test
// reads them); `basis: 'general'` means the book names no setting and the
// place comes from the Word's own cross reference. The 66 are the measure:
// `refs` are where the Word itself tells of that time.
//
// The Jubilees years are that book's own count, as its translator worked it
// out. `jubileesBesideTheWord` sets them beside the count this app computes
// from the Word's stated ages, and says plainly where the two part.
import { annoMundiSpine } from './scripture-chronology.js';
import DATES from './jubilees-dates.json';

const T = (epochs, when, where, refs, proof) => Object.freeze({ epochs, when, where, refs, proof, basis: proof ? 'text' : 'general' });

export const OLDER_TIMELINE = Object.freeze({
  '1Esdras': T(
    ['israel'],
    'From king Josiah’s passover to Ezra reading the Law',
    'Jerusalem, Babylon, and Jerusalem again',
    ['2 Chronicles 35:1', 'Ezra 1:1-3', 'Nehemiah 8:1-3'],
    { chapter: 1, has: 'Josias held the feast of the passover in Jerusalem' }
  ),
  '2Esdras': T(['israel'], 'Set in the exile, thirty years after Jerusalem fell', 'Babylon', ['2 Kings 25:8-11', 'Ezra 7:6'], {
    chapter: 3,
    has: 'In the thirtieth year after the ruin of the city I was in Babylon',
  }),
  Tobit: T(['israel'], 'The northern tribes’ captivity under Assyria', 'Nineveh and Media', ['2 Kings 17:6', '2 Kings 18:11'], {
    chapter: 1,
    has: 'in the time of Enemessar king of the Assyrians was led captive',
  }),
  Judith: T(
    ['israel'],
    'Set in the twelfth year of Nebuchadnezzar, whom this book seats in Nineveh; the Word seats him in Babylon',
    'Judea',
    ['2 Kings 24:1', 'Daniel 1:1'],
    { chapter: 1, has: 'Nabuchodonosor, who reigned in Nineve' }
  ),
  RestOfEsther: T(['israel'], 'The days of Esther and Mordecai under the Persian king', 'Shushan, Persia', ['Esther 1:1-3', 'Esther 2:5-7'], {
    chapter: 2,
    has: 'In the second year of the reign of Artexerxes the great',
  }),
  WisdomOfSolomon: T(['israel'], 'Speaks in the voice of king Solomon', 'Jerusalem', ['1 Kings 3:5-12', '2 Chronicles 1:7-12'], {
    chapter: 9,
    has: 'Thou hast chosen me to be a king of thy people',
  }),
  Ecclesiasticus: T(['israel'], 'After the prophets, by a teacher who names himself', 'Jerusalem', ['Proverbs 1:1-7', 'Ecclesiastes 12:9-14'], {
    chapter: 50,
    has: 'Jesus the son of Sirach of Jerusalem',
  }),
  Baruch: T(['israel'], 'The exile, by Jeremiah’s scribe', 'Babylon', ['Jeremiah 36:4', 'Jeremiah 45:1-5', '2 Kings 25:8-11'], {
    chapter: 1,
    has: 'wrote in Babylon',
  }),
  SongOfTheThreeChildren: T(['israel'], 'Inside the furnace, in Nebuchadnezzar’s day', 'Babylon', ['Daniel 3:19-27'], {
    chapter: 1,
    has: 'they walked in the midst of the fire',
  }),
  Susanna: T(['israel'], 'Daniel’s youth in the exile', 'Babylon', ['Daniel 1:1-6', 'Deuteronomy 19:15-19'], {
    chapter: 1,
    has: 'There dwelt a man in Babylon',
  }),
  BelAndTheDragon: T(['israel'], 'Daniel under Cyrus of Persia', 'Babylon', ['Daniel 6:28', 'Isaiah 46:1-7'], {
    chapter: 1,
    has: 'Cyrus of Persia received his kingdom',
  }),
  PrayerOfManasses: T(
    ['israel'],
    'King Manasseh’s captivity; the prayer names no king, and the Word tells of his prayer',
    'Babylon',
    ['2 Chronicles 33:11-13', '2 Chronicles 33:18-19'],
    null
  ),
  '1Maccabees': T(
    ['israel'],
    'Between the Testaments: from Alexander to the cleansing of the temple and after',
    'Judea',
    ['Daniel 8:20-22', 'Daniel 11:2-4', 'John 10:22'],
    { chapter: 1, has: 'Alexander son of Philip, the Macedonian' }
  ),
  '2Maccabees': T(
    ['israel'],
    'Between the Testaments: the same troubles under Antiochus, told a second time',
    'Jerusalem and Judea',
    ['Daniel 8:20-22', 'John 10:22', 'Hebrews 11:35'],
    { chapter: 1, has: 'the Jews that be at Jerusalem and in the land of Judea' }
  ),
  '1Enoch': T(
    ['genesis-6'],
    'The days of Jared, Enoch and Methuselah, before the flood',
    'Mount Hermon and the earth before the flood',
    ['Genesis 5:18-24', 'Genesis 6:1-8', 'Jude 1:14-15', '2 Peter 2:4-5'],
    { chapter: 6, has: 'on the summit of Mount Hermon' }
  ),
  Jasher: T(
    ['creation', 'the-fall', 'genesis-6', 'babel', 'israel'],
    'From the making of man to the days after Joshua',
    'Eden to Canaan',
    ['Genesis 1:26-27', 'Joshua 10:13', '2 Samuel 1:18', 'Joshua 1:1-2'],
    { chapter: 88, has: 'after the death of Moses that the Lord said to Joshua' }
  ),
  Jubilees: T(
    ['creation', 'the-fall', 'genesis-6', 'babel', 'israel'],
    'From creation to Moses on the mount, counted in sevens of years',
    'Eden to Mount Sinai',
    ['Genesis 1:1', 'Exodus 24:12-18', 'Leviticus 25:8-13'],
    { chapter: 1, has: 'the glory of the Lord abode on Mount Sinai' }
  ),
});

export function olderTimeline(file) {
  return OLDER_TIMELINE[file] || null;
}

/** The older books whose events fall in one epoch of the timeline. */
export function olderFilesForEpoch(epochId) {
  return Object.keys(OLDER_TIMELINE).filter((f) => OLDER_TIMELINE[f].epochs.includes(epochId));
}

/** The years set beside one Jubilees verse, or an empty list. */
export function jubileesYears(chapter, verse) {
  return DATES.dates[`${chapter}:${verse}`] || [];
}

// The same events in both counts. `word` picks the spine entry by its opening
// words; `at` is the Jubilees verse whose last date is the event's year.
const SHARED = [
  ['Seth born', '4:7'],
  ['Mahalaleel born', '4:14'],
  ['Jared born', '4:15'],
  ['Enoch born', '4:16'],
  ['Methuselah born', '4:20'],
  ['The flood', '5:23'],
  ['Peleg born', '8:8'],
];

/** Each shared event with the Word's computed year and Jubilees' year. */
export function jubileesBesideTheWord() {
  const spine = annoMundiSpine();
  return SHARED.map(([starts, at]) => {
    const w = spine.find((s) => s.event.startsWith(starts));
    const list = DATES.dates[at] || [];
    const j = Number(list[list.length - 1]);
    if (!w || !Number.isInteger(j)) throw new Error(`older-writings-timeline: no year for ${starts} at Jubilees ${at}`);
    return { event: starts, word: w.am, wordRef: w.ref, jubilees: j, jubileesRef: at, apart: j - w.am };
  });
}
