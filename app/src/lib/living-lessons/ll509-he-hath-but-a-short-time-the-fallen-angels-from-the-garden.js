// L509 — He Hath but a Short Time: the Fallen Angels From the Garden to the Last Page, and a Tesla Story Told as a Story (DR-2078).
// From an app lesson row (510427f9-86ba-459d-8b17-0a92bb973ee3): machine captions of a narrated faith-storytelling video
// telling how Nikola Tesla explained the fallen angels to a Colorado ranch wife in 1899. By the narrator's own closing
// words, the ranch wife, her grandson and the pencilled word are the device that joins the record; the lesson teaches
// that family as a story and never as history, and teaches the fallen angels from the Word itself.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; of its
// 24 candidates the lesson teaches Ephesians 6:12, Luke 10:18, 2 Kings 6:17, Revelation 12:7, 12:9, 12:10 and Luke 10:20.
// The rest come from the Word's own usage: the serpent and the first promise (Genesis 3:1, 3:4, 3:15), the accuser on a
// leash (Job 1:8, 1:12, 1:22), the prayer heard and withstood (Daniel 10:12, 10:13, 10:19), the fall by pride (Isaiah 14:4,
// 14:12-15; Ezekiel 28:12-15, 28:17; 1 Timothy 3:6), the disguise (2 Corinthians 11:14), the war lost (Revelation 12:8,
// 12:11, 12:12), the victory of the cross (Colossians 2:15; Hebrews 2:14; 1 John 3:8; John 12:31), and the end
// (Romans 16:20; Revelation 20:10).
//
// ONE TEACHING, ONE LESSON (DR-0610): L493 (See Thou Do It Not: the Nine-Rank Angel Chart Tested by the Word) tests
// angel teaching by the Word, and L495 (They Overcame Him by the Blood of the Lamb) teaches Revelation 12 and the enemy
// who must ask leave; both are named and neither is re-taught. This lesson's own ground is the thread the video draws:
// one war from Genesis 3:15 to the last page, Daniel's delayed answer, and the short time the Word gives the adversary.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 509;
export const ADDED = '2026-12-19';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. Documented: Tesla built and ran an experimental station at Colorado Springs in 1899; the dust storm of 14 April 1935 is remembered as Black Sunday; lightning is an electrical discharge. Reported, the narrator’s, with no source given: the town generator burning out, the static on fences in the dust storms, and Tesla’s conversation itself. Unverified and, by the narrator’s own closing words, a connecting device: the ranch wife, her grandson, the colt, the pencilled word and every word put in Tesla’s mouth, including the opening saying attributed to him, which no source is given for. The narrator’s twenty days for Daniel are one and twenty in the Word (Daniel 10:13). A book promotion is omitted. re-review: 2027-03-19.';

