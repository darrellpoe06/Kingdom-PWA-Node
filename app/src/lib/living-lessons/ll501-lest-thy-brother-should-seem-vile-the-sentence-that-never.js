// L501 — Lest Thy Brother Should Seem Vile: the Sentence That Never Ends, and the Young Man Who Was Turned Away (DR-2065).
// From an app lesson row (0515d206-4d2c-4410-9643-6bddd6c3e72d): machine captions of the first 57 minutes of a channel's
// re-upload of a public lecture in Chicago by author and civil rights lawyer Michelle Alexander on mass incarceration
// and her book The New Jim Crow, with a short introduction by the channel host. The row ends at 57:00; nothing after it
// is taught. Every figure is the lecturer's reported figure; her argument is rendered for meaning and named as hers.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; of its
// 24 candidates the lesson teaches Isaiah 61:1, Isaiah 42:7, Isaiah 42:22, Genesis 39:20, Genesis 39:21 and Jeremiah
// 37:15. The rest come from the Word's own usage: the measure on punishment (Deuteronomy 25:3), the prisoner
// remembered (Hebrews 13:3; Matthew 25:36, 25:40; Psalms 69:33; Luke 4:18), unrighteous decrees (Isaiah 10:1-2;
// Lamentations 3:34-36; Exodus 23:6-7; Amos 5:12), the sword rightly used (Romans 13:3-4), the judge who is no better
// (Romans 2:1, 3:23; Luke 18:11), the one who turns and is restored (Ezekiel 18:21-22; 2 Corinthians 2:7-8; Acts
// 9:26-27; Philemon 1:11), the city's peace (Jeremiah 29:7; Proverbs 14:34), the burden lifted (Isaiah 58:6; Proverbs
// 31:8-9), and what is required (Micah 6:8; John 1:29).
//
// ONE TEACHING, ONE LESSON (DR-0610): the World Issues lesson on the prison-industrial complex
// (wi-prison-industrial-complex) already weighs a systems analysis of mass incarceration; it is named, not repeated.
// NEW HERE: the punishment that does not end at release, measured by Deuteronomy 25:3, and the lawyer's own confession
// about whom she had left out. No color marking is used.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 501;
export const ADDED = '2026-12-19';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. Documented: Michelle Alexander is the author of The New Jim Crow (2010); the U.S. prison population rose from a few hundred thousand in the early 1970s to over two million; McCleskey v. Kemp (1987) is a Supreme Court case on racial disparity in sentencing. Reported, the lecturer’s own figures and claims, every one: the Chicago killings and employment figures, the study on joblessness and violent crime, the comparisons with 1850 and 1870, the share of men with records, the drug-use and drug-imprisonment figures, the history of the drug war and the quotation from a Nixon aide, the share of arrests for marijuana, the court rulings as she describes them, the barriers after release and the rate of return. Reported, her story of the young man and the police scandal. The row ends at 57:00 of the lecture. re-review: 2027-03-19.';

