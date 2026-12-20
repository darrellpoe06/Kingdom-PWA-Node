// L506 — One Manner of Law: the Word Person in the Fourteenth Amendment, the Freedmen’s Schools, and a Rebuilding Opposed (DR-2074).
// From an app lesson row (823385ea-0b21-49f3-b7f7-e45979d00ffd): machine captions of a livestreamed radio talk segment on
// a documentary about the Fourteenth Amendment, on diversity programs, on an Arkansas bar-exam scandal and other news,
// with a caller on the Freedmen's Bureau. Per the intake's note, the bar-exam case is already taught (L405, L496) and
// Reconstruction (L400); this lesson builds only the Fourteenth Amendment and the Freedmen's Bureau. The host's
// sweeping generalizations about white people as a group are not relayed; the Word answers them.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; of its
// 24 candidates the lesson teaches Hosea 4:6 and Ezra 4:4. The rest come from the Word's own usage: one law for every
// person (Leviticus 24:22; Exodus 12:49; Numbers 15:15-16; Deuteronomy 1:16; Deuteronomy 10:17-19), the freed sent away
// furnished (Deuteronomy 15:13-15; Exodus 3:21), the hunger for learning (Proverbs 4:13; Daniel 1:17; Proverbs 23:23;
// Ecclesiastes 7:12), the rebuilding opposed and resumed (Ezra 4:5; Nehemiah 4:3, 4:6; Nehemiah 2:20; Isaiah 61:4;
// Proverbs 24:3), and no respect of persons (Acts 10:34; Galatians 3:28; James 2:1; Acts 17:26; Isaiah 1:17; John 1:29).
//
// ONE TEACHING, ONE LESSON (DR-0610): L400 (Liberty Proclaimed and Taken Back) teaches Reconstruction through
// Jeremiah 34; L444 mentions the amendment and the Bureau in passing; L405 and L496 teach the bar-exam case. All are
// named, not repeated. NEW HERE: the amendment's word person read beside the Law's one manner of law, and the freed
// people's schools. No color marking is used.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 506;
export const ADDED = '2026-12-19';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. Documented: the Fourteenth Amendment (1868) grants citizenship to persons born or naturalized in the United States and equal protection of the laws to any person; its second section provides that a state’s representation be reduced in proportion when male citizens are denied the vote, a clause never enforced; it also contains a disqualification clause and a public-debt clause. The Bureau of Refugees, Freedmen, and Abandoned Lands, created in 1865 and led by General Oliver O. Howard, served both freed people and white refugees and did its most lasting work in founding schools. Reported, the host’s and the caller’s own: that Black legislators of the era originated public schooling in the South, the claim that education was the only benefit allowed, her reading of the debt clause as a basis for reparations (which she flags as untested), her opinions about current officeholders, her job-loss figure, and every other news item in the segment. The host’s generalizations about a race are not repeated. re-review: 2027-03-19.';

