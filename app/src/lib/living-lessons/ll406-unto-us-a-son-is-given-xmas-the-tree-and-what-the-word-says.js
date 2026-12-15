// L406 — Unto Us a Son Is Given: Xmas, the Tree, and What the Word Says of Christmas (DR-1915).
// From an app lesson row (8c4ae69d-6edd-4cd8-9e08-97f645a47ec2), sent through the Research page lesson door:
// machine captions (youtube-asr) of a public podcast episode, Data Over Dogma, hosted by Dan McClellan and Dan
// Beecher (YouTube mFb3H0rAd0o), a quick round of claims people make about Christmas. The captions were read,
// not heard; they are a machine's hearing, so no host is quoted; their points are rendered for meaning.
//
// DR-0098 AND DR-0100 GOVERN. The Word is taught as the authority and explains itself: Isaiah 9:6-7 is read
// with Isaiah 10:21 (the same title used of Yahweh), with Matthew 4:15-16 (the same chapter's light, fulfilled
// in Galilee) and with Luke 1:32-33 (Gabriel echoing the throne without end). The genealogies are read in their
// own terms (Matthew 1:1, 1:17; Luke 3:23, 3:38). The true history the episode gets right is stated plainly
// (Xmas and the sacred-name abbreviations, IHS, no early source for the candy-cane J or the swaddled-lamb
// story, the tree's late Upper Rhine Christian origin, Jeremiah 10:3-5 about an idol). Only the over-reach is
// corrected by the Word: that the nativity is a crafted story (Luke 1:3-4; 2 Peter 1:16) and that Isaiah 9:6
// cannot point to the Son. Never staged as a debate.
//
// ONE TEACHING, ONE LESSON (DR-0610): searched app/src/lib and docs/decisions; no lesson teaches the Xmas
// abbreviation, the tree's origin or Jeremiah 10 as a tree. Neighbors named, not re-taught: L377 (the earliest
// record taught plainly, DR-1817). Two parables with invented people. No color marking is used.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 406;
export const ADDED = '2026-12-15';

// UNCHECKED: what was not read back from its source this session.
// HISTORY IN A LESSON (DR-1894): the earliest record plainly, contested points named once, close on Yahweh.
export const UNCHECKED =
  'Tiers. Documented, by long-standing and widely published scholarship, not re-read at a primary source this session: the sacred-name abbreviations (nomina sacra) in the earliest New Testament manuscripts, chi as the first letter of Christos behind the X of Xmas, and IHS as the first letters of the name Jesus in Greek; the Protoevangelium of James as a second-century writing outside the Word that is the source of the cave, the donkey and the older Joseph; no proposal of 25 December before the third century. Documented through search results on 2026-12-15 (the Sélestat tourist office, evangelisch.de): the town account book of Sélestat in the Upper Rhine, December 1521, paying foresters to guard the Christmas trees, kept in its Humanist Library as the oldest known written mention. Reported as the hosts said it, not checked: the date Xmas first appears (about the 1100s), the JHC reading on old vestments, and when the swaddled-lamb story first appeared (the 1990s or 2000s). The podcast is the occasion; the Word is the authority. re-review: 2027-03-15.';