export default {
  id: 'll501-lest-thy-brother-should-seem-vile-the-sentence-that-never',
  title: 'Lest Thy Brother Should Seem Vile: the Sentence That Never Ends, and the Young Man Who Was Turned Away',
  bigIdea: `LEST THY BROTHER SHOULD SEEM VILE: THE SENTENCE THAT NEVER ENDS, AND THE YOUNG MAN WHO WAS TURNED AWAY. A civil rights lawyer argues that a criminal record in America now works like a permanent lower caste, barring people from work, housing and aid long after the sentence is served. The Law of Moses set a limit on punishment, and gave the reason: "Forty stripes he may give him, and not exceed: lest, if he should exceed, and beat him above these with many stripes, then thy brother should seem vile unto thee." (Deuteronomy 25:3) And the Word tells us how to think of those still bound: "Remember them that are in bonds, as bound with them; and them which suffer adversity, as being yourselves also in the body." (Hebrews 13:3)`,
  inApp: `This week, do four things. Pray by name for someone you know who is in prison or has come home from it ("Naked, and ye clothed me: I was sick, and ye visited me: I was in prison, and ye came unto me." (Matthew 25:36)). Learn one barrier a person with a record faces in your state, and ask what your church could do about it ("Open thy mouth, judge righteously, and plead the cause of the poor and needy." (Proverbs 31:9)). Before you judge someone by their record, remember your own need of mercy ("For all have sinned, and come short of the glory of God;" (Romans 3:23)). And thank Yahweh for the One sent to set captives free ("The Spirit of the Lord is upon me, because he hath anointed me to preach the gospel to the poor; he hath sent me to heal the brokenhearted, to preach deliverance to the captives, and recovering of sight to the blind, to set at liberty them that are bruised," (Luke 4:18)). Provenance, stated plainly: the row holds machine captions of a public lecture; every figure in it is the lecturer’s reported figure.`,
  anchor: {
    ref: 'Deuteronomy 25:3; Hebrews 13:3; Romans 13:3; Romans 13:4; Isaiah 10:1; Isaiah 10:2; Lamentations 3:34; Lamentations 3:35; Lamentations 3:36; Exodus 23:6; Exodus 23:7; Amos 5:12; Isaiah 42:22; Genesis 39:20; Genesis 39:21; Jeremiah 37:15; Romans 2:1; Romans 3:23; Luke 18:11; Ezekiel 18:21; Ezekiel 18:22; 2 Corinthians 2:7; 2 Corinthians 2:8; Acts 9:26; Acts 9:27; Philemon 1:11; Matthew 25:36; Matthew 25:40; Psalms 69:33; Isaiah 61:1; Luke 4:18; Isaiah 42:7; Jeremiah 29:7; Proverbs 14:34; Isaiah 58:6; Proverbs 31:8; Proverbs 31:9; Micah 6:8; John 1:29; Deuteronomy 6:7',
    theme:
      'The lesson opens on the limit set on punishment and on remembering those in bonds (Deuteronomy 25:3; Hebrews 13:3). It affirms the sword rightly used (Romans 13:3, 13:4), names unrighteous decrees (Isaiah 10:1, 10:2; Lamentations 3:34, 3:35, 3:36; Exodus 23:6, 23:7; Amos 5:12; Isaiah 42:22), remembers the falsely imprisoned (Genesis 39:20, 39:21; Jeremiah 37:15), humbles the judge (Romans 2:1, 3:23; Luke 18:11), restores the one who turns (Ezekiel 18:21, 18:22; 2 Corinthians 2:7, 2:8; Acts 9:26, 9:27; Philemon 1:11), visits the prisoner (Matthew 25:36, 25:40; Psalms 69:33), proclaims liberty (Isaiah 61:1; Luke 4:18; Isaiah 42:7), seeks the city’s peace (Jeremiah 29:7; Proverbs 14:34; Isaiah 58:6; Proverbs 31:8, 31:9), and walks humbly (Micah 6:8; John 1:29), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn that the Law of Moses put a limit on punishment, so that a brother would stay a brother: "Forty stripes he may give him, and not exceed: lest, if he should exceed, and beat him above these with many stripes, then thy brother should seem vile unto thee." (Deuteronomy 25:3)`,
    `You learn how Jesus counts a visit to a prisoner: "And the King shall answer and say unto them, Verily I say unto you, Inasmuch as ye have done it unto one of the least of these my brethren, ye have done it unto me." (Matthew 25:40)`,
    `You learn that the one who has turned is not to be held to his past forever: "All his transgressions that he hath committed, they shall not be mentioned unto him: in his righteousness that he hath done he shall live." (Ezekiel 18:22)`,
    `You leave with a practice for the week: "Remember them that are in bonds, as bound with them" (Hebrews 13:3)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The Job at Mr. Ray’s Garage',
      body: `This is an openly made-up story. Mr. Ray ran a small auto repair shop and needed a new mechanic. The best application he got came from a man named Darnell, who had learned the trade during five years in prison. Mr. Ray’s nephew told him he was crazy to hire someone with a record. Mr. Ray thought about it for a week. Then he remembered that his own father had gone to prison once, long ago, and had come home to a town where nobody would hire him. Mr. Ray called Darnell and offered him a ninety-day trial. Darnell showed up early every single day. He could hear a bad bearing from across the shop. Within a year he was training the new hires, and customers started asking for him by name. At the shop’s Christmas party, Darnell stood up and thanked Mr. Ray for treating him like a man and not a file. Mr. Ray just pointed to a verse he had taped to the cash register years before: "All his transgressions that he hath committed, they shall not be mentioned unto him: in his righteousness that he hath done he shall live." (Ezekiel 18:22)`,
      verse: 'Ezekiel 18:22',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Chaplain of Kingston',
      body: `This is an openly made-up story, told with respect for the prison chaplains and church volunteers of Kingston, Jamaica, who visit men many others have forgotten. An old chaplain named Pastor Errol visited the same prison every Tuesday for thirty years. One young man, Andre, refused to speak to him for months. He had been sentenced for a crime he swore he did not commit, and he had decided that no one, not even Yahweh, was on his side. Pastor Errol kept coming anyway. He read Andre the story of Joseph, thrown in prison on a false charge, and of Jeremiah, beaten and locked up by the princes of his own city. Slowly Andre began to talk. Years later, after his case was reopened and he was released, Andre found the doors of every employer closed to him. Pastor Errol walked with him from shop to shop until one gave him work. At Pastor Errol’s retirement service, Andre read the verse the chaplain had written for him on the first day: "Naked, and ye clothed me: I was sick, and ye visited me: I was in prison, and ye came unto me." (Matthew 25:36)`,
      verse: 'Matthew 25:36',
    },
  ],
  lesson: `LEST THY BROTHER SHOULD SEEM VILE: THE SENTENCE THAT NEVER ENDS, AND THE YOUNG MAN WHO WAS TURNED AWAY.

WHAT THE WORD SAYS FIRST. The Law of Moses allowed a guilty man to be beaten, and then set a hard limit with a reason: "Forty stripes he may give him, and not exceed: lest, if he should exceed, and beat him above these with many stripes, then thy brother should seem vile unto thee." (Deuteronomy 25:3) Punishment had an end, so that the man would still be seen as a brother. And the letter to the Hebrews tells believers how to think of prisoners: "Remember them that are in bonds, as bound with them; and them which suffer adversity, as being yourselves also in the body." (Hebrews 13:3)

WHAT WAS SENT. The row holds most of a public lecture by Michelle Alexander, a civil rights lawyer and author of The New Jim Crow. She argues that mass incarceration works as a new caste system: people labeled felons can be shut out of jobs, housing, voting and public aid in the same ways African Americans once were, so the old caste has been redesigned rather than ended. She says safe communities come from good schools and good jobs more than guns or prisons, that the drug war was declared and grew while crime rose and fell, and that the courts have closed the door to most claims of racial bias. All the figures she gives are her reported figures. Then she tells the story that changed her. As a young lawyer she turned away a nineteen-year-old with careful notes of police misconduct, because he had a drug felony. He told her she was no better than the police and asked what was to become of him. Months later the officer he had named was charged with planting drugs. Her confession: her great crime had been imagining a path to justice that left out those we view as guilty. The World Issues lesson on the prison-industrial complex already weighs the system; this lesson takes the sentence that never ends and the person behind the record.

THE SWORD IS REAL. The Word does not call punishment wrong. Government has a role from Yahweh against evil: "For rulers are not a terror to good works, but to the evil. Wilt thou then not be afraid of the power? do that which is good, and thou shalt have praise of the same:" (Romans 13:3) "For he is the minister of God to thee for good. But if thou do that which is evil, be afraid; for he beareth not the sword in vain: for he is the minister of God, a revenger to execute wrath upon him that doeth evil." (Romans 13:4) Crime harms real victims, and the lecturer herself begins with grief over young people killed in her city.

BUT THE DECREE CAN BE UNRIGHTEOUS. The same Word condemns laws that crush the poor: "Woe unto them that decree unrighteous decrees, and that write grievousness which they have prescribed;" (Isaiah 10:1) "To turn aside the needy from judgment, and to take away the right from the poor of my people, that widows may be their prey, and that they may rob the fatherless!" (Isaiah 10:2) Jeremiah’s lament names what Yahweh refuses to approve: "To crush under his feet all the prisoners of the earth," (Lamentations 3:34) "To turn aside the right of a man before the face of the most High," (Lamentations 3:35) "To subvert a man in his cause, the Lord approveth not." (Lamentations 3:36) Judges were told plainly: "Thou shalt not wrest the judgment of thy poor in his cause." (Exodus 23:6) "Keep thee far from a false matter; and the innocent and righteous slay thou not: for I will not justify the wicked." (Exodus 23:7) Amos saw courts that failed the poor: "For I know your manifold transgressions and your mighty sins: they afflict the just, they take a bribe, and they turn aside the poor in the gate from their right." (Amos 5:12) And Isaiah described a people shut away with no one to plead for them: "But this is a people robbed and spoiled; they are all of them snared in holes, and they are hid in prison houses: they are for a prey, and none delivereth; for a spoil, and none saith, Restore." (Isaiah 42:22)

THE FALSELY CHARGED. The young man said the drugs were planted on him. The Word knows that story. Joseph was imprisoned on a lie: "And Joseph’s master took him, and put him into the prison, a place where the king’s prisoners were bound: and he was there in the prison." (Genesis 39:20) "But the LORD was with Joseph, and shewed him mercy, and gave him favour in the sight of the keeper of the prison." (Genesis 39:21) Jeremiah was beaten and jailed by his own city’s leaders: "Wherefore the princes were wroth with Jeremiah, and smote him, and put him in prison in the house of Jonathan the scribe: for they had made that the prison." (Jeremiah 37:15) A record is not always the truth.

NO BETTER THAN THE POLICE. The lecturer’s confession is the Word’s too: "Therefore thou art inexcusable, O man, whosoever thou art that judgest: for wherein thou judgest another, thou condemnest thyself; for thou that judgest doest the same things." (Romans 2:1) "For all have sinned, and come short of the glory of God;" (Romans 3:23) The Pharisee’s prayer is the opposite of hers: "The Pharisee stood and prayed thus with himself, God, I thank thee, that I am not as other men are, extortioners, unjust, adulterers, or even as this publican." (Luke 18:11)

THE ONE WHO HAS TURNED. The Word does not hold a turned man to his past forever: "But if the wicked will turn from all his sins that he hath committed, and keep all my statutes, and do that which is lawful and right, he shall surely live, he shall not die." (Ezekiel 18:21) "All his transgressions that he hath committed, they shall not be mentioned unto him: in his righteousness that he hath done he shall live." (Ezekiel 18:22) Paul told a church to restore a man it had disciplined: "So that contrariwise ye ought rather to forgive him, and comfort him, lest perhaps such a one should be swallowed up with overmuch sorrow." (2 Corinthians 2:7) "Wherefore I beseech you that ye would confirm your love toward him." (2 Corinthians 2:8) When the church feared Saul because of his record, one man vouched for him: "And when Saul was come to Jerusalem, he assayed to join himself to the disciples: but they were all afraid of him, and believed not that he was a disciple." (Acts 9:26) "But Barnabas took him, and brought him to the apostles, and declared unto them how he had seen the Lord in the way, and that he had spoken to him, and how he had preached boldly at Damascus in the name of Jesus." (Acts 9:27) Paul wrote of a runaway slave: "Which in time past was to thee unprofitable, but now profitable to thee and to me:" (Philemon 1:11) A sentence that never ends, the young man’s question, what is to become of me, is the opposite of all of these.

I WAS IN PRISON. Jesus put Himself in the prisoner’s place: "Naked, and ye clothed me: I was sick, and ye visited me: I was in prison, and ye came unto me." (Matthew 25:36) "And the King shall answer and say unto them, Verily I say unto you, Inasmuch as ye have done it unto one of the least of these my brethren, ye have done it unto me." (Matthew 25:40) "For the LORD heareth the poor, and despiseth not his prisoners." (Psalms 69:33) His own mission statement names the captives: "The Spirit of the Lord GOD is upon me; because the LORD hath anointed me to preach good tidings unto the meek; he hath sent me to bind up the brokenhearted, to proclaim liberty to the captives, and the opening of the prison to them that are bound;" (Isaiah 61:1) "The Spirit of the Lord is upon me, because he hath anointed me to preach the gospel to the poor; he hath sent me to heal the brokenhearted, to preach deliverance to the captives, and recovering of sight to the blind, to set at liberty them that are bruised," (Luke 4:18) "To open the blind eyes, to bring out the prisoners from the prison, and them that sit in darkness out of the prison house." (Isaiah 42:7)

THE PEACE OF THE CITY. The lecturer says safety grows from schools and work. The exiles were told: "And seek the peace of the city whither I have caused you to be carried away captives, and pray unto the LORD for it: for in the peace thereof shall ye have peace." (Jeremiah 29:7) "Righteousness exalteth a nation: but sin is a reproach to any people." (Proverbs 14:34) "Is not this the fast that I have chosen? to loose the bands of wickedness, to undo the heavy burdens, and to let the oppressed go free, and that ye break every yoke?" (Isaiah 58:6) The church can speak for those who cannot: "Open thy mouth for the dumb in the cause of all such as are appointed to destruction." (Proverbs 31:8) "Open thy mouth, judge righteously, and plead the cause of the poor and needy." (Proverbs 31:9)

THE HEART OF YAHWEH. He hears the prisoner and the victim alike, and He asks the same of us all: "He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?" (Micah 6:8) Jesus is the Lamb of Yahweh and His Eternal Son: "The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world." (John 1:29) He took the punishment that none of us could finish paying.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what should happen after someone has paid for a wrong they did? Listen to the end before you teach, then teach one verse, Hebrews 13:3, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) Children, ask your mom, dad or grandparent about someone they knew who was given a second chance; listen all the way through, then retell it in your own words. Friends, tell a friend about someone you know who is in prison or has come home, ask about theirs, listen to the end, and pray for each other.`,
  levels: {
    child: `LEST THY BROTHER SHOULD SEEM VILE: THE SENTENCE THAT NEVER ENDS, AND THE YOUNG MAN WHO WAS TURNED AWAY. This lesson is about people in prison, and about second chances.

PRISON. When people break the law, sometimes they go to prison. That is a place where they stay for a while. Some people stay a short time. Some stay a long time.

A LAWYER’S STORY. A lawyer named Michelle Alexander gave a talk. She said that when people come home from prison, it is very hard for them. Many places will not let them work or rent a home.

A LIMIT. In the Bible, Yahweh gave a rule about punishment. Even when someone did wrong, the punishment had to stop. He said too much punishment would make it so that "thy brother should seem vile unto thee" (Deuteronomy 25:3) That means people would stop seeing him as a person. Yahweh did not want that.

REMEMBER THEM. The Bible says "Remember them that are in bonds, as bound with them" (Hebrews 13:3) That means think about people in prison, and pray for them.

JESUS CARES. Jesus said that when we visit people in prison, it is like visiting Him. He said "I was in prison, and ye came unto me" (Matthew 25:36)

JOSEPH. In the Bible, Joseph went to prison even though he did nothing wrong. But Yahweh was with Joseph there. "But the LORD was with Joseph" (Genesis 39:21)

EVERYONE NEEDS MERCY. The Bible says "For all have sinned" (Romans 3:23) That means everyone does wrong things. So we should never think we are better than other people.

SECOND CHANCES. Yahweh gives second chances. When someone turns away from wrong, Yahweh says "they shall not be mentioned unto him" (Ezekiel 18:22) That means He does not keep bringing up the bad things.

A NEW FRIEND. Paul used to hurt Christians. Then he met Jesus and changed. At first the church was scared of him. But Barnabas helped them trust Paul. We can be like Barnabas.

WHAT YAHWEH WANTS. "to do justly, and to love mercy, and to walk humbly" (Micah 6:8)

JESUS. Jesus is the Lamb of Yahweh. "Behold the Lamb of God" (John 1:29) He came to set people free.

A PRAYER FOR TODAY. Yahweh, please be with people in prison today. Help families who miss someone. Help me give second chances. Amen.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: why do people need second chances? Listen to the end, then teach one verse, Hebrews 13:3, at bedtime tonight. Kids, ask your mom, dad or grandma about a time someone gave them a second chance. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week one way to be kind to someone who made a mistake, and pray together.`,
    youth: `LEST THY BROTHER SHOULD SEEM VILE: THE SENTENCE THAT NEVER ENDS, AND THE YOUNG MAN WHO WAS TURNED AWAY. What happens to people after prison? This lesson looks at a famous lawyer’s talk about that question, and what the Bible says.

THE TALK. Michelle Alexander is a lawyer who wrote a book called The New Jim Crow. In a talk in Chicago, she said that people who have been in prison are often shut out of jobs, homes and help for the rest of their lives. She said this works like a new way of keeping people down. She also said the number of people in prison grew very fast while crime went up and down. Those are her numbers and her argument.

A LIMIT ON PUNISHMENT. The Bible allowed punishment for wrongdoing, but it set a limit. It said if the punishment went too far, "then thy brother should seem vile unto thee" (Deuteronomy 25:3) The limit kept people from treating a wrongdoer like he was no longer a person.

THE YOUNG MAN. She told a story. When she was a young lawyer, a nineteen-year-old brought her careful notes about police treating people badly. She turned him away because he had a record. He said the police had planted evidence on him. Later, the officer he named was charged with doing exactly that. She said her mistake was thinking justice could leave out people we see as guilty.

NOT ALWAYS GUILTY. Joseph went to prison on a lie. "But the LORD was with Joseph" (Genesis 39:21) A record doesn’t always tell the whole truth.

NO ONE IS BETTER. "For all have sinned" (Romans 3:23) We all need mercy.

A FRESH START. When someone turns from wrong, Yahweh says "they shall not be mentioned unto him" (Ezekiel 18:22) Barnabas helped the church trust Paul after Paul had hurt Christians.

REMEMBER. "Remember them that are in bonds, as bound with them" (Hebrews 13:3) Jesus said "I was in prison, and ye came unto me" (Matthew 25:36)

PUNISHMENT IS STILL REAL. The Bible also says rulers should punish wrong. Crime hurts real people. Mercy doesn’t mean pretending nothing happened.

WHAT YAHWEH REQUIRES. "to do justly, and to love mercy, and to walk humbly with thy God" (Micah 6:8)

JESUS. Jesus is the Lamb of Yahweh: "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29) He came "to preach deliverance to the captives" (Luke 4:18)

WHAT YOU CAN DO. You can pray for people in prison and their families. You can be kind to a classmate whose parent is in prison; they may feel ashamed and alone. You can help your church collect cards or books for people inside. The Bible says "Open thy mouth for the dumb in the cause of all such as are appointed to destruction" (Proverbs 31:8) That means speak up for people who can’t speak up for themselves.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what would you want people to think of you after you made a big mistake? Listen to the end before you answer, then teach one verse, Ezekiel 18:22, at the table. Kids, ask your mom or dad about someone they knew who started over after a hard time; listen all the way through, then say it back in your own words. Friends, tell a friend one way your church could help people coming home from prison, and pray for each other.`,
    teen: `LEST THY BROTHER SHOULD SEEM VILE: THE SENTENCE THAT NEVER ENDS, AND THE YOUNG MAN WHO WAS TURNED AWAY. You may know someone with a record, or know a family that misses someone in prison. This lesson takes on a well-known argument about what a record does to a person, and weighs it by the Word.

THE ARGUMENT. Michelle Alexander, a civil rights lawyer and author of The New Jim Crow, argues that mass incarceration works like a caste system. Once labeled a felon, a person can be legally shut out of jobs, housing, voting and aid for life, the same ways Black Americans once were. She says prisons grew from hundreds of thousands to over two million while crime rose and fell, that drug use is similar across races, and that courts have shut down most bias claims. Every figure is hers. The World Issues course already weighs the prison system itself.

THE LIMIT. The Law of Moses allowed a beating for a crime and capped it at forty stripes, "lest, if he should exceed, and beat him above these with many stripes, then thy brother should seem vile unto thee" (Deuteronomy 25:3) The cap protected the guilty man’s dignity. Punishment that never ends does exactly what that verse forbids.

HER CONFESSION. She turned away a nineteen-year-old with detailed notes on police abuse because he had a drug felony. He said the drugs were planted. Months later the officer he named was charged with planting drugs. She says her great crime was imagining justice that left out the guilty. The Word agrees: "For all have sinned" (Romans 3:23)

THE RECORD ISN’T ALWAYS TRUE. Joseph was jailed on a false charge, "But the LORD was with Joseph" (Genesis 39:21) Jeremiah was beaten and locked up by his own city’s princes.

TURNED AND RESTORED. "All his transgressions that he hath committed, they shall not be mentioned unto him" (Ezekiel 18:22) Barnabas vouched for Saul when the church was afraid of his record.

THE SWORD IS STILL REAL. Romans 13 says government rightly punishes evil. Mercy isn’t pretending crime doesn’t hurt people.

IN BONDS WITH THEM. "Remember them that are in bonds, as bound with them" (Hebrews 13:3) Jesus said "I was in prison, and ye came unto me" (Matthew 25:36)

REQUIRED. "to do justly, and to love mercy, and to walk humbly with thy God" (Micah 6:8)

JESUS. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29) He came "to preach deliverance to the captives" (Luke 4:18)