export default {
  id: 'll506-one-manner-of-law-the-word-person-in-the-fourteenth',
  title: 'One Manner of Law: the Word Person in the Fourteenth Amendment, the Freedmen’s Schools, and a Rebuilding Opposed',
  bigIdea: `ONE MANNER OF LAW: THE WORD PERSON IN THE FOURTEENTH AMENDMENT, THE FREEDMEN’S SCHOOLS, AND A REBUILDING OPPOSED. A radio host, reviewing a documentary, points out that the Fourteenth Amendment protects every person, not one race, and a caller tells how freed people reached first for schools. The Law of Moses set the same rule long before: "Ye shall have one manner of law, as well for the stranger, as for one of your own country: for I am the LORD your God." (Leviticus 24:22) And the prophet named what a people loses without learning: "My people are destroyed for lack of knowledge: because thou hast rejected knowledge, I will also reject thee, that thou shalt be no priest to me: seeing thou hast forgotten the law of thy God, I will also forget thy children." (Hosea 4:6)`,
  inApp: `This week, do four things. Read the first section of the Fourteenth Amendment aloud and notice the word person ("One law shall be to him that is homeborn, and unto the stranger that sojourneth among you." (Exodus 12:49)). Help one person learn something, a child, a neighbor or a new reader ("Take fast hold of instruction; let her not go: keep her; for she is thy life." (Proverbs 4:13)). When you hear a whole race blamed or praised as a group, answer with one blood ("And hath made of one blood all nations of men for to dwell on all the face of the earth, and hath determined the times before appointed, and the bounds of their habitation;" (Acts 17:26)). And pray for the courage to keep building when others work to tear down ("So built we the wall; and all the wall was joined together unto the half thereof: for the people had a mind to work." (Nehemiah 4:6)). Provenance, stated plainly: the row holds machine captions of a public radio segment; the amendment’s text and the Bureau’s history are documented, and the host’s and caller’s readings are theirs.`,
  anchor: {
    ref: 'Leviticus 24:22; Hosea 4:6; Exodus 12:49; Numbers 15:15; Numbers 15:16; Deuteronomy 1:16; Deuteronomy 10:17; Deuteronomy 10:18; Deuteronomy 10:19; Exodus 23:9; Deuteronomy 24:17; Deuteronomy 15:13; Deuteronomy 15:14; Deuteronomy 15:15; Exodus 3:21; Proverbs 4:13; Daniel 1:17; Proverbs 23:23; Ecclesiastes 7:12; Ezra 7:10; Ezra 4:4; Ezra 4:5; Nehemiah 4:3; Nehemiah 4:6; Nehemiah 2:20; Isaiah 61:4; Proverbs 24:3; Nehemiah 4:14; Acts 10:34; Galatians 3:28; James 2:1; Acts 17:26; Isaiah 1:17; John 1:29; Deuteronomy 6:7',
    theme:
      'The lesson opens on one manner of law and on knowledge lost (Leviticus 24:22; Hosea 4:6). It reads the amendment’s word person beside the Law’s one law for every person (Exodus 12:49; Numbers 15:15, 15:16; Deuteronomy 1:16; 10:17, 10:18, 10:19), the freed sent away furnished (Deuteronomy 15:13, 15:14, 15:15; Exodus 3:21), the hunger for learning (Proverbs 4:13; Daniel 1:17; Proverbs 23:23; Ecclesiastes 7:12), the rebuilding opposed and resumed (Ezra 4:4, 4:5; Nehemiah 4:3, 4:6; 2:20; Isaiah 61:4; Proverbs 24:3), and no respect of persons, in any direction (Acts 10:34; Galatians 3:28; James 2:1; Acts 17:26; Isaiah 1:17; John 1:29), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn that the Law of Moses gave one law to every person in the land: "Ye shall have one manner of law, as well for the stranger, as for one of your own country: for I am the LORD your God." (Leviticus 24:22)`,
    `You learn what the Law said a freed person was owed: "And when thou sendest him out free from thee, thou shalt not let him go away empty:" (Deuteronomy 15:13)`,
    `You learn why freed people reached first for schools: "My people are destroyed for lack of knowledge: because thou hast rejected knowledge, I will also reject thee, that thou shalt be no priest to me: seeing thou hast forgotten the law of thy God, I will also forget thy children." (Hosea 4:6)`,
    `You leave with a practice for the week: "for the people had a mind to work" (Nehemiah 4:6)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'Great-Great-Grandma’s Slate',
      body: `This is an openly made-up story. When Aaliyah’s family cleaned out her great-aunt’s attic, they found a small, cracked school slate wrapped in a cloth. A note in old handwriting said it had belonged to Aaliyah’s great-great-grandmother, who learned to read at a freedmen’s school in 1867, when she was already a grown woman. The note said she walked six miles each way after a full day in the fields. Aaliyah, who was eleven and did not love homework, held the slate for a long time. That week she asked her teacher whether she could do a report on freedmen’s schools. She learned that thousands of freed people, young and old, had crowded into schoolhouses as soon as they could. On the day she presented her report, she brought the slate and let each classmate hold it. Her teacher asked her to write a verse on the board to finish, and Aaliyah chose one her great-aunt had taught her: "Take fast hold of instruction; let her not go: keep her; for she is thy life." (Proverbs 4:13)`,
      verse: 'Proverbs 4:13',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Schoolhouse at Kumasi Road',
      body: `This is an openly made-up story, told with respect for the village schools of Ghana built by parents who carried the bricks themselves. On a dusty road outside a town in Ghana, the parents of a farming village built a one-room school with their own hands. A wealthy landowner who wanted their children working his fields instead sent men to knock down the walls twice. The first time, the parents wept. The second time, the village elder, an old man named Kwame, gathered them in the church and read them the story of Nehemiah, whose enemies mocked the wall and tried to stop the work. He told them that tearing down was quick and building was slow, and that the builders had to outlast the wreckers. The parents rebuilt the walls a third time, and this time they took turns guarding them at night. The school opened that spring with forty children. Over the door, Kwame painted the words that had kept them going: "So built we the wall; and all the wall was joined together unto the half thereof: for the people had a mind to work." (Nehemiah 4:6)`,
      verse: 'Nehemiah 4:6',
    },
  ],
  lesson: `ONE MANNER OF LAW: THE WORD PERSON IN THE FOURTEENTH AMENDMENT, THE FREEDMEN’S SCHOOLS, AND A REBUILDING OPPOSED.

WHAT THE WORD SAYS FIRST. The Law of Moses gave Israel a rule for every person living in the land: "Ye shall have one manner of law, as well for the stranger, as for one of your own country: for I am the LORD your God." (Leviticus 24:22) And Hosea named what happens to a people kept from learning: "My people are destroyed for lack of knowledge: because thou hast rejected knowledge, I will also reject thee, that thou shalt be no priest to me: seeing thou hast forgotten the law of thy God, I will also forget thy children." (Hosea 4:6) Those two verses meet in the history this lesson teaches: an amendment written for every person, and freed people who ran toward the schoolhouse.

WHAT WAS SENT. A radio host reviews a documentary about the Fourteenth Amendment. She says Reconstruction was a brief period in which freed people built towns, schools and hospitals, and she points out that the amendment was written in terms of persons, not one race, so its protection reaches everyone. She notes its clause reducing a state’s representation when citizens are denied the vote, which was never applied, and offers her own untested reading of another clause as a basis for repair, which she says may be out on a limb. A caller says the Freedmen’s Bureau of 1865 served both freed people and white refugees, and that its greatest gift was education. The host also comments on the Arkansas bar-exam case, already taught in Weighed in the Balances (L405) and He That Is Higher Than the Highest Regardeth (L496), and on Reconstruction, taught in Liberty Proclaimed and Taken Back (L400). She makes sweeping claims about white people as a group; this lesson does not repeat them.

ONE LAW FOR EVERY PERSON. The amendment’s choice of the word person echoes the Law. Israel was told: "One law shall be to him that is homeborn, and unto the stranger that sojourneth among you." (Exodus 12:49) "One ordinance shall be both for you of the congregation, and also for the stranger that sojourneth with you, an ordinance for ever in your generations: as ye are, so shall the stranger be before the LORD." (Numbers 15:15) "One law and one manner shall be for you, and for the stranger that sojourneth with you." (Numbers 15:16) Moses charged the judges: "And I charged your judges at that time, saying, Hear the causes between your brethren, and judge righteously between every man and his brother, and the stranger that is with him." (Deuteronomy 1:16) And he gave the reason: "For the LORD your God is God of gods, and Lord of lords, a great God, a mighty, and a terrible, which regardeth not persons, nor taketh reward:" (Deuteronomy 10:17) "He doth execute the judgment of the fatherless and widow, and loveth the stranger, in giving him food and raiment." (Deuteronomy 10:18) "Love ye therefore the stranger: for ye were strangers in the land of Egypt." (Deuteronomy 10:19) An equal protection that reaches every person is an old idea, written long before any constitution.

THE STRANGER’S HEART. The Law tied fair treatment to memory: "Also thou shalt not oppress a stranger: for ye know the heart of a stranger, seeing ye were strangers in the land of Egypt." (Exodus 23:9) "Thou shalt not pervert the judgment of the stranger, nor of the fatherless; nor take a widow’s raiment to pledge:" (Deuteronomy 24:17)

NOT SENT AWAY EMPTY. The Law said what a freed servant was owed: "And when thou sendest him out free from thee, thou shalt not let him go away empty:" (Deuteronomy 15:13) "Thou shalt furnish him liberally out of thy flock, and out of thy floor, and out of thy winepress: of that wherewith the LORD thy God hath blessed thee thou shalt give unto him." (Deuteronomy 15:14) "And thou shalt remember that thou wast a bondman in the land of Egypt, and the LORD thy God redeemed thee: therefore I command thee this thing to day." (Deuteronomy 15:15) When Israel left Egypt, Yahweh promised: "And I will give this people favour in the sight of the Egyptians: and it shall come to pass, that, when ye go, ye shall not go empty:" (Exodus 3:21) The Freedmen’s Bureau was a partial and short-lived attempt at what the Law required, and its most lasting gift was the schools.

THE HUNGER TO LEARN. Freed people of every age crowded into the new schools, because they knew what Hosea knew. The Word honors that hunger: "Take fast hold of instruction; let her not go: keep her; for she is thy life." (Proverbs 4:13) "As for these four children, God gave them knowledge and skill in all learning and wisdom: and Daniel had understanding in all visions and dreams." (Daniel 1:17) "Buy the truth, and sell it not; also wisdom, and instruction, and understanding." (Proverbs 23:23) "For wisdom is a defence, and money is a defence: but the excellency of knowledge is, that wisdom giveth life to them that have it." (Ecclesiastes 7:12)

THE TEACHERS. The teachers who went south to those schools, Black and white, stood in a long line: "For Ezra had prepared his heart to seek the law of the LORD, and to do it, and to teach in Israel statutes and judgments." (Ezra 7:10)

A REBUILDING OPPOSED. The host quotes the film: Reconstruction did not simply fail; it was torn down. The Word knows that pattern. When the exiles rebuilt the temple: "Then the people of the land weakened the hands of the people of Judah, and troubled them in building," (Ezra 4:4) "And hired counsellors against them, to frustrate their purpose, all the days of Cyrus king of Persia, even until the reign of Darius king of Persia." (Ezra 4:5) When Nehemiah rebuilt the wall, he was mocked: "Now Tobiah the Ammonite was by him, and he said, Even that which they build, if a fox go up, he shall even break down their stone wall." (Nehemiah 4:3) His answer: "Then answered I them, and said unto them, The God of heaven, he will prosper us; therefore we his servants will arise and build: but ye have no portion, nor right, nor memorial, in Jerusalem." (Nehemiah 2:20) And the result: "So built we the wall; and all the wall was joined together unto the half thereof: for the people had a mind to work." (Nehemiah 4:6) The promise to every generation that rebuilds: "And they shall build the old wastes, they shall raise up the former desolations, and they shall repair the waste cities, the desolations of many generations." (Isaiah 61:4) "Through wisdom is an house builded; and by understanding it is established:" (Proverbs 24:3)

COURAGE FOR THE BUILDERS. When the threats grew, Nehemiah stood up: "And I looked, and rose up, and said unto the nobles, and to the rulers, and to the rest of the people, Be not ye afraid of them: remember the Lord, which is great and terrible, and fight for your brethren, your sons, and your daughters, your wives, and your houses." (Nehemiah 4:14)

NO RESPECT OF PERSONS, IN ANY DIRECTION. The amendment’s best word, person, also corrects the host’s worst moments. Sweeping claims about any race fail the same test the amendment sets: "Then Peter opened his mouth, and said, Of a truth I perceive that God is no respecter of persons:" (Acts 10:34) "There is neither Jew nor Greek, there is neither bond nor free, there is neither male nor female: for ye are all one in Christ Jesus." (Galatians 3:28) "My brethren, have not the faith of our Lord Jesus Christ, the Lord of glory, with respect of persons." (James 2:1) "And hath made of one blood all nations of men for to dwell on all the face of the earth, and hath determined the times before appointed, and the bounds of their habitation;" (Acts 17:26) The call that remains is plain: "Learn to do well; seek judgment, relieve the oppressed, judge the fatherless, plead for the widow." (Isaiah 1:17)

THE HEART OF YAHWEH. He loves the stranger, frees the slave and opens the eyes of the learner. Jesus is the Lamb of Yahweh and His Eternal Son: "The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world." (John 1:29) In Him there is one standing for every person.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what does it mean for a law to protect every person? Listen to the end before you teach, then teach one verse, Leviticus 24:22, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) Children, ask your mom, dad or grandparent about the first school anyone in our family attended; listen all the way through, then retell it in your own words. Friends, tell a friend about someone who helped you learn, ask about theirs, listen to the end, and pray for each other.`,
  levels: {
    child: `ONE MANNER OF LAW: THE WORD PERSON IN THE FOURTEENTH AMENDMENT, THE FREEDMEN’S SCHOOLS, AND A REBUILDING OPPOSED. This lesson is about fair laws for everyone, and how much freed people wanted to learn.

A LAW FOR EVERYONE. After slavery ended in America, a new law was added to the Constitution. It is called the Fourteenth Amendment. It says the law must protect every person the same.

THE BIBLE SAID IT FIRST. Long ago, Yahweh gave Israel a rule. "Ye shall have one manner of law, as well for the stranger, as for one of your own country" (Leviticus 24:22) That means one set of rules for everyone, even people from other places.

DON’T SEND THEM AWAY EMPTY. In the Bible, when a servant was set free, they were not supposed to leave with nothing. "thou shalt not let him go away empty" (Deuteronomy 15:13)

THEY WANTED TO LEARN. After they were freed, many people who had been enslaved wanted to learn to read more than almost anything. Grown-ups and children went to school together. The Bible says "Take fast hold of instruction; let her not go" (Proverbs 4:13)

LEARNING MATTERS. The Bible says people can be hurt when they don’t learn. "My people are destroyed for lack of knowledge" (Hosea 4:6)

KEEP BUILDING. When Nehemiah built a wall, some people made fun of him. But he kept going. "for the people had a mind to work" (Nehemiah 4:6) Freed people built schools even when some people tried to stop them.

NO FAVORITES. Yahweh loves every person the same. "God is no respecter of persons" (Acts 10:34) We should never say one race is all good or all bad.

ONE FAMILY. "hath made of one blood all nations of men" (Acts 17:26)

JESUS. Jesus is the Lamb of Yahweh. "Behold the Lamb of God" (John 1:29) He loves every person.

BE BRAVE. When people tried to scare the builders, Nehemiah said "Be not ye afraid of them" (Nehemiah 4:14)

A PRAYER FOR TODAY. Yahweh, thank You for laws that protect everyone. Help me love learning. Help me treat every person fairly. Amen.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: why is it important to treat every person the same? Listen to the end, then teach one verse, Leviticus 24:22, at bedtime tonight. Kids, ask your mom, dad or grandma about the school they went to when they were little. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week one thing you love learning, and pray together.`,
    youth: `ONE MANNER OF LAW: THE WORD PERSON IN THE FOURTEENTH AMENDMENT, THE FREEDMEN’S SCHOOLS, AND A REBUILDING OPPOSED. This lesson looks at an important part of the Constitution and a time in history when freed people fought to learn.

THE AMENDMENT. After the Civil War, the Fourteenth Amendment made people born in America citizens and promised equal protection of the law to every person. A radio host pointed out that it says persons, not one race, so it protects everybody.

THE BIBLE’S ONE LAW. Long before, Yahweh told Israel "Ye shall have one manner of law, as well for the stranger, as for one of your own country" (Leviticus 24:22) Moses told judges to judge fairly between anyone, even a stranger.

WHAT FREED PEOPLE WERE OWED. The Bible said that when a servant was freed, "thou shalt not let him go away empty" (Deuteronomy 15:13) Instead, the owner was to give generously. After the Civil War, the government created the Freedmen’s Bureau to help freed people and poor white refugees. It didn’t last long, but it started many schools.

HUNGRY TO LEARN. Freed people of every age rushed to those schools. "My people are destroyed for lack of knowledge" (Hosea 4:6) They knew learning was freedom. "Take fast hold of instruction; let her not go" (Proverbs 4:13)

BUILDING WHILE OTHERS TEAR DOWN. The film says Reconstruction was torn down by people who opposed it. The Bible tells how enemies tried to stop the Jews from rebuilding Jerusalem. But Nehemiah’s workers kept going: "for the people had a mind to work" (Nehemiah 4:6)

TEACHERS WHO CAME. Many teachers came to help in the new schools. They were Black and white. The Bible tells of Ezra, who wanted to learn Yahweh’s law and then "to teach in Israel statutes and judgments" (Ezra 7:10) Good teachers love to learn and love to teach.

REMEMBER WHAT IT FEELS LIKE. The Bible told Israel to be kind to strangers, because they had been strangers too. "for ye know the heart of a stranger" (Exodus 23:9) Remembering hard times can make us kinder.

DON’T BE AFRAID. When enemies tried to scare the builders, Nehemiah said "Be not ye afraid of them" (Nehemiah 4:14) Brave people keep doing good even when it’s hard.

FAIR TO EVERYONE. The host says some harsh things about white people as a group. The Bible’s rule, like the amendment’s, is for every person: "God is no respecter of persons" (Acts 10:34) and "hath made of one blood all nations of men" (Acts 17:26)

JESUS. Jesus is the Lamb of Yahweh: "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29)

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: why do you think freed people wanted school so badly? Listen to the end before you answer, then teach one verse, Hosea 4:6, at the table. Kids, ask your mom or dad about the oldest person in our family who learned to read; listen all the way through, then say it back in your own words. Friends, tell a friend one thing you’re learning that you’re thankful for, and pray for each other.`,
    teen: `ONE MANNER OF LAW: THE WORD PERSON IN THE FOURTEENTH AMENDMENT, THE FREEDMEN’S SCHOOLS, AND A REBUILDING OPPOSED. One word in the Constitution has done enormous work: person. This lesson looks at it, at the freed people who built schools, and at what the Word says.

THE AMENDMENT. Ratified in 1868, the Fourteenth Amendment made everyone born here a citizen and promised equal protection of the laws to any person. A radio host stresses that it says persons, not one race, so its protection reached everybody, which is why later movements leaned on it. It also says a state that blocks citizens from voting should lose seats in Congress, a clause that was never enforced.

ONE LAW. "Ye shall have one manner of law, as well for the stranger, as for one of your own country" (Leviticus 24:22) The Law said the same rule applied to the homeborn and the stranger. Equal protection isn’t a modern invention.

NOT EMPTY-HANDED. "thou shalt not let him go away empty" (Deuteronomy 15:13) The freed servant was to be furnished generously. The Freedmen’s Bureau, which also aided white refugees, was a short-lived attempt at something like that, and its most lasting legacy was schools.

THE SCHOOLHOUSE. "My people are destroyed for lack of knowledge" (Hosea 4:6) Freed people, old and young, packed into classrooms because they understood that. "Take fast hold of instruction; let her not go" (Proverbs 4:13)

TORN DOWN, BUILT AGAIN. The film’s line is that Reconstruction didn’t just fail, it was destroyed. When the exiles rebuilt the temple, the people of the land hired counselors to frustrate them for years. Nehemiah was mocked, and still "for the people had a mind to work" (Nehemiah 4:6)

THE TEACHERS. Teachers, Black and white, went south to those schools, many at real risk to themselves. They stood in Ezra’s line: "to teach in Israel statutes and judgments" (Ezra 7:10) The Law also told Israel to treat strangers fairly "for ye know the heart of a stranger" (Exodus 23:9) because remembering your own hard history should make you fairer, not harder.

COURAGE. "Be not ye afraid of them" (Nehemiah 4:14) The builders worked with tools in one hand and kept watch with the other, and they finished the wall anyway.

THE TEST CUTS EVERY WAY. The host makes sweeping claims about white people as a group. The word person, and the Word, rule that out: "God is no respecter of persons" (Acts 10:34) "hath made of one blood all nations of men" (Acts 17:26)

JESUS. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29)

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what would change if every law truly treated every person the same? Listen to the end before you weigh in, then teach one verse, Leviticus 24:22. Teens, ask your mom or dad which civil rights they think came from the Fourteenth Amendment; listen all the way through, then put it in your own words. Friends, tell a friend one person who helped you learn, and pray for each other.`,
    senior: `ONE MANNER OF LAW: THE WORD PERSON IN THE FOURTEENTH AMENDMENT, THE FREEDMEN’S SCHOOLS, AND A REBUILDING OPPOSED. Many of us were born into a nation where the promise of the Fourteenth Amendment was still unkept, and we lived to see it invoked again and again. A radio host reviewing a documentary returns us to its words, and we weigh them by the Word.

