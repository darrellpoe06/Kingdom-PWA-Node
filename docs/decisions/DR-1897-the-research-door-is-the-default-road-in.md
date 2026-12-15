# DR-1897: The Research door is the default road in

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** process
**Area:** `docs/templates/builder-brief.md`, `app/src/lib/research-create.js`, `app/src/components/ResearchSection.jsx`, `.github/workflows/lesson-mail-watch.yml`
**Sent in by:** Darrell, 2026-12-15: submit the information into the Research channel instead of sending through email at all; then: write the Research door record and builder brief line.
**Pairs with:** DR-1202, DR-1353, DR-1443, DR-0312, DR-1814, DR-1360

## Context

Lesson material reaches the house by two roads. One is the Research page in the app: a link or typed words in one box. The other is email, watched every 5 minutes and captured by a cloud session. Both end in the same lesson queue. Nothing said which one is the default.

## What was measured

Read in the code and the records on 2026-12-15:

- The Research page writes one `agent_inbox` row tagged `research` (`ResearchSection.jsx:13`). Research is done first, then a lesson row is filed with the research attached (`research-create.js`, DR-1202).
- A sent link is fetched on the NAS with no runner in the road (DR-1353). The NAS answers its own research items (DR-1443).
- A filed lesson row holds at most 60,000 characters: `MAX_FILED_CHARS = 60000` (`research-create.js:51`). The full text stays on the research item.
- The email road needs Gmail, an app password, a runner on a 5-minute schedule and a cloud session to capture (`lesson-mail-watch.yml`, DR-0312). An emailed lesson reaches the builder as raw text with no research step.
- The Research box is plain text and links. Whether it accepts a file was not confirmed.
- Typed words with no link, sent by the owner, are searched through the house's own search server, so those words leave as a search query.

## Impact

Without a default, the same material can arrive twice, and a lesson can wait on a cloud session that is not running. With the door as the default, a lesson is researched before it is written, shows in the app while it waits, and is counted by the NAS.

## Decision

1. **The Research door is the default road in** for links, pasted articles and pasted newsletters.
2. **Two exceptions stay on email:** a document sent as an attachment, and a private personal teaching (family, work, money), which must not become a search query.
3. **Email is kept, not retired.** Both roads end in the same queue; nothing already sent is lost.
4. **A source longer than 60,000 characters** goes through the door as its link, so the NAS fetches the whole of it; the cap applies to the filed row only.
5. The builder brief carries one line saying so.

## Verification

- The two code facts above are cited by file and line and were read on main at `99f26decf`.
- Not verified: file upload through the door; the share of today's rows that carry a research summary. re-review: 2026-12-29, count lessons by road for the two weeks after this and confirm whether the door accepts a file.