WHAT THIS ASKS OF YOU. You probably know a classmate with a parent in prison, and you may not know it, because they hide it. Treat them like anyone else. If someone at church or in your family has come home, don’t make their record the first thing you think about them. And if you ever hear someone say people with records deserve whatever they get, remember that Paul had a record too. "Open thy mouth for the dumb in the cause of all such as are appointed to destruction" (Proverbs 31:8)

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: when should a punishment be over? Listen to the end before you weigh in, then teach one verse, Deuteronomy 25:3. Teens, ask your mom or dad whether they know anyone who came home from prison and what helped them; listen all the way through, then put it in your own words. Friends, tell a friend one thing your church could do for people coming home, and pray for each other.`,
    senior: `LEST THY BROTHER SHOULD SEEM VILE: THE SENTENCE THAT NEVER ENDS, AND THE YOUNG MAN WHO WAS TURNED AWAY. Many of us have watched sons, nephews and neighbors go to prison, and watched how hard it was for them to come home. A well-known lecture names that hardship, and we weigh it by the Word.

THE LECTURE. Michelle Alexander, a civil rights lawyer and the author of The New Jim Crow, argues that a criminal record now functions like a caste, permitting discrimination in employment, housing, voting and public aid that the law once permitted against African Americans. She reports that the prison population grew from a few hundred thousand to over two million while crime rose and fell, and that the courts have closed most avenues for claims of racial bias. Every figure is hers. The World Issues course already examines the prison system itself.

