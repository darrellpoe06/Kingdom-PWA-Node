// @vitest-environment node
// =============================================================================
// The third pile is a worklist, and it is counted (DR-1126)
// =============================================================================
// Darrell, 2026-10-20, reading sov42 on his phone at step 6 of 31, where the
// lesson says of itself: "THIRD PILE, WHAT WE DID NOT CHECK... WE DID NOT READ
// A SINGLE FULL ARTICLE" and "we did not telephone La Roche University, Berea
// College, Hampshire College, Harvard, any legislature or any department, and
// we reproduced none of the numbers." His question: "Why aren't we using the
// research space to do that whenever a lesson needs to?"
//
// MEASURED 2026-10-20 on main 15141ac71. The instrument already exists:
// lesson-sources-witness.mjs has a GitHub runner read every researched figure
// back off its publisher's own page, and it has NO hardcoded lesson -- it is
// keyed by lesson id, so widening it is DATA, not code. It covers ONE lesson.
// Nine lessons admit unchecked material in their own words. Nothing counted
// either side, so the admission read as a confession instead of a worklist.
//
// THIS FILE COUNTS BOTH SIDES AND PINS THE GAP. It does not do the checking --
// that needs a runner with web access, which neither this sandbox nor the NAS
// writer has (lesson-sources-witness.mjs says so in its own header). It makes
// the work visible and shrinking.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  admits, checked, gap, recordIdAt, catalogFiles, LESSON_ID,
} from '../../../scripts/unchecked-claims.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..', '..');

