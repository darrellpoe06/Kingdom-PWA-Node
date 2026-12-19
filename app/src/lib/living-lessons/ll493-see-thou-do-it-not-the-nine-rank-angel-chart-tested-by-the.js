// L493 — See Thou Do It Not: the Nine-Rank Angel Chart Tested by the Word (DR-2056).
// From an app lesson row (7ca46b43-d0b3-453c-9656-bc577281bb5d): machine captions of a video that tests the popular
// nine-rank chart of angels against the Bible, rank by rank, with one rule: only the Bible. The speaker's verdicts
// are rendered for meaning and named as his; where the Word confirms them, the lesson says so plainly (DR-0100), and
// where it adds to them, the lesson says that too.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; it
// returned many candidates, including the speaker's own references. Beyond his references, the lesson teaches Psalms
// 103:20, Psalms 34:7 and 2 Kings 6:17 from the retrieval, and adds from the Word's own usage Revelation 19:10 (the
// first time John is stopped), Acts 10:25-26 (Peter refusing worship), Colossians 2:18 (the worshipping of angels),
// Revelation 9:11 (the angel the 66 also name) and Hebrews 1:4.
//
// ONE TEACHING, ONE LESSON (DR-0610): no earlier lesson tests the angel chart; L492 (By Faith Enoch Was Translated)
// taught the Watchers and noted the two named holy angels, and is named here. The chart's origin, a writer of about
// the sixth century writing under the name Dionysius, is documented and named once. No color marking is used.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 493;
export const ADDED = '2026-12-19';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. Documented and widely known, not a new search: the nine-rank order of angels comes from The Celestial Hierarchy, written about the sixth century under the name of Dionysius the Areopagite, and was later taken up by medieval theologians. Measured in the KJV on disk: the word archangel appears only in 1 Thessalonians 4:16 and Jude 1:9, both singular; virtues is not used as a name for angels; the holy angels named are Gabriel and Michael, and Revelation 9:11 also names the angel of the bottomless pit. Reported, the speaker’s: his found, thin and missing verdicts and his scoreboard, and his report of seven named archangels outside the 66. re-review: 2027-03-19.';