THE AMENDMENT. Ratified in 1868, it made citizens of all persons born or naturalized here and promised every person the equal protection of the laws. The host stresses that its framers wrote persons rather than any one race, so that its protection reached all. Its second section, which would reduce a state’s representation when citizens are denied the vote, was never enforced.

THE LAW OF MOSES. "Ye shall have one manner of law, as well for the stranger, as for one of your own country" (Leviticus 24:22) Moses charged the judges to hear the stranger as they heard a brother, for Yahweh regards not persons.

THE FREED FURNISHED. "thou shalt not let him go away empty" (Deuteronomy 15:13) The Freedmen’s Bureau, which also served white refugees, was a brief and partial answer to that command, and its most lasting fruit was the schoolhouse.

THE HUNGER FOR LEARNING. "My people are destroyed for lack of knowledge" (Hosea 4:6) Grandparents and grandchildren sat on the same benches in those schools. "Take fast hold of instruction; let her not go" (Proverbs 4:13) Some of us are their great-grandchildren, and we carry their hunger for learning still.

A REBUILDING OPPOSED. The film’s judgment is that Reconstruction was destroyed rather than simply failed. The returning exiles met hired counselors who frustrated their work for years, and Nehemiah was mocked at his wall, yet "for the people had a mind to work" (Nehemiah 4:6)