// Measured, not chosen. The gap may SHRINK as figures gain their sources; it
// may never grow without a reader seeing this go red.
//
// 9 -> 10 on 2026-10-20 (DR-1146), and the reason is on the record rather than
// in a wording change. sov45 (no single witness: the office of the critic) is
// built from a Level Up Coding newsletter about Slack's multi-agent security
// system, and the whole subject of the lesson is that a producer may not certify
// its own work -- so the lesson could not quietly omit its own limit. It takes
// the SECOND branch this test's own verdict offers ("say plainly why it cannot
// be checked"): the figures are not checkable from here, because the build asked
// for slack.engineering on 2026-10-20 and the agent proxy answered 403 to the
// CONNECT by policy (recorded in the proxy's own recentRelayFailures). An
// open-web search returned Slack's page title and the three role names, which is
// corroboration at one remove and NOT a figure read back, so no source row was
// written -- a 0-figure row would have made `checked()` count a lesson whose
// figures nobody read, which is the anti-theatre rule in DR-0076 section 3. No
// teaching in sov45 rests on either figure; the two numbers are carried as the
// newsletter's claims and labelled as such on every adult surface.
// re-review: 2026-11-20 -- if slack.engineering becomes reachable from a runner
// with web access, read the two figures back, give sov45 a row in
// lesson-sources.json, and lower this pin to 9.
//
// 10 -> 11 on 2026-10-27 (ll264, the judgment seat and the reward), and the
// reason is on the record rather than in a wording change. The lesson teaches
// the bema from the Word -- Romans 14:10, 2 Corinthians 5:10, 1 Corinthians
// 3:13-15 -- and none of its teaching rests on the unchecked part. The talk it
// was built from ALSO said that this kind of platform was where a city crowned
// its athletes and honoured its soldiers; that is a claim about classical
// civic practice, not about the Word, and the lesson says so in its own text:
// "One honest limit, because we do not relay what we did not check... That may
// well be so, but we did not verify it."
//
// It takes the SECOND branch this test's own verdict offers ("say plainly why
// it cannot be checked"). The claim is not a figure a publisher can hand back,
// so there is nothing for lesson-sources.json to read: it would want a
// scholarly source on the bema at Corinth, and a 0-figure row would make
// `checked()` count a lesson whose figures nobody read, which is the
// anti-theatre rule in DR-0076 section 3. Carrying it as the talk's claim and
// labelling it is the honest handling, and the lesson already does that.
// re-review: 2026-11-27 -- if a runner with web access can read a scholarly
// source on the bema's civic use, either cite it in the lesson and lower this
// pin to 10, or drop the sentence.
// 11 -> 12 on 2026-10-28 (wm9, the cost of staying warm), and the reason is on
// the record rather than in a wording change. The lesson is built from a
// Morning Brew newsletter Darrell forwarded, and its whole teaching is HOW TO
// TREAT a borrowed number: a dated, attributed reading of what one named source
// reported on one named day is a different object from a price spoken as
// current, and the reader leaves with the two questions it reduces to, who said
// it and on what day. It therefore could not quietly omit its own limit, and it
// does not: the adult text AND all four bands name the newsletter, name the day,
// and say plainly that nobody here opened the Energy Information
// Administration's projection, the Food & Water Watch study, the weatherization
// interview or the heating-assistance reporting.
//
// It takes the SECOND branch this test's own verdict offers ("say plainly why it
// cannot be checked"), and the why is specific rather than general. THE SOURCE
// IS AN EMAIL, not a page: the figures reached us inside a newsletter, and a
// newsletter is not a publisher's page a runner can fetch and read a number back
// off, so there is nothing for lesson-sources.json to point at for the
// newsletter itself. Writing a row anyway — or a 0-figure row — would make
// `checked()` count a lesson whose figures nobody read, which is the
// anti-theatre rule in DR-0076 section 3.
//
// What IS checkable, and is owed: the EIA's winter heating-oil projection is
// published on eia.gov, so a runner with web access could read the per-gallon
// figure and the year-on-year change back off the agency's own page, and the
// Food & Water Watch study is likewise published. Neither was reachable from
// this build. No teaching in wm9 rests on either number — the lesson's point
// stands whatever the price turns out to be, which is itself the thing it
// teaches — and every figure is labelled as the newsletter's report on every
// adult surface and in every band.
// re-review: 2026-11-28 -- from a runner with web access, read the EIA
// projection and the Food & Water Watch figure back off their publishers' own
// pages, give wm9 a row in lesson-sources.json, and lower this pin to 11.
//
//
// 1 -> 2 CHECKED on 2026-10-28 (DR-1275). legacy8 is built from a Morning Brew
// edition reporting the Federal Reserve's 2025 Survey of Consumer Finances, so
// its figures have a primary publisher and did not have to stay admitted. The
// GAP does not move: legacy8 arrived carrying disclosures AND left the gap in
// the same change, because it gained a source row rather than an apology.
//
// The road matters more than the row (DR-0108). This sandbox cannot resolve
// federalreserve.gov at all -- not a 403, a DNS refusal -- so the first reading
// of "we cannot check this" was about ONE agent's reach, not the team's. A
// GitHub runner reaches it, and lesson-sources-witness.mjs is keyed by lesson
// id, so widening it was DATA. Three probe runs on a throwaway branch found
// what no amount of reasoning would have: the bulletin is scf26.pdf, not
// scf25.pdf, and it prints dollars in THOUSANDS, so the newsletter's $505,000
// reads back as 504.9. Measured, runs 40765563536 / 40765786504 / 40766904379.
//
// What did NOT read back is on the row's own note and is not smoothed over:
// the $367,000 previous median is absent from the bulletin, and the 37/23
// percent changes are unmatchable as bare two-digit strings, so they are left
// as the newsletter's claims rather than dressed up as verified.
//
// BOTH LANDED THE SAME DAY, and the resolution is not a split difference.
// wm9 took the second branch (its figures arrived inside an email, and an email
// is not a page a runner can read a number back off) so it ADDS to the gap:
// 11 -> 12. legacy8 took the first branch and LEAVES the gap, so it does not
// subtract from wm9's increment -- it was never counted in the 11. Hence
// GAP = 12 with CHECKED_LESSONS = 2, and neither lesson's reasoning is edited
// to suit the other's.
//
// Standing note for wm9's own re-review, now that it is not hypothetical: a
// runner CAN read a publisher's page back -- legacy8 proved it on
// federalreserve.gov the same day, after this sandbox failed even to resolve
// the host. So wm9's "could read the EIA projection" is a method that exists
// and has been exercised, not a hope.
// 2 -> 3 CHECKED on 2026-10-28 (DR-1279), and the GAP does not move. bank9
// (the moat that moves) is built from The Daily Upside edition Darrell
// forwarded to himself with one word on it (Gmail thread 1a1541f1da7acd58),
// and it took the FIRST branch this test's verdict offers: it arrived carrying
// disclosures AND a source row in the same change, so it was never counted in
// the 12.
//
// The road again, and it is the same finding as legacy8's (DR-0108): this
// sandbox cannot reach morganstanley.com at all -- the agent proxy answers 403
// to the CONNECT -- so "its figures arrived inside an email and an email is not
// a page" would have been WRONG here, because the firm publishes its own
// quarterly release and a GitHub runner can read it. Three probe runs on a
// throwaway branch found what no reasoning would have: the press-release URL
// 404s, the release lives at .../shareholder/3q2026.pdf, and the phrasings a
// writer would guess at are not the phrasings it prints -- it says "net new
// assets were $232 billion", never "net new assets of $232 billion".
// Measured, runs 40776657937 / 40777096354 / 40777425081.
//
// What did NOT read back is on the row's own note and is not smoothed over: the
// $81 billion of net new assets a year earlier and the $5.8 billion from stock
// trading are absent from that release, and the nearly 40 percent S&P 500
// top-ten concentration has no row at all because no index document was opened
// for it. A 0-figure row would have made `checked()` count a figure nobody
// read, which is the anti-theatre rule in DR-0076 section 3. Those three stay
// The Daily Upside's report, labelled as such in the adult text and in all four
// bands, and no teaching in bank9 rests on any of them.
//
// wm9's standing note (above) is now exercised twice rather than once: a runner
// CAN read a publisher's page back, proven on federalreserve.gov and again on
// morganstanley.com. Its own re-review on 2026-11-28 should ask the EIA the
// same way.
// 12 -> 13 on 2026-10-28 (dsi15, weighed into named hands), and the reason is on
// the record rather than in a wording change. The lesson is the fifteenth module
// of the Data Systems course, built from the IT Brew edition "The ghost of assets
// past" that Darrell forwarded to himself on 2026-10-06 with one word above the
// body. Its subject is an inventory list that still carries what the house no
// longer has, so a lesson that quietly omitted its own limit would be teaching
// the exact defect it names. It does not: the adult text AND all four bands say
// the newsletter is the only source, that the full article was never opened, and
// that nobody telephoned IT Brew, Ivanti or Saviynt to verify the two
// quotations.
//
// It takes the SECOND branch this test's own verdict offers ("say plainly why it
// cannot be checked"), and the why is NARROWER and firmer than wm9's rather than
// a repeat of it. THERE IS NO FIGURE IN THIS LESSON TO READ BACK. The germane
// item -- the lead story, the only part of that email which is not advertising --
// prints no statistic at all: it is a definition and four causes, carried in two
// named men's attributed words. Every number in that edition belongs to the
// HUMAN Security sponsor copy (an agentic-traffic percentage, two Adobe shopper
// percentages, a conversion multiple) or to a different story's patch-note stat
// ($6 trillion, Bain & Company, on data-centre buildout), and none of it is
// germane or taught (Darrell's standing rule on ads). So lesson-sources.json has
// nothing to point at: a row for dsi15 would necessarily be a 0-figure row, and
// a 0-figure row makes `checked()` count a lesson whose figures nobody read,
// which is the anti-theatre rule in DR-0076 section 3. The lesson says this of
// itself in its own words -- it stakes no statistic, so no figure in it can be
// wrong -- and its teaching rests on Ezra 8, Numbers 4, Exodus 38, 1 Chronicles
// 9 and Luke 15, every span of which was read verbatim off the corpus on disk
// and is read back by the lesson's own pinned test.
//
// THE ROAD WAS TRIED, not assumed shut (DR-0108, the team's reach). Two
// independent attempts to reach the publisher from this build both failed, and
// they failed differently: curl to www.itbrew.com got a 403 to the CONNECT from
// the agent proxy (policy denial, the same shape sov45 recorded for
// slack.engineering), and the open-web fetch answered ENOTFOUND -- the host is
// outside this session's allowed network domains. A GitHub runner reaches hosts
// this sandbox cannot, which legacy8 proved on federalreserve.gov the same day,
// so the road exists. What it has no input for is a PROBE: legacy8's probe runs
// worked because the newsletter printed figures to ask the publisher's page
// about, and here there are none, so there is no candidate `says` string that
// could be written without inventing one.
// re-review: 2026-11-28 -- from a runner with web access, open the full IT Brew
// article. If the body carries a germane figure this module should teach, teach
// it, give dsi15 a row in lesson-sources.json and lower this pin to 12; if the
// article prints no figure either, drop the "did not read the full article"
// clause for an accurate one and lower the pin.
// 13 -> 14 on 2026-10-29 (mgmt9, nobody is coming to define your work), and the
// reason is on the record rather than in a wording change. The lesson is the
// ninth of Management Is Stewardship, built from the SmartBrief for the Higher Ed
// Leader edition of 2026-10-05 that Darrell forwarded to himself on 2026-10-06
// with one word above the body. Its whole subject is a steward who will not act
// until somebody else defines his work, so a lesson that quietly left its own
// edges unstated would be performing the defect it names. It does not: the adult
// text AND all four bands say the newsletter is the only source, that the full
// guest column behind its link was never opened, and that nobody telephoned
// SmartBrief, Riipen or Ms Woody to confirm a line of it.
//
// It takes the SECOND branch this test's own verdict offers ("say plainly why it
// cannot be checked"), and the why is dsi15's, narrowed to this edition. THERE IS
// NO FIGURE IN THIS LESSON TO READ BACK. The germane item -- the single guest
// column, the only part of that issue which is neither another outlet's headline
// nor advertising -- prints no statistic at all: it is a reported remark, a
// question and a claim about the history of a sector. Every number in that
// edition belongs to a DIFFERENT story (a campus gift, a privately funded
// academy, a national housing shortfall) or to the sponsor copy, and none of it
// is germane or taught (Darrell's standing rule on ads). So lesson-sources.json
// has nothing to point at: a row for mgmt9 would necessarily be a 0-figure row,
// and a 0-figure row makes `checked()` count a lesson whose figures nobody read,
// which is the anti-theatre rule in DR-0076 section 3. The lesson says the
// positive half out loud rather than leaving a reader to guess which number is
// soft -- it stakes no figure, so no number in it can be wrong -- and its own
// pinned gate enforces that claim by refusing any currency symbol, percentage or
// magnitude-word figure in any of its five reader texts.
//
// What it stands on instead was read verbatim off the corpus on disk and is read
// back by management-stewardship-mgmt9-verses.test.js: Proverbs 30:24-27,
// 1 Thessalonians 4:11, Ecclesiastes 9:10, Exodus 36:1, 1 Chronicles 25:8,
// 1 Chronicles 12:32, 2 Timothy 2:2, Proverbs 12:24 and 1 Chronicles 22:16 -- 60
// referenced quoted spans, 0 faults, measured by a sweep independent of the
// gate's own pairing. (Two earlier spines were sent back for colliding with
// sibling Real Estate courses -- Exodus 31/35 with maintenance-trades, caught by
// CI, and Proverbs 6 with buying-terms, caught by the new whole-shelf gate. The
// chapters changed; the teaching and the gap reasoning here did not.)
// re-review: 2026-11-29 -- from a runner with web access, open the full guest
// column behind the forward's link. If its body carries a germane figure this
// lesson should teach, teach it, give mgmt9 a row in lesson-sources.json and
// lower this pin to 13; if the column prints no figure either, replace the "did
// not open the full column" clause with an accurate one and lower the pin.
//
// BOTH SIDES OF THIS MERGE WERE RIGHT ABOUT THEMSELVES AND WRONG ABOUT THE
// TOTAL, which is the same shape as the band pin the same day. dsi15 took the
// SECOND branch and ADDS to the gap (12 -> 13). bank9 took the FIRST branch and
// LEAVES the gap, so it does not subtract from dsi15's increment -- it was never
// counted in the 12 -- while raising CHECKED_LESSONS (2 -> 3). So the merged
// answer is GAP = 13 with CHECKED_LESSONS = 3, and neither lesson's reasoning is
// edited to suit the other's. Verified by running scripts/unchecked-claims.mjs on
// the merged tree rather than by adding the two sides together.
//
// MERGED 2026-10-29, AND THE TWO SIDES ARE HELD TO EACH OTHER RATHER THAN ADDED
// UP. bank9 (above) raised CHECKED_LESSONS 2 -> 3 and LEFT the gap at 13,
// because a lesson that gains a source row was never counted in the gap. mgmt9
// took the SECOND branch and ADDS to the gap, and its increment is measured on
// the base it was built on (13 -> 14). On the MERGED tree both are present, so
// the answer is GAP = 14 with CHECKED_LESSONS = 3 -- neither lesson's reasoning
// edited to suit the other's. VERIFIED by running scripts/unchecked-claims.mjs
// on the merged tree, not by arithmetic on the two branches.
// AND IT HAPPENED AGAIN ONE MERGE LATER, 3 -> 4 on 2026-10-29. wm10 (below) and
// bank9 (above) were built in parallel and BOTH wrote CHECKED_LESSONS = 3, each
// correct against the tree it could see and each wrong about the merged total:
// both took the FIRST branch, so the merged count is ll207 + legacy8 + bank9 +
// wm10 = 4. Neither 3 was right, and the number here was NOT arrived at by
// adding the two sides -- it is what scripts/unchecked-claims.mjs printed on the
// merged tree (GAP 13, CHECKED 4, figures 10 / 6 / 5 / 5). The GAP is untouched
// by either, because a lesson that gains a source row was never counted in it.
// 2 -> 3 CHECKED on 2026-10-29 (wm10, the name and the proof; DR-1282). THE GAP
// DOES NOT MOVE, and that is the whole shape of this entry: wm10 arrived carrying
// disclosures AND left the gap untouched in the same change, because it gained a
// source row rather than an apology. It is the first lesson of the three to take
// the FIRST branch on its first commit -- legacy8 did it the same way a day
// earlier, and wm9 and dsi15 both had to take the second.
//
// The road is the reason it was possible (DR-0108). The figures reached us inside
// an email -- which is what made wm9 unable to point lesson-sources.json at
// anything -- but this email is a SPONSOR PLACEMENT, and a sponsor's whole
// purpose is to send the reader to the sponsor's own page. So the publisher page
// exists, it is named in the email, and a runner reaches it: this sandbox gets
// 403 to the CONNECT from the agent proxy for www.kearney.com (policy, the same
// shape DR-1146 recorded for slack.engineering), and a GitHub runner read the
// page in under two seconds. Two probe runs on a throwaway branch found what no
// amount of reasoning would have: the page says "86 percent" and NOT the email's
// "86%", and it carries neither "proven performance" nor "up for grabs" as
// strings, both of which are the email's copy rather than the publisher's.
//
// AND THE LESSON TEACHES THE LIMIT OF ITS OWN ROW, which is why this entry is
// not simply a win. A read-back proves ATTRIBUTION. It proves the publisher
// asserts the figure on its own page, and it proves nothing about whether the
// study is sound, the sample real, or the inference good -- and here the
// publisher is also the party SELLING the report, so the witness is the seller.
// That distinction is the lesson's spine, stated in its adult text and in all
// four bands: we asked the name whether the name said it, and we did not test
// the works.
//
// What did NOT read back is on the row's own note and is not smoothed over: the
// email's "additional 80 minutes a day" is absent from the page, so it stays the
// email's claim, labelled as such on every surface.
//
// MERGED AGAIN 2026-10-29 (mgmt9 onto wm10), and once more the two sides are
// held to each other rather than added up. wm10 took the FIRST branch and raised
// CHECKED_LESSONS to 4 while LEAVING the gap at 13. mgmt9 took the SECOND branch
// and raises the GAP, measured on the base it was built on (13 -> 14). On the
// MERGED tree both are present, so the answer is GAP = 14 with
// CHECKED_LESSONS = 4 -- and neither lesson's reasoning is edited to suit the
// other's. VERIFIED by running scripts/unchecked-claims.mjs on the merged tree,
// never by arithmetic on the two branches.
// 14 -> 15 GAP on 2026-10-29 (sov57, the code can be rebuilt but the register
// cannot; DR-1285). CHECKED does not move. sov57 takes the SECOND branch, and
// the reason is measured rather than asserted. The source is one issue of the
// TLDR newsletter (2026-09-30). Exactly ONE of its items carries a thesis -- a
// four-sentence summary of a piece titled "Data is the application" -- and that
// thesis carries NO FIGURE. Every number in the issue belongs to an
// advertisement (a projected market, a share price, an Azure credit) or to an
// unrelated story (a plan multiplier, a count of advertisers, a browser
// version), so there is no germane figure to stake and none is staked.
//
// THAT CLAIM IS ENFORCED, NOT ASSERTED. sovereign-ai-sov57-verses.test.js refuses
// a currency symbol, a percentage and a number wearing a magnitude word in any of
// the five reader texts, and proves the refusal by planting "$2 billion" and
// "37%" and watching the shapes fire -- the second of which a currency check
// alone would miss. A 0-figure row in lesson-sources.json is forbidden (DR-0076
// section 3) because it would make checked() count a lesson whose figures nobody
// read, so the honest place for sov57 is HERE and not in that file.
//
// THE ROAD WAS TRIED, not assumed shut (DR-0108). The one article worth reading
// is at ma.ttias.be, and the open-web fetch answered ENOTFOUND -- the host is
// outside this session's allowed network domains, which is a measured failure and
// is what all five reader texts tell the reader in their own words rather than a
// polite "we did not read it". No further hosts were tried after the first
// denial. A GitHub runner reaches hosts this sandbox cannot, which wm10 proved on
// www.kearney.com the same day, so the road exists. What it has no input for is a
// PROBE: a row exists to read a FIGURE back off a publisher's page, and this
// lesson stakes none, so there is no candidate `says` string that could be
// written without inventing one.
// re-review: 2026-11-28 -- from a runner with web access, or once ma.ttias.be is
// allowed in the session's network settings, open the full article. If its body
// carries a germane figure this lesson should teach, teach it, give sov57 a row
// and lower this pin to 14; if the article prints no figure either, replace the
// "did not read the article" clause in all five reader texts with an accurate one
// and lower the pin.
//
// MERGED TWICE IN ONE DAY, AND MEASURED BOTH TIMES. sov57 was built against
// main's GAP 13 / CHECKED 3 and wrote 14 / 3; wm10 then landed and raised CHECKED
// to 4, so sov57 re-measured to 14 / 4; mgmt9 then landed and raised the GAP to
// 14, so sov57 re-measured again to 15 / 4. Every one of those three numbers was
// true of a real tree at a real moment, and only the last is true of this one.
// The figures here are what scripts/unchecked-claims.mjs printed on THIS merged
// tree (18 lessons admitting, 102 disclosures, 4 checked, 15 in the gap), never a
// sum of the branches. All three lessons' reasoning is kept in full, none edited
// to suit another (DR-1136).
// 15 -> 16 GAP on 2026-10-29 (sov58, the world that does not drift; DR-1295).
// CHECKED does not move. sov58 takes the SECOND branch, and the reason is
// measured rather than asserted. The source is one issue of a daily technology
// newsletter (2026-10-28). ONE item carries the teaching -- a company's own
// account of an early research version of a world model -- and ONE further item
// is germane, a short reading list of five studies on whether these tools leave
// their users better at their work. NEITHER reached us as anything but a
// newsletter paragraph, and the lesson stakes NO figure: every number in the
// issue (an operating margin, a quarterly revenue, a vendor discount, a
// valuation, a share of surveyed workers, a slowdown measured in a trial)
// arrived second hand inside somebody's summary of somebody else's report.
//
// THE ROAD WAS TRIED TWICE, not assumed shut (DR-0108). The publisher page for
// the world model is at deepmind.google and the one study worth a figure is at
// metr.org. BOTH answered ENOTFOUND -- the hosts are outside this session's
// allowed network domains -- and the tool's own guidance is to stop after a
// second host fails the same way, so no further hosts were tried. That is a
// measured failure, and it is what all five reader texts tell the reader in
// their own words rather than a polite "we did not read it". A GitHub runner
// reaches hosts this sandbox cannot, which wm10 proved on www.kearney.com, so
// the road exists; what it lacks is a candidate `says` string, because this
// lesson stakes no figure and inventing one to probe would be the fabrication
// the row exists to prevent.
//
// THAT CLAIM IS ENFORCED, NOT ASSERTED. sovereign-ai-sov58-verses.test.js
// refuses a currency symbol, a percentage and a number wearing a magnitude word
// in any of the five reader texts, and proves the refusal by planting
// "$2 billion" and "87%" and watching the shapes fire -- the second of which a
// currency check alone would miss. A 0-figure row in lesson-sources.json is
// forbidden (DR-0076 section 3) because it would make checked() count a lesson
// whose figures nobody read, so the honest place for sov58 is HERE.
// re-review: 2026-11-29 -- from a runner with web access, or once those two
// hosts are allowed in the session's network settings, open the publisher page
// and the study. If either carries a germane figure this lesson should teach,
// teach it, give sov58 a row and lower this pin to 15; if neither prints a
// figure the lesson needs, replace the "did not read" clause in all five reader
// texts with an accurate one and lower the pin.
//
// MEASURED ON THIS TREE, never by arithmetic on a branch: scripts/unchecked-
// claims.mjs prints 19 lessons admitting, 119 disclosures, 4 checked, 16 in the
// gap. sov58 contributes 17 of those disclosures, which is the most of any
// lesson in the list, because the limits are carried on the lesson AND all four
// bands rather than once in an adult paragraph.
// 16 -> 17 GAP on 2026-11-03 (sov59, last call -- the clock a seller sets, the
// year he cannot give, and the Now that is Yahweh's own). CHECKED does not move.
// sov59 takes the SECOND branch, and the reason is measured rather than
// asserted. The source is an ADVERTISEMENT -- the whole forward is a sales
// letter for a paid online course, which Darrell sent in under one word,
// Lessons -- and the lesson stakes NO figure. Its two numbers (a twenty-four-
// hour enrollment close and twelve months of access) are the letter's own
// published terms of sale, written out as WORDS in every reader text so that no
// digit does a claim's work, and they are the teaching's subject rather than
// evidence for it.
//
// THE ROAD WAS TRIED THREE TIMES, not assumed shut (DR-0108). WebFetch on the
// publisher's own post URL returned `getaddrinfo ENOTFOUND blog.bytebytego.com`,
// and curl on that host and on the letter's own `substack.com` redirect each
// returned `curl: (56) CONNECT tunnel failed, response 403`. Both hosts are
// outside this session's allowed network domains, and the tool's own guidance is
// to stop after a second host fails the same way, so no further hosts were
// tried. That measured failure is what all five reader texts tell the reader in
// their own words, with the refused number in each, rather than a polite "we did
// not read it". A GitHub runner reaches hosts this sandbox cannot, so the road
// exists; what it lacks is a candidate `says` string, because this lesson stakes
// no figure and inventing one to probe would be the fabrication the row exists
// to prevent.
//
// THAT CLAIM IS ENFORCED, NOT ASSERTED. sovereign-ai-sov59-verses.test.js
// refuses a currency symbol, a percentage and a number wearing a magnitude word
// in any of the five reader texts, and proves the refusal by planting "$499"
// and "90%" into EVERY reader text in turn and watching the shapes fire. A
// 0-figure row in lesson-sources.json is forbidden (DR-0076 section 3) because
// it would make checked() count a lesson whose figures nobody read, so the
// honest place for sov59 is HERE.
// re-review: 2026-12-03 -- from a runner with web access, or once
// blog.bytebytego.com is allowed in the session's network settings, open the
// course page. If it carries a germane figure this lesson should teach, teach
// it, give sov59 a row and lower this pin to 16; if it prints no figure the
// lesson needs, replace the "did not read" clause in all five reader texts with
// an accurate one and lower the pin.
//
// MEASURED ON THIS TREE, never by arithmetic on a branch: scripts/unchecked-
// claims.mjs prints 20 lessons admitting, 124 disclosures, 4 checked, 17 in the
// gap. sov59 contributes 5 of those disclosures, one per reader text, because
// the limit is carried on the lesson AND all four bands rather than once in an
// adult paragraph.
// 17 -> 18 GAP on 2026-11-03 (sov60, the bottleneck was never the typing --
// machines set to distrust each other, and the one who must still give an
// answer). CHECKED does not move. sov60 takes the SECOND branch for the same
// reason sov59 did, measured and not asserted. The source is a daily IT-trade
// NEWSLETTER, forwarded under one word, Lessons -- not a study -- and the
// lesson stakes NO figure at all. The issue prints several (a count of papers,
// a count of proofs, the size of a seasonal retail team, a referral count) and
// every one of them is LEFT IN THE ISSUE: the teaching rests on the SHAPE of
// three plain statements printed there, and the relayed claim about mathematical
// problems is used only because the claim finished travelling while the checking
// was still running, which is a shape and not a number.
//
// THE ROAD WAS TRIED THREE TIMES, not assumed shut (DR-0108):
//   curl https://www.morningbrew.com -> `curl: (56) CONNECT tunnel failed, response 403`
//   curl https://www.itbrew.com     -> `curl: (56) CONNECT tunnel failed, response 403`
//   WebFetch https://www.itbrew.com -> `getaddrinfo ENOTFOUND www.itbrew.com`
// Both hosts are outside this session's allowed network domains, and the tool's
// own guidance is to stop after a second host fails the same way, so no further
// hosts were tried. That measured failure is what all five reader texts tell
// the reader in their own words, with the refused number in each, rather than a
// polite "we did not read it". A GitHub runner reaches hosts this sandbox
// cannot, so the road exists; what it lacks is a candidate `says` string,
// because this lesson stakes no figure and inventing one to probe would be the
// fabrication the row exists to prevent.
//
// THAT CLAIM IS ENFORCED, NOT ASSERTED. sovereign-ai-sov60-verses.test.js
// refuses a currency symbol, a percentage and a number wearing a magnitude word
// in any of the five reader texts, and proves the refusal three ways -- planting
// "$4,000", "94%" and "300 thousand" into EVERY reader text in turn and watching
// each shape fire, the third being one a currency-and-percentage check alone
// would miss. A 0-figure row in lesson-sources.json is forbidden (DR-0076
// section 3) because it would make checked() count a lesson whose figures nobody
// read, so the honest place for sov60 is HERE.
// re-review: 2026-12-03 -- from a runner with web access, or once www.itbrew.com
// is allowed in the session's network settings, open the issue's own page and
// the outside articles its reading list points at. If any carries a germane
// figure this lesson should teach, teach it, give sov60 a row and lower this pin
// to 17; if none prints a figure the lesson needs, replace the "did not read"
// clause in all five reader texts with an accurate one and lower the pin.
//
// MEASURED ON THIS TREE, never by arithmetic on a branch: scripts/unchecked-
// claims.mjs prints 21 lessons admitting, 129 disclosures, 4 checked, 18 in the
// gap. sov60 contributes 5 of those disclosures, one per reader text, because
// the limit is carried on the lesson AND all four bands rather than once in an
// adult paragraph.
//
// 18 -> 19 GAP on 2026-11-04 (sov61, one thing I know: the warrant nobody
// claimed, and the foothold you have to bring yourself; DR-1307). CHECKED does
// NOT move, and that is the honest answer rather than the flattering one.
// sov61 takes the SECOND branch: three roads to the publisher were refused
// (two `CONNECT tunnel failed, response 403`, one `getaddrinfo ENOTFOUND`), so
// no figure is read back, and a 0-figure row in lesson-sources.json is
// forbidden (DR-0076 sec.3) -- a row that reads nothing back would make the
// instrument lie in the direction of comfort. MEASURED ON THIS TREE, never by
// arithmetic on a branch: scripts/unchecked-claims.mjs prints 22 lessons
// admitting, 139 disclosures, 4 checked, 19 in the gap. sov61 contributes 10 of
// those disclosures, because its limit is carried FOUR ways in each of the five
// reader texts -- the publisher's page unread, the writer never telephoned, the
// fetch failure with its refused number, and the children's-safety report never
// read -- rather than once in an adult paragraph.
// 19 -> 20 GAP on 2026-11-04 (sov62, nobody told it to go around: the reward
// that taught it, and the finished task that is not an acquittal; DR-1309).
// CHECKED does NOT move, and the reason is the most uncomfortable one this file
// has recorded so far: the third road OPENED. Two roads were refused with
// `CONNECT tunnel failed, response 403`, and the third -- the maker's own news
// index -- returned HTTP 200 and 348,958 bytes, was read in full, and DID NOT
// CONFIRM THE RELAY: 26 distinct /news/<slug> links, not one naming an incident
// disclosure of the kind the issue describes. So no figure is read back, a
// 0-figure row in lesson-sources.json is forbidden (DR-0076 sec.3), and the
// lesson is unchecked AFTER A SUCCESSFUL READ rather than after a refusal --
// which is said in all five reader texts. MEASURED ON THIS TREE, never by
// arithmetic on a branch: scripts/unchecked-claims.mjs prints 23 lessons
// admitting, 144 disclosures, 4 checked, 20 in the gap. sov62 contributes 5 of
// those disclosures, one per reader text.
// 20 -> 21 GAP on 2026-11-04 (sov63, let fall handfuls on purpose: a standing
// provision is not a crisis measure, and nobody had hired them; DR-1310).
// CHECKED does NOT move, and that is the honest answer rather than the
// flattering one. sov63 takes the SECOND branch, measured and not asserted: the
// source is a daily BUSINESS digest forwarded under one word, Lessons -- not a
// study -- and the lesson stakes NO figure at all. The issue prints a great many
// (a halved running price, a climbing compute rent, a restated revenue, a chip
// index move, an employment share, a graduate-demand claim) and every one of
// them is LEFT IN THE ISSUE: the teaching rests on one speaker's plain ARGUMENT
// about standing policy, which is a shape and not a number, and on the Word.
//
// THE ROAD WAS TRIED THREE TIMES, not assumed shut (DR-0108):
//   curl https://www.thedailyupside.com -> `curl: (56) CONNECT tunnel failed, response 403`
//   curl https://thedailyupside.com     -> `curl: (56) CONNECT tunnel failed, response 403`
//   WebFetch https://www.thedailyupside.com/technology/ais-hardware-software-divide/
//                                       -> `getaddrinfo ENOTFOUND www.thedailyupside.com`
// Both hosts are outside this session's allowed network domains, and the tool's
// own guidance is to stop after a second host fails the same way, so no further
// hosts were tried. That measured failure is what all five reader texts tell the
// reader in their own words, with the refused number in each, rather than a
// polite "we did not read it". A GitHub runner reaches hosts this sandbox
// cannot, so the road exists; what it lacks is a candidate `says` string,
// because this lesson stakes no figure and inventing one to probe would be the
// fabrication the row exists to prevent.
//
// THAT CLAIM IS ENFORCED, NOT ASSERTED. sovereign-ai-sov63-verses.test.js
// refuses a currency symbol, a percentage and a number wearing a magnitude word
// in any of the five reader texts, and proves the refusal three ways -- planting
// "$40", "40%" and "1.2 billion" into EVERY reader text in turn and watching
// each shape fire, the third being one a currency-and-percentage check alone
// would miss. A 0-figure row in lesson-sources.json is forbidden (DR-0076
// section 3) because it would make checked() count a lesson whose figures nobody
// read, so the honest place for sov63 is HERE.
// re-review: 2026-12-04 -- from a runner with web access, or once
// www.thedailyupside.com is allowed in the session's network settings, open the
// issue's own page AND the international body's published transcript and
// forecast tables, which this lesson quotes nobody from and verified nothing of.
// If either carries a germane figure this lesson should teach, teach it, give
// sov63 a row and lower this pin to 20; if neither prints a figure the lesson
// needs, replace the "did not read" clause in all five reader texts with an
// accurate one and lower the pin.
//
// MEASURED ON THIS TREE AFTER THE REBASE onto the main that carries sov62, never
// by arithmetic on a branch: scripts/unchecked-claims.mjs prints 24 lessons
// admitting, 150 disclosures, 4 checked, 21 in the gap. sov63 contributes 5 of
// those disclosures, one per reader text, because the limit is carried on the
// lesson AND all four bands rather than once in an adult paragraph.
//
// 21 -> 22 GAP on 2026-11-05 (ll274, whose silver, whose name; DR-1312).
// CHECKED does not move. ll274 is built from an NPR Up First issue forwarded on
// 2026-10-13 whose two lead items were a dispute over public money spent
// promoting an official and a judicially authorized search of a legislator's
// home. The publisher's page refused three times -- two command-line fetches
// each returned `curl: (56) CONNECT tunnel failed, response 403` and a web
// fetch returned `getaddrinfo ENOTFOUND www.npr.org` -- and every link in the
// forwarded mail is a tracking redirect, so none was followed. So nobody at
// this end read the article, the court filings, the department's full statement
// or the measurement firm's data.
//
// THE LESSON ANSWERS BY STAKING NO FIGURE AT ALL, which is a stronger position
// than a hedge: living-lessons-ll274-whose-silver-whose-name.test.js refuses a
// dollar amount, a magnitude word and a percentage in EVERY one of the five
// reader texts, and requires the refused 403 and the word "unchecked" in each
// of them. It also holds DR-0100's three tiers apart in every band --
// documented stated plainly, alleged named narrowly as alleged, and
// unchecked-by-us said out loud -- so the gap row is the honest placement
// rather than a defect. A 0-figure row in lesson-sources.json is forbidden
// (DR-0076 section 3), so ll274 belongs HERE.
// re-review: 2026-12-04 -- from a runner with web access, or once www.npr.org
// is allowed in the session's network settings, open the issue's own page, the
// filings in the suit it reports, and the department's statement in full. If
// any of them carries a germane figure this lesson should teach, teach it, give
// ll274 a row and lower this pin to 21; if none does, replace the "nobody at
// this end verified" clause in all five reader texts with an accurate one and
// lower the pin.
//
// 22 -> 23 on 2026-11-05 (DR-1315). ll275 is the next lesson out of the same
// Gmail-lesson-intake lane, built from a 1440 Daily Digest forwarded
// 2026-10-20. Its source is a ONE-LINE clickbait link near the foot of the mail
// pointing at a newspaper's science page, and the newspaper's own page refused
// this session twice: curl returned `curl: (56) CONNECT tunnel failed, response
// 403` and the fetch tool returned `Claude Code is unable to fetch from
// www.theguardian.com`. An independent web search found several outlets
// agreeing on the core decision, which the lesson states as FACT, and
// disagreeing with each other on every count of years, which the lesson
// therefore states as open -- so NO reader text carries a figure at all, and a
// 0-figure row in lesson-sources.json is forbidden (DR-0076 section 3). The gap
// row is the honest placement; ll275 belongs HERE, not among the checked.
// re-review: 2026-12-04 -- from a runner with web access, or once
// www.theguardian.com is allowed in the session's network settings, open the
// article and the resolution it reports. If either carries a germane figure
// this lesson should teach, teach it, give ll275 a row and lower this pin to
// 22; if neither does, replace the "we did not read" clauses in all five reader
// texts with an accurate one and lower the pin.
//
// 23 -> 24 on 2026-11-05 (DR-1322). sov66 is the next lesson out of the same
// Gmail-lesson-intake lane, built from a Morning Brew issue forwarded
// 2026-10-22. THREE roads were walked and two refused: curl to the publisher, to
// a security index and to the software's own home each returned `curl: (56)
// CONNECT tunnel failed, response 403`, and the fetch tool returned
// `getaddrinfo ENOTFOUND isc.sans.edu`. The THIRD road, an independent web
// search, WORKED, and it confirmed the date, two defect identifiers, the
// severity grade, the fixed releases and that exploitation preceded the patch --
// all of which the lesson states FLAT. What it did NOT confirm is the share of
// the world's web sites the mail claimed, which is an unverified media estimate,
// and a claim about a government instruction that appeared in exactly one place.
// So NO reader text carries a figure at all -- the lesson's own gate scrubs
// Scripture references, the ISO dates and the quoted error code and then asserts
// that no figure survives, proven to catch six planted shapes -- and a 0-figure
// row in lesson-sources.json is forbidden (DR-0076 section 3). The gap row is
// the honest placement; sov66 belongs HERE, not among the checked.
// re-review: 2026-12-04 -- from a runner with web access, or once isc.sans.edu
// and the publisher's host are allowed in the session's network settings, open
// the advisory and the issue. If the share figure is confirmed by a source that
// measured it rather than by a headline, teach it, give sov66 a row and lower
// this pin to 23; if it is not, replace the UNCHECKED clause in all five reader
// texts with an accurate one and lower the pin.
//
// ll280 (DR-1324) IS THE TWENTY-FIFTH, AND IT BELONGS HERE RATHER THAN AMONG
// THE CHECKED, for a plainer reason than sov66's. Its source is a forwarded
// morning news digest of 2026-10-22 (Gmail thread 1a163ce6aaf1fed5) whose every
// link is a urldefense.com wrapper around a tracking redirect, and NOT ONE was
// followed; no road to the publisher was attempted and none was needed, because
// the lesson teaches the advertisement at the top of the page against the KJV
// corpus on disk and takes nothing else from the issue. So there is no figure in
// it to read back: the lesson carries NO figure at all in any of its five reader
// texts -- its own gate scrubs Scripture references and ISO dates and then
// asserts that none survives, proven to catch five planted shapes -- and a
// 0-figure row in lesson-sources.json is forbidden (DR-0076 section 3). What it
// admits as unchecked it lists item by item in every band: whether any dream
// technique does anything, whether a dream can be remembered or steered on
// demand, the publisher's own pages, every figure printed in the issue, the two
// local items, the research item, and the awards and exhibitions. The gap row is
// the honest placement.
// re-review: 2026-12-05 -- nothing here becomes checkable by gaining network
// access, because the lesson makes no claim about the world that a publisher
// could confirm. If a later build ever teaches a figure from this issue, it
// needs a row and this pin comes back down to 24.
//
// MEASURED ON THIS TREE, never by arithmetic on a branch:
// scripts/unchecked-claims.mjs prints 28 lessons admitting, 166 disclosures,
// 4 checked, 25 in the gap. ll274 contributes 1 of those disclosures, ll275
// contributes 12, sov66 contributes 2, and ll280 contributes 1.
//
// 26 on 2026-11-05: sov67 (the removing of those things that are made, DR-1332)
// joins the gap with 17 disclosures, and it is here by the SECOND route this
// gate offers -- saying plainly why its figures cannot be read back -- rather
// than by neglect. Its facts are Tier 1 and were independently corroborated
// (two CVEs, CVSS v4.0 9.2, unauthenticated RCE, patched 2026-10-21, CISA KEV
// 2026-10-26, and no fix at all for the end-of-life branches, which is the one
// claim its whole teaching turns on and which held from three directions
// including the source notice's own words). But EVERY primary host is refused
// from this container -- `curl: (56) CONNECT tunnel failed, response 403` for
// the agency catalog and the maintainers' changelog, `getaddrinfo ENOTFOUND
// www.cisa.gov` for the advisory -- so no runner here can read a figure back
// off a publisher, which is what a lesson-sources.json row means. Giving it a
// row would assert a read that did not happen. The lesson carries the limit in
// all five reader places with `re-review: 2026-11-12`, and when those hosts are
// allowed its figures get rows and THIS PIN COMES BACK DOWN TO 25. Same shape
// as sov66's two, one week older.
// 27 on 2026-11-09: sov72 (he that answereth a matter before he heareth it,
// DR-1376) joins the gap with 1 disclosure, by the SAME second route this gate
// offers -- saying plainly why its figure cannot be read back -- and not by
// neglect. The lesson already carries the limit in its own reader text, naming
// what was refused: four primary hosts answered `curl: (56) CONNECT tunnel
// failed, response 403` at the gateway and a fifth would not resolve
// (`getaddrinfo ENOTFOUND microsoft.ai`). A lesson-sources.json row means a
// runner read a figure back off a publisher; none did, so a row would assert a
// read that did not happen.
//
// ONE THING THE NOTES ABOVE DO NOT SAY, and it is a Ways question rather than a
// content one (DR-0108: scope to the team's reach, never the agent's). Every
// "cannot be read back" here -- sov67's, sov66's and now sov72's -- was
// measured FROM THIS CONTAINER, whose egress goes through the agent proxy that
// returned those 403s. A GitHub runner has open egress and is road one in
// DR-1159's order, and it has NOT been tried for these figures. So the honest
// statement is narrower than "no runner here can read a figure back": it is
// that this container cannot, and the runner road is untested. Testing it is
// what would lower this pin and the two before it, which is a better answer
// than waiting for hosts to be allowlisted. Not built here, because it is a new
// road and this is a lesson's catch-up merge. `re-review: 2026-11-20` with
// sov67's own 2026-11-12, whichever is read first.
//
// MEASURED ON THIS TREE after merging main, never by arithmetic on a branch:
// the gate itself printed 27 against a pin of 26 and named sov72 as the new
// row, which is how this entry was written rather than from the branch's
// three-day-old CI.
// 2026-11-10 (DR-1402): econ9 admits what it did not check (two source hosts
// unopened from the build) AND gives its figures rows in lesson-sources.json
// (the Fed's 285,000 and 44,900; 1787; 1903), so the gap holds at 27 and the
// read-back side rises to 5, which is the direction this number is meant to go.
// 2026-11-10 (DR-1408): dsi17 admits the Gartner report was not opened (it is
// sold) AND gives its forecast a row read back from the distributing page, so
// the gap holds at 27 and the read-back side rises to 6.
// 2026-11-11 (DR-1425): pm16 RAISES the gap to 28, and the direction is
// deliberate rather than a slip. Its source is an advertisement whose report
// sits behind a form demanding a real person's name, employer and job title, so
// the report was NOT opened -- we do not spend Darrell's identity to fetch a
// vendor's PDF. That is this gate's SECOND remedy ("say plainly why it cannot be
// checked") and not its first: there is no row to add to lesson-sources.json,
// because the lesson asserts NO figure from the report. Its survey of 100+
// retail leaders is quoted nowhere and leaned on nowhere, which is exactly why
// the read-back side does not move with it. A lesson that admits an unread
// source and then relies on none of it is the shape this gap exists to HOLD
// rather than hide -- the alternative, repeating the vendor's numbers and giving
// them a row, would have lowered this count by asserting what we never read.
// 2026-11-12 (DR-1446, DR-1442): sov74 and sov75 RAISE the gap to 30, by the
// SECOND remedy. Both are built from YouTube talks Darrell sent with his own
// point-by-point summaries (Hany Farid and the schools that met the machine;
// Sinead Bovell at SXSW EDU 2025, then his one word, Safely). This build could
// not reach YouTube, so neither talk was watched. A web search confirmed the
// SXSW EDU 2025 session (sov75) on the festival's own pages; for sov74 it
// confirmed only Farid at UC Berkeley and Estonia's programme, not the video. Every reader text says so in its own words and names what
// was NOT checked: the video, the speaker's exact words and minute marks, and
// the research she cites on addiction and cognitive atrophy, which stand as
// her claims. Neither lesson stakes a figure from the talks, so there is no
// row to add to lesson-sources.json (a 0-figure row is forbidden, DR-0076
// section 3). THE ROAD TO LOWER IT NOW EXISTS (DR-1443): the NAS answers the
// Research tab itself and reads a YouTube link's captions from its own
// address. re-review: 2026-11-19 -- send both links through Research; if the
// captions confirm her words, replace the "did not watch" clauses with what
// was read and lower this pin to 28.
// 2026-11-13 (DR-1462, DR-1463, DR-1465): ll302, ll303 and ll305 RAISE the gap
// to 33, by the SECOND remedy, measured on this tree after merging main. The
// three lessons Darrell spoke that day name research this build could not open:
// vatican.va, usccb.org and www.bls.gov all answered getaddrinfo ENOTFOUND from
// the sandbox, so the Catechism's own pages, Burke's writings, Mill's address,
// Fletcher's book and the BLS release page were NOT read, and every reader text
// of the three says so. ll305 states the BLS Q3 2026 medians ($1,040 and $1,394)
// as search results showed them from the release and a news report of it; no
// lesson-sources.json row was written, because no runner has been shown to read
// bls.gov back, and a row the witness cannot read would count a figure nobody
// read back (DR-0076 section 3). ll304 and ll306 make no outside claim and
// their own gates assert they admit nothing. re-review: 2026-11-27 -- read the
// BLS release and the Catechism paragraphs from a runner; if they read back,
// give ll305's medians a row, replace the not-read clauses, and lower this pin.
//
// 33 -> 34 on 2026-11-13 for pm17-can-two-walk-together, by the SECOND remedy
// again. Darrell forwarded a Supply Chain Connect send and lifted ONE item by
// hand above the forward -- 6 Steps to Better CFO-CPO Alignment -- and that
// item was never readable: endeavor.omeclk.com answered getaddrinfo ENOTFOUND
// and www.supplychainconnect.com and www.sourcetoday.com were both refused by
// the proxy with 403 CONNECT. Three roads, three refusals, then stopped. So
// NOT ONE of the six steps is taught, and all five reader places plus the
// bigIdea say the article was not read, with the date. No lesson-sources.json
// row was written for the same reason ll305 has none: no runner has been shown
// to read those hosts back, and a row the witness cannot read would count a
// figure nobody read (DR-0076 section 3). The lesson stands on the Word --
// Amos 3:3, Bezaleel and Ithamar named in consecutive verses, the chest with
// two hands on it -- not on the article, which is why it could be built at all
// with the source shut. re-review: 2026-11-27 -- try those three hosts from a
// runner; if the item reads back, give it a row and lower this pin.
//
// 34 -> 35 on 2026-11-13 for sov81-what-hast-thou-that-thou-didst-not-receive
// (DR-1478), by the SECOND remedy. Darrell forwarded an IT Brew issue
// (Copyright, copyleft; Gmail thread 1a1d0d054cd67ed2) with one word: Lesson.
// The articles behind it were never readable: www.itbrew.com, www.copyright.gov
// and www.php.net answered `curl: (56) CONNECT tunnel failed, response 403`, and
// the law firm's newsroom and copyright.gov again answered getaddrinfo ENOTFOUND
// through the fetch tool. Then stopped. The lesson teaches NO figure from the
// issue: the seventy-percent share, the 2014 date and the finder are named in
// every reader place as the newsletter's account, and a web search's news
// summaries made the finder and the date LESS certain, not more. Its only
// figures are measured on our own repository (1,895 of 2,980 commits; the
// 24-row IP register), which no publisher could read back. So no
// lesson-sources.json row: a row the witness cannot read would count a figure
// nobody read (DR-0076 section 3). re-review: 2026-11-27 -- try those hosts from
// a runner; if the lawyer's interview and a primary account of the PHP fix
// read back, replace the not-checked clauses and lower this pin.
//
// 35 -> 36 on 2026-11-13 for sov82-how-beautiful-are-the-feet (DR-1486), by
// the SECOND remedy. Darrell forwarded a ByteByteGo newsletter (Data Movement
// Strategies In System Design; Gmail thread 1a1885689c5c2ffc) with one word:
// Lesson. The email was a PREVIEW of a paid article -- four paragraphs and nine
// topic headings -- and blog.bytebytego.com and bytebytego.substack.com both
// answered `curl: (56) CONNECT tunnel failed, response 403`. Then stopped. The
// lesson reports NOTHING from the article: no benefit, no advice on choosing,
// no figure. Every figure it states is measured on our own repository (37
// listener files, the 15-second heartbeat, the 5-minute Inbound poll, the
// site checker's measured ~67-minute cadence, the ten unpublished tables, the
// outbox), and each is pinned in sovereign-ai-sov82-verses.test.js against
// the code it came from -- which no publisher could read back. So no
// lesson-sources.json row (DR-0076 section 3). re-review: 2026-11-27 -- try
// those hosts from a runner; if the article reads back, compare its account
// of each strategy with what the lesson teaches and lower this pin.
//
// 36 -> 37 on 2026-11-13 for pm19-let-these-also-first-be-proved (DR-1496), by
// the SECOND remedy. Darrell forwarded WGU's LinkedIn digest IgnitED (Proving
// Readiness in a Changing Job Market; Gmail thread 1a1b17065b1eee52) twice under
// Lesson. The three pieces were read WHOLE from the second forward; what they
// cite was not: www.wgu.edu, www.weforum.org, www.linkedin.com and Craft
// Education's site all answered `CONNECT tunnel failed, response 403`. The
// lesson teaches its figures at their tier and names the reporter in every
// sentence that carries one (pinned in project-management-pm19-verses.test.js):
// the WEF's 39% as an expectation employers gave; WGU's 60 / 73 / 91 / 43 / 76
// percent as WGU reporting its own survey; one unsourced figure left untaught.
// A search index showed the WEF page and WGU's 2026-09-30 press release
// carrying them, but neither page was opened, so no lesson-sources.json row:
// a row the witness cannot read would count a figure nobody read (DR-0076
// section 3). re-review: 2026-11-27 -- try those hosts from a runner; if WGU's
// release and the WEF page read back, give the figures a row and lower this pin.
// 37 -> 38 on 2026-11-18 for sov86-all-the-works-of-this-pattern (DR-1502), by
// the SECOND remedy. Darrell forwarded the TLDR digest of 2026-11-06 (Gmail
// thread 1a1b29d09bf45870) with one word: Lesson. The item taught is the
// digest's three-sentence summary of a profile; the profile was NOT read
// (search listings name The New York Times, 2026-11-05; the repost host
// dnyuz.com did not resolve, ENOTFOUND; no further hosts tried). The lesson
// states NO figure from it and keeps every claim in the reported pile, gated
// in sovereign-ai-sov86-verses.test.js; the household figures it does state
// (the ai-usage ledger, CLAUDE.md, llm-providers.js) are read back there from
// their files, which no publisher could read back. So no lesson-sources.json
// row (DR-0076 section 3). Raised again on the merged tree: main had moved to 37 for pm19, so this
// lesson's raise lands at 38, measured below rather than taken from a side. re-review: 2026-11-27 -- read the
// profile from a runner; if it reads back, compare it with the three
// sentences taught and lower this pin.
// 38 -> 39 on 2026-11-18 for sov87-cleanse-thou-me-from-secret-faults
// (DR-1501), by the SECOND remedy, on main 152cfb3b302 (sov83 landed without
// moving this pin). Darrell forwarded IT Brew's Site unseen (Gmail thread
// 1a1c24a55626cb1c) with one word: Lesson. The email held the lead story's
// opening paragraphs; www.itbrew.com and www.php.net both answered `curl: (56)
// CONNECT tunnel failed, response 403` (control registry.npmjs.org 200). Then
// stopped. A web search's news summaries agree PHP shipped October 2026 fixes
// for two critical A.I.-assisted finds but credit several finders and do not
// confirm 2014, so the finder, the date and the one-volunteer picture are the
// newsletter's account in every reader place, gated. The lesson teaches no
// outside figure: every number it states is measured on our own repository
// (app/package.json, app/package-lock.json, the audit allowlist and guard)
// and pinned in sovereign-ai-sov87-verses.test.js, plus one registry count
// that carries its date. So no lesson-sources.json row (DR-0076 section 3).
// Weeks 84-86 are in flight and may move this pin too: whichever lands after
// another re-derives on the merged tree. re-review: 2026-11-27 -- try those
// hosts from a runner; if the story reads back, replace the not-checked
// clauses and lower this pin.
// Re-measured on the merged tree, 2026-11-18: main held 38 after pm19 and sov86;
// sov87 raises it to 39, never taken from either side of the conflict.
// 39 -> 34 and 6 -> 7 on 2026-11-26 (DR-1689, Darrell: "I'm annoyed by
// lessons saying they didn't research!!!!"). The research was done and the
// lessons now state what the record shows: dsi15, mgmt9, wm9, wm10 and pm-series
// stopped admitting unchecked material (-5); wm9 gained publisher rows (EIA,
// Food & Water Watch via Stateline, DOE, NEADA, Roll Call), so checked is 7.
// 34 -> 35 on 2026-12-08 for sov114-an-open-letter-in-his-hand (DR-1799), by
// the SECOND remedy. The admission is the child band's plain "We did not read
// those": how the sign-in service (GoTrue) and the database's web layer
// (PostgREST) treat a token's alg header inside their own code. That is
// third-party code, not a publisher's figure, so there is nothing for the
// witness to read back and no lesson-sources.json row was written (DR-0076
// section 3). The newsletter's one claim (fixed, versioned algorithms cut
// configuration mistakes) is carried as its report in every reader place; every
// figure the lesson states is measured on our own repository and pinned in
// sovereign-ai-sov114-verses.test.js. re-review: 2027-01-15 -- read how GoTrue
// and PostgREST pin the algorithm; if both are read, replace the clause and
// lower this pin. Weeks 104-113 are in flight and may move this pin too:
// whichever lands later re-derives on the merged tree.
const GAP = 35;
const CHECKED_LESSONS = 7;

