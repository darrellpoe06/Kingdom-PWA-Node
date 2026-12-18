// L481 — Ye Shall Know Them by Their Fruits: Auditing the Source Code by the Word (DR-2042).
// From an app lesson row (41b1f235-a51e-4f0a-a933-20f0228f2058): a six-week course document Darrell typed, from a
// notebook archive, titled Auditing the Source Code. No recording; his words are rendered for meaning, never quoted.
//
// A REBUILD: the home builder's first version of this row (#3224, L448) closed without merging because three of its
// points repeated one heading and the same four verses in every band. This lesson teaches each point once.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; of its
// candidates the lesson teaches 2 Corinthians 11:3, Acts 17:11, 1 John 4:1, Luke 6:45 and Ephesians 4:15, beside the
// document's own Matthew 7:15-20, Ephesians 6:12, Revelation 7:9, Proverbs 22:7, 1 Timothy 6:10, Matthew 6:24, John
// 1:47, Micah 3:11, Matthew 25:40, Galatians 5:22-23, Genesis 3:1 and Isaiah 5:20. The self-audit is taught from the
// Word's own mirror verses (Matthew 7:3; 2 Corinthians 13:5; Lamentations 3:40; Psalms 139:23-24).
//
// NEIGHBORS, NOT REPEATED: L396 (The Ear Trieth Words) teaches hearing a speaker fairly; L438 (Reading Scripture
// Without Bias, another row from this same document) teaches reading the text alone. This lesson names them and
// takes the method that ties the course together: the ground rules, the four marks, the four-step audit, and the
// audit of oneself. The six weeks are named; their particular claims stay the document's own (DR-0100).
// Two parables with invented people. No color marking is used.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 481;
export const ADDED = '2026-12-18';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. Documented, stated in the lesson as history: the so-called curse of Ham was used to defend slavery and segregation, though Genesis 9:25 names Canaan and says nothing of skin. Reported, the document’s own and not carried into the reader’s text: its week-by-week historical, archaeological, economic and media claims (dates, counts, percentages, a 2025 rule repeal, a commencement case); the publisher’s letter of regret over a study-Bible note, named in the lesson only as the document’s report. re-review: 2027-03-18.';

