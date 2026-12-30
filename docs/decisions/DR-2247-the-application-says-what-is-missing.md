# DR-2247: The application is its own page, asks only for what is necessary, and Send says what is missing

**Date:** 2026-12-23
**Status:** Accepted
**Tier:** A (one form's questions and its Send; no table, column, grant or policy)
**Type:** fix
**Area:** `app/src/modules/properties/intake.js`; `app/src/components/PropertiesDoor.jsx` (`ApplyForm`)
**Sent in by:** Darrell, 2026-12-23: "How do we know the mandatory fields holding us up when they are all filled out already?!!!!!!!!!!! Fix it.... also make only what is necessary... don't undermine the process with these kinks". Then: "Says 4 needed... while all are already filled in". Then: "That was it... just didn't notice it". Then: "it needs to literally be at the exact screen so they can start filling it out... when you click on apply, it just drops down below you. Unless you know, you don't know."
**Reserved:** `refs/heads/reserve/dr-2247` on origin.
**Amends:** DR-0902, whose Apply opened the form under the list and scrolled to it. DR-1199 on one point: the previous address and its landlord are asked, no longer mandatory. The current landlord's name, phone and rent stay mandatory, as he asked on 2026-10-21.
**Pairs with:** DR-2214, DR-0330 (a door that reaches nothing is a lie)

## Context

Send sat gray, and the only word was a count at the bottom of the page. The four were the yes/no questions, each showing a dash that reads as an answer.

## What was measured

- 23 answers were mandatory, seven of them a previous address that not everyone has.
- The walk of 2026-12-22 (DR-2214) filled every box, so it could not meet this. A form is walked half filled as well as full.
- His own application arrived with a birth date in 2080.

## Decision

- **The application is a page of its own.** Apply on a home, the texted link and the scanned code all open it: that home's name, then the first box with the cursor in it, and nothing else above. The phone's Back returns to the homes with every answer kept.
- **Nine answers are needed:** first and last name, cell phone, current street and city, and the current landlord's name, phone and rent, and the move-in date. "None" for the landlord also releases the phone and the rent.
- **Those nine come first. Everything else is folded under them** as optional, the background questions included.
- **Send is never gray.** Pressed too soon, it names each missing answer, marks its box in words, goes to the first, and takes a tap to any other.
- **A choice not yet made says "Choose"**, not a dash.
- **A birth date in the future is caught.**
- **The landlord may fill one in for somebody** from the Properties tab; it was held there, with no Send at all.

## Consequences

An application can arrive with the background questions unanswered. An unanswered question is not a "no": the landlord asks it before deciding.

## Verification

- `properties-intake.test.js` pins the nine by name; `properties-door-render.test.jsx` presses Send empty and follows the list to a box.
- In Chromium at 412 px on the night, midnight and light themes: sent empty, sent with half a date, then sent with nine answers and no landlord. It went, with nothing off the side.

## Not done, and why

- **The applicant cannot see where their application stands.** Being built next. `re-review: 2026-12-24`.