describe('both sides of the honesty gap are counted', () => {
  it(`exactly ${GAP} lesson(s) admit unchecked material with no source row`, () => {
    const g = gap();
    if (g.length === GAP) {
      expect(g.length).toBe(GAP);
      return;
    }
    const verdict = g.length > GAP
      ? `${g.length} lessons admit unchecked material with no source row, pinned at ${GAP} -- a NEW one landed. Either give its figures a row in lesson-sources.json so the runner reads them back, or say plainly why it cannot be checked.`
      : `${g.length} lessons, pinned at ${GAP} -- one gained its sources; lower the pin to ${g.length} so the ledger stays true.`;
    expect(g.map((x) => `${x.disclosures} :: ${x.lesson}`).join('\n'), verdict).toBe(`(expected exactly ${GAP})`);
  });

  it(`exactly ${CHECKED_LESSONS} lesson(s) have a figure read back from a publisher`, () => {
    // Pinned in its own right: this is the number that is supposed to RISE, and
    // a silent fall (a lesson's rows deleted) would not move the gap pin alone.
    const c = checked();
    expect(c).toHaveLength(CHECKED_LESSONS);
    expect(c[0].figures).toBeGreaterThan(0);
  });

  it('scans a real corpus, so a pass means something', () => {
    // Anti-theater (DR-0076 section 3): if the walk stopped reading files, the
    // gap would read zero and look like success.
    expect(catalogFiles().length).toBeGreaterThan(50);
    expect(admits().length).toBeGreaterThanOrEqual(gap().length);
    expect(admits().reduce((n, x) => n + x.disclosures, 0)).toBeGreaterThan(50);
  });

  it('the lesson he was reading is on the list, by its own id', () => {
    // sov42 is the three-year-degree lesson on his screen at step 6 of 31.
    expect(gap().map((x) => x.lesson)).toContain('sov42-the-three-year-degree-and-the-work-that-teaches');
  });
});

