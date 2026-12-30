// =============================================================================
// godhead-study — THE GODHEAD STUDY: the Bible's deterministic algorithms,
// Torah through Revelation (Darrell 2026-07-03).
// =============================================================================
// >> WHERE WHAT YOU ADD HERE SHOWS UP (read before authoring — DR-0126/DR-0285)
//    Add an entry below and it reaches users in TWO places, with no re-typing:
//      1. Church -> Eternal Algorithms -> "The Godhead Study" (the catalog room)
//      2. Church -> LEARN, as a derived lesson inside one of the six
//         "Deep Processing" courses, chosen by this entry's `section:` field
//         (torah | wisdom | prophets | gospels | epistles | revelation).
//         Derivation lives in lib/eternal-algorithms-course.js.
//    Verses: refs here are NEVER quoted from memory. Add the ref, then run
//      node scripts/fetch-godhead-verses.mjs
//    which materializes verbatim KJV into godhead-study-verses.json.
//    A new BOOK also needs a line in BOOK_MASTERPIECES below (the gate demands it).
//    Gates: godhead-study.test.js, authored-content-reaches-its-surface.test.js.
//
//    This header exists because on 2026-08-09 seven entries were authored here
//    and the agent could not answer "where are the lessons?" — the routing was
//    documented in a DR it had not read. Routing now travels WITH the code, so
//    the question is answered by the file you are already editing.
// =============================================================================
// "Can you go through the entire Bible and find the deterministic algorithms
// so we can have that as a Thorough Study Of The Living GodHead — Forever
// Eternal Beings asking us to become a bloodline family... everyone gets their
// turn to be tested by the Lord... even His Son had to come off the Throne of
// Glory... just the meek — those who have strength to fight but they are under
// control of The Holy Spirit, The General... We're expected to die daily so we
// can be ready at any time to go Home... it's all your choices."
//
// Each entry is a DETERMINISTIC pattern the Word itself states — an if/then
// the Living Godhead declared, that runs the same in the eternal (4D) and in
// this-world life (3D). CONDITION and CONSEQUENCE are stated in the verse's
// own logic; the 3D line is the practice; the OUTCOME is what you win with it.
//
// SCRIPTURE INTEGRITY (DR-0076 / SCRIPTURE-REFERENCE-STANDARD): this file
// carries REFERENCES ONLY. Verse text lives in godhead-study-verses.json,
// fetched VERBATIM from a public-domain KJV source by
// scripts/fetch-godhead-verses.mjs (hard-fails on any unresolvable ref), and
// the test suite re-verifies every ref resolves. No verse is ever produced
// from model memory. Typographic theology per CLAUDE.md throughout.
//
// PURE + dependency-light: node-testable; the church surface renders it; the
// game deals it (godheadToGameCards — "all eternal algorithms going into the
// game so they can be further aware of the Word").
// =============================================================================
import VERSES from './godhead-study-verses.json';

export const GODHEAD_SECTIONS = [
  { key: 'torah',      label: 'Torah & History',  blurb: 'The covenant patterns — blessing and curse, blood and passover, the choice set before every house.' },
  { key: 'wisdom',     label: 'Wisdom & Psalms',  blurb: 'The grain of the created order — how trust, humility, delight, and the fear of the LORD actually run.' },
  { key: 'prophets',   label: 'The Prophets',     blurb: 'Yahweh states His own conditionals — return and He returns, prove Him in the tithe, His Word never returns void.' },
  { key: 'gospels',    label: 'The Gospels',      blurb: 'The King states the Kingdom\'s mechanics — seek first, forgive to be forgiven, build on the rock, lose your life to find it.' },
  { key: 'epistles',   label: 'The Epistles',     blurb: 'The Body walking it out — die daily, renew the mind, resist and he flees, humble yourself and be exalted.' },
  { key: 'revelation', label: 'Revelation',       blurb: 'The end states — the overcomer\'s throne, the crown for the faithful, and what can never enter the City.' },
];

// =============================================================================
// EACH BOOK IS ITS OWN MASTERPIECE (Darrell 2026-07-03: "Proverbs Algorithms
// are for the kings of The Eternal King and simultaneously for the Way...
// Psalms — each book is its own masterpiece.") One identity line per book the
// catalog currently draws from; the study surfaces it and filters by book.
// =============================================================================
export const BOOK_MASTERPIECES = {
  'Genesis':       'The book of beginnings — the Word speaking worlds into being, the garden, the fall, the giants in the earth, and the seed of the woman promised against the serpent.',
  'Exodus':        'The rescue masterpiece — the Blood, the passover, and a people walked out of what owned them.',
  'Leviticus':     'The nearness manual — how a holy God is safely approached: blood applied, the offering appointed even for the sin a man never knew he committed, and a people taught that access is His to define.',
  'Numbers':       'The wilderness-census book — a generation numbered and sifted between the promise and the land; the giants seen, and the report that believed them over God.',
  'Deuteronomy':   'The covenant restated on the doorstep — the choice set before every generation about to cross over.',
  'Joshua':        'The taking of what was promised — allegiance declared out loud, house by house.',
  '1 Samuel':      'The kingmaker\'s book — the LORD who looks on the heart, and tells His prophet in his ear a day before the man arrives; the appointment briefed before it walks in.',
  '1 Kings':       'The divided-kingdom book — fire on Carmel, the still small voice, and provision commanded ahead at a widow\'s door before the prophet ever arrives.',
  '2 Chronicles':  'The kings measured by one question — did the house seek Him? Humility heals the land.',
  'Nehemiah':      'The rebuilding book — the wall up in fifty-two days, the Word read aloud to the people, and joy as the strength of the restored.',
  'Job':           'The suffering-and-sovereignty masterpiece — the righteous man stripped to nothing, and the Voice from the whirlwind; in whose hand is the soul of every living thing and the breath of all mankind.',
  'Psalms':        'The heart\'s whole range before Yahweh — praise, ache, war, rest — each psalm its own room in the masterpiece.',
  'Zechariah':     'The night-visions book — the unseen court shown in pictures, and the Man on the red horse who turns out to be the LORD; it ends with the pierced One looked upon and everything common made holy.',
  '2 Kings':       'The book of eyes opened and eyes shut — chariots of fire the servant could not see until he was shown, and kings who saw nothing though the prophets told them plainly.',
  '1 Thessalonians': 'The waiting-well letter — how a young church works, grieves, and holds together while it looks up; it keeps spirit, soul and body in one blessing.',
  'Proverbs':      'The kings\' algorithm book — written for the kings of The Eternal King and simultaneously for The Way; wisdom as executable one-liners.',
  'Ecclesiastes':  'The Preacher\'s audit of everything under the sun — vanity weighed to the bottom, and the conclusion of the whole matter: fear God and keep His commandments, for He brings every work into judgment with every secret thing.',
  'Isaiah':        'The masterpiece of majesty and the Servant — the throne room and the wounds, in one scroll.',
  'Jeremiah':      'The weeping prophet\'s book — the Word found and EATEN as the heart\'s joy, fire shut up in the bones, and a new covenant written on hearts.',
  'Ezekiel':       'The watchman\'s book — every soul answers for itself, and dead bones learn to stand.',
  'Daniel':        'The furnace-and-throne book — allegiance under empire, and the Kingdom that outlasts them all.',
  'Amos':          'The herdsman-prophet’s book — a working man sent to a prosperous nation to say that solemn assemblies do not cover a rigged gate: let judgment run down as waters, and the poor stop being turned aside from their right.',
  'Malachi':       'The last word before the silence — prove Me now, and the Sun of righteousness rising.',
  'Matthew':       'The King\'s gospel — the Kingdom\'s constitution preached from a mountain.',
  'Mark':          'The servant\'s gospel — the Son of man come not to be ministered unto but to minister; immediate and active, the Word done more than discussed.',
  'Luke':          'The physician\'s gospel — the meticulous mercy of God, table by table.',
  'John':          'The eternal gospel — in the beginning was the Word; belief unto life, written that ye might believe.',
  'Acts':          'The Body-in-motion book — the Spirit poured out and the Gospel walking to the ends of the earth; the God in whom we live, and move, and have our being.',
  'Romans':        'The legal masterpiece — the whole case of the Gospel argued to a verdict: no condemnation.',
  '1 Corinthians': 'The Body\'s house rules — gifts, order, love, and resurrection, written to a messy real church.',
  '2 Corinthians': 'Strength in the cracked jar — treasure in earthen vessels, grace sufficient, the cheerful sower.',
  'Galatians':     'The freedom letter — no other gospel, the Spirit\'s fruit against the flesh\'s works, and burdens carried together.',
  'Ephesians':     'The seated-in-heavenly-places letter — chosen before the foundation of the world, the Body one, the armour on.',
  'Colossians':    'The preeminence letter — all things created by Him and for Him, held together in Him; the Head of the Body, first in everything.',
  'Philippians':   'The joy-from-a-cell letter — the mind of Christ descending, and every knee bowing.',
  '1 Timothy':     'The house-conduct letter — how to behave in the house of God; godliness with contentment is great gain, and the good fight of faith is fought, not felt.',
  '2 Timothy':     'The baton letter — study approved, endure hardness, commit the Word to faithful men who teach others also; a crown laid up at the finish.',
  'Titus':         'The sound-doctrine letter — order set in the house, good works maintained, and the anchor under it all: the God who CANNOT lie promised eternal life before the world began.',
  'Hebrews':       'The better-covenant masterpiece — a great High Priest, faith\'s hall, and the assembling not forsaken.',
  'James':         'The doing book — faith with its sleeves rolled up; hearers become doers or deceive themselves.',
  '1 Peter':       'The furnace letter — tried gold, a royal priesthood, and hope that suffering cannot repossess.',
  '2 Peter':       'The last-testament letter — the sure Word of prophecy against the scoffers, the day of the Lord as a thief, and the angels that sinned not spared.',
  '1 John':        'Inside LOVE — God is love, and the dwelling is mutual; assurance written in family language.',
  '3 John':        'The shortest letter with the widest wish — that thou mayest prosper and be in health, even as thy soul prospereth; walking in truth as the elder\'s joy.',
  'Jude':          'The contend-for-the-faith letter — the angels who left their own estate reserved in chains, and the call to keep yourselves in the love of God.',
  'Revelation':    'The unveiling — the Lamb wins, the overcomers are seated, and nothing unclean enters the City.',
};

// "1 Corinthians 15:31" -> "1 Corinthians"
export function bookOf(ref) {
  const m = String(ref || '').match(/^([1-3]?\s?[A-Za-z ]+?)\s+\d/);
  return m ? m[1].trim() : '';
}

// Books actually present in the catalog, in canon-ish encounter order.
export function booksInCatalog() {
  const seen = [];
  for (const a of GODHEAD_ALGORITHMS) {
    for (const r of a.refs) {
      const b = bookOf(r);
      if (b && !seen.includes(b)) seen.push(b);
    }
  }
  return seen;
}

export function algorithmsForBook(book) {
  return GODHEAD_ALGORITHMS.filter((a) => a.refs.some((r) => bookOf(r) === book));
}

