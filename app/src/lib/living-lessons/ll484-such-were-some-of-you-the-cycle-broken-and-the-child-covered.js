// L484 — Such Were Some of You: the Cycle Broken and the Child Covered (DR-2045).
// From an app lesson row (47c0022a-50c5-4b81-b749-af3c8054464e): machine captions of a public testimony podcast in
// which a woman from Brooklyn tells how Jesus brought her out of abuse, abortion and prostitution, and how she now
// guards her son. The captions were read, not heard; no one is quoted from them; her words are rendered for meaning.
// She is not named in the reader's text, for her dignity; the episode is public.
//
// A REBUILD: the home builder's first version of this row (#3257, L474) closed because two anchors it listed were
// never taught. Here every anchor listed is taught, and the verses she quoted from memory are quoted from the KJV
// (Psalms 11:3; 1 Corinthians 13:4, where the KJV says charity; Proverbs 22:6; Psalms 23).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; of its
// 24 candidates the lesson teaches Joshua 6:25 (Rahab saved alive). The rest come from the Word's own usage on the
// washed and the new creation, the family line and the curse, the body, the many forgiven, life in the womb, love
// that does not seek its own, strength in weakness, the fast, and the confession of the mouth.
//
// NEIGHBORS, NOT REPEATED: L74 (Church Hurt, the Counterfeit Comfort, and the Blood That Bought You Back) teaches
// another woman's testimony of a hidden life and the blood that bought her back; this lesson takes up what is new:
// a family cycle broken and a child guarded. AGE: the child band carries the transferable truth (it was never your
// fault; tell a safe grown-up; Jesus makes new) without the adult content; youth names it gently.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 484;
export const ADDED = '2026-12-18';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. This is a personal testimony; nothing in it is offered as public history. Reported, hers: the events of her life, the voice she heard at the clinic, the fast and the dream, her father’s recovery. Her own readings of spirits in the bloodline and of a controlling spirit are taught only through what the Word says of the family line (Exodus 20:5-6; Ezekiel 18:20; Galatians 3:13), not as doctrine of their own. The stored captions stop at about 44 minutes of the episode. re-review: 2027-03-18.';