THE TEACHERS AND THE BRAVE. Teachers of both races went south to those schools at real peril, in the line of Ezra, who prepared his heart "to teach in Israel statutes and judgments" (Ezra 7:10) The Law grounded fairness in memory, "for ye know the heart of a stranger" (Exodus 23:9), and Nehemiah told his builders "Be not ye afraid of them" (Nehemiah 4:14)

NO RESPECT OF PERSONS. The host makes sweeping claims about white people as a group; the amendment’s own word, and the Word, refuse such claims in every direction. "God is no respecter of persons" (Acts 10:34) "hath made of one blood all nations of men" (Acts 17:26)

THE LAMB. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29)

TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren one open question this week: what did our family’s first schooling cost those who came before us? Listen to the end before you share, then teach one verse, Hosea 4:6. Children, ask your mom, dad or grandparent who in our family first learned to read and how; listen all the way through, then retell it in your own words. Friends, tell a friend about a teacher who changed your life, and pray for each other.`,
  },
  quiz: {
    questions: [
      {
        q: 'What does Leviticus 24:22 require?',
        options: [
          'One law for the native and another for the stranger',
          'One manner of law for the stranger and for one of your own country',
          'No law for strangers',
        ],
        answer: 1,
        explain:
          '"Ye shall have one manner of law, as well for the stranger, as for one of your own country: for I am the LORD your God." (Leviticus 24:22) One law for every person.',
      },
      {
        q: 'Why are people destroyed, according to Hosea 4:6?',
        options: ['For lack of knowledge', 'For lack of money', 'For lack of land'],
        answer: 0,
        explain:
          '"My people are destroyed for lack of knowledge: because thou hast rejected knowledge, I will also reject thee, that thou shalt be no priest to me: seeing thou hast forgotten the law of thy God, I will also forget thy children." (Hosea 4:6) Learning is life.',
      },
      {
        q: 'What does Exodus 12:49 say about the homeborn and the stranger?',
        options: ['One law shall be to both', 'Different laws', 'No law'],
        answer: 0,
        explain:
          '"One law shall be to him that is homeborn, and unto the stranger that sojourneth among you." (Exodus 12:49) The Law treated every person alike.',
      },
      {
        q: 'Whom does Yahweh love, according to Deuteronomy 10:18?',
        options: ['Only the rich', 'The stranger', 'No one'],
        answer: 1,
        explain:
          '"He doth execute the judgment of the fatherless and widow, and loveth the stranger, in giving him food and raiment." (Deuteronomy 10:18) He loves the stranger.',
      },
      {
        q: 'How was a freed servant to leave, according to Deuteronomy 15:13?',
        options: ['Empty', 'Not empty; furnished liberally', 'In debt'],
        answer: 1,
        explain: '"And when thou sendest him out free from thee, thou shalt not let him go away empty:" (Deuteronomy 15:13) The freed were owed provision.',
      },
      {
        q: 'What does Proverbs 4:13 tell us to do with instruction?',
        options: ['Let it go', 'Take fast hold of it', 'Ignore it'],
        answer: 1,
        explain: '"Take fast hold of instruction; let her not go: keep her; for she is thy life." (Proverbs 4:13) The freed people’s hunger for school.',
      },
      {
        q: 'What did the people of the land do to the builders in Ezra 4:4?',
        options: ['Helped them', 'Weakened their hands and troubled them', 'Paid them'],
        answer: 1,
        explain:
          '"Then the people of the land weakened the hands of the people of Judah, and troubled them in building," (Ezra 4:4) Rebuilding is often opposed.',
      },
      {
        q: 'Why did the wall get built, according to Nehemiah 4:6?',
        options: ['The people had a mind to work', 'The enemies left', 'The king paid'],
        answer: 0,
        explain:
          '"So built we the wall; and all the wall was joined together unto the half thereof: for the people had a mind to work." (Nehemiah 4:6) Builders outlast wreckers.',
      },
      {
        q: 'What did Peter perceive in Acts 10:34?',
        options: ['That He is no respecter of persons', 'That one people is better', 'Nothing'],
        answer: 0,
        explain:
          '"Then Peter opened his mouth, and said, Of a truth I perceive that God is no respecter of persons:" (Acts 10:34) No race is all good or all bad.',
      },
      {
        q: 'What does Isaiah 1:17 call us to do?',
        options: ['Learn to do well, seek judgment, relieve the oppressed', 'Rest only', 'Seek wealth'],
        answer: 0,
        explain: '"Learn to do well; seek judgment, relieve the oppressed, judge the fatherless, plead for the widow." (Isaiah 1:17) The call that remains.',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'The amendment’s word person echoes the Law’s one law for every person ("One law and one manner shall be for you, and for the stranger that sojourneth with you." (Numbers 15:16)).',
      'The freed were owed provision, and the schools were the Bureau’s lasting gift ("Thou shalt furnish him liberally out of thy flock, and out of thy floor, and out of thy winepress: of that wherewith the LORD thy God hath blessed thee thou shalt give unto him." (Deuteronomy 15:14)).',
      'No respect of persons cuts in every direction ("My brethren, have not the faith of our Lord Jesus Christ, the Lord of glory, with respect of persons." (James 2:1)).',
    ],
    howToRun:
      'Ten minutes on Leviticus 24:22 and Hosea 4:6; ten on the segment, the amendment and the Bureau documented and the host’s readings named as hers; fifteen on one law (Exodus 12:49; Numbers 15:15-16; Deuteronomy 1:16; 10:17-19); ten on the freed furnished (Deuteronomy 15:13-15; Exodus 3:21); ten on learning (Proverbs 4:13; Daniel 1:17; Proverbs 23:23; Ecclesiastes 7:12); ten on the rebuilding opposed (Ezra 4:4-5; Nehemiah 4:3, 4:6; 2:20; Isaiah 61:4); five on no respect of persons (Acts 10:34; Galatians 3:28; Acts 17:26) and prayer.',
    discussionPrompts: [
      'Why does it matter that the amendment says person and not a race?',
      'What did education cost the people in your family who first received it?',
      'How do you keep building when others work to tear down?',
    ],
  },
};
