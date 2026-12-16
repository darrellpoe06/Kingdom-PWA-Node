// =============================================================================
// living-lessons-dates — the day each Living Lesson was added to the course
// =============================================================================
// Darrell 2026-09-24, on the lesson list: "There are dates in the lessons maybe
// we should capitalize on that somehow..." — after "There's no way to see the
// list in chronological order?!!!" and "They are numbered!!!!!!!!".
//
// WHERE EACH DATE COMES FROM (DR-0076: a real record, never a guess). No lesson
// object carries a date field, and the course's own lesson log (the comment on
// LIVING_LESSONS_META.weeks) names a day only for L153 onward. So each date
// here is the day the commit that FIRST carried the lesson's id landed in this
// repository (git author date, UTC), read from the full history of
// living-lessons-class.js on 2026-09-24. The short sha beside each line is that
// commit; `git show <sha>` proves it. Where the lesson log names a day that
// differs from the commit day (L153, L164, L189 — each off by one), the log's
// day is kept, because it is the day the course itself recorded.
//
// Measured when written: 191 of 191 lessons dated; in number order the dates
// never go backwards (L1 2026-06-24 ... L192 2026-09-24), so "by number" and
// "by date" agree. L79 did not exist then (the id was never minted).
//
// THE ONE DATE HERE THAT IS NOT A COMMIT DAY, AND WHY (2026-10-14). L79 is the
// exception and is written down rather than smoothed over. Its slot opened on
// 2026-08-14, beside L78 and before L80, and then stayed EMPTY: the text meant
// to fill it sat in PR #1255 on a branch whose catalog held 81 modules against
// main's 238, so the file could never be merged — only the module mined out of
// it, which happened on 2026-10-14. The commit day is therefore 2026-10-14 and
// the course's own slot day is 2026-08-15. The SLOT day is recorded, on the
// same ground the L153/L164/L189 lines stand on: where the course itself
// recorded a day, the course's day is kept. It also keeps the product claim
// true — living-lessons-order.test.jsx asserts that in number order the days
// never go backwards, which is what lets the app offer "By number, oldest
// first" as one order instead of two. Read this line as the slot, not the
// commit; the commit is in the history and in the lesson's own banner.
//
// A NEW LESSON JOINS AT BIRTH (DR-0621): living-lessons-order.test.jsx fails
// when a lesson in LIVING_LESSONS_MODULES has no line here, or when its date
// would put it before a lower-numbered lesson. Add the line with the lesson.
// =============================================================================