THE LIMIT IN THE LAW. Moses set forty stripes as the maximum, "lest, if he should exceed, and beat him above these with many stripes, then thy brother should seem vile unto thee" (Deuteronomy 25:3) The punishment ended so that the man remained a brother. A sentence that follows a man for life does what the Law forbade.

HER CONFESSION. As a young lawyer she turned away a young man with careful notes of police abuse because of his felony; he insisted the evidence had been planted, and months later the officer he named was charged with planting it. She confesses that she had imagined a justice that left out the guilty. The apostle’s word applies to every judge: "For all have sinned" (Romans 3:23)

THE FALSELY HELD. Joseph lay in prison on a lie, "But the LORD was with Joseph" (Genesis 39:21), and Jeremiah was smitten and imprisoned by the princes of Jerusalem.

THE RESTORED. "All his transgressions that he hath committed, they shall not be mentioned unto him" (Ezekiel 18:22) Barnabas took Saul by the hand when the church feared his past, and Paul wrote of Onesimus, once unprofitable and now profitable.

THE SWORD AND MERCY. The ruler bears the sword against evil, and we grieve with the victims of crime. Mercy after the sentence does not deny either.

REMEMBERING THE BOUND. "Remember them that are in bonds, as bound with them" (Hebrews 13:3) Our Savior said "I was in prison, and ye came unto me" (Matthew 25:36)