// Every entry: refs (KJV text resolved from the verified JSON), condition (the
// IF as the verse states it), consequence (the THEN), threeD (the practice),
// outcome (what you win with it), tags.
export const GODHEAD_ALGORITHMS = [
  // ── TORAH & HISTORY ────────────────────────────────────────────────────────
  // ---------------------------------------------------------------------------
  // THE HUMAN SPIRIT AND THE GODHEAD (Darrell 2026-08-14: "what does the Bible
  // say about the human spirit and the relationship between The GodHead and us
  // comprehensively... and impacts of the relationship?" and "John 10:9 unseen
  // realm?"). Built because Issue 10's every error traced back to one unclear
  // line: what a human spirit IS, and what its relation to Him is. Every ref
  // below is verbatim in godhead-study-verses.json, fetched not recalled.
  // ---------------------------------------------------------------------------
  {
    id: 'gh-the-door', section: 'gospels', name: 'I Am The Door (there is no other way in)',
    refs: ['John 10:9', 'John 10:1'],
    condition: 'Access to the Father, to the fold, and to anything real in the unseen is THROUGH Him: "I am the door: by me if any man enter in..." And the alternative is named in the same passage, four verses earlier: "he that entereth not by the door into the sheepfold, but climbeth up some other way, the same is a thief and a robber."',
    consequence: 'Entering by the Door: saved, and free movement with provision — "shall go in and out, and find pasture." Climbing up some other way does not fail to reach the fold; it reaches it as a thief.',
    threeD: 'This is the answer to every technique that offers access — frequencies, encounters, asking your own spirit, seeking angels. The question is never "is the unseen real?" (it is) but "which way did you come in?" Jesus does not describe Himself as the best door or the recommended door. He is THE door, and He put the other route in the same breath so nobody could miss it.',
    outcome: 'Confidence without curiosity-driven risk: you can hold the unseen realm as real, refuse every side entrance, and lose nothing — because everything on the other side is reached through Him anyway.',
    psyche: 'A single clear gate removes an enormous decision load. When access has one door, every offered shortcut is answered without deliberation — the mind stops auditing techniques and rests.',
    tags: ['access', 'the-door', 'unseen-realm', 'discernment', 'salvation'],
  },
  {
    id: 'gh-one-mediator', section: 'epistles', name: 'One Mediator (the traffic all goes through the Son)',
    refs: ['1 Timothy 2:5', 'John 15:5'],
    condition: 'There is one God and ONE mediator — "the man Christ Jesus." Not one preferred among several; one. And the life that flows is His: "without me ye can do nothing."',
    consequence: 'Every route that adds a mediator — an angel, a technique, a trained spirit-sense, a teacher — adds something the text says does not exist, and subtracts confidence from the one that does.',
    threeD: 'Test any spiritual practice with one question: does this add a middleman? Angels are real and serve, but they are not mediators; they refuse the role when offered it. A branch bears fruit by staying joined, not by developing branch-powers.',
    outcome: 'Direct, unbrokered access — you never have to qualify, tune, or ascend to be heard.',
    psyche: 'Removing intermediaries collapses performance anxiety: there is no technique to get right, so failure to feel something is not evidence of failure to be heard.',
    tags: ['mediator', 'access', 'christ-alone', 'abiding'],
  },
  {
    id: 'gh-spirit-formed-and-returns', section: 'prophets', name: 'He Forms The Spirit Within (and it returns to Him)',
    refs: ['Zechariah 12:1', 'Ecclesiastes 12:7', 'Job 32:8'],
    condition: 'The human spirit is not self-existent and not a spark of deity. It is FORMED: the same LORD who "stretcheth forth the heavens, and layeth the foundation of the earth" also "formeth the spirit of man within him." Understanding likewise comes from outside: "there is a spirit in man: and the inspiration of the Almighty giveth them understanding."',
    consequence: 'What He formed returns to Him: "the spirit shall return unto God who gave it." Origin and destination are both Him — so the spirit is a creature at both ends, never a deity at either.',
    threeD: 'This is the line every inflation crosses. Your spirit is real, God-formed, and precious — and it is made, on loan, and accountable. Made-by-Him is the highest thing that can be said of it, and it is enough.',
    outcome: 'A settled identity that needs no inflating: creaturely, dignified, His workmanship, and going home.',
    psyche: 'Knowing the spirit is given rather than self-generated removes both pride and the exhausting project of self-divinization — you steward something entrusted instead of manufacturing something.',
    tags: ['human-spirit', 'creation', 'identity', 'mortality'],
  },
  {
    id: 'gh-spirit-bears-witness-with', section: 'epistles', name: 'His Spirit Bears Witness WITH Your spirit (two, not one)',
    refs: ['Romans 8:16', '1 Corinthians 2:11'],
    condition: 'The assurance of sonship comes from a joint testimony: "The Spirit itself beareth witness WITH our spirit." Two witnesses. And the knowing runs one direction — a man’s own spirit knows a man’s things, but "the things of God knoweth no man, but the Spirit of God."',
    consequence: 'Your spirit is a genuine witness and never the sole one; and it is not the organ that knows God’s things. His Spirit supplies that, not introspection.',
    threeD: 'This is why "ask your spirit questions" runs backwards. Your spirit is a witness, not an oracle — it testifies alongside His Spirit, it does not brief you. When you want to know the things of God, you go to His Spirit and His Word, and your spirit says amen.',
    outcome: 'Assurance you can rest on because it does not depend on your own instrument being reliable today — the confirming witness is His.',
    psyche: 'Two-witness assurance survives a bad mental day. Feelings fluctuate; the joint testimony does not, so a low mood stops functioning as evidence about your standing.',
    tags: ['witness', 'assurance', 'human-spirit', 'holy-spirit', 'sonship'],
  },
  {
    id: 'gh-eyes-opened-by-prayer', section: 'prophets', name: 'Open His Eyes (the unseen is shown, never seized)',
    refs: ['2 Kings 6:17', 'Ephesians 6:12', 'Colossians 1:16'],
    condition: 'The unseen realm is real and populated — "we wrestle not against flesh and blood, but against principalities... spiritual wickedness in high places" — and it is all created: "by him were all things created... visible and invisible, whether they be thrones, or dominions, or principalities, or powers."',
    consequence: 'When a servant needed to SEE it, the pattern was a prayer to Yahweh — "LORD, I pray thee, open his eyes" — and Yahweh opened them. Elisha asked God; he did not train the young man in a technique.',
    threeD: 'Both errors are cut off here. Denying the unseen contradicts the text. Seeking access to it by method also contradicts the text — the one recorded instance of a man seeing it comes by another man’s prayer and Yahweh’s act. It was shown, not achieved. Notice also that Elisha was not anxious BEFORE the eyes opened: he already knew.',
    outcome: 'Courage without curiosity: you can know the chariots are there without needing to see them, and you never have to bargain for sight.',
    psyche: 'Believing a protection you cannot see steadies fear at the root, while removing the compulsion to verify it — which is what drives people into practices that promise sight.',
    tags: ['unseen-realm', 'angels', 'prayer', 'fear', 'protection'],
  },
  {
    id: 'gh-whole-spirit-soul-body', section: 'epistles', name: 'Whole: Spirit AND Soul AND Body (He keeps all three)',
    refs: ['1 Thessalonians 5:23', 'Hebrews 4:12'],
    condition: 'The blessing is over the whole person — "your whole spirit and soul and body be preserved blameless" — and the divider is His word, "piercing even to the dividing asunder of soul and spirit."',
    consequence: 'The three are distinguished by Scripture and kept together by God. Only the Word does the dividing; we are not given a technique for sorting our own inner parts.',
    threeD: 'This answers the "let the spirit rule the body" teaching from the other side. He preserves all three; He does not rank them so the body can be overridden by a trained spirit. And if the Word is what divides soul from spirit, then introspection is not the instrument for it — reading is.',
    outcome: 'Wholeness rather than internal hierarchy: the body is kept, not conquered; the spirit is kept, not deified; the soul is kept, not bypassed.',
    psyche: 'Being told all three are preserved removes the war between them — the sick or tired body stops being read as a spiritual failure, because God’s keeping covers it too.',
    tags: ['human-spirit', 'soul', 'body', 'wholeness', 'the-word'],
  },
  {
    id: 'gh-choose-life', section: 'torah', name: 'Choose This Day (life and death set before you)',
    refs: ['Deuteronomy 30:19'],
    condition: 'Life and death, blessing and cursing, are SET before you — the choice is real and yours.',
    consequence: 'Choosing life means you AND your seed live — the choice compounds down the bloodline.',
    threeD: 'Every day is a ballot. It is all your choices, not just one — each one either eats at His table or another. Choose like your children inherit the choice, because they do.',
    outcome: 'A life — and a family line — pointed Home on purpose instead of by drift.',
    psyche: 'Deciding once at the identity level (we serve the LORD) collapses a thousand daily willpower battles into one settled commitment — the psychology of pre-decision.',
    tags: ['choice', 'covenant', 'family', 'bloodline'],
  },
  {
    id: 'gh-obedience-blessing', section: 'torah', name: 'Hearken → Blessings Overtake You',
    refs: ['Deuteronomy 28:1-2'],
    condition: 'Hearken DILIGENTLY to the voice of the LORD and observe to do His commandments.',
    consequence: 'Blessings come on you and OVERTAKE you — you do not have to chase what is chasing you.',
    threeD: 'Obedience is the input; provision is the output that hunts you down. Stop engineering the blessing and engineer the obedience.',
    outcome: 'You stop chasing outcomes because the outcomes are assigned to chase you.',
    tags: ['obedience', 'blessing', 'provision'],
  },
  {
    id: 'gh-passover-blood', section: 'torah', name: 'The Blood on the Doorpost (when I see the blood)',
    refs: ['Exodus 12:13'],
    condition: 'The blood applied where it can be SEEN — a token on YOUR house.',
    consequence: 'Judgment passes over. Not because the house is better — because the blood is on it.',
    threeD: 'Coverage is applied, not assumed. Put yourself and your house visibly under the Blood of the Lamb — confession, communion, obedience — and stop trusting the quality of your own doorframe.',
    outcome: 'Security that rests on His mark, not your performance — the judgment that passes over your house.',
    tags: ['blood', 'covering', 'passover', 'house'],
  },
  {
    id: 'gh-house-serve', section: 'torah', name: 'As For Me and My House',
    refs: ['Joshua 24:15'],
    condition: 'Choose you THIS DAY whom ye will serve — the head of the house declares it out loud.',
    consequence: 'The house has a direction because someone took responsibility for pointing it.',
    threeD: 'The Governor of a family names the family\'s allegiance publicly and builds the systems that serve it. An undeclared house gets discipled by the culture instead.',
    outcome: 'A household with a stated King — decisions get simpler because the allegiance is already settled.',
    tags: ['family', 'leadership', 'declaration'],
  },
  {
    // Darrell 2026-07-03: "Joy Of The Lord comes and no one can take it and
    // it's our strength according to the Word Of Yahweh!!!"
    id: 'gh-joy-untakeable', section: 'torah', name: 'The Joy of the LORD (your strength — and no man taketh it)',
    refs: ['Nehemiah 8:10', 'John 16:22'],
    condition: 'Receive the joy OF THE LORD — sourced in Him, not in the day\'s conditions — the joy that comes when He comes.',
    consequence: 'It IS your strength — and "your joy no man taketh from you": the power supply is both load-bearing AND theft-proof, by the King\'s own word.',
    threeD: 'Guard the source, not the circumstances: joy drawn from Yahweh cannot be repossessed by an economy, a diagnosis, a betrayal, or a headline — no one can take what no one gave. When strength runs low, check whether you have been drawing joy from takeable things.',
    outcome: 'Strength on an unstealable supply line — joy that survives everything the 3rd dimension throws, because its source is not in the 3rd dimension.',
    psyche: 'Joy anchored to externals fluctuates with them; joy anchored to an unchanging relationship is the most durable affect a person can hold — and durable positive affect is itself measurable strength under load.',
    tags: ['joy', 'strength', 'untakeable', 'nehemiah'],
  },
  {
    // Darrell 2026-09-08, spoken into the app: happiness depends on what
    // happens; joy is a steady strength carried IN, even on a hard day, said
    // in the Word to people who were crying at the time. His ask: what do a
    // bad day, an okay day and a great day look like run on the Word as the
    // code? The pattern side of Living Lesson L131 (one teaching, two surfaces).
    id: 'gh-joy-three-days', section: 'torah', name: 'Three Days, One Strength (the code that does not change when the day does)',
    refs: ['Nehemiah 8:10', 'James 1:2-3', 'John 16:22', 'Galatians 5:22-23'],
    condition: 'Any day — bad, okay, or great — READ honestly (the Word records the tears before it commands the joy); joy LOCATED in its source (of the LORD; fruit of the Spirit; His joy given, not the day\'s); the joy ACT done regardless of input (eat, drink, send portions; count it all joy; give thanks in every thing).',
    consequence: 'STRENGTH as the output on every day — "the joy of the LORD is your strength" — because strength was wired to joy and not to the mood; and the supply is theft-proof: "your joy no man taketh from you".',
    threeD: 'Happiness is a function of what happens; joy is a function of Yahweh. Run the same four lines on a bad day (Habakkuk\'s Yet after six failures), an okay day (rejoice because He MADE the day — the drift day is the dangerous one), and a great day (re-source the win to the Giver, as Jesus did with the seventy in Luke 10:20). The first line changes daily; the last line does not.',
    outcome: 'Strength available on the day the mood is gone — and a great day that never gets to become the power supply.',
    psyche: 'Mood tracks events; an affect sourced outside events stays stable under load. Counting (James\'s ledger word) and giving to others (send portions) are the two levers behavioural research keeps finding lift affect most reliably — the Word assigned both to a weeping crowd first.',
    tags: ['joy', 'strength', 'three-days', 'happiness', 'nehemiah', 'habakkuk'],
  },
  {
    id: 'gh-genesis-holds-the-whole-plan', section: 'torah', name: 'Genesis Holds the Whole Plan (the Three on page one, the enemy sentenced in chapter three)',
    refs: ['Genesis 1:1-3', 'Genesis 1:26', 'Genesis 3:15', 'Genesis 3:21', 'Genesis 15:6', 'Genesis 22:8'],
    condition: 'Read Genesis on its own terms, without importing a later book to make the case: count the Persons on page one (the Father creating, the Spirit moving on the waters in verse two, the Word speaking, and His light let shine), hear Yahweh speak of Himself in the plural (Let us / our image; and again, one of us), and then watch what He does the moment the enemy succeeds — He SEEKS before He sentences, and He publishes the rescue inside the curse on the adversary.',
    consequence: 'The whole salvation plan is legible from one book: the Seed of the woman who takes a bruised heel and leaves a crushed head (3:15); a covering Yahweh made at the cost of a life and put on them Himself (3:21); an accepted offering with blood in it (4:4); grace FOUND, not earned (6:8); righteousness COUNTED to a man who only believed (15:6); a covenant Yahweh walked alone while the other party slept (15:17); a lamb He said He would provide, and did, in the stead of the son (22:8, 22:13); a King named before there was a kingdom (49:10); and evil overruled to save much people alive (50:20).',
    threeD: 'The Godhead is not organised BY the crisis — the crisis walks into a room where the Three are already at work. And the adversary is never an equal and opposite power in these books: he is introduced as a CREATURE, subtil rather than strong, and he is sentenced in the third chapter; everything after is that sentence being carried out. His method is on the record in his first three sentences and has never been updated — a QUESTION about what Yahweh said, a flat CONTRADICTION of it, then a PROMOTION offered for taking it.',
    outcome: 'A case for the gospel that stands in front of a reader who receives ONLY the first five books — no prophet or apostle borrowed to make it work — while the enemies stay named soberly from the Torah itself: the serpent, the giants, the name-making at Babel, the gods of Egypt, the enchantments, devils, molech, baalpeor, with Deuteronomy 32:17 as the verdict.',
    psyche: 'A belief held because it was argued from a source the hearer already accepts is far harder to dislodge than one that depended on a source they had to concede first. Building the case inside the Torah removes the exit that lets a listener set it down before hearing it — which is why the supporting witnesses from the rest of the canon are kept separate and marked as confirmation rather than foundation.',
    tags: ['genesis', 'salvation-plan', 'godhead', 'trinity', 'protoevangelium', 'enemies', 'torah'],
  },
  {
    id: 'gh-humble-heal', section: 'torah', name: 'If My People Humble Themselves',
    refs: ['2 Chronicles 7:14'],
    condition: 'HIS people humble themselves, pray, seek His face, and TURN from their wicked ways.',
    consequence: 'He hears from Heaven, forgives the sin, and heals the LAND — the geography changes.',
    threeD: 'Revival mechanics start with the family of God, not the culture. Repentance inside the house precedes healing outside it.',
    outcome: 'Forgiveness and healed ground — the environment itself responds to a humbled people.',
    tags: ['humility', 'repentance', 'healing', 'revival'],
  },

  // ── WISDOM & PSALMS ───────────────────────────────────────────────────────
  {
    id: 'gh-taste-and-see', section: 'wisdom', name: 'Taste and See (the empirical invitation)',
    // Captured from Darrell's question spoken into the app, 2026-07-10: "how
    // do you taste and see in a practical sense?" — answered as the algorithm
    // it is: Yahweh invites a firsthand TRIAL, and the seeing is the trial's
    // observed result. Psalm 34 is David's own published lab report (34:4,6).
    refs: ['Psalms 34:8', 'John 7:17', 'Malachi 3:10', '1 Peter 2:2-3'],
    condition: 'TASTE — run the firsthand trial yourself: trust Him in a real matter, act on one promise, do His will, take refuge in a real trouble. Tasting cannot be delegated; no one can taste by watching another eat.',
    consequence: 'SEE — the trial returns its result: you will know by experience that the LORD is good, and "blessed is the man that trusteth in him." Doing His will is how the doctrine is KNOWN (John 7:17); the tithe test is the one place He says "prove me now" (Malachi 3:10); and one real taste creates appetite for more (1 Peter 2:2-3).',
    threeD: 'Stop evaluating God from the audience. Pick ONE trial this week and run it: act on one promise and record what happens; eat the Word daily until it is ingested, not sampled (Jeremiah 15:16); bring a real trouble to Him FIRST and write down what He does (Psalm 34:4,6 is exactly that record); run the tithe test He Himself invited. Then read your results — that reading IS the seeing.',
    outcome: 'Firsthand knowledge that cannot be argued away — a faith built on your own tasted-and-seen record, not on secondhand reports.',
    psyche: 'Experiential evidence rewires conviction in a way argument never does; the recorded trial (watch, recognize, record) turns one taste into a permanent, retrievable memory of His goodness — "forget not all his benefits."',
    tags: ['taste-and-see', 'trial', 'experience', 'proof', 'testimony'],
  },
  {
    id: 'gh-trust-paths', section: 'wisdom', name: 'Trust → Directed Paths',
    refs: ['Proverbs 3:5-6'],
    condition: 'Trust in the LORD with ALL thine heart; lean NOT unto thine own understanding; acknowledge Him in ALL thy ways.',
    consequence: 'He directs thy paths — the routing is His problem once the trust is total.',
    threeD: 'Bring every decision — money, work, family — under acknowledgment before acting. Partial trust gets partial routing.',
    outcome: 'Direction you did not have to manufacture — the path straightens under your feet.',
    psyche: 'Leaning on your own understanding under uncertainty breeds rumination; surrendered trust offloads the unknowns and measurably lowers the anxiety load of decision-making.',
    tags: ['trust', 'guidance', 'decisions'],
  },
  {
    id: 'gh-blessed-tree', section: 'wisdom', name: 'The Tree by the Rivers (delight in the law)',
    refs: ['Psalms 1:1-3'],
    condition: 'Walk not in ungodly counsel; delight in the law of the LORD; meditate in it DAY AND NIGHT.',
    consequence: 'Planted by rivers, fruit in season, leaf that does not wither — and whatsoever he doeth shall PROSPER.',
    threeD: 'Curate your counsel and your feed. Meditation on the Word is the root system; prosperity is fruit, not a target you aim at directly.',
    outcome: 'Rooted stability and seasonal fruit — productivity that does not dry up when conditions do.',
    psyche: 'What you meditate on day and night becomes your automatic thought pattern — attention is the soil; the mind grows what it is planted by.',
    tags: ['meditation', 'word', 'prosperity', 'roots'],
  },
  {
    // Darrell 2026-07-03: "our pain is in our epidemic and in our bloodline —
    // epigenetics is the data I want to study — how we have been born in
    // iniquities... Yahweh IS GOOD even when I'm not." Pairs with the
    // therapeutic mission (Christina's practice) and the generational break
    // point (gh-break-generational).
    id: 'gh-shapen-iniquity', section: 'wisdom', name: 'Shapen in Iniquity → Truth in the Inward Parts',
    refs: ['Psalms 51:5-6'],
    condition: 'Born already carrying it — "shapen in iniquity" — the bloodline\'s pain arrives pre-installed, before a single choice was yours.',
    consequence: 'Yet He desires TRUTH in the INWARD PARTS and makes you to know WISDOM in the hidden part — the rewrite happens exactly where the inheritance lives.',
    threeD: 'Take the inherited data seriously: the pain in our epidemic and in our bloodline is real, measurable, and not your fault — AND it is addressable, which makes therapeutics holy work. Bring the hidden part to Him and to honest help; the inward parts are where He works.',
    outcome: 'A bloodline\'s pre-installed pain met with truth in the exact place it was written — healing that goes as deep as the inheritance did.',
    psyche: 'The science echoes the Psalm: inherited stress leaves marks on how the bloodline\'s data expresses (the field called epigenetics), and environment, care, and practice can change that expression. Born-in does not mean locked-in — the hidden part can learn wisdom.',
    tags: ['iniquity', 'bloodline', 'healing', 'therapeutics', 'inward'],
  },
  {
    id: 'gh-delight-desires', section: 'wisdom', name: 'Delight → Desires',
    refs: ['Psalms 37:4'],
    condition: 'DELIGHT thyself in the LORD — He becomes the enjoyment, not the vending machine.',
    consequence: 'He gives thee the desires of thine heart — desires reshaped by the delighting, then granted.',
    threeD: 'Chase the Giver, and the gifts reorder themselves. What you delight in rewrites what you want.',
    outcome: 'Wants that are safe to receive — because the delighting formed them first.',
    tags: ['delight', 'desire', 'heart'],
  },
  {
    id: 'gh-meek-inherit', section: 'wisdom', name: 'The Meek Inherit (strength under the General)',
    refs: ['Psalms 37:11', 'Matthew 5:5'],
    condition: 'Meekness — NOT weakness: those who have strength to fight but keep it under the control of the Holy Spirit, The General.',
    consequence: 'They inherit the earth and delight themselves in abundance of peace.',
    threeD: 'Power submitted beats power spent. Hold the strength, take the orders — in the argument, the negotiation, the injustice. The inheritance goes to strength under command, in both dimensions.',
    outcome: 'The earth, and peace in abundance — what the unrestrained fight for and lose, the commanded inherit.',
    psyche: 'Self-control under provocation is strength regulated, not suppressed — the discipline psychologists call emotional regulation, submitted here to a Commander instead of a technique.',
    tags: ['meekness', 'holy-spirit', 'strength', 'peace'],
  },
  {
    id: 'gh-pride-fall', section: 'wisdom', name: 'Pride → Destruction · Humility → Honour',
    refs: ['Proverbs 16:18', 'Proverbs 18:12'],
    condition: 'Pride goes FIRST — it is the leading indicator, before the destruction is visible.',
    consequence: 'Destruction follows pride as mechanically as honour follows humility.',
    threeD: 'Audit for haughtiness the way you audit for debt — it is the earliest warning light on the dashboard. Stay low, stay humble, stay where you are supposed to be.',
    outcome: 'Falls you never took, and honour you never had to demand.',
    psyche: 'Pride is confirmation bias about yourself: it filters out the warning signals until the fall arrives suddenly. Humility keeps the feedback loop open.',
    tags: ['pride', 'humility', 'warning'],
  },
  {
    id: 'gh-wait-renew', section: 'wisdom', name: 'Wait on the LORD → Renewed Strength',
    refs: ['Isaiah 40:31'],
    condition: 'WAIT upon the LORD — the strength swap happens in the waiting, not the striving.',
    consequence: 'Strength RENEWED: mount up as eagles, run and not be weary, walk and not faint.',
    threeD: 'Burnout is running on self-strength past its expiry. Build the waiting — prayer, sabbath, stillness — into the operating rhythm as the recharge cycle, not a luxury.',
    outcome: 'Endurance that outlasts your natural tank, because the tank is no longer yours.',
    psyche: 'The nervous system was not built for unbroken striving; the waiting rhythms (stillness, sabbath, prayer) are where recovery actually happens — burnout is the receipt for skipping them.',
    tags: ['waiting', 'strength', 'endurance', 'rest'],
  },
  {
    id: 'gh-soft-answer', section: 'wisdom', name: 'A Soft Answer Turneth Away Wrath',
    refs: ['Proverbs 15:1'],
    condition: 'The ANSWER chooses the temperature: soft, or grievous.',
    consequence: 'Soft turns wrath away; grievous stirs anger up — the conversation obeys the input.',
    threeD: 'In the heated text thread, the tenant dispute, the family argument: your reply is the thermostat. Run the algorithm before you hit send.',
    outcome: 'De-escalation on demand — conflicts that die at your door instead of in your house.',
    psyche: 'De-escalation is contagious the same way anger is — a lowered voice lowers the room. The first calm reply resets what the whole exchange mirrors.',
    tags: ['speech', 'peace', 'conflict'],
  },

  {
    // Darrell 2026-07-03: "My mother woke me up every day at 6am to discuss
    // the Word... I love her eternally and 3rd-dimensionally... my earthly
    // father wasn't there so life was obviously hard... Yahweh made a Way...
    // He's my Father and family... Forever."
    id: 'gh-train-child', section: 'wisdom', name: 'Train Up a Child (the 6am inheritance)',
    refs: ['Proverbs 22:6', 'Deuteronomy 6:6-7', 'Psalms 27:10'],
    condition: 'TRAIN UP a child in the way he should go — teach the words DILIGENTLY, talking of them when thou liest down and when thou RISEST UP; and where a parent is missing, the LORD takes the child up Himself.',
    consequence: 'When he is OLD, he will not depart from it — the 6am deposits compound for a lifetime; and the fathered-by-Yahweh child gets a Father and a family, Forever.',
    threeD: 'The proof is a living man: a mother who woke her son every day at 6am to discuss the Word, in a house where the earthly father was absent — and decades later that son has not departed from it; he is building The Way into a platform for his own children and his church. Rise up and teach; the hour you choose over sleep is the inheritance.',
    outcome: 'A child who cannot be argued out of what was trained into them — carried by the Father who never misses a morning, loved eternally and 3rd-dimensionally.',
    psyche: 'Daily rhythm at a fixed hour is the deepest form of learning — it becomes identity, not information; and one devoted, consistent caregiver is the single strongest protective factor a hard childhood can have. The 6am mother is both at once.',
    tags: ['training', 'children', 'mother', 'inheritance', 'the-way'],
  },
  {
    // Darrell 2026-07-03: the man-in-the-house wound — the law paid mothers to
    // keep fathers out, and the father is priceless, an amazing asset to a
    // family's future even at 10%. Yahweh's counter-pattern was already
    // written: He Himself fathers the fatherless.
    id: 'gh-father-fatherless', section: 'wisdom', name: 'A Father of the Fatherless (He sets the solitary in families)',
    refs: ['Psalms 68:5-6'],
    condition: 'The fatherless and the solitary exist — a wound the world manufactures (systems have literally paid fathers out of the house) and cannot heal.',
    consequence: 'GOD in His holy habitation IS a father of the fatherless and a judge of the widows; He setteth the solitary IN FAMILIES.',
    threeD: 'Where the earthly father was priced out, the Eternal Father steps in — and He works through a Body that adopts: the church as the family the system broke. A present father is a priceless asset to a family\'s future, even at 10 percent; and where he is absent, the Tribe closes the gap on purpose.',
    outcome: 'No child in the house of God is actually fatherless — the solitary get placed in families, and the generational wound meets the Father who never leaves.',
    psyche: 'Father-absence wounds attachment and identity; a stable fathering presence — natural or the Body standing in — is one of the strongest protective factors a child can have. Yahweh names Himself into exactly that role.',
    tags: ['father', 'fatherless', 'family', 'adoption', 'community'],
  },
  {
    // "we will See with our Hearts — subconsciousness now can See Yahweh's
    // Heart and we are literally inside LOVE."
    id: 'gh-inside-love', section: 'epistles', name: 'Dwell in Love → Dwell in God (literally inside LOVE)',
    refs: ['1 John 4:16'],
    condition: 'Believe the love God hath to us — and DWELL in love, as a residence, not a visit.',
    consequence: 'God IS love; he that dwelleth in love dwelleth IN GOD, and God in him — the address is mutual.',
    threeD: 'Cold-heartedness is what undermined paths, psychological war, and economies not built for your future produce. The counter-move is relocation: live inside LOVE and the heart re-warms, because you are literally inside Him.',
    outcome: 'A warm heart in a cold system — seeing with the heart, because the heart now lives where Love lives.',
    psyche: 'What surrounds you shapes you: a nervous system that dwells in hostility stays armored; one that dwells in secure love softens and can see again. Dwelling in God\'s love is the deepest version of a secure base.',
    tags: ['love', 'dwelling', 'heart', 'warmth'],
  },
  {
    // "a mother to those following The Way Of The Word Will Break
    // Generational Curses."
    id: 'gh-break-generational', section: 'prophets', name: 'The Son Who Sees and Turns (generational curses break)',
    refs: ['Ezekiel 18:14', 'Ezekiel 18:20'],
    condition: 'A son SEES all his father\'s sins — considers them — and does NOT do likewise; he follows The Way of the Word instead.',
    consequence: 'The soul that sinneth, IT shall die — but the son shall NOT bear the iniquity of the father. The inherited pattern has no legal claim on the one who turned.',
    threeD: 'Generational curses break at the person who SEES the pattern and refuses it — a mother or father raising children in The Way is running the break in real time. Name the family pattern out loud, take it to the Word, and end its run in your generation.',
    outcome: 'A bloodline rerouted — what ran for generations stops at you, and what you plant runs forward instead.',
    psyche: 'Intergenerational patterns transmit through modeling and unexamined normalcy; the documented break point is the one who consciously SEES the pattern and chooses different — exactly the mechanism Ezekiel names.',
    tags: ['generations', 'curses', 'family', 'turning', 'the-way'],
  },

  {
    // "Proverbs Algorithms are for the kings of The Eternal King and
    // simultaneously for the Way."
    id: 'gh-honour-kings', section: 'wisdom', name: 'The Honour of Kings (search out the matter)',
    refs: ['Proverbs 25:2'],
    condition: 'It is the glory of God to CONCEAL a thing — the treasure is deliberately hidden, not withheld.',
    consequence: 'The honour of KINGS is to SEARCH OUT a matter — the digging itself is the royalty.',
    threeD: 'You are kings of The Eternal King: study is not homework, it is coronation behavior. Dig the Word, dig the problem, dig the pattern — the concealment is the invitation.',
    outcome: 'The honour — found treasure, and a king formed by the searching.',
    psyche: 'Discovered knowledge binds deeper than delivered knowledge — the effort of the search is what writes it into you. He conceals precisely because finding transforms the finder.',
    tags: ['kings', 'search', 'study', 'glory'],
  },
  {
    id: 'gh-throne-established', section: 'wisdom', name: 'Judge the Poor Faithfully → the Throne Established',
    refs: ['Proverbs 29:14'],
    condition: 'The king that FAITHFULLY judgeth the POOR — justice measured at the bottom, where there is nothing to gain.',
    consequence: 'His throne shall be ESTABLISHED FOR EVER — the durability of the seat is set by the treatment of the least.',
    threeD: 'Whatever you govern — a family, a business, a platform — its permanence is priced by how it treats the people with no leverage. Build for the overlooked first (the community the mainstream failed) and the throne holds.',
    outcome: 'An establishment that outlasts you — because it was founded on the ones who could never repay it.',
    psyche: 'Power is most honestly measured where it is least accountable; integrity toward the powerless is the one signal that cannot be faked — to others or to yourself.',
    tags: ['kings', 'justice', 'poor', 'throne', 'community'],
  },
  {
    id: 'gh-secret-place', section: 'wisdom', name: 'Dwell in the Secret Place → Abide Under the Shadow',
    refs: ['Psalms 91:1-2'],
    condition: 'DWELL in the secret place of the most High — residence, not visits; and SAY it: "He is my refuge and my fortress."',
    consequence: 'Abide under the SHADOW of the Almighty — the covering tracks the dwelling.',
    threeD: 'The shadow only falls on what stays close. Make the secret place the permanent address (the closet, the Word, the abiding) and the protection of Psalm 91 is the climate you live in, not a verse you grab in emergencies.',
    outcome: 'Life under the shadow — covered as a way of being, with a confession that matches the address.',
    psyche: 'Security that is dwelt in, not summoned, changes baseline vigilance — the difference between visiting safety and living from it.',
    tags: ['secret-place', 'dwelling', 'refuge', 'psalm91'],
  },
  {
    // Darrell 2026-07-03: "Give Him Your Heart not just your money — your
    // subconscious... eat the Word."
    id: 'gh-give-heart', section: 'wisdom', name: 'Give Me Thine Heart (not just your money)',
    refs: ['Proverbs 23:26'],
    condition: 'MY SON, GIVE ME THINE HEART — the ask is the heart itself, the subconscious, the eyes\' delight in His ways; the wallet was never the point.',
    consequence: 'The heart given observes His ways — the whole person comes with it, because everything you do flows from where the heart lives.',
    threeD: 'Tithes without the heart is rent, not relationship. Hand over the inner life — what you dwell on, delight in, and default to — and eat the Word until the subconscious sees His Heart.',
    outcome: 'A whole-person surrender the money could never buy — and a heart that sees.',
    psyche: 'Behavior follows the heart\'s attachments, not the ledger: what the subconscious treasures steers the person. Giving Him the heart is giving Him the steering, and the habits follow it home.',
    tags: ['heart', 'surrender', 'subconscious', 'word'],
  },
  // ── THE PROPHETS ──────────────────────────────────────────────────────────
  {
    // "we will stay in the furnace as long as the King wants us to — we're
    // kings, lions of Judah, The Christ's Tribe."
    id: 'gh-furnace', section: 'prophets', name: 'The Furnace and the Fourth Man (but if not)',
    refs: ['Daniel 3:17-18', 'Daniel 3:25'],
    condition: 'Serve Him whether He delivers or not — "our God whom we serve is able to deliver us... BUT IF NOT, we will not serve thy gods." The allegiance is not conditional on the rescue.',
    consequence: 'The fire holds a FOURTH man, like the Son of God — He joins you IN the furnace; and the only thing that burned was what bound them.',
    threeD: 'Stay in the furnace as long as the King wants you there — kings and lions of Judah do not negotiate allegiance with the flame. What the fire actually takes is the ropes.',
    outcome: 'Un-blackmailable faith — company in the fire, bonds burned off, and a testimony the watching king ends up preaching for you.',
    psyche: 'The "but if not" settles the outcome-anxiety in advance: when obedience no longer depends on results, the threat loses its leverage — the psychology of a decision that cannot be re-opened under pressure.',
    tags: ['furnace', 'faithfulness', 'trial', 'judah'],
  },

  {
    // "Human Beings are seedlings of their Father — the Potter, the Shepherd
    // Of Souls."
    id: 'gh-potter-shepherd', section: 'prophets', name: 'Seedlings of the Father (the Potter, the Shepherd of Souls)',
    refs: ['Isaiah 64:8', '1 Peter 2:25'],
    condition: 'Be the clay and know it — "we are the clay, and thou our potter" — a seedling of the Father, work of His hand; and return to the Shepherd when you have strayed.',
    consequence: 'Formed by hands that know the intended shape, and shepherded by the Bishop OF YOUR SOUL — the making and the keeping are both His.',
    threeD: 'A seedling does not design itself; it stays planted, watered, and workable. Stay soft on the wheel — resistance to the shaping is the only thing that prolongs it — and when you wander, the return address is the Shepherd, not the wilderness.',
    outcome: 'A shape you could not have self-designed and a soul under permanent shepherding — grown, not self-made.',
    psyche: 'Identity received from a trusted Maker resolves what identity self-invention never settles: the exhausting audition ends when the clay trusts the Potter\'s intent more than its own blueprint.',
    tags: ['potter', 'clay', 'shepherd', 'soul', 'seedling'],
  },
  {
    id: 'gh-tithe-windows', section: 'prophets', name: 'Prove Me in the Tithe (windows of Heaven)',
    refs: ['Malachi 3:10'],
    condition: 'Bring ALL the tithes into the storehouse — and He says PROVE ME NOW HEREWITH: the one place He invites the test.',
    consequence: 'Windows of Heaven opened; blessing poured out beyond room to receive it.',
    threeD: 'The tithe is the family\'s standing integration test with Heaven — first fruits first, then watch the month behave. The budget line IS the altar.',
    outcome: 'A provably open Heaven over the family economy — tested, not theorized.',
    tags: ['tithe', 'stewardship', 'provision', 'testing'],
  },
  {
    id: 'gh-return-return', section: 'prophets', name: 'Return unto Me → I Will Return unto You',
    refs: ['Malachi 3:7'],
    condition: 'RETURN — the move is yours to make first, however far the drift went.',
    consequence: 'He returns. The nearness is symmetrical and He is faithful to His side of it.',
    threeD: 'Distance from God is never His latency — it is your heading. The way back is one turn, today, not a long rehabilitation.',
    outcome: 'Restored nearness on demand — the door that never needed picking, only knocking.',
    tags: ['repentance', 'return', 'nearness'],
  },
  {
    id: 'gh-no-weapon', section: 'prophets', name: 'No Weapon Formed Shall Prosper',
    refs: ['Isaiah 54:17'],
    condition: 'The weapon WILL be formed — the promise is not that you will not be targeted.',
    consequence: 'It shall not PROSPER; every accusing tongue is condemned. This is the HERITAGE of the servants of the LORD.',
    threeD: 'Plan for opposition without fearing it: the attack is expected traffic, the failure of the attack is inherited. Answer accusation with the heritage, not anxiety.',
    outcome: 'Unshaken operations under fire — attacks that arrive and die on schedule.',
    tags: ['protection', 'warfare', 'heritage'],
  },
  {
    id: 'gh-word-void', section: 'prophets', name: 'My Word Shall Not Return Void',
    refs: ['Isaiah 55:11'],
    condition: 'The Word goes FORTH out of His mouth — planted, spoken, sown, taught.',
    consequence: 'It does NOT return void: it accomplishes what He pleases and prospers in the thing it was sent to.',
    threeD: 'Sow Scripture into children, notes, sermons, songs, and this platform without measuring instant results — the Word carries its own completion guarantee.',
    outcome: 'Every deployment of the Word lands — including the ones you never see report back.',
    tags: ['word', 'sowing', 'guarantee', 'teaching'],
  },

  // ── THE GOSPELS ───────────────────────────────────────────────────────────
  {
    id: 'gh-door-christ', section: 'gospels', name: 'The Door (no way to eternity but through Christ)',
    // Captured from Darrell's spoken word into the app, 2026-07-09: "Yahweh
    // expects us to understand situational analysis — the only way for us to
    // listen to Him is to analyze His algorithms, His ways... comprehend what
    // Yahweh means when He says certain things, like when you're not going to
    // go through His door, or if you don't come through Christ you can't get
    // to the eternity — these are the algorithms we want to process and
    // understand."
    refs: ['John 10:9', 'John 14:6', 'Matthew 7:13-14', 'Acts 4:12'],
    condition: 'Jesus IS the door and the way — entry to the Father, salvation, and eternity runs through Him and Him alone; the gate is strait and the way narrow.',
    consequence: 'Enter by Him and you are saved, go in and out, and find pasture; refuse the door and there is no other — "neither is there salvation in any other."',
    threeD: 'Run the situational analysis Yahweh expects: every path you are weighing — a belief, a plan, an identity, a hope of eternity — either goes through the Door or it does not. There is no side gate, no negotiated entrance, no equivalent way. Analyze His algorithm exactly as He states it: the condition is THROUGH CHRIST; the consequence is eternity or exclusion. Process it, comprehend it, and choose the Door while it stands open.',
    outcome: 'Certainty about the one entrance — a life that stops auditioning alternate doors and walks through the only one that opens into eternity.',
    psyche: 'Ambiguity about ultimate things breeds either anxiety or presumption; a single, stated, analyzable condition (through Christ, or not at all) replaces both with a decision that can actually be made.',
    tags: ['door', 'salvation', 'eternity', 'the way', 'situational-analysis'],
  },
  {
    id: 'gh-seek-first', section: 'gospels', name: 'Seek First the Kingdom',
    refs: ['Matthew 6:33'],
    condition: 'Seek FIRST the Kingdom of God and His righteousness — priority order, not portfolio balance.',
    consequence: 'ALL THESE THINGS — the food, the clothing, the provision the nations chase — added unto you.',
    threeD: 'Order the calendar and the budget by the Kingdom first and watch the "all these things" column fill itself. Provision is a byproduct of priority.',
    outcome: 'The anxiety economy inverted: needs met as side effects of a rightly ordered life.',
    tags: ['kingdom', 'priority', 'provision'],
  },
  {
    id: 'gh-forgive-forgiven', section: 'gospels', name: 'Forgive → Be Forgiven',
    refs: ['Matthew 6:14-15'],
    condition: 'IF ye forgive men their trespasses — and the mirror case: if ye forgive NOT.',
    consequence: 'Your heavenly Father forgives you — or does not. The channel you extend is the channel you receive through.',
    threeD: 'Unforgiveness is a self-inflicted outage on your own forgiveness supply. Release the debt today; the account it unfreezes is yours.',
    outcome: 'A clear line to the Father — and a heart that carries no one else\'s prison keys.',
    psyche: 'Unforgiveness keeps the offense on replay — rumination that re-injures the rememberer. Release the debt and the mind stops serving the sentence with the offender.',
    tags: ['forgiveness', 'mercy', 'relationships'],
  },
  {
    id: 'gh-ask-seek-knock', section: 'gospels', name: 'Ask · Seek · Knock',
    refs: ['Matthew 7:7-8'],
    condition: 'Ask. Seek. Knock. Present tense, persistent posture — the asking IS the qualifying.',
    consequence: 'EVERY ONE that asketh receiveth; the seeker finds; to the knocker it is opened.',
    threeD: 'Unasked prayers have a 100% non-receipt rate. Put the requests on the table plainly and keep knocking — persistence is part of the protocol, not a nuisance to Him.',
    outcome: 'Received, found, opened — a life that actually gets what it never stopped asking for.',
    tags: ['prayer', 'persistence', 'asking'],
  },
  {
    id: 'gh-measure-measured', section: 'gospels', name: 'The Measure You Use (judge not · give)',
    refs: ['Matthew 7:1-2', 'Luke 6:38'],
    condition: 'The measure YOU mete — in judgment and in generosity — is the unit of account.',
    consequence: 'It is measured to you AGAIN: judgment for judgment, and for giving — good measure, pressed down, shaken together, running over.',
    threeD: 'You set your own exchange rate. Audit what you deal out in criticism and in generosity; both come back denominated in your own currency.',
    outcome: 'A running-over return on mercy and generosity — and no boomerang judgments in flight.',
    tags: ['judgment', 'generosity', 'measure', 'giving'],
  },
  {
    id: 'gh-rock-house', section: 'gospels', name: 'Build on the Rock (hear AND do)',
    refs: ['Matthew 7:24-25'],
    condition: 'Hear these sayings of Mine AND DO them — the doing is the foundation, not the hearing.',
    consequence: 'The storm comes either way; the house on the rock FELL NOT.',
    threeD: 'Every system in the family — money, marriage, ministry — is either poured on done-Word or on heard-Word. The storm is the audit; schedule the doing now.',
    outcome: 'A house that is still standing after the same storm that flattened the shortcut next door.',
    psyche: 'Knowledge that is never acted on decays; practiced obedience becomes procedural memory — the storm meets reflexes, not intentions.',
    tags: ['obedience', 'foundation', 'storm', 'doing'],
  },
  {
    id: 'gh-lose-find', section: 'gospels', name: 'Lose Your Life → Find It',
    refs: ['Matthew 16:25'],
    condition: 'Whosoever will SAVE his life — self-preservation as the operating system — versus whosoever will LOSE it for My sake.',
    consequence: 'The saver loses; the loser finds. The inversion is total and stated by the King Himself.',
    threeD: 'Every grab at self-protection — hoarded time, guarded comfort, managed image — leaks the very life it guards. Spend yourself where He points and watch life show up.',
    outcome: 'The life you could never have kept, found — by the only door it opens through.',
    tags: ['surrender', 'life', 'inversion'],
  },
  {
    id: 'gh-grain-wheat', section: 'gospels', name: 'The Grain of Wheat (die to multiply)',
    refs: ['John 12:24'],
    condition: 'Except a corn of wheat FALL INTO THE GROUND AND DIE — the burial is the mechanism.',
    consequence: 'It abideth alone if it does not; it bringeth forth MUCH FRUIT if it does.',
    threeD: 'The gift kept safe stays singular. Plant the talent, the savings, the idea, the self — multiplication is on the far side of a real burial, not a hedge.',
    outcome: 'Much fruit from what you finally stopped protecting.',
    tags: ['death', 'multiplication', 'fruit', 'sowing'],
  },
  {
    id: 'gh-abide-fruit', section: 'gospels', name: 'Abide in the Vine → Much Fruit',
    refs: ['John 15:5', 'John 15:7'],
    condition: 'ABIDE in Him and His words abide in you — connection as a continuous state, not a visit.',
    consequence: 'Much fruit, and ask-what-ye-will granted; severed from Him: NOTHING. The dependency is absolute.',
    threeD: 'Productivity in the Kingdom is a connection metric, not an effort metric. Guard the abiding (Word in, prayer up, obedience out) and the fruit takes care of itself.',
    outcome: 'Fruit that persists and prayers that land — the yield of a branch that never unplugged.',
    tags: ['abiding', 'fruit', 'prayer', 'connection'],
  },
  {
    id: 'gh-believe-life', section: 'gospels', name: 'Believe on the Son → Everlasting Life',
    refs: ['John 3:16'],
    condition: 'God so loved that He GAVE His only begotten Son; the condition on our side: believe on Him.',
    consequence: 'Not perish, but everlasting life. The rescue is finished; the receiving is the choice.',
    threeD: 'The Gospel is the one algorithm everything else runs inside. Every soul is on the line and everyone gets their turn to decide — agree to follow the Son Home.',
    outcome: 'Everlasting life — the outcome all the other outcomes exist to serve.',
    tags: ['gospel', 'salvation', 'belief', 'soul'],
  },
  {
    // Darrell 2026-07-03: "Never focus on self more than Yahweh's Word... He
    // matters more than anything... understand and overstand or stand on His
    // Word like He walked on water — you will walk on serpents and scorpions
    // etc, corporations and haters etc... His Word ARE Amazing!!!"
    id: 'gh-stand-on-word', section: 'gospels', name: 'Stand On His Word (walk on water, tread on serpents)',
    refs: ['Luke 10:19', 'Matthew 14:29', 'John 3:30'],
    condition: 'The self is never the focus — He must increase, I must decrease. Stand ON the Word the way He walked ON the water: the footing is His, not yours.',
    consequence: 'Power to tread on serpents and scorpions, and over ALL the power of the enemy — and nothing shall by any means hurt you. Peter walked on the water WHILE his eyes held the Word who called him.',
    threeD: 'Understand it, overstand it, then STAND on it. The serpents and scorpions come dressed as corporations and haters now — same enemy, same authority over them. Keep the focus off self and on the Word; the moment Peter looked at the wind instead of the Word, the footing went. His Word ARE amazing.',
    outcome: 'Footing that holds where nothing should hold — over the water, over the serpents, over the corporations and the haters — because the ground you stand on is Him.',
    psyche: 'Self-focus under threat amplifies the threat (the spotlight turns inward and the wind looks bigger); attention anchored on something sturdier than the self is what steadies the walker. The Word is the sturdiest attention anchor there is.',
    tags: ['authority', 'word', 'focus', 'faith', 'footing'],
  },

  // ── THE EPISTLES ──────────────────────────────────────────────────────────
  {
    id: 'gh-die-daily', section: 'epistles', name: 'Die Daily (ready to go Home at any time)',
    refs: ['1 Corinthians 15:31', 'Luke 9:23'],
    condition: 'I die DAILY — the cross taken up daily, self put down on a schedule, not once at conversion.',
    consequence: 'A follower who is ready at ANY time — because the dying is already done today, going Home holds no terror.',
    threeD: 'Every morning, put the old man down before he runs the day: preferences, offense, the right to yourself. This 3rd-dimensional space is not Home; live packed.',
    outcome: 'Readiness as a way of life — nothing left to settle when the call comes, see you when you get there.',
    psyche: 'Daily surrender is exposure practice against the fear of death itself — rehearsed release, so the final letting-go is a practiced motion, not a first attempt.',
    tags: ['death-to-self', 'daily', 'readiness', 'home'],
  },
  {
    id: 'gh-kenosis', section: 'epistles', name: 'The Son Came Off the Throne (down is the way up)',
    refs: ['Philippians 2:8-9'],
    condition: 'He humbled Himself — off the Throne of Glory, found in fashion as a man, obedient unto death, even the death of the cross.',
    consequence: 'WHEREFORE God also hath highly exalted Him and given Him a Name above every name.',
    threeD: 'The King set the pattern personally: descent before exaltation, obedience before the Name. Whatever He asks you to step down from is the staircase.',
    outcome: 'Exaltation on God\'s timing and terms — the only kind that cannot be taken back.',
    tags: ['humility', 'jesus', 'obedience', 'exaltation'],
  },
  {
    id: 'gh-confess-believe', section: 'epistles', name: 'Confess + Believe → Saved',
    refs: ['Romans 10:9'],
    condition: 'Confess with thy MOUTH the Lord Jesus, and believe in thine HEART that God raised Him from the dead — both organs engaged.',
    consequence: 'Thou SHALT be saved. Stated as a certainty, not a probability.',
    threeD: 'Salvation\'s interface is startlingly simple on purpose — mouth and heart in agreement. Say it plainly, believe it actually, and help others reach the same two steps.',
    outcome: 'Saved — with a testimony that fits in one sentence and stands forever.',
    tags: ['salvation', 'confession', 'faith'],
  },
  {
    // Darrell 2026-07-03: "Explicitly telling the truth can hurt or feel good
    // — it depends on the perspective of the person... finding ways to
    // reflect on Truth is important to each 3rd-dimensional soul... whatever
    // tribe you're from."
    id: 'gh-truth-love', section: 'epistles', name: 'Truth in Love (the wound of a friend, the freedom of the mirror)',
    refs: ['Ephesians 4:15', 'John 8:32', 'Proverbs 27:6'],
    condition: 'SPEAK the truth — but IN LOVE; and receive it knowing "faithful are the wounds of a friend." The same truth hurts or heals by the perspective it lands in.',
    consequence: 'Speaking truth in love, ye GROW UP into Him in all things — and ye shall KNOW the truth, and the truth shall make you FREE. The growth and the freedom are downstream of the telling and the receiving.',
    threeD: 'Every 3rd-dimensional soul needs ways to reflect on truth — whatever tribe they are from. Build and be the mirror that reflects without judging: truth offered as care grows a person; the same truth thrown as a weapon armors them. Check the love before you speak, and check your perspective before you flinch.',
    outcome: 'Souls that can look at the truth and grow from it — freed by the mirror instead of wounded by the throw.',
    psyche: 'Feedback lands by relationship and framing, not just accuracy: the identical fact heard from a trusted friend heals, and from a perceived enemy injures. Perspective is the receiver the truth tunes through — which is why the mirror must never judge.',
    tags: ['truth', 'love', 'mirror', 'perspective', 'freedom'],
  },
  {
    id: 'gh-renew-mind', section: 'epistles', name: 'Renew the Mind → Prove the Will',
    refs: ['Romans 12:2'],
    condition: 'Be NOT conformed to this world; be TRANSFORMED by the renewing of your mind.',
    consequence: 'You PROVE — test and demonstrate — that good, acceptable, perfect will of God.',
    threeD: 'The mind is the module where transformation is installed. Feed it the Word, starve the conforming feeds, and God\'s will stops being a mystery and starts being your lived test result.',
    outcome: 'Discernment upgraded from guessing His will to proving it.',
    psyche: 'Transformation runs through thought patterns — the mind can be re-trained (the Word in, the conforming feeds out) until the new pattern is the default. Renewal is neuroplasticity under the Spirit\'s direction.',
    tags: ['mind', 'transformation', 'discernment'],
  },
  {
    // Darrell 2026-07-03: "Higher Priority Code From The 4th-dimensional
    // King... all other data has to come under submission to the Word Of
    // Yahweh — Jesus' Body we the church eat."
    id: 'gh-higher-priority', section: 'epistles', name: 'Higher Priority Code (every thought brought into captivity)',
    refs: ['2 Corinthians 10:5', 'Colossians 1:17-18'],
    condition: 'Cast down imaginations and every high thing that exalteth itself against the knowledge of God — no data stream runs at His priority level.',
    consequence: 'EVERY thought brought into captivity to the obedience of Christ — and He is BEFORE all things, the Head of the Body, that in all things He might have the PREEMINENCE. The Word preempts; everything else yields the processor.',
    threeD: 'Run the priority scheduler on purpose: headlines, feeds, fears, and philosophies are lower-priority processes — when they conflict with the Word, they get preempted, not merged. The church eats the Body of the King; His code is what we run on.',
    outcome: 'A mind under one Kernel — the 4th-dimensional King\'s code executing first, and every other input demoted to advisory.',
    psyche: 'Attention is a priority queue whether you manage it or not; deciding IN ADVANCE which authority wins conflicts is what spares the mind from relitigating every intrusive thought on arrival.',
    tags: ['thoughts', 'captivity', 'preeminence', 'priority', 'word'],
  },
  {
    // "There was a church — then America made a white church, and a black
    // church was born out of that hell hole and still trying to thrive by
    // following Yahweh... struggling readers and all... by our obedience to
    // the Way... priceless though, because the King's Blood IS."
    id: 'gh-church-born-fire', section: 'epistles', name: "The Church Born in the Fire (priceless, because the King's Blood is)",
    refs: ['1 Peter 1:18-19', '1 Peter 2:9'],
    condition: 'Redeemed NOT with corruptible things, as silver and gold — the worth was never set by the market, the country, or the ones who drew the dividing line.',
    consequence: 'But with the PRECIOUS BLOOD of Christ — a chosen generation, a royal priesthood, called out of darkness into His marvellous light. The price paid sets the worth, and the price was the King\'s Blood.',
    threeD: 'There was a church; a nation divided it, and the black church was born out of that fire — and still thrives by following Yahweh, struggling readers and all, by obedience to the Way. Serve that church FIRST: read the Word aloud for the ones still learning to read it, build the tools the excluded were never given, and price nothing by the world that mispriced them.',
    outcome: 'A people whose value is fixed in the Blood — unrepriceable by any nation\'s ledger — thriving in the light they were called into.',
    psyche: 'Worth assigned by exclusion internalizes as shame; worth fixed by an unpayable price paid FOR you rewrites the self-assessment at the root — the redeemed identity outranks the rejected one.',
    tags: ['church', 'redemption', 'blood', 'community', 'priesthood'],
  },
  {
    id: 'gh-resist-flee', section: 'epistles', name: 'Submit · Resist → he Flees',
    refs: ['James 4:7-8'],
    condition: 'SUBMIT yourselves to God first — then resist the devil; draw nigh to God.',
    consequence: 'he WILL flee from you; and He draws nigh to you. Both movements are guaranteed responses.',
    threeD: 'The order matters: submission powers the resistance. Unsubmitted resistance is noise; submitted resistance routs the adversary every time it is run.',
    outcome: 'An enemy in retreat and a God drawing near — the battlefield rearranged by two obediences.',
    tags: ['warfare', 'submission', 'resistance', 'nearness'],
  },
  {
    // Darrell 2026-07-03: "Born again with His gift of a new spirit — we were
    // dead in sin... could not have received that without the King coming to
    // the 3rd-dimensional operational and giving His Blood to restart the
    // systems and simultaneously get His children."
    id: 'gh-quickened', section: 'epistles', name: 'Dead in Sin → Quickened (the Blood restarts the system)',
    refs: ['Ephesians 2:1', 'Ezekiel 36:26', 'Ephesians 1:7'],
    condition: 'The starting state is DEAD in trespasses and sins — not sick, not underperforming: dead. A dead system cannot restart itself.',
    consequence: 'He QUICKENED you — a new heart and a NEW SPIRIT put within, redemption THROUGH HIS BLOOD — the King came into the 3rd-dimensional operational in person, and the restart and the adoption ran in the same transaction.',
    threeD: 'Stop trying to self-repair what needed resurrection: the new spirit is a GIFT received, not a refactor achieved. Live like a restarted system — new heart installed, old stony one decommissioned — and remember what the restart cost.',
    outcome: 'Alive — genuinely new-spirited, blood-bought, and simultaneously collected as His child in the same act that raised you.',
    psyche: 'Self-help assumes a functioning self to help; the Gospel diagnoses deeper and therefore heals deeper — receiving a new operating spirit outperforms endlessly patching the old one, and the gratitude of the rescued is a different fuel than the striving of the self-made.',
    tags: ['born-again', 'blood', 'new-spirit', 'quickened', 'adoption'],
  },
  {
    // Darrell 2026-07-03: "His Word doesn't return void... period... more
    // than conquerors... my mother put me out young and said I was a disgrace
    // and a disappointment — but the biblical scriptures say Jesus separates,
    // so the government created the pressure Yahweh wants, because Jesus only
    // does what The Father wants." Sits beside gh-train-child on purpose:
    // the same mother gave the 6am inheritance AND the wound — both true,
    // and the Word she planted did not return void even when she turned.
    id: 'gh-more-than-conquerors', section: 'epistles', name: 'More Than Conquerors (the separation cannot separate)',
    refs: ['Romans 8:35-37', 'Matthew 10:36', 'Isaiah 55:11'],
    condition: 'The separation comes — even from inside the house: "a man\'s foes shall be they of his own household." Tribulation, distress, rejection by the very hands that raised you — all named IN the list.',
    consequence: 'NONE of it shall separate you from the love of Christ — "Nay, in all these things we are MORE than conquerors through him that loved us." And the Word planted in you does not return void, even when the planter turns.',
    threeD: 'Being put out is not being cut off: the door that closed was a pressure the Father permitted for a purpose, because Jesus only does what the Father wants. Grieve the wound honestly, forgive (we are eternal anyway), and watch the 6am seed keep growing — the Word outlasts the wounder, period.',
    outcome: 'A conqueror-and-then-some: wounds that could not reach the love, a separation that could not separate, and a planted Word still compounding decades past the door that shut.',
    psyche: 'Parental rejection cuts identity at the root; healing holds two truths at once — the gift was real AND the wound was real — and reframes the rejection as redirection without excusing the harm. That double-truth is what makes forgiveness possible without self-erasure.',
    tags: ['conquerors', 'separation', 'rejection', 'word-not-void', 'love'],
  },
  {
    // Darrell 2026-07-03: "I've always felt loved because of the Word... no
    // depression, just fighting the good fight... enduring the world... Yahweh
    // IS GOOD AND OUR JOY IS OUR STRENGTH — NOT happiness, that's reliable
    // based on situations, not Joy... we would laugh after getting beat up
    // inside and outside our home, then we learned how to fight, and the Word
    // used that as exercise... amazing." The joy-vs-happiness distinction plus
    // Hebrews 12:11's own word for it: EXERCISED thereby.
    id: 'gh-good-fight-exercise', section: 'epistles', name: 'The Good Fight (joy is strength — happiness is weather)',
    refs: ['1 Timothy 6:12', 'James 1:2-3', 'Hebrews 12:11'],
    condition: 'The fight comes — inside the home and outside it; the chastening "for the present seemeth to be joyous" to no one; the world must be endured, not escaped.',
    consequence: 'Fight the GOOD fight of faith and lay hold on eternal life; count it ALL joy — the trying of your faith worketh patience — and the grievous season yields the peaceable fruit of righteousness to them which are EXERCISED thereby.',
    threeD: 'Do not wait on happiness — it is weather, indexed to the situation. Joy is indexed to Yahweh, so it holds while the situation swings. Laugh after the beating (that is not denial, that is the anchor holding), learn to fight, and let the Word run the beating as a training set: exercised thereby.',
    outcome: 'Loved because of the Word regardless of the day\'s score — no depression, a good fight being fought, and every past beating repurposed as the exercise that built the fighter.',
    psyche: 'Happiness is situation-indexed; joy is identity-indexed — an anchor, not weather. Laughter after trauma from a soul anchored outside the trauma is resilience, not repression; what research later named post-traumatic growth, Hebrews named first: exercised thereby.',
    tags: ['joy', 'good-fight', 'exercise', 'endurance', 'strength'],
  },
  {
    // Darrell 2026-07-03: "Seated inside Heavenly Places right now — we souls
    // are eternally blessed of Yahweh, just have to support each other while
    // we grow."
    id: 'gh-seated-heavenly', section: 'epistles', name: 'Seated in Heavenly Places (right now — support each other while we grow)',
    refs: ['Ephesians 2:6', 'Ephesians 1:3', 'Galatians 6:2'],
    condition: 'In Christ — raised up TOGETHER and made to sit TOGETHER; the seating is His past-tense act, not your future achievement.',
    consequence: 'Seated in heavenly places IN CHRIST JESUS, already blessed with ALL spiritual blessings there — souls eternally blessed of Yahweh, right now, while still walking the 3rd dimension.',
    threeD: 'Live FROM the seat, not TOWARD it: the position is settled, so the remaining work is each other — bear ye one another\'s burdens while we grow. The seat is singularly yours; the growing is done together.',
    outcome: 'Identity that does not wobble with circumstances — already seated, already blessed — and a Body that carries each other up the growth curve.',
    psyche: 'Striving FOR a status and living FROM a status run on different fuel: the settled seat removes the performance anxiety, which is exactly what frees a person to spend themselves supporting someone else\'s growth.',
    tags: ['seated', 'heavenly-places', 'identity', 'burdens', 'growth'],
  },
  {
    // Darrell 2026-07-03: "YAHWEH got it — revenge and all... no thoughts
    // until I do... We Eternal anyway... forgive..."
    id: 'gh-vengeance-his', section: 'epistles', name: "Vengeance Is His (we're eternal anyway — forgive)",
    refs: ['Romans 12:19-21'],
    condition: 'Avenge NOT yourselves — give place unto wrath; feed the hungry enemy; be not overcome of evil.',
    consequence: '"Vengeance is Mine; I will repay, saith the Lord" — the repaying is already assigned, at a higher court than yours; and good OVERCOMES evil.',
    threeD: "Drop the case — Yahweh's got it, revenge and all, so spend no thoughts on it. We are eternal anyway: a grudge is a 3rd-dimensional expense an eternal being does not need to carry. Forgive, feed the enemy if he's hungry, and let the Judge keep His own docket.",
    outcome: 'A free head and clean hands — the offense handed to a Court that cannot be bribed, and evil overcome by the good you did instead.',
    psyche: 'Revenge planning is rumination with a scheduled relapse — it keeps the injury live. Transferring the case to a trusted higher justice is the one release that satisfies the fairness instinct without re-injuring you.',
    tags: ['forgiveness', 'vengeance', 'release', 'eternal'],
  },
  {
    id: 'gh-humble-exalt', section: 'epistles', name: 'Humble Yourself Under His Hand → Exalted',
    refs: ['1 Peter 5:6'],
    condition: 'Humble yourselves under the MIGHTY HAND of God — the placement is voluntary.',
    consequence: 'He exalts you IN DUE TIME — the promotion is His action on His clock.',
    threeD: 'Self-promotion and His exaltation are mutually exclusive queues; you can only stand in one. Take the low place on purpose and leave the timing in the mighty hand.',
    outcome: 'Lifting that arrives stamped "due time" — unforceable, unfakeable, unremovable.',
    tags: ['humility', 'promotion', 'timing'],
  },
  {
    id: 'gh-confess-cleanse', section: 'epistles', name: 'Confess → He Is Faithful to Forgive',
    refs: ['1 John 1:9'],
    condition: 'IF we confess our sins — named, owned, brought into the light.',
    consequence: 'He is FAITHFUL and JUST to forgive and to cleanse from ALL unrighteousness — His character is the guarantee.',
    threeD: 'Confession is the family\'s error-correction protocol: fast, specific, and safe, because the response is fixed by His faithfulness, not your performance.',
    outcome: 'A clean slate on demand — forgiveness with a service-level guarantee signed in His character.',
    psyche: 'Named faults lose their power to fester; confession moves shame out of the dark loop and into a relationship where it is answered — the healthiest possible error-handling.',
    tags: ['confession', 'forgiveness', 'cleansing'],
  },
  {
    // Darrell 2026-07-03: "He knew us before the foundation of the earth and
    // gave us His Spirit when we open the doors of our hearts to Him — and
    // another voice we won't hear. I SEE YOU YAHWEH."
    id: 'gh-sheep-voice', section: 'gospels', name: 'My Sheep Hear My Voice (another voice they will not follow)',
    refs: ['John 10:27', 'John 10:5', 'Ephesians 1:4'],
    condition: 'Belong to the Shepherd — chosen in Him BEFORE the foundation of the world, His Spirit given when the door of the heart opens.',
    consequence: 'My sheep HEAR My voice, and I know them, and they follow Me — and a stranger will they NOT follow, for they know not the voice of strangers. The discernment is built into the belonging.',
    threeD: 'Voice recognition is trained by exposure: the more of His Word in you, the more instantly a strange voice registers as strange — the feeds, the philosophies, the fear all sound off-key. Some of us are not from here originally; the accent of Home gives it away.',
    outcome: 'Un-deceivable ears — a life steered by one Voice, with the strangers automatically flagged.',
    psyche: 'Recognition beats analysis: the trained ear rejects the counterfeit before the mind finishes arguing about it — which is why saturation in the true Voice outperforms cataloguing every false one.',
    tags: ['voice', 'sheep', 'discernment', 'foundation', 'spirit'],
  },
  {
    // "In a closet so He Will Teach you... it's His Will."
    id: 'gh-closet', section: 'gospels', name: 'The Closet (in secret, He teaches — and rewards openly)',
    refs: ['Matthew 6:6'],
    condition: 'Enter thy CLOSET, shut thy door, pray to thy Father WHICH IS IN SECRET — the unwitnessed meeting is the condition.',
    consequence: 'Thy Father which seeth in secret shall reward thee OPENLY — the private room has a public output.',
    threeD: 'The closet is the classroom: no audience, no performance, just you and the Teacher — it is His will to teach you there. Build the secret meeting into the day before the public one.',
    outcome: 'Taught in secret, rewarded openly — a public life funded by a private one.',
    psyche: 'Every audience bends behavior toward performance; removing all witnesses is the only setting where the unedited self shows up — which is exactly the self He teaches.',
    tags: ['prayer', 'secret', 'closet', 'teaching'],
  },
  {
    // Darrell 2026-07-03: "Christ invested in the 12 — we want to use His
    // investment platform and seed it like He says: feed my sheep... yes
    // King... Pastor Lee and BG seeded This Word inside my soul — I'm doing
    // the same thing with the same content — it's His Will."
    id: 'gh-feed-sheep', section: 'gospels', name: "Feed My Sheep (the King's investment platform)",
    refs: ['John 21:17', '2 Timothy 2:2'],
    condition: 'Love Him? Then FEED HIS SHEEP — the King\'s own investment mandate, given three times so it could not be missed; and commit what you heard to FAITHFUL men who shall teach OTHERS ALSO.',
    consequence: 'Christ invested in twelve and the deposit is still compounding two thousand years later — four generations in one verse (Paul → Timothy → faithful men → others also): the only investment platform with returns that never stop running.',
    threeD: 'Run His platform, not a new one: seed the same Word that was seeded in you. The chain is live and personal — Pastor Lee and Bishop Gwin seeded This Word into one soul, and that soul is now seeding the same content into a family, a church, and a platform. Same deposit, next generation. Yes, King.',
    outcome: 'A deposit that outlives every depositor — sheep fed, teachers taught, and the Word compounding down generations you will never meet.',
    psyche: 'People invest where they were invested in: being poured into creates both the capacity and the felt obligation to pour into others — the healthiest debt a soul can carry, and the engine of every durable lineage.',
    tags: ['investment', 'sheep', 'discipleship', 'generations', 'seeding'],
  },
  {
    // Darrell 2026-07-03: "not just die — suffer for righteousness' sake:
    // they Will Be Filled."
    id: 'gh-filled-righteousness', section: 'gospels', name: 'Hunger and Suffer for Righteousness → Filled, and the Kingdom',
    refs: ['Matthew 5:6', 'Matthew 5:10', '1 Peter 3:14'],
    condition: 'Hunger and THIRST after righteousness — and when it costs you, be persecuted FOR RIGHTEOUSNESS\' SAKE, not for foolishness.',
    consequence: 'They SHALL BE FILLED; theirs IS the kingdom of heaven; and suffering for righteousness\' sake, ye are HAPPY — the filling and the Kingdom are attached to the hunger and the cost.',
    threeD: 'Aim the appetite: want what He calls righteous, not whatever else — our souls are on the line. When standing for it draws fire, that is not the algorithm failing; it is the algorithm running. Only in the wilderness does He set the table in front of your enemies.',
    outcome: 'Filled — not just enduring. The hunger satisfied, the Kingdom yours, and a happiness the persecution cannot repossess.',
    psyche: 'Appetite is trainable: what you repeatedly seek rewires what you crave. Naming persecution as expected cost (not personal failure) is the reframe that keeps conviction from collapsing into shame under social pressure.',
    tags: ['righteousness', 'hunger', 'persecution', 'filled', 'kingdom'],
  },
  {
    id: 'gh-tested-soul', section: 'epistles', name: 'Every Soul Gets Its Turn (the testing)',
    refs: ['James 1:12', '1 Peter 1:7'],
    condition: 'Endure the temptation; the trial of your faith — MORE PRECIOUS than gold tried in fire — everyone gets their turn to be tested by the Lord.',
    consequence: 'The crown of life, promised to them that love Him; faith found unto praise and honour and glory at His appearing.',
    threeD: 'The test is not a malfunction — it is the qualification round, and no one skips it. No more lucifers inside Heaven: the Kingdom seats the tested. Suffer like someone who knows a crown is on the other side.',
    outcome: 'A crown — and a faith with a fire-tested assay mark no one can dispute.',
    psyche: 'Tested strength is the only strength you can trust under load — and knowing the test is universal (everyone gets their turn) strips the isolation out of suffering.',
    tags: ['testing', 'crown', 'endurance', 'faith'],
  },

  {
    // "GIVE LESS TO him who gives little..." — the sower sets the harvest.
    id: 'gh-sow-bountifully', section: 'epistles', name: 'The Sower Sets the Harvest (sparingly or bountifully)',
    refs: ['2 Corinthians 9:6-7'],
    condition: 'He which soweth SPARINGLY — and he which soweth BOUNTIFULLY; each gives as he purposeth in his heart, not grudgingly, for God loveth a CHEERFUL giver.',
    consequence: 'Reap sparingly, or reap bountifully — the harvest is denominated in the sowing; who gives little is given little.',
    threeD: 'You choose your own return rate at planting time — in money, in mercy, in the Body. Set the purpose in the heart first, then sow like someone who believes the equation.',
    outcome: 'A bountiful harvest on purpose — and the cheerfulness that turns giving from tax into worship.',
    psyche: 'Grudging giving rehearses scarcity; cheerful purposed giving rehearses abundance and agency — the giver\'s own posture is the first thing the sowing changes.',
    tags: ['sowing', 'giving', 'harvest', 'cheerful'],
  },
  {
    // "the Tribe appreciation is shown each Sunday and Wednesday we congregate
    // ... Forsake not the brethren — they need you and you may need them one day."
    id: 'gh-assembling', section: 'epistles', name: 'Forsake Not the Assembling (the Tribe congregates)',
    refs: ['Hebrews 10:24-25'],
    condition: 'CONSIDER one another — and do NOT forsake the assembling of yourselves together, as the manner of some is.',
    consequence: 'Provoked unto love and to good works, exhorting one another — and SO MUCH THE MORE as ye see the day approaching. The gathering compounds as the clock runs down.',
    threeD: 'Sunday and Wednesday the Tribe congregates — that is the algorithm running, not a routine. They need you, and you may need them one day; the connection with the Body is where the love gets shown and the strength gets traded.',
    outcome: 'A Body that holds — provoked to love, stocked with good works, and nobody standing alone when their day comes.',
    psyche: 'Isolation corrodes conviction and health alike; regular embodied gathering is among the most protective rhythms a person can keep. The command and the psychology agree: do not skip the assembling.',
    tags: ['assembly', 'church', 'body', 'brethren', 'tribe'],
  },

  // ── REVELATION ────────────────────────────────────────────────────────────
  {
    id: 'gh-faithful-crown', section: 'revelation', name: 'Faithful unto Death → the Crown of Life',
    refs: ['Revelation 2:10'],
    condition: 'Fear NONE of those things thou shalt suffer; be thou faithful UNTO DEATH — the endurance has no early exit clause.',
    consequence: 'I will give thee a CROWN OF LIFE — from the King\'s own hand.',
    threeD: 'Faithfulness is measured at the finish line, not the front gate. Hold the post through the whole tribulation window; the crown is specified in the same sentence as the suffering.',
    outcome: 'The crown of life — the King\'s answer to a faithfulness that would not quit.',
    tags: ['faithfulness', 'crown', 'endurance'],
  },
  {
    id: 'gh-overcome-throne', section: 'revelation', name: 'Overcome → Sit With Me in My Throne',
    refs: ['Revelation 3:21'],
    condition: 'To him that OVERCOMETH — the same path He walked: "even as I also overcame."',
    consequence: 'Granted to SIT WITH HIM in His throne — the family seated with the Son, as He sat down with the Father.',
    threeD: 'The invitation is to a bloodline family with throne seating — Forever Eternal Beings asking us in. Overcoming is the family resemblance; the seat is already named.',
    outcome: 'A seat at the Throne — adoption completed at the highest address there is.',
    tags: ['overcoming', 'throne', 'family', 'adoption'],
  },
  {
    id: 'gh-door-sup', section: 'revelation', name: 'Open the Door → He Comes In to Sup',
    refs: ['Revelation 3:20'],
    condition: 'He stands at the door and KNOCKS; hear His voice and OPEN the door — the handle is on your side.',
    consequence: 'He comes IN and sups with you, and you with Him — the table, again, is the destination.',
    threeD: 'The King does not force the lock. The daily question is whether the door of the house, the schedule, and the heart is opened to the Knock — and supper is the reward.',
    outcome: 'The King at your table and you at His — fellowship as the algorithm\'s final output.',
    tags: ['invitation', 'fellowship', 'table', 'door'],
  },
  {
    id: 'gh-nothing-unclean', section: 'revelation', name: 'Nothing That Defileth Enters (no more lucifers in the Kingdom)',
    refs: ['Revelation 21:27'],
    condition: 'The gate condition of the City is absolute: nothing that defiles, works abomination, or makes a lie enters in.',
    consequence: 'Only they which are WRITTEN in the Lamb\'s book of life — no liars, thieves, killers, destroyers, nor conquerors; the rebellion does not get a second run.',
    threeD: 'Heaven\'s access control is the reason the testing matters: no more lucifers inside the Kingdom of Yahweh. Get in the Book — and live like someone whose name is in it.',
    outcome: 'A City that can never be corrupted again — and your name written where it counts forever.',
    tags: ['holiness', 'book-of-life', 'city', 'kingdom'],
  },
  {
    // Darrell 2026-07-03: "Freedom by the word of their testimony... If they
    // eat the Word their word and testimonies will align... Give credit to
    // the person who deserves it... Eternal Algorithms — Yahweh's Perspectives
    // And Will, as high above our thoughts as the heavens are from the earth."
    // The last line is his own definition of the Eternal Algorithms space —
    // Isaiah 55:8-9 is why the study exists at all.
    // ── HE ALREADY KNOWS THE SOUL ──────────────────────────────────────────────
    // Darrell 2026-07-04 (from the Luke 2 Simeon + Anna reading): "Study this
    // based on Yahweh's Way of already knowing souls and what to expect. Look for
    // these types of patterns across the whole biblical scriptures." The pattern
    // runs Torah -> Revelation: He knows the soul BEFORE the meeting, tells them
    // what to expect, sets the exact appointment, and keeps it to the letter — and
    // (Judas) His foreknowledge never cancels the soul's own accountable choice.
    // ── THE WORD IS THE 4TH-DIMENSIONAL FRAME ──────────────────────────────────
    // Darrell 2026-07-04 (DR-0097): capitalize "the Word" because He is the
    // higher-priority, pre-temporal reality — the Programmer who framed the worlds
    // before time, the Outside Agent the sciences see in the design and will not
    // honor. Two algorithms carry the teaching (verses verbatim, DR-0076).
    id: 'gh-word-framed-worlds', section: 'gospels', name: 'The Word Framed the Worlds (the Outside Agent before time)',
    refs: ['John 1:1-3', 'Hebrews 11:3', 'Colossians 1:16-17'],
    condition: 'In the beginning was the Word, and the Word was God; the worlds were FRAMED by the word of God, and by Him all things were created and consist — He is before all things.',
    consequence: 'Reality is authored, not accidental. The One who wrote the code of the worlds stands OUTSIDE and BEFORE them — the 4th-dimensional Author, not a 3rd-dimensional part of the system He made.',
    threeD: 'Read Scripture as the Programmer\'s own word about the world He wrote, not as one more 3D data source. Order your operational life UNDER the higher frame: the Author\'s intent outranks the system\'s defaults. Give Him the Honor the design is screaming for.',
    outcome: 'A life lived inside the true frame — creature to Creator, aligned to the Author\'s purpose instead of drifting inside the machine as if it made itself.',
    psyche: 'Treating the cosmos as authored rather than accidental reorders every lesser priority under one ultimate one — the most coherent, load-bearing frame a mind can stand on.',
    tags: ['the-word', 'creation', 'logos', '4d', 'outside-agent'],
  },
  {
    id: 'gh-clearly-seen-without-excuse', section: 'epistles', name: 'Clearly Seen, Without Excuse (they knew God and glorified Him not)',
    refs: ['Romans 1:20-21'],
    condition: 'His eternal power and Godhead are CLEARLY SEEN in the things He made — the design testifies to the Designer, so every observer is without excuse.',
    consequence: 'The verdict falls not on ignorance but on WITHHELD honor: "when they knew God, they glorified Him not as God, neither were thankful" — and the heart that will not give the glory is darkened.',
    threeD: 'When you see the fingerprints of the Author — in the cell, the cosmos, the conscience — GIVE the glory out loud; do not admire the design and rob the Designer. The sciences that map His handiwork and refuse His name model the exact refusal Paul names; you do the opposite.',
    outcome: 'A mind kept from darkening because it returns the honor the evidence demands — thankful, undimmed, giving Yahweh the Glory the wise withhold.',
    tags: ['the-word', 'romans', 'without-excuse', 'honor-and-glory', 'accountability'],
  },
  {
    id: 'gh-known-before-formed', section: 'prophets', name: 'Known Before You Were Formed (the purpose predates you)',
    refs: ['Jeremiah 1:5'],
    condition: 'Before He formed you in the belly He KNEW you; before you came out of the womb He set you apart and ordained your purpose.',
    consequence: 'Your identity and calling are not invented by you under pressure — they are RECOGNIZED. You were known before you could perform.',
    threeD: 'Stop auditioning for a purpose God assigned before your first breath. Ask what you were made for, not whether you qualify — the qualification predates you.',
    outcome: 'A settled identity that circumstances cannot un-choose, because the choosing came before the circumstances.',
    psyche: 'Grounding worth in a pre-existing, unearned belovedness rather than in performance is the most stable base for identity to bear stress on.',
    tags: ['known', 'identity', 'calling', 'foreknowledge'],
  },
  {
    id: 'gh-searched-and-known', section: 'wisdom', name: 'Searched and Known (every word before it is on your tongue)',
    refs: ['Psalms 139:1-4'],
    condition: 'He has SEARCHED you and known you — your downsitting and uprising, your thought afar off, every word before it is on your tongue.',
    consequence: 'You are never unseen and never misread by Him. There is no version of you He has not already met.',
    threeD: 'Live transparent before the One who already sees. Drop the mask in prayer — He is not gathering information, He is inviting honesty. Bring Him the very thought you were hiding.',
    outcome: 'The rest of being fully known and not cast out — the end of performing for the Audience who already read the script.',
    tags: ['known', 'searched', 'transparency', 'psalm'],
  },
  {
    id: 'gh-appointment-kept', section: 'gospels', name: 'The Kept Appointment (Simeon and Anna, positioned at the very hour)',
    refs: ['Luke 2:26', 'Luke 2:36-38'],
    condition: 'To a waiting, devout soul the Holy Ghost revealed the appointment — Simeon would not see death before he saw the Lord\'s Christ — and brought him into the temple in the Spirit at the exact hour; Anna, who departed not from the temple, came in that same instant.',
    consequence: 'God primes the prepared soul and KEEPS the appointment to the letter — the promise has a kept date, and He positions His witnesses at the very moment.',
    threeD: 'Keep waiting IN the Spirit and stay where He leads — the temple, the prayer, the ready posture. Divine appointments are not luck: you show up prepared and He supplies the timing. Be a Simeon; be an Anna — positioned, and there at the instant.',
    outcome: 'You meet the very thing you were promised — on time — because you kept the posture and He kept the clock.',
    tags: ['appointment', 'simeon', 'anna', 'waiting', 'holy-ghost'],
  },
  {
    id: 'gh-told-before-he-came', section: 'torah', name: 'Told a Day Before He Came (Behold the man)',
    refs: ['1 Samuel 9:15-17'],
    condition: 'The LORD told Samuel in his ear a DAY before Saul came — "To morrow about this time I will send thee a man" — and when Samuel saw him said, "Behold the man whom I spake to thee of."',
    consequence: 'God briefs His servant ahead of the encounter and confirms it in the moment — the person in front of you may be a sent appointment you were prepared for.',
    threeD: 'Trust the nudge that goes ahead of the meeting. When someone arrives "out of nowhere," ask whether Heaven sent them; steward the encounter as briefed, not random.',
    outcome: 'You recognize the God-sent person at the door because you were told before they came.',
    tags: ['appointment', 'samuel', 'saul', 'foreknowledge', 'sent'],
  },
  {
    id: 'gh-no-guile-figtree', section: 'gospels', name: 'Seen Under the Fig Tree (He knew the man before the meeting)',
    refs: ['John 1:47-48'],
    condition: 'Before Philip called Nathanael, while he was yet under the fig tree, Jesus SAW him — and named his true heart: "an Israelite indeed, in whom is no guile."',
    consequence: 'He knows what to expect from each soul — the private moment, the real character — before the first word. Pretense has nothing to work with.',
    threeD: 'You cannot impress Him and you cannot fool Him — so stop trying. Be real; He already saw you under your fig tree. Let being fully known disarm the performance.',
    outcome: 'The freedom of the seen: worship without a mask, because the One you meet already knows the person He is meeting.',
    psyche: 'Being accurately known and still received is the exact opposite of shame — the one condition under which a person can finally stop hiding.',
    tags: ['known', 'nathanael', 'figtree', 'no-guile'],
  },
  {
    id: 'gh-provider-prepared', section: 'torah', name: 'The Provider Commanded Ahead (I have commanded a widow there)',
    refs: ['1 Kings 17:9'],
    condition: 'Before Elijah reached Zarephath, God had ALREADY commanded the provider: "behold, I have commanded a widow woman there to sustain thee."',
    consequence: 'Your provision is pre-arranged at the OTHER end of the obedience — the supply is briefed before you go.',
    threeD: 'Obey the "arise and go" before you can see the supply. God has often already spoken to the person who will sustain you; the going is your part, the commanding is His.',
    outcome: 'You walk into provision that was set up before you left — because you moved on the word, not on the sight.',
    tags: ['provision', 'elijah', 'widow', 'prepared'],
  },
  {
    id: 'gh-foreknew-betrayer', section: 'gospels', name: 'He Knew the Betrayer (foreknown is not the same as faithful)',
    refs: ['John 13:11'],
    condition: '"For He knew who should betray Him" — He knew from the beginning who believed not and who would hand Him over, and washed his feet anyway.',
    consequence: 'Being foreknown is NOT the same as being faithful: God\'s knowledge of a soul never cancels that soul\'s own choice, and each still answers for it. The pattern cuts both ways.',
    threeD: 'Do not presume on being known — Judas was known and still chose. Let "He knows me" produce reverence, not entitlement; the One who knows the betrayer knows you, and loves you toward repentance while there is still time.',
    outcome: 'A sober, grateful walk — fully known, still chosen, and warned in love that His foreknowledge never removes your accountability.',
    tags: ['foreknowledge', 'judas', 'accountability', 'choice'],
  },
  {
    // ── HE DECLARES THE END FROM THE BEGINNING ─────────────────────────────────
    // Darrell 2026-07-04: "Yahweh tells the end from the beginning because He IS
    // THE ONE no one else can do that — He is in the past, present and future at
    // the same time... our minds can't even comprehend that... look at our human
    // bodies that are dying — we can't even keep them working without Yahweh; we
    // are eternally doomed." He alone stands outside time (the 4D Author, DR-0097),
    // is past finding out, and holds our very breath in His hand. Verses verbatim.
    id: 'gh-end-from-beginning', section: 'prophets', name: 'He Declares the End From the Beginning (only Yahweh can)',
    refs: ['Isaiah 46:9-10'],
    condition: '"I am God, and there is none else; I am God, and there is none like me, Declaring the end from the beginning, and from ancient times the things that are not yet done." Only the One outside time can tell the end before the beginning arrives.',
    consequence: 'What He purposes stands: "My counsel shall stand, and I will do all my pleasure." History is not up for grabs — the One who cannot be surprised already wrote its end, and no rival can.',
    threeD: 'Anchor your peace to His declared end, not the day\'s headline. When the middle of the story is chaos, remember Who already published the last chapter — and that only He could. Live from the ending He announced, not the fear the moment sells.',
    outcome: 'Steadiness in the middle of the story, because the One outside time has already secured the end.',
    psyche: 'Certainty about the ultimate outcome is the strongest buffer a mind has against present uncertainty — and here that certainty rests on the only One who already inhabits the outcome.',
    tags: ['end-from-beginning', 'sovereignty', 'only-yahweh', 'time', 'isaiah'],
  },
  {
    id: 'gh-first-and-last', section: 'prophets', name: 'The First and the Last (past, present, and future at once)',
    refs: ['Isaiah 44:6', 'Revelation 1:8'],
    condition: '"I am the first, and I am the last; and beside me there is no God" — "I am Alpha and Omega... which is, and which was, and which is to come, the Almighty." He is in the past, the present, and the future at the same time.',
    consequence: 'He bookends all of time and stands outside it — no moment of yours is behind Him or ahead of Him; He is already there. Nothing about your timeline is news to Him.',
    threeD: 'Bring Him the thing you dread in the future AND the thing you regret in the past — He is Lord of both at once. Stop living as if your worst yesterday or scariest tomorrow is outside His reach; He is already standing in both.',
    outcome: 'Rest that spans your whole timeline, because the First and the Last already holds every part of it.',
    tags: ['first-and-last', 'alpha-omega', 'eternity', 'past-present-future'],
  },
  {
    id: 'gh-past-finding-out', section: 'epistles', name: 'His Ways Past Finding Out (our minds cannot comprehend Him)',
    refs: ['Romans 11:33', 'Isaiah 55:8-9'],
    condition: '"O the depth of the riches both of the wisdom and knowledge of God! how unsearchable are His judgments, and His ways past finding out!" — "as the heavens are higher than the earth, so are My ways higher than your ways."',
    consequence: 'His mind is not a bigger version of yours — it is categorically higher. What you cannot comprehend about Him is not a gap to be closed but the very evidence that He is God and you are not.',
    threeD: 'Let the parts of Him you cannot figure out drive worship, not doubt. Trade the demand to understand everything for trust in the One who does. When His way makes no sense to your 3D logic, bow rather than shrink Him to your size.',
    outcome: 'Humility that rests instead of frets — worshipping the unsearchable God instead of resenting a god small enough to fully explain.',
    tags: ['unsearchable', 'higher-ways', 'humility', 'incomprehensible', 'romans'],
  },
  {
    id: 'gh-breath-in-his-hand', section: 'wisdom', name: 'Your Breath Is in His Hand (we cannot keep ourselves alive)',
    refs: ['Job 12:10', 'Acts 17:28', 'Psalms 103:15-16'],
    condition: '"In whose hand is the soul of every living thing, and the breath of all mankind" — "in Him we live, and move, and have our being." Man\'s days are as grass; the wind passes over it, and it is gone.',
    consequence: 'You do not keep yourself alive. Every heartbeat is on loan; the dying body you cannot repair is held together breath by breath by Him. Apart from Him you are dust and eternally doomed; in Him is your life.',
    threeD: 'Receive each day as borrowed breath and spend it on what is eternal. Stop trusting the frail machine of the body as if it were self-sustaining; number your days, and give the Lender the life He is holding open. Depend on Him, out loud.',
    outcome: 'A rightly-sized life — grateful, dependent, spent on the eternal — because you know Who is holding your breath.',
    psyche: 'Honestly reckoning with mortality, rather than denying it, is what reorders a life toward what actually lasts — and here the reckoning ends in dependence on the One who holds the breath, not in despair.',
    tags: ['breath', 'frailty', 'dependence', 'mortality', 'in-him-we-live'],
  },
  {
    id: 'gh-wages-and-gift', section: 'epistles', name: 'The Wage and the Gift (doomed apart from Him, Life through the Son)',
    refs: ['Romans 6:23'],
    condition: '"For the wages of sin is death; but the gift of God is eternal life through Jesus Christ our Lord." Two ledgers: what sin PAYS, and what God GIVES.',
    consequence: 'Left to our own account we are eternally doomed — death is the earned wage. But the gift cannot be earned, only received: eternal life, through the Son, is offered to the very ones who could never pay.',
    threeD: 'Stop trying to earn what is a gift, and stop pretending the wage is not real. Receive the Son; then live as one who was doomed and got given Life instead — grateful, not entitled, and quick to hand the same gift to others.',
    outcome: 'A settled eternity received, not achieved — doom exchanged for Life through Jesus, and a heart that gives the gift away.',
    tags: ['wages-of-sin', 'gift-of-god', 'eternal-life', 'doom-and-rescue', 'romans'],
  },
  {
    // ── ONLY YAHWEH SAVES: MONEY CANNOT, THE WORLD IS OCCUPIED, DEATH IS A DOOR ─
    // Darrell 2026-07-04: "money can't help us only Yahweh, and He engineered
    // this to be The Way because we left Him and went to His sworn enemy and he
    // became the father and god of this world... we all leave time / the 3rd-
    // dimensional space for the eternal 4th-dimensional space; where you go and
    // why is what we are studying for that crown." Verses verbatim. (The Genesis 6
    // cosmology is TAUGHT below as the Word shows it — DR-0098: we teach the Word,
    // we do not stage a debate — not hedged as "contested.")
    id: 'gh-money-cannot-redeem', section: 'wisdom', name: 'Money Cannot Ransom a Soul (only Yahweh redeems)',
    refs: ['Psalms 49:6-8', 'Proverbs 11:4'],
    condition: 'Those who trust in wealth cannot ransom a soul: "None of them can by any means redeem his brother, nor give to God a ransom for him" — and "riches profit not in the day of wrath."',
    consequence: 'Money buys nothing at the one border that matters. The redemption of a soul is too costly for any human currency; only Yahweh can pay it — and "righteousness delivereth from death," not riches.',
    threeD: 'Stop asking money to do what only Yahweh can. Steward wealth for the Kingdom, but anchor your security in the Redeemer, not the balance. When the day of wrath is the question, the only sufficient answer is His righteousness applied to you.',
    outcome: 'Security relocated from a number to the Redeemer — freed from the lie that enough money can save what only He can.',
    tags: ['money', 'redemption', 'only-yahweh', 'day-of-wrath', 'psalm'],
  },
  {
    // Darrell 2026-07-08 (DR-0130): "Not just what the jury says, evidence we
    // have even the evidence the judge dismisses comes into the eternal 4th
    // dimensional courts and the impact on life during life... is what is
    // still seen and impacts." The two-courts doctrine, seeded as the named
    // pattern (the DR's routed opportunity, 2026-07-15).
    id: 'gh-two-courts', section: 'wisdom', name: 'The Two Courts (man’s court is not the court of record)',
    refs: ['Ecclesiastes 12:14', 'Luke 12:2', 'Hebrews 4:13'],
    condition: 'Every work — WITH every secret thing, whether good or evil — stands before Him: "nothing covered, that shall not be revealed," and "all things are naked and opened unto the eyes of him with whom we have to do."',
    consequence: 'God shall bring every work into judgment. The evidence a judge dismisses, the case that settles sealed, the wrong a government permits — none of it leaves the record; man’s court is real, but it is not the court of record.',
    threeD: 'Live for the senior docket. Never measure your integrity by what human systems catch or excuse — a cleared name before men can still be a full file before Yahweh, and a conviction before men is not His verdict either. Confess and restore on the record that counts (the Zacchaeus road), and never help hide what He has already seen.',
    outcome: 'Integrity calibrated to the eternal 4th-dimensional court — free from both the false comfort of "never charged" and the false despair of man’s misjudgment.',
    psyche: 'Accountability to an all-seeing standard removes the moral hazard of "what I can get away with" — conduct stabilizes when the audit is understood to be total and certain.',
    tags: ['two-courts', 'judgment', 'accountability', 'record', 'justice'],
  },
  {
    id: 'gh-god-of-this-world', section: 'epistles', name: 'The God of This World (we left Him; the world is occupied, not neutral)',
    refs: ['2 Corinthians 4:4', 'John 8:44', '1 John 5:19'],
    condition: 'We left Him, and "the whole world lieth in wickedness": "the god of this world hath blinded the minds of them which believe not," and to those who follow the lie Jesus says, "Ye are of your father the devil."',
    consequence: 'There are only two fathers and two kingdoms. Apart from the Light of the gospel, the usurper who became the god of this world keeps the mind blind — the default state is captivity, not neutrality.',
    threeD: 'Do not mistake the world-system\'s default for neutral ground — it is occupied. Come under the Light deliberately: renounce the lie and its father, and let the gospel un-blind what the god of this world darkened. Choose your Father on purpose.',
    outcome: 'Eyes opened out of the default blindness — transferred from the kingdom of the usurper into the Kingdom of the Son.',
    tags: ['god-of-this-world', 'the-fall', 'two-fathers', 'blindness', 'light'],
  },
  {
    id: 'gh-appointed-then-judgment', section: 'epistles', name: 'Appointed Once to Die (death is a doorway to the eternal, then the judgment)',
    refs: ['Hebrews 9:27', '2 Corinthians 5:8'],
    condition: '"It is appointed unto men once to die, but after this the judgment" — and to be "absent from the body" is to be "present with the Lord." Every soul leaves this life for the eternal, then gives account.',
    consequence: 'Death is a doorway, not a wall: you leave the 3rd-dimensional body once, and what waits is the judgment and His presence. Where you go, and why, is settled by how you lived here — this is the exam the crown is offered for.',
    threeD: 'Live today as one certain to stand there: study for the crown, keep short accounts, and store where moth does not corrupt. Let the fixed appointment of death make you serious about the eternal instead of numb to it.',
    outcome: 'A life aimed past the doorway — ready to be absent from the body and present with the Lord, studying now for the crown then.',
    tags: ['death', 'judgment', 'eternity', 'crown', 'appointed'],
  },
  {
    // ── THE UNSEEN WAR ON THE MIND, AND THE ONE WHO ACTUALLY KNOWS THE HEART ────
    // Darrell 2026-07-04: "evil 4th-dimensional gods can introduce thoughts and
    // watch us..." Taught as the Word shows it (DR-0098: teach the Word, do not
    // stage a debate); verses verbatim (DR-0076). The counterfeit suggests and
    // watches from OUTSIDE — but only Yahweh knows the heart. He is THE ONE.
    id: 'gh-enemy-injects-thoughts', section: 'gospels', name: 'Not Every Thought Is Yours (the enemy injects; you take captive)',
    refs: ['John 13:2', 'Acts 5:3', '2 Corinthians 10:5'],
    condition: 'The enemy injects thoughts: "the devil having now put into the heart of Judas... to betray him" (John 13:2); "why hath satan filled thine heart to lie" (Acts 5:3). A suggestion arrives that did not originate with you.',
    consequence: 'Not every thought in your head is from you — some are planted. But a planted thought is not a committed one: you can be "casting down imaginations... and bringing into captivity every thought to the obedience of Christ."',
    threeD: 'NOTICE the thought, TEST it against the Word, CAPTURE it, REDIRECT it (the Mind of Christ). Stop treating every arriving thought as self and settled; inspect the mail before you sign for it. A suggestion refused at the door never becomes an act.',
    outcome: 'A guarded mind — thoughts sorted at the gate, the enemy\'s injections refused, only the obedience of Christ let through.',
    psyche: 'The gap between a thought arriving and a thought being acted on is where all freedom lives; naming an intrusive thought as not-me instead of fusing with it is exactly what breaks its grip.',
    tags: ['thoughts', 'enemy', 'captive-thoughts', 'mind-of-christ', 'temptation'],
  },
  {
    id: 'gh-only-he-knows-the-heart', section: 'torah', name: 'He Watches — but Only Yahweh Knows the Heart (the counterfeit is not omniscient)',
    refs: ['1 Peter 5:8', '1 Kings 8:39', 'Jeremiah 17:10'],
    condition: 'The adversary "walketh about... seeking whom he may devour" (1 Peter 5:8) — he watches and prowls. But "thou, even thou only, knowest the hearts of all the children of men" (1 Kings 8:39); "I the LORD search the heart" (Jeremiah 17:10).',
    consequence: 'The counterfeit observes you from the outside and suggests — but he is NOT omniscient. Only Yahweh knows the heart. The enemy watches; God KNOWS. They are not equals, and that difference is your safety.',
    threeD: 'Do not fear the watcher as though he were God — he is not. Guard the outside he can read (your eyes, words, company) AND bring the inside to the only One who actually knows it. Live for the Audience who knows your heart, not the accuser who is only guessing at it.',
    outcome: 'Freedom from the fear of an all-seeing enemy — because the only One who truly sees the heart is the One who loves you and covers you.',
    tags: ['watching', 'only-yahweh-knows', 'counterfeit', 'the-heart', 'not-omniscient'],
  },
  {
    id: 'gh-sons-of-god-and-giants', section: 'torah', name: 'The Sons of God and the Giants (taught as the Word shows it)',
    refs: ['Genesis 6:1-4', 'Job 1:6', 'Job 38:7', 'Numbers 13:33'],
    condition: 'The Word shows it plainly: "the sons of God saw the daughters of men... and they took them wives," and "there were giants in the earth in those days; and also after that" (Genesis 6:2,4). The Word\'s own usage names the "sons of God" as heavenly beings before His throne (Job 1:6; 38:7).',
    consequence: 'A real incursion left a real mark on the human timeline — mighty men, men of renown; giants before the flood, "and also after that" (the sons of Anak, Numbers 13:33). We teach it as it reads, worked the way the Word explains — not staged as a debate.',
    threeD: 'Read the Word by the Word: let Job 1:6 and 38:7 define "sons of God" before any outside frame. Take the account seriously — the war over the human line is old and real — and stand in the line of the promised Seed who crushes the serpent.',
    outcome: 'A sober, Word-grounded view of the unseen war on humanity — neither spooked by it nor explaining it away, standing under the Seed who already won.',
    tags: ['sons-of-god', 'giants', 'genesis-6', 'the-word-explains-the-word'],
  },
  {
    id: 'gh-angels-left-their-estate', section: 'epistles', name: 'The Angels That Left Their Estate (already sentenced)',
    refs: ['Jude 1:6', '2 Peter 2:4'],
    condition: '"The angels which kept not their first estate, but left their own habitation, He hath reserved in everlasting chains under darkness unto the judgment of the great day" (Jude 6); "God spared not the angels that sinned, but cast them down... to be reserved unto judgment" (2 Peter 2:4).',
    consequence: 'Rebellion has already been judged and sentenced — the fallen are on a chain and a clock. Their end is fixed; they are not free agents but condemned prisoners awaiting the great day.',
    threeD: 'Fight FROM victory, not FOR it. The powers arrayed against you are already sentenced; resist them (James 4:7) from the standing of a King whose enemies are in chains, not from the panic of an even fight.',
    outcome: 'Courage grounded in a verdict already rendered — the enemy is a condemned prisoner, and you serve the Judge.',
    tags: ['fallen-angels', 'judgment', 'chains', 'already-sentenced'],
  },
  {
    id: 'gh-spirits-seek-a-body', section: 'gospels', name: 'When spirits Seek a House (empty is not enough — be filled)',
    refs: ['Matthew 12:43-45'],
    condition: '"When the unclean spirit is gone out of a man, he walketh through dry places, seeking rest, and findeth none. Then he saith, I will return into my house from whence I came out; and when he is come, he findeth it empty, swept, and garnished" (Matthew 12:43-44).',
    consequence: 'Unclean spirits seek a "house" — they crave a body to occupy, and an empty, un-filled life invites a return worse than the first. Cleaned-out is not enough; the house must be OCCUPIED by the right Owner.',
    threeD: 'Do not merely empty (stop a sin, quit a vice) — FILL. Be occupied by the Holy Spirit and the Word so there is no vacancy to return to. Give no place (Ephesians 4:27); a swept-but-empty house is an invitation.',
    outcome: 'A filled, occupied life — no vacancy for the return, the rightful Owner in residence.',
    tags: ['unclean-spirits', 'embodiment', 'empty-house', 'be-filled', 'give-no-place'],
  },
  {
    // ── HAVING THE WORD IS NOT OBEYING IT; THE WORLD IS ENMITY; THY WILL BE DONE ─
    // Darrell 2026-07-04: "American churches, governments, politicians, police...
    // have the Word and purposefully use it to deceive and defend their ways even
    // when the Word explains and gives the solutions... we want Truth for Yahweh's
    // perspective and will. We want to suffer if that is what the King wants —
    // however He wants our souls to prosper. His Word not mine. Those who love the
    // world have enmity with Yahweh." Taught, not debated (DR-0098); verbatim.
    id: 'gh-handling-word-deceitfully', section: 'epistles', name: 'Having the Word Is Not Obeying It (they wield it to defend their ways)',
    refs: ['2 Corinthians 4:2', 'Mark 7:13', '2 Peter 3:16', '2 Timothy 2:15'],
    condition: 'Those who hold the Word can wield it to defend themselves: "handling the word of God deceitfully" (2 Corinthians 4:2), "Making the word of God of none effect through your tradition" (Mark 7:13), wresting the scriptures "unto their own destruction" (2 Peter 3:16).',
    consequence: 'Possessing the Word is not submitting to it. The same text that gives the solution can be twisted to defend the sin — and the twisting destroys the twister. The line is not who HOLDS the Word but who OBEYS it.',
    threeD: 'Do not use the Word to justify your way; let it judge your way. "Rightly dividing the word of truth" (2 Timothy 2:15) means reading it for Yahweh\'s will, not for permission — even when it corrects you, especially when it corrects you.',
    outcome: 'A conscience under the Word instead of over it — using Scripture to find His will, never to defend your own.',
    tags: ['handle-the-word', 'deceit', 'tradition', 'rightly-dividing', 'accountability'],
  },
  {
    id: 'gh-friendship-world-enmity', section: 'epistles', name: 'Friendship With the World Is Enmity With Yahweh (no neutral middle)',
    refs: ['James 4:4', '1 John 2:15-16'],
    condition: '"The friendship of the world is enmity with God: whosoever therefore will be a friend of the world is the enemy of God" (James 4:4). "Love not the world... If any man love the world, the love of the Father is not in him" (1 John 2:15).',
    consequence: 'There is no neutral middle. To love the world-system — the lust of the flesh, the lust of the eyes, and the pride of life — is to stand in enmity with Yahweh. You cannot befriend what rejected the Son and call it harmless.',
    threeD: 'Audit your affections, not only your actions. Where the world has your love, the Father does not. Choose Him over the system on the specific things you are tempted to keep — the friendship is decided in the particulars.',
    outcome: 'Undivided love — the Father\'s, not the world\'s — because you stopped trying to be a friend of both.',
    tags: ['love-not-the-world', 'enmity', 'friendship-with-the-world', 'undivided'],
  },
  {
    id: 'gh-not-my-will-but-thine', section: 'gospels', name: 'Not My Will but Thine (willing to suffer at the King\'s word)',
    refs: ['Luke 22:42', '1 Peter 4:19', '3 John 1:2'],
    condition: 'The King prayed it first: "nevertheless not my will, but thine, be done" (Luke 22:42). We commit our souls to Him even in suffering — "let them that suffer according to the will of God commit the keeping of their souls to Him" (1 Peter 4:19) — while He wills that our soul prosper (3 John 2).',
    consequence: 'His Word, not mine. We will accept suffering IF that is what the King wants — and He is a faithful Creator who wills the soul to prosper, so even the suffering is safe in His hands. Surrender is not loss; it is trust placed in the One who cannot mishandle a committed soul.',
    threeD: 'Pray the harder half of the King\'s own prayer: "not my will, but Thine." When His way costs you, commit your soul to the faithful Creator and keep doing good — His will over your comfort, His Word over your preference.',
    outcome: 'A soul kept safe in surrender — willing to suffer at the King\'s word, and prospering under His will even through the cost.',
    psyche: 'Surrendering the outcome to a trusted, faithful authority — instead of white-knuckling control — is what converts suffering from meaningless threat into bearable, even fruitful, trust.',
    tags: ['thy-will-be-done', 'suffering', 'surrender', 'soul-prosper', 'his-word-not-mine'],
  },
  {
    // ── GROW TOGETHER, THEN THE HARVEST SORTS THE CHOICE; THE WORD IS ALREADY IN ─
    // Darrell 2026-07-04: "wheat and tare, or goat and sheep, grow together...
    // their choices exposed to the Truth and they choose to follow Him or not,
    // simply being or not being a liar. Yahweh's Word is already in all our
    // subconscious or hearts; we have to renew our minds with the Holy Word of
    // Yahweh." Taught, not debated (DR-0098); verses verbatim (DR-0076).
    id: 'gh-wheat-and-tares', section: 'gospels', name: 'Let Both Grow Together (the field is mixed until the harvest)',
    refs: ['Matthew 13:30', 'Matthew 13:38-39'],
    condition: '"Let both grow together until the harvest" (Matthew 13:30). The field is the world; the good seed are the children of the Kingdom, the tares the children of the wicked one sown by the enemy; the harvest is the end, and the reapers are the angels (Matthew 13:38-39).',
    consequence: 'Wheat and tares grow in the same field, side by side, until the end — the sorting is not now, it is at the harvest. You cannot always tell them apart, and you are not the reaper.',
    threeD: 'Do not appoint yourself the harvester — you will uproot wheat pulling tares. Live as visible wheat, let the field be mixed for now, and trust the King\'s harvest to sort what your eyes cannot. Your job is to be good seed, not to burn the field.',
    outcome: 'Peace in a mixed field — freed from the burden of judging every soul, faithful as wheat, leaving the harvest to Him.',
    tags: ['wheat-and-tares', 'harvest', 'judgment', 'mixed-field', 'patience'],
  },
  {
    id: 'gh-sheep-and-goats', section: 'gospels', name: 'Sheep and Goats (the growing-together ends in a separating)',
    refs: ['Matthew 25:32-33', 'Matthew 25:46'],
    condition: 'At the end "He shall separate them one from another, as a shepherd divideth his sheep from the goats" (Matthew 25:32-33) — sheep to the right, goats to the left; "these shall go away into everlasting punishment: but the righteous into life eternal" (Matthew 25:46).',
    consequence: 'The growing-together ends in a separating. Exposed to the Truth, each soul\'s choice is revealed — followed Him, or not — and the two destinies are eternal and opposite. There is no third pen.',
    threeD: 'Live now as a sheep who hears the Shepherd\'s voice, because the separation is real and final. Let the certainty of that day make today\'s following serious — the line between sheep and goat is walked in a thousand small obediences before it is drawn at the end.',
    outcome: 'A settled place at His right hand — because you followed the Shepherd here, the separation there holds no fear.',
    tags: ['sheep-and-goats', 'separation', 'two-destinies', 'the-shepherd', 'judgment'],
  },
  {
    id: 'gh-word-written-on-the-heart', section: 'prophets', name: 'The Word Is Already Written on the Heart (renew the mind to it)',
    refs: ['Jeremiah 31:33', 'Romans 2:15'],
    condition: '"I will put my law in their inward parts, and write it in their hearts" (Jeremiah 31:33); the work of the law is "written in their hearts, their conscience also bearing witness" (Romans 2:15). His Word is already inside — in the heart, the conscience, the deep places.',
    consequence: 'No one meets the Word as a total stranger — Yahweh already wrote it on the heart, so the conscience recognizes the Truth the moment it is exposed to it. The choice is not to LEARN a foreign law but to OWN or reject the one already witnessing inside — simply, to be or not to be a liar about what you already know.',
    threeD: 'Renew the mind with the Holy Word (the Mind of Christ) until your conscious thinking agrees with what the heart already knows. Stop arguing with the witness inside; feed it the written Word until your thoughts match the law already engraved on you.',
    outcome: 'A mind renewed into agreement with the Word already on the heart — no longer at war with the Truth it was made to hold.',
    psyche: 'Aligning conscious belief with a deeply-held internal standard, instead of suppressing it, resolves the dissonance that fuels self-deception — integrity is the mind matching the heart.',
    tags: ['written-on-the-heart', 'conscience', 'renew-the-mind', 'new-covenant', 'truth-within'],
  },
  {
    id: 'gh-word-of-testimony', section: 'revelation', name: 'The Word of Their Testimony (eat the Word and the testimony aligns)',
    refs: ['Revelation 12:11', 'Jeremiah 15:16', 'Isaiah 55:8-9', 'Romans 13:7'],
    condition: 'The accuser is overcome by the blood of the Lamb AND by the word of their testimony — and a testimony only carries weight when the mouth and the life run the same Word.',
    consequence: 'EAT the Word — "Thy words were found, and I did eat them" — and it becomes the joy and rejoicing of the heart: the word and the testimony ALIGN, and the aligned testimony overcomes.',
    threeD: 'Freedom comes by the word of your testimony, so feed the testimony: eat the Word daily until what you say and what you lived are the same record. And render honour to whom honour is due — credit the person who deserves it, starting with the Author whose thoughts are as high above ours as the heavens are above the earth. That gap is why these are His algorithms, not ours.',
    outcome: 'A testimony the accuser cannot cross-examine — Word eaten, word spoken, life lived, all one aligned record; and the credit flowing to the One who wrote it.',
    psyche: 'Integrity is the mind\'s load-bearing wall: when the spoken word and the lived record match, there is nothing to defend and no second story to maintain — the alignment itself is the freedom, and giving credit where it is due keeps the self honest about what was received versus achieved.',
    tags: ['testimony', 'overcoming', 'eat-the-word', 'honour', 'alignment'],
  },

  // ── THE SUPPRESSION-OF-TRUTH CLUSTER (Darrell 2026-07-04) ──────────────────
  // "Find the algorithms in the biblical scriptures about letting false
  // both-sides skepticism suppress established fact and real, documented damage —
  // the same ratings-style hedge, aimed at data instead of Scripture. Same thing
  // we do to Yahweh!!!!" These three name that exact move: hold down the evident
  // truth (Rom 1), blur a plain line to seem balanced (Isa 5:20), call a real
  // wound peace (Jer 6:14). The ground of DR-0100 in the Word itself.
  {
    id: 'gh-suppress-the-truth', section: 'epistles', name: 'Holding Down the Truth That Is Plainly Seen (the same thing we do to Yahweh)',
    refs: ['Romans 1:18-22'],
    condition: 'The truth is MANIFEST — "that which may be known of God is manifest in them; for God hath shewed it unto them"; the invisible things "are clearly seen... so that they are without excuse." The evidence is in front of every eye.',
    consequence: 'They HOLD (hold down, suppress) "the truth in unrighteousness" — knew God yet "glorified him not as God," "became vain in their imaginations," the "foolish heart was darkened," and "professing themselves to be wise, they became fools." Suppressing the evident does not erase it; it darkens the one who suppresses and leaves him without excuse.',
    threeD: 'This is the oldest algorithm of the deceived mind: not denying a HIDDEN thing, but holding DOWN a thing plainly seen. Men do it to Yahweh — the design screams a Designer, so they manufacture a "who can really say?" And we do it to plain data — the harm is measured and documented, so we hedge it into "well, both sides." SAME MOVE. Refuse it: name what is clearly seen. Calling the obvious "contested" is not humility; it is suppression, and it darkens the mind that practices it. (This is the ground of DR-0100 — we speak established truth plainly.)',
    outcome: 'A sound, un-darkened mind that honors what is evident — of God and of the world He made — instead of the self-blinding that follows suppressing the truth.',
    psyche: 'Motivated reasoning: when a truth indicts or costs us, the mind reaches for a manufactured doubt to dodge the demand. Naming the truth plainly — even against our own interest — is the discipline that keeps the mind sound and honest.',
    tags: ['truth', 'suppression', 'evidence', 'sound-mind', 'without-excuse', 'dr-0100'],
  },
  {
    id: 'gh-call-evil-good', section: 'prophets', name: 'Woe to Those Who Call Evil Good (blurring a plain line is not neutrality)',
    refs: ['Isaiah 5:20'],
    condition: 'A clear line exists — evil is evil and good is good, light is light and darkness is darkness, bitter is bitter and sweet is sweet.',
    consequence: 'WOE is pronounced on those who INVERT them — "that call evil good, and good evil; that put darkness for light, and light for darkness; that put bitter for sweet, and sweet for bitter." The fog that blurs a plain line to seem even-handed is not neutrality; it is under a woe.',
    threeD: 'The ratings-media trick — "here are both sides, who can really say?" — laid over a thing that is plainly evil or plainly true is exactly Isaiah 5:20. Blurring a clear line to look balanced is not wisdom; the Word calls it a WOE. Keep the line the Word keeps; do not launder darkness into a shade of light.',
    outcome: 'Moral clarity that refuses the fashionable fog — calling good good and evil evil, as He does.',
    psyche: 'False balance is a status move — appearing fair-minded by never landing — but treating a settled matter as open corrodes the very trust it courts. Clarity, not perpetual "both sides," is what a sound mind and a trusted voice require.',
    tags: ['discernment', 'clarity', 'woe', 'no-both-sides', 'dr-0100'],
  },
  {
    id: 'gh-peace-peace', section: 'prophets', name: 'Peace, Peace, When There Is No Peace (minimizing a real wound is a lie)',
    refs: ['Jeremiah 6:14'],
    condition: 'There is a real WOUND — an actual, visible hurt among the people that needs real healing.',
    consequence: 'The false healer treats it "slightly, saying, Peace, peace; when there is no peace." Declaring a real wound healed — or declaring it no-wound — does not heal it; it abandons the wounded, and the Word names it a slight, false healing.',
    threeD: 'Minimizing an obvious, documented harm to keep things comfortable — "it\'s fine, it\'s contested, let\'s not overstate it" — is Jeremiah\'s slight healing. Real love names the wound truly so it can actually be bound up. Do not say "peace" where there is a real, visible hurt; see it, name it, and bring the real cure.',
    outcome: 'Honest care that names the real wound and brings the real cure — instead of a comfortable lie that leaves the hurt festering.',
    psyche: 'Comfort-motivated denial soothes the observer, not the wounded; naming a hard truth plainly is the harder, kinder act, and it is the only path that actually leads to healing.',
    tags: ['truth', 'healing', 'honesty', 'no-minimizing', 'dr-0100'],
  },

  // ── THE JUDGMENT COMMITTED TO THE SON (Darrell 2026-07-05) ──────────────────
  // "Yahweh gives judging the souls on earth over to His Son Jesus Christ — I
  // want to make sure I'm abiding by that eternal covenant, and so do the
  // Kingdom Believers." Taught as the Word states it (DR-0098), every verse
  // verbatim (DR-0076): the Father has committed ALL judgment to the Son
  // (John 5:22), so abiding by the covenant means honoring the Son as the
  // Father is honored, walking through the door the Judge Himself opened,
  // living toward His judgment seat, vacating the seat ourselves, and growing
  // into the under-Judge role promised to the saints. Companion review:
  // docs/99-session-notes/2026-07-05-eternal-covenant-judgment-committed-to-the-son-review.md
  {
    id: 'gh-judgment-committed-to-son', section: 'gospels', name: 'All Judgment Committed unto the Son (the eternal covenant of the court)',
    refs: ['John 5:22-23', 'John 5:26-27'],
    condition: 'The covenant is stated by the Son Himself: "the Father judgeth no man, but hath committed all judgment unto the Son" — with the authority "to execute judgment also, because he is the Son of man."',
    consequence: 'ALL judging of souls runs through Jesus Christ — and the stated purpose of the transfer: "That all men should honour the Son, even as they honour the Father." Withholding that honor from the Son withholds it from the Father who sent Him.',
    threeD: 'Abide by the covenant on purpose: every question of judging a soul routes to His seat, never yours. Honor the Son with the same honor the Father receives — in worship, in speech, in how every soul is handled — because every soul you meet is His case, not yours.',
    outcome: 'A life aligned with Heaven\'s own court order — the Son honored as the Father is honored, and no soul judged from a seat that was never yours.',
    psyche: 'Settled jurisdiction removes two anxieties at once: the dread of a faceless judgment (the Judge has a face and a Name, and He bled for the defendants) and the exhausting burden of playing judge yourself.',
    tags: ['judgment', 'covenant', 'the-son', 'honour', 'jurisdiction'],
  },
  {
    id: 'gh-hear-believe-no-condemnation', section: 'gospels', name: 'Hear and Believe → No Condemnation (the Judge published the exemption)',
    refs: ['John 5:24'],
    condition: '"He that heareth my word, and believeth on him that sent me" — hearing and believing, stated by the Judge Himself in the very breath after the covenant.',
    consequence: '"HATH everlasting life, and shall not come into condemnation; but IS passed from death unto life" — present tense: the verdict moves BEFORE the court date, from the Judge\'s own mouth.',
    threeD: 'The Judge published the exemption clause personally, so take Him at His word: hear the Word, believe the Father who sent Him, and live as one already passed from death unto life. That assurance IS abiding by the covenant — not presumption.',
    outcome: 'The court date without terror — everlasting life already possessed, condemnation already ruled out, on the word of the very Judge who will preside.',
    tags: ['no-condemnation', 'everlasting-life', 'belief', 'assurance'],
  },
  {
    id: 'gh-word-judges-last-day', section: 'gospels', name: 'The Word Judges at the Last Day (the standard is already published)',
    refs: ['John 12:47-48'],
    condition: 'His first advent leads with rescue — "I came not to judge the world, but to save the world" — and for the one who rejects Him: "the word that I have spoken, the same shall judge him in the last day."',
    consequence: 'The standard of the last day is ALREADY PUBLISHED: the Judge\'s own spoken Word. No surprise statutes, no sealed rubric — the exam and the mercy arrived together, and the mercy came first.',
    threeD: 'Study the standard you will be measured by — it is on the table now, in mercy, before it presides then, in judgment. Eat the Word, obey the Word, and teach the Word to the ones you love, because it is the same Word that will judge them.',
    outcome: 'No ambush at the last day — measured by a Word you were given decades to know, love, and live.',
    tags: ['the-word', 'last-day', 'standard', 'mercy-first'],
  },
  {
    id: 'gh-appointed-day-ordained-judge', section: 'epistles', name: 'A Day Appointed, a Judge Ordained (the resurrection is the assurance)',
    refs: ['Acts 17:31', 'Acts 10:42', '2 Timothy 4:1'],
    condition: '"He hath appointed a day, in the which he will judge the world in righteousness by that man whom he hath ordained" — the Lord Jesus Christ, "ordained of God to be the Judge of quick and dead."',
    consequence: 'The day is fixed, the Judge is named, righteousness is the rubric — and the raising of Him from the dead is the "assurance unto all men" that the appointment stands.',
    threeD: 'Preach and testify what the apostles were commanded to: the risen Jesus IS the ordained Judge of the living and the dead. The empty tomb is Heaven\'s public notice of the court date — treat every soul you meet as someone with that appointment on their calendar.',
    outcome: 'A witness with the whole message — not judgment without rescue, and not rescue without the appointed day — sealed by a resurrection nobody can repeal.',
    tags: ['appointed-day', 'ordained', 'resurrection', 'quick-and-dead'],
  },
  {
    id: 'gh-judgment-seat-of-christ', section: 'epistles', name: 'The Judgment Seat of Christ (every one gives account of himself)',
    refs: ['2 Corinthians 5:9-10', 'Romans 14:10-12'],
    condition: '"We must ALL appear before the judgment seat of Christ" — believers included — and "every one of us shall give account of himself to God"; wherefore we labour to be "accepted of him."',
    consequence: 'Each receives "the things done in his body... whether it be good or bad" — the Son reviewing His own family\'s stewardship at His own seat; and every knee bows, every tongue confesses.',
    threeD: 'Live TOWARD that seat: labour to be accepted of Him, keep your own account short — and notice the same passage asks "why dost thou judge thy brother?" The believer\'s energy goes to his OWN account, not his brother\'s case file.',
    outcome: 'A stewardship ready for review — your account current with the Judge, and your brother\'s account left where the covenant put it: with the Son.',
    psyche: 'Auditing your own conduct is actionable and calming; auditing everyone else\'s is unactionable and embittering. The seat assigns each person the one docket they can actually do something about — their own.',
    tags: ['judgment-seat', 'account', 'stewardship', 'acceptance'],
  },
  {
    id: 'gh-vacate-the-seat', section: 'epistles', name: 'One Lawgiver — Vacate the Seat (who art thou that judgest another?)',
    refs: ['James 4:12', 'Romans 14:4', '1 Corinthians 4:5'],
    condition: '"There is one lawgiver, who is able to save and to destroy: who art thou that judgest another?" — "Who art thou that judgest another man\'s servant?" — and "judge nothing before the time, until the Lord come."',
    consequence: 'The seat is occupied — by covenant. Passing verdict on a soul is not merely unkind; it is sitting in the Son\'s chair, before His session, without His commission. And His servant stands anyway: "God is able to make him stand."',
    threeD: 'Abiding by the covenant is mostly a vacating: discern fruit (the Word commands that much), but hand every VERDICT on a soul to the Judge it was covenanted to. When the urge to sentence someone rises, say it plainly: that case is the Son\'s, before the time is His too.',
    outcome: 'Clean hands and a light docket — souls handed to their actual Judge, and a heart free of cases it was never assigned.',
    psyche: 'Carrying verdicts on other people is a load the mind was never built for — resentment is the interest on a case you cannot close. Transferring jurisdiction is the release that judging never delivers.',
    tags: ['one-lawgiver', 'vacate-the-seat', 'no-usurping', 'before-the-time'],
  },
  {
    id: 'gh-saints-judge-with-him', section: 'epistles', name: 'The Saints Shall Judge the World (Kingdom Believers in training for the bench)',
    refs: ['1 Corinthians 6:2-3', 'Revelation 20:4'],
    condition: '"Do ye not know that the saints shall judge the world?... Know ye not that we shall judge angels?" — and John "saw thrones, and they sat upon them, and judgment was given unto them."',
    consequence: 'Kingdom Believers are being trained for the bench UNDER the Judge: judgment is GIVEN to them at His seat, on His terms, in His session — never seized ahead of Him. The same covenant that forbids usurping the seat now promises seats then.',
    threeD: 'Practice the under-Judge role exactly where the Word assigns it now: settle the small matters inside the Body instead of dragging brethren before the world, and grow the discernment the future bench requires — under His commission, on His clock.',
    outcome: 'A Believer in training for real thrones — faithful with the smallest matters in the Body now, seated with the Judge then.',
    psyche: 'Deferred authority is the deepest test of character: the one who can hold real capability without grabbing the gavel early is the one safe to hand it to — which is exactly what the training period is measuring.',
    tags: ['saints-judge', 'kingdom-believers', 'thrones', 'training', 'body'],
  },
  {
    id: 'gh-judge-comes-with-reward', section: 'revelation', name: 'The Judge Comes With the Reward in His Hand (love His appearing)',
    refs: ['Revelation 22:12', '2 Timothy 4:8'],
    condition: '"Behold, I come quickly; and my reward is with me, to give every man according as his work shall be" — the Lord, "the righteous judge," with a crown for "all them also that love his appearing."',
    consequence: 'The Judge arrives carrying the payroll: reward in hand, work the unit of account, and a crown of righteousness laid up for everyone who loved the sight of Him coming.',
    threeD: 'Work like the reward is already in His hand — it is — and check your posture toward the Judge: the covenant turns His appearing from a courtroom summons into the family\'s payday. Love His appearing; literally look forward to the Judge.',
    outcome: 'Judgment day reframed by covenant — the Judge you honored arriving as the Rewarder you loved.',
    tags: ['reward', 'appearing', 'crown', 'righteous-judge'],
  },
  // --- Spoken teaching captured (Darrell, 2026-07-21): Pastor A.R. Bernard,
  // "navigating modern society through faith, critical thinking, and spiritual
  // maturity." Twelve deterministic studies distilled FROM the sermon; every verse
  // fetched verbatim KJV (DR-0076). Theme 2 is framed as owning the Word, not
  // relativizing it, to honor DR-0098 (teach the Word, don't stage a both-sides
  // debate). Theme 5 grounds Bernard's "God is beyond our dimension" in the
  // existing 4th-dimensional frame (DR-0097, Colossians 1:16-17). ---
  {
    id: 'gh-god-not-colorblind', section: 'revelation', name: 'God Is Not Colorblind (every kindred, tongue, people, and nation)',
    refs: ['Revelation 5:9'],
    condition: 'Before the throne the redeemed are gathered "out of every kindred, and tongue, and people, and nation" — their distinctions named and KEPT, not erased, bought by the Blood.',
    consequence: 'God sees each of us in the totality of our lived experience; the Kingdom\'s vision is CELEBRATED diversity, not flattened sameness. "God is colorblind" sounds fair but blurs a person\'s context — and a context you refuse to see is one whose real obstacles and marginalization you stop being sensitive to.',
    threeD: 'Do not claim to "not see" someone\'s tribe, tongue, or story to feel unbiased; see it the way Heaven does — name it, honor it, and stay awake to how those differences are actually treated in a broken world. Recognized dignity is the justice; pretended blindness is not.',
    outcome: 'A community that looks like Revelation 5:9 now — distinctions gathered and celebrated around one throne, no one\'s story erased.',
    psyche: 'Naming a person\'s real context (not erasing it) is what lets them feel SEEN — the opposite of the invalidation that "I don\'t see color" quietly performs.',
    tags: ['diversity', 'dignity', 'kingdom', 'context'],
  },
  {
    id: 'gh-own-your-faith', section: 'wisdom', name: 'Iron Sharpens Iron (own the why of your faith)',
    refs: ['Proverbs 27:17', '1 Peter 3:15'],
    condition: '"Iron sharpeneth iron; so a man sharpeneth the countenance of his friend" — and you are told to "be ready always to give an answer to every man that asketh you a reason of the hope that is in you."',
    consequence: 'You think only to the level of what you are exposed to; a faith you cannot answer "why" for is still borrowed. Wrestling with the Word — asking, being challenged by sharper minds, going and finding the reason — turns inherited belief into your OWN relationship with God.',
    threeD: 'Surround yourself with people who challenge you instead of only your own internal knowledge; ask the "why" behind what you believe and hunt the answer in the Word; do it "with meekness and fear," never anger — the goal is understanding and growth, not winning. This is owning the Word, not relativizing it: the Word stays the authority; you are the one being sharpened.',
    outcome: 'The next generation owning their faith instead of leaning on their parents\' — conviction that lasts because it was examined.',
    tags: ['critical-thinking', 'ownership', 'discipleship', 'humility'],
  },
  {
    id: 'gh-made-in-his-image', section: 'torah', name: 'Identity Received, Not Constructed (in His image, wonderfully made)',
    refs: ['Genesis 1:27', 'Psalms 139:14'],
    condition: '"So God created man in his own image" — you are "fearfully and wonderfully made," your identity RECEIVED from the Maker rather than constructed by the self.',
    consequence: 'Because He made you, dignity, purpose, intelligence, and the capacity to build a meaningful life are inherent — not earned, not self-assigned, and not the culture\'s to redefine. And because He is your Maker, He alone truly knows who you are and your full capacity: your identity is tied to His purpose for you — the divine blueprint. Being created by God settles what self-invention can never secure.',
    threeD: 'Stop building an identity to prove your worth; receive the one He already gave, and read your dignity off His workmanship. Think critically about the identity narratives the world throws at you — an identity you never examined is one the world will gladly write for you. Then extend it — treat every other person as image-bearing too.',
    outcome: 'A settled self — worth and purpose anchored in the Maker, immune to the market of self-invention.',
    tags: ['identity', 'image-of-god', 'dignity', 'purpose'],
  },
  {
    id: 'gh-thief-targets-identity', section: 'gospels', name: 'Why the thief Comes for Your Identity (steal the potential, redirect the credit)',
    refs: ['John 10:10', 'Genesis 1:27'],
    condition: '"The thief cometh not, but for to steal, and to kill, and to destroy" — and the identity he comes for is the one rooted in your being created by God (Genesis 1:27).',
    consequence: 'the adversary targets your identity for two reasons: to STEAL your potential — the dignity, purpose, intelligence, and capacity to build a meaningful life that came with being made by God — and to REDIRECT the credit, because an identity received from God gives the glory back to Him. Make you doubt who God made you to be, and he weakens your life and your worship in one move; Jesus came instead that you "might have life... more abundantly."',
    threeD: 'When your worth, purpose, or capacity is under attack, name the source: that doubt is a robbery attempt on an identity God gave, not a verdict on your value. Refuse the theft — return the credit to the Maker (the very acknowledgment the adversary is trying to stop) and take back the abundant life Jesus came to give.',
    outcome: 'An identity too rooted in the Maker to be stolen — and a life and worship the thief cannot bleed off.',
    psyche: 'Attacking identity is leverage: doubt about WHO you are quietly disables everything you would build and everything you would worship — which is why it is the adversary\'s first target, not his last.',
    tags: ['identity', 'adversary', 'spiritual-warfare', 'worth'],
  },
  {
    id: 'gh-testing-not-temptation', section: 'epistles', name: 'Temptation vs. Testing (the way of escape is already built in)',
    refs: ['James 1:13-14', '1 Corinthians 10:13'],
    condition: '"Let no man say when he is tempted, I am tempted of God... but every man is tempted, when he is drawn away of his own lust." Yet the trial is "common to man," and "God is faithful, who will not suffer you to be tempted above that ye are able."',
    consequence: 'Temptation is a solicitation toward sin, drawn out of the fallen nature and exploited by the adversary — NEVER from God; if you are being seduced to do evil, it is not from Him. Testing is God growing character, and it is not designed for you to FAIL: the test does not inform God — He is omniscient and already knows the outcome — it reveals YOU to yourself, surfacing the character, faith, and capacity you did not know you had, and it MARKS A TRANSITION, moving you to greater trust and preparing you for the next level. And He has "with the temptation also" already made "a way to escape"; the way of victory is prepared before the trial arrives.',
    threeD: 'When pressure hits, ask which it is: bait from your own desire (resist it) or a test that grows you (endure it). Read the test as a MIRROR (it shows you to yourself, not God) and a DOORWAY (it is marking a transition up), and look for the escape He already built in — the way out is provided, not invented in panic.',
    outcome: 'Character forged in trials you no longer fear — because the Faithful One prepared the exit before the test began.',
    tags: ['temptation', 'testing', 'character', 'faithfulness'],
  },
  {
    id: 'gh-pray-for-protection', section: 'gospels', name: 'Lead Us Not Into Temptation (a prayer for protection, kept by vigilance)',
    refs: ['Matthew 6:13', '1 Peter 5:8'],
    condition: '"And lead us not into temptation, but deliver us from evil" — Jesus teaches us to PRAY for protection; and "Be sober, be vigilant; because your adversary the devil, as a roaring lion, walketh about, seeking whom he may devour."',
    consequence: '"Lead us not into temptation" is not a hint that God tempts — He never does; it is a requested guard, a prayer for protection. Because sin exploits our own desires, that guard is both asked-for (prayer) AND manned (vigilance): stay sober, keep watch, and keep your desires in check so they cannot be turned into the adversary\'s instruments.',
    threeD: 'Pray the protection Jesus taught — actually ask to be kept from the place of testing beyond you — and then live sober and alert, because an unwatched desire is the handle the adversary reaches for. Prayer requests the guard; vigilance keeps it.',
    outcome: 'A desire kept in check and a watch kept up — the adversary finding no handle, and the Father\'s protection actively prayed for.',
    tags: ['prayer', 'protection', 'vigilance', 'temptation'],
  },
  {
    id: 'gh-see-father-in-son', section: 'gospels', name: 'Show Us the Father (he that hath seen Me hath seen the Father)',
    refs: ['John 14:8-9'],
    condition: 'Philip — after three and a half years with Jesus — still asks, "Lord, shew us the Father"; and Jesus answers, "Have I been so long time with you, and yet hast thou not known me, Philip? he that hath seen me hath seen the Father."',
    consequence: 'To see the Son IS to see the Father — the revelation was standing in front of Philip the whole time. And note the warning in it: you can walk three and a half years CLOSE to the Truth and still not "get" the deeper revelation. Proximity is not comprehension; a revelation has to land, not just be near.',
    threeD: 'Look for the Father in the face of Jesus — stop asking to be shown what you have already been given. And stay humble about your own grasp: if a disciple that close could miss it, keep asking, keep looking, and let the Spirit turn nearness into sight.',
    outcome: 'The Father seen where He always was — in the Son — and a learner humble enough to keep receiving the revelation instead of assuming he already holds it.',
    psyche: 'Nearness breeds the illusion of understanding — the more familiar a truth feels, the less we examine whether it has actually landed; Philip is the caution against mistaking proximity for comprehension.',
    tags: ['revelation', 'father-and-son', 'humility', 'seeing'],
  },
  {
    id: 'gh-he-already-knew', section: 'gospels', name: 'He Said This to Prove Him (the test He already knew the answer to)',
    refs: ['John 6:5-6'],
    condition: 'Jesus asks Philip, "Whence shall we buy bread, that these may eat?" — "And this he said to prove him: for he himself knew what he would do."',
    consequence: 'The question was a TEST, not a request for information: Jesus already knew what He would do. The test was never to find something OUT for Heaven; it was to prove Philip — to surface his faith and move him toward a new level. Nothing about the outcome was in doubt to the One asking.',
    threeD: 'When God asks you something you feel you must solve, remember He already knows what He will do — the question is proving you, not stumping Him. Answer from faith, not from your own limited math ("two hundred pennyworth is not enough"), and let the test grow you into the next level.',
    outcome: 'A test received as formation, not interrogation — you proved and grown, while the One testing already held the answer.',
    psyche: 'Reframing a test from "solve this or fail" to "He already knows what He will do; this is proving me" removes the panic and restores faith as the right response to pressure.',
    tags: ['testing', 'faith', 'philip', 'transition'],
  },
  {
    id: 'gh-strengthen-your-brethren', section: 'gospels', name: 'When Thou Art Converted, Strengthen Thy Brethren (the growth is spent outward)',
    refs: ['Luke 22:32'],
    condition: 'Jesus to Peter, before the test: "I have prayed for thee, that thy faith fail not: and when thou art converted, strengthen thy brethren."',
    consequence: 'The test has an OUTWARD purpose: once you are converted and moved to a new level, the growth is not for you to keep — you turn and strengthen the brethren, pulling up those standing where you used to stand. Testing prepares you to become a catalyst for others, not just a personal success story.',
    threeD: 'When a trial matures you, look immediately for who is where you used to be, and pull them up — that is the point of the level you just gained. Leadership is the growth spent outward: strengthen the brethren.',
    outcome: 'A community lifted level by level — each person tested, grown, and then turning to raise the next; the growth completing its purpose in someone else\'s rise.',
    tags: ['leadership', 'testing', 'community', 'discipleship'],
  },
  {
    id: 'gh-all-things-work-together', section: 'epistles', name: 'All Things Work Together for Good (the outcome is already rigged)',
    refs: ['Romans 8:28'],
    condition: '"And we know that all things work together for good to them that love God, to them who are the called according to his purpose."',
    consequence: 'The outcome is, in the pastor\'s word, "rigged" — God is never caught off guard; He already knows the end and has worked the details for your good. The test is not aimed at your failure but at your victory; every transition is marked by a trial that is already bending toward the good of those who love Him.',
    threeD: 'When the trial hits, stand on the settled outcome: not that the moment is painless, but that it is already being worked together for good. Refuse the panic that says the surprise surprised God — He worked the end before the test began; face it as someone the outcome already favors.',
    outcome: 'Confidence in the trial — not because it is easy, but because the God who loves you already worked the ending in your favor.',
    psyche: 'Knowing the end is already secured for good converts a threat-response into an endurance-response — the mind stops fighting for survival and starts working the growth, because the outcome is not in question.',
    tags: ['testing', 'providence', 'romans8-28', 'confidence'],
  },
  {
    id: 'gh-admit-wrong-to-grow', section: 'wisdom', name: 'Confess and Forsake (admitting you are wrong opens the correction)',
    refs: ['Proverbs 28:13', 'Proverbs 12:1'],
    condition: '"He that covereth his sins shall not prosper: but whoso confesseth and forsaketh them shall have mercy" — and "whoso loveth instruction loveth knowledge: but he that hateth reproof is brutish."',
    consequence: 'Admitting you are wrong is the doorway to correction, and correction is the doorway to growth. The one who never admits a mistake never gets corrected — and so never gets it right; covering a fault forfeits the mercy and the progress that confessing it would have unlocked.',
    threeD: 'When you are wrong, say so quickly — to God and to the person — because the admission is what opens the correction. Love reproof instead of resenting it; treat being challenged (iron sharpening iron) as the gift that keeps you growing.',
    outcome: 'A life that keeps getting it right because it keeps admitting where it got it wrong — mercy received, correction accepted, growth unblocked.',
    tags: ['humility', 'correction', 'confession', 'growth'],
  },
  {
    id: 'gh-god-beyond-dimension', section: 'epistles', name: 'Beyond Our Dimension (by Him all things consist)',
    refs: ['Colossians 1:16-17', 'Acts 8:39-40'],
    condition: '"By him were all things created... and by him all things consist" — He is before all things and outside them; not "up" past the ceiling but BEYOND our dimension. And "the Spirit of the Lord caught away Philip," setting him down in another city — God moves in ways our physics cannot cage.',
    consequence: 'You will not reach God by traveling through space; He frames and HOLDS the dimensions He made, present here and now, able to appear and act at will. Our grasp is limited by our exposure — the smallness is ours, not His.',
    threeD: 'Stop shrinking God to a location or a physics you can measure; He is the Outside Agent by whom all things consist. Worship the One who holds the frame, and hold your certainties about "what is possible" loosely before Him.',
    outcome: 'Awe restored — a God too large for our dimension, yet nearer than the room, running the whole frame we live inside.',
    psyche: 'The felt distance of God is a dimensional category error, not His absence: He is not far "up" but outside-and-holding — which is why He can be beyond comprehension and closer than the walls at the same time.',
    tags: ['transcendence', 'dimension', 'sovereignty', 'awe'],
  },
  {
    // --- Spoken lesson captured (Darrell, 2026-08-03): Galatians 5:22-23 —
    // "against such there is no law." Distilled from his lesson input: the
    // ninefold fruit read as three triads (a heart at rest before Yahweh; how
    // we treat the people around us; steady character under command), and the
    // no-law clause taught from the Word's own logic (Galatians 5:18; Romans
    // 13:10) — laws are written to stop the works of the flesh, never the
    // Spirit's harvest (DR-0098: taught from the Word, not staged as a poll
    // of opinions). Verses fetched verbatim KJV (DR-0076). ---
    id: 'gh-fruit-no-law', section: 'epistles', name: 'The Fruit of the Spirit (against such there is no law)',
    refs: ['Galatians 5:22-23', 'Galatians 5:18', 'Romans 13:10'],
    condition: 'Be LED of the Spirit — connected, walking, abiding. The chapter itself draws the contrast: the flesh has WORKS (Galatians 5:19), manufactured by effort; the Spirit has FRUIT — grown from the connection, never ground out by willpower.',
    consequence: 'Love, joy, peace, longsuffering, gentleness, goodness, faith, meekness, temperance — and "against such there is no law." No statute in any code forbids this life: laws are written to stop the works of the flesh, never the Spirit\'s harvest. "If ye be led of the Spirit, ye are not under the law" — and "love is the fulfilling of the law": the fruit does not dodge what the law demands; it completes it.',
    threeD: 'Read the fruit as three triads and audit each honestly: a heart at rest in Yahweh (love, joy, peace); how you treat the people around you (longsuffering, gentleness, goodness); steady character under the General\'s command (faith, meekness, temperance). When a fruit is missing, fix the root, not the branch — white-knuckling a virtue is flesh-work in fruit\'s clothing; reconnect to the Vine that grows it. No legislature ever criminalized kindness: live the one life no court can prosecute.',
    outcome: 'A life beyond legislation — character no law forbids and every good law was reaching for, grown from the Spirit instead of extracted by rules.',
    psyche: 'Rule-based change fights the desire and exhausts; source-based change replaces the desire and lasts. And the fruit is SINGULAR on purpose — one life from one root, not nine separate merit badges to earn.',
    tags: ['fruit-of-the-spirit', 'no-law', 'galatians', 'led-of-the-spirit', 'character'],
  },
  // ===========================================================================
  // CREDIT vs WORSHIP (Darrell 2026-08-09: "differences between credit and
  // worship... Why Yahweh Gets Both... no other god"). Three algorithms, because
  // the teaching has three moving parts: the DISTINCTION, the CLAIM (why both
  // belong to Him), and the LINE (what happens when either is misdirected).
  // ===========================================================================
  {
    id: 'gh-credit-vs-worship', section: 'prophets', name: 'Credit vs. Worship (two different debts, one Owner)',
    refs: ['Isaiah 42:8', 'Deuteronomy 8:17-18', '1 Corinthians 4:7', 'Acts 17:25', 'James 1:17'],
    condition: 'Separate the two debts before you pay either. CREDIT is owed for what was DONE — the source of a result, an ability, a harvest. WORSHIP is owed for who someone IS — worth, not output. Men collapse them constantly, and the collapse runs both directions: crediting a creature for what the Creator did, and worshipping a thing that at most deserved acknowledgment.',
    consequence: 'The Word settles ownership of both. On CREDIT: "thou say in thine heart, My power and the might of mine hand hath gotten me this wealth. But thou shalt remember the LORD thy God: for it is he that giveth thee power to get wealth" — He gives the very CAPACITY that produced the result, so the credit for the result was never independently yours. Paul closes the loop: "what hast thou that thou didst not receive? now if thou didst receive it, why dost thou glory, as if thou hadst not received it?" And He needs nothing back — "he giveth to all life, and breath, and all things," "every good gift and every perfect gift is from above." On WORSHIP: "I am the LORD: that is my name: and my glory will I not give to another." Not WILL NOT SHARE — will not GIVE. It is not available.',
    threeD: 'Run the audit on your own sentences. When you say "I built this," finish it honestly: who gave the hands, the years, the mind, the door that opened? Credit the people who genuinely worked — that is honest crediting, not idolatry — and then trace the chain up to the One who supplied what they worked with. Then check the other direction: what are you WORSHIPPING that only deserved credit? A method, a mentor, a system, a platform, a nation, a gift, your own discipline. The test is simple: what do you organize your life around, and what would you not give up? That is worship, whatever you call it.',
    outcome: 'Honesty about the source without false humility, and a heart with only one throne in it — able to honor real work in real people while reserving worship for the One who cannot give His glory away.',
    psyche: 'The two errors feel opposite and are the same move: putting glory on the wrong object. Self-credit and creature-worship both take what belongs to Yahweh and set it somewhere it will not hold. And note the mercy in Deuteronomy 8 — He tells you the temptation BEFORE the prosperity arrives, because the danger is not failure; it is success remembered wrongly.',
    tags: ['credit', 'worship', 'glory', 'source', 'humility', 'idolatry'],
  },
  {
    id: 'gh-yahweh-gets-both', section: 'revelation', name: 'Why Yahweh Gets Both (He made it, and He is worthy)',
    refs: ['Revelation 4:11', 'Exodus 20:3-5', 'Deuteronomy 6:4-5', 'Isaiah 45:5', 'Matthew 4:10'],
    condition: 'Ask what qualifies anyone to receive credit AND worship. Credit requires having actually DONE it. Worship requires BEING worthy in oneself. Almost nothing qualifies for either; nothing else in existence qualifies for both.',
    consequence: 'Heaven states the double claim in one breath: "Thou art worthy, O Lord, to receive glory and honour and power: for thou hast created all things, and for thy pleasure they are and were created." WORTHY covers the worship; FOR THOU HAST CREATED covers the credit. He is not receiving worship because He demands it from a position of strength — He is worthy, and He also did the work. So the command follows the fact rather than inventing it: "Thou shalt have no other gods before me... for I the LORD thy God am a jealous God"; "The LORD our God is one LORD: And thou shalt love the LORD thy God with all thine heart"; "I am the LORD, and there is none else, there is no God beside me." The Son repeated it under pressure with nothing added: "Thou shalt worship the Lord thy God, and him only shalt thou serve."',
    threeD: 'Stop treating "no other god" as an arbitrary rule you are graded on and read it as a description of reality: there IS no other that did the creating, so there is no other that could hold the worship. Love with heart, soul, and might is not one obligation among many — it is the whole self pointed at the only place it fits. And when someone asks why exclusivity is not narrow: it is not a preference He is enforcing; it is a fact He is stating. Anything else offered the position cannot occupy it.',
    outcome: 'Worship that rests on WHO HE IS rather than on how you feel that morning, and a settled answer to "why only Him" that does not depend on winning an argument.',
    psyche: 'Jealousy in a creature is insecurity; in the Creator it is accuracy. He guards worship the way truth guards itself — misdirected worship does not merely offend Him, it wrecks the worshipper, because a soul built to rest on the Rock will crack on anything smaller.',
    tags: ['worship', 'worthy', 'no-other-god', 'creator', 'shema', 'exclusivity'],
  },
  {
    id: 'gh-glory-refused-or-taken', section: 'gospels', name: 'Glory Refused or Taken (the line, and what happens at it)',
    refs: ['Acts 12:23', 'Daniel 4:30', 'Daniel 4:37', 'Revelation 22:8-9', 'Acts 14:15', 'Romans 1:21', 'Romans 1:25'],
    condition: 'Watch what a being does when glory that belongs to Yahweh is offered to it. This is the clearest character test in Scripture, and the Word gives both sides with the outcomes attached.',
    consequence: 'THOSE WHO TOOK IT: Herod accepted the crowd\'s acclaim and "the angel of the Lord smote him, because he gave not God the glory" — the charge is not what he SAID, but what he FAILED to redirect. Nebuchadnezzar surveyed his work — "Is not this great Babylon, that I have built... by the might of my power, and for the honour of my majesty?" — and lost his mind until he could say "those that walk in pride he is able to abase." THOSE WHO REFUSED IT: an angel of enormous stature stopped John cold — "See thou do it not: for I am thy fellowservant... worship God." Paul and Barnabas, offered worship after a genuine miracle, tore their clothes: "Sirs, why do ye these things? We also are men of like passions with you." And Romans names the root of the whole failure: "when they knew God, they glorified him not as God, neither were thankful... worshipped and served the creature more than the Creator."',
    threeD: 'The practical rule is redirection, not self-deprecation. Refusing credit you actually earned is false; refusing WORSHIP you were never owed is obedience. When praise arrives, receive the part that is honest thanks between people and hand the glory up. And when you are the one giving it, notice which one you are handing over — a hand shaken and a knee bowed are different acts, and only one of them has an exclusive Owner.',
    outcome: 'A reflex that survives success: glory passes through you instead of sticking to you, which is the only condition under which real ability is safe to hold.',
    psyche: 'The angel and the apostles refused worship instantly, without deliberating — the reflex was already set BEFORE the moment. Herod and Nebuchadnezzar had no such reflex, and the moment found them. This is why the audit is practiced in ordinary weeks: nobody builds it during the applause.',
    tags: ['glory', 'pride', 'herod', 'nebuchadnezzar', 'redirect', 'idolatry', 'humility'],
  },

  // ── THE NAMES HE GAVE, AND THE COUNTERFEIT ─────────────────────────────────
  // Darrell 2026-08-10, bringing a teaching on the divine names into the app:
  // the progression El Elyon -> El Shaddai -> Yahweh -> Yeshua, and the claim
  // that the fallen ones counterfeited each revelation.
  //
  // These cards teach ONLY what the Word itself says and shows (DR-0098): the
  // names, the verses that give them, and what each one asks of a person. The
  // extra-biblical parts of that teaching -- the Sumerian "An", the Chinese
  // Shangdi glyph, and reading "Shaddai" as "mountain" so that ziggurats are a
  // deliberate counterfeit -- are NOT asserted here, because they are not
  // established the way the verses are (DR-0100 tier 2: genuinely open, flagged
  // narrowly). What Scripture DOES say plainly is that Babel was an engineered
  // ascent built to make a name (Genesis 11:4) -- so the counterfeit motive is
  // taught from the text, not from an etymology that is still argued.
  {
    id: 'gh-el-elyon-possessor', section: 'torah', name: 'El Elyon — the Most High, Possessor of heaven and earth',
    refs: ['Genesis 14:18-22'],
    condition: 'Melchizedek blesses Abram by "the most high God, possessor of heaven and earth" — and Abram answers by lifting his hand to "the LORD, the most high God," naming them as ONE.',
    consequence: 'The title is not a rival deity Abram is borrowing; he binds the Most High to the covenant LORD in the same breath, before Israel exists.',
    threeD: 'Possessor of heaven and earth is a deed, not a compliment. If He owns both, there is no neutral ground to stand on and nothing you hold that is outside His title.',
    outcome: 'You stop negotiating over what is His and start stewarding what was never yours.',
    tags: ['names', 'el-elyon', 'melchizedek', 'ownership', 'covenant'],
  },
  {
    id: 'gh-el-shaddai-almighty', section: 'torah', name: 'El Shaddai — God Almighty, before the covenant name',
    refs: ['Genesis 17:1', 'Exodus 6:3'],
    condition: 'He appeared to Abraham, Isaac and Jacob as God Almighty, and says plainly that by His name JEHOVAH He was NOT known to them.',
    consequence: 'The revelation is progressive on purpose — He gives as much of Himself as the covenant stage requires, and He says so out loud.',
    threeD: 'He is not hiding; He is pacing. What you have not been shown yet is not absence, it is sequence — and the command that comes with the name is the same either way: walk before Me, and be thou perfect.',
    outcome: 'You stop demanding the next revelation as proof and walk in the one already given.',
    psyche: 'A person told the whole plan at once cannot obey it; a person given the next step can. Progressive disclosure is how trust is actually built, and He uses it deliberately.',
    tags: ['names', 'el-shaddai', 'almighty', 'progressive-revelation', 'abraham'],
  },
  {
    id: 'gh-i-am-that-i-am', section: 'torah', name: 'I AM THAT I AM — the Name that answers to nothing',
    refs: ['Exodus 3:14'],
    condition: 'Moses asks who to say sent him; the answer is not a description but existence itself — I AM THAT I AM.',
    consequence: 'Every other name in the ancient world located a god inside creation — a storm, a mountain, a city. This Name refuses the category: He is not a being among beings.',
    threeD: 'You cannot leverage Him with a title, a place, or a ritual, because He is not derived from anything. That is exactly why He can be trusted — nothing He depends on can be taken from Him.',
    outcome: 'Your security stops resting on what He is like and starts resting on the fact that He simply IS.',
    tags: ['names', 'yahweh', 'i-am', 'moses', 'burning-bush'],
  },
  {
    id: 'gh-babel-make-us-a-name', section: 'torah', name: 'Let us make us a name — the counterfeit ascent',
    refs: ['Genesis 11:4'],
    condition: 'They build a city and a tower "whose top may reach unto heaven" with the stated motive: let us make us a NAME.',
    consequence: 'The Word names the counterfeit by its motive, not its architecture — heaven reached by construction, and a name taken rather than received.',
    threeD: 'Every counterfeit of Yahweh runs this exact algorithm: climb up by your own works, and self-issue the name. He gives a name (Abram to Abraham); Babel takes one.',
    outcome: 'You can tell the true from the counterfeit by asking one question — was this name GIVEN, or was it built?',
    psyche: 'Self-made identity has to be defended forever because it was never conferred; a given name needs no defending, which is why it produces rest instead of striving.',
    tags: ['names', 'babel', 'counterfeit', 'pride', 'identity'],
  },
  {
    id: 'gh-nations-divided-portion', section: 'torah', name: 'The Most High divided the nations — and kept a portion',
    refs: ['Deuteronomy 32:8-9'],
    condition: 'The Most High divided the nations their inheritance and set their bounds — and in the same breath: the LORD\'s portion is His people.',
    consequence: 'The nations are apportioned; Israel is not apportioned to anyone else. He keeps that one for Himself.',
    threeD: 'Being His portion is not a status you earn into — it is a claim He makes and keeps. The bounds of every other allotment are set by Him too, so nothing is loose.',
    outcome: 'You live as an owned people rather than an unclaimed one, which changes who you answer to.',
    tags: ['names', 'el-elyon', 'nations', 'inheritance', 'portion'],
  },
  {
    id: 'gh-before-abraham-i-am', section: 'gospels', name: 'Before Abraham was, I am — the Name on Jesus\' own lips',
    refs: ['John 8:58'],
    condition: 'Jesus does not say "before Abraham was, I WAS." He takes the present-tense Name given at the bush and applies it to Himself.',
    consequence: 'The room understood exactly what was claimed — which is why the next verse has them reaching for stones.',
    threeD: 'This is the hinge of the whole progression: the One who gave the Name to Moses is standing in front of them wearing it. The names were never separate Gods; they were the same One, revealing more.',
    outcome: 'You cannot hold Jesus as a good teacher — He closed that option Himself with one sentence.',
    tags: ['names', 'yahweh', 'jesus', 'i-am', 'deity-of-christ'],
  },
  {
    id: 'gh-name-that-saves', section: 'gospels', name: 'Call His name JESUS — for He shall save',
    refs: ['Matthew 1:21'],
    condition: 'The name is assigned before birth, with the reason attached: He shall save His people from their sins.',
    consequence: 'The name is not a label placed on the work — it IS the work, stated in advance and then performed.',
    threeD: 'The whole arc of the names lands here: the Most High who owns heaven and earth, the Almighty who paced His own revealing, the I AM who answers to nothing — arrives with a name that means salvation and then does it.',
    outcome: 'The Name you call on is the Name that saves; there is nothing further to find.',
    tags: ['names', 'jesus', 'yeshua', 'salvation', 'incarnation'],
  },

  // -- FREEDOM IS A PERSON, NOT A PROCEDURE ----------------------------------
  // Darrell 2026-08-11, bringing in a conversation with Anthony Serino (a former
  // New Age hypnotist who turned to Jesus) on deliverance: the sufficiency of
  // Jesus over checklists and ritual, the believer as a conduit of delegated
  // power rather than its source, and relationship over ritual as what KEEPS a
  // person free.
  //
  // Captured the way this repo captures every teaching: the CARDS below teach
  // only what the Word itself states, each anchored to a verse fetched verbatim.
  // The parts that are his TESTIMONY -- that his hypnosis and manifestation work
  // opened doors to oppression, that pride and money were burned away -- are his
  // account of his own life, which is exactly what a testimony is, and they are
  // not restated here as a general mechanism the Word asserts (DR-0076). What
  // the Word does say about that territory is already taught, and this set
  // deliberately sits beside the Law of Assumption lesson in World Issues, which
  // walks the same ground from the other end.
  {
    id: 'gh-all-power-is-his', section: 'gospels', name: 'All power is given unto Me — so what you carry is delegated',
    refs: ['Matthew 28:18', 'Luke 10:19'],
    condition: 'Jesus states the whole holding first -- ALL power in heaven and in earth is given unto Him -- and only then hands out authority to tread on serpents and over all the power of the enemy.',
    consequence: 'Authority in a believer is issued, never generated. It is His power under His name, and it is enough.',
    threeD: 'A police officer does not write the law he enforces; his whole authority is that someone above him did. Anyone straining to build up enough power has misread the arrangement -- there is nothing to build, only something to stand in.',
    outcome: 'You stop trying to be strong enough and start acting on the authority already given.',
    psyche: 'Striving for power you already hold produces anxiety in the very moment that calls for calm. Settled delegated authority is why an officer can speak quietly and still be obeyed.',
    tags: ['deliverance', 'authority', 'power', 'sufficiency-of-jesus'],
  },
  {
    id: 'gh-triumph-already-public', section: 'epistles', name: 'He made a shew of them openly — you enforce a verdict, not fight for one',
    refs: ['Colossians 2:15'],
    condition: 'Having SPOILED principalities and powers, He made a shew of them openly, triumphing over them in it -- past tense, finished, and public.',
    consequence: 'The contest was settled at the cross. What remains is enforcement of a verdict already handed down.',
    threeD: 'This is why studying the enemy is not the path to freedom. You do not research a defeated party to defeat it again; you announce the judgment that already stands.',
    outcome: 'Your attention moves off the darkness and onto the One who already stripped it.',
    tags: ['deliverance', 'the-cross', 'victory', 'authority'],
  },
  {
    id: 'gh-will-worship-frees-no-one', section: 'epistles', name: 'A shew of wisdom — why rules cannot deliver anybody',
    refs: ['Colossians 2:23'],
    condition: 'Ordinances and self-imposed severity have indeed a SHEW of wisdom in will worship, and humility, and neglecting of the body.',
    consequence: 'And the verse states the yield plainly: not in any honour to the satisfying of the flesh. It looks like power and produces none.',
    threeD: 'Every deliverance checklist, every ladder of conditions to satisfy first, is measured right here by the Word itself. A method that looks rigorous and changes nothing is the exact thing Colossians names.',
    outcome: 'You stop grading yourself against a procedure and come to the Person who actually frees.',
    psyche: 'Rule-keeping feels productive because it is measurable, which is precisely why it survives long after it stops working. The Word cuts it off at the yield, not the appearance.',
    tags: ['deliverance', 'legalism', 'ritual', 'grace'],
  },
  {
    id: 'gh-jesus-i-know-who-are-ye', section: 'epistles', name: 'Jesus I know, and Paul I know; but who are ye?',
    refs: ['Acts 19:15-16'],
    condition: 'The sons of Sceva use the right NAME with no relationship behind it -- and the spirit answers by naming exactly who it recognises, and who it does not.',
    consequence: 'They are overcome and flee wounded. The formula was correct; the standing was absent.',
    threeD: 'Scripture puts its own guard on borrowed authority, and it is not a rule -- it is a question. The name is not an incantation that works on presentation; it works for those the name knows.',
    outcome: 'You seek to be KNOWN rather than to be equipped, because that is what the encounter actually tested.',
    tags: ['deliverance', 'authority', 'relationship', 'sceva', 'warning'],
  },
  {
    id: 'gh-presence-is-the-liberty', section: 'epistles', name: 'Where the Spirit of the Lord is, there is liberty',
    refs: ['2 Corinthians 3:17'],
    condition: 'The Lord is that Spirit -- and where His Spirit is, liberty is, as a property of the place rather than a reward for the visit.',
    consequence: 'Freedom is not a state you achieve and then guard; it is what is true wherever He is.',
    threeD: 'This is why staying free is a matter of staying near rather than of vigilance. You are not defending ground you took; you are remaining where liberty simply is.',
    outcome: 'Your practice becomes communion instead of patrol.',
    tags: ['deliverance', 'presence', 'liberty', 'holy-spirit'],
  },
  {
    id: 'gh-submit-then-resist', section: 'epistles', name: 'Submit, THEN resist — the order is the instruction',
    refs: ['James 4:7-8'],
    condition: 'Submit yourselves therefore to God. Resist the devil, and he will flee from you -- and immediately: draw nigh to God, and He will draw nigh to you.',
    consequence: 'Resistance is the middle term, framed on both sides by nearness to Yahweh. Taken alone it is a man shouting at an enemy with nothing behind him.',
    threeD: 'Most failed resisting is correctly-ordered words in the wrong sequence. Submission is not the warm-up before the real work; it is what makes the resisting mean anything.',
    outcome: 'You quit leading with confrontation and lead with surrender, which is what actually makes him flee.',
    tags: ['deliverance', 'submission', 'resist', 'order'],
  },
  {
    id: 'gh-without-me-nothing', section: 'gospels', name: 'Without Me ye can do nothing — the conduit is not the source',
    refs: ['John 15:5'],
    condition: 'He is the vine, we are the branches; the one who ABIDES bears much fruit, and apart from Him -- nothing.',
    consequence: 'A branch produces nothing it did not receive. Fruit is evidence of connection, never of the branch.',
    threeD: 'Abiding is the whole ministry. A branch that detaches to go be fruitful somewhere else has misunderstood what made it fruitful in the first place.',
    outcome: 'You measure your life by connection rather than by output, and the output follows.',
    tags: ['deliverance', 'abiding', 'conduit', 'fruit'],
  },
  {
    id: 'gh-not-bondage-again', section: 'epistles', name: 'Not the spirit of bondage AGAIN to fear',
    refs: ['Romans 8:15', 'Galatians 5:1'],
    condition: 'You did not receive the spirit of bondage again to fear, but the Spirit of adoption, whereby we cry, Abba, Father -- so stand fast in that liberty, and be not entangled again with the yoke of bondage.',
    consequence: 'Both verses use the same word: AGAIN. The danger named is not falling short of freedom but returning to a yoke already broken.',
    threeD: 'Fear-driven religion re-enters through the back door as carefulness. The test is the cry: a son says Abba; a slave checks whether he is still allowed in.',
    outcome: 'You hold your freedom as a son rather than rent it as a servant.',
    tags: ['deliverance', 'adoption', 'liberty', 'fear', 'sonship'],
  },

  // -- THE BORROWED CROWN AND THE INSCRIPTION THAT ASKED FOR ETERNITY --------
  // Darrell 2026-08-11 brought in the Met's "Color the Temple" projection on the
  // Temple of Dendur -- the carvings lit back to their original reds, yellows,
  // blues and greens. Two verified facts in that story are the Word's own
  // subject matter, so they are taught here rather than admired and dropped.
  //
  // FACT ONE: the lit scene shows the Roman emperor Augustus dressed and posed
  // as an Egyptian pharaoh, offering to Egyptian deities. Rome held Egypt; its
  // rulers wore the imagery of a religion they did not hold in order to be seen
  // as legitimate. That is the Sceva pattern (gh-jesus-i-know-who-are-ye) and
  // the Babel pattern (gh-babel-make-us-a-name) cut into a wall.
  //
  // FACT TWO: the last dated hieroglyphic inscription is the Graffito of
  // Esmet-Akhom, 24 August AD 394, on Hadrian's gate at Philae -- in which the
  // priest asks that it endure "for all time and eternity." Within about a
  // generation there was likely no one alive who could read it.
  //
  // The colors themselves are the smaller lesson and an honest one: what we
  // picture as austere bare stone was vivid. Our image of antiquity is a
  // DECAYED image, not the thing itself -- worth remembering before treating
  // any faded thing as though its faded state were its true state.
  {
    id: 'gh-borrowed-crown', section: 'torah', name: 'The borrowed crown — wearing the imagery to be counted legitimate',
    refs: ['Exodus 12:12'],
    condition: 'Yahweh announces judgment not merely on Pharaoh but "against all the gods of Egypt" -- naming the whole system a ruler dressed himself in to be obeyed.',
    consequence: 'The costume never conferred what it depicted. When judgment came it fell on the gods themselves, and the imagery protected no one wearing it.',
    threeD: 'A foreign emperor can be carved on a temple wall in a pharaoh\'s crown, offering to gods he does not serve, and the wall will say he is legitimate for two thousand years. Stone records the claim; it does not verify it.',
    outcome: 'You test standing by relationship rather than by presentation -- of rulers, of teachers, and of yourself.',
    psyche: 'Borrowed legitimacy is cheap to display and expensive to hold, which is why it is always over-displayed. The louder the insignia, the more worth asking who conferred it.',
    tags: ['egypt', 'counterfeit', 'legitimacy', 'idolatry', 'authority'],
  },
  {
    id: 'gh-inscription-that-asked-eternity', section: 'prophets', name: 'It asked for eternity — and His Word outlived it',
    refs: ['Isaiah 40:8', 'Matthew 24:35'],
    condition: 'The grass withereth, the flower fadeth -- but the word of our God shall stand for ever; and the Son says heaven and earth shall pass away, but His words shall not.',
    consequence: 'Two claims to permanence can be laid side by side and simply watched. One of them is still being read.',
    threeD: 'The final hieroglyph ever dated was a priest asking that his inscription last for all time and eternity, and within a generation nobody could read the script it was written in. The Word he did not have is quoted this morning by people who have never seen his gate.',
    outcome: 'You anchor what you want to endure to the only thing that has.',
    tags: ['egypt', 'the-word', 'permanence', 'philae', 'eternity'],
  },
  {
    id: 'gh-they-that-make-them', section: 'wisdom', name: 'They that make them are like unto them',
    refs: ['Psalms 115:4', 'Psalms 115:8'],
    condition: 'Their idols are the work of men\'s hands -- and the verdict lands on the makers: they that make them are like unto them, and so is every one that trusteth in them.',
    consequence: 'Worship is formative in both directions. What is trusted shapes the truster into its own likeness, including its lifelessness.',
    threeD: 'This is why the question is never only whether a thing is false. It is what that thing is making of the person holding it -- which is the same test the platform runs on every system it teaches.',
    outcome: 'You choose what to trust by what it is turning you INTO, not only by whether it works.',
    tags: ['idolatry', 'formation', 'trust', 'egypt'],
  },
  // ===========================================================================
  // KEEPING YOURSELF BY THE WORD (Darrell 2026-08-09: "How do we keep ourselves
  // by following the Word... iteratively... as we learn... can't sin unless you
  // know what to do Yahweh's Way... or you're sinning but guilt comes from").
  // Three algorithms: the ITERATIVE WALK, what KNOWLEDGE does and does not
  // change about sin, and where GUILT actually comes from. The middle one
  // carries a premise correction the Word itself makes (Leviticus 5:17), stated
  // plainly per DR-0098 — the Word explains the Word, no camps staged.
  // ===========================================================================
  {
    id: 'gh-keep-yourself-by-the-word', section: 'epistles', name: 'Keeping Yourself by the Word (line upon line, and both hands on it)',
    refs: ['Psalms 119:9', 'Psalms 119:11', 'Isaiah 28:10', 'Proverbs 4:18', 'Philippians 2:12-13', 'Jude 1:21', 'Jude 1:24', 'James 1:22', 'James 1:25', '2 Corinthians 3:18'],
    condition: 'Stop looking for the single decision that settles it and take the daily one. "Wherewithal shall a young man cleanse his way? by taking heed thereto ACCORDING TO THY WORD" — the method is named in the same breath as the question. And it arrives the way Yahweh says it arrives: "precept must be upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little."',
    consequence: 'Two hands hold you, and Jude states both in one chapter. Yours: "Keep yourselves in the love of God." His: "Now unto him that is able to keep you from falling, and to present you faultless before the presence of his glory." Paul says the same without contradiction — "work out your own salvation with fear and trembling. FOR it is God which worketh in you both to will and to do of his good pleasure." Your working out is possible BECAUSE of His working in; that is why the command and the promise never compete. The result is a direction rather than an arrival: "the path of the just is as the shining light, that shineth more and more unto the perfect day," and "changed into the same image from glory to glory."',
    threeD: 'Hide the Word IN you, not just near you — "Thy word have I hid in mine heart, that I might not sin against thee" is a storage decision made before the pressure, because you cannot consult what you did not load. Then close the loop the same day: "be ye doers of the word, and not hearers only, DECEIVING YOUR OWN SELVES" — the self-deception is the danger, and it is specifically the feeling of having grown because you understood something. Take the next line, do the next thing, and expect the light to widen rather than arrive.',
    outcome: 'A walk that compounds — small obedience repeated until the senses are trained — instead of a cycle of big resolutions and quiet collapses.',
    psyche: 'Line-upon-line is mercy, not slowness. All of it at once would crush, and none of it would stick; the pace is set so obedience can actually be practiced. And note who keeps whom: a person trying to keep himself with one hand exhausts, while a person who has let go entirely drifts. Jude gives both hands on purpose.',
    tags: ['keeping', 'iterative', 'line-upon-line', 'doers', 'sanctification', 'growth'],
  },
  {
    id: 'gh-knowledge-and-sin', section: 'torah', name: 'What Knowing Changes (ignorance lowers the stripes, never the guilt)',
    refs: ['Leviticus 5:17', 'Luke 12:47-48', 'James 4:17', 'John 15:22', 'John 9:41', 'Numbers 15:30', 'Acts 17:30', '1 Timothy 1:13'],
    condition: 'Test the common assumption — that a thing is not sin until you know it is. Scripture is direct, and it does not say that: "if a soul sin, and commit any of these things which are forbidden to be done by the commandments of the LORD; THOUGH HE WIST IT NOT, YET IS HE GUILTY, and shall bear his iniquity." Sin is measured against what Yahweh forbade, not against what you had gotten around to learning.',
    consequence: 'What knowing DOES change is the weight, the excuse, and the remedy. THE WEIGHT: "that servant, which KNEW his lord\'s will, and prepared not himself... shall be beaten with many stripes. But he that KNEW NOT, and did commit things worthy of stripes, shall be beaten with FEW stripes" — few, not none, and the principle is stated outright: "unto whomsoever much is given, of him shall be much required." THE EXCUSE: "If I had not come and spoken unto them, they had not had sin: but now they have no cloak for their sin," and to men insisting on their sight, "now ye say, We see; therefore your sin remaineth." THE REMEDY: ignorance had an offering appointed for it, while "the soul that doeth ought PRESUMPTUOUSLY... the same reproacheth the LORD." And mercy is real on that road — "I obtained mercy, BECAUSE I did it ignorantly in unbelief" — with a deadline attached: "the times of this ignorance God winked at; but now commandeth all men every where to repent."',
    threeD: 'Two errors die here. The first says "I did not know, so it was not sin" — Leviticus 5:17 removes that shelter, which is why the honest response to new light is repentance rather than a defense of the years before it. The second says "now that I know, my past ignorance is as damnable as present rebellion" — Luke 12:48 removes that too. So learn eagerly rather than defensively: every line you receive raises what is required of you, and that is a promotion, not a trap. And never engineer ignorance to stay comfortable; James closes that door from the other side — "to him that knoweth to do good, and doeth it not, TO HIM IT IS SIN."',
    outcome: 'Freedom from both self-excusing and self-torturing — a conscience that takes new light as a call forward instead of a verdict on the past.',
    psyche: 'The instinct behind "you cannot sin unless you know" is usually a good one: it is reaching for the justice of degrees, and the Word grants exactly that in Luke 12:47-48. What it gets wrong is treating sin as a violation of MY awareness rather than of HIS standard — which would make the standard move every time I looked away. Yahweh keeps the standard fixed and scales the accountability instead. That is a harder truth and a far kinder one.',
    tags: ['sin', 'ignorance', 'knowledge', 'accountability', 'stripes', 'repentance'],
  },
  {
    id: 'gh-conviction-vs-condemnation', section: 'epistles', name: 'Where Guilt Comes From (conviction walks you home; accusation walks you off)',
    refs: ['2 Corinthians 7:10', 'Romans 8:1', 'Revelation 12:10', '1 John 3:20-21', 'Romans 2:15', 'Hebrews 10:22'],
    condition: 'Two things feel identical in the chest and come from opposite directions. Do not ask how BAD the guilt feels; ask which way it is pointing you.',
    consequence: 'Scripture separates them by their FRUIT, not their intensity: "godly sorrow worketh repentance to salvation not to be repented of: but the sorrow of the world worketh death." One produces a turn and leaves no regret behind it; the other produces death and calls it seriousness. The source of the second is named: "the accuser of our brethren... which accused them before our God day and night." And the standing verdict for those in Christ is published: "There is therefore now no condemnation to them which are in Christ Jesus." The conscience is real equipment — "their conscience also bearing witness, and their thoughts the mean while accusing or else excusing" — but it is not the final court: "if our heart condemn us, GOD IS GREATER THAN OUR HEART, and knoweth all things."',
    threeD: 'Run the direction test the moment it lands. Conviction is SPECIFIC (this deed, this word, this omission), it is ACTIONABLE (there is something to confess, restore, or stop), and it moves you TOWARD Him. Accusation is VAGUE and total (you are worthless, you always do this, you are beyond it), it offers nothing to do, and it moves you AWAY — from prayer, from the Word, from people. When it is conviction, obey it quickly and be done. When it is accusation, answer it with the verdict rather than with your own defense: hearts are "sprinkled from an evil conscience," and the accuser has already been cast down.',
    outcome: 'A conscience that stays tender without becoming a torturer — quick to repent, unwilling to re-serve a sentence Christ already served.',
    psyche: 'The accuser rarely invents charges; he prefers TRUE ones, kept past their expiration. That is what makes the counterfeit convincing and why intensity is a useless test — real guilt over a real sin can be weaponized after it has already been dealt with. The tell is always the direction: toward the Father, or away from Him.',
    tags: ['guilt', 'conviction', 'condemnation', 'conscience', 'accuser', 'repentance'],
  },
  {
    id: 'gh-mind-of-christ-in-the-hidden-part', section: 'wisdom', name: 'Truth in the Hidden Part (He reshapes the depths, and hands you the work)',
    refs: ['Psalms 51:6', 'Psalms 51:10', 'Philippians 2:5', 'Proverbs 23:7', 'Jeremiah 31:33', 'Ezekiel 36:26-27', 'Joshua 1:8', 'Philippians 4:8', 'Colossians 3:2'],
    condition: 'Aim below the part of you that answers questions. "Behold, thou desirest truth in the INWARD PARTS: and in the HIDDEN PART thou shalt make me to know wisdom" — Yahweh names a layer under the one you narrate with, and He wants the truth THERE. It matters because that layer, not your stated position, is what you actually are: "as he thinketh in his heart, so is he."',
    consequence: 'He does the part you cannot: "A new heart also will I give you, and a new spirit will I put within you: and I will take away the stony heart"; "I will put my law in their inward parts, and write it in their hearts." That is His writing, in a place you have no pen for. AND HE HANDS YOU REAL WORK — "Let this mind be in you, which was also in Christ Jesus" is addressed to you as a command, not a wish; "whatsoever things are true, whatsoever things are honest... THINK ON THESE THINGS"; "SET your affection on things above"; "thou shalt MEDITATE therein day and night." The prayer and the labor sit in the same psalm: "Create in me a clean heart" is asked of Him, while the meditating, thinking, and setting are done by you.',
    threeD: 'You cannot edit the hidden part directly — you can only choose what goes in and what gets repeated, and it does the rest. So govern the inputs: what you read, replay, rehearse, and refuse. Run the sequence when a thought surfaces — NOTICE it, TEST it against Philippians 4:8, CAPTURE it (2 Corinthians 10:5), REDIRECT to the Word — and understand why repetition is the method rather than intensity. Day and night, line upon line, until the reaction that used to come out of you is replaced by one you did not have to manufacture. Ask Him for the clean heart while you do the meditating; asking without inputs is superstition, and inputs without asking is willpower.',
    outcome: 'A reshaped default — the answer that comes out before you compose one begins to match His, because the hidden part was rewritten rather than merely supervised.',
    psyche: 'This is why the transformation feels slow and then sudden. Conscious effort is the only lever you hold, but the change registers in the layer you do not control, so nothing seems to move for a long while and then a reaction is simply different. He asks for the work not because He needs your help, but because the meditating IS the mechanism He uses to write.',
    tags: ['mind-of-christ', 'subconscious', 'hidden-part', 'meditation', 'renewed-mind', 'inputs'],
  },
  {
    id: 'gh-word-is-4d-fact', section: 'epistles', name: 'The Word Is 4th-Dimensional Fact (it outranks 3rd-dimensional fact)',
    refs: ['2 Corinthians 4:18', 'Matthew 24:35', 'Psalms 119:89', 'Isaiah 40:8', 'Numbers 23:19', 'Titus 1:2', 'Romans 3:4', '1 Corinthians 13:12', 'Hebrews 11:1'],
    condition: 'Decide the ranking BEFORE the two ever appear to disagree, because in the moment you will rank by whichever one you can currently see. The materialist ordering treats 3rd-dimensional observation as the hard fact and revelation as the soft claim that must earn its way up. Scripture inverts it: "the things which are seen are TEMPORAL; but the things which are not seen are ETERNAL."',
    consequence: 'His Word outranks on every test we already use to rank evidence. DURABILITY: "Heaven and earth shall pass away, but my words shall not pass away" — the entire 3rd-dimensional dataset has an expiration date that His Word does not; "the grass withereth, the flower fadeth: but the word of our God shall stand for ever." STABILITY: "For ever, O LORD, thy word is settled in heaven" — settled, past tense, not pending revision. RELIABILITY OF THE WITNESS: "God is not a man, that he should lie... hath he said, and shall he not do it?"; "God, that cannot lie"; and where the two testimonies conflict, the verdict is already published — "let God be true, but every man a liar." AND THE INSTRUMENT: the dim one is OURS, not His — "now we see through a glass, DARKLY... now I know IN PART." Faith is therefore not the absence of evidence but a class of it: "the evidence of things not seen."',
    threeD: 'Keep the distinction clean so this never becomes an excuse for sloppiness. This does NOT mean 3rd-dimensional facts are false or that measurement is worthless — He made the thing being measured, and real data is real (a documented harm, a denied claim, a tested number). It means His Word is the FRAME the data is read inside, and the higher court when they appear to collide. So verify your 3D claims rigorously AND do not let a verified 3D reading overturn a settled 4D fact; the usual resolution is that our reading of one or the other is still partial, and the part more likely to be partial is ours. When you cannot reconcile them yet, hold the Word and keep working — that is not anti-intellectual, it is ranking the more reliable witness first.',
    outcome: 'A mind that can hold hard data and hard doctrine at once without either collapsing — rigorous about measurement, unshaken when measurement runs ahead of understanding.',
    psyche: 'Notice which way the humility actually runs. The frame that calls itself humble — "I only believe what I can see" — quietly makes a partial, expiring, provably fallible instrument the final arbiter of everything. Ranking His Word first is the humbler position, because it starts by admitting the glass is dark on OUR side.',
    tags: ['the-word', '4d', 'evidence', 'truth', 'epistemology', 'frame'],
  },
  // ===========================================================================
  // JUSTICE YOU HAVE TO BUY (Darrell 2026-08-09: "When suing someone for justice
  // is the only way to get it... the rich are the only ones who will"). Two
  // algorithms: the DIAGNOSIS Scripture already names, and the DESIGN Yahweh
  // built to make the remedy un-purchasable.
  // ===========================================================================
  {
    id: 'gh-justice-rationed-at-the-gate', section: 'prophets', name: 'Turned Aside at the Gate (when justice must be bought, only the rich get it)',
    refs: ['Amos 5:12', 'James 2:6', 'Isaiah 1:23', 'Proverbs 22:22-23', 'Exodus 23:6', 'Deuteronomy 16:19'],
    condition: 'Watch what happens when the ONLY road to a remedy runs through a proceeding you must fund. The gate in Scripture was the courthouse — where elders heard cases — so read this as the courthouse door: "they afflict the just, they take a bribe, and they turn aside THE POOR IN THE GATE from their right."',
    consequence: 'Yahweh files it among "your mighty sins," not among unfortunate outcomes. James states the same from the other end: "Do not rich men oppress you, and DRAW YOU BEFORE THE JUDGMENT SEATS?" — the court appears there as the wealthy man\'s instrument, not as neutral ground. And Isaiah names the subtlest form, which is not a lost verdict but an unheard case: "every one loveth gifts, and followeth after rewards: they judge not the fatherless, NEITHER DOTH THE CAUSE OF THE WIDOW COME UNTO THEM." The widow\'s case never arrives. The commands are therefore aimed at the powerful, never at the victim: "Thou shalt not wrest the judgment of thy poor in his cause"; "thou shalt not respect persons, neither take a gift: for A GIFT DOTH BLIND THE EYES OF THE WISE." And where the gate stays shut, He appoints Himself counsel: "Rob not the poor, because he is poor... FOR THE LORD WILL PLEAD THEIR CAUSE."',
    threeD: 'Stop reading "everyone can sue" as though access were equal — filing fees, years of time, and counsel are the real gate, and a system where the remedy costs more than the injury has quietly repealed the remedy for most people. So measure a justice system by whether the poor man\'s case ARRIVES, not by whether the law is written fairly. Where you have standing, means, or a voice, spend it on the case that cannot be brought without you (Proverbs 31:8-9); where you are the one shut out, keep coming (Luke 18) and know who has taken the brief.',
    outcome: 'Clear sight about a real injustice without cynicism about justice itself — because the same Word that names the closed gate promises the Advocate who does not bill.',
    psyche: 'A closed gate is more corrosive than a hostile verdict. A verdict can be appealed and at least says the system saw you; a case that never arrives teaches a person that their injury does not register at all — which is exactly what breeds the fury that later gets aimed at the wrong target.',
    tags: ['justice', 'the-gate', 'poor', 'courts', 'access', 'advocate'],
  },
  {
    id: 'gh-remedy-that-arrives-on-a-calendar', section: 'torah', name: 'The Remedy Arrives on a Calendar (His justice is not adversarial or purchased)',
    refs: ['Deuteronomy 15:1', 'Leviticus 25:10', 'Leviticus 25:25', 'Leviticus 19:9-10', 'Deuteronomy 24:17', 'Psalms 140:12', 'Psalms 12:5'],
    condition: 'Compare the two designs before you assume ours is the only shape justice can take. Man\'s justice is ADVERSARIAL and PURCHASED: the wronged party must discover the wrong, prove standing, fund counsel, and win. Yahweh built remedies that require NONE of that.',
    consequence: 'His arrive by schedule and by structure, with the burden on the system and the strong: "At the end of every seven years THOU SHALT MAKE A RELEASE" — the debtor files nothing; "ye shall return every man unto his possession" — Jubilee restores by the calendar, not by verdict; "if any of his kin come to redeem it, then shall he redeem that which his brother sold" — the redeemer is a FAMILY OBLIGATION, not a service you retain; "thou shalt not wholly reap the corners of thy field... thou shalt leave them for the poor and stranger" — the poor do not apply, they simply come and reap. And the protected classes are named so no one has to argue their way in: "Thou shalt not pervert the judgment of the stranger, nor of the fatherless." Where a case still cannot be brought, He takes it: "I know that the LORD will maintain the cause of the afflicted, and the right of the poor"; "for the sighing of the needy, NOW WILL I ARISE, saith the LORD."',
    threeD: 'Build like He builds. In anything you run — a business, a household, a church, a platform — put the remedy on a schedule instead of on a complaint: the audit that runs whether or not anyone objects, the correction that triggers automatically, the margin left standing for whoever needs it. Any protection that requires the weakest party to notice, object, and press is a protection the weakest party does not have. And apply it to your own house first: forgive on the calendar rather than when confronted, restore before you are asked.',
    outcome: 'Systems whose justice does not depend on the victim\'s strength — the pattern that makes Jubilee possible and makes "you have to sue for it" unnecessary.',
    psyche: 'Adversarial justice quietly taxes the injured a second time: to be made whole you must relive the injury, fund the fight, and outlast the stronger party. Calendared justice removes that second tax entirely, which is why it reaches people who could never win a case — and why Yahweh legislated it rather than merely recommending mercy.',
    tags: ['justice', 'jubilee', 'release', 'gleaning', 'redeemer', 'automatic', 'design'],
  },
];