export default {
  id: 'll484-such-were-some-of-you-the-cycle-broken-and-the-child-covered',
  title: 'Such Were Some of You: the Cycle Broken and the Child Covered',
  bigIdea: `SUCH WERE SOME OF YOU: THE CYCLE BROKEN AND THE CHILD COVERED. A woman tells how the harm done to her as a little girl grew into a life she hated, and how Jesus brought her out and stopped what was coming for her son. Paul wrote to a church full of people like her: "And such were some of you: but ye are washed, but ye are sanctified, but ye are justified in the name of the Lord Jesus, and by the Spirit of our God." (1 Corinthians 6:11)`,
  inApp: `This week, do four things. Name one thing in your family line you want to stop with you, and give it to Yahweh in prayer ("Christ hath redeemed us from the curse of the law" (Galatians 3:13)). Tell one secret you have been carrying to Yahweh, and if it is safe, to one trusted believer ("If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness." (1 John 1:9)). Pray Psalm 23 over a child you love every night this week ("The LORD is my shepherd; I shall not want." (Psalms 23:1)). And if someone harmed you as a child, hear this plainly: it was not your fault, and He is near ("The LORD is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit." (Psalms 34:18)). Provenance, stated plainly: the row holds machine captions of a public testimony; her story is hers, rendered for meaning.`,
  anchor: {
    ref: '1 Corinthians 6:11; Psalms 11:3; 2 Corinthians 5:17; Isaiah 43:18; Isaiah 43:19; Exodus 20:5; Exodus 20:6; Ezekiel 18:20; Galatians 3:13; Matthew 18:6; Psalms 27:10; Psalms 34:18; 1 Corinthians 6:18; 1 Corinthians 6:19; 1 Corinthians 6:20; Luke 7:47; Luke 7:48; John 8:11; Joshua 6:25; Matthew 21:31; Psalms 139:13; Isaiah 1:18; 1 John 1:9; Romans 8:1; 1 Corinthians 13:4; 1 Corinthians 13:5; Galatians 5:23; 2 Corinthians 12:9; 1 Peter 5:7; Isaiah 58:6; Proverbs 22:6; Psalms 23:1; Psalms 23:4; Psalms 23:6; 1 John 1:7; Revelation 12:11; Romans 10:9; Romans 10:10; Ephesians 5:8; Deuteronomy 6:7',
    theme:
      'The lesson opens on the washed (1 Corinthians 6:11) and a foundation rebuilt (Psalms 11:3; 2 Corinthians 5:17; Isaiah 43:18, 43:19). It weighs the family line by the Word (Exodus 20:5, 20:6; Ezekiel 18:20; Galatians 3:13), says plainly that harm done to a child is the abuser’s sin (Matthew 18:6; Psalms 27:10; Psalms 34:18), and teaches the body as His temple (1 Corinthians 6:18, 6:19, 6:20). It shows the many forgiven (Luke 7:47, 7:48; John 8:11; Joshua 6:25; Matthew 21:31), life in the womb and forgiveness for its loss (Psalms 139:13; Isaiah 1:18; 1 John 1:9; Romans 8:1), love that lets go (1 Corinthians 13:4, 13:5; Galatians 5:23), strength in weakness (2 Corinthians 12:9; 1 Peter 5:7), the fast and the child (Isaiah 58:6; Proverbs 22:6; Psalms 23:1, 23:4, 23:6; 1 John 1:7; Revelation 12:11), and the confession of the mouth (Romans 10:9, 10:10), closing in the light (Ephesians 5:8), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn that no past is too far for His washing: "And such were some of you: but ye are washed" (1 Corinthians 6:11)`,
    `You learn what the Word says about sin that runs in a family, and the One who breaks it: "Christ hath redeemed us from the curse of the law, being made a curse for us" (Galatians 3:13)`,
    `You learn that being strong all the time is not the same as being whole: "My grace is sufficient for thee: for my strength is made perfect in weakness" (2 Corinthians 12:9)`,
    `You leave with a practice for the week: cover a child in prayer every night, because "Train up a child in the way he should go: and when he is old, he will not depart from it." (Proverbs 22:6)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The Night Light and the Psalm',
      body: `This is an openly made-up story. Every night at eight o’clock, Tasha sat on the edge of her son Jaylen’s bed. He was seven, and he always asked for one more glass of water, one more story, one more minute. But there was one thing he never let her skip. Before she turned off the lamp, they said the shepherd psalm together, him loud on the parts he knew, her quiet on the parts he forgot. One night Tasha was exhausted after a double shift and started to leave without it. Jaylen sat straight up and said, Mama, we didn’t do the shepherd. She laughed and sat back down. He asked her why they did it every single night. She told him that her own mother had never prayed with her, and that she had decided a long time ago that he would never go one night without hearing that Yahweh was his Shepherd. Jaylen thought about that and said, so it is like a night light, but for the inside. Tasha hugged him and said that was exactly what it was. Then they began again together: "The LORD is my shepherd; I shall not want." (Psalms 23:1)`,
      verse: 'Psalms 23:1',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Weaver Who Cut the Thread',
      body: `This is an openly made-up story, told with respect for the weavers of Ghana, whose kente cloth carries patterns handed down through families. An old weaver named Akosua had a loom that had belonged to her grandmother and her mother. With it came a pattern: a dark thread woven through every cloth the family made. No one remembered why it was there; everyone simply kept weaving it in. When Akosua became a follower of Jesus, she looked at the dark thread one morning and realized she did not have to pass it on. Her daughter watched, shocked, as she took her knife and cut it from the loom. Her daughter asked whether that was allowed, since it had always been there. Akosua said that what was handed down to her was not the same as what she must hand down. She rewove the cloth with a gold thread where the dark one had been, and she gave the first piece to her granddaughter. She told her that a pattern can run for generations, but it can also stop in one person who gives it to the Lord. Then she told her the verse she had learned at church: "Therefore if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new." (2 Corinthians 5:17)`,
      verse: '2 Corinthians 5:17',
    },
  ],
  lesson: `SUCH WERE SOME OF YOU: THE CYCLE BROKEN AND THE CHILD COVERED.

WHAT THE WORD SAYS FIRST. Paul wrote to a church in Corinth whose members had come out of every kind of sin, and he did not pretend otherwise. He named their past and then named what Jesus had done: "And such were some of you: but ye are washed, but ye are sanctified, but ye are justified in the name of the Lord Jesus, and by the Spirit of our God." (1 Corinthians 6:11)

WHAT WAS SENT. On a testimony podcast, a woman from Brooklyn told her story. She was raised by a single mother; her father was on drugs. A babysitter abused her when she was about four, and as she grew, the harm grew with her into promiscuity, eight abortions, carrying drugs, and years of prostitution. Invited to church again and again, she finally went and ran to the altar. Pregnant a ninth time and not knowing the father, she went to the clinic and heard a voice say not this one, twice, and she ran out. That child is her son, and much of her testimony is about guarding him. The earlier lesson Church Hurt, the Counterfeit Comfort, and the Blood That Bought You Back (L74) teaches another woman’s testimony of a hidden life; this lesson takes up the family cycle broken and the child covered.

WHEN THE FOUNDATIONS ARE BROKEN. She quoted the psalm about foundations: "If the foundations be destroyed, what can the righteous do?" (Psalms 11:3) Her answer was that Yahweh broke up the old foundation and laid a new one. The Word promises exactly that: "Therefore if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new." (2 Corinthians 5:17) "Remember ye not the former things, neither consider the things of old." (Isaiah 43:18) "Behold, I will do a new thing; now it shall spring forth; shall ye not know it? I will even make a way in the wilderness, and rivers in the desert." (Isaiah 43:19)

WHAT RUNS IN FAMILIES, AND WHAT STOPS IT. She traced abuse through her mother’s line and her grandmother’s, and she saw it coming for her son. The Word recognizes that sin runs in families among those who hate Him, and it sets beside it a far larger mercy: "Thou shalt not bow down thyself to them, nor serve them: for I the LORD thy God am a jealous God, visiting the iniquity of the fathers upon the children unto the third and fourth generation of them that hate me;" (Exodus 20:5) "And shewing mercy unto thousands of them that love me, and keep my commandments." (Exodus 20:6) It also says each person answers for his own sin: "The soul that sinneth, it shall die. The son shall not bear the iniquity of the father, neither shall the father bear the iniquity of the son: the righteousness of the righteous shall be upon him, and the wickedness of the wicked shall be upon him." (Ezekiel 18:20) And it names the One who ends the curse: "Christ hath redeemed us from the curse of the law, being made a curse for us: for it is written, Cursed is every one that hangeth on a tree:" (Galatians 3:13) Hear this plainly: what is done to a child is the sin of the one who does it, never the child’s. Jesus said so in the strongest words: "But whoso shall offend one of these little ones which believe in me, it were better for him that a millstone were hanged about his neck, and that he were drowned in the depth of the sea." (Matthew 18:6) When the people who should protect a child do not, "When my father and my mother forsake me, then the LORD will take me up." (Psalms 27:10) "The LORD is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit." (Psalms 34:18)

THE BODY IS HIS TEMPLE. The Word teaches what no one taught her: "Flee fornication. Every sin that a man doeth is without the body; but he that committeth fornication sinneth against his own body." (1 Corinthians 6:18) "What? know ye not that your body is the temple of the Holy Ghost which is in you, which ye have of God, and ye are not your own?" (1 Corinthians 6:19) "For ye are bought with a price: therefore glorify God in your body, and in your spirit, which are God’s." (1 Corinthians 6:20)

THE MANY FORGIVEN. Jesus once let a woman known for her sins wash His feet, and He said: "Wherefore I say unto thee, Her sins, which are many, are forgiven; for she loved much: but to whom little is forgiven, the same loveth little." (Luke 7:47) "And he said unto her, Thy sins are forgiven." (Luke 7:48) To another He said: "She said, No man, Lord. And Jesus said unto her, Neither do I condemn thee: go, and sin no more." (John 8:11) Rahab, who had lived as a harlot, was saved with her whole household: "And Joshua saved Rahab the harlot alive, and her father’s household, and all that she had; and she dwelleth in Israel even unto this day; because she hid the messengers, which Joshua sent to spy out Jericho." (Joshua 6:25) And Jesus warned the religious leaders: "Whether of them twain did the will of his father? They say unto him, The first. Jesus saith unto them, Verily I say unto you, That the publicans and the harlots go into the kingdom of God before you." (Matthew 21:31)

THE CHILDREN NOT BORN. She now calls her abortions the sin of murder, because she knows every child is Yahweh’s work: "For thou hast possessed my reins: thou hast covered me in my mother’s womb." (Psalms 139:13) Some reading this carry the same grief. His word to you is not condemnation but cleansing: "Come now, and let us reason together, saith the LORD: though your sins be as scarlet, they shall be as white as snow; though they be red like crimson, they shall be as wool." (Isaiah 1:18) "If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness." (1 John 1:9) "There is therefore now no condemnation to them which are in Christ Jesus, who walk not after the flesh, but after the Spirit." (Romans 8:1)

LOVE THAT LETS GO. She quoted the love chapter from memory. The KJV reads: "Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up," (1 Corinthians 13:4) "Doth not behave itself unseemly, seeketh not her own, is not easily provoked, thinketh no evil;" (1 Corinthians 13:5) Love that seeks not her own does not control; it prays and releases. That takes the fruit of self-control, which the KJV calls temperance: "Meekness, temperance: against such there is no law." (Galatians 5:23)

STRONG IS NOT THE SAME AS WHOLE. Her mother was strong but could not hold her when she told what happened. Years later Yahweh told her He did not need her strong in that place; He needed her to lay it at His feet. The Word says the same: "And he said unto me, My grace is sufficient for thee: for my strength is made perfect in weakness. Most gladly therefore will I rather glory in my infirmities, that the power of Christ may rest upon me." (2 Corinthians 12:9) "Casting all your care upon him; for he careth for you." (1 Peter 5:7)

THE FAST AND THE CHILD. On a long fast she sought Yahweh for her son, and she came away sure that what was headed for him had been stopped. The Word describes the fast He honors: "Is not this the fast that I have chosen? to loose the bands of wickedness, to undo the heavy burdens, and to let the oppressed go free, and that ye break every yoke?" (Isaiah 58:6) She holds herself responsible for how she raises him: "Train up a child in the way he should go: and when he is old, he will not depart from it." (Proverbs 22:6) Every night she prays the shepherd psalm over him: "The LORD is my shepherd; I shall not want." (Psalms 23:1) "Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me." (Psalms 23:4) "Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the LORD for ever." (Psalms 23:6) She covers him in prayer under the blood of Jesus, and the Word names that blood’s power: "But if we walk in the light, as he is in the light, we have fellowship one with another, and the blood of Jesus Christ his Son cleanseth us from all sin." (1 John 1:7) "And they overcame him by the blood of the Lamb, and by the word of their testimony; and they loved not their lives unto the death." (Revelation 12:11)

CONFESS WITH THE MOUTH. Asked to argue theology, she declined and simply testified that Jesus saved her. The Word gives the way: "That if thou shalt confess with thy mouth the Lord Jesus, and shalt believe in thine heart that God hath raised him from the dead, thou shalt be saved." (Romans 10:9) "For with the heart man believeth unto righteousness; and with the mouth confession is made unto salvation." (Romans 10:10) She then told the truth to everyone her secrets had touched. The washed do not need to hide.

THE HEART OF YAHWEH. Jesus is the Lamb of Yahweh and His Eternal Son, given for the very ones who feel too far gone. Paul’s word to the church is the end of her story and the beginning of anyone’s: "For ye were sometimes darkness, but now are ye light in the Lord: walk as children of light:" (Ephesians 5:8)

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: is there anything you have wanted to tell me but felt scared to? Listen to the end before you speak, then teach one verse, Psalms 23:1, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) Children, ask your mom, dad or grandparent who prayed for them when they were young; listen all the way through, then retell it in your own words. Friends, tell a friend one thing Jesus has made new in you, ask what He is making new in them, listen to the end, and pray for each other.`,
  levels: {
    child: `SUCH WERE SOME OF YOU: THE CYCLE BROKEN AND THE CHILD COVERED. This lesson is about a mom who had a very hard life. Jesus made her new. Now she prays for her son every night.

A HARD START. When she was a little girl, a grown-up hurt her in a way that was very wrong. It was not her fault. When a grown-up hurts a child, it is always the grown-up’s fault. Never the child’s. Jesus said that hurting a child is a very serious thing.

IF SOMEONE HURTS YOU. If anyone ever touches you in a way that feels wrong, or tells you to keep a scary secret, tell a safe grown-up. Tell a parent, a teacher or a pastor. Keep telling until someone helps. Yahweh is close to hurting kids. The Bible says "The LORD is nigh unto them that are of a broken heart" (Psalms 34:18)

LOST FOR A WHILE. As she grew up, she made many choices that hurt her. She felt sad and empty inside. She did not know Jesus yet.

JESUS MADE HER NEW. One day she went to church. She ran to the front and gave her life to Jesus. He forgave everything. The Bible says "but ye are washed" (1 Corinthians 6:11) That means clean, like after a bath. The Bible also says "if any man be in Christ, he is a new creature" (2 Corinthians 5:17) Old things are gone. New things come. Jesus can do that for anyone. No one is too far away for Him.

A BOY TO LOVE. Now she has a son. She loves him very much. She wants him to know Jesus from the start. The Bible says "Train up a child in the way he should go" (Proverbs 22:6)

THE SHEPHERD PRAYER. Every night she prays with her son. They say Psalm 23 together. It starts "The LORD is my shepherd; I shall not want" (Psalms 23:1) A shepherd keeps sheep safe. Jesus keeps us safe like that. You can say this psalm at bedtime too.

IT IS OKAY TO CRY. Some people think they always have to be strong. But Yahweh says we can bring Him our sad feelings. The Bible says "he careth for you" (1 Peter 5:7) You can tell Him anything.

LOVE IS KIND. The Bible tells us what love is like. It says "Charity suffereth long, and is kind" (1 Corinthians 13:4) Charity is an old word for love. Love waits. Love is kind.

A PRAYER FOR TODAY. Jesus, thank You that You make people new. Keep me safe. Help me tell a grown-up if I am ever scared. Be my Shepherd tonight. Amen.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: who are the safe grown-ups you can tell anything? Listen to the end, then teach one verse, Psalms 23:1, at bedtime tonight. Kids, ask your mom, dad or grandma who prayed for them when they were little. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week that Jesus makes people new, and pray together.`,
    youth: `SUCH WERE SOME OF YOU: THE CYCLE BROKEN AND THE CHILD COVERED. This is the story of a woman whose life went very wrong, and how Jesus brought her out. It is also about how she now protects her son.

HER STORY. She grew up in Brooklyn with a single mom. When she was very young, an adult abused her. As a teenager and young woman, the hurt turned into choices that damaged her: many boyfriends, ending pregnancies, carrying drugs, and selling her body for money. Women she knew went missing. She felt like her soul had died. Then someone kept inviting her to church. She finally went, ran to the altar, and gave her life to Jesus.

IT WAS NOT HER FAULT. What happened to her as a child was the abuser’s sin. Jesus spoke strongly about anyone who harms a child. If anyone has ever hurt you, it was not your fault, and you should tell a trusted adult. The Bible says "The LORD is nigh unto them that are of a broken heart" (Psalms 34:18)

WASHED AND NEW. Paul wrote to people with pasts like hers: "And such were some of you: but ye are washed" (1 Corinthians 6:11) And "if any man be in Christ, he is a new creature" (2 Corinthians 5:17)

FAMILY PATTERNS. She saw abuse in her mom’s family and her grandmother’s. She did not want it to reach her son. The Bible says each person answers for their own sin, and that "Christ hath redeemed us from the curse of the law" (Galatians 3:13) A pattern can stop with one person who gives it to Jesus. Think about your own family. Maybe there is anger, or drinking, or yelling, or leaving. You do not have to repeat it. Jesus can make you the place where it stops, and the Bible promises "And shewing mercy unto thousands of them that love me" (Exodus 20:6)

YOUR BODY MATTERS. Nobody taught her that her body belonged to Yahweh. The Bible says "your body is the temple of the Holy Ghost" (1 Corinthians 6:19) That is why the Bible tells us to save sex for marriage.

NOBODY IS TOO FAR. She thought she was too far gone. But Jesus forgave a woman with many sins and said "Thy sins are forgiven" (Luke 7:48) Rahab, a woman with a bad reputation, was saved and became part of Jesus’ family line. No one is too far for Jesus. That includes you, and it includes the friend you have given up on.

LOVE DOES NOT CONTROL. She quoted the love chapter. In the King James Bible it says "Charity suffereth long, and is kind" (1 Corinthians 13:4) Real love does not try to control people. It prays for them and trusts Yahweh.

BEING STRONG VS. BEING HONEST. Her mom was always strong, but she never hugged her when she needed it. Later Yahweh showed her that she could be weak with Him. The Bible says "my strength is made perfect in weakness" (2 Corinthians 12:9)

PRAYING FOR HER SON. She raises her son on purpose: "Train up a child in the way he should go" (Proverbs 22:6) Every night they pray Psalm 23: "The LORD is my shepherd; I shall not want" (Psalms 23:1)

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: is there anything you have been scared to tell me? Listen to the end before you answer, then teach one verse, Psalms 23:1, at the table. Kids, ask your mom or dad about a time Jesus changed something in our family; listen all the way through, then say it back in your own words. Friends, tell a friend one thing Jesus has made new in you, and pray for each other.`,
    teen: `SUCH WERE SOME OF YOU: THE CYCLE BROKEN AND THE CHILD COVERED. Some testimonies are hard to hear. This one is about abuse, abortion and prostitution, and about a woman Jesus pulled all the way out. It’s also about how she’s making sure the cycle stops before it reaches her son.

WHAT HAPPENED. She grew up in Brooklyn. A babysitter molested her when she was about four. Nobody dealt with it, and the damage grew. By her twenties she had had eight abortions, carried drugs, and worked for years in prostitution while holding a school job by day. Women she knew were killed. She says her soul felt dead. Then someone kept inviting her to church, and one day she went and ran to the altar.

NOT YOUR FAULT. Abuse is always the abuser’s sin. Jesus said it would be better for someone to be thrown into the sea with a millstone than to harm a child who trusts Him. If something like this has happened to you, it wasn’t your fault, and telling a safe adult is brave, not betrayal. "The LORD is nigh unto them that are of a broken heart" (Psalms 34:18)

WASHED. Paul wrote to a church full of people with messy pasts: "And such were some of you: but ye are washed" (1 Corinthians 6:11) He didn’t pretend their past didn’t happen. He said it no longer defines them. "if any man be in Christ, he is a new creature" (2 Corinthians 5:17)

BREAKING THE CYCLE. She traced abuse through three generations of women in her family. The Bible recognizes patterns like that, but it also says each person answers for their own choices, and "Christ hath redeemed us from the curse of the law" (Galatians 3:13) A cycle can end with you. That might mean the anger in your house, the addiction in your uncle, or the silence everyone keeps about what happened. You don’t have to carry it forward. You can be the first one in your family to bring it into the light, and that takes more courage than staying quiet ever did.

YOUR BODY IS NOT A PRODUCT. "your body is the temple of the Holy Ghost" (1 Corinthians 6:19) Culture treats bodies as things to use or sell. The Word says yours was bought with a price.

THE BABIES. She now says her abortions were wrong because every child is made by Yahweh. If you or someone you love carries that grief, the Word offers cleansing, not condemnation: "though your sins be as scarlet, they shall be as white as snow" (Isaiah 1:18) Jesus once told a woman everyone else had condemned that He did not condemn her either, and that she could go and live differently.

LOVE THAT LETS GO. "Charity suffereth long, and is kind" (1 Corinthians 13:4) She learned that love doesn’t control people. It prays and releases them.

STRONG ISN’T WHOLE. Her mom was tough but couldn’t comfort her. Yahweh told her He didn’t need her tough; He needed her honest. "my strength is made perfect in weakness" (2 Corinthians 12:9)

COVERING HER SON. She raises him on purpose, "Train up a child in the way he should go" (Proverbs 22:6) and they pray Psalm 23 every night: "The LORD is my shepherd; I shall not want" (Psalms 23:1)

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: is there anything you’ve carried alone that you want help with? Listen to the end before you weigh in, then teach one verse, Psalms 23:1. Teens, ask your mom or dad what pattern in our family they hope stops with them; listen all the way through, then put it in your own words. Friends, tell a friend one thing Jesus has made new in you, and pray for each other.`,
    senior: `SUCH WERE SOME OF YOU: THE CYCLE BROKEN AND THE CHILD COVERED. Many of us have watched patterns pass down through our families, some of them good and some of them grievous. This testimony is about a grievous one, and about the grace that stopped it.

HER TESTIMONY. A woman raised in Brooklyn was abused as a small child, and the harm, unaddressed, grew with her into a life of promiscuity, abortions, drug running and prostitution, carried on in secret while she worked in a school. Women around her disappeared. At last she accepted a church’s repeated invitation and ran to the altar. Pregnant again soon after, she went to a clinic, heard the Lord say not this one, and left. That son is now the center of her prayers.

THE ABUSER’S SIN. It must be said plainly: what is done to a child is the sin of the one who does it. Our Lord’s words on this are among His sternest. Many of our generation were taught to keep such things quiet; the Word teaches us to protect the little ones and to comfort them: "The LORD is nigh unto them that are of a broken heart" (Psalms 34:18)

WASHED. Paul named the Corinthians’ past without flinching and then named their cleansing: "And such were some of you: but ye are washed" (1 Corinthians 6:11) The same grace reaches anyone: "if any man be in Christ, he is a new creature" (2 Corinthians 5:17)

THE FAMILY LINE. She traced the abuse through her mother and grandmother. The Word acknowledges such patterns and sets them under a far greater mercy, and it declares that "Christ hath redeemed us from the curse of the law" (Galatians 3:13) Grandparents are often the very ones placed to see a pattern and to pray it to an end. You have seen what three generations look like in your own family; you know which sorrows repeated and which faithfulness held. That long view is a gift to bring to prayer, and to share, gently and in season, with the young.

THE BODY AND THE BABIES. She learned that her body was "the temple of the Holy Ghost" (1 Corinthians 6:19) She now grieves her abortions as the taking of lives Yahweh formed. Some of us carry that grief too, sometimes for fifty years and more, never spoken aloud; His answer is cleansing, never contempt: "If we confess our sins, he is faithful and just to forgive us our sins" (1 John 1:9)

LOVE, STRENGTH AND RELEASE. Her mother was strong but could not hold her. She learned that "Charity suffereth long, and is kind" (1 Corinthians 13:4) and that love releases rather than controls. And she learned that Yahweh did not need her strong but surrendered: "my strength is made perfect in weakness" (2 Corinthians 12:9)

COVERING THE NEXT GENERATION. She raises her son with intent: "Train up a child in the way he should go" (Proverbs 22:6) Each night they pray together: "The LORD is my shepherd; I shall not want" (Psalms 23:1) Many of us can take up that same nightly practice for grandchildren, by name.

TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren one open question this week: is there anything you have carried alone that we could pray about together? Listen to the end before you share, then teach one verse, Psalms 23:1. Children, ask your mom, dad or grandparent which pattern in our family they have prayed to see end; listen all the way through, then retell it in your own words. Friends, tell a friend one thing Jesus has made new in you, ask what He is making new in them, and pray for each other.`,
  },
  quiz: {
    questions: [
      {
        q: 'What did Paul tell the Corinthians about their past?',
        options: ['That it could never be forgiven', 'That such were some of them, but they were washed', 'That it did not matter'],
        answer: 1,
        explain:
          '"And such were some of you: but ye are washed, but ye are sanctified, but ye are justified in the name of the Lord Jesus, and by the Spirit of our God." (1 Corinthians 6:11) Paul named their past and then named their washing, sanctifying and justifying in Jesus.',
      },
      {
        q: 'What question does Psalms 11:3 ask?',
        options: ['If the foundations be destroyed, what can the righteous do?', 'Who shall ascend the hill?', 'Why art thou cast down?'],
        answer: 0,
        explain:
          '"If the foundations be destroyed, what can the righteous do?" (Psalms 11:3) She quoted it from memory; her answer was that Yahweh laid a new foundation.',
      },
      {
        q: 'According to Ezekiel 18:20, whose iniquity does a son bear?',
        options: ['His father’s', 'His grandfather’s', 'Not his father’s; each answers for his own'],
        answer: 2,
        explain:
          '"The soul that sinneth, it shall die. The son shall not bear the iniquity of the father, neither shall the father bear the iniquity of the son: the righteousness of the righteous shall be upon him, and the wickedness of the wicked shall be upon him." (Ezekiel 18:20) Each soul answers for its own sin, which is why a cycle can stop in one person.',
      },
      {
        q: 'Whose sin is the harm done to a child?',
        options: ['The child’s', 'The one who does the harm', 'No one’s'],
        answer: 1,
        explain:
          '"But whoso shall offend one of these little ones which believe in me, it were better for him that a millstone were hanged about his neck, and that he were drowned in the depth of the sea." (Matthew 18:6) Jesus gave His sternest warning to anyone who harms a little one; the child bears no blame.',
      },
      {
        q: 'What does Paul call the believer’s body?',
        options: ['A temple of the Holy Ghost', 'A prison', 'A possession to sell'],
        answer: 0,
        explain:
          '"What? know ye not that your body is the temple of the Holy Ghost which is in you, which ye have of God, and ye are not your own?" (1 Corinthians 6:19) The body is His temple, bought with a price.',
      },
      {
        q: 'Why did Jesus say the woman who washed His feet loved much?',
        options: ['Because she was rich', 'Because her many sins were forgiven', 'Because she was a leader'],
        answer: 1,
        explain:
          '"Wherefore I say unto thee, Her sins, which are many, are forgiven; for she loved much: but to whom little is forgiven, the same loveth little." (Luke 7:47) Much forgiveness brings much love; no past is too heavy for Him.',
      },
      {
        q: 'What word does the KJV use in 1 Corinthians 13:4 where modern readers say love?',
        options: ['Charity', 'Kindness', 'Mercy'],
        answer: 0,
        explain:
          '"Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up," (1 Corinthians 13:4) The KJV says charity, which suffers long and is kind.',
      },
      {
        q: 'Where is the Lord’s strength made perfect?',
        options: ['In our control', 'In weakness', 'In always being tough'],
        answer: 1,
        explain:
          '"And he said unto me, My grace is sufficient for thee: for my strength is made perfect in weakness. Most gladly therefore will I rather glory in my infirmities, that the power of Christ may rest upon me." (2 Corinthians 12:9) His grace is sufficient; she learned to lay her hurt at His feet.',
      },
      {
        q: 'What does Proverbs 22:6 say about training a child?',
        options: ['That it does not matter', 'Train him in the way he should go, and when old he will not depart', 'That only teachers can do it'],
        answer: 1,
        explain:
          '"Train up a child in the way he should go: and when he is old, he will not depart from it." (Proverbs 22:6) The KJV wording she held to as she raises her son.',
      },
      {
        q: 'How does Romans 10:9 say a person is saved?',
        options: ['By being strong enough', 'By confessing Jesus as Lord and believing He was raised', 'By keeping their past hidden'],
        answer: 1,
        explain:
          '"That if thou shalt confess with thy mouth the Lord Jesus, and shalt believe in thine heart that God hath raised him from the dead, thou shalt be saved." (Romans 10:9) Confession with the mouth and belief in the heart, as she testified.',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'Name abuse plainly as the abuser’s sin, and make sure every listener knows whom to tell ("When my father and my mother forsake me, then the LORD will take me up." (Psalms 27:10)).',
      'A family pattern can end in one person who gives it to Jesus ("And shewing mercy unto thousands of them that love me" (Exodus 20:6)).',
      'Grace is for the ones who feel farthest away ("the publicans and the harlots go into the kingdom of God before you" (Matthew 21:31)).',
    ],
    howToRun:
      'Ten minutes on 1 Corinthians 6:11; ten on her story, told gently; fifteen on the family line (Exodus 20:5-6; Ezekiel 18:20; Galatians 3:13), naming abuse as the abuser’s sin and naming local help; fifteen on the many forgiven (Luke 7:47-48; John 8:11; Joshua 6:25); ten on love that releases and strength in weakness; ten praying Psalm 23 aloud together for the children in the room’s lives. Have a pastor or counselor available for anyone who needs to talk afterward.',
    discussionPrompts: [
      'What pattern in your family do you want to stop with you?',
      'Why is it so hard to be vulnerable with Yahweh when we have always had to be strong?',
      'How can our church make it easier for someone carrying a secret to come forward?',
    ],
  },
};