export default {
  id: 'll481-ye-shall-know-them-by-their-fruits-auditing-the-source-code',
  title: 'Ye Shall Know Them by Their Fruits: Auditing the Source Code by the Word — Four Marks, Four Steps, and the Mirror',
  bigIdea: `YE SHALL KNOW THEM BY THEIR FRUITS: AUDITING THE SOURCE CODE BY THE WORD. A six-week course document asks how to test what we have been taught about Yahweh, about history and about ourselves. Its answer is an old one: read the source, check the evidence, notice the framing, and weigh the fruit. "Ye shall know them by their fruits. Do men gather grapes of thorns, or figs of thistles?" (Matthew 7:16)`,
  inApp: `This week, do four things. Pick one claim you heard this week and find its primary source before you repeat it ("searched the scriptures daily, whether those things were so" (Acts 17:11)). Mark one thing you believe but cannot yet prove as unproven, in writing ("Prove all things; hold fast that which is good." (1 Thessalonians 5:21)). Weigh one teacher or channel you follow by the four marks: money, guile, harm and fruit ("Wherefore by their fruits ye shall know them." (Matthew 7:20)). Then turn the audit on yourself and ask Yahweh to search you ("Search me, O God, and know my heart: try me, and know my thoughts:" (Psalms 139:23)). Provenance, stated plainly: the row holds a written course document; its own history, economics and media claims are its own, and this lesson teaches the method beneath them.`,
  anchor: {
    ref: 'Matthew 7:15; Matthew 7:16; Matthew 7:17; Matthew 7:18; Matthew 7:20; Ephesians 6:12; Deuteronomy 19:15; Revelation 7:9; James 1:19; Proverbs 18:13; Ephesians 4:15; Proverbs 22:7; 1 Timothy 6:10; Matthew 6:24; Matthew 6:33; John 1:47; Micah 3:11; Proverbs 4:23; Romans 13:10; Matthew 25:40; Galatians 5:22; Galatians 5:23; Isaiah 8:20; Proverbs 18:17; Proverbs 14:15; Genesis 3:1; 2 Corinthians 11:3; Isaiah 5:20; Genesis 9:25; Acts 17:26; Matthew 7:3; 2 Corinthians 13:5; Lamentations 3:40; Psalms 139:23; Psalms 139:24; Luke 6:45; Acts 17:11; 1 Thessalonians 5:21; 1 John 4:1; Romans 10:17; John 1:14; John 1:29; Romans 8:1; Deuteronomy 6:7',
    theme:
      'The lesson opens on the fruit test (Matthew 7:15, 7:16, 7:17, 7:18, 7:20). It sets four ground rules: audit systems and honor people (Ephesians 6:12), establish a matter by witnesses (Deuteronomy 19:15), refuse erasure and supremacy alike (Revelation 7:9), and listen before speaking the truth in love (James 1:19; Proverbs 18:13; Ephesians 4:15). It asks four marks of every leader: money (Proverbs 22:7; 1 Timothy 6:10; Matthew 6:24, 6:33), guile (John 1:47; Micah 3:11; Proverbs 4:23), harm (Romans 13:10; Matthew 25:40) and fruit (Galatians 5:22, 5:23). It teaches a four-step audit: the primary source (Isaiah 8:20), the cross-check (Proverbs 18:17; Proverbs 14:15), the framing (Genesis 3:1; 2 Corinthians 11:3) and the fruit (Isaiah 5:20), shown on one claim (Genesis 9:25; Acts 17:26). It turns the mirror inward (Matthew 7:3; 2 Corinthians 13:5; Lamentations 3:40; Psalms 139:23, 139:24; Luke 6:45), commends the Bereans (Acts 17:11; 1 Thessalonians 5:21; 1 John 4:1; Romans 10:17), and closes on the Word made flesh (John 1:14; John 1:29; Romans 8:1), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn the test Jesus gave for every teacher and every system, one that needs no degree: "Wherefore by their fruits ye shall know them." (Matthew 7:20)`,
    `You learn four plain marks of character to ask of any leader, starting with money: "For the love of money is the root of all evil" (1 Timothy 6:10)`,
    `You learn how the first lie worked, by a question that tilted the frame, so you can notice it today: "Yea, hath God said" (Genesis 3:1)`,
    `You leave with a practice for the week: audit yourself first, because "Examine yourselves, whether ye be in the faith; prove your own selves" (2 Corinthians 13:5)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The Apple Tree With the Wrong Sign',
      body: `This is an openly made-up story. Grandpa Otis bought an old farm with a small orchard, and on one tree hung a painted sign that read Golden Pear. His granddaughter Nia, who was nine, was thrilled, because she loved pears. All spring she watched the tree. It flowered, and the petals fell, and small green fruit began to swell. By late summer Nia stood under it with a basket and frowned. The fruit was round and red. She picked one and bit it. It was an apple, and a good one. She ran to Grandpa Otis and said the sign was wrong. He laughed and asked her how she knew. She said she had looked at the fruit, and she had tasted it, and it was an apple no matter what the sign said. Grandpa Otis said that was the smartest thing anyone had said on that farm all year. Together they took the old sign down and painted a new one: Apple, checked by Nia. That night he opened his Bible and read her the words of Jesus about trees and fruit, and she wrote the verse on the back of the old sign: "Ye shall know them by their fruits. Do men gather grapes of thorns, or figs of thistles?" (Matthew 7:16)`,
      verse: 'Matthew 7:16',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Ledger in the Village Office',
      body: `This is an openly made-up story, told with respect for the village record keepers of rural India, who have kept land and water records by hand for generations. In one village the clerk, an old man named Ramesh, kept the ledger of who owned which field. A smooth-talking agent came from the city with a printed copy that he said was the true record. In his copy, three widows’ fields were listed under a company’s name. The villagers were afraid, because the printed paper looked so official. Ramesh did not argue with the man or insult him. He simply opened the old handwritten ledger, the primary record, and asked two neighbors who had witnessed each sale to stand beside him. Then he asked the agent quietly whose hands his paper had passed through, and who would gain from it. The agent had no answer. The council kept the widows’ fields. That evening Ramesh told his grandson that a record is tested by its source, by its witnesses and by who it feeds. The boy remembered the old saying of the Law that his teacher had taught him, that a matter stands "at the mouth of two witnesses, or at the mouth of three witnesses, shall the matter be established" (Deuteronomy 19:15)`,
      verse: 'Deuteronomy 19:15',
    },
  ],
  lesson: `YE SHALL KNOW THEM BY THEIR FRUITS: AUDITING THE SOURCE CODE BY THE WORD.

WHAT THE WORD SAYS FIRST. Jesus gave His followers a test that needs no degree and no laboratory: "Beware of false prophets, which come to you in sheep’s clothing, but inwardly they are ravening wolves." (Matthew 7:15) "Ye shall know them by their fruits. Do men gather grapes of thorns, or figs of thistles?" (Matthew 7:16) "Even so every good tree bringeth forth good fruit; but a corrupt tree bringeth forth evil fruit." (Matthew 7:17) "A good tree cannot bring forth evil fruit, neither can a corrupt tree bring forth good fruit." (Matthew 7:18) "Wherefore by their fruits ye shall know them." (Matthew 7:20) A tree is known by what grows on it, not by the sign hung on its trunk. Every claim, every teacher and every system can be weighed that way.

WHAT WAS SENT. A six-week course document from a notebook archive, written for an 85-minute class each week, calls itself an audit of the source code. Its idea is that what people believe about Yahweh, about history and about themselves has been written over, like code, and needs to be checked line by line against the original. Its six weeks are Reprogramming First; Auditing Overlays; Stones, Scrolls and Exiles; Mammon versus Kingdom; Media Middleware; and a Capstone on the Word made flesh. Each week carries its own historical, archaeological and economic claims; those are the document’s own, and this lesson does not re-teach them one by one. It teaches the method beneath all six weeks: the ground rules, the four marks of character, the four-step audit, and the audit of oneself. The earlier lessons The Ear Trieth Words (L396) and Reading Scripture Without Bias (L438) teach hearing a speaker fairly and reading the text alone; this lesson takes up the fruit test that ties the course together.

THE GROUND RULES. The first rule is to audit systems and honor people, because the real fight is not with the person across the table: "For we wrestle not against flesh and blood, but against principalities, against powers, against the rulers of the darkness of this world, against spiritual wickedness in high places." (Ephesians 6:12) The second is to mark what is not yet proven as unproven, rather than guessing, and rather than calling something a myth without proof. The Law set the standard for any matter: "at the mouth of two witnesses, or at the mouth of three witnesses, shall the matter be established" (Deuteronomy 19:15) The third is to refuse both erasure and counter-supremacy: no people is to be written out of the story, and no people is to be written over the others. Heaven’s own census settles it: "After this I beheld, and, lo, a great multitude, which no man could number, of all nations, and kindreds, and people, and tongues, stood before the throne, and before the Lamb, clothed with white robes, and palms in their hands;" (Revelation 7:9) The fourth is to listen before replying: "Wherefore, my beloved brethren, let every man be swift to hear, slow to speak, slow to wrath:" (James 1:19) "He that answereth a matter before he heareth it, it is folly and shame unto him." (Proverbs 18:13) and then to speak "speaking the truth in love" (Ephesians 4:15)

FOUR MARKS OF CHARACTER. The course asks the same four questions of every teacher, leader and institution. First, does it take money from people or exploit the vulnerable? "The rich ruleth over the poor, and the borrower is servant to the lender." (Proverbs 22:7) "For the love of money is the root of all evil: which while some coveted after, they have erred from the faith, and pierced themselves through with many sorrows." (1 Timothy 6:10) "No man can serve two masters: for either he will hate the one, and love the other; or else he will hold to the one, and despise the other. Ye cannot serve God and mammon." (Matthew 6:24) The right order is given plainly: "But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you." (Matthew 6:33) Second, does it walk without guile? Jesus said of Nathanael: "Behold an Israelite indeed, in whom is no guile!" (John 1:47) Micah named the opposite: "The heads thereof judge for reward, and the priests thereof teach for hire, and the prophets thereof divine for money" (Micah 3:11) The guard begins inside: "Keep thy heart with all diligence; for out of it are the issues of life." (Proverbs 4:23) Third, does it do harm? "Love worketh no ill to his neighbour: therefore love is the fulfilling of the law." (Romans 13:10) The King counts what is done to the least as done to Him: "And the King shall answer and say unto them, Verily I say unto you, Inasmuch as ye have done it unto one of the least of these my brethren, ye have done it unto me." (Matthew 25:40) Fourth, is it known by fruit that can be checked? "But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith," (Galatians 5:22) "Meekness, temperance: against such there is no law." (Galatians 5:23)

THE FOUR-STEP AUDIT. Step one: isolate the primary source. Before the commentary, the footnote, the film or the sermon clip, read the text itself: "To the law and to the testimony: if they speak not according to this word, it is because there is no light in them." (Isaiah 8:20) Step two: cross-check the evidence, and mark what is unproven as unproven: "He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him." (Proverbs 18:17) "The simple believeth every word: but the prudent man looketh well to his going." (Proverbs 14:15) Step three: detect the subtle framing. The first lie in Scripture was not a shout but a question that tilted the frame: "Now the serpent was more subtil than any beast of the field which the LORD God had made. And he said unto the woman, Yea, hath God said, Ye shall not eat of every tree of the garden?" (Genesis 3:1) Paul feared the same quiet bending in the church: "But I fear, lest by any means, as the serpent beguiled Eve through his subtilty, so your minds should be corrupted from the simplicity that is in Christ." (2 Corinthians 11:3) Step four: apply the King’s fruit test, and refuse to rename what it shows: "Woe unto them that call evil good, and good evil; that put darkness for light, and light for darkness; that put bitter for sweet, and sweet for bitter!" (Isaiah 5:20)

THE METHOD ON ONE CLAIM. The course gives an example of why the first step matters. For generations, some preachers and printed notes taught that Noah’s words after the flood cursed Ham and his descendants with dark skin and servitude. Read the primary source: "And he said, Cursed be Canaan; a servant of servants shall he be unto his brethren." (Genesis 9:25) The text names Canaan, not Ham, and says nothing of skin. Cross-check it with the rest of the Word: "hath made of one blood all nations of men" (Acts 17:26) Notice the framing: a note printed under the verse spoke louder to many readers than the verse did. Then weigh the fruit: that teaching was used to defend slavery and segregation, and that harm is documented history. By its fruit it is known. The document reports that one publisher later sent a letter of regret over its note; that is the document’s report.

AUDIT YOURSELF FIRST. The course closes with a mirror, and the Word puts the mirror first. Jesus warned against inspecting a brother while ignoring oneself: "And why beholdest thou the mote that is in thy brother’s eye, but considerest not the beam that is in thine own eye?" (Matthew 7:3) Paul told the church: "Examine yourselves, whether ye be in the faith; prove your own selves" (2 Corinthians 13:5) The book of Lamentations adds: "Let us search and try our ways, and turn again to the LORD." (Lamentations 3:40) And David asked Yahweh to do the searching: "Search me, O God, and know my heart: try me, and know my thoughts:" (Psalms 139:23) "And see if there be any wicked way in me, and lead me in the way everlasting." (Psalms 139:24) The audit is best done early, while there is still time to change course. The same fruit test that weighs a teacher weighs a heart: "A good man out of the good treasure of his heart bringeth forth that which is good; and an evil man out of the evil treasure of his heart bringeth forth that which is evil: for of the abundance of the heart his mouth speaketh." (Luke 6:45)

NOBLE LIKE THE BEREANS. The Bereans heard the apostle Paul himself and still checked what he said by the Scriptures, and the Word calls them noble for it: "These were more noble than those in Thessalonica, in that they received the word with all readiness of mind, and searched the scriptures daily, whether those things were so." (Acts 17:11) "Prove all things; hold fast that which is good." (1 Thessalonians 5:21) "Beloved, believe not every spirit, but try the spirits whether they are of God: because many false prophets are gone out into the world." (1 John 4:1) Checking is not distrust of Yahweh; it is trust in His Word over every voice that claims to speak for Him: "So then faith cometh by hearing, and hearing by the word of God." (Romans 10:17)

THE HEART OF YAHWEH. The source code is not a document; it is a Person: "And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth." (John 1:14) Jesus is the Lamb of Yahweh and His Eternal Son: "The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world." (John 1:29) The audit is not a courtroom without mercy. For those who are His: "There is therefore now no condemnation to them which are in Christ Jesus, who walk not after the flesh, but after the Spirit." (Romans 8:1) He searches us to free us, not to shame us, and He grows in us the very fruit the audit is looking for.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: how can you tell whether something you heard is true? Listen to the end before you teach, then teach one verse, Matthew 7:20, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) Children, ask your mom, dad or grandparent about a time they believed something that turned out not to be true; listen all the way through, then retell what they learned in your own words. Friends, tell a friend one claim you checked this week and what you found, ask what they are checking, listen to the end, and pray for each other.`,
  levels: {
    child: `YE SHALL KNOW THEM BY THEIR FRUITS: AUDITING THE SOURCE CODE BY THE WORD. This lesson is about how to tell if something is true. Jesus gave us a simple way to check.

LOOK AT THE FRUIT. Jesus talked about trees. An apple tree grows apples. A thorn bush does not grow grapes. You know a tree by what grows on it. Jesus said "Ye shall know them by their fruits" (Matthew 7:16) People are like that too. You can tell who they are by what they do. Kind people do kind things. Honest people tell the truth.

A SIGN CAN BE WRONG. Someone can hang a sign on a tree that says pear. But if apples grow on it, it is an apple tree. Words are like signs. What a person does is like the fruit. Look at the fruit.

GO TO THE BOOK. Long ago some people in a town called Berea heard Paul teach. They did not just say okay. They opened the Bible to check. The Bible says they "searched the scriptures daily" (Acts 17:11) That was a good thing to do. You can check things in the Bible too.

CHECK EVERYTHING. The Bible tells us "Prove all things" (1 Thessalonians 5:21) That means test it. Ask, is this true? Where did it come from? Who said it first?

THE SNEAKY QUESTION. In the garden, the snake asked Eve a sneaky question. He said "Yea, hath God said" (Genesis 3:1) He wanted her to doubt. Some tricks look like questions. When something makes you doubt Yahweh, stop and check His Word.

BE KIND WHILE YOU CHECK. We do not fight people. The Bible says "we wrestle not against flesh and blood" (Ephesians 6:12) We can check a thing and still be kind to the person. We tell the truth gently. We speak "speaking the truth in love" (Ephesians 4:15)

LOOK AT YOURSELF TOO. It is easy to check other people. But we need to check ourselves first. The Bible says "Examine yourselves" (2 Corinthians 13:5) Ask, am I being kind? Am I telling the truth? Am I sharing? If not, you can tell Yahweh you are sorry. He will help you change.

A GOOD HEART. Jesus said good things come from a good heart. Ask Yahweh to give you a good heart, so your fruit is good. You can pray "Search me, O God, and know my heart" (Psalms 139:23)

TREES TAKE TIME. Fruit does not grow in one day. It grows slowly. Good fruit in you grows slowly too. Keep being kind. Keep telling the truth. Keep saying sorry when you are wrong. Yahweh will help it grow. "But the fruit of the Spirit is love, joy, peace" (Galatians 5:22)

A PRAYER FOR TODAY. Yahweh, help me check what I hear by Your Word. Help me be kind while I do it. Make my fruit good. Thank You for Jesus. Amen.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: how can we tell if something is true? Listen to the end, then teach one verse, Matthew 7:16, at bedtime tonight. Kids, ask your mom, dad or grandma about a time they found out something was not true. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week about the apple tree with the wrong sign, and pray together.`,
    youth: `YE SHALL KNOW THEM BY THEIR FRUITS: AUDITING THE SOURCE CODE BY THE WORD. A course written for a church class asks how to check what we have been taught. This lesson walks through its method, step by step.

THE TEST JESUS GAVE. Jesus said "Ye shall know them by their fruits" (Matthew 7:16) A teacher, a video or a group can say anything about itself. What it produces tells you what it really is. Good trees make good fruit. Bad trees make bad fruit.

WHAT THE COURSE IS. The course lasts six weeks. Week one is Reprogramming First. Week two is Auditing Overlays. Week three is Stones, Scrolls and Exiles. Week four is Mammon versus Kingdom. Week five is Media Middleware. Week six is about Jesus, the Word made flesh. It calls itself an audit of the source code, like checking a computer program line by line for errors. Each week has its own history lessons. This lesson teaches the tool used in every week.

FOUR RULES FOR THE AUDIT. Rule one: check the system, but honor the person. "we wrestle not against flesh and blood" (Ephesians 6:12) Rule two: if something is not proven yet, say so, instead of guessing or calling it a lie. Rule three: never erase any people from the story, and never put any people above the rest. Rule four: listen first, then answer kindly, "speaking the truth in love" (Ephesians 4:15)

FOUR QUESTIONS ABOUT ANY LEADER. Does this leader take money from people who can least afford it? Does this leader hide things or twist words? Does this leader hurt people? Can you see good fruit in this leader’s life, like love, joy, peace and patience? Ask them of a pastor. Ask them of a coach. Ask them of an influencer or a company.

FOUR STEPS. First, find the original source. Read the verse itself before the comment about it. Second, check it against other evidence, and mark what is not yet proven. Third, watch for sneaky framing, the way the snake in the garden asked "Yea, hath God said" (Genesis 3:1) Fourth, look at the fruit.

ONE EXAMPLE. For a long time some people taught that Noah cursed Ham and gave his family dark skin. But read the verse. Genesis 9:25 says Canaan, not Ham, and it says nothing about skin. That false teaching was used to defend slavery. Its fruit showed what it was.

THE BEREANS. When Paul preached in Berea, the people checked him against the Scriptures. The Bible praises them because they "searched the scriptures daily" (Acts 17:11) Paul himself wrote "Prove all things" (1 Thessalonians 5:21) Checking is not disrespect. It is how we stay close to what Yahweh really said.

WHY IT MATTERS. Many things you read have been copied and changed many times. Each copy can change a little. So go back to where it started. Then look at what it does to people. Does it make them kinder, or meaner? Does it make them trust Yahweh more, or less? Jesus said "A good tree cannot bring forth evil fruit" (Matthew 7:18)

CHECK YOURSELF FIRST. The hardest audit is the one we run on ourselves. Paul wrote "Examine yourselves" (2 Corinthians 13:5) Before you point out someone else’s bad fruit, look at your own. If you find something wrong, you can turn back to Yahweh while there is still time to change.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what is something you saw online that you are not sure is true? Listen to the end before you answer, then teach one verse, Matthew 7:20, at the table. Kids, ask your mom or dad how they decide whether to trust a news story; listen all the way through, then say it back in your own words. Friends, tell a friend one thing you checked this week and what you found, ask what they are checking, and pray for each other.`,
    teen: `YE SHALL KNOW THEM BY THEIR FRUITS: AUDITING THE SOURCE CODE BY THE WORD. You hear a hundred claims a day, and while some are true, others are half true and a few are built to steer you somewhere you never chose to go. This lesson gives you a way to sort them, and it comes straight from Jesus.

THE FRUIT TEST. Jesus warned about people who look harmless but are not. Then He gave the test: "Ye shall know them by their fruits" (Matthew 7:16) You don’t judge a tree by its label; you judge it by what it grows, and a channel, a church, a brand or a friend group works exactly the same way, so look at what it actually produces in people’s lives.

WHERE THIS COMES FROM. A six-week course document, written for a class, calls this an audit of the source code. Think of beliefs like code that has been edited over centuries, so that the course has to check it line by line against the original. Its weeks cover rewiring how you think, overlays added to the faith, archaeology, money, media, and Jesus Himself. Each week makes its own historical claims, which remain the course’s own, while here we learn the tool underneath them.

HONOR PEOPLE, AUDIT SYSTEMS. The point is never to tear down a person. "we wrestle not against flesh and blood" (Ephesians 6:12) So you can question a system hard and still treat the people in it with respect. And when you can’t prove something yet, you say so. You don’t fake certainty either way.

THE FOUR MARKS. Ask four things of anyone who wants your trust. Money: are they using people to get paid? Guile: are they honest, or always spinning the story? Harm: who gets hurt when they win? Fruit: can you actually see love, peace and self-control in their life, offline as well as on camera? If the answers are bad, all the polish in the world doesn’t matter.

THE FOUR STEPS. One, go to the original source. Two, cross-check it, and label what isn’t proven. Three, watch the framing. The first lie in the Bible was a question that bent the frame: "Yea, hath God said" (Genesis 3:1) A lot of media still works that way. Four, weigh the fruit.

SEE IT WORK. People once taught that Noah cursed Ham with dark skin. Go to the source: Genesis 9:25 names Canaan, not Ham, and never mentions skin. That idea was used to defend slavery. Its fruit exposed it.

BE A BEREAN. The Bereans checked even the apostle Paul. The Bible calls them noble because they "searched the scriptures daily" (Acts 17:11) Paul agreed: "Prove all things" (1 Thessalonians 5:21) Check with respect. Then tell what you found, "speaking the truth in love" (Ephesians 4:15)

WHY THIS MATTERS NOW. Most of what reaches you today has passed through several hands before it lands on your screen, and every hand that touched it had a chance to trim it, color it or bend it toward what someone wanted you to feel. That is why the audit starts with the original and ends with the fruit, because a message that leaves people more anxious, more greedy or more hateful has already told you which tree it came from, whatever its caption claims. Jesus put it this way: "A good tree cannot bring forth evil fruit, neither can a corrupt tree bring forth good fruit." (Matthew 7:18)

RUN IT ON YOURSELF. Here’s the hard part. The same test applies to you. "Examine yourselves" (2 Corinthians 13:5) What fruit is your life growing, and what do you scroll, repeat and share when nobody is checking? Run the audit early, while you can still change course. Yahweh doesn’t search you to shame you. He searches you to set you free.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: which voice online do you trust most, and why? Listen to the end before you weigh in, then teach one verse, Matthew 7:20. Teens, ask your mom or dad about a time they trusted the wrong voice; listen all the way through, then put what they learned in your own words. Friends, tell a friend one claim you checked this week, ask what they are checking, and pray for each other.`,
    senior: `YE SHALL KNOW THEM BY THEIR FRUITS: AUDITING THE SOURCE CODE BY THE WORD. Many of us have spent a lifetime hearing sermons, reading study notes and watching the news. This lesson offers a disciplined way to test all of it, taken from the words of Jesus.

THE TEST OF THE TREE. Jesus warned of teachers who come looking gentle and are not, and He gave a test that has never needed updating: "Ye shall know them by their fruits" (Matthew 7:16) A tree is known by its yield, not by the name painted on it. Over a long life you have likely seen this proved more than once, in pulpits, in businesses and in politics.

THE COURSE BEHIND THE LESSON. A six-week course document, written for a weekly class, frames this as auditing the source code: checking what has been written over the original, line by line. Its weeks are Reprogramming First; Auditing Overlays; Stones, Scrolls and Exiles; Mammon versus Kingdom; Media Middleware; and a Capstone on the Word made flesh. Each carries its own historical and economic claims, which remain the course’s own. Here we take the method that runs through every week.

THE RULES OF FAIR INQUIRY. The course insists that we examine systems while honoring persons, for "we wrestle not against flesh and blood" (Ephesians 6:12) It asks that what is not yet proven be marked as unproven, neither guessed at nor dismissed as myth. It refuses both the erasure of any people and the raising of any people over the rest. And it asks us to hear a matter fully before answering, and then to answer "speaking the truth in love" (Ephesians 4:15)

FOUR MARKS WORTH ASKING. Of any leader or institution, ask whether it profits by exploiting the vulnerable, whether it deals with guile, whether it does harm, and whether its fruit can be verified. These are the questions the prophets asked of Israel’s rulers, and they remain fair questions today.

FOUR STEPS OF THE AUDIT. Return to the primary source before any commentary. Cross-check the evidence, and mark what is unproven. Watch for the subtle frame, which is as old as the garden: "Yea, hath God said" (Genesis 3:1) Then weigh the fruit. A worked example: the long-taught notion that Noah cursed Ham with dark skin collapses at the first step, because Genesis 9:25 names Canaan and says nothing of skin. That notion was used to defend slavery and segregation, which many of us remember, and its fruit exposed it.

THE NOBLE HABIT. The Bereans heard the apostle Paul and checked him anyway, and the Word honors them because they "searched the scriptures daily" (Acts 17:11) The instruction stands for every generation: "Prove all things" (1 Thessalonians 5:21) Testing a teacher by the Word is not disloyalty; it is loyalty to the One the teacher serves.

THE MIRROR. The course closes with a self-audit, and the Word places it first. "Examine yourselves" (2 Corinthians 13:5) The course stresses examining ourselves early, while we are still on earth and able to change course. For a senior saint that is not a cause for fear but for honest prayer, asking Yahweh to search the heart and lead it on: "lead me in the way everlasting" (Psalms 139:24) There is no condemnation for those in Christ Jesus, and the fruit He grows in us is the fruit we have been looking for in others.

TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren one open question this week: how do you decide what to believe? Listen to the end before you share, then teach one verse, Matthew 7:20. Children, ask your mom, dad or grandparent about a teaching they once believed and later corrected by the Word; listen all the way through, then retell it in your own words. Friends, tell a friend one claim you checked by the Word this week, ask what they are weighing, and pray for each other.`,
  },
  quiz: {
    questions: [
      {
        q: 'What test did Jesus give for knowing false prophets?',
        options: ['Their titles and degrees', 'Their fruits', 'How many people follow them'],
        answer: 1,
        explain:
          '"Ye shall know them by their fruits. Do men gather grapes of thorns, or figs of thistles?" (Matthew 7:16) Jesus said a teacher is known by what his life produces, as a tree is known by its fruit.',
      },
      {
        q: 'According to the first ground rule, who is the real struggle against?',
        options: ['Spiritual powers, not flesh and blood', 'The person across the table', 'Anyone who disagrees with us'],
        answer: 0,
        explain:
          '"For we wrestle not against flesh and blood, but against principalities, against powers, against the rulers of the darkness of this world, against spiritual wickedness in high places." (Ephesians 6:12) The Word says our wrestling is not against flesh and blood, so we audit systems and honor people.',
      },
      {
        q: 'By how many witnesses did the Law say a matter is established?',
        options: ['One confident witness', 'Whoever speaks first', 'Two or three witnesses'],
        answer: 2,
        explain:
          '"One witness shall not rise up against a man for any iniquity, or for any sin, in any sin that he sinneth: at the mouth of two witnesses, or at the mouth of three witnesses, shall the matter be established." (Deuteronomy 19:15) A single voice was never enough; a matter stood on two or three witnesses, which is why we mark the unproven.',
      },
      {
        q: 'What did Jesus say of Nathanael?',
        options: ['That he was rich', 'That in him was no guile', 'That he was a priest'],
        answer: 1,
        explain:
          '"Jesus saw Nathanael coming to him, and saith of him, Behold an Israelite indeed, in whom is no guile!" (John 1:47) Jesus praised Nathanael as a man without guile, the second of the four marks of character.',
      },
      {
        q: 'What does Paul call the root of all evil?',
        options: ['The love of money', 'Money itself', 'Hard work'],
        answer: 0,
        explain:
          '"For the love of money is the root of all evil: which while some coveted after, they have erred from the faith, and pierced themselves through with many sorrows." (1 Timothy 6:10) Paul names the love of money, not money itself, which is why the first mark asks who a leader is serving.',
      },
      {
        q: 'How did the serpent open his deception in the garden?',
        options: ['With a loud command', 'With a question that bent the frame', 'With a gift of gold'],
        answer: 1,
        explain:
          '"Now the serpent was more subtil than any beast of the field which the LORD God had made. And he said unto the woman, Yea, hath God said, Ye shall not eat of every tree of the garden?" (Genesis 3:1) The serpent asked a question that made the woman doubt what had been said, the subtle framing step three watches for.',
      },
      {
        q: 'Who does Genesis 9:25 actually name in Noah’s words?',
        options: ['Ham', 'Shem', 'Canaan'],
        answer: 2,
        explain:
          '"And he said, Cursed be Canaan; a servant of servants shall he be unto his brethren." (Genesis 9:25) The verse names Canaan and says nothing of skin, so the old teaching about Ham fails at the primary source.',
      },
      {
        q: 'Why does the Word call the Bereans noble?',
        options: ['They searched the scriptures daily to check what they heard', 'They believed every word at once', 'They refused to listen to Paul'],
        answer: 0,
        explain:
          '"These were more noble than those in Thessalonica, in that they received the word with all readiness of mind, and searched the scriptures daily, whether those things were so." (Acts 17:11) They received the word readily and then checked it in the Scriptures, which is the audit in practice.',
      },
      {
        q: 'What does Paul tell believers to do with themselves?',
        options: ['Compare themselves with others', 'Examine and prove their own selves', 'Wait for others to correct them'],
        answer: 1,
        explain:
          '"Examine yourselves, whether ye be in the faith; prove your own selves. Know ye not your own selves, how that Jesus Christ is in you, except ye be reprobates?" (2 Corinthians 13:5) Paul turns the audit inward; the mirror comes before the magnifying glass.',
      },
      {
        q: 'What does the Word promise to those who are in Christ Jesus?',
        options: ['No condemnation', 'No more testing', 'Wealth in this life'],
        answer: 0,
        explain:
          '"There is therefore now no condemnation to them which are in Christ Jesus, who walk not after the flesh, but after the Spirit." (Romans 8:1) The self-audit is not a courtroom without mercy; those in Christ Jesus are not condemned, and He grows good fruit in them.',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'The fruit test needs no credentials: a tree is known by its yield, not its label ("Wherefore by their fruits ye shall know them." (Matthew 7:20)).',
      'The four marks are money, guile, harm and fruit; ask them of every leader, including the ones we like ("Ye cannot serve God and mammon" (Matthew 6:24)).',
      'The audit ends with the mirror: we ask Yahweh to search us before we search anyone else ("And see if there be any wicked way in me, and lead me in the way everlasting." (Psalms 139:24)).',
    ],
    howToRun:
      'Ten minutes on the fruit test and the wrong-sign parable; ten on the four ground rules; fifteen on the four marks, applied to one leader the group names together without naming a private person; fifteen walking the four steps through Genesis 9:25 in the room’s own Bibles; ten on the Bereans; ten on the self-audit, ending in silent prayer with Psalms 139:23-24.',
    discussionPrompts: [
      'Which of the four marks is easiest to fake, and which is hardest? Why?',
      'Where have you seen a question bend the frame, the way the serpent’s did?',
      'What is one belief you hold that you have never traced to its primary source?',
    ],
  },
};