// Verbatim KJV text for a catalog ref — from the verified fetch ONLY.
export function godheadVerse(ref) {
  return VERSES[ref] || '';
}

export function godheadBySection() {
  return GODHEAD_SECTIONS.map((s) => ({
    ...s,
    entries: GODHEAD_ALGORITHMS.filter((a) => a.section === s.key),
  }));
}

// =============================================================================
// THE ETERNAL COVENANT REVIEW (Darrell 2026-07-05) — the in-app comprehensive
// review of the judgment committed to the Son, surfaced INSIDE the Godhead
// Study room (the app is the primary artifact — DR-0065). The review teaches
// the covenant as the Word states it (DR-0098), anchors every point to a
// verbatim-fetched verse (DR-0076 — `anchor` refs reuse catalog refs already
// verified in godhead-study-verses.json), and walks the covenant's algorithm
// list in order. Repo companion (the Layer 4 memory of this review):
// docs/99-session-notes/2026-07-05-eternal-covenant-judgment-committed-to-the-son-review.md
// =============================================================================
export const JUDGMENT_COVENANT_REVIEW = {
  id: 'covenant-judgment-son',
  title: 'The Eternal Covenant — All Judgment Committed unto the Son',
  declared: '"Yahweh gives judging the souls on earth over to His Son Jesus Christ. I want to make sure I\'m abiding by that eternal covenant — and so do the Kingdom Believers." — declared into the platform, 2026-07-05',
  summary: [
    'The covenant is stated by the Son Himself: "the Father judgeth no man, but hath committed all judgment unto the Son" — with the authority to execute it "because he is the Son of man" (John 5:22, 27). And the stated purpose of the transfer: "That all men should honour the Son, even as they honour the Father."',
    'The same Word shows the order of the court. The first advent leads with rescue — "I came not to judge the world, but to save the world" — while the standard is already published: the Word He has spoken judges at the last day (John 12:47-48). A day is appointed, the risen Jesus is the ordained Judge of quick and dead, and the raising of Him from the dead is Heaven\'s assurance unto all men (Acts 17:31; Acts 10:42).',
    'Abiding by the covenant is therefore concrete for every Kingdom Believer: honour the Son as the Father is honoured; walk through the door the Judge Himself opened; live toward His judgment seat with your own account current; vacate the seat on every other soul; train for the under-Judge role the saints are promised; and love His appearing — because the Judge arrives with the reward in His hand.',
  ],
  // Abiding by the covenant — each point anchored to a verse already fetched
  // verbatim for the catalog (the test suite verifies every anchor resolves).
  abiding: [
    { point: 'Honour the Son even as the Father is honoured — worship, speech, and how every soul is handled all route through His seat.', anchor: 'John 5:22-23' },
    { point: 'Walk through the door the Judge Himself opened: hear His Word, believe the Father who sent Him — and live as one already passed from death unto life.', anchor: 'John 5:24' },
    { point: 'Live toward His judgment seat: labour to be accepted of Him and keep your OWN account current — the believer\'s energy goes to his own docket, not his brother\'s case file.', anchor: '2 Corinthians 5:9-10' },
    { point: 'Vacate the seat on every other soul: discern fruit as the Word commands, but hand every VERDICT to the one Lawgiver — judge nothing before the time.', anchor: 'James 4:12' },
    { point: 'Train for the bench under Him: settle the smallest matters inside the Body now — judgment is GIVEN at His seat, on His terms, never seized ahead of Him.', anchor: '1 Corinthians 6:2-3' },
    { point: 'Love His appearing: the covenant turns the court date into the family\'s payday — the Judge comes with the reward in His hand.', anchor: 'Revelation 22:12' },
  ],
  // The covenant's algorithm list, in covenant order: the grant, the exemption,
  // the standard, the appointment, the seat, the vacating, the training, the reward.
  algorithmIds: [
    'gh-judgment-committed-to-son',
    'gh-hear-believe-no-condemnation',
    'gh-word-judges-last-day',
    'gh-appointed-day-ordained-judge',
    'gh-judgment-seat-of-christ',
    'gh-vacate-the-seat',
    'gh-saints-judge-with-him',
    'gh-judge-comes-with-reward',
  ],
};