export default {
  id: 'll406-unto-us-a-son-is-given-xmas-the-tree-and-what-the-word-says',
  title: 'Unto Us a Son Is Given: Xmas, the Tree, and What the Word Says of Christmas',
  bigIdea: `UNTO US A SON IS GIVEN: XMAS, THE TREE, AND WHAT THE WORD SAYS OF CHRISTMAS. Every December the claims fly: Xmas takes Christ out of Christmas, the candy cane is a J, the tree is pagan, the nativity is a story. Some are true history, some are made up, and one tries to take the Son out of the prophecy. The Word sorts them, starting with the promise itself: "For unto us a child is born, unto us a son is given" (Isaiah 9:6)`,
  inApp: `This week, do four things. Read Isaiah 9:6-7 aloud and then Luke 1:32-33, and hear Gabriel repeat the throne without end ("of his kingdom there shall be no end" (Luke 1:33)). When someone passes on a Christmas story, ask where it was first written down before you repeat it ("Add thou not unto his words" (Proverbs 30:6)). Write Xmas without guilt if you like, knowing the X is the first letter of Christ’s title in Greek. Keep the day, or do not, unto the Lord ("He that regardeth the day, regardeth it unto the Lord" (Romans 14:6)). Provenance, stated plainly: the row holds machine captions of a public podcast that studies the Bible as an academic subject; we checked its history against long-published scholarship and searched the oldest record of the tree; where the hosts go past the Word, the Word answers them.`,
  anchor: {
    ref: 'Isaiah 9:6; Isaiah 9:7; Isaiah 10:21; Matthew 4:16; Luke 1:32; Luke 1:33; Matthew 1:22; Matthew 1:23; Isaiah 7:14; Matthew 1:1; Matthew 1:17; Luke 3:23; Luke 3:38; Luke 1:3; Luke 1:4; 2 Peter 1:16; Proverbs 30:6; 1 Timothy 1:4; Jeremiah 10:3; Jeremiah 10:4; Jeremiah 10:5; Luke 2:7; Luke 2:8; Luke 2:11; Deuteronomy 29:29; Galatians 4:4; Romans 14:6; Philippians 2:10; John 1:14; Deuteronomy 6:7',
    theme:
      'The lesson is a study of Scripture by Scripture. It opens on the prophet’s promise of the Son (Isaiah 9:6, 9:7) and lets the Word explain it: the same title used of Yahweh (Isaiah 10:21), the same chapter’s light fulfilled in Galilee (Matthew 4:16), the throne without end repeated by Gabriel (Luke 1:32, 1:33), and the sign named by Matthew (Matthew 1:22, 1:23; Isaiah 7:14). It reads the genealogies in their own terms (Matthew 1:1, 1:17; Luke 3:23, 3:38), stands on eyewitness record (Luke 1:3, 1:4; 2 Peter 1:16), and sorts the December claims by the rule of adding nothing (Proverbs 30:6; 1 Timothy 1:4): Xmas and the sacred names, the candy cane, the swaddled lambs (Luke 2:7, 2:8, 2:11), the tree and the idol of Jeremiah (Jeremiah 10:3, 10:4, 10:5), the unknown day (Deuteronomy 29:29; Galatians 4:4), and liberty in keeping it (Romans 14:6). It closes on the Word made flesh (John 1:14; Philippians 2:10), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn to read Isaiah’s promise the way the Word reads it, a Son on David’s throne with no end: "Of the increase of his government and peace there shall be no end, upon the throne of David, and upon his kingdom, to order it, and to establish it with judgment and with justice from henceforth even for ever. The zeal of the LORD of hosts will perform this." (Isaiah 9:7)`,
    `You learn the plain history behind Xmas, the tree and the candy cane, and which stories have no early record: "Add thou not unto his words, lest he reprove thee, and thou be found a liar." (Proverbs 30:6)`,
    `You learn what Jeremiah 10 is really describing, a carved idol that cannot speak or walk: "They are upright as the palm tree, but speak not: they must needs be borne, because they cannot go. Be not afraid of them; for they cannot do evil, neither also is it in them to do good." (Jeremiah 10:5)`,
    `You leave with a practice for the week: keep the day unto the Lord, and tell the true story, because "For we have not followed cunningly devised fables, when we made known unto you the power and coming of our Lord Jesus Christ, but were eyewitnesses of his majesty." (2 Peter 1:16)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The Sticky Note on the Ornament Box',
      body: `This is an openly made-up story. Every year Grandpa Lewis told the grandchildren the same thing as they hung the candy canes: the hook is a J for Jesus, and the red stripes are His blood, and a candy maker in Indiana made it that way on purpose. This year his granddaughter Tasha, who was eleven and loved the library, raised her hand. Grandpa, she said, I looked it up. Nobody wrote that story down until long after candy canes were already around. It might be a shepherd’s crook. Grandpa frowned for a second, and the whole room got quiet. Then he laughed. Well, he said, I like shepherds too. The angels came to them first. He took out a sticky note and wrote on it, and stuck it to the ornament box for next year: Tell the true part. And the true part was better anyway: shepherds in a field at night, and an angel, and a Baby in a manger, and that part is written in the Word. Tasha read it to everyone before they finished the tree: "And there were in the same country shepherds abiding in the field, keeping watch over their flock by night." (Luke 2:8)`,
      verse: 'Luke 2:8',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Carver of Kumasi',
      body: `This is an openly made-up story, told with respect for the carvers of the Asante country, whose wood carving is an art passed from father to son. In one village lived a carver named Kofi, the finest in the district. A trader came and asked him to carve a figure to be set up in a shrine, plated with gold leaf, and fastened to a stool so it could not fall over, and the village would bring it gifts and ask it for rain. Kofi was a believer in Jesus. He held the block of wood a long time. Then he told the trader no, and read him a passage from the prophet Jeremiah, slowly, in the evening light. It described exactly what the trader had asked for: a tree cut down, shaped by a craftsman, decked with silver and gold, fastened with nails so that it would not move, a thing that cannot speak and must be carried. The trader went away angry. That Christmas Kofi carved something else: a small manger scene for the church, plain wood, no gold, and he gave it as a gift. When the children asked why he would not carve the other figure, he said the wood was not the problem. The problem was asking the wood to do what only Yahweh can do. Then he read the verse again: "They are upright as the palm tree, but speak not: they must needs be borne, because they cannot go. Be not afraid of them; for they cannot do evil, neither also is it in them to do good." (Jeremiah 10:5)`,
      verse: 'Jeremiah 10:5',
    },
  ],
  lesson: `UNTO US A SON IS GIVEN: XMAS, THE TREE, AND WHAT THE WORD SAYS OF CHRISTMAS.

WHAT THE WORD SAYS FIRST. Seven hundred years before Bethlehem, Isaiah heard the promise: "For unto us a child is born, unto us a son is given: and the government shall be upon his shoulder: and his name shall be called Wonderful, Counsellor, The mighty God, The everlasting Father, The Prince of Peace." (Isaiah 9:6) And he heard how long this Son would reign: "Of the increase of his government and peace there shall be no end, upon the throne of David, and upon his kingdom, to order it, and to establish it with judgment and with justice from henceforth even for ever. The zeal of the LORD of hosts will perform this." (Isaiah 9:7) Hold that before any December argument, because every claim this lesson sorts is measured against it.

WHAT WAS SENT. A podcast that studies the Bible as an academic subject ran a quick round of claims people make about Christmas. Much of the history it gives is true and worth knowing. In two places it goes past the evidence and says what the Word does not: that Isaiah’s promise cannot be about Jesus, and that the birth stories were crafted rather than recorded. We will state the true history plainly, and let the Word answer the rest.

THE WORD EXPLAINS ISAIAH. The hosts say most scholars read Isaiah’s child as a king born in Isaiah’s own day, and read the long names as sentences about Yahweh rather than titles of the child. The Word reads its own promise another way. First, the throne: no king of Judah born in Isaiah’s lifetime reigned with no end. Gabriel, sent from Yahweh, took Isaiah’s words and laid them on Mary’s Son: "He shall be great, and shall be called the Son of the Highest: and the Lord God shall give unto him the throne of his father David:" (Luke 1:32) "And he shall reign over the house of Jacob for ever; and of his kingdom there shall be no end." (Luke 1:33) Second, the title: one chapter later Isaiah uses the very same words of Yahweh Himself: "The remnant shall return, even the remnant of Jacob, unto the mighty God." (Isaiah 10:21) Third, the chapter: the light of Isaiah 9:2 is fulfilled, Matthew says, when Jesus begins to preach in Galilee: "The people which sat in darkness saw great light; and to them which sat in the region and shadow of death light is sprung up." (Matthew 4:16) And the sign of Isaiah 7, Matthew says, is fulfilled in His birth: "Now all this was done, that it might be fulfilled which was spoken of the Lord by the prophet, saying," (Matthew 1:22) "Behold, a virgin shall be with child, and shall bring forth a son, and they shall call his name Emmanuel, which being interpreted is, God with us." (Matthew 1:23) "Therefore the Lord himself shall give you a sign; Behold, a virgin shall conceive, and bear a son, and shall call his name Immanuel." (Isaiah 7:14) When the Word tells us who the promise is about, that settles it.

THE GENEALOGIES IN THEIR OWN TERMS. Matthew and Luke give two lists, and they differ: Matthew runs forward from Abraham and names Jacob as Joseph’s father; Luke runs back to Adam and names Heli. The hosts call them stories built to show Jesus is the son of David. The Word tells us what each list is for. Matthew opens with his purpose: "The book of the generation of Jesus Christ, the son of David, the son of Abraham." (Matthew 1:1) He arranges the names in three sets on purpose and says so: "So all the generations from Abraham to David are fourteen generations; and from David until the carrying away into Babylon are fourteen generations; and from the carrying away into Babylon unto Christ are fourteen generations." (Matthew 1:17) Luke marks Joseph’s place with care: "being (as was supposed) the son of Joseph" (Luke 3:23) and carries the line all the way to the first man, because this Son came for every nation: "Which was the son of Enos, which was the son of Seth, which was the son of Adam, which was the son of God." (Luke 3:38) Two witnesses drawn for two purposes are not a contradiction exposed; they are a record kept twice. Paul warns against arguing "endless genealogies, which minister questions" (1 Timothy 1:4) We read them for what they show: the promised Son of David and of Adam.

RECORDED, NOT CRAFTED. Luke tells us how he wrote: "It seemed good to me also, having had perfect understanding of all things from the very first, to write unto thee in order, most excellent Theophilus," (Luke 1:3) "That thou mightest know the certainty of those things, wherein thou hast been instructed." (Luke 1:4) Peter says the same of all the apostles: "For we have not followed cunningly devised fables, when we made known unto you the power and coming of our Lord Jesus Christ, but were eyewitnesses of his majesty." (2 Peter 1:16) That is where the record stands.

THE TRUE HISTORY, PLAINLY. Now the claims, sorted. Xmas does not take Christ out of Christmas. The X is chi, the first letter of Christos, the Greek word for Christ. The earliest copies of the New Testament shortened the holiest names on purpose, with a line over the letters, as a mark of honor; that is why old church art shows IHS, the first three letters of the name Jesus in Greek. The candy cane as a J for Jesus has no early record; a shepherd’s crook fits the shepherds of the true story better ("shepherds abiding in the field" (Luke 2:8)). The story that the temple lambs were born at Bethlehem, swaddled and laid in a stone manger has no ancient source at all. The Word gives us the true picture, and it is enough: "And she brought forth her firstborn son, and wrapped him in swaddling clothes, and laid him in a manger; because there was no room for them in the inn." (Luke 2:7) "For unto you is born this day in the city of David a Saviour, which is Christ the Lord." (Luke 2:11) The cave, the donkey and an elderly Joseph come from a second-century writing outside the Word, not from Scripture. The Word does not tell us Mary’s age, or the day He was born; no one proposed the twenty-fifth of December before the third century.

THE TREE AND THE IDOL. Jeremiah 10 is often read as a ban on Christmas trees. Read the next verses: "For the customs of the people are vain: for one cutteth a tree out of the forest, the work of the hands of the workman, with the axe." (Jeremiah 10:3) "They deck it with silver and with gold; they fasten it with nails and with hammers, that it move not." (Jeremiah 10:4) "They are upright as the palm tree, but speak not: they must needs be borne, because they cannot go. Be not afraid of them; for they cannot do evil, neither also is it in them to do good." (Jeremiah 10:5) This is an idol, carved, plated and fastened down, a god that cannot speak or walk. The Christmas tree began more than two thousand years later. The oldest written mention found so far is a town account book from Sélestat in the Upper Rhine, in December 1521, paying foresters to guard the trees, and it grew among Christian families from the tree of Paradise in the old church plays of Adam and Eve. A tree in the window is not an idol unless the heart bows to it.

WHAT THE WORD LEAVES SECRET. "The secret things belong unto the LORD our God: but those things which are revealed belong unto us and to our children for ever, that we may do all the words of this law." (Deuteronomy 29:29) We do not know the day. We know the fact: "But when the fulness of the time was come, God sent forth his Son, made of a woman, made under the law," (Galatians 4:4) So we add nothing: "Add thou not unto his words, lest he reprove thee, and thou be found a liar." (Proverbs 30:6) And we keep the day, or do not, as worship: "He that regardeth the day, regardeth it unto the Lord; and he that regardeth not the day, to the Lord he doth not regard it. He that eateth, eateth to the Lord, for he giveth God thanks; and he that eateth not, to the Lord he eateth not, and giveth God thanks." (Romans 14:6)

THE HEART OF YAHWEH. Men will argue about trees and dates every December. The Word is plain about what happened: "And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth." (John 1:14) Jesus is the Lamb of Yahweh and His Eternal Son, the Son given to us, and one day "That at the name of Jesus every knee should bow, of things in heaven, and things in earth, and things under the earth;" (Philippians 2:10)

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what Christmas story have you heard that you are not sure is true? Listen to the end before you teach, then teach one verse, Isaiah 9:6, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) Children, ask your mom, dad or grandparent which Christmas they remember best and why; listen all the way through, then retell it in your own words. Friends, tell a friend this week one true thing you learned about Christmas from the Word, ask what they see in Isaiah 9, listen to the end, and pray for each other to tell the true story.`,
  levels: {
    child: `UNTO US A SON IS GIVEN: XMAS, THE TREE, AND WHAT THE WORD SAYS OF CHRISTMAS. This lesson is about Christmas stories. Some are true. Some are made up. The Bible helps us tell which is which.

A PROMISE. Long before Jesus was born, Yahweh made a promise. The prophet Isaiah wrote it down. "For unto us a child is born, unto us a son is given" (Isaiah 9:6) That Son is Jesus!

HOW DO WE KNOW? Isaiah said this Son would be King forever. An angel named Gabriel came to Mary. He said the same thing about her baby. "of his kingdom there shall be no end" (Luke 1:33) So the Bible tells us. The promise was about Jesus.

WHAT IS XMAS? Some people write Xmas. Is that bad? No! The X is a Greek letter. It is the first letter of the word Christ in Greek. Long ago, people who copied the Bible wrote short names for Jesus. They did it to show honor.

THE CANDY CANE. Some people say the candy cane is a J for Jesus. Nobody wrote that down long ago. It may be a shepherd’s staff. The Bible tells us about real shepherds! "shepherds abiding in the field" (Luke 2:8)

THE TREE. Some people say a Christmas tree is wrong. They read a verse in Jeremiah. But that verse is about a fake god. People cut a tree. They made it into a statue. They put gold on it. It could not talk or walk. "They are upright as the palm tree, but speak not" (Jeremiah 10:5) That is not a Christmas tree. Christmas trees came much later. Christian families started them.

WHAT REALLY HAPPENED. The Bible tells us the true story. Mary had a baby boy. "wrapped him in swaddling clothes, and laid him in a manger" (Luke 2:7) Angels told shepherds. A Savior was born!

DON’T ADD TO IT. Some stories add things the Bible does not say. The Bible says "Add thou not unto his words" (Proverbs 30:6) We tell what the Bible says.

WE DON’T KNOW THE DAY. The Bible does not tell us the day Jesus was born. That is okay. We know He came. We can thank Yahweh on Christmas. "He that regardeth the day, regardeth it unto the Lord" (Romans 14:6)

JESUS CAME TO LIVE WITH US. The Bible says the Son of Yahweh became a real baby. "And the Word was made flesh, and dwelt among us" (John 1:14) He grew up. He helped people. He died for us and rose again. That is the best part of Christmas. It is better than a tree or a candy cane.

CHECK THE STORY. When you hear a Christmas story, ask a grown-up, where is that written? If it is in the Bible, we can trust it. "That thou mightest know the certainty" (Luke 1:4) If it is not, we can still enjoy it. We just do not call it the Bible.

A PRAYER FOR TODAY. Yahweh, thank You for sending Jesus. Help me tell the true story. Amen.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: what Christmas story do you love most? Listen to the end, then teach one verse, Isaiah 9:6, at bedtime tonight. Kids, ask your mom or dad about their best Christmas when they were small. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week the true Christmas story, and pray together to thank Yahweh for Jesus.`,
    youth: `UNTO US A SON IS GIVEN: XMAS, THE TREE, AND WHAT THE WORD SAYS OF CHRISTMAS. This lesson sorts the Christmas claims you hear every year into true history, made-up stories, and one claim the Word corrects.

THE PROMISE. Isaiah wrote, long before Bethlehem: "For unto us a child is born, unto us a son is given" (Isaiah 9:6) He said this Son’s rule would never end: "Of the increase of his government and peace there shall be no end" (Isaiah 9:7)

A PODCAST’S CLAIMS. A podcast that studies the Bible as a school subject says Isaiah meant a king born in his own time. But the Word answers. No king of that time ruled forever. The angel Gabriel used Isaiah’s words for Mary’s baby: "of his kingdom there shall be no end" (Luke 1:33) And Matthew says the light Isaiah promised came when Jesus preached in Galilee: "The people which sat in darkness saw great light" (Matthew 4:16) The Bible tells us who the promise is about.

TWO FAMILY TREES. Matthew and Luke both list Jesus’ family line, and the lists are different. Matthew starts with Abraham to show Jesus is "the son of David, the son of Abraham" (Matthew 1:1) Luke goes all the way back to Adam, to show Jesus came for everyone. Two lists with two purposes are not a mistake.

XMAS. The X in Xmas is the Greek letter chi, the first letter of Christ. Early Bible copies shortened holy names to honor them. IHS on old church banners is the first three letters of Jesus’ name in Greek.

STORIES WITH NO SOURCE. The candy cane J and the story of swaddled temple lambs at Bethlehem were never written down in ancient times. The cave and the donkey come from a book written over a hundred years after Jesus, not from the Bible.

THE TREE. Jeremiah 10 talks about a tree cut down, covered with gold, and nailed so it will not move. Keep reading: "They are upright as the palm tree, but speak not" (Jeremiah 10:5) It is a carved idol. Christmas trees started among Christian families in the 1500s in the region along the upper Rhine River, in Europe.

WHAT WE DON’T KNOW. You may have heard that Mary was fourteen, or that Jesus was born on December 25. The Bible does not give Jesus’ birthday or Mary’s age. We do not make them up: "Add thou not unto his words" (Proverbs 30:6)

KEEP THE DAY OR NOT. Some Christians keep Christmas with joy. Some do not keep it at all. The Bible lets both worship: "He that regardeth the day, regardeth it unto the Lord" (Romans 14:6) What matters is that you do it for Him, and that you do not look down on someone who does it differently.

HOW TO CHECK A CHRISTMAS CLAIM. When you see a post about Christmas, ask two questions. Where was this first written down? And does the Bible say it? If the story first showed up a few years ago, it is not an old tradition. If the Bible does not say it, do not tell it as if it does. And do not swap one myth for another: a post that says all of Christmas is pagan usually has no better source than the candy cane J. The true story is in Luke 2, and it is better than any of the made-up ones: "For unto you is born this day in the city of David a Saviour, which is Christ the Lord" (Luke 2:11)

THE POINT. "And the Word was made flesh, and dwelt among us" (John 1:14) Jesus is the Lamb of Yahweh and His Eternal Son.

TALK ABOUT IT TOGETHER. Parents, ask your child one open question today: which Christmas story did you believe that you now want to check? Listen all the way to the end, then teach one verse, Isaiah 9:6. Children, ask your mom, dad or grandparent what Christmas meant to them as a kid, then retell it in your own words. Friends, tell a friend one true thing about Christmas from the Word this week, listen to theirs, and pray together.`,
    teen: `UNTO US A SON IS GIVEN: XMAS, THE TREE, AND WHAT THE WORD SAYS OF CHRISTMAS. Every December your feed fills with Christmas claims. This lesson sorts them by the record and by the Word.

THE PROMISE, READ BY THE WORD. Isaiah wrote: "For unto us a child is born, unto us a son is given" (Isaiah 9:6) An academic podcast says scholars mostly read this as a king of Isaiah’s day, and read the long names as sentences about Yahweh. The Word reads it differently, three ways. The throne has no end, which no king of Judah had, and Gabriel applies it to Jesus: "of his kingdom there shall be no end" (Luke 1:33) The same title Isaiah gives the child is used of Yahweh one chapter later: "unto the mighty God" (Isaiah 10:21) And Matthew says the light of that same chapter dawned in Galilee when Jesus began to preach: "The people which sat in darkness saw great light" (Matthew 4:16) When Scripture interprets Scripture, it settles the question.

THE GENEALOGIES. Matthew and Luke disagree on Joseph’s father, Jacob or Heli. The podcast calls both lists crafted. But each states its purpose. Matthew: "the son of David, the son of Abraham" (Matthew 1:1) arranged in three sets of fourteen on purpose. Luke traces to Adam, noting Jesus was the son of Joseph only "as was supposed" (Luke 3:23) Two records for two purposes, not a cover-up.

RECORDED, NOT INVENTED. Luke says he wrote "That thou mightest know the certainty" (Luke 1:4) Peter says the apostles "were eyewitnesses of his majesty" (2 Peter 1:16)

THE HISTORY THEY GET RIGHT. Xmas: X is chi, the first letter of Christos. The earliest New Testament copies shortened sacred names to honor them; IHS is the first three Greek letters of Jesus. The candy cane J has no early source. Neither does the story of swaddled temple lambs at Bethlehem. The cave, the donkey and an old Joseph come from a second-century book outside the Bible. Scripture gives no birth date and no age for Mary, and nobody proposed December 25 before the 200s.

JEREMIAH 10 IS NOT ABOUT YOUR TREE. Read the whole passage: a tree carved by a craftsman, plated with gold, nailed down so it cannot fall, and "They are upright as the palm tree, but speak not" (Jeremiah 10:5) That is an idol, and the prophet says so in the next words: "Be not afraid of them; for they cannot do evil, neither also is it in them to do good" (Jeremiah 10:5) The Christmas tree shows up much later, first on record in 1521 in Sélestat on the Upper Rhine, among Christians.

THE RULE. "Add thou not unto his words" (Proverbs 30:6) Keep the day unto the Lord, or do not: "He that regardeth the day, regardeth it unto the Lord" (Romans 14:6) Nobody gets to judge you either way. What does not change is the center: "And the Word was made flesh, and dwelt among us" (John 1:14) Jesus is the Lamb of Yahweh and His Eternal Son.

HOW TO CHECK A CLAIM. Here is a method that works on any viral Christmas post. First, ask where it was first written down, and when. A claim that first shows up in the 1990s is not ancient tradition. Second, ask whether the Word says it. If it does, quote the verse. If it does not, say so plainly. Third, do not trade one myth for another. A post that says everything about Christmas is pagan is usually as unsourced as the candy cane J. Fourth, keep the true story at the center: "For unto you is born this day in the city of David a Saviour, which is Christ the Lord" (Luke 2:11)

TALK ABOUT IT TOGETHER. Parents, ask your son or daughter one open question today: what Christmas claim have you seen online this year, and how would you check it? Listen to the end before you answer, then teach one verse, Isaiah 9:6. Teens, ask your mom, dad or a grandparent what Christmas looked like when they were your age, and retell it in your own words. Then tell a friend one claim you checked this week and what the Word says, listen to what they found, and pray together.`,
    senior: `UNTO US A SON IS GIVEN: XMAS, THE TREE, AND WHAT THE WORD SAYS OF CHRISTMAS. Many of us have kept Christmas for seventy years or more and heard every claim about it. This lesson sets the claims beside the record and the Word, so that we can pass the true account to those who come after us.

THE PROMISE AS THE WORD READS IT. Isaiah declared: "For unto us a child is born, unto us a son is given" (Isaiah 9:6) An academic podcast holds that most scholars place this child in Isaiah’s own century and treat the great names as sentences describing Yahweh rather than titles belonging to the child. Scripture interprets itself otherwise. The government of this Son has no end, which can be said of no king of Judah, and the angel Gabriel applies those very words to the Son of Mary: "the Lord God shall give unto him the throne of his father David" (Luke 1:32) "of his kingdom there shall be no end" (Luke 1:33) The title Isaiah gives the child appears again in the next chapter, where it belongs to Yahweh alone: "unto the mighty God" (Isaiah 10:21) And Matthew records that the light promised in the same chapter rose when Jesus began His ministry in Galilee: "The people which sat in darkness saw great light" (Matthew 4:16)

TWO GENEALOGIES, TWO PURPOSES. The lists in Matthew and Luke differ, naming Jacob and Heli respectively as the father of Joseph. The hosts conclude that both were composed to make a point. The Gospels themselves explain their purpose. Matthew announces it in his first sentence, "the son of David, the son of Abraham" (Matthew 1:1) and arranges the generations deliberately in three sets of fourteen. Luke, writing for the nations, carries the line to Adam and notes that Jesus was the son of Joseph "as was supposed" (Luke 3:23) The difference reflects two witnesses with two purposes, not an invention.

THE RECORD AND ITS WITNESSES. Luke states that he set the account in order "That thou mightest know the certainty of those things, wherein thou hast been instructed" (Luke 1:4) and Peter testifies that the apostles "were eyewitnesses of his majesty" (2 Peter 1:16)

THE HISTORY STATED PLAINLY. Much that the hosts report is accurate. Xmas preserves Christ, since the X is the Greek chi, the initial of Christos; the earliest manuscripts abbreviated the sacred names as a mark of reverence, and the familiar IHS represents the first three Greek letters of the name Jesus. The candy cane as a letter J, and the account of swaddled temple lambs at Bethlehem, have no ancient source. The cave, the donkey and an aged Joseph derive from a second-century writing that never belonged to Scripture. The Word does not record the day of the Nativity or the age of Mary, and the twenty-fifth of December was not proposed before the third century.

JEREMIAH AND THE TREE. The passage in Jeremiah describes a tree cut from the forest, shaped by a craftsman, overlaid with silver and gold and fastened with nails, of which the prophet says "They are upright as the palm tree, but speak not" (Jeremiah 10:5) It is an idol. The Christmas tree arose many centuries later among Christian households of the Upper Rhine; the earliest known written mention is a town account of 1521 at Sélestat.

THE TRUE ACCOUNT IS SUFFICIENT. The Gospel itself gives us all the Christmas we need: shepherds "keeping watch over their flock by night" (Luke 2:8) a Child "wrapped him in swaddling clothes, and laid him in a manger" (Luke 2:7) and the angel’s announcement, "For unto you is born this day in the city of David a Saviour, which is Christ the Lord" (Luke 2:11) The day itself is among the secret things: "The secret things belong unto the LORD our God" (Deuteronomy 29:29) but the fact is revealed, "when the fulness of the time was come, God sent forth his Son" (Galatians 4:4) Whether a household keeps the twenty-fifth or not, the Apostle’s counsel holds: "He that regardeth the day, regardeth it unto the Lord" (Romans 14:6)

WHAT IS SECRET AND WHAT IS REVEALED. Where the Word is silent we add nothing: "Add thou not unto his words" (Proverbs 30:6) Where it speaks, we hold fast: "And the Word was made flesh, and dwelt among us" (John 1:14) Jesus is the Lamb of Yahweh and His Eternal Son.

TALK ABOUT IT TOGETHER. Grandparents and parents, sit with a child or grandchild this week and ask what they have heard about Christmas that puzzles them; listen to the end before you counsel, then teach them one verse, Isaiah 9:6. Children and grandchildren, ask your grandparents or parents which Christmas they remember best and what they learned that year; hear all of it and retell it in your own words. Then tell a friend of long standing what the Word says of the promised Son, listen to their account, and pray together.`,
  },
  quiz: {
    questions: [
      {
        q: 'What does Isaiah 9:7 say about the government of the promised Son?',
        options: ['It lasts one lifetime', 'There shall be no end', 'It ends with the exile'],
        answer: 1,
        explain: 'No king of Judah reigned without end. The Word places this throne with the Son of David forever. "upon the throne of David" (Isaiah 9:7)',
      },
      {
        q: 'Who applied Isaiah’s promise of a kingdom without end to Mary’s Son?',
        options: ['The angel Gabriel, in Luke 1:32-33', 'A later church council', 'No one'],
        answer: 0,
        explain:
          'Gabriel said the Lord would give Him the throne of His father David and of His kingdom there shall be no end. "He shall be great, and shall be called the Son of the Highest" (Luke 1:32)',
      },
      {
        q: 'Where else does Isaiah use the divine title he gives the child in 9:6?',
        options: ['Of a Babylonian king', 'Of Yahweh Himself, in Isaiah 10:21', 'Nowhere else'],
        answer: 1,
        explain:
          'The Word explains the Word: the same title is used of Yahweh one chapter later, so the child bears a divine title. "The remnant shall return, even the remnant of Jacob" (Isaiah 10:21)',
      },
      {
        q: 'What does the X in Xmas stand for?',
        options: ['An unknown thing', 'Chi, the first letter of Christ in Greek', 'A way to remove Christ'],
        answer: 1,
        explain:
          'The earliest manuscripts abbreviated the sacred names as a mark of honor. Xmas keeps Christ in Christmas. "That at the name of Jesus every knee should bow" (Philippians 2:10)',
      },
      {
        q: 'What does Matthew 1:1 say his genealogy shows?',
        options: ['That Jesus was a priest', 'That Jesus is the son of David, the son of Abraham', 'That Joseph was royalty only'],
        answer: 1,
        explain:
          'Each Gospel states its own purpose. Two lists drawn for two purposes are a record kept twice, not a cover-up. "So all the generations from Abraham to David are fourteen generations" (Matthew 1:17)',
      },
      {
        q: 'What is Jeremiah 10:3-5 describing?',
        options: ['A Christmas tree', 'A carved idol plated with gold that cannot speak or walk', 'A palm tree in a garden'],
        answer: 1,
        explain:
          'The prophet describes an idol made from a tree. The Christmas tree arose among Christians many centuries later. "one cutteth a tree out of the forest, the work of the hands of the workman" (Jeremiah 10:3)',
      },
      {
        q: 'Where is the oldest known written mention of a Christmas tree?',
        options: ['Ancient Rome', 'A 1521 town account book from Sélestat in the Upper Rhine', 'The book of Jeremiah'],
        answer: 1,
        explain:
          'The town paid foresters to guard the trees. The custom grew among Christian families from there. "He that eateth, eateth to the Lord" (Romans 14:6)',
      },
      {
        q: 'Where do the cave, the donkey and the elderly Joseph come from?',
        options: ['The Gospel of Luke', 'A second-century writing outside the Bible', 'The prophet Micah'],
        answer: 1,
        explain: 'They are not in the Word. Proverbs 30:6 tells us to add nothing to His words. "Add thou not unto his words" (Proverbs 30:6)',
      },
      {
        q: 'What does the Word tell us about the day Jesus was born?',
        options: ['December 25', 'It does not give the day; it gives the fact, in the fulness of the time', 'A day in March'],
        answer: 1,
        explain:
          'The secret things belong to Yahweh (Deuteronomy 29:29). We know the fact: He sent forth His Son (Galatians 4:4). "made of a woman, made under the law" (Galatians 4:4)',
      },
      {
        q: 'What does Romans 14:6 teach about keeping a day?',
        options: ['Everyone must keep it', 'He that regardeth the day regardeth it unto the Lord', 'No one may keep it'],
        answer: 1,
        explain:
          'Keeping Christmas, or not, is done as worship to the Lord, and neither side judges the other. "He that regardeth the day, regardeth it unto the Lord" (Romans 14:6)',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'Unto us a Son is given, and of His government there shall be no end (Isaiah 9:6-7).',
      'The Word explains the Word: Isaiah 10:21, Matthew 4:16 and Luke 1:32-33.',
      'Two genealogies, two stated purposes (Matthew 1:1, 1:17; Luke 3:23, 3:38).',
      'Recorded, not crafted (Luke 1:3-4; 2 Peter 1:16).',
      'The true history: Xmas, IHS, no early source for the candy cane J or the swaddled lambs.',
      'Jeremiah 10:3-5 is an idol; the tree arose among Christians in the Upper Rhine.',
      'Add nothing; keep the day unto the Lord (Proverbs 30:6; Romans 14:6).',
    ],
    howToRun:
      'Sixty minutes. 0-10: read Isaiah 9:6-7 aloud. 10-25: let the Word explain it (Isaiah 10:21; Matthew 4:16; Luke 1:32-33; Matthew 1:22-23). 25-35: the genealogies in their own terms, and the eyewitness record. 35-50: sort the December claims, true history plainly; Jeremiah 10 read in full. 50-60: what is secret and what is revealed, John 1:14, and the talk-together directions.',
    discussionPrompts: [
      'What Christmas story have you repeated that you now want to check?',
      'How does Luke 1:32-33 help us read Isaiah 9:6-7?',
      'Why do you think the earliest scribes shortened the holy names?',
      'How can you keep Christmas unto the Lord this year?',
    ],
  },
};
