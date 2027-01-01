# DR-2621 — The voice says the names, and reads the page as words

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-0441 (Job is a name), DR-2183 (the name a reader knows), DR-0381 (shouting is not letters), DR-2569 (every word is heard)

## Context

"Why can't we enunciate the words appropriately? I can't understand how we can say Nathaniel and I don't know what you're saying." "It's saying 3 instead of 3rd." "Talk about IT together... it don't even make sense."

## What was measured

- **A person's own voice was handed the raw page in the lesson player.** Every other road turns "3 John 1:5" into "3rd John chapter 1 verse 5" and a heading in capitals into words. That road never did, so "TALK ABOUT IT TOGETHER" was I.T. Two more roads had the same hole: the Bible read in many voices, and the Academy's reader.
- **The older house and phone voices sound names out by letter rules.** Of the 554 Bible names a pronouncing dictionary holds, 177 came out differently: Nathanael "NATH-uh-nayl", Boaz "boze", Silas "SEE-luz". So did "doeth", "liveth" and "hast".
- **The family's voices say the names right from the plain spelling.** Of 22 listened to both ways, respelling did not reliably help and made Boaz worse, so they get none.
- Of 6,828 headings, 62 ended in "US" and were kept as letters. All 62 mean us.

## Decision

1. Every road that speaks hands the voice the spoken form. A test fails if a file does not.
2. The older voices, and only those, get 392 names and old words in letters they say right.
3. "US" in a heading is "us", unless letters that are read as letters follow it.
4. The page, the highlight and every quotation keep each letter.
5. A lesson already saved keeps playing. Its old sound is used only when the voice cannot be reached.

## Impact

Every page that is read aloud, in every voice. Names and old words are said as people say them, and a saved clip is never lost for it.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The lesson player, the page reader, the Bible in voices, the Academy reader, Voice, saved lessons | done |
| Every person | Own voice, twelve family voices, six house voices, the phone's own voice | done |
| Not in the app yet | Rare names in long lists are still sounded out; "testifieth" and words like it are close, not exact | open; re-review: 2027-01-07 |
| What was already there | Every voice, speed, highlight and saved lesson | kept |
| What could be lost | Nothing is removed | done |
| Every road in | A test reads every file that speaks | done |
| When it fails | The old sentence plays, as before | done |
| Who watches it | `the-voice-says-the-names.test.js` sounds out every entry | done |
| Signed in as them | Darrell, listening to the same two lessons | open: Darrell; re-review: 2027-01-02 |

## Verification

Made in his own voice and written down by a listening program that does not turn words into figures. Before: "three John one five", "the rest of U S". After: "Third John chapter one verse five", "the rest of us".