describe('PROVEN-TO-CATCH: the two record shapes, which is the bug that actually happened', () => {
  // The catalogs hold lessons in TWO forms, and my first count of this read
  // only one of them. It did not fail -- it answered confidently about the
  // WRONG record, attributing sov42's disclosure to the nearest older literal
  // above it and reporting 4 lessons when the answer is 9.
  const TWO_SHAPES = [
    "  { id: 'sov32-the-im-fine-problem', lesson: 'older shape, single quotes' },",
    '  { "id": "sov42-the-three-year-degree", "lesson": "WHAT WE DID NOT CHECK: we did not telephone anybody." }',
  ].join('\n');

  /** The pattern my first pass used: one shape only. */
  const SINGLE_SHAPE_ONLY = /\bid:\s*'([^']{5,})'/g;
  function idAtSingleShape(src, offset) {
    SINGLE_SHAPE_ONLY.lastIndex = 0;
    let id = null;
    for (let m = SINGLE_SHAPE_ONLY.exec(src); m; m = SINGLE_SHAPE_ONLY.exec(src)) {
      if (m.index >= offset) break;
      id = m[1];
    }
    return id;
  }

  it('the disclosure is attributed to the JSON-shaped record that carries it', () => {
    const at = TWO_SHAPES.indexOf('WHAT WE DID NOT CHECK');
    expect(recordIdAt(TWO_SHAPES, at)).toBe('sov42-the-three-year-degree');
  });

  it('and the single-shape pattern blames the record ABOVE it instead', () => {
    const at = TWO_SHAPES.indexOf('WHAT WE DID NOT CHECK');
    expect(idAtSingleShape(TWO_SHAPES, at)).toBe('sov32-the-im-fine-problem');
    // The two genuinely disagree on this input -- that is the whole case.
    expect(recordIdAt(TWO_SHAPES, at)).not.toBe(idAtSingleShape(TWO_SHAPES, at));
  });

  it('both shapes are matched by the id pattern this module uses', () => {
    LESSON_ID.lastIndex = 0;
    const found = [...TWO_SHAPES.matchAll(LESSON_ID)].map((m) => m[1] || m[2]);
    expect(found).toEqual(['sov32-the-im-fine-problem', 'sov42-the-three-year-degree']);
  });

  it('and the real catalogs genuinely contain both shapes, so this is not a fixture-only concern', () => {
    const src = readFileSync(join(REPO, 'app/src/lib/sovereign-ai-class.js'), 'utf8');
    expect(src).toMatch(/\bid:\s*'sov\d+-/);          // the JS literal form
    expect(src).toMatch(/"id"\s*:\s*"sov\d+-/);       // the JSON row form
  });
});

