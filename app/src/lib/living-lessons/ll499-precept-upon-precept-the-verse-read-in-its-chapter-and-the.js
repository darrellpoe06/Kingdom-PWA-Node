// L499 — Precept Upon Precept: the Verse Read in Its Chapter, and the Word That Interprets Itself (DR-2063).
// From an app lesson row (99767162-a806-4611-9538-55b5242b6d5d): machine captions of the short opening lesson of a
// teaching series in which an unnamed teacher asks why Black people do not know they are Israelites, answers that
// each generation inherits what it was taught, and sets out a method: build doctrine precept upon precept, comparing
// Scripture with Scripture (Isaiah 28:9-10). The teacher's claims are rendered for meaning and named as the teacher's.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; of its
// 38 candidates the lesson teaches Isaiah 28:9, 28:10, 28:13, 1 Corinthians 2:13, Isaiah 29:13 and Acts 8:35. The rest
// come from the Word's own usage: the chapter around the verse (Isaiah 28:11-12, 28:14, 28:16; 1 Corinthians 14:21;
// 1 Peter 2:6), the Word searched and compared (Acts 17:11; Isaiah 34:16; 2 Peter 1:20-21; Luke 24:27; Acts 8:30-31;
// Psalms 119:130), tradition weighed by the Word (Mark 7:7-8, 7:13; Colossians 2:8; Galatians 1:8; Romans 3:2), and
// what the Word itself says on the doctrines the teacher names (Isaiah 49:6; Acts 10:35; Romans 3:29; Matthew 28:19;
// Ephesians 2:8-10; James 2:17; Hebrews 7:14; Isaiah 53:2; John 1:29).
//
// ONE TEACHING, ONE LESSON (DR-0610): L482 (As the Mountains Are Round About Jerusalem), L487 (Not My People, Now His
// Children) and L488 (Children of the Promise) already teach the identity claims; L395 (How to Study the Word) teaches
// a study method. All are named, not repeated. NEW HERE: this teacher's proof text read in its own chapter, and the
// teacher's own rule, Scripture compared with Scripture, applied to the doctrines the teacher rejects. No color
// marking is used.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 499;
export const ADDED = '2026-12-19';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. Reported, the teacher’s own: that Black Americans are the Israelites of the Bible, that the doctrines the teacher lists were inherited from European men, and the teacher’s description of those men; the series beyond this opening lesson is not in the row. Documented and taught from the text: what Isaiah 28:9-16 says in order, and what the Word says on each doctrine the teacher names. re-review: 2027-03-19.';