WHAT IS REQUIRED. "to do justly, and to love mercy, and to walk humbly with thy God" (Micah 6:8)

THE LAMB. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29) He came "to preach deliverance to the captives" (Luke 4:18)

THE CHURCH’S PART. Many congregations have members who came home from prison and found work, family and faith again because someone took a chance on them. Elders can be that someone: an employer who hires, a landlord who rents, a deacon who visits. "Open thy mouth for the dumb in the cause of all such as are appointed to destruction" (Proverbs 31:8)

TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren one open question this week: how should our family treat someone who has paid for a wrong? Listen to the end before you share, then teach one verse, Hebrews 13:3. Children, ask your mom, dad or grandparent about someone in the family or church who came home from prison; listen all the way through, then retell it in your own words. Friends, tell a friend about a ministry to prisoners you could support, and pray for each other.`,
  },
  quiz: {
    questions: [
      {
        q: 'Why did the Law limit a beating to forty stripes, according to Deuteronomy 25:3?',
        options: ['To save time', 'Lest thy brother should seem vile unto thee', 'To make it easier'],
        answer: 1,
        explain:
          '"Forty stripes he may give him, and not exceed: lest, if he should exceed, and beat him above these with many stripes, then thy brother should seem vile unto thee." (Deuteronomy 25:3) Punishment had an end, so a brother stayed a brother.',
      },
      {
        q: 'How does Hebrews 13:3 tell us to remember those in bonds?',
        options: ['As bound with them', 'Not at all', 'Only on holidays'],
        answer: 0,
        explain:
          '"Remember them that are in bonds, as bound with them; and them which suffer adversity, as being yourselves also in the body." (Hebrews 13:3) As if we were in prison beside them.',
      },
      {
        q: 'What does Romans 13:4 say the ruler bears not in vain?',
        options: ['The sword', 'A crown', 'A book'],
        answer: 0,
        explain:
          '"For he is the minister of God to thee for good. But if thou do that which is evil, be afraid; for he beareth not the sword in vain: for he is the minister of God, a revenger to execute wrath upon him that doeth evil." (Romans 13:4) Punishment of evil is real and right.',
      },
      {
        q: 'What does Isaiah 10:1 say about unrighteous decrees?',
        options: ['They are fine', 'Woe unto them that decree them', 'They are rare'],
        answer: 1,
        explain:
          '"Woe unto them that decree unrighteous decrees, and that write grievousness which they have prescribed;" (Isaiah 10:1) Laws can crush the poor.',
      },
      {
        q: 'Where was Joseph put, though he had done no wrong?',
        options: ['In the palace', 'Into the prison', 'Into the field'],
        answer: 1,
        explain:
          '"And Joseph’s master took him, and put him into the prison, a place where the king’s prisoners were bound: and he was there in the prison." (Genesis 39:20) A record is not always the truth.',
      },
      {
        q: 'What does Romans 3:23 say of all people?',
        options: ['Some are better', 'All have sinned', 'None need mercy'],
        answer: 1,
        explain: '"For all have sinned, and come short of the glory of God;" (Romans 3:23) No judge is better than the one judged.',
      },
      {
        q: 'What happens to the transgressions of the one who turns, according to Ezekiel 18:22?',
        options: ['They shall not be mentioned unto him', 'They are listed forever', 'They are doubled'],
        answer: 0,
        explain:
          '"All his transgressions that he hath committed, they shall not be mentioned unto him: in his righteousness that he hath done he shall live." (Ezekiel 18:22) The turned man is not held to his past forever.',
      },
      {
        q: 'Who brought Saul to the apostles when the disciples were afraid of him?',
        options: ['Peter', 'Barnabas', 'Stephen'],
        answer: 1,
        explain:
          '"But Barnabas took him, and brought him to the apostles, and declared unto them how he had seen the Lord in the way, and that he had spoken to him, and how he had preached boldly at Damascus in the name of Jesus." (Acts 9:27) Someone has to vouch for the restored.',
      },
      {
        q: 'What did Jesus say about being in prison, in Matthew 25:36?',
        options: ['I was in prison, and ye came unto me', 'Avoid the prison', 'Prisoners deserve nothing'],
        answer: 0,
        explain:
          '"Naked, and ye clothed me: I was sick, and ye visited me: I was in prison, and ye came unto me." (Matthew 25:36) He counts a visit as done to Him.',
      },
      {
        q: 'What does Micah 6:8 say Yahweh requires?',
        options: ['To do justly, to love mercy, and to walk humbly', 'To punish forever', 'To forget the poor'],
        answer: 0,
        explain:
          '"He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?" (Micah 6:8) Justice and mercy together.',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'Punishment in the Law had an end, so that a brother remained a brother ("To subvert a man in his cause, the Lord approveth not" (Lamentations 3:36)).',
      'A record is not always the truth, and no judge is better than the judged ("Therefore thou art inexcusable, O man, whosoever thou art that judgest: for wherein thou judgest another, thou condemnest thyself; for thou that judgest doest the same things." (Romans 2:1)).',
      'The church remembers the prisoner and restores the one who turns ("Wherefore I beseech you that ye would confirm your love toward him." (2 Corinthians 2:8)).',
    ],
    howToRun:
      'Ten minutes on Deuteronomy 25:3 and Hebrews 13:3; ten on the lecture, every figure named as hers; ten on the sword and unrighteous decrees (Romans 13:3-4; Isaiah 10:1-2; Lamentations 3:34-36; Exodus 23:6-7; Amos 5:12); ten on the falsely charged and the humbled judge (Genesis 39:20-21; Jeremiah 37:15; Romans 2:1, 3:23; Luke 18:11); ten on restoration (Ezekiel 18:21-22; 2 Corinthians 2:7-8; Acts 9:26-27; Philemon 1:11); ten on the prisoner remembered and the city’s peace (Matthew 25:36, 25:40; Isaiah 61:1; Luke 4:18; Jeremiah 29:7; Proverbs 31:8-9); five in prayer for prisoners, victims and families.',
    discussionPrompts: [
      'When should a punishment be over, by the measure of Deuteronomy 25:3?',
      'Whom have you, like the lawyer, left out of your idea of justice?',
      'What could your church do for someone coming home from prison?',
    ],
  },
};