export default {
  id: 'll509-he-hath-but-a-short-time-the-fallen-angels-from-the-garden',
  title: 'He Hath but a Short Time: the Fallen Angels From the Garden to the Last Page, and a Tesla Story Told as a Story',
  bigIdea: `HE HATH BUT A SHORT TIME: THE FALLEN ANGELS FROM THE GARDEN TO THE LAST PAGE, AND A TESLA STORY TOLD AS A STORY. A storytelling video imagines the inventor Nikola Tesla explaining the fallen angels to a ranch wife in 1899, and by the narrator's own closing words the family in it is the thread that ties the story together, not a record. The fallen angels are taught here from the Word itself, which tells of one war declared in the garden and finished on the last page: "And I will put enmity between thee and the woman, and between thy seed and her seed; it shall bruise thy head, and thou shalt bruise his heel." (Genesis 3:15) And the Word says plainly how much time the enemy has left: "Therefore rejoice, ye heavens, and ye that dwell in them. Woe to the inhabiters of the earth and of the sea! for the devil is come down unto you, having great wrath, because he knoweth that he hath but a short time." (Revelation 12:12)`,
  inApp: `This week, do four things. Read the first promise slowly ("And I will put enmity between thee and the woman, and between thy seed and her seed; it shall bruise thy head, and thou shalt bruise his heel." (Genesis 3:15)). Name the real enemy when anger rises at a neighbor ("For we wrestle not against flesh and blood, but against principalities, against powers, against the rulers of the darkness of this world, against spiritual wickedness in high places." (Ephesians 6:12)). Keep praying when the answer seems slow ("Then said he unto me, Fear not, Daniel: for from the first day that thou didst set thine heart to understand, and to chasten thyself before thy God, thy words were heard, and I am come for thy words." (Daniel 10:12)). And rejoice in the right thing ("Notwithstanding in this rejoice not, that the spirits are subject unto you; but rather rejoice, because your names are written in heaven." (Luke 10:20)). Provenance, stated plainly: the row holds machine captions of a public storytelling video; Tesla’s 1899 station and the 1935 dust storm are on the record, while the ranch family and every word put in Tesla’s mouth are, by the narrator’s own words, a story.`,
  anchor: {
    ref: 'Revelation 12:12; Genesis 3:15; Genesis 3:1; Genesis 3:4; Revelation 12:9; Job 1:8; Job 1:12; Job 1:22; Daniel 10:12; Daniel 10:13; Daniel 10:19; Ephesians 6:12; 2 Kings 6:16; 2 Kings 6:17; Isaiah 14:4; Isaiah 14:12; Isaiah 14:13; Isaiah 14:14; Isaiah 14:15; Ezekiel 28:12; Ezekiel 28:13; Ezekiel 28:15; Ezekiel 28:17; 1 Timothy 3:6; 2 Corinthians 11:14; Revelation 12:7; Revelation 12:8; Revelation 12:10; Revelation 12:11; Luke 10:17; Luke 10:18; Luke 10:19; Luke 10:20; Colossians 2:15; Hebrews 2:14; 1 John 3:8; John 12:31; Romans 16:20; Revelation 20:10; 1 John 4:4; James 4:7; John 1:29; Deuteronomy 6:7',
    theme:
      'The lesson opens on the first promise and the short time (Genesis 3:15; Revelation 12:12). It traces the serpent from the garden to his naming (Genesis 3:1, 3:4; Revelation 12:9), the accuser who must ask leave (Job 1:8, 1:12, 1:22), the prayer heard on the first day and withstood (Daniel 10:12, 10:13, 10:19), the real enemy (Ephesians 6:12; 2 Kings 6:16, 6:17), the fall by pride (Isaiah 14:4, 14:12, 14:13, 14:14, 14:15; Ezekiel 28:12, 28:13, 28:15, 28:17; 1 Timothy 3:6), the disguise (2 Corinthians 11:14), the war in heaven (Revelation 12:7, 12:8, 12:10, 12:11), the fall like lightning (Luke 10:17, 10:18, 10:19, 10:20), the victory of the cross (Colossians 2:15; Hebrews 2:14; 1 John 3:8; John 12:31), the end (Romans 16:20; Revelation 20:10), and the believer’s footing (1 John 4:4; James 4:7; John 1:29), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn the thread the Word itself draws from the garden to the last page: "And I will put enmity between thee and the woman, and between thy seed and her seed; it shall bruise thy head, and thou shalt bruise his heel." (Genesis 3:15)`,
    `You learn why the Word says the enemy's time is short: "Therefore rejoice, ye heavens, and ye that dwell in them. Woe to the inhabiters of the earth and of the sea! for the devil is come down unto you, having great wrath, because he knoweth that he hath but a short time." (Revelation 12:12)`,
    `You learn who the real enemy is, and who is not: "For we wrestle not against flesh and blood, but against principalities, against powers, against the rulers of the darkness of this world, against spiritual wickedness in high places." (Ephesians 6:12)`,
    `You learn to tell a good story from the record, and to stand on the Word: "Ye are of God, little children, and have overcome them: because greater is he that is in you, than he that is in the world." (1 John 4:4)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'Counting the Thunder in Kansas',
      body: `This is an openly made-up story. Six-year-old Micah was afraid of thunderstorms, and one summer night a big one rolled across the Kansas wheat while he was staying at his grandpa's farmhouse. Grandpa did not tell him to stop being scared. He pulled two chairs up to the window and said they would play a game. When the lightning flashed, they would count slowly until the thunder came. One, two, three, four, five, six. Boom. The next flash: one, two, three, four, five, six, seven, eight, nine. Boom, softer. Grandpa explained that the longer the count, the farther away the storm was, and that every flash was over in less than a blink. By the time the count reached twenty, Micah was yawning. Before bed, Grandpa told him that the Bible says the One who lives in us is bigger than anything in the dark, and he read it from his old Bible: "Ye are of God, little children, and have overcome them: because greater is he that is in you, than he that is in the world." (1 John 4:4)`,
      verse: '1 John 4:4',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Seawall at Tacloban',
      body: `This is an openly made-up story, told with respect for the fishing families of the Philippines, who have weathered great typhoons. When a storm warning came to a coastal town, Lola Remedios gathered her grandchildren in the concrete chapel on the hill while the wind screamed over the seawall. Her grandson Paolo, twelve, was angry. He blamed the officials, the neighbors who had not left, the boat owners. Lola let him speak, and then she told him the anger was aimed at the wrong place; the neighbors were frightened people, like them. She prayed the prayer of Elisha over the children, that their eyes would be opened to see that Yahweh's help was nearer than the storm. In the morning the town was broken, and the families on the hill were alive. Paolo carried water to the very neighbors he had blamed. Lola wrote a verse inside the chapel door: "And he answered, Fear not: for they that be with us are more than they that be with them." (2 Kings 6:16)`,
      verse: '2 Kings 6:16',
    },
  ],
  lesson: `HE HATH BUT A SHORT TIME: THE FALLEN ANGELS FROM THE GARDEN TO THE LAST PAGE, AND A TESLA STORY TOLD AS A STORY.

WHAT THE WORD SAYS FIRST. On the third page of the Bible, Yahweh declared war on the serpent and promised the outcome: "And I will put enmity between thee and the woman, and between thy seed and her seed; it shall bruise thy head, and thou shalt bruise his heel." (Genesis 3:15) And near the last page, the Word tells how much time the enemy has left: "Therefore rejoice, ye heavens, and ye that dwell in them. Woe to the inhabiters of the earth and of the sea! for the devil is come down unto you, having great wrath, because he knoweth that he hath but a short time." (Revelation 12:12) This lesson stands between those two verses.

WHAT WAS SENT. A narrated storytelling video tells of the summer of 1899, when the inventor Nikola Tesla ran his lightning experiments near Colorado Springs. In the story, a ranch wife rides up to tell him his lightning is the devil's work, because his thunder had frightened her horses through a wire fence. Tesla, as the story tells it, apologizes, asks her to sit, and walks her through the fallen angels in her own Bible. Thirty-six years later, during the great dust storm of April 1935, she shows the same Bible to her grandson. The narrator says at the end that Tesla's station, the 1899 lightning and the 1935 storm are on the record, while the grandmother, the grandson and the pencilled word are how the account joins them in one family. So the family is the narrator's storytelling device, and the words put in Tesla's mouth come with no source; the opening saying credited to him comes with none either. We take the story as a story, and the teaching from the Word.

THE SERPENT AND THE FIRST PROMISE. The video asks why there is a talking snake on the third page. The Word shows the serpent's method: "Now the serpent was more subtil than any beast of the field which the LORD God had made. And he said unto the woman, Yea, hath God said, Ye shall not eat of every tree of the garden?" (Genesis 3:1) His first move was a question that planted doubt, and his second was a flat denial: "And the serpent said unto the woman, Ye shall not surely die:" (Genesis 3:4) Revelation names him at last: "And the great dragon was cast out, that old serpent, called the devil, and satan, which deceiveth the whole world: he was cast out into the earth, and his angels were cast out with him." (Revelation 12:9) Between the garden and that naming runs one war, and the first promise already told who would win: the seed of the woman would crush the serpent's head.

THE ACCUSER ON A LEASH. The video uses Job to show that trouble can begin in a place we never see. The Word says so: "And the LORD said unto satan, Hast thou considered my servant Job, that there is none like him in the earth, a perfect and an upright man, one that feareth God, and escheweth evil?" (Job 1:8) And it shows the limit: "And the LORD said unto satan, Behold, all that he hath is in thy power; only upon himself put not forth thine hand. So satan went forth from the presence of the LORD." (Job 1:12) The accuser could go only as far as he was allowed. Job never saw that conversation, and yet "In all this Job sinned not, nor charged God foolishly." (Job 1:22) L495 has taught the enemy who must ask leave; here we simply note that suffering is not proof that Yahweh has let go.

THE PRAYER HEARD ON THE FIRST DAY. The video pairs Job with Daniel, and the pairing is a good one. Daniel prayed and fasted, and the answer came late. The messenger explained: "Then said he unto me, Fear not, Daniel: for from the first day that thou didst set thine heart to understand, and to chasten thyself before thy God, thy words were heard, and I am come for thy words." (Daniel 10:12) "But the prince of the kingdom of Persia withstood me one and twenty days: but, lo, Michael, one of the chief princes, came to help me; and I remained there with the kings of Persia." (Daniel 10:13) The narrator says twenty days; the Word says one and twenty. The point stands: the prayer was heard on the first day, and the answer was on the road. And the messenger's word to Daniel is a word for every tired intercessor: "And said, O man greatly beloved, fear not: peace be unto thee, be strong, yea, be strong. And when he had spoken unto me, I was strengthened, and said, Let my lord speak; for thou hast strengthened me." (Daniel 10:19)

THE REAL ENEMY. In the story, neighbors in 1935 blamed the government or the farmers, and the grandmother pointed to the true fight: "For we wrestle not against flesh and blood, but against principalities, against powers, against the rulers of the darkness of this world, against spiritual wickedness in high places." (Ephesians 6:12) That verse does not make people innocent of their deeds; it tells us not to make neighbors into the enemy. In the story she prayed Elisha's prayer over the boy, and the Word records it: "And he answered, Fear not: for they that be with us are more than they that be with them." (2 Kings 6:16) "And Elisha prayed, and said, LORD, I pray thee, open his eyes, that he may see. And the LORD opened the eyes of the young man; and he saw: and, behold, the mountain was full of horses and chariots of fire round about Elisha." (2 Kings 6:17)

HOW THE FALL BEGAN. The video counts five sayings in Isaiah 14 that begin with I will. The prophecy is addressed first to an earthly king: "That thou shalt take up this proverb against the king of Babylon, and say, How hath the oppressor ceased! the golden city ceased!" (Isaiah 14:4) Yet its words reach past any king to the one behind him: "How art thou fallen from heaven, O lucifer, son of the morning! how art thou cut down to the ground, which didst weaken the nations!" (Isaiah 14:12) "For thou hast said in thine heart, I will ascend into heaven, I will exalt my throne above the stars of God: I will sit also upon the mount of the congregation, in the sides of the north:" (Isaiah 14:13) "I will ascend above the heights of the clouds; I will be like the most High." (Isaiah 14:14) "Yet thou shalt be brought down to hell, to the sides of the pit." (Isaiah 14:15) Ezekiel's lament over the king of Tyrus does the same: "Son of man, take up a lamentation upon the king of Tyrus, and say unto him, Thus saith the Lord GOD; Thou sealest up the sum, full of wisdom, and perfect in beauty." (Ezekiel 28:12) "Thou hast been in Eden the garden of God; every precious stone was thy covering, the sardius, topaz, and the diamond, the beryl, the onyx, and the jasper, the sapphire, the emerald, and the carbuncle, and gold: the workmanship of thy tabrets and of thy pipes was prepared in thee in the day that thou wast created." (Ezekiel 28:13) No earthly king walked in Eden as a covering cherub. "Thou wast perfect in thy ways from the day that thou wast created, till iniquity was found in thee." (Ezekiel 28:15) "Thine heart was lifted up because of thy beauty, thou hast corrupted thy wisdom by reason of thy brightness: I will cast thee to the ground, I will lay thee before kings, that they may behold thee." (Ezekiel 28:17) The Word names the sin plainly elsewhere, warning that a proud man may "fall into the condemnation of the devil" (1 Timothy 3:6) (1 Timothy 3:6) Pride was the first fall, and it was the very offer made in the garden: to be as gods.

THE DISGUISE. The enemy does not come looking like an enemy: "And no marvel; for satan himself is transformed into an angel of light." (2 Corinthians 11:14) That is why the Word, not appearance, is the test.

THE WAR IN HEAVEN. "And there was war in heaven: Michael and his angels fought against the dragon; and the dragon fought and his angels," (Revelation 12:7) "And prevailed not; neither was their place found any more in heaven." (Revelation 12:8) "And I heard a loud voice saying in heaven, Now is come salvation, and strength, and the kingdom of our God, and the power of his Christ: for the accuser of our brethren is cast down, which accused them before our God day and night." (Revelation 12:10) And the victory belongs to the Lamb: "And they overcame him by the blood of the Lamb, and by the word of their testimony; and they loved not their lives unto the death." (Revelation 12:11) L493 has tested the popular angel charts by the Word, and that lesson stands; here we keep to what the text says.

AS LIGHTNING FALL. When the seventy came back rejoicing, "And the seventy returned again with joy, saying, Lord, even the devils are subject unto us through thy name." (Luke 10:17) Jesus answered: "And he said unto them, I beheld satan as lightning fall from heaven." (Luke 10:18) "Behold, I give unto you power to tread on serpents and scorpions, and over all the power of the enemy: and nothing shall by any means hurt you." (Luke 10:19) The video, through Tesla, asks what lightning is and answers that it is a discharge: power running out and going to ground. That part is true of lightning; it is an electrical discharge, and it is over in an instant. The video uses it as a picture, and the Word itself gives the meaning the picture points toward: the enemy's time is short, as Revelation 12:12 says. Then Jesus turned the disciples away from power toward their names: "Notwithstanding in this rejoice not, that the spirits are subject unto you; but rather rejoice, because your names are written in heaven." (Luke 10:20)

THE CROSS SETTLED IT. The war is real, but its outcome is not in doubt. "And having spoiled principalities and powers, he made a shew of them openly, triumphing over them in it." (Colossians 2:15) "Forasmuch then as the children are partakers of flesh and blood, he also himself likewise took part of the same; that through death he might destroy him that had the power of death, that is, the devil;" (Hebrews 2:14) "He that committeth sin is of the devil; for the devil sinneth from the beginning. For this purpose the Son of God was manifested, that he might destroy the works of the devil." (1 John 3:8) Jesus said before the cross: "Now is the judgment of this world: now shall the prince of this world be cast out." (John 12:31)

THE END OF THE STORY. Paul promised: "And the God of peace shall bruise satan under your feet shortly. The grace of our Lord Jesus Christ be with you. Amen." (Romans 16:20) And the last pages close the account: "And the devil that deceived them was cast into the lake of fire and brimstone, where the beast and the false prophet are, and shall be tormented day and night for ever and ever." (Revelation 20:10)

STANDING IN THE MEANTIME. "Submit yourselves therefore to God. Resist the devil, and he will flee from you." (James 4:7) And the believer's footing: "Ye are of God, little children, and have overcome them: because greater is he that is in you, than he that is in the world." (1 John 4:4)

THE HEART OF YAHWEH. The war that began with a promise in the garden is won by the Seed that was promised. Jesus is the Lamb of Yahweh and His Eternal Son: "The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world." (John 1:29) The story in the video may be imagined; the thread it points to is not.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what makes you afraid in the dark, and who is stronger? Listen to the end before you teach, then teach one verse, 1 John 4:4, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) (Deuteronomy 6:7) Children, ask your mom, dad or grandparent about a prayer that took a long time to be answered; listen all the way through, then retell it in your own words. Friends, tell a friend about someone you have been treating as the enemy, ask about theirs, listen to the end, and pray for each other.`,
  levels: {
    child: `HE HATH BUT A SHORT TIME: THE FALLEN ANGELS FROM THE GARDEN TO THE LAST PAGE, AND A TESLA STORY TOLD AS A STORY. This lesson is about a big war in the Bible and Who wins it.

A STORY IN A VIDEO. Someone made a video with a story about a famous inventor named Tesla, who made giant sparks long ago. In the story, a lady thought his sparks were bad, and he showed her what the Bible says. The person who made the video says the lady and her grandson are part of the story, not people we know about. So it is a story, like a picture book. The Bible is true.

THE FIRST PROMISE. Long ago in the garden, a snake tricked Adam and Eve. But Yahweh made a promise right away. Someone would come and crush the snake: "it shall bruise thy head" (Genesis 3:15) That Someone is Jesus.

A BAD ANGEL. The Bible says some angels turned bad because they were proud. The leader wanted to be bigger than Yahweh. He said, "I will be like the most High" (Isaiah 14:14) But nobody is bigger than Yahweh.

THE ENEMY IS NOT YOUR NEIGHBOR. The Bible says "we wrestle not against flesh and blood" (Ephesians 6:12) That means the people around us are not our real enemy. We can be kind to them.

DANIEL'S PRAYER. Daniel prayed, and the answer came after three weeks. An angel told him, "thy words were heard" (Daniel 10:12) Yahweh heard him on the very first day. He hears you too.

FALLING LIKE LIGHTNING. Jesus said He saw the enemy fall "as lightning fall from heaven" (Luke 10:18) Lightning is over really fast.

NOT MUCH TIME. The Bible says the enemy "hath but a short time" (Revelation 12:12) His time is running out.

JESUS IS BIGGER. "greater is he that is in you, than he that is in the world" (1 John 4:4) Jesus is bigger than anything scary.

OPEN HIS EYES. A boy was afraid of an army. The prophet Elisha said, "they that be with us are more than they that be with them" (2 Kings 6:16) Yahweh's helpers were all around!

THE BEST THING. Jesus said to be happy about this most of all: "your names are written in heaven" (Luke 10:20)

JESUS. Jesus is the Lamb of Yahweh. "Behold the Lamb of God" (John 1:29) He won the war.

A PRAYER FOR TODAY. Yahweh, thank You that Jesus is stronger than anything. Help me not to be afraid. Help me be kind to people. Amen.

WHY THE SNAKE LIED. The snake asked Eve a tricky question. He wanted her to doubt what Yahweh said. When a thought tells you Yahweh does not love you, that is a trick too. Yahweh always tells the truth.

JOB WAS SAFE. A man named Job had many sad things happen. The Bible shows the enemy could not do anything unless Yahweh said so. Yahweh was still in charge, and Job still trusted Him. At the end, Yahweh gave Job twice as much as before.

MADE UP OR TRUE? Some stories are made up to help us learn. That is okay. But we always check what the Bible says, because the Bible is true. You can ask a grown-up, is this part made up?

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: what makes you afraid, and who is bigger? Listen to the end, then teach one verse, 1 John 4:4, at bedtime tonight. Kids, ask your mom, dad or grandma about a time they prayed and waited a long time. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week that Jesus is bigger, and pray together.`,
    youth: `HE HATH BUT A SHORT TIME: THE FALLEN ANGELS FROM THE GARDEN TO THE LAST PAGE, AND A TESLA STORY TOLD AS A STORY. Some videos tell a story and a teaching at the same time. This lesson keeps them apart and lets the Bible do the teaching.

THE VIDEO. A narrator tells a story set in 1899, when the inventor Nikola Tesla made huge lightning in Colorado. A ranch wife comes to say his sparks are the devil's work, and Tesla, in the story, shows her the fallen angels in her Bible. In 1935 she shares it with her grandson. At the end the narrator says Tesla's lab and the 1935 dust storm really happened, but the family is how the story ties things together. So the family is a story, and the words Tesla says in it come with no source.

ONE WAR, START TO FINISH. In the garden the serpent planted doubt. Yahweh promised the woman's seed "it shall bruise thy head" (Genesis 3:15) That promise points to Jesus. Revelation calls the serpent by name, and it ends with him defeated.

THE ACCUSER HAS LIMITS. In Job, the enemy could only do what Yahweh allowed. Job never saw why his trouble came, and he still trusted Yahweh.

PRAYER ON THE ROAD. Daniel prayed for three weeks. The angel said "thy words were heard" (Daniel 10:12) from the very first day, but there was a battle on the way. Slow answers aren't no answers.

THE REAL FIGHT. "we wrestle not against flesh and blood" (Ephesians 6:12) Your classmates and neighbors aren't the enemy, even when they're hard to deal with. Elisha told his scared servant "they that be with us are more than they that be with them" (2 Kings 6:16)

PRIDE. The Bible shows the fall began with pride: "I will be like the most High" (Isaiah 14:14) Pride is still how people fall.

LIGHTNING. Jesus said "I beheld satan as lightning fall from heaven" (Luke 10:18) Lightning is a flash of electricity that's over in an instant. The Bible itself says the enemy "hath but a short time" (Revelation 12:12)

THE WIN. "greater is he that is in you, than he that is in the world" (1 John 4:4) And Jesus said the best news isn't power; it's that "your names are written in heaven" (Luke 10:20)

JESUS. Jesus is the Lamb of Yahweh: "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29) He is the promised One who won the war.

STORY OR RECORD. Here's a simple habit: when a video tells history, ask which part is the record and which part is the storyteller's. This narrator was honest about it at the end, which is good. Tesla really built a lab in Colorado Springs in 1899, and the dust storm of April 14, 1935, really happened. The ranch wife and her grandson are the story. You can enjoy a story and still let the Bible be the only teacher on what's true about angels.

THE DISGUISE. Paul warned that the enemy can look like an angel of light. That means bad ideas don't always look bad. Some look shiny, kind and smart. That's why you test things by what the Bible actually says, not by how they feel or look.

THE CROSS. Colossians says Jesus beat the powers of darkness and made a public show of them at the cross. The war isn't fifty-fifty. It's already decided. Your part is to stay close to Yahweh and resist the enemy, and the Bible says the enemy will run.

FALLEN ANGELS. Peter and Jude say some angels sinned and left their place, and they're being kept for judgment. The Bible doesn't tell us everything about them, and we don't need to guess past what it says.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: who do you treat like an enemy, and what does Ephesians 6:12 say about that? Listen to the end before you answer, then teach one verse, Ephesians 6:12, at the table. Kids, ask your mom or dad about a prayer that took a long time to be answered; listen all the way through, then say it back in your own words. Friends, tell a friend one thing that scares you, and pray for each other.`,
    teen: `HE HATH BUT A SHORT TIME: THE FALLEN ANGELS FROM THE GARDEN TO THE LAST PAGE, AND A TESLA STORY TOLD AS A STORY. A lot of faith content online mixes a great story with real history. That's not wrong, but you need to know which part is which, and you need the Word to do the teaching.

THE VIDEO. The narrator sets the story in 1899, when Tesla really did run a lightning station near Colorado Springs, and in 1935, when the Black Sunday dust storm really did hit. Between them is a ranch wife, her grandson and a word pencilled in a Bible. At the end the narrator says those family pieces are how the account ties the real events together. So treat the family, and every line put in Tesla's mouth, as a story. The saying credited to Tesla at the start comes with no source.

THE THREAD. The serpent's first move was doubt: has Yahweh really said? Then a lie. Yahweh's answer was a promise: the woman's seed "it shall bruise thy head" (Genesis 3:15) Revelation names the serpent and ends the war.

JOB AND DANIEL. Job's trouble started in a conversation he never saw, and the accuser could only go as far as he was allowed. Daniel's answer came three weeks late, but the angel said "thy words were heard" (Daniel 10:12) from day one. The narrator says twenty days; the text says one and twenty.

THE REAL ENEMY. "we wrestle not against flesh and blood" (Ephesians 6:12) That doesn't excuse what people do, but it stops you from making people the enemy. Elisha's line still works: "they that be with us are more than they that be with them" (2 Kings 6:16)

PRIDE. Isaiah 14 is spoken to the king of Babylon, but it reaches behind him: "I will be like the most High" (Isaiah 14:14) Ezekiel 28 speaks of an anointed cherub in Eden, perfect until iniquity was found. Pride came first.

THE LIGHTNING PICTURE. "I beheld satan as lightning fall from heaven" (Luke 10:18) The video says lightning is a discharge, power running out and going to ground, which is real physics. The Word itself says it straight: he "hath but a short time" (Revelation 12:12)

FOOTING. "greater is he that is in you, than he that is in the world" (1 John 4:4) And Jesus pointed past power to what matters: "your names are written in heaven" (Luke 10:20)

JESUS. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29) The promised Seed won.

THE DISGUISE. Paul says the enemy can transform into an angel of light. Translation: deception rarely shows up looking evil. It shows up attractive, reasonable, even spiritual. The defense isn't a vibe check; it's the text.

THE CROSS DECIDED IT. Colossians says Jesus disarmed the powers and made a public spectacle of them at the cross, and Hebrews says that through death He destroyed the one who had the power of death. This isn't a cosmic tie. You're not fighting for a victory; you're standing in one already won.

WHAT TO DO WITH STORY VIDEOS. Enjoy them, but run three checks. One: which parts does the creator say are on the record? Two: do the quotes have a source? Three: does the teaching match the Bible when you read the verses yourself, in their chapters? This video holds up on most of its verses and gets one number wrong, Daniel's twenty days. Small slips matter because they show you why you read the text yourself.

RESIST. James says to submit to Yahweh first, then resist the enemy, and he will flee. Peter adds that you stay sober and alert. That's the daily part, and it happens in ordinary moments: what you watch, what you repeat, and who you decide to forgive before the day is over.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: how do you tell a good story from the record when you watch faith videos? Listen to the end before you weigh in, then teach one verse, Ephesians 6:12. Teens, ask your mom or dad about a prayer they waited years for; listen all the way through, then put it in your own words. Friends, tell a friend who you've been treating like an enemy, and pray for each other.`,
    senior: `HE HATH BUT A SHORT TIME: THE FALLEN ANGELS FROM THE GARDEN TO THE LAST PAGE, AND A TESLA STORY TOLD AS A STORY. Many of us grew up on stories told at the kitchen table, some true and some made to teach. A recent video tells such a story, and we weigh it by the Word.

THE VIDEO. The narrator sets the tale in 1899, when Nikola Tesla ran his lightning station near Colorado Springs, and in April 1935, on the day remembered as Black Sunday. A ranch wife hears from Tesla about the fallen angels, and in the dust storm she teaches her grandson. The narrator says in closing that the station and the storm are on the record, while the family and the pencilled word are how the account joins them. We take the family as a story, and the words given to Tesla, including the opening saying credited to him, come with no source.

THE FIRST PROMISE. In Eden the serpent sowed doubt, then denied Yahweh's word outright. Yahweh answered with a promise that the woman's seed "it shall bruise thy head" (Genesis 3:15) Revelation names the serpent at last and records his end.

JOB AND DANIEL. The accuser in Job could go only so far as he was permitted, and Job did not sin with his lips. Daniel was told "thy words were heard" (Daniel 10:12) on the first day, though the answer was withstood one and twenty days.

THE ENEMY WE DO NOT SEE. "we wrestle not against flesh and blood" (Ephesians 6:12) How many quarrels among neighbors would end if we remembered it? Elisha's word comforts still: "they that be with us are more than they that be with them" (2 Kings 6:16)

THE FALL BY PRIDE. Isaiah's word to the king of Babylon reaches behind the king: "I will be like the most High" (Isaiah 14:14) Paul warned that pride brings a man into the condemnation of the devil.

THE LIGHTNING. "I beheld satan as lightning fall from heaven" (Luke 10:18) Lightning is quickly spent, as the video says, and the Word says the enemy "hath but a short time" (Revelation 12:12)

OUR FOOTING. "greater is he that is in you, than he that is in the world" (1 John 4:4) Our Savior bade His disciples rejoice not in power but because "your names are written in heaven" (Luke 10:20)

THE LAMB. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29)

THE CROSS THAT SETTLED IT. Paul wrote to the Colossians that our Savior spoiled principalities and powers and triumphed over them at the cross. The writer to the Hebrews adds that by His death He destroyed the one who had the power of death. The conflict is real in our day, but its end was fixed long ago.

THE ANGEL OF LIGHT. Paul also warned that the adversary can appear as an angel of light. Many of us have watched attractive ideas lead good people astray over a lifetime. The safeguard has never changed: open the Book and read the verse in its place.

STORIES AND THE RECORD. Our grandparents' stories often blended memory and lesson, and we loved them for it. This narrator says plainly which parts are record and which are story, and that honesty deserves credit. We do well to pass the same habit to our grandchildren: enjoy the tale, and weigh the teaching against the Word.

THE WAITING YEARS. Daniel waited three weeks; some of us have waited decades on a prayer for a child or grandchild. The messenger told Daniel his words were heard from the first day. Many of us can testify that answers were on the road long before we saw them. Let us keep praying, and keep telling the younger ones what Yahweh has done.

TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren one open question this week: what story taught you something true about Yahweh when you were young? Listen to the end before you share, then teach one verse, 1 John 4:4. Children, ask your mom, dad or grandparent about the hardest storm they remember and how they prayed through it; listen all the way through, then retell it in your own words. Friends, tell a friend about a long-awaited answer to prayer, and pray for each other.`,
  },
  quiz: {
    questions: [
      {
        q: 'What does Genesis 3:15 promise the seed of the woman will do?',
        options: ['Bruise the serpent’s head', 'Run from the serpent', 'Make peace with the serpent'],
        answer: 0,
        explain:
          '"And I will put enmity between thee and the woman, and between thy seed and her seed; it shall bruise thy head, and thou shalt bruise his heel." (Genesis 3:15) The first promise points to Jesus.',
      },
      {
        q: 'According to Revelation 12:12, how much time does the enemy have?',
        options: ['Forever', 'A short time', 'No one can say'],
        answer: 1,
        explain:
          '"Therefore rejoice, ye heavens, and ye that dwell in them. Woe to the inhabiters of the earth and of the sea! for the devil is come down unto you, having great wrath, because he knoweth that he hath but a short time." (Revelation 12:12) His time is short.',
      },
      {
        q: 'What was the serpent’s first move in Genesis 3:1?',
        options: ['A question that planted doubt', 'A gift', 'A song'],
        answer: 0,
        explain:
          '"Now the serpent was more subtil than any beast of the field which the LORD God had made. And he said unto the woman, Yea, hath God said, Ye shall not eat of every tree of the garden?" (Genesis 3:1) Doubt came first.',
      },
      {
        q: 'In Job 1:12, how far could the accuser go?',
        options: ['Anywhere he wished', 'Only as far as Yahweh allowed', 'Nowhere'],
        answer: 1,
        explain:
          '"And the LORD said unto satan, Behold, all that he hath is in thy power; only upon himself put not forth thine hand. So satan went forth from the presence of the LORD." (Job 1:12) The enemy works on a leash.',
      },
      {
        q: 'When were Daniel’s words heard, according to Daniel 10:12?',
        options: ['From the first day', 'After a year', 'Never'],
        answer: 0,
        explain:
          '"Then said he unto me, Fear not, Daniel: for from the first day that thou didst set thine heart to understand, and to chasten thyself before thy God, thy words were heard, and I am come for thy words." (Daniel 10:12) The answer was on the road.',
      },
      {
        q: 'How long did the prince of Persia withstand the messenger in Daniel 10:13?',
        options: ['Twenty days', 'One and twenty days', 'Seven days'],
        answer: 1,
        explain:
          '"But the prince of the kingdom of Persia withstood me one and twenty days: but, lo, Michael, one of the chief princes, came to help me; and I remained there with the kings of Persia." (Daniel 10:13) The narrator said twenty; the Word says one and twenty.',
      },
      {
        q: 'What does Ephesians 6:12 say we do not wrestle against?',
        options: ['Principalities', 'Flesh and blood', 'Spiritual wickedness'],
        answer: 1,
        explain:
          '"For we wrestle not against flesh and blood, but against principalities, against powers, against the rulers of the darkness of this world, against spiritual wickedness in high places." (Ephesians 6:12) Our neighbors are not the enemy.',
      },
      {
        q: 'What did the one in Isaiah 14:14 say in his heart?',
        options: ['I will serve', 'I will be like the most High', 'I will rest'],
        answer: 1,
        explain: '"I will ascend above the heights of the clouds; I will be like the most High." (Isaiah 14:14) The fall began with pride.',
      },
      {
        q: 'What did Jesus behold in Luke 10:18?',
        options: ['satan as lightning fall from heaven', 'A storm on the sea', 'A star rising'],
        answer: 0,
        explain: '"And he said unto them, I beheld satan as lightning fall from heaven." (Luke 10:18) A fall like lightning.',
      },
      {
        q: 'What did Jesus tell the disciples to rejoice in, in Luke 10:20?',
        options: ['That spirits obey them', 'That their names are written in heaven', 'That they are strong'],
        answer: 1,
        explain:
          '"Notwithstanding in this rejoice not, that the spirits are subject unto you; but rather rejoice, because your names are written in heaven." (Luke 10:20) The names written in heaven matter most.',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'One war from the garden to the last page ("And the great dragon was cast out, that old serpent, called the devil, and satan, which deceiveth the whole world: he was cast out into the earth, and his angels were cast out with him." (Revelation 12:9)).',
      'The enemy is defeated at the cross ("And having spoiled principalities and powers, he made a shew of them openly, triumphing over them in it." (Colossians 2:15)).',
      'Tell the story from the record, and let the Word teach ("And no marvel; for satan himself is transformed into an angel of light." (2 Corinthians 11:14)).',
    ],
    howToRun:
      'Ten minutes on Genesis 3:15 and Revelation 12:12; ten on the video, the family named as the narrator’s storytelling device and Tesla’s words as given with no source; ten on the serpent and the accuser (Genesis 3:1, 3:4; Revelation 12:9; Job 1:8, 1:12, 1:22); ten on Daniel’s prayer and the real enemy (Daniel 10:12-13, 10:19; Ephesians 6:12; 2 Kings 6:16-17); ten on the fall by pride and the disguise (Isaiah 14:4, 14:12-15; Ezekiel 28:12-13, 28:15, 28:17; 1 Timothy 3:6; 2 Corinthians 11:14); ten on the war and the lightning (Revelation 12:7-8, 12:10-11; Luke 10:17-20); five on the cross and the end (Colossians 2:15; Hebrews 2:14; 1 John 3:8; John 12:31; Romans 16:20; Revelation 20:10) and prayer.',
    discussionPrompts: [
      'Where have you made a person into the enemy?',
      'What prayer are you still waiting on, and what does Daniel 10:12 say to you?',
      'How do you tell a good story from the record?',
    ],
  },
};