export default {
  id: 'll493-see-thou-do-it-not-the-nine-rank-angel-chart-tested-by-the',
  title: 'See Thou Do It Not: the Nine-Rank Angel Chart Tested by the Word',
  bigIdea: `SEE THOU DO IT NOT: THE NINE-RANK ANGEL CHART TESTED BY THE WORD. A popular chart ranks angels in nine tiers, and a video tests each rank with one question: does the Bible actually say this? The answer it finds is the answer an angel once gave to John: "Then saith he unto me, See thou do it not: for I am thy fellowservant, and of thy brethren the prophets, and of them which keep the sayings of this book: worship God." (Revelation 22:9)`,
  inApp: `This week, do four things. Read Isaiah 6:1-7 and Ezekiel 10:20 and note what the Word says the seraphims and cherubims do ("And one cried unto another, and said, Holy, holy, holy, is the LORD of hosts: the whole earth is full of his glory." (Isaiah 6:3)). Read Colossians 1:16 and notice who made every throne and power ("all things were created by him, and for him" (Colossians 1:16)). When you see a chart about heaven, ask the one question: does the Bible actually say this ("Let no man beguile you of your reward in a voluntary humility and worshipping of angels, intruding into those things which he hath not seen, vainly puffed up by his fleshly mind," (Colossians 2:18))? And thank Yahweh for the angels He sends to serve His people ("Are they not all ministering spirits, sent forth to minister for them who shall be heirs of salvation?" (Hebrews 1:14)). Provenance, stated plainly: the row holds machine captions of a public Bible study; the speaker’s verdicts are his, and the lesson weighs them by the KJV itself.`,
  anchor: {
    ref: 'Revelation 22:9; Revelation 22:8; Jude 1:9; Colossians 2:18; Isaiah 6:2; Isaiah 6:3; Isaiah 6:7; Genesis 3:24; Exodus 25:22; Psalms 80:1; Psalms 18:10; Ezekiel 10:20; Colossians 1:16; Ephesians 1:21; Romans 8:38; 1 Peter 3:22; Ephesians 6:12; Ephesians 3:10; 1 Thessalonians 4:16; Daniel 10:13; Daniel 12:1; Revelation 12:7; Revelation 9:11; Hebrews 1:14; Psalms 103:20; Psalms 34:7; 2 Kings 6:17; Matthew 26:53; Revelation 5:11; Daniel 4:13; Daniel 4:17; Joshua 5:14; Joshua 5:15; Luke 1:19; Daniel 9:21; Genesis 16:13; Exodus 3:2; Exodus 3:4; Hebrews 1:4; Hebrews 1:6; Revelation 19:10; Acts 10:25; Acts 10:26; John 1:29; Deuteronomy 6:7',
    theme:
      'The lesson opens on the angel who refused worship (Revelation 22:9, 22:8) and the archangel who would not rail (Jude 1:9), with the warning against worshipping angels (Colossians 2:18). It reads what the Word says of seraphims and cherubims (Isaiah 6:2, 6:3, 6:7; Genesis 3:24; Exodus 25:22; Psalms 80:1; 18:10; Ezekiel 10:20), of thrones, dominions, principalities and powers (Colossians 1:16; Ephesians 1:21; Romans 8:38; 1 Peter 3:22; Ephesians 6:12; 3:10), of the archangel and Michael (1 Thessalonians 4:16; Daniel 10:13; 12:1; Revelation 12:7), the named angel of the pit (Revelation 9:11), and of angels as servants (Hebrews 1:14; Psalms 103:20; 34:7; 2 Kings 6:17; Matthew 26:53; Revelation 5:11). It adds what the chart leaves out (Daniel 4:13, 4:17; Joshua 5:14, 5:15; Luke 1:19; Daniel 9:21; Genesis 16:13; Exodus 3:2, 3:4) and closes on the Son above all angels (Hebrews 1:4, 1:6; Revelation 19:10; Acts 10:25, 10:26; John 1:29), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn how the highest angel the Word names behaves: "The Lord rebuke thee" (Jude 1:9)`,
    `You learn to test any chart of heaven with one question, because the Word warns against "intruding into those things which he hath not seen" (Colossians 2:18)`,
    `You learn what the angels are for: "Are they not all ministering spirits, sent forth to minister for them who shall be heirs of salvation?" (Hebrews 1:14)`,
    `You leave with a practice for the week: give worship to Yahweh alone, as the angel told John, "See thou do it not" (Revelation 19:10)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The Poster in the Sunday School Room',
      body: `This is an openly made-up story. In the Sunday school room hung a colorful poster of angels stacked in nine rows like a pyramid, with names on every row. Ten-year-old Elijah had stared at it for years. One Sunday his teacher, Mr. Kim, gave the class a challenge: find each row in the Bible. They had concordances, a whiteboard and forty minutes. The seraphims were easy; Isaiah had them. The cherubims were everywhere. Thrones, dominions and powers were in Paul’s letters, but only as words in a list. Then they hunted for virtues, and nobody could find angels called that at all. Elijah raised his hand and asked if the poster was wrong. Mr. Kim smiled and said the poster came from a man who lived hundreds of years after the Bible was finished, and that it was a guess dressed up as a chart. Then he asked what the Bible does say about angels. The class read Hebrews together and found that angels serve the people Yahweh saves. The next week, the poster was gone. In its place Mr. Kim had written one verse in big letters: "Are they not all ministering spirits, sent forth to minister for them who shall be heirs of salvation?" (Hebrews 1:14)`,
      verse: 'Hebrews 1:14',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Icon Painter of Kyiv',
      body: `This is an openly made-up story, told with respect for the iconographers of Ukraine, who paint the saints and angels with great care and prayer. An old painter named Mykola had spent fifty years painting angels in gold and blue for the churches of his city. A young apprentice once asked him which angel was the most important. Mykola set down his brush and told him a story from the end of the Bible: how John, overwhelmed by a vision, fell at an angel’s feet, and the angel stopped him, saying he was only a fellow servant. Mykola said that every angel he had ever painted was pointing past itself. Some pointed with a hand, some with a scroll, some only with their eyes, but all of them toward the One on the throne. An angel that wanted to be looked at, he said, would not be a holy angel at all. The apprentice looked around the workshop and saw it was true: every figure was turned toward the center. That night Mykola lettered a line across the top of the new icon, the angel’s own words to John: "Then saith he unto me, See thou do it not: for I am thy fellowservant, and of thy brethren the prophets, and of them which keep the sayings of this book: worship God." (Revelation 22:9)`,
      verse: 'Revelation 22:9',
    },
  ],
  lesson: `SEE THOU DO IT NOT: THE NINE-RANK ANGEL CHART TESTED BY THE WORD.

WHAT THE WORD SAYS FIRST. John, overwhelmed by what he had seen, fell down before an angel: "And I John saw these things, and heard them. And when I had heard and seen, I fell down to worship before the feet of the angel which shewed me these things." (Revelation 22:8) The angel stopped him at once: "Then saith he unto me, See thou do it not: for I am thy fellowservant, and of thy brethren the prophets, and of them which keep the sayings of this book: worship God." (Revelation 22:9) And the highest angel the Word names would not even rail at the devil: "Yet Michael the archangel, when contending with the devil he disputed about the body of Moses, durst not bring against him a railing accusation, but said, The Lord rebuke thee." (Jude 1:9)

WHAT WAS SENT. A video tests a popular chart that ranks angels in nine tiers: seraphim, cherubim, thrones, dominions, virtues, powers, principalities, archangels and angels. The speaker asks one question of each rank: does the Bible actually say this? He gives three verdicts, found, thin or missing, and one rule: only the Bible. His scoreboard: three found, five thin, one missing. His method is the Word’s own: "Let no man beguile you of your reward in a voluntary humility and worshipping of angels, intruding into those things which he hath not seen, vainly puffed up by his fleshly mind," (Colossians 2:18) The earlier lesson By Faith Enoch Was Translated (L492) taught the Watchers and is named; this lesson takes the chart.

WHERE THE CHART CAME FROM. The nine-tier order was written down about the sixth century by an author writing under the name of Dionysius, and later adopted by medieval teachers. It is not in the 66 books.

FOUND: SERAPHIMS AND CHERUBIMS. Isaiah saw them: "Above it stood the seraphims: each one had six wings; with twain he covered his face, and with twain he covered his feet, and with twain he did fly." (Isaiah 6:2) "And one cried unto another, and said, Holy, holy, holy, is the LORD of hosts: the whole earth is full of his glory." (Isaiah 6:3) And one of them touched his lips: "And he laid it upon my mouth, and said, Lo, this hath touched thy lips; and thine iniquity is taken away, and thy sin purged." (Isaiah 6:7) Cherubims guard and surround the presence of Yahweh throughout the Word: "So he drove out the man; and he placed at the east of the garden of Eden Cherubims, and a flaming sword which turned every way, to keep the way of the tree of life." (Genesis 3:24) "And there I will meet with thee, and I will commune with thee from above the mercy seat, from between the two cherubims which are upon the ark of the testimony, of all things which I will give thee in commandment unto the children of Israel." (Exodus 25:22) "Give ear, O Shepherd of Israel, thou that leadest Joseph like a flock; thou that dwellest between the cherubims, shine forth." (Psalms 80:1) "And he rode upon a cherub, and did fly: yea, he did fly upon the wings of the wind." (Psalms 18:10) "This is the living creature that I saw under the God of Israel by the river of Chebar; and I knew that they were the cherubims." (Ezekiel 10:20) The Word describes them; it does not rank them.

THIN: THRONES, DOMINIONS, PRINCIPALITIES AND POWERS. These words are real, and they appear in lists: "For by him were all things created, that are in heaven, and that are in earth, visible and invisible, whether they be thrones, or dominions, or principalities, or powers: all things were created by him, and for him:" (Colossians 1:16) "Far above all principality, and power, and might, and dominion, and every name that is named, not only in this world, but also in that which is to come:" (Ephesians 1:21) "For I am persuaded, that neither death, nor life, nor angels, nor principalities, nor powers, nor things present, nor things to come," (Romans 8:38) "Who is gone into heaven, and is on the right hand of God; angels and authorities and powers being made subject unto him." (1 Peter 3:22) The same words name dark powers too: "For we wrestle not against flesh and blood, but against principalities, against powers, against the rulers of the darkness of this world, against spiritual wickedness in high places." (Ephesians 6:12) And Paul says the church makes Yahweh’s wisdom known to them: "To the intent that now unto the principalities and powers in heavenly places might be known by the church the manifold wisdom of God," (Ephesians 3:10) The speaker is right: the Word uses these titles, and never stacks them into an order.

MISSING: VIRTUES. The KJV never uses virtues as the name of a kind of angel.

THE ARCHANGEL. The word appears twice in the KJV, both times singular: "For the Lord himself shall descend from heaven with a shout, with the voice of the archangel, and with the trump of God: and the dead in Christ shall rise first:" (1 Thessalonians 4:16) and in Jude, of Michael. Daniel calls Michael one of the chief princes: "But the prince of the kingdom of Persia withstood me one and twenty days: but, lo, Michael, one of the chief princes, came to help me; and I remained there with the kings of Persia." (Daniel 10:13) "And at that time shall Michael stand up, the great prince which standeth for the children of thy people: and there shall be a time of trouble, such as never was since there was a nation even to that same time: and at that time thy people shall be delivered, every one that shall be found written in the book." (Daniel 12:1) "And there was war in heaven: Michael and his angels fought against the dragon; and the dragon fought and his angels," (Revelation 12:7) The title is real; the ladder is not. The Word names two holy angels, Michael and Gabriel; it also names the angel of the bottomless pit: "And they had a king over them, which is the angel of the bottomless pit, whose name in the Hebrew tongue is abaddon, but in the Greek tongue hath his name apollyon." (Revelation 9:11)

FOUND: ANGELS. The plain word is messenger, and the Word says what they are for: "Are they not all ministering spirits, sent forth to minister for them who shall be heirs of salvation?" (Hebrews 1:14) "Bless the LORD, ye his angels, that excel in strength, that do his commandments, hearkening unto the voice of his word." (Psalms 103:20) "The angel of the LORD encampeth round about them that fear him, and delivereth them." (Psalms 34:7) Elisha’s servant was shown them: "And Elisha prayed, and said, LORD, I pray thee, open his eyes, that he may see. And the LORD opened the eyes of the young man; and he saw: and, behold, the mountain was full of horses and chariots of fire round about Elisha." (2 Kings 6:17) Jesus could have called more than twelve legions: "Thinkest thou that I cannot now pray to my Father, and he shall presently give me more than twelve legions of angels?" (Matthew 26:53) And John heard their number: "And I beheld, and I heard the voice of many angels round about the throne and the beasts and the elders: and the number of them was ten thousand times ten thousand, and thousands of thousands;" (Revelation 5:11)

WHAT THE CHART LEAVES OUT. Daniel speaks of watchers: "I saw in the visions of my head upon my bed, and, behold, a watcher and an holy one came down from heaven;" (Daniel 4:13) "This matter is by the decree of the watchers, and the demand by the word of the holy ones: to the intent that the living may know that the most High ruleth in the kingdom of men, and giveth it to whomsoever he will, and setteth up over it the basest of men." (Daniel 4:17) Joshua met a captain: "And he said, Nay; but as captain of the host of the LORD am I now come. And Joshua fell on his face to the earth, and did worship, and said unto him, What saith my lord unto his servant?" (Joshua 5:14) "And the captain of the LORD’s host said unto Joshua, Loose thy shoe from off thy foot; for the place whereon thou standest is holy. And Joshua did so." (Joshua 5:15) Gabriel describes his place by where he stands: "And the angel answering said unto him, I am Gabriel, that stand in the presence of God; and am sent to speak unto thee, and to shew thee these glad tidings." (Luke 1:19) "Yea, whiles I was speaking in prayer, even the man Gabriel, whom I had seen in the vision at the beginning, being caused to fly swiftly, touched me about the time of the evening oblation." (Daniel 9:21) And the angel who appears to Hagar and Moses speaks as Yahweh Himself: "And she called the name of the LORD that spake unto her, Thou God seest me: for she said, Have I also here looked after him that seeth me?" (Genesis 16:13) "And the angel of the LORD appeared unto him in a flame of fire out of the midst of a bush: and he looked, and, behold, the bush burned with fire, and the bush was not consumed." (Exodus 3:2) "And when the LORD saw that he turned aside to see, God called unto him out of the midst of the bush, and said, Moses, Moses. And he said, Here am I." (Exodus 3:4) None of these fit the chart.

A THRONE, NOT A LADDER. The Word’s picture is not a ladder of angels to climb but a throne that all of them surround. The Son is above them all: "Being made so much better than the angels, as he hath by inheritance obtained a more excellent name than they." (Hebrews 1:4) "And again, when he bringeth in the firstbegotten into the world, he saith, And let all the angels of God worship him." (Hebrews 1:6) John was stopped twice: "And I fell at his feet to worship him. And he said unto me, See thou do it not: I am thy fellowservant, and of thy brethren that have the testimony of Jesus: worship God: for the testimony of Jesus is the spirit of prophecy." (Revelation 19:10) And Peter refused the same honor: "And as Peter was coming in, Cornelius met him, and fell down at his feet, and worshipped him." (Acts 10:25) "But Peter took him up, saying, Stand up; I myself also am a man." (Acts 10:26)

THE HEART OF YAHWEH. Angels are glorious servants, and they point past themselves. Jesus is the Lamb of Yahweh and His Eternal Son: "The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world." (John 1:29) Every angel in every vision is turned toward Him.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what do you think angels do? Listen to the end before you teach, then teach one verse, Hebrews 1:14, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) Children, ask your mom, dad or grandparent what they were taught about angels as a child; listen all the way through, then retell it in your own words. Friends, tell a friend one thing you checked in the Word this week, ask about theirs, listen to the end, and pray for each other.`,
  levels: {
    child: `SEE THOU DO IT NOT: THE NINE-RANK ANGEL CHART TESTED BY THE WORD. This lesson is about angels, a chart, and checking what the Bible really says.

A CHART OF ANGELS. Some people made a chart. It puts angels in nine rows, like steps. A man in a video checked each row in the Bible. He asked, does the Bible really say this?

SOME ROWS ARE IN THE BIBLE. The Bible tells about seraphims. They have six wings. They sing "Holy, holy, holy, is the LORD of hosts" (Isaiah 6:3) The Bible also tells about cherubims. They guard Yahweh’s holy places.

SOME ROWS ARE NOT. One row on the chart is called virtues. The Bible never calls angels that. Other rows are just words in a list. The chart is a guess. The Bible is the truth.

WHAT ANGELS DO. The Bible says angels are helpers. They serve Yahweh and help His people. "Are they not all ministering spirits, sent forth to minister for them who shall be heirs of salvation?" (Hebrews 1:14) That means they help people who love Yahweh.

ANGELS PROTECT. The Bible says "The angel of the LORD encampeth round about them that fear him, and delivereth them" (Psalms 34:7) Encamp means to camp all around, like a guard.

ELISHA’S HELPER. A young man was scared of an army. Elisha prayed. Then the young man saw it: "the mountain was full of horses and chariots of fire round about Elisha" (2 Kings 6:17) Yahweh’s angels were there all along!

GABRIEL. The Bible names a good angel called Gabriel. He brought good news about baby Jesus. He said "I am Gabriel, that stand in the presence of God" (Luke 1:19) He stands close to Yahweh, ready to go where Yahweh sends him.

DO NOT WORSHIP ANGELS. Once, John bowed down to an angel. The angel said stop! "See thou do it not" (Revelation 22:9) We only worship Yahweh.

JESUS IS ABOVE ALL. Jesus is greater than every angel. The Bible says "let all the angels of God worship him" (Hebrews 1:6)

A PRAYER FOR TODAY. Yahweh, thank You for Your angels who help Your people. I worship only You. Thank You for Jesus. Amen.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: what do angels do? Listen to the end, then teach one verse, Psalms 34:7, at bedtime tonight. Kids, ask your mom, dad or grandma what they learned about angels when they were little. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week that angels help Yahweh’s people, and pray together.`,
    youth: `SEE THOU DO IT NOT: THE NINE-RANK ANGEL CHART TESTED BY THE WORD. Maybe you’ve seen a chart that ranks angels in nine levels. A video tested each level against the Bible. Here’s what the Bible really says.

THE TEST. The speaker asks one question for each rank: does the Bible actually say this? His rule: only the Bible. Three ranks are clearly in the Bible, five are only words in a list, and one is missing.

FOUND IN THE BIBLE. Seraphims appear in Isaiah, calling out "Holy, holy, holy, is the LORD of hosts" (Isaiah 6:3) Cherubims guard Eden and surround the ark. Angels, the plain word, are everywhere, and the Bible says "Are they not all ministering spirits" (Hebrews 1:14)

JUST WORDS IN A LIST. Thrones, dominions, principalities and powers show up in Paul’s letters. Paul says Jesus made them all: "all things were created by him, and for him" (Colossians 1:16) But the Bible never puts them in order. Some of those words even describe evil powers.

MISSING. The Bible never calls angels virtues.

THE ARCHANGEL. The word archangel shows up only twice, and always singular. Michael is the only one called that. The chart’s idea of many archangels in a row is not in the Bible.

WHERE THE CHART CAME FROM. A writer about 1,500 years ago made the nine-level chart. Later teachers liked it. But it isn’t Scripture, so we test it.

WHAT THE CHART MISSES. The Bible tells of watchers in Daniel, a captain of the Lord’s army who met Joshua, and the angel Gabriel, who said "I am Gabriel, that stand in the presence of God" (Luke 1:19)

ANGELS AT WORK. The Bible shows angels doing real jobs. They praise Yahweh: "Bless the LORD, ye his angels, that excel in strength, that do his commandments" (Psalms 103:20) They protect His people: "The angel of the LORD encampeth round about them that fear him" (Psalms 34:7) When Elisha’s servant was afraid of an army, Yahweh opened his eyes, and "the mountain was full of horses and chariots of fire" (2 Kings 6:17) Angels are strong, but they always obey Yahweh. They never act on their own.

DON’T WORSHIP ANGELS. When John bowed to an angel, the angel said "See thou do it not" (Revelation 22:9) Paul also warned about "worshipping of angels" (Colossians 2:18) Only Yahweh gets worship.

JESUS IS HIGHER. "let all the angels of God worship him" (Hebrews 1:6)

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: where have you seen pictures or charts of angels? Listen to the end before you answer, then teach one verse, Hebrews 1:14, at the table. Kids, ask your mom or dad what they believe about angels and why; listen all the way through, then say it back in your own words. Friends, tell a friend one thing you checked in the Bible this week, and pray for each other.`,
    teen: `SEE THOU DO IT NOT: THE NINE-RANK ANGEL CHART TESTED BY THE WORD. Angel hierarchies are all over social media, usually as a pyramid with nine tiers. One creator ran each tier through a simple filter: does the Bible actually say this? Here’s how it shakes out.

THE METHOD. One rule: only the Bible. Three verdicts: found, thin, missing. If a rank needs a story or a name from outside Scripture to stand up, it doesn’t count.

FOUND. Seraphims in Isaiah 6, six wings, crying "Holy, holy, holy, is the LORD of hosts" (Isaiah 6:3) Cherubims all over the Bible, from Eden’s gate to Ezekiel’s vision. And angels, messengers, who are "ministering spirits" (Hebrews 1:14)

THIN. Thrones, dominions, principalities, powers: real words, in lists, with no description and no order. Paul says "all things were created by him, and for him" (Colossians 1:16) including all of these. The same words name dark powers in Ephesians 6. The Bible uses the vocabulary but never builds the pyramid.

MISSING. Virtues. Not an angel name anywhere in the KJV.

ARCHANGELS. Only two mentions, both singular. Only Michael gets the title. Seven named archangels? Not in the 66.

WHERE THE PYRAMID CAME FROM. A writer around the sixth century, writing under the name Dionysius, laid out the nine tiers. Medieval theologians ran with it. Interesting history; not Scripture.

WHAT THE PYRAMID MISSES. Watchers in Daniel, the captain of the Lord’s host who met Joshua, Gabriel who said "I am Gabriel, that stand in the presence of God" (Luke 1:19) and the angel who speaks as Yahweh Himself to Hagar and to Moses.

WHAT ANGELS ACTUALLY DO. Forget rank; look at their work. They "do his commandments, hearkening unto the voice of his word" (Psalms 103:20) They guard: "The angel of the LORD encampeth round about them that fear him" (Psalms 34:7) They show up when you can’t see them, like the hillside that was "full of horses and chariots of fire" (2 Kings 6:17) around Elisha. And Jesus said He could have called "more than twelve legions of angels" (Matthew 26:53) The point is never their status. It’s their obedience.

THE BIG POINT. When John fell at an angel’s feet, the angel said "See thou do it not" (Revelation 22:9) Paul warned against "worshipping of angels" (Colossians 2:18) The Bible’s picture isn’t a ladder to climb. It’s a throne everyone surrounds, and "let all the angels of God worship him" (Hebrews 1:6)

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what makes a spiritual chart or meme feel convincing? Listen to the end before you weigh in, then teach one verse, Colossians 2:18. Teens, ask your mom or dad how they tell tradition from Scripture; listen all the way through, then put it in your own words. Friends, tell a friend one popular idea you tested against the Bible, and pray for each other.`,
    senior: `SEE THOU DO IT NOT: THE NINE-RANK ANGEL CHART TESTED BY THE WORD. Many of us grew up with images of angels in nine choirs, from stained glass to Sunday school posters. A recent study tests that order rank by rank against Scripture. We weigh it by the Word.

THE METHOD. The speaker asks a single question of each rank, whether the Bible actually says it, and admits only the Bible as evidence. He finds three ranks clearly present, five present only as words in a list, and one absent.

WHAT SCRIPTURE DESCRIBES. Isaiah saw the seraphims crying "Holy, holy, holy, is the LORD of hosts" (Isaiah 6:3) Cherubims guard Eden, overshadow the mercy seat and bear the glory in Ezekiel. Angels as messengers are everywhere, and the Word names their purpose: "Are they not all ministering spirits, sent forth to minister for them who shall be heirs of salvation?" (Hebrews 1:14)

WHAT SCRIPTURE ONLY NAMES. Thrones, dominions, principalities and powers appear in the apostle’s lists, all of them made by and for the Son: "all things were created by him, and for him" (Colossians 1:16) The same titles describe the powers of darkness in Ephesians 6, and nowhere does Scripture arrange them in order.

WHAT SCRIPTURE LACKS. Virtues does not appear in the KJV as a name for angels. The word archangel appears twice, both singular, and Michael alone bears the title.

THE CHART’S ORIGIN. The nine orders were set down around the sixth century by an author writing as Dionysius, and the medieval church adopted them. They are an old tradition, not the Word.

WHAT THE CHART OMITS. Daniel’s watchers, the captain of the host before whom Joshua removed his shoes, Gabriel who said "I am Gabriel, that stand in the presence of God" (Luke 1:19) and the angel who speaks as Yahweh to Hagar and to Moses.

THE ANGELS’ WORK. Scripture is more interested in what angels do than in where they rank. They "excel in strength, that do his commandments" (Psalms 103:20) and "The angel of the LORD encampeth round about them that fear him, and delivereth them" (Psalms 34:7) Many of us can recall moments when we were kept from harm and could only call it His keeping. Elisha’s servant saw the hillside "full of horses and chariots of fire" (2 Kings 6:17)

THE THRONE. When John fell before an angel, he heard "See thou do it not" (Revelation 22:9) The apostle warned against the "worshipping of angels" (Colossians 2:18) and Hebrews settles the order that matters: "let all the angels of God worship him" (Hebrews 1:6)

TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren one open question this week: what do you believe angels do for us? Listen to the end before you share, then teach one verse, Psalms 34:7. Children, ask your mom, dad or grandparent about a time they believed Yahweh protected them; listen all the way through, then retell it in your own words. Friends, tell a friend a tradition you have tested by the Word, and pray for each other.`,
  },
  quiz: {
    questions: [
      {
        q: 'What did the angel say when John fell at his feet in Revelation 22:9?',
        options: ['Rise and follow me', 'See thou do it not: for I am thy fellowservant', 'You may worship me'],
        answer: 1,
        explain:
          '"Then saith he unto me, See thou do it not: for I am thy fellowservant, and of thy brethren the prophets, and of them which keep the sayings of this book: worship God." (Revelation 22:9) Angels point past themselves.',
      },
      {
        q: 'What did Michael say when contending with the devil in Jude 1:9?',
        options: ['A railing accusation', 'The Lord rebuke thee', 'Nothing at all'],
        answer: 1,
        explain:
          '"Yet Michael the archangel, when contending with the devil he disputed about the body of Moses, durst not bring against him a railing accusation, but said, The Lord rebuke thee." (Jude 1:9) The highest angel the Word names would not rail.',
      },
      {
        q: 'What do the seraphims cry in Isaiah 6:3?',
        options: ['Glory to the angels', 'That He is holy, three times over', 'Rank and order'],
        answer: 1,
        explain:
          '"And one cried unto another, and said, Holy, holy, holy, is the LORD of hosts: the whole earth is full of his glory." (Isaiah 6:3) They are found in the Word, crying His holiness.',
      },
      {
        q: 'According to Colossians 1:16, by whom were thrones and dominions created?',
        options: ['By the archangels', 'By Him, and for Him', 'By no one'],
        answer: 1,
        explain:
          '"For by him were all things created, that are in heaven, and that are in earth, visible and invisible, whether they be thrones, or dominions, or principalities, or powers: all things were created by him, and for him:" (Colossians 1:16) Every throne and power was made by the Son.',
      },
      {
        q: 'Does the KJV use virtues as a name for a kind of angel?',
        options: ['Yes, often', 'No', 'Only in Genesis'],
        answer: 1,
        explain:
          '"Let no man beguile you of your reward in a voluntary humility and worshipping of angels, intruding into those things which he hath not seen, vainly puffed up by his fleshly mind," (Colossians 2:18) Intruding into what one has not seen is the danger.',
      },
      {
        q: 'How many times does the word archangel appear in the KJV, and in what number?',
        options: ['Seven times, plural', 'Twice, both singular', 'Never'],
        answer: 1,
        explain:
          '"For the Lord himself shall descend from heaven with a shout, with the voice of the archangel, and with the trump of God: and the dead in Christ shall rise first:" (1 Thessalonians 4:16) The title is real; the ladder is not.',
      },
      {
        q: 'What does Hebrews 1:14 say angels are?',
        options: ['Rulers of men', 'Ministering spirits sent forth to minister for the heirs of salvation', 'Gods to pray to'],
        answer: 1,
        explain:
          '"Are they not all ministering spirits, sent forth to minister for them who shall be heirs of salvation?" (Hebrews 1:14) Angels serve those who will inherit salvation.',
      },
      {
        q: 'What did Elisha’s servant see when his eyes were opened?',
        options: ['An empty hill', 'The mountain full of horses and chariots of fire', 'A ladder of angels'],
        answer: 1,
        explain:
          '"And Elisha prayed, and said, LORD, I pray thee, open his eyes, that he may see. And the LORD opened the eyes of the young man; and he saw: and, behold, the mountain was full of horses and chariots of fire round about Elisha." (2 Kings 6:17) Yahweh’s host was there all along.',
      },
      {
        q: 'What does Colossians 2:18 warn against?',
        options: ['Reading the Bible', 'The worshipping of angels', 'Praying'],
        answer: 1,
        explain:
          '"Let no man beguile you of your reward in a voluntary humility and worshipping of angels, intruding into those things which he hath not seen, vainly puffed up by his fleshly mind," (Colossians 2:18) Worship belongs to Yahweh alone.',
      },
      {
        q: 'What does Hebrews 1:6 say all the angels do?',
        options: ['Rule the nations', 'Worship Him', 'Compete for rank'],
        answer: 1,
        explain:
          '"And again, when he bringeth in the firstbegotten into the world, he saith, And let all the angels of God worship him." (Hebrews 1:6) The Son is above every angel.',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'Test every chart of heaven with one question: does the Word actually say this ("Let no man beguile you of your reward in a voluntary humility and worshipping of angels, intruding into those things which he hath not seen, vainly puffed up by his fleshly mind," (Colossians 2:18))?',
      'Angels are servants who point past themselves ("Bless the LORD, ye his angels, that excel in strength, that do his commandments, hearkening unto the voice of his word." (Psalms 103:20)).',
      'The Word’s picture is a throne everyone surrounds, not a ladder to climb ("And I beheld, and I heard the voice of many angels round about the throne and the beasts and the elders: and the number of them was ten thousand times ten thousand, and thousands of thousands;" (Revelation 5:11)).',
    ],
    howToRun:
      'Ten minutes on Revelation 22:8-9 and Jude 1:9; ten on the chart and its origin; fifteen on what is found (Isaiah 6:1-7; Ezekiel 10:20; Hebrews 1:14); ten on what is thin and missing (Colossians 1:16; Ephesians 1:21; 6:12); ten on the archangel and Michael (1 Thessalonians 4:16; Daniel 10:13; 12:1); fifteen on what the chart leaves out and the throne (Daniel 4:13; Joshua 5:14-15; Hebrews 1:6), ending in worship.',
    discussionPrompts: [
      'Why do people want a ranked map of heaven?',
      'What is the difference between honoring angels and worshipping them?',
      'Where else might a tradition need the same one-question test?',
    ],
  },
};