export default {
  id: 'll499-precept-upon-precept-the-verse-read-in-its-chapter-and-the',
  title: 'Precept Upon Precept: the Verse Read in Its Chapter, and the Word That Interprets Itself',
  bigIdea: `PRECEPT UPON PRECEPT: THE VERSE READ IN ITS CHAPTER, AND THE WORD THAT INTERPRETS ITSELF. A teacher opens a series by telling viewers to build doctrine from the Word and not from inherited tradition, comparing Scripture with Scripture, and quotes Isaiah: "For precept must be upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little:" (Isaiah 28:10) That is a good rule. This lesson applies it, beginning with the chapter that verse sits in, and Paul’s own method: "Which things also we speak, not in the words which man’s wisdom teacheth, but which the Holy Ghost teacheth; comparing spiritual things with spiritual." (1 Corinthians 2:13)`,
  inApp: `This week, do four things. Read Isaiah 28:9-16 in one sitting, not just verse 10 ("that they might go, and fall backward" (Isaiah 28:13)). Pick one thing you believe and find where the Word says it ("These were more noble than those in Thessalonica, in that they received the word with all readiness of mind, and searched the scriptures daily, whether those things were so." (Acts 17:11)). Ask whether a tradition you hold sets the Word aside ("Making the word of God of none effect through your tradition, which ye have delivered: and many such like things do ye." (Mark 7:13)). And read Ephesians 2:8-10 and James 2:17 side by side ("For we are his workmanship, created in Christ Jesus unto good works, which God hath before ordained that we should walk in them." (Ephesians 2:10)). Provenance, stated plainly: the row holds machine captions of a public teaching video with no teacher named; the teacher’s claims are the teacher’s.`,
  anchor: {
    ref: 'Isaiah 28:10; 1 Corinthians 2:13; Isaiah 28:9; Isaiah 28:11; Isaiah 28:12; Isaiah 28:13; Isaiah 28:14; 1 Corinthians 14:21; Isaiah 28:16; 1 Peter 2:6; Acts 17:11; Isaiah 34:16; 2 Peter 1:20; 2 Peter 1:21; Luke 24:27; Acts 8:30; Acts 8:31; Acts 8:35; Psalms 119:130; Mark 7:7; Mark 7:8; Mark 7:13; Isaiah 29:13; Colossians 2:8; Galatians 1:8; Romans 3:2; Isaiah 49:6; Acts 10:35; Romans 3:29; Matthew 28:19; Ephesians 2:8; Ephesians 2:9; Ephesians 2:10; James 2:17; Hebrews 7:14; Isaiah 53:2; John 1:29; Deuteronomy 6:7',
    theme:
      'The lesson opens on precept upon precept and on comparing spiritual things with spiritual (Isaiah 28:10; 1 Corinthians 2:13). It reads the verse in its chapter (Isaiah 28:9, 28:11, 28:12, 28:13, 28:14; 1 Corinthians 14:21; Isaiah 28:16; 1 Peter 2:6), honors the call to search (Acts 17:11; Isaiah 34:16; 2 Peter 1:20, 1:21; Luke 24:27; Acts 8:30, 8:31, 8:35; Psalms 119:130), weighs tradition by the Word (Mark 7:7, 7:8, 7:13; Isaiah 29:13; Colossians 2:8; Galatians 1:8; Romans 3:2), and lets the Word speak on the doctrines named: every nation (Isaiah 49:6; Acts 10:35; Romans 3:29; Matthew 28:19), grace and works (Ephesians 2:8, 2:9, 2:10; James 2:17), and the Son from Judah (Hebrews 7:14; Isaiah 53:2; John 1:29), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn to read a verse in its own chapter before you build on it: "But the word of the LORD was unto them precept upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little; that they might go, and fall backward, and be broken, and snared, and taken." (Isaiah 28:13)`,
    `You learn Paul’s method of letting the Word explain the Word: "Which things also we speak, not in the words which man’s wisdom teacheth, but which the Holy Ghost teacheth; comparing spiritual things with spiritual." (1 Corinthians 2:13)`,
    `You learn to weigh every tradition, old or new, by the Word: "Making the word of God of none effect through your tradition, which ye have delivered: and many such like things do ye." (Mark 7:13)`,
    `You leave with a practice for the week: "searched the scriptures daily, whether those things were so" (Acts 17:11)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The Puzzle Box',
      body: `This is an openly made-up story. Every Christmas, Grandpa Isaiah brought out a thousand-piece puzzle, and every year nine-year-old Jalen tried to finish it by looking only at the piece in his hand. He would turn one piece over and over, sure he knew where it went, and jam it into the wrong place. This year Grandpa sat down beside him. He showed Jalen how to sort the edges first, then the colors, then look at the picture on the box lid. Then he picked up a piece that Jalen had forced into the sky and set it in the lake, where it slid in perfectly. Jalen laughed. Grandpa told him that reading the Bible was a lot like that: you do not take one verse and force it somewhere; you look at the pieces around it and at the whole picture, and the Word shows you where each piece fits. That night Jalen asked him to write down the verse he meant. Grandpa wrote it on the box lid in marker: "Which things also we speak, not in the words which man’s wisdom teacheth, but which the Holy Ghost teacheth; comparing spiritual things with spiritual." (1 Corinthians 2:13)`,
      verse: '1 Corinthians 2:13',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Elder of Nairobi',
      body: `This is an openly made-up story, told with respect for the house churches of Nairobi, Kenya, where many believers study the Word together in small rooms after long workdays. A young man named Brian came to the Thursday Bible study burning with a new teaching he had heard online, built on a single verse he had memorized. The old elder, Mzee Kamau, did not argue with him. He asked Brian to read the verse aloud, and then to read the five verses before it and the five after it. Brian read. When he finished, the room was quiet, because the chapter around the verse said something different from what he had been told. Brian was embarrassed and angry. Mzee Kamau told him gently that he was not ashamed of Brian’s zeal, only of the teacher who had given him a verse without its chapter. He said the same rule had caught his own mistakes many times over the years. Brian came back the next Thursday with his Bible full of notes. Mzee Kamau gave him a verse to keep: "These were more noble than those in Thessalonica, in that they received the word with all readiness of mind, and searched the scriptures daily, whether those things were so." (Acts 17:11)`,
      verse: 'Acts 17:11',
    },
  ],
  lesson: `PRECEPT UPON PRECEPT: THE VERSE READ IN ITS CHAPTER, AND THE WORD THAT INTERPRETS ITSELF.

WHAT THE WORD SAYS FIRST. Isaiah wrote: "For precept must be upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little:" (Isaiah 28:10) And Paul described how the Holy Spirit teaches: "Which things also we speak, not in the words which man’s wisdom teacheth, but which the Holy Ghost teacheth; comparing spiritual things with spiritual." (1 Corinthians 2:13) Both point to the same discipline. The Word is not built from one verse pulled loose. It is read as a whole, each part compared with the rest.

WHAT WAS SENT. A teacher opens a video series by asking why Black people do not know they are Israelites. The teacher’s answer is that each generation inherits what it was taught, and that many learned a version of biblical history before ever opening the Scriptures for themselves. The teacher lists what was inherited: a white Jesus, the teaching that all nations can be saved, faith alone, the doctrine of the Godhead, and church tradition, and asks whether these came from the Word or from men, describing the European men who carried them in harsh terms. The teacher then sets out a rule: build doctrine from the Word, not tradition, comparing Scripture with Scripture, and believe a claim only if the Word supports it. Earlier lessons teach the identity claim itself (L482, L487, L488) and a method of study (L395); this lesson takes the teacher’s rule and applies it.

THE VERSE IN ITS CHAPTER. The teacher’s own rule is that no verse should be read alone. So read Isaiah 28 in order. It opens with a question: "Whom shall he teach knowledge? and whom shall he make to understand doctrine? them that are weaned from the milk, and drawn from the breasts." (Isaiah 28:9) Then come the words the teacher quotes. Then Yahweh answers: "For with stammering lips and another tongue will he speak to this people." (Isaiah 28:11) "To whom he said, This is the rest wherewith ye may cause the weary to rest; and this is the refreshing: yet they would not hear." (Isaiah 28:12) "But the word of the LORD was unto them precept upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little; that they might go, and fall backward, and be broken, and snared, and taken." (Isaiah 28:13) "Wherefore hear the word of the LORD, ye scornful men, that rule this people which is in Jerusalem." (Isaiah 28:14) In its chapter, precept upon precept describes how the scornful rulers of Jerusalem heard Yahweh’s word: in small pieces, as if to children, because they would not take the rest He offered. Paul reads the same chapter that way: "In the law it is written, With men of other tongues and other lips will I speak unto this people; and yet for all that will they not hear me, saith the Lord." (1 Corinthians 14:21) And the chapter goes on to its real foundation: "Therefore thus saith the Lord GOD, Behold, I lay in Zion for a foundation a stone, a tried stone, a precious corner stone, a sure foundation: he that believeth shall not make haste." (Isaiah 28:16) Peter names that stone: "Wherefore also it is contained in the scripture, Behold, I lay in Sion a chief corner stone, elect, precious: and he that believeth on him shall not be confounded." (1 Peter 2:6) So the verse, read in its chapter, does not teach a study method. The method itself is still sound, because the Word teaches it elsewhere.

SEARCH AND COMPARE. The Bereans checked even Paul: "These were more noble than those in Thessalonica, in that they received the word with all readiness of mind, and searched the scriptures daily, whether those things were so." (Acts 17:11) Isaiah told Israel to read the book itself: "Seek ye out of the book of the LORD, and read: no one of these shall fail, none shall want her mate: for my mouth it hath commanded, and his spirit it hath gathered them." (Isaiah 34:16) Peter said no prophecy is a private reading: "Knowing this first, that no prophecy of the scripture is of any private interpretation." (2 Peter 1:20) "For the prophecy came not in old time by the will of man: but holy men of God spake as they were moved by the Holy Ghost." (2 Peter 1:21) Jesus Himself taught this way, from the whole Word: "And beginning at Moses and all the prophets, he expounded unto them in all the scriptures the things concerning himself." (Luke 24:27) The Ethiopian official had the right humility: "And Philip ran thither to him, and heard him read the prophet Esaias, and said, Understandest thou what thou readest?" (Acts 8:30) "And he said, How can I, except some man should guide me? And he desired Philip that he would come up and sit with him." (Acts 8:31) And Philip began where he was reading: "Then Philip opened his mouth, and began at the same scripture, and preached unto him Jesus." (Acts 8:35) "The entrance of thy words giveth light; it giveth understanding unto the simple." (Psalms 119:130)

TRADITION WEIGHED BY THE WORD. The teacher is right that tradition can bury the Word. Jesus said so: "Howbeit in vain do they worship me, teaching for doctrines the commandments of men." (Mark 7:7) "For laying aside the commandment of God, ye hold the tradition of men, as the washing of pots and cups: and many other such like things ye do." (Mark 7:8) "Making the word of God of none effect through your tradition, which ye have delivered: and many such like things do ye." (Mark 7:13) He was quoting Isaiah: "Wherefore the Lord said, Forasmuch as this people draw near me with their mouth, and with their lips do honour me, but have removed their heart far from me, and their fear toward me is taught by the precept of men:" (Isaiah 29:13) Paul warned the same: "Beware lest any man spoil you through philosophy and vain deceit, after the tradition of men, after the rudiments of the world, and not after Christ." (Colossians 2:8) But that rule weighs every teacher, including a new one: "But though we, or an angel from heaven, preach any other gospel unto you than that which we have preached unto you, let him be accursed." (Galatians 1:8) A teaching is not true or false because of who carried it. It is true or false by the Word. The Word itself came through Israel first: "Much every way: chiefly, because that unto them were committed the oracles of God." (Romans 3:2) It reached Africa on the road to Gaza and Europe soon after. The test is never the messenger’s nation; it is the Word.

WHAT THE WORD SAYS ON THE DOCTRINES NAMED. Apply the teacher’s rule to the list. On whether all nations can be saved, Yahweh said of His Servant: "And he said, It is a light thing that thou shouldest be my servant to raise up the tribes of Jacob, and to restore the preserved of Israel: I will also give thee for a light to the Gentiles, that thou mayest be my salvation unto the end of the earth." (Isaiah 49:6) Peter learned: "But in every nation he that feareth him, and worketh righteousness, is accepted with him." (Acts 10:35) Paul asked: "Is he the God of the Jews only? is he not also of the Gentiles? Yes, of the Gentiles also:" (Romans 3:29) And Jesus sent His disciples: "Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost:" (Matthew 28:19) The same verse names the Father, the Son and the Holy Ghost under one name. On faith and works, the Word holds both: "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God:" (Ephesians 2:8) "Not of works, lest any man should boast." (Ephesians 2:9) "For we are his workmanship, created in Christ Jesus unto good works, which God hath before ordained that we should walk in them." (Ephesians 2:10) "Even so faith, if it hath not works, is dead, being alone." (James 2:17) We are saved by grace through faith, and the faith that saves is never alone. On the picture of Jesus, the Word gives His tribe, not His portrait: "For it is evident that our Lord sprang out of Juda; of which tribe Moses spake nothing concerning priesthood." (Hebrews 7:14) "For he shall grow up before him as a tender plant, and as a root out of a dry ground: he hath no form nor comeliness; and when we shall see him, there is no beauty that we should desire him." (Isaiah 53:2) A painted Jesus of any color is tradition, not Scripture.

THE HEART OF YAHWEH. He wants His children to read His Word for themselves, and He gave it to every nation. Jesus is the Lamb of Yahweh and His Eternal Son: "The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world." (John 1:29) He is the stone laid in Zion, and the one who believes on Him will not be confounded.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: how do we know what a Bible verse means? Listen to the end before you teach, then teach one verse, Acts 17:11, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) Children, ask your mom, dad or grandparent about something they were taught as a child that they later checked in the Bible; listen all the way through, then retell it in your own words. Friends, tell a friend one verse you want to read in its whole chapter this week, ask about theirs, listen to the end, and pray for each other.`,
  levels: {
    child: `PRECEPT UPON PRECEPT: THE VERSE READ IN ITS CHAPTER, AND THE WORD THAT INTERPRETS ITSELF. This lesson is about how to read the Bible well.

A TEACHER’S RULE. A teacher in a video says we should learn what to believe from the Bible, not just from what people tell us. The teacher says to put verses together like puzzle pieces. That is a good rule.

LITTLE BY LITTLE. The teacher uses a verse from Isaiah. It says "precept must be upon precept, precept upon precept; line upon line" (Isaiah 28:10) A precept is a teaching. Line upon line means a little at a time.

READ WHAT IS AROUND IT. A good rule is to read the verses around a verse, too. When we read the rest of Isaiah 28, we learn that Yahweh was talking about people who would not listen to Him. "that they might go, and fall backward" (Isaiah 28:13) That is why reading the whole chapter matters.

THE BIBLE EXPLAINS ITSELF. Paul said the Holy Spirit teaches us by "comparing spiritual things with spiritual" (1 Corinthians 2:13) That means we can use one part of the Bible to understand another part.

CHECK IT. Some people in a town called Berea checked everything they heard in the Bible. "searched the scriptures daily, whether those things were so" (Acts 17:11) We can do that too.

WATCH OUT FOR MADE-UP RULES. Jesus said some people cared more about their own rules than Yahweh’s words. He said they were "Making the word of God of none effect through your tradition" (Mark 7:13) We should always check our rules by the Bible.

IT IS OK TO ASK. A man from Ethiopia was reading Isaiah and did not understand it. Philip asked if he understood. The man said, "How can I, except some man should guide me?" (Acts 8:31) It is good to ask for help with the Bible.

JESUS IS THE CORNERSTONE. In the same chapter, Isaiah says Yahweh will lay "a precious corner stone, a sure foundation" (Isaiah 28:16) That stone is Jesus. A cornerstone is the most important stone in a building.

FOR EVERYONE. The Bible says Jesus came for people from every nation. Jesus told His friends to "teach all nations" (Matthew 28:19)

JESUS. Jesus is the Lamb of Yahweh. "Behold the Lamb of God" (John 1:29)

A PRAYER FOR TODAY. Yahweh, thank You for the Bible. Help me read it well. Help me understand it. Amen.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: why should we read the verses around a verse? Listen to the end, then teach one verse, Acts 17:11, at bedtime tonight. Kids, ask your mom, dad or grandma about their favorite Bible story and where it is in the Bible. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week one thing you learned from the Bible, and pray together.`,
    youth: `PRECEPT UPON PRECEPT: THE VERSE READ IN ITS CHAPTER, AND THE WORD THAT INTERPRETS ITSELF. How do you know what a Bible verse really means? This lesson looks at one teacher’s answer and tests it with the Bible itself.

THE VIDEO. A teacher starts a video series by saying many Black Americans are Israelites but don’t know it, because each generation inherits what it was taught. The teacher says we should build what we believe from the Bible, not from tradition, by comparing Scripture with Scripture. Earlier lessons teach the identity question; this one looks at the method.

THE VERSE. The teacher quotes Isaiah: "precept must be upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little" (Isaiah 28:10) The teacher says it means doctrine is built piece by piece from the Bible.

READ THE CHAPTER. The teacher also says never to read a verse alone. So let’s read the chapter. Isaiah 28 is about leaders in Jerusalem who mocked Yahweh’s prophet. Yahweh says His word would come to them in little pieces, "that they might go, and fall backward, and be broken" (Isaiah 28:13) because they refused to listen. Then the chapter points to the real foundation: "a precious corner stone, a sure foundation" (Isaiah 28:16) which is Jesus.

THE BIBLE EXPLAINS ITSELF. Even though Isaiah 28 isn’t about a study method, the Bible does teach that method in other places. Paul says the Spirit teaches by "comparing spiritual things with spiritual" (1 Corinthians 2:13) The Bereans "searched the scriptures daily, whether those things were so" (Acts 17:11)

TRADITION. Jesus warned about traditions that push the Bible aside: "Making the word of God of none effect through your tradition" (Mark 7:13) That warning is for everyone, including new teachers.

ASK FOR HELP. When an official from Ethiopia was reading Isaiah, Philip asked him if he understood it. He said "How can I, except some man should guide me?" (Acts 8:31) Asking a teacher is good. But a good teacher always points you back to the Bible itself, not to their own opinions.

WHO CARRIED IT. The teacher says the old teachings came from European men who did terrible things. Some of them did. But a teaching is true or false because of what the Bible says, not because of who carried it. Paul said even an angel who preached a different gospel should not be believed: "though we, or an angel from heaven, preach any other gospel" (Galatians 1:8)

WHAT THE BIBLE SAYS. The teacher says the idea that all nations can be saved is a tradition. But Jesus said "teach all nations" (Matthew 28:19) The teacher also rejects faith alone. The Bible says we are saved by grace through faith, not by works, and also that real faith always shows up in what we do. And the Bible tells us Jesus came from the tribe of Judah, but it never tells us His skin color.

JESUS. Jesus is the Lamb of Yahweh: "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29) He is the cornerstone.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what is one thing you believe, and where does the Bible say it? Listen to the end before you answer, then teach one verse, 1 Corinthians 2:13, at the table. Kids, ask your mom or dad about something they once believed and then found was not in the Bible; listen all the way through, then say it back in your own words. Friends, tell a friend one verse you want to read in its whole chapter, and pray for each other.`,
    teen: `PRECEPT UPON PRECEPT: THE VERSE READ IN ITS CHAPTER, AND THE WORD THAT INTERPRETS ITSELF. You’ll hear a lot of confident Bible teachers online. This lesson takes one teacher’s rule seriously and applies it all the way, including to the teacher’s own proof text.

THE CLAIM. A teacher opens a series saying Black Americans are Israelites but don’t know it because each generation inherits its teaching. The teacher lists inherited ideas, a white Jesus, all nations saved, faith alone, the Godhead, church tradition, and says they came from European men, described in harsh terms. The rule offered: build doctrine only from the Bible, comparing Scripture with Scripture. L482, L487 and L488 cover the identity question; this lesson tests the method.

THE PROOF TEXT. "precept must be upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little" (Isaiah 28:10) Now apply the teacher’s rule and read the chapter. Isaiah 28 confronts scornful rulers in Jerusalem who mocked the prophet’s simple message. Yahweh says His word would come to them in fragments "that they might go, and fall backward, and be broken, and snared, and taken" (Isaiah 28:13) Paul reads it the same way in 1 Corinthians 14. Then the chapter lands on its foundation: "a precious corner stone, a sure foundation" (Isaiah 28:16) which Peter applies to Jesus. In context, the verse is a judgment, not a study tip.

THE METHOD STILL STANDS. The Bible teaches comparing Scripture elsewhere: "comparing spiritual things with spiritual" (1 Corinthians 2:13) and the Bereans "searched the scriptures daily, whether those things were so" (Acts 17:11) Even Jesus taught from all the Scriptures about Himself.

TRADITION AND TEACHERS. "Making the word of God of none effect through your tradition" (Mark 7:13) Fair warning. But Paul said even an angel preaching another gospel is accursed. The test is never who carried a teaching, European or African; it’s the Word.

ASKING ISN’T WEAKNESS. The Ethiopian official reading Isaiah said "How can I, except some man should guide me?" (Acts 8:31) Humility before the text beats confidence about a single verse. The best teachers don’t ask you to trust them; they hand you the chapter and let you read it yourself. If a teacher gets defensive when you read the verses around their proof text, that tells you something. If they say, good, keep reading, that tells you something too.

THE DOCTRINES, BY THE WORD. All nations: Jesus said "teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost" (Matthew 28:19) which also names the Godhead in one name. Faith and works: saved by grace through faith, not works, and a faith left alone without works is dead. Jesus’ picture: the Word says He came from Judah and gives no portrait, so a painted Jesus of any color is tradition.

JESUS. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29) He’s the cornerstone the chapter was building toward.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: how do you test a confident Bible teacher? Listen to the end before you weigh in, then teach one verse, Acts 17:11. Teens, ask your mom or dad about a teaching they once believed that didn’t hold up when they read the whole chapter; listen all the way through, then put it in your own words. Friends, tell a friend one proof text you want to check in context, and pray for each other.`,
    senior: `PRECEPT UPON PRECEPT: THE VERSE READ IN ITS CHAPTER, AND THE WORD THAT INTERPRETS ITSELF. Many of us learned to study the Bible at a kitchen table or a Sunday school class, verse by verse. A recent video urges the same discipline, and we apply it to the video itself.

THE TEACHER’S ARGUMENT. An unnamed teacher opens a series asking why Black Americans do not know they are Israelites, and answers that each generation inherits what it was taught. The teacher lists inherited doctrines, among them a white Jesus, salvation for all nations, faith alone and the Godhead, attributes them to European men described in harsh terms, and offers a rule: build doctrine only from the Word, comparing Scripture with Scripture. Earlier lessons treat the identity claim (L482, L487, L488) and the study method (L395).

THE PROOF TEXT IN ITS CHAPTER. "precept must be upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little" (Isaiah 28:10) Read with its neighbors, the verse describes how Yahweh’s word came to the scornful rulers of Jerusalem in fragments, "that they might go, and fall backward, and be broken, and snared, and taken" (Isaiah 28:13) because they refused His rest. The chapter then lays its foundation, "a precious corner stone, a sure foundation" (Isaiah 28:16), which the apostle Peter applies to Christ.

THE METHOD THE WORD TEACHES. "comparing spiritual things with spiritual" (1 Corinthians 2:13) The Bereans "searched the scriptures daily, whether those things were so" (Acts 17:11) and our Savior expounded in all the Scriptures the things concerning Himself.

TRADITION AND THE TEACHER. "Making the word of God of none effect through your tradition" (Mark 7:13) The warning binds old traditions and new teachers alike; Paul allowed no exception even for an angel. A doctrine stands or falls by the Word, not by the nation of the one who carried it.

THE DOCTRINES BY THE WORD. Our Savior’s commission reads "teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost" (Matthew 28:19) Salvation is by grace through faith and not of works, and the faith that saves does not remain alone. The Word names our Savior’s tribe, Judah, and gives no portrait.

THE LAMB. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29)

FAITH AND WORKS TOGETHER. The Word itself holds both halves that the teacher’s list separates: "For by grace are ye saved through faith" (Ephesians 2:8) and yet "faith, if it hath not works, is dead, being alone" (James 2:17) Many of us have watched believers fall off one side or the other over a lifetime; the Word keeps the two together.

THE ETHIOPIAN’S HUMILITY. When Philip asked the Ethiopian treasurer whether he understood Isaiah, he answered "How can I, except some man should guide me?" (Acts 8:31) Philip began at that very Scripture and preached Jesus. Elders can do the same for the young: sit beside them, open the chapter, and let the Word speak for itself, as it always has.

TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren one open question this week: how did you learn to read the Bible for yourself? Listen to the end before you share, then teach one verse, Acts 17:11. Children, ask your mom, dad or grandparent about the teacher who first opened the Word to them; listen all the way through, then retell it in your own words. Friends, tell a friend about a verse you came to understand only after reading its chapter, and pray for each other.`,
  },
  quiz: {
    questions: [
      {
        q: 'What must be upon precept, according to Isaiah 28:10?',
        options: ['Opinion', 'Precept', 'Tradition'],
        answer: 1,
        explain:
          '"For precept must be upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little:" (Isaiah 28:10) The verse the teacher quotes.',
      },
      {
        q: 'In its chapter, what happens to those who heard the word precept upon precept, in Isaiah 28:13?',
        options: ['They grew wise', 'They might go, and fall backward, and be broken', 'They wrote it down'],
        answer: 1,
        explain:
          '"But the word of the LORD was unto them precept upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little; that they might go, and fall backward, and be broken, and snared, and taken." (Isaiah 28:13) Read the verse in its chapter.',
      },
      {
        q: 'What does Yahweh lay in Zion, according to Isaiah 28:16?',
        options: ['A wall', 'A tried stone, a precious corner stone', 'A throne'],
        answer: 1,
        explain:
          '"Therefore thus saith the Lord GOD, Behold, I lay in Zion for a foundation a stone, a tried stone, a precious corner stone, a sure foundation: he that believeth shall not make haste." (Isaiah 28:16) The chapter’s real foundation.',
      },
      {
        q: 'How does the Holy Spirit teach, according to 1 Corinthians 2:13?',
        options: ['By man’s wisdom', 'Comparing spiritual things with spiritual', 'By tradition'],
        answer: 1,
        explain:
          '"Which things also we speak, not in the words which man’s wisdom teacheth, but which the Holy Ghost teacheth; comparing spiritual things with spiritual." (1 Corinthians 2:13) The Word explains the Word.',
      },
      {
        q: 'What did the Bereans do, according to Acts 17:11?',
        options: ['Believed everything', 'Searched the scriptures daily, whether those things were so', 'Ignored Paul'],
        answer: 1,
        explain:
          '"These were more noble than those in Thessalonica, in that they received the word with all readiness of mind, and searched the scriptures daily, whether those things were so." (Acts 17:11) Check every teaching.',
      },
      {
        q: 'What did Jesus say tradition can do, in Mark 7:13?',
        options: ['Make the Word of none effect', 'Nothing', 'Always help'],
        answer: 0,
        explain:
          '"Making the word of God of none effect through your tradition, which ye have delivered: and many such like things do ye." (Mark 7:13) Weigh every tradition by the Word.',
      },
      {
        q: 'What does Galatians 1:8 say about any other gospel, even from an angel?',
        options: ['Accept it', 'Let him be accursed', 'Compare it later'],
        answer: 1,
        explain:
          '"But though we, or an angel from heaven, preach any other gospel unto you than that which we have preached unto you, let him be accursed." (Galatians 1:8) New teachers are weighed too.',
      },
      {
        q: 'Whom did Jesus send His disciples to teach, in Matthew 28:19?',
        options: ['One nation', 'All nations', 'Only the wise'],
        answer: 1,
        explain:
          '"Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost:" (Matthew 28:19) Salvation is offered to every nation.',
      },
      {
        q: 'What does James 2:17 say of faith without works?',
        options: ['It is enough', 'It is dead, being alone', 'It is hidden'],
        answer: 1,
        explain: '"Even so faith, if it hath not works, is dead, being alone." (James 2:17) Saved by grace through faith, and that faith is never alone.',
      },
      {
        q: 'From which tribe did our Savior come, according to Hebrews 7:14?',
        options: ['Levi', 'Juda', 'Benjamin'],
        answer: 1,
        explain:
          '"For it is evident that our Lord sprang out of Juda; of which tribe Moses spake nothing concerning priesthood." (Hebrews 7:14) The Word gives His tribe, not His portrait.',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'Read a verse in its chapter before you build on it ("yet they would not hear" (Isaiah 28:12)).',
      'The Word teaches comparing Scripture with Scripture ("no prophecy of the scripture is of any private interpretation" (2 Peter 1:20)).',
      'Every tradition and every teacher is weighed by the Word ("after the tradition of men" (Colossians 2:8)).',
    ],
    howToRun:
      'Ten minutes on Isaiah 28:10 and 1 Corinthians 2:13; ten on the teacher’s claims, named as the teacher’s; fifteen reading Isaiah 28:9-16 aloud in order (with 1 Corinthians 14:21 and 1 Peter 2:6); ten on searching and comparing (Acts 17:11; Isaiah 34:16; 2 Peter 1:20-21; Luke 24:27; Acts 8:30-35); ten on tradition weighed (Mark 7:7-13; Colossians 2:8; Galatians 1:8); ten on the doctrines named, by the Word (Matthew 28:19; Ephesians 2:8-10; James 2:17; Hebrews 7:14); five in prayer.',
    discussionPrompts: [
      'Which verse have you heard quoted often but never read in its chapter?',
      'How do you weigh a teacher’s rule against the teacher’s own use of it?',
      'What tradition in your own life have you never checked by the Word?',
    ],
  },
};