// The review's algorithms resolved from the catalog, in covenant order.
export function covenantAlgorithms() {
  return JUDGMENT_COVENANT_REVIEW.algorithmIds
    .map((id) => GODHEAD_ALGORITHMS.find((a) => a.id === id))
    .filter(Boolean);
}

// The game hand-off (Darrell: "All eternal algorithms going into the game so
// they can be further aware of the Word") — same triple, same eight axes.
export function godheadToGameCards() {
  return GODHEAD_ALGORITHMS.map((a) => ({
    id: `ghstudy-${a.id}`,
    type: 'card',
    title: a.name,
    body: `IF: ${a.condition} THEN: ${a.consequence}`,
    lens: a.threeD,
    scripture: { ref: a.refs[0] },
    choices: [
      { label: 'Run the algorithm this week', body: 'Pick one real place it applies and do it — the Word done, not admired.', effects: { faith: 2, wisdom: 1, provision: 1 }, redemption: true },
      { label: 'Admire it and change nothing', body: 'A hearer only — the pattern stays on the page (James 1:22).', effects: { faith: -1, wisdom: -1 } },
      { label: 'Teach it to someone this week', body: 'The Word multiplied — walk someone through the pattern and its Scripture.', effects: { family: 1, souls: 2, service: 1 } },
    ],
  }));
}