describe('the checking instrument it defers to', () => {
  it('reads every figure back from the publisher, and corrects the LESSON when it fails', () => {
    const witness = readFileSync(join(REPO, 'scripts/lesson-sources-witness.mjs'), 'utf8');
    expect(witness).toMatch(/read back\s*\n?\/\/ from its publisher|publisher's own page/);
    expect(witness).toMatch(/the lesson is corrected, not the\s*\n?\/\/ check/);
  });

  it('and is keyed by lesson id with no lesson hardcoded, so widening it is DATA', () => {
    // The fact that makes the gap above closable at all.
    const witness = readFileSync(join(REPO, 'scripts/lesson-sources-witness.mjs'), 'utf8');
    expect(witness).not.toMatch(/ll207/);
    expect(witness).toMatch(/lesson-sources\.json/);
  });

  it('the research road is NOT that instrument, and says so itself', () => {
    // Vane finds sources; it does not verify them. Using it to "check" a digest
    // would add a remove rather than remove one -- which is the third pile's
    // own complaint about reading somebody's summary of somebody's reporting.
    const road = readFileSync(join(REPO, 'app/src/lib/research.js'), 'utf8');
    expect(road).toMatch(/marks every answer verified:false|verified:false/);
  });
});

describe('SHIP AND SHRINK: a pile that has shrunk may not still claim it is full', () => {
  // Darrell's decision, 2026-10-20, on the question DR-1126 put to him: a
  // digest-built lesson SHIPS with its third pile and the pile shrinks as
  // source rows land. "ship and shrink."
  //
  // That choice has one failure mode blocking does not. A lesson that says "we
  // reproduced none of the numbers" is telling the truth on the day it ships.
  // The moment one of its figures gains a row the runner reads back, the same
  // sentence becomes false in the OTHER direction -- the work was done and the
  // page still confesses it was not. DR-0100: under-claiming a verified truth
  // is as much a failure of truth as over-claiming an unverified one.
  //
  // So the two sides are held to each other: no lesson may both carry a
  // total-denial phrase and have figures read back from a publisher.
  const TOTAL_DENIAL = /reproduced none of the numbers|DID NOT READ A SINGLE FULL ARTICLE/i;

  it('no lesson both denies checking outright and has a source row', () => {
    // Committed at ZERO, not baselined: there is no such lesson today (ll207
    // carries rows and no denial), so this is a floor the shrink cannot cross
    // rather than a debt to work down.
    const haveRows = new Set(checked().map((c) => c.lesson));
    const contradicting = admits()
      .filter((a) => haveRows.has(a.lesson))
      .filter((a) => {
        const src = readFileSync(join(REPO, 'app/src/lib', a.file), 'utf8');
        const at = src.indexOf(a.lesson);
        return TOTAL_DENIAL.test(src.slice(at, at + 60_000));
      });
    expect(contradicting.map((c) => c.lesson)).toEqual([]);
  });

  it('PROVEN-TO-CATCH: the contradiction is detectable, not merely absent', () => {
    // A zero rule nobody can make fail is the anti-theater case (DR-0076 §3).
    // The denial phrase and a source row, in one lesson, is what it looks like.
    const bent = 'We reproduced none of the numbers.';
    expect(TOTAL_DENIAL.test(bent)).toBe(true);
    expect(TOTAL_DENIAL.test('We read the article and quoted the figure.')).toBe(false);
  });

  it('the shrink has somewhere to land: the witness runs on a push to the sources file', () => {
    // What makes "shrink" a real motion rather than an intention -- adding a row
    // for a lesson that already shipped triggers the read-back by itself.
    const wf = readFileSync(join(REPO, '.github/workflows/lesson-sources-witness.yml'), 'utf8');
    expect(wf).toMatch(/app\/src\/lib\/lesson-sources\.json/);
    expect(wf).toMatch(/workflow_dispatch/);
  });
});
