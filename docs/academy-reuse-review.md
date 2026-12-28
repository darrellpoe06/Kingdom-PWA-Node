# Academy: what was reused from the existing education code (2026-12-27)

The existing education code was read, not changed. Nothing is imported from it and no record or content moved.

| Capability | Decision | Why |
| --- | --- | --- |
| Student dashboard, lesson reader, progress, enrollment | Academy's own | The existing ones are tied to church records and theological content |
| Course catalog | Academy's own | Importing the existing one pulls the whole lesson library into the Academy bundle |
| Quizzes | Built new (0420) | Built for paid courses, graded in the database |
| Certificates and verification | Built new (0420), same overall shape: issued by a database function, public check by code | Needs its own issuer, completion rule and withdrawal |
| Bookmarks and notes | Academy's `academy_notes` | Already there; the shared browser store would let one app crowd out the other |
| Audio narration | Small read-aloud on the device's offline voice | The shared speech engine carries family voices and a family service token |
| Administration | Not built yet | Layout ideas only |

Bundle weight: the Institute screens import about 47 MB of source, mostly lesson text.