export const LIVING_LESSONS_ADDED = {
  'll1-the-perfect-yahweh-expects': '2026-06-24', // commit 7f596121
  'll2-the-energy-you-were-given': '2026-07-04', // commit 55baab53
  'll3-bodybuilding-christ': '2026-07-04', // commit 55baab53
  'll4-dying-to-live': '2026-07-04', // commit 55baab53
  'll5-take-no-thought-for-tomorrow': '2026-07-04', // commit 55baab53
  'll6-think-on-these-things': '2026-07-04', // commit 55baab53
  'll7-let-peace-be-the-umpire': '2026-07-04', // commit 55baab53
  'll8-not-by-might-a-new-body-coming': '2026-07-04', // commit 55baab53
  'll9-the-lord-looks-on-the-heart': '2026-07-04', // commit 55baab53
  'll10-strength-and-honour-are-her-clothing': '2026-07-04', // commit 55baab53
  'll11-fearfully-and-wonderfully-made': '2026-07-04', // commit 55baab53
  'll12-if-one-member-suffers': '2026-07-04', // commit 55baab53
  'll13-a-sound-mind': '2026-07-04', // commit 55baab53
  'll14-ten-healed-one-whole': '2026-07-10', // commit 7db70d49
  'll15-seasoned-with-salt': '2026-07-10', // commit daad4f35
  'll16-rule-your-spirit-repair-the-bond': '2026-07-10', // commit e44893aa
  'll17-taste-and-see': '2026-07-10', // commit 29a1f3cc
  'll18-the-flinch-comes-first': '2026-07-11', // commit 2252af2b
  'll19-not-ignorant-of-his-devices': '2026-07-11', // commit 95b8c832
  'll20-the-ladder-and-the-door': '2026-07-11', // commit 3d352116
  'll21-hidden-vs-known': '2026-07-11', // commit 8257346b
  'll22-goshen-and-the-watch': '2026-07-11', // commit 3646568b
  'll23-the-blessed-hope': '2026-07-11', // commit 6d59fea5
  'll24-yahweh-is-the-only-way': '2026-07-11', // commit 121d780a
  'll25-the-threshold-and-the-two-patterns': '2026-07-11', // commit 30b9088b
  'll26-how-the-king-knows-his-kings': '2026-07-11', // commit afbd29fe
  'll27-the-god-who-documents-his-grief': '2026-07-11', // commit de3135b9
  'll28-prove-all-things': '2026-07-15', // commit 3be8ae33
  'll29-the-unseen-realm-and-the-nations': '2026-07-15', // commit 0b196808
  'll30-the-whole-story-yahweh-and-humanity': '2026-07-15', // commit 0b196808
  'll31-the-best-way-preferred-accepted-natural-against': '2026-07-15', // commit fb1f9da3
  'll32-salt-light-and-anchor-the-church-in-the-city': '2026-07-17', // commit c7f0c9ad
  'll33-from-good-intentions-to-lasting-impact': '2026-07-17', // commit c7f0c9ad
  'll34-the-tower-the-race-and-the-sovereign': '2026-07-17', // commit f9d33f84
  'll35-sovereign-and-small': '2026-07-17', // commit 2cbc6cef
  'll36-fruit-root-and-the-empty-house': '2026-07-18', // commit fda344a9
  'll37-one-blood-truth-over-the-debate': '2026-07-18', // commit 5a5088f3
  'll38-become-the-message-tactics-to-essence': '2026-07-18', // commit 5a5088f3
  'll39-roots-lead-to-the-king-hidden-jerusalem': '2026-07-18', // commit 75daa247
  'll40-the-thread-did-not-snap-remnant': '2026-07-18', // commit 7dbbb45b
  'll41-truth-with-a-capital-t': '2026-07-18', // commit 80329836
  'll42-keep-the-adversary-out-of-the-music': '2026-07-19', // commit 5fadff85
  'll43-the-war-is-for-the-mind': '2026-07-19', // commit 1b361be1
  'll44-safe-to-speak-psychological-safety': '2026-07-20', // commit e31a45be
  'll45-give-honour-where-it-is-due-recognition-and-equity': '2026-07-20', // commit 2da82b2b
  'll46-ye-fathers-provoke-to-good-works': '2026-07-20', // commit 3d428728
  'll47-navigating-the-age-faith-critical-thinking-identity': '2026-07-21', // commit f7610642
  'll48-world-class-as-unto-the-lord-work-ownership-resilience': '2026-07-21', // commit 682140f2
  'll49-mastery-without-manipulation-lifes-task-envy-sober-mind': '2026-07-21', // commit 137a6b77
  'll50-the-mind-of-christ-thinking-yahwehs-thoughts-proven-in-works': '2026-07-21', // commit 44c61190
  'll51-the-mind-of-christ-situationally-how-scripture-addresses-each-person': '2026-07-21', // commit 64e58c0a
  'll52-how-a-lie-gets-wired-in-neuroplasticity-memory-and-the-mind-of-christ': '2026-07-21', // commit 4e34c13e
  'll53-the-emotional-cycles-of-brain-and-body-stewarding-feeling-by-the-renewed-mind': '2026-07-21', // commit 4e34c13e
  'll54-the-same-word-different-soil-the-parable-of-the-sower': '2026-07-21', // commit bc4feeb8
  'll55-the-connector-not-the-expert-the-body-that-works-together': '2026-07-21', // commit bc4feeb8
  'll56-the-person-of-the-holy-spirit-seek-the-deliverer-not-deliverance': '2026-07-21', // commit bc4feeb8
  'll57-power-to-tread-the-authority-he-gave-and-the-better-joy': '2026-07-25', // commit 297dbf03
  'll58-the-wind-you-can-hear-perceiving-the-holy-spirit': '2026-07-27', // commit 76c25222
  'll59-not-by-measure-all-of-him-from-day-one': '2026-07-27', // commit a2bd4628
  'll60-fearfully-and-wonderfully-maintained-thyroid-hair-temple': '2026-07-27', // commit b8235da2
  'll61-the-audit-fruit-not-photographs-accountable-shepherds': '2026-07-27', // commit fda0a5d1
  'll62-the-age-of-counterfeits-meekness-over-manipulation': '2026-07-27', // commit b20f5208
  'll63-the-family-in-the-field-offense-defense-why-yahweh-allows': '2026-07-28', // commit 8c0c98bb
  'll64-as-thy-soul-prospereth-spirit-soul-and-the-will': '2026-07-29', // commit 1ef7b8d8
  'll65-processed-for-righteousness-works-words-and-the-verdict': '2026-07-29', // commit 88784b3f
  'll66-watch-and-pray-the-secret-place-and-the-predators-within': '2026-07-29', // commit 88784b3f
  'll67-made-in-his-image-we-make-why-ai-is-not-a-soul': '2026-07-29', // commit 88784b3f
  'll68-out-of-the-way-consecration-and-the-broken-bread': '2026-07-30', // commit 11c404e5
  'll69-faithful-over-a-few-things-stewardship-and-increase': '2026-07-30', // commit 2af2e4f1
  'll70-the-bridegrooms-answer-only-the-father-names-the-day': '2026-07-31', // commit 355c7009
  'll71-the-two-gates-and-the-father-of-the-fatherless': '2026-08-04', // commit 1d041725
  'll72-the-berean-foundation': '2026-08-04', // commit ae759c3a
  'll73-the-house-of-el-and-the-only-saviour': '2026-08-10', // commit f9aea556
  'll74-church-hurt-the-counterfeit-comfort-and-the-blood': '2026-08-11', // commit 9be0cfa9
  'll75-the-greater-yeshua': '2026-08-11', // commit e882d3cd
  'll76-the-sky-the-speculation-and-the-test-that-works': '2026-08-11', // commit e882d3cd
  'll77-the-king-over-the-children-of-pride': '2026-08-14', // commit ee27ff39
  'll78-the-snare-of-the-fear-of-man': '2026-08-15', // commit 8abbde4a
  // The slot day, not the commit day — see the note at the head of this file.
  'll79-justice-and-righteousness-travel-together': '2026-08-15', // slot 2026-08-14/15; mined out of #1255 and committed 2026-10-14
  'll80-the-four-warnings-of-a-hardening-heart': '2026-08-18', // commit 51ae4738
  'll81-tongues-weighed-word-first': '2026-08-18', // commit 51ae4738
  'll82-love-fulfils-the-law-wake-up-and-get-dressed': '2026-08-20', // commit 0015c6cb
  'll83-keep-thy-heart-the-conditions-of-growth': '2026-08-21', // commit 3535fd29
  'll84-blessed-and-highly-favored-before-during-after-time': '2026-08-24', // commit 506b5ab7
  'll85-the-kings-code-sheep-hear-goats-of-the-world-lost': '2026-08-24', // commit ed765c1a
  'll86-luke-research-meets-inspiration-son-of-man-for-all': '2026-08-25', // commit 26ea2781
  'll87-two-ways-two-wisdoms-how-the-word-makes-whole': '2026-08-25', // commit 26ea2781
  'll88-four-soils-heart-conditions-and-the-kings-eternal-program': '2026-08-25', // commit 26ea2781
  'll89-the-most-hated-verse-wilful-sin-the-one-sacrifice-the-advocate': '2026-08-25', // commit bb8bf3f6
  'll90-no-respecter-of-persons-the-image-the-unrighteous-decree-and-the-judge': '2026-08-28', // commit ad166541
  'll91-the-authors-own-code-searched-out-to-guard-his-image': '2026-08-28', // commit c3fd982b
  'll92-yahweh-standardized-love-obedience-deeds-thoughts-and-the-temple-kingdom': '2026-08-28', // commit dd1a4aba
  'll93-come-let-us-reason-truth-in-any-language-the-mind-rewired-real': '2026-08-28', // commit dd1a4aba
  'll94-lord-of-hosts-the-two-ways-sealed-in-time-and-the-mind-of-christ': '2026-08-28', // commit 2008be39
  'll95-know-the-state-of-thy-flocks-best-buy-and-the-fickle-rally': '2026-08-28', // commit 2bc949a4
  'll96-doers-of-the-word-competence-by-doing-and-the-minds-tactics-daily': '2026-08-28', // commit 12d8e9aa
  'll97-a-just-weight-for-work-money-and-words-faithful-service-and-verifying-every-claim': '2026-08-29', // commit 7fa34e4d
  'll98-the-just-judge-equal-justice-and-a-just-weight-for-the-numbers': '2026-08-29', // commit c7ca9949
  'll99-watch-and-be-ready-no-date-setting-and-a-sober-word-on-ai-and-prophecy': '2026-08-29', // commit ecbd18e9
  'll100-guard-the-little-ones-children-the-millstone-and-mastery-over-the-tools': '2026-08-29', // commit adff1f64
  'll101-the-real-champion-action-not-theory-die-once-live-forever-and-the-mind-of-christ': '2026-08-29', // commit 069a9e29
  'll102-bold-as-a-lion-boldness-from-righteousness-not-bravado-no-fear': '2026-08-29', // commit 6718521e
  'll103-his-kings-reigning-under-the-king-of-kings-two-paths-wealth-and-souls': '2026-08-30', // commit b29f3e5f
  'll104-study-your-ways-how-yahweh-weighs-love-the-deterministic-standard-two-ways-and-the-word': '2026-08-30', // commit c2d6cf2b
  'll105-doing-the-word-rewires-you-daily-intake-the-deep-heart-and-experiential-over-theoretical': '2026-08-30', // commit 3d6bd991
  'll106-wise-as-serpents-harmless-as-doves-know-the-enemy-deny-the-flesh-and-the-one-way': '2026-08-30', // commit 10455ce9
  'll107-what-the-word-gives-love-truth-light-knowledge-and-how-we-receive-it-vs-the-enemy': '2026-08-30', // commit b755da4b
  'll108-why-we-name-him-low-the-typography-of-a-defeated-enemy': '2026-08-30', // commit a25314f5
  'll109-how-we-know-yahwehs-love-taste-see-hear-touch-experienced-at-every-age': '2026-08-30', // commit 90185250
  'll110-wolf-vs-lion-the-enemys-two-tactics-and-the-one-shepherd': '2026-08-30', // commit 90185250
  'll111-the-just-weight-yahwehs-unchanging-measure-vs-the-worlds-shifting-standard': '2026-08-30', // commit b54481af
  'll112-foxes-wolves-and-bears-the-enemys-graded-beasts-and-how-yahwehs-servants-win': '2026-08-31', // commit b5c5bed5
  'll113-the-spirit-is-willing-but-the-flesh-is-weak-telling-them-apart-ruling-your-spirit-and-yahwehs-long-work': '2026-08-31', // commit d44e29ab
  'll114-what-makes-having-you-better-covenant-not-contract-and-the-value-a-paycheck-cannot-cover': '2026-09-02', // commit 3783bb3c
  'll115-meek-and-quiet-strength-the-ornament-of-great-price-and-why-jael-is-not-the-blueprint': '2026-09-02', // commit 125a3071
  'll116-the-thirty-day-experiment-action-produces-information-and-the-grace-that-met-a-pretender': '2026-09-02', // commit 996b1327
  'll117-no-two-children-grow-up-in-the-same-house-why-siblings-differ-and-the-one-parent-who-is-the-same': '2026-09-03', // commit a8b75a2d
  'll118-ninety-seven-percent-testing-a-viral-number-against-the-word-and-the-real-research': '2026-09-03', // commit 22281c41
  'll119-abstention-if-i-am-an-option-do-not-pick-me-and-the-choosing-settled-before-there-was-a-list': '2026-09-03', // commit 014c708f
  'll120-it-is-written-keep-the-policy-in-your-pocket-advocacy-from-the-written-word-and-a-just-weight': '2026-09-03', // commit 014c708f
  'll121-know-your-own-post-her-provision-her-guard-and-the-beam-in-the-pointing-eye': '2026-09-03', // commit 9b64fb06
  'll122-does-she-feel-like-your-favorite-person-preferring-one-another-and-the-first-works': '2026-09-03', // commit 9b64fb06
  'll123-would-you-sign-that-contract-the-answer-the-qualification-and-the-manner-that-forfeited-it': '2026-09-03', // commit 9b64fb06
  'll124-equipped-to-win-the-hour-you-are-losing-the-word-again-and-the-man-who-did-not-want-the-job': '2026-09-03', // commit 56f99703
  'll125-rules-of-engagement-the-warfare-the-word-authorizes-the-open-doors-it-closes-and-where-it-stops': '2026-09-05', // commit f1a15d1c
  'll126-feelings-are-fruit-not-root-belief-the-renewed-mind-and-declarations-bounded-by-his-word': '2026-09-05', // commit f1a15d1c
  'll127-the-firsts-what-yahweh-did-in-each-century-that-had-never-been-done-before': '2026-09-05', // commit 0e68ae7f
  'll128-the-prudent-man-studies-systematic-analysis-the-ways-that-protect-and-seeing-him-while-blind': '2026-09-06', // commit aba958bf
  'll129-you-have-a-destiny-the-giver-the-window-covenant-authority-the-heart-of-flesh-and-the-me-that-has-to-die': '2026-09-06', // commit 3397d8d3
  'll130-three-days-and-three-nights-what-he-did-in-the-place-of-the-dead-and-why-the-devil-is-defeated-but-not-destroyed': '2026-09-07', // commit 28b555f2
  'll131-joy-is-not-happiness-three-days-one-strength-and-the-word-as-the-code-that-runs-each-of-them': '2026-09-08', // commit 1afc4e54
  'll132-the-whole-salvation-plan-inside-genesis-alone-and-the-godhead-at-war-with-the-enemies-from-the-first-pages': '2026-09-08', // commit 9c730847
  'll133-how-to-see-the-whole-torah-at-once-the-twelve-patterns-and-the-two-questions-that-opened-them': '2026-09-08', // commit 508c299b
  'll134-divers-weights-when-the-question-keeps-moving-the-record-that-stands-and-the-better-assignment': '2026-09-08', // commit bc0435dc
  'll135-they-called-every-one-of-them-george-the-name-they-took-the-porter-at-the-door-and-the-wage-yahweh-legislated': '2026-09-08', // commit b9ff84f4
  'll136-touched-with-the-feeling-the-high-priest-who-felt-the-whole-weight-and-why-his-judgment-never-needed-your-experience-to-be-true': '2026-09-08', // commit 5c904eba
  'll137-look-and-live-the-serpent-on-the-pole-the-son-lifted-up-and-why-believing-him-over-the-liar-is-the-whole-cure': '2026-09-09', // commit 71dff750
  'll138-exercised-senses-why-perception-is-grown-not-withheld-the-tests-that-train-the-eye-and-what-comes-after-your-ways-align-with-the-word': '2026-09-09', // commit 71dff750
  'll139-the-sceptre-of-judah-who-judah-is-why-judah-still-matters-until-the-end-and-who-shiloh-is': '2026-09-09', // commit b5454738
  'll140-the-people-of-judah-and-the-people-of-the-way-who-they-are-where-they-are-and-whom-to-listen-to': '2026-09-09', // commit e3748c5f
  'll141-separate-and-connect-working-through-issues-studying-to-be-approved-tempted-versus-tried-and-how-we-handle-each-other-and-enemies': '2026-09-12', // commit 768cb81b
  'll142-it-is-written-again-the-clause-that-gets-left-out-and-the-name-that-gets-put-on-it': '2026-09-12', // commit 26811402
  'll143-yahwehs-will-be-done-on-earth-the-guaranteed-outcome-the-release-and-the-system-we-can-build': '2026-09-12', // commit 09db5dd6
  'll144-a-false-balance-capable-hands-and-the-capital-they-were-never-given': '2026-09-13', // commit 5baa97ff
  'll145-i-will-not-go-out-free-the-bondservant-the-price-and-the-ear-at-the-door': '2026-09-13', // commit e18e1b86
  'll146-he-said-it-first-what-it-sounds-like-when-yahweh-tells-you-how-he-feels': '2026-09-13', // commit 520e866d
  'll147-the-due-he-is-owed-every-place-the-word-shows-jesus-worshipped-and-the-one-thing-that-never-happens': '2026-09-13', // commit ed99b30c
  'll148-remember-is-a-verb-what-the-word-says-about-his-knowing-his-withholding-and-the-sea': '2026-09-13', // commit ed99b30c
  'll149-cultural-competency-the-same-word-in-three-mouths-and-the-man-nobody-believed': '2026-09-13', // commit ce533569
  'll150-how-can-the-son-not-know-what-the-father-knows': '2026-09-14', // commit e081996c
  'll151-the-tongue-death-and-life-in-a-little-member-and-the-knowledge-that-governs-it': '2026-09-14', // commit 84f3669e
  'll152-crying-because-of-all-the-dying-slow-and-vicious-but-yahweh': '2026-09-14', // commit 7a9c7dd2
  'll153-precept-upon-precept-the-voice-that-programs-the-world': '2026-09-15', // log (commit 2026-09-14) 0fda3068
  'll154-why-do-we-have-to-pay-for-our-fathers-sins-we-dont-and-it-needs-what-we-do-here': '2026-09-15', // commit bd1ae54f
  'll155-yahweh-his-name-and-why-this-house-says-it': '2026-09-15', // commit bdca9645
  'll156-teach-yourself-anything-qualitative-and-quantitative-analysis-loving-yahweh-while-you-do-it': '2026-09-15', // commit bdca9645
  'll157-what-is-love-in-depth-and-in-range-action-based-word-first': '2026-09-15', // commit bdca9645
  'll158-how-the-worlds-were-made-the-whole-process-for-a-child-word-based-on-the-word': '2026-09-15', // commit 019c6241
  'll159-we-are-all-children-of-yahweh-no-matter-how-old-for-ever-children-to-him': '2026-09-15', // commit 019c6241
  'll160-pride-is-not-worth-him-and-is-ego-pride-or-something-else': '2026-09-15', // commit 019c6241
  'll161-one-source-of-truth-his-voice-in-his-word-be-still-be-engrafted-build-each-other': '2026-09-15', // commit 019c6241
  'll162-do-not-take-a-death-so-personal-that-you-undermine-your-way-home-let-him-be-him': '2026-09-15', // commit 019c6241
  'll163-the-build-we-are-going-for-and-why-according-to-the-word-a-school-yahweh-first': '2026-09-15', // commit c6e15073
  'll164-our-voice-builds-as-his-voice-created-rigorous-questions-to-the-one-perfect-truth-becoming-like-our-father': '2026-09-15', // log (commit 2026-09-16) b91cab53
  'll165-i-always-had-love-gratitude-measured-against-a-real-lack-and-suffering-with-him-before-reigning-with-him': '2026-09-17', // commit 7d318655
  'll166-life-is-disrespectful-so-think-on-these-things-self-against-the-servant-king-and-the-one-who-bought-you-twice': '2026-09-17', // commit 6bd5254b
  'll167-be-a-g-about-it-execute-the-fourteen-love-verbs-high-or-low-because-it-is-not-about-how-you-feel': '2026-09-17', // commit f4f833f8
  'll168-the-king-through-the-warriors-lens-before-the-foundation-the-third-dimension-he-spoke-and-the-name-written-on-his-thigh': '2026-09-17', // commit 57033d99
  'll169-pour-it-out-every-seat-worked-feed-my-sheep-and-be-the-best-in-this-too': '2026-09-17', // commit 1ead3c1d
  'll170-through-the-eyes-of-the-people-closest-to-him-and-the-history-pulled-out': '2026-09-17', // commit d6a08532
  'll171-trend-it-against-the-shoreline-points-setpoints-and-the-trends-of-our-lives': '2026-09-17', // commit c8acc097
  'll172-the-spirit-of-your-mind-dust-breath-and-the-one-who-inhabits-eternity': '2026-09-18', // commit f1140012
  'll173-humility-is-the-strength-no-shame-and-feelings-that-arrive-late': '2026-09-18', // commit d3471662
  'll174-the-levels-of-disrespect-and-the-gap-between-what-he-means-and-what-we-say': '2026-09-18', // commit b303dfaa
  'll175-true-love-starts-with-an-act-and-a-sound-mind-and-feelings-come-after-the-test': '2026-09-18', // commit d24fa9fc
  'll176-faith-is-the-substance-and-the-evidence-and-he-made-me-then-died-for-me': '2026-09-18', // commit 327b12d0
  'll177-two-minds-and-the-one-you-feed-is-the-one-that-runs-you': '2026-09-18', // commit 327b12d0
  'll178-terms-change-not-the-need-a-renamed-problem-is-not-a-fixed-one': '2026-09-18', // commit 86fc391c
  'll179-heartfelt-the-heart-is-the-deep-mind-and-what-heartfelt-actually-claims': '2026-09-19', // commit 58f4ce79
  'll180-he-giveth-thee-power-to-get-wealth': '2026-09-19', // commit 7970c275
  'll181-run-it-through-the-word-the-two-minds-and-the-song-she-could-not-sing': '2026-09-19', // commit 78390433
  'll182-two-witnesses-jesus-counted-them-himself': '2026-09-19', // commit 78390433
  'll183-realign-my-eyes-your-type-was-trained': '2026-09-19', // commit 78390433
  'll184-he-sings-yahweh-over-you-jesus-in-the-midst-of-you': '2026-09-19', // commit 78390433
  'll185-knowledge-was-never-the-savior': '2026-09-19', // commit ad862bc1
  'll186-glory-to-glory-one-letter-holds-both-sides': '2026-09-19', // commit 5d82a772
  'll187-the-unreasonable-standard-and-the-honest-error-log': '2026-09-19', // commit 5d82a772
  'll188-the-acceptable-year-and-the-whole-counsel': '2026-09-19', // commit 5d82a772
  'll189-follow-the-leader-the-shepherd-of-our-souls': '2026-09-19', // log (commit 2026-09-20) 26662721
  'll190-were-the-parables-real-the-one-who-made-the-ages-told-them': '2026-09-23', // commit 2a5a9bf9
  'll191-who-he-said-he-was-every-hearer-every-situation-and-the-keys-of-hell-and-of-death': '2026-09-24', // commit 0c8ebcbd
  'll192-two-hours-became-six-the-pattern-the-yea-the-inspection-and-the-faithful-man': '2026-09-24', // commit 806b6c63
  'll193-what-it-costs-to-keep-your-soul-the-morsel-the-son-the-snare-and-the-finished-work': '2026-09-24', // added with the lesson (DR-0642); the day it was sent and authored
  'll194-i-am-who-he-said-he-was-every-hearer-all-of-them': '2026-09-24', // branch claude/lesson-every-hearer-all-of-them (DR-0646)
  'll195-how-yahweh-keeps-his-word-the-promise-the-test-and-the-open-record': '2026-09-24', // added with the lesson (DR-0643)
  'll196-i-am-what-the-rest-of-the-word-tells-about-him-every-occasion-the-rule-left-out': '2026-09-29', // added with the lesson (DR-0661); the day it was asked for and authored
  'll197-think-soberly-overlooked-promoted-by-him-and-the-hands-that-build-the-house': '2026-09-29', // added with the lesson (DR-0663); spoken 2026-09-25, typed 2026-09-28; revised to answer his questions of 2026-09-29 (DR-0676)
  'll198-the-goldilocks-zone-of-curiosity-what-he-hides-the-gap-he-shows-and-the-question-that-matters': '2026-09-29', // added with the lesson (DR-0680); forwarded from his inbox with Lesson on top and authored the same day
  'll199-faith-in-good-faith-no-false-witness-the-real-question-and-the-word-that-answers': '2026-09-29', // added with the lesson (DR-0681); from Darrell's forwarded Big Think email of 2026-09-29
  'll200-how-did-they-know-the-record-they-read-the-son-of-david-the-colt-and-the-books-the-word-names': '2026-09-29', // added with the lesson (DR-0684); spoken into Thinking Space 2026-09-29 and authored the same day
  'll201-how-long-before-it-came-david-the-prophets-and-the-years-from-each-promise-to-jesus': '2026-09-30', // added with the lesson (DR-0689); spoken into Thinking Space 2026-09-30 and authored the same day
  'll202-prepared-before-the-position-homecoming-legacy-good-success-and-represent': '2026-09-30', // added with the lesson (DR-0690); a Bible study recorded by Darrell 2026-09-30 (named for Bishop Gwin) and authored the same day
  'll203-the-whole-line-of-promise-every-promise-from-eden-to-malachi-and-the-years-to-jesus': '2026-09-30', // added with the lesson (DR-0735); asked by Darrell 2026-09-30 after reading L201, and authored the same day
  'll204-the-word-checks-every-teller-many-counsellors-all-under-him': '2026-09-30', // added with the lesson (DR-0714); spoken by Darrell 2026-09-30 while L202 was being finished, and authored the same day
  'll205-talk-about-it-together-parents-children-friends-until-we-see-yahweh-has-been-right': '2026-10-01', // added with the lesson (DR-0733); typed by Darrell into the build 2026-10-01 and authored the same day; the first lesson under the talk-about-it-together rule
  'll206-kings-who-search-it-out-the-word-sets-the-mind-for-eternal-growth-the-joy-of-the-lord-is-strength-the-godhead-all-agree': '2026-10-01', // added with the lesson (DR-0734); typed by Darrell into the build 2026-10-01 and authored the same day; the first lesson under the search-it-out rule
  'll207-the-worker-is-worthy-the-broken-deal-the-cry-yahweh-hears': '2026-10-02', // added with the lesson on the NAS (DR-0750)
  'll208-the-gift-does-not-expire-the-skill-is-yahwehs-the-paper-is-a-witness': '2026-10-02', // added with the lesson (DR-0751)
  'll209-the-step-and-the-wait-the-work-of-your-hands-yahweh-promotes-and-the-wait-is-his': '2026-10-06', // added with the lesson (DR-0755); sent into the app by email by Darrell 2026-10-06 marked Lesson, and authored the same day
  'll210-what-really-drives-innovation-know-the-flock-and-build-what-edifies': '2026-10-06', // added with the lesson (DR-0759); forwarded into the app by email by Darrell 2026-10-06 marked Lesson/s, Word first, and authored the same day
  'll213-a-snag-in-the-theory-what-the-report-establishes-what-is-honestly-open-and-who-framed-the-worlds': '2026-10-06', // added with the lesson (DR-0763); forwarded into the app by email by Darrell 2026-10-06 marked Lesson, and authored the same day
  'll214-sons-of-yahweh-whom-he-made-whom-he-begot-and-whom-he-adopts': '2026-10-07', // added with the lesson (DR-0780); written into the app by Darrell 2026-10-07 marked Lesson (Psalms 2:7 beside Hebrews 1:5: were the angels not sons?), and authored the same day
  'll215-when-a-land-has-no-smith-count-the-cost-prepare-the-field-and-who-gives-the-safety': '2026-10-07', // added with the lesson (DR-0793); a business newsletter forwarded into the app by email by Darrell 2026-10-07 marked Lesson (a defence award, a new yard, a late submarine programme, a record half-year), and authored the same day
  'll216-a-life-full-of-everything-yahweh-is-always-good-consistency-is-the-key-and-his-will-is-that-you-prosper-as-your-soul-prospers': '2026-10-07', // added with the lesson (DR-0812); spoken into the app by Darrell 2026-10-07 and closed with one word, Lesson
  'll217-the-holy-spirit-brings-a-sound-mind-not-confusion-his-clarity-the-eyes-of-the-heart-and-the-word-as-the-only-source': '2026-10-07', // added with the lesson (DR-0813); spoken into the app by Darrell 2026-10-07 and closed with one word, Lesson
  'll218-do-not-switch-up-on-his-way-yahwehs-principles-documented-no-offense-taken-and-letting-him-win-so-we-win': '2026-10-07', // added with the lesson (DR-0814); spoken into the app by Darrell 2026-10-07 and closed with one word, Lesson
  'll219-prudence-and-leaning-not-on-our-own-understanding-his-knowledge-is-the-highest-authority-in-every-dimension': '2026-10-08', // added with the lesson (DR-0818); spoken into the app by Darrell 2026-10-08 while asking where our evaluation and assessment framework lives, and closed with one word, Lesson
  'll220-every-thought-captured-and-tested-his-word-written-inside-and-read-daily-for-the-gaps': '2026-10-08', // added with the lesson (DR-0820); sent into the app by email on 2026-10-08 with one word on top, Lesson, and his teaching under it
  'll221-owning-the-light-instead-of-renting-it-count-the-cost-carry-the-risk-honestly-and-follow-his-wisdom-first': '2026-10-08', // added with the lesson (DR-0821); forwarded into the app by email on 2026-10-08 with one word on top, Lesson, and his teaching under it
  'll222-the-only-incorruptible-one-every-other-being-fell-wanting-his-wisdom-and-he-is-proving-he-is-good': '2026-10-08', // added with the lesson (DR-0822); spoken into the app by Darrell 2026-10-08 and closed in prayer
  'll223-the-storm-you-can-see-coming-and-the-court-where-a-life-hangs-what-a-warning-asks-of-you': '2026-10-08', // added with the lesson (DR-0834); forwarded into the app by email on 2026-10-08 with one word on top, Lesson
  'll224-accountability-every-soul-answers-to-yahweh-man-woman-and-child-at-every-level': '2026-10-09', // added with the lesson (DR-0846); spoken into the app by Darrell on 2026-10-09 with one word under it, Lesson
  'll225-spiritual-knowledge-is-the-most-important-factor-the-highest-quality-of-life-in-every-season-with-money-or-without-it': '2026-10-09', // added with the lesson (DR-0847); spoken into the app by Darrell on 2026-10-09 with one word under it, Lesson
  'll226-the-mind-of-christ-is-our-identity-sound-minds-the-whole-armour-and-the-kingdom-ways-every-nation-is-going-into': '2026-10-09', // added with the lesson (DR-0848); spoken into the app by Darrell on 2026-10-09 with one word under it, Lesson
  'll227-read-the-word-for-the-spirit-do-the-word-for-the-skill-not-to-say-i-got-you-but-to-become-better-his-way-and-then-do-his-way': '2026-10-09', // added with the lesson (DR-0849); spoken into the app by Darrell on 2026-10-09 with one word under it, Lesson
  'll228-can-a-man-be-taught-by-a-woman-knowing-him-is-most-important-he-can-use-anyone-and-the-word-answers-first': '2026-10-09', // added with the lesson (DR-0850); spoken into the app by Darrell on 2026-10-09 with one word under it, Lesson
  'll229-the-word-is-spirit-and-life-what-it-means-in-his-own-words': '2026-10-09', // added with the lesson (DR-0852); spoken into the app by Darrell on 2026-10-09 as a question with one word under it, Lesson
  'll230-competence-before-submission-the-study-skills-and-doing-skills-of-a-wife-and-a-husband-with-the-word-answering-first': '2026-10-09', // added with the lesson (DR-0853); spoken into the app by Darrell on 2026-10-09 with one word under it, Lesson
  'll231-does-yahweh-rank-a-wife-over-a-woman-covenant-the-proverbs-31-woman-and-the-order-with-the-word-answering-first': '2026-10-09', // added with the lesson (DR-0854); spoken into the app by Darrell on 2026-10-09 as a question, opened with one word, Lesson
  'll232-the-woman-at-the-well-and-the-samaritans-who-believed-the-scroll-her-saying-and-his-own-word': '2026-10-09', // added with the lesson (DR-0856); spoken into the app by Darrell on 2026-10-09, with the research he asked for
  'll233-yahweh-speaking-with-yahweh-every-place-the-word-lets-us-overhear-the-father-the-son-and-the-holy-spirit': '2026-10-09', // added with the lesson (DR-0857); spoken into the app by Darrell on 2026-10-09 with one word under it, Lesson
  'll234-will-we-have-angel-like-experiences-after-death-like-the-angels-in-some-ways-never-angels-and-like-him': '2026-10-09', // added with the lesson (DR-0858); asked by Darrell on 2026-10-09 with one word under it, Lesson
  'll237-his-knowledge-is-the-highest-and-the-standard': '2026-10-09', // added with the lesson; written by Darrell on 2026-10-08 on top of a forwarded webinar reminder, with one word above it, Lesson
  'll239-the-king-sits-down-first-a-shipyard-a-submarine-contract-and-who-gives-safety': '2026-10-09', // added with the lesson (DR-0863); forwarded by Darrell on 2026-10-07 with one word on top, Lesson
  'll240-he-said-it-and-did-not-do-it-the-offer-moses-refused-the-breach-he-stood-in-and-the-nation-made-of-the-children-they-gave-up-on': '2026-10-12', // added with the lesson (DR-0981); Darrell sent a photograph of his own Bible, Numbers 14:8-12 marked throughout, with "Lesson... He said!" over it and the question "Did that happen or is it happening according to the Word?"
  'll238-who-holds-the-wind-the-warning-the-foundation-and-the-neighbour-in-the-storms-path': '2026-10-09', // added with the lesson (DR-0864); forwarded by Darrell on 2026-10-08 as a news digest with one word written on top of it, Lesson
  'll236-the-bill-you-cannot-read-honest-weights-a-plain-reckoning-and-whose-wisdom-governs-the-meter': '2026-10-09', // added with the lesson (DR-0860); the utility-billing article Darrell forwarded by email on 2026-10-08 with one word on top, Lesson, taken up on the strand the earlier lesson from that email left untouched
  'll241-advice-with-no-name-on-it-the-paid-room-the-cherry-picked-win-and-counsel-you-can-weigh': '2026-10-13', // added with the lesson (DR-1001); The Daily Upside's "Under the Finfluence" forwarded by Darrell on 2026-10-12 with one word on it, Lessons
  // Spoken 2026-08-14 in the same sitting as ll77 and ll78; these four strands
  // were absent from the whole series and were built 2026-10-14 (DR-1018).
  'll242-shyness-can-be-pride-the-omitted-term-and-the-hidden-talent': '2026-10-14', // commit day and slot day are the same here
  // WRITTEN 2026-08-16 on PR #1255's branch as that branch's own "L80", against
  // a catalog of 81 modules; mined out and rebuilt here on 2026-10-14. The day
  // recorded is the COMMIT day, which is the opposite call from ll79's — and
  // for the same reason. ll79 fills a HOLE inside the series, so its slot day
  // keeps "by number, oldest first" a single order; this lesson sits at the END
  // of the series, so an August day would make ll243 older than ll242 while
  // numbered after it, and split that one order into two.
  'll243-the-stork-knows-her-appointed-times': '2026-10-14',
  // WRITTEN 2026-08-15 on PR #1255's branch as that branch's own "L79" — the
  // LAST unmined teaching in that PR — and rebuilt here 2026-10-14. Same call
  // as ll243's and for the same reason: this sits at the END of the series, so
  // an August day would make ll244 older than ll243 while numbered after it.
  'll244-the-heavens-declare-and-the-timetable-is-held-open': '2026-10-14',
  // SPOKEN by Darrell on 2026-10-15 (UTC) into the house, in one night, as
  // three teachings, and built the same session (the standing rule: a spoken
  // teaching is build input). The commit day is the spoken day.
  'll245-deductive-reasoning-is-the-words-way-from-what-he-said': '2026-10-15',
  'll246-doing-the-word-comes-first-and-our-live-situations-are-bread': '2026-10-15',
  'll247-your-ways-show-your-god-know-yourself-in-number-and-in-kind': '2026-10-15',
  // L248, spoken into the house by Darrell on the morning of 2026-10-16 and
  // built the same session (a spoken teaching is build input).
  'll248-his-ways-are-higher-so-he-gives-the-bread': '2026-10-16',
  // L249 and L250, both spoken into the house by Darrell later on 2026-10-16
  // and built the same session (a spoken teaching is build input).
  'll249-nothing-of-myself-the-way-is-the-word-and-it-works-every-time': '2026-10-16',
  'll250-they-which-do-hunger-shall-be-filled-and-the-critical-path': '2026-10-16',
  // L251, sent into the house by Darrell on 2026-10-17 (the summary of an
  // episode of The Deep End with Lecrae, under the word Lesson, then his own
  // line: the Rock of Yahweh in the wilderness in Old Testament times) and
  // built the same session. Its own note said "ll251 and ll252 are held by an
  // unlanded branch" and then took 251 anyway, because the shrink-only gap
  // ratchet forbids leaving a number empty while a branch waits under a hold.
  // That is why the laziness lesson below is 253: it was built as 251, and
  // moved twice as 251 and 252 were taken under it.
  'll251-that-rock-was-christ-identity-not-of-blood': '2026-10-17',
  // L252 (DR-1100): Darrell's fifty-three messages of 2026-10-18, sent while
  // it was being built, carried in one lesson the same session.
  'll252-this-life-is-the-curriculum-made-to-be-his-temple': '2026-10-18',
  // L253 (DR-1102): Darrell's one message of 2026-10-18 on benefiters and
  // underminers of the eternal kingdom, carried the same session.
  'll253-benefiters-or-underminers-of-the-eternal-kingdom': '2026-10-18',
  // L254 AND L255 CARRY 2026-10-18, NOT THE DAY THEY WERE SPOKEN, AND THIS IS
  // THE RULE AT THE HEAD OF THIS FILE RATHER THAN AN EXCEPTION TO IT. The day
  // here is "the day the commit that FIRST carried the lesson's id landed",
  // never the day a teaching was spoken - the lesson's own prose and its
  // decision record hold that.
  //
  // These two have now been renumbered four and three times, every move forced
  // by a number taken out from under them while their branch sat under a
  // `hold`: built as ll251/ll252 on 2026-10-17, moved to 253/254 when main's
  // #2243 took 251 and #2251 took 252, and moved again to 254/255 when #2252
  // took 253 for Benefiters or Underminers. So the ids `ll254-` and `ll255-`
  // first exist in a commit of 2026-10-19 - but they are dated 2026-10-18
  // deliberately, with main's ll253 above them, because "By number, oldest
  // first" is offered as ONE order (DR-0686) and a 10-19 date here would read
  // as newer than lessons that were built after these two were written. The
  // spoken day, 2026-10-17, is carried in each lesson's prose and its record.
  'll254-laziness-is-a-character-matter-the-four-domains-and-the-five-marks-of-the-sluggard': '2026-10-18',
  'll255-all-things-work-together-the-integrated-system-and-which-way-it-runs': '2026-10-18',
  // L256 (DR-1150): Darrell's teaching of 2026-10-21 on the LORD's release,
  // the neighbor, and the mixed multitude, carried the same session. Its id
  // first lands in a commit of that day, so the commit day and the spoken day
  // agree.
  'll256-the-lords-release-is-for-a-neighbor-loving-a-mixed-multitude-the-way-he-means': '2026-10-21',
  // L257 (DR-1165): a recorded street interview captured inside the app on
  // 2026-10-21 and built the same day. The speakers are not identified; every
  // figure in the clip is the speaker's own claim and this catalog asserts none.
  'll257-ten-christmases-left-counting-our-days-the-way-yahweh-counts-them': '2026-10-21',
  // L258 (DR-1181): Darrell's spoken teaching of 2026-10-21 -- He gave us
  // everything we need to fulfill what He wants; until we want what He wants
  // our desires do not change; till we get Him right we do not get right.
  // Built the same session, so the spoken day and the commit day agree.
  'll258-he-gave-us-everything-we-need-until-we-want-what-he-wants': '2026-10-21',
  // L259 (DR-1221): the EVIDENTIAL half of the house rule on the name. Darrell
  // sent a link into the app's own lesson queue with one word on it, Lesson;
  // the research road fetched the whole reading on our own machines, and the
  // row waited about eighty-eight hours before it was built. The date here is
  // the day the lesson JOINED THE COURSE, which is what this file records --
  // the row was sent about three and a half days earlier, and that is stated in
  // the record rather than guessed at here. It takes the next free number above
  // L258; the repo allows no held numbers (numbers-are-unique pins KNOWN_GAPS).
  'll259-his-name-kept-in-stone-and-silver': '2026-10-27',
  // L260 (DR-1220): Darrell sent a video on the Amarna letters into the app's
  // research road; the row waited about ninety hours in the queue before a
  // builder reached it, and the lesson was built on 2026-10-27, which is the
  // day it joined the course. The exact send timestamp was not re-read from
  // the database by this builder, so the build day is what is recorded here.
  'll260-the-letters-of-frightened-kings-the-amarna-tablets-and-the-word': '2026-10-27',
  // ll261 -- two links Darrell sent INSIDE the app down the research road, both on
  // Genesis 6 and the giants of Canaan, pulling opposite ways. The two sendings sat
  // in the queue roughly 87 hours before this build, so the exact send day is known
  // only to within a day; the build day is recorded rather than an estimate dressed
  // up as a date. Taught from the Word's own usage against ONE measure, add not and
  // diminish not (Deuteronomy 4:2).
  // 2026-10-27, not the 10-26 this branch was authored on: eight sibling lessons
  // were built from the same waiting queue and all land the same day, and
  // living-lessons-order.test.jsx holds that in number order the days never go
  // backwards. L259 and L260 carry 10-27, so leaving this one on 10-26 would put
  // L261 a day BEHIND the two lessons below it and break that order. Dating by the
  // day the id lands is the precedent already recorded there for L254/L255, and it
  // is the honest one here: the teaching waited ~87 hours in the queue, so the
  // send day is not knowable from the row either way.
  'll261-add-not-diminish-not-the-giants-and-the-edge-of-what-is-written': '2026-10-27',
  // L262 (DR-1223): a link Darrell sent into the research road inside the app,
  // which waited about 87 hours in the lesson queue and was built out -- the
  // Council of Nicaea did not invent the deity of the Son and voted no canon;
  // the Word had already said it in the first century. The day recorded is the
  // day the lesson joined the course, not the day the link was sent.
  'll262-nicaea-did-not-invent-him-the-word-said-it-first': '2026-10-27',
  // L263 (DR-1227): the research road's own intake -- a link Darrell sent into
  // the app with one word on it, whose reading step never completed, so a
  // video's machine-made captions about the fall of Jerusalem in AD 70 were the
  // whole of the research. The lesson is taught from Jesus' own recorded
  // speech; no line of Josephus or Tacitus is quoted anywhere in it, and the
  // speaker in that video is not named in anything that reached us, so the
  // lesson names none. Built 2026-10-27, the day the row was worked.
  'll263-not-one-stone-the-word-jesus-spoke-over-jerusalem-and-the-year-it-came-true': '2026-10-27',
  // L264 (DR-1225): Darrell sent a link into the app's own research road on
  // 2026-10-22; the row waited in the lesson queue and the reading was built
  // into a lesson on 2026-10-27, so this is the day it JOINED the course, not
  // the day he sent it (the sending day is in the record and in the lesson).
  'll264-the-judgment-seat-and-the-reward-salvation-settled-service-measured': '2026-10-27',
  // L265 (DR-1226): a link about Jericho that Darrell sent in for a lesson on
  // the research road; the row waited in the queue and the lesson was built on
  // 2026-10-27, which is the day recorded here. The speaker in the material is
  // nowhere identified, the captions are a machine's hearing rather than his own
  // text, and nothing he claims is asserted on his authority.
  'll265-jerichos-barred-gates-a-citys-fear-and-one-womans-faith': '2026-10-27',
  // L266 (DR-1229): a Wes Huff conference lecture on archaeological and
  // manuscript corroboration of the New Testament, which Darrell sent into the
  // app's research road for a lesson and which then waited about 91 hours in
  // the queue (DR-1219's dark-in-effect window). Built and committed
  // 2026-10-27, so this is the BUILD day, not the day he sent it; the exact
  // send timestamp was not read by this session and is not asserted here.
  'll266-the-manuscripts-and-the-names-the-word-testified-first': '2026-10-27',
  // L267: a research-road item Darrell sent into the app as a link -- the 1929
  // excavation of Ugarit, the thirty-sign alphabet, and the lotan/leviathan
  // parallel. The row waited roughly ninety-one hours in the queue; the date is
  // the day the lesson was built, not the day the link was sent.
  'll267-ugarit-and-the-words-we-read-yahweh-is-not-of-that-pantheon-he-is-its-judge': '2026-10-27',
  // L268: a research-road item Darrell sent into the app as a link under one
  // word, asking that maps, timeline, Scripture and historical context be
  // joined -- a narrated video claiming Pharaoh's chariot corps lies on a shelf
  // in the Gulf of Aqaba. The row waited roughly a hundred and ten hours in the
  // queue while the NAS builder was dark; the date is the day the lesson was
  // built, not the day the link was sent.
  'll268-a-way-in-the-sea-the-witness-we-do-not-need-to-invent': '2026-10-27',
  // L269: the last of the three research-road items that had waited while the
  // NAS builder was dark -- a link sent in under one word asking for maps,
  // timelines, connections to the Word, and games, proposing that the garden of
  // Eden lies under the Persian Gulf. The row waited roughly twenty hours; the
  // date is the day the lesson was built, not the day the link was sent.
  'll269-where-the-garden-was-and-the-gate-the-search-walks-past': '2026-10-27',
  // L270: two photographed pages Darrell sent into the app -- a study Bible's
  // chart "The Progress of Revelation" (the sixty-six books in writing order,
  // each with an approximate date and an author) -- with the words "Timelines
  // for the bible? Lesson /s Word first...". Sent 2026-10-27 23:52 UTC, built
  // 2026-10-28; this is the BUILD day, the day the id landed. L269 was claimed
  // by another branch the same evening, so this lesson took the next number.
  'll270-the-progress-of-revelation-the-word-came-in-order-and-stands-forever': '2026-10-28',
  // L271: a teaching Darrell spoke into the app 2026-10-29 -- why do we care
  // what people think over what Yahweh thinks; let Yahweh defend me; let them
  // set you up so He can set you up. Spoken 2026-10-29, built 2026-10-29
  // (DR-1294).
  'll271-let-yahweh-defend-me': '2026-10-29',
  // L272: the follow-up word he spoke minutes later the same evening -- you
  // cannot say what He says if you do not know what He says; study, not only
  // reading; faith is the evidence of things not seen. Spoken 2026-10-29,
  // built 2026-10-29, as its own lesson at his word "It can also be a follow
  // up to the lesson" (DR-1294).
  'll272-study-to-know-his-thoughts': '2026-10-29',
  // L273: the oldest genuinely-unbuilt send in the Gmail lesson-intake lane --
  // a Morning Brew issue Darrell forwarded 2026-09-16 14:47 UTC under the one
  // word Lessons, with a single instruction, that the adverts be left out
  // unless they bore on the teaching. The one item in it carrying a teaching
  // called a nation's record number of people past a hundred a problematic age
  // gap and said the surge is straining the country's resources. Sent
  // 2026-09-16, BUILT 2026-11-03: this is the build day, the day the id landed,
  // not the day it was sent, and the row waited about seven weeks (DR-1300).
  'll273-they-called-long-life-a-problem': '2026-11-03',
  // L274 came out of the Gmail lesson-intake lane too: an NPR Up First issue
  // Darrell forwarded on 2026-10-13 with one word above it, Lessons, whose two
  // lead items were a dispute over public money spent promoting an official and
  // a judicially authorized search of a legislator's home. The lesson teaches
  // neither as politics and names nobody; it teaches the trust underneath. Sent
  // 2026-10-13, BUILT 2026-11-05: this is the build day, the day the id landed,
  // not the day it was sent, and the row waited 23 days (DR-1312). The build ran
  // across UTC midnight; the day recorded is the day its commit lands, not the
  // day the writing started.
  'll274-whose-silver-whose-name': '2026-11-05',
  // L275 came out of the same lane: a 1440 Daily Digest Darrell forwarded on
  // 2026-10-20 with one word above it, Lessons. Its three lead items were all
  // refused as already-built ground, and the lesson is built on a one-line
  // clickbait link near the foot of the mail about timekeepers deciding to stop
  // making a small correction and let the error gather instead. Sent 2026-10-20,
  // BUILT 2026-11-05: this is the build day, the day the id landed, not the day
  // it was sent, and the row waited 16 days (DR-1315).
  'll275-peace-and-truth-in-my-days': '2026-11-05',
  // L276 and L277 were SPOKEN into the app by Darrell on 2026-11-05, minutes
  // apart, and built the same day (DR-1318). L276, Integrity Is the Only Thing
  // That Makes You Rich, is the first word: integrity is the number one thing,
  // nothing matters except Christ and Him crucified, integrity outranks winning,
  // money cannot make you rich, and a lie cannot be sustained. L277, Look at the
  // Record, is its follow-up: what to do when the leadership itself has no
  // integrity -- keep the documented record, be quiet while it speaks, adjust
  // on a true critique, and let Him do His job. Built as 275 and 276 and
  // renumbered once when ll275 (Peace and Truth in My Days, DR-1315) landed on
  // main first. Spoken and built the same day, so the day recorded is both the
  // speaking day and the build day.
  'll276-integrity-is-the-only-thing-that-makes-you-rich': '2026-11-05',
  'll277-look-at-the-record': '2026-11-05',
  // L278 came out of the Gmail lesson-intake lane: a The Daily Upside of
  // 2026-10-20 that Darrell forwarded with one word above it, Lessons. Its lead
  // item was a bank's security-and-resiliency programme, and the one sentence
  // worth a lesson is the chief executive refusing the halo - not philanthropy,
  // one hundred percent commercial. The lesson names no company, bank, person or
  // party. Sent 2026-10-20, BUILT 2026-11-05: this is the build day, the day the
  // id landed, not the day it was sent, and the row waited 16 days (DR-1319).
  'll278-say-what-you-get': '2026-11-05',
  // L279 was SPOKEN into the app by Darrell on 2026-11-05, the third word of
  // that day, after L276 and L277 had shipped, and built the same day (DR-1320):
  // soul searching to see the gap between what He means by His Word and our
  // souls' default ways, which may or may not need adjusting -- with his own
  // emphasis, spoken separately, on the words or may not. The follow-up to
  // L277's closing movement. Spoken and built the same day, so the day recorded
  // is both the speaking day and the build day.
  'll279-soul-searching': '2026-11-05',
  // L280 records the BUILD day, not the source day. The source is a morning
  // news digest of 2026-10-22, forwarded into the app with one typed word above
  // the forwarded header: Lessons. Nobody taught it (DR-0719: a forwarded
  // newsletter is not a recording, so no teacher is identified). The lesson
  // refuses the digest's political items and both of its lead stories on
  // DR-0098 and DR-0610 grounds and teaches the one reading that was genuinely
  // unbuilt: whose the answer in the night is, and the chaff-or-wheat test that
  // survives a sign coming to pass (DR-1324).
  'll280-whose-answer-comes-in-the-night': '2026-11-05',
  // L281 records the BUILD day, not the source day. The source is a morning
  // business digest of 2026-10-22, forwarded at 13:32:14 UTC with one typed
  // word above the forwarded header: Lesson (singular). Nobody taught it
  // (DR-0719: a forwarded newsletter is not a recording, so no teacher is
  // identified). The lesson refuses the issue's war item outright on DR-0098
  // grounds and its other items on their landings, and teaches the one
  // reading that was genuinely unbuilt: a judgment you watched land on
  // somebody else was written for you, and comfort is what keeps it from
  // teaching you (DR-1325).
  'll281-though-thou-knewest-all-this': '2026-11-05',
  // L282 (The Greater Work) is the fourth word Darrell spoke into the app on
  // 2026-11-05, in two messages minutes apart read as one teaching: positions
  // and titles may not interfere with the work of the Lord, the flock at home
  // is the greater work, you war for peace, the second death is the key, and
  // the inheritance you leave your children is the profile of the eternal
  // King lived out in front of them (DR-1329). Built and dated the same day.
  'll282-the-greater-work': '2026-11-05',
  // L283 records the BUILD day, not the source day. The source is a publisher's
  // letter dated 2026-10-21, forwarded into the app 2026-10-22 17:36:20 UTC
  // with one typed word above the forwarded header: Lesson. Nobody taught it
  // (DR-0719: a forwarded publisher's letter is not a recording, so no teacher
  // is identified). The lesson teaches the inversion of its own title against
  // Genesis 1:26-27, hinges on the word the letter itself reached for
  // (considereth, Isaiah 44:19), and deliberately refuses to reproduce the
  // issue's ten perspectives on DR-0098 grounds (DR-1352).
  'll283-made-in-our-image': '2026-11-05',
  // L284 (Credit Where Credit Is Due) is the correction Darrell spoke into the
  // app on 2026-11-06, in two messages minutes apart, and named as a lesson for
  // the app and for its builder: names stay in, say what they said and research
  // it, the fruit is the data, assessment is not condemnation, set evil aside
  // and let the law take it, never ignore it (DR-1353). Built the same day.
  'll284-credit-where-credit-is-due': '2026-11-06',
  // L285: a light that is not light -- Yahweh's light is knowledge and literal
  // life, the enemy's light is knowledge that corrupts life; we study His way
  // because the liar's kingdom is dying; the gap is where you lie to yourself
  // and the cure is to hear what He says about you; the brighter light exposes
  // the others, so every newsletter is read under the Word (DR-1361). Same day.
  'll285-a-light-that-is-not-light': '2026-11-06',
  // L286: the first lesson under the newsletter Way (DR-1361): a link and a
  // summary of Priya Misra on the bond market as a safe haven, the speaker
  // named and checked, the strongest item built, the rest filed for the lane,
  // every item held up to the Word (DR-1370). Same day.
  'll286-where-do-you-run-when-the-market-shakes': '2026-11-06',
  // L287: the second lesson under the newsletter Way the same evening: Owen
  // Jones on Chelli Goldenberg's Channel 13 interview, both voices named, every
  // claim tiered (DR-0100), the Word as the measure of every nation by the
  // stranger at its gate (DR-1370). Same day.
  'll287-spoken-in-the-break-heard-in-the-light': '2026-11-06',
  // L288: the third send of the evening, and the one the light examined: a
  // narrated video about an FBI agent pulled over, with no record of the case
  // anywhere; the real federal process credited, the Word on the ruler who
  // bears the sword and on the false report (DR-1371). Same day.
  'll288-a-story-that-looks-like-news': '2026-11-06',
  'll289-why-the-oppressed-still-call-on-him': '2026-11-06',
  'll290-the-house-built-by-wisdom': '2026-11-09',
  'll291-fruits-meet-for-repentance': '2026-11-09',
  'll292-the-word-is-our-mirror': '2026-11-10',
  'll293-one-thing-is-needful': '2026-11-10',
  'll294-a-prophet-in-his-own-house': '2026-11-10',
  'll295-the-bleating-of-the-sheep': '2026-11-10',
  'll296-willing-and-obedient': '2026-11-10',
  'll297-precept-upon-precept': '2026-11-10',
  'll298-what-programs-you': '2026-11-10',
  'll299-read-with-the-heart': '2026-11-10',
  'll300-put-not-your-trust-in-princes': '2026-11-10',
  'll301-old-men-dream-young-men-see': '2026-11-11',
  'll302-a-standard-for-every-age': '2026-11-13',
  'll303-what-good-is': '2026-11-13',
  'll304-what-righteousness-is': '2026-11-13',
  'll305-search-me-and-know-my-heart': '2026-11-13',
  'll306-the-path-of-the-just-shineth': '2026-11-13',
  'll432-the-truth-about-black-success-and-self-expression': '2026-12-16', // built on the NAS 2026-12-15 as L410; lands 2026-12-16 as L432 after main took L410 (DR-1966)
};
