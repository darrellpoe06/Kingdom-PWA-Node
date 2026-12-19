// L512 — This Is My Infirmity: Psalm 77 as a Pattern of Lament, Sorrow Poured Out to Yahweh, and the Turn to Remember (DR-2081).
// From an app lesson row (0cfcb7ba-f7e2-47e2-b1d0-e0b5946a0827): a short public reel, with its caption and a machine
// transcription, reading Psalm 77 as a pattern of lament in three steps: express, examine, remember. The psalm lines in
// the reel are spoken paraphrases; every line here is quoted from the KJV. A product offer in the caption is omitted.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; of its
// 24 candidates the lesson teaches Psalms 77:2, 77:3, 77:9, 77:10, 77:11, Psalms 143:5, Psalms 42:4 and Psalms 119:52.
// The rest come from the Word's own usage: the whole psalm in its order (Psalms 77:1, 77:4, 77:6-8, 77:12-15, 77:19-20),
// other laments that keep the same shape (Psalms 13:1-2, 13:5-6; Psalms 42:5; Job 7:11), the invitation to pour out the
// heart (Psalms 62:8; 1 Peter 5:7; Psalms 56:8; Psalms 34:18), the Man of sorrows (John 11:35; Matthew 26:38; Hebrews
// 5:7; 4:15; Isaiah 53:3), captive thoughts (2 Corinthians 10:5; Philippians 4:8), and remembering into hope
// (Lamentations 3:21-23; Psalms 103:2; Psalms 30:5; Matthew 5:4).
//
// ONE TEACHING, ONE LESSON (DR-0610): L417 (Remembering Yahweh's Faithfulness) and L334 (This I Recall to My Mind) use
// Psalm 77 for remembering, and L374 (Look to the King in Pain) teaches faith over feelings in the hardest season; all
// are named and none is re-taught. This lesson's own ground is the lament as a whole: the complaint brought to Yahweh,
// the thoughts named and tested, and the turn at verse 10, in that order.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 512;
export const ADDED = '2026-12-19';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. Reported, the creator’s own: the claim that the church has historically not taught people to lament, and the framing of the psalm in the terms of emotional regulation and psychology. Documented: the psalm’s order, quoted whole from the KJV. This lesson gives no counseling or medical advice; lasting despair, or any thought of self-harm, calls for a pastor, a physician or a crisis line at once. re-review: 2027-03-19.';

export default {
  id: 'll512-this-is-my-infirmity-psalm-77-as-a-pattern-of-lament-sorrow',
  title: 'This Is My Infirmity: Psalm 77 as a Pattern of Lament, Sorrow Poured Out to Yahweh, and the Turn to Remember',
  bigIdea: `THIS IS MY INFIRMITY: PSALM 77 AS A PATTERN OF LAMENT, SORROW POURED OUT TO YAHWEH, AND THE TURN TO REMEMBER. A short reel reads Psalm 77 as a pattern for a heavy heart: say it to Yahweh, name the thoughts behind it, then remember what He has done. The psalm itself keeps that order. It begins with a soul that will not be comforted: "In the day of my trouble I sought the Lord: my sore ran in the night, and ceased not: my soul refused to be comforted." (Psalms 77:2) And it turns, at the very middle, on a choice: "And I said, This is my infirmity: but I will remember the years of the right hand of the most High." (Psalms 77:10)`,
  inApp: `This week, do four things. Read Psalm 77 aloud in one sitting and notice where it turns ("And I said, This is my infirmity: but I will remember the years of the right hand of the most High." (Psalms 77:10)). Tell Yahweh plainly what you feel ("Trust in him at all times; ye people, pour out your heart before him: God is a refuge for us. Selah." (Psalms 62:8)). Write down one thought you have been rehearsing and test it against the Word ("Casting down imaginations, and every high thing that exalteth itself against the knowledge of God, and bringing into captivity every thought to the obedience of Christ;" (2 Corinthians 10:5)). And write three things He has done for you ("I will remember the works of the LORD: surely I will remember thy wonders of old." (Psalms 77:11)). Provenance, stated plainly: the row holds a public reel with its caption; the three-step frame and the claims about the church and psychology are the creator’s; every verse is quoted from the KJV.`,
  anchor: {
    ref: 'Psalms 77:10; Psalms 77:1; Psalms 77:2; Psalms 77:3; Psalms 77:4; Psalms 77:6; Psalms 77:7; Psalms 77:8; Psalms 77:9; Psalms 77:11; Psalms 77:12; Psalms 77:13; Psalms 77:14; Psalms 77:15; Psalms 77:19; Psalms 77:20; Psalms 13:1; Psalms 13:2; Psalms 13:5; Psalms 13:6; Psalms 42:4; Psalms 42:5; Job 7:11; Psalms 62:8; 1 Peter 5:7; Psalms 56:8; Psalms 34:18; John 11:35; Matthew 26:38; Hebrews 5:7; Hebrews 4:15; Isaiah 53:3; 2 Corinthians 10:5; Philippians 4:8; Psalms 143:5; Psalms 119:52; Lamentations 3:21; Lamentations 3:22; Lamentations 3:23; Psalms 103:2; Psalms 30:5; Matthew 5:4; John 1:29; Deuteronomy 6:7',
    theme:
      'The lesson opens on the soul that would not be comforted and the turn (Psalms 77:2, 77:10). It walks the psalm in order: the cry (Psalms 77:1, 77:3, 77:4), the questions (77:6, 77:7, 77:8, 77:9), the remembering (77:11, 77:12, 77:13, 77:14, 77:15, 77:19, 77:20). It sets beside it other laments of the same shape (Psalms 13:1, 13:2, 13:5, 13:6; 42:4, 42:5; Job 7:11), the invitation to pour out the heart (Psalms 62:8; 1 Peter 5:7; Psalms 56:8; 34:18), the Man of sorrows (John 11:35; Matthew 26:38; Hebrews 5:7, 4:15; Isaiah 53:3), captive thoughts (2 Corinthians 10:5; Philippians 4:8), and remembering into hope (Psalms 143:5; 119:52; Lamentations 3:21, 3:22, 3:23; Psalms 103:2; 30:5; Matthew 5:4; John 1:29), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn that the Word gives words for sorrow: "In the day of my trouble I sought the Lord: my sore ran in the night, and ceased not: my soul refused to be comforted." (Psalms 77:2)`,
    `You learn to bring your heart to Yahweh instead of hiding it: "Trust in him at all times; ye people, pour out your heart before him: God is a refuge for us. Selah." (Psalms 62:8)`,
    `You learn to name and test the thoughts behind the feeling: "Casting down imaginations, and every high thing that exalteth itself against the knowledge of God, and bringing into captivity every thought to the obedience of Christ;" (2 Corinthians 10:5)`,
    `You learn the turn that leads to hope: "I will remember the works of the LORD: surely I will remember thy wonders of old." (Psalms 77:11)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The Lost Dog in Tucson',
      body: `This is an openly made-up story. When the Ramirez family's old dog Pepper slipped out the gate, nine-year-old Lucas searched the whole street and came home crying. His older sister told him to stop crying because crying would not bring Pepper back. Their grandmother put down her sewing and said, let him cry; then let him tell Yahweh about it. So Lucas prayed, and it came out messy: he was scared, he was mad at himself for leaving the gate open, and he thought Pepper was gone for good. His grandmother asked him which of those thoughts was true. He thought about it. He had left the gate open; that was true. But he did not know Pepper was gone for good. Then she asked him to remember a time Yahweh had helped their family. He remembered the night his father found work. The next morning a neighbor called; Pepper was asleep on her porch. His grandmother wrote a verse on the fridge: "Trust in him at all times; ye people, pour out your heart before him: God is a refuge for us. Selah." (Psalms 62:8)`,
      verse: 'Psalms 62:8',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Night Shift in Manila',
      body: `This is an openly made-up story, told with respect for the nurses of the Philippines, who care for the sick at home and around the world. A nurse named Corazon came home from a night shift after losing a young patient. At church people told her that everything happens for a reason and that she should not be sad. She smiled and went home and could not sleep. Her pastor's wife visited and did not give her a slogan. She opened to Psalm 77 and read it slowly from the first line: the cry, the sleepless night, the questions about whether Yahweh had forgotten. Corazon said that was exactly how she felt. Then they read on to the turn, where the psalmist chooses to remember. They named together the times Yahweh had carried her family, and she wept again, differently. She went back to work the next night. She keeps a card in her pocket with one line on it: "And I said, This is my infirmity: but I will remember the years of the right hand of the most High." (Psalms 77:10)`,
      verse: 'Psalms 77:10',
    },
  ],
  lesson: `THIS IS MY INFIRMITY: PSALM 77 AS A PATTERN OF LAMENT, SORROW POURED OUT TO YAHWEH, AND THE TURN TO REMEMBER.

WHAT THE WORD SAYS FIRST. The psalmist does not pretend: "In the day of my trouble I sought the Lord: my sore ran in the night, and ceased not: my soul refused to be comforted." (Psalms 77:2) Then, at the middle of the psalm, he turns: "And I said, This is my infirmity: but I will remember the years of the right hand of the most High." (Psalms 77:10) This lesson stands on the honesty of the first verse and the choice of the second.

WHAT WAS SENT. A short reel reads Psalm 77 as a pattern for a heavy heart in three steps: express the feeling, even the ones you think you should not feel; examine it, naming the thoughts you have been rehearsing; and remember Yahweh's past faithfulness, as often as needed. The creator says many believers skip to a quick spiritual phrase instead of bringing their sorrow to Yahweh, and frames the psalm in the language of emotional regulation. Those framings are the creator's own. L417 and L334 have already taught Psalm 77 for remembering, and L374 has taught looking to the King in pain, faith over feelings. Here we read the psalm whole, in its own order, and see that the Word keeps all three steps and puts them before Yahweh.

THE CRY, SPOKEN TO HIM. The psalm opens with a voice aimed at Yahweh: "I cried unto God with my voice, even unto God with my voice; and he gave ear unto me." (Psalms 77:1) "I remembered God, and was troubled: I complained, and my spirit was overwhelmed. Selah." (Psalms 77:3) "Thou holdest mine eyes waking: I am so troubled that I cannot speak." (Psalms 77:4) The sorrow is not hidden or dressed up. It is spoken, and it is spoken to Him. This is the difference between lament and complaining into the air: lament is prayer. Job did the same: "Therefore I will not refrain my mouth; I will speak in the anguish of my spirit; I will complain in the bitterness of my soul." (Job 7:11) And the Word invites it: "Trust in him at all times; ye people, pour out your heart before him: God is a refuge for us. Selah." (Psalms 62:8) "Casting all your care upon him; for he careth for you." (1 Peter 5:7) He even keeps the tears: "Thou tellest my wanderings: put thou my tears into thy bottle: are they not in thy book?" (Psalms 56:8) "The LORD is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit." (Psalms 34:18)

THE QUESTIONS, NAMED. Then the psalmist searches his own heart: "I call to remembrance my song in the night: I commune with mine own heart: and my spirit made diligent search." (Psalms 77:6) And he writes down the thoughts that have been running in the dark: "Will the Lord cast off for ever? and will he be favourable no more?" (Psalms 77:7) "Is his mercy clean gone for ever? doth his promise fail for evermore?" (Psalms 77:8) "Hath God forgotten to be gracious? hath he in anger shut up his tender mercies? Selah." (Psalms 77:9) These are hard questions, and they are in the Bible. Naming them is the first step to testing them. Paul gives the discipline: "Casting down imaginations, and every high thing that exalteth itself against the knowledge of God, and bringing into captivity every thought to the obedience of Christ;" (2 Corinthians 10:5) And he gives the filter: "Finally, brethren, whatsoever things are true, whatsoever things are honest, whatsoever things are just, whatsoever things are pure, whatsoever things are lovely, whatsoever things are of good report; if there be any virtue, and if there be any praise, think on these things." (Philippians 4:8) Every one of those questions in verses 7 to 9 can be held up to the light and answered by what Yahweh has shown of Himself. This is the Mind of Christ at work: notice the thought, test it, capture it, redirect it.

THE TURN. "And I said, This is my infirmity: but I will remember the years of the right hand of the most High." (Psalms 77:10) The psalmist does not deny his sorrow; he calls it his infirmity, his weakness. And then the word but. Feelings are told, not enthroned; the next step is a choice. That is why L374 can say faith over feelings and this psalm can give feelings their voice, without contradiction: the psalmist speaks every feeling to Yahweh, and then he chooses where to set his mind.

THE REMEMBERING. "I will remember the works of the LORD: surely I will remember thy wonders of old." (Psalms 77:11) "I will meditate also of all thy work, and talk of thy doings." (Psalms 77:12) "Thy way, O God, is in the sanctuary: who is so great a God as our God?" (Psalms 77:13) "Thou art the God that doest wonders: thou hast declared thy strength among the people." (Psalms 77:14) "Thou hast with thine arm redeemed thy people, the sons of Jacob and Joseph. Selah." (Psalms 77:15) He remembers the Red Sea: "Thy way is in the sea, and thy path in the great waters, and thy footsteps are not known." (Psalms 77:19) "Thou leddest thy people like a flock by the hand of Moses and Aaron." (Psalms 77:20) Notice verse 19: even then, His footsteps were not known. Yahweh's way through the sea could not be traced by Israel while they walked it. Remembering does not mean we will understand every step; it means we know who led.

THE SAME SHAPE ELSEWHERE. Psalm 13 moves the same way, from "How long wilt thou forget me, O LORD? for ever? how long wilt thou hide thy face from me?" (Psalms 13:1) "How long shall I take counsel in my soul, having sorrow in my heart daily? how long shall mine enemy be exalted over me?" (Psalms 13:2) to "But I have trusted in thy mercy; my heart shall rejoice in thy salvation." (Psalms 13:5) "I will sing unto the LORD, because he hath dealt bountifully with me." (Psalms 13:6) Psalm 42 remembers and then speaks to its own soul: "When I remember these things, I pour out my soul in me: for I had gone with the multitude, I went with them to the house of God, with the voice of joy and praise, with a multitude that kept holyday." (Psalms 42:4) "Why art thou cast down, O my soul? and why art thou disquieted in me? hope thou in God: for I shall yet praise him for the help of his countenance." (Psalms 42:5) And Jeremiah, in the ruins of Jerusalem: "This I recall to my mind, therefore have I hope." (Lamentations 3:21) "It is of the LORD’s mercies that we are not consumed, because his compassions fail not." (Lamentations 3:22) "They are new every morning: great is thy faithfulness." (Lamentations 3:23) Other psalms keep the habit: "I remember the days of old; I meditate on all thy works; I muse on the work of thy hands." (Psalms 143:5) "I remembered thy judgments of old, O LORD; and have comforted myself." (Psalms 119:52) "Bless the LORD, O my soul, and forget not all his benefits:" (Psalms 103:2)

THE MAN OF SORROWS. Jesus did not bypass grief. At Lazarus's tomb, "Jesus wept." (John 11:35) In the garden, "Then saith he unto them, My soul is exceeding sorrowful, even unto death: tarry ye here, and watch with me." (Matthew 26:38) The letter to the Hebrews says: "Who in the days of his flesh, when he had offered up prayers and supplications with strong crying and tears unto him that was able to save him from death, and was heard in that he feared;" (Hebrews 5:7) "For we have not an high priest which cannot be touched with the feeling of our infirmities; but was in all points tempted like as we are, yet without sin." (Hebrews 4:15) Isaiah saw Him long before: "He is despised and rejected of men; a man of sorrows, and acquainted with grief: and we hid as it were our faces from him; he was despised, and we esteemed him not." (Isaiah 53:3) We do not have to suppress sorrow to show faith; our Savior wept.

THE PROMISE. "For his anger endureth but a moment; in his favour is life: weeping may endure for a night, but joy cometh in the morning." (Psalms 30:5) "Blessed are they that mourn: for they shall be comforted." (Matthew 5:4)

A WORD OF CARE. Lament is not a cure for every darkness. When sorrow does not lift, or when it brings thoughts of harm, the loving thing is to tell a pastor, a physician or a crisis line at once. Bringing others in is part of pouring out the heart.

THE HEART OF YAHWEH. He hears the cry, holds the tears, and answers the hard questions with His own record. Jesus is the Lamb of Yahweh and His Eternal Son: "The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world." (John 1:29) The One who wept at a grave is the One to whom we bring our lament.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what is something heavy you have not told anyone? Listen to the end before you teach, then teach one verse, Psalms 62:8, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) (Deuteronomy 6:7) Children, ask your mom, dad or grandparent about a sad time when Yahweh helped them; listen all the way through, then retell it in your own words. Friends, tell a friend one thing you are grieving, ask about theirs, listen to the end, and then remember together one thing Yahweh has done.`,
  levels: {
    child: `THIS IS MY INFIRMITY: PSALM 77 AS A PATTERN OF LAMENT, SORROW POURED OUT TO YAHWEH, AND THE TURN TO REMEMBER. This lesson is about what to do when you feel sad.

A SAD SONG IN THE BIBLE. Psalm 77 is a song written by someone who felt very sad. He could not sleep. He said "my soul refused to be comforted" (Psalms 77:2) That means nothing made him feel better.

TELL YAHWEH. The first thing he did was tell Yahweh how he felt. He did not hide it. The Bible says "pour out your heart before him" (Psalms 62:8) You can tell Yahweh anything, even when you are mad or sad.

JESUS CRIED TOO. When Jesus' friend Lazarus died, the Bible says "Jesus wept" (John 11:35) It is okay to cry. Jesus understands.

WHAT ARE YOU THINKING? The man in the song asked, has Yahweh forgotten me? That was a sad thought. It was not true. Yahweh never forgets His children. The Bible says to catch our thoughts, "bringing into captivity every thought" (2 Corinthians 10:5) That means we stop and ask, is this thought true?

THE TURN. Then the man said, "This is my infirmity" (Psalms 77:10) That means, this is me feeling weak. But then he said he would remember.

REMEMBER. He said, "I will remember the works of the LORD" (Psalms 77:11) He thought about all the good things Yahweh had done, like making a path through the sea for His people.

YOUR TURN. When you feel sad, you can do the same three things. Tell Yahweh how you feel. Ask if your thoughts are true. Then remember something good Yahweh has done for you.

TELL A GROWN-UP. If you feel sad for a long time, tell your mom, dad or another grown-up you trust. That is a brave thing to do.

JOY COMES. The Bible says sad times do not last forever. Joy comes in the morning.

JESUS. Jesus is the Lamb of Yahweh. "Behold the Lamb of God" (John 1:29) He loves you when you are happy and when you are sad.

A PRAYER FOR TODAY. Yahweh, thank You that I can tell You how I feel. Help me remember the good things You have done. Amen.

HE IS CLOSE. The Bible says "The LORD is nigh unto them that are of a broken heart" (Psalms 34:18) Nigh means very close. When you are sad, Yahweh is right there with you.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: what makes you sad? Listen to the end, then teach one verse, Psalms 62:8, at bedtime tonight. Kids, ask your mom, dad or grandma about a sad time when Yahweh helped them. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week one good thing Yahweh has done for you, and pray together.`,
    youth: `THIS IS MY INFIRMITY: PSALM 77 AS A PATTERN OF LAMENT, SORROW POURED OUT TO YAHWEH, AND THE TURN TO REMEMBER. Sometimes people at church act like Christians shouldn't feel sad. The Bible doesn't act like that at all.

THE REEL. A short video says Psalm 77 gives a pattern for hard feelings: express them, examine the thoughts behind them, and remember what Yahweh has done. The creator says a lot of believers skip straight to a quick phrase like it'll all be fine, instead of actually bringing their feelings to Yahweh. Let's look at the psalm itself.

STEP ONE: SAY IT. The writer couldn't sleep and said "my soul refused to be comforted" (Psalms 77:2) He said this to Yahweh, out loud, in prayer. The Bible invites us to "pour out your heart before him" (Psalms 62:8) That's what lament means: sorrow turned into prayer.

STEP TWO: NAME THE THOUGHTS. He wrote down the thoughts in his head: will Yahweh reject me forever? Has His mercy run out? Has He forgotten to be gracious? Naming a thought lets you check it. Paul says to keep "bringing into captivity every thought" (2 Corinthians 10:5) to Jesus. Those thoughts in the psalm weren't true, but they felt true until he looked at them.

STEP THREE: REMEMBER. The turn comes when he says "This is my infirmity" (Psalms 77:10), meaning this is my weakness talking. Then he says "I will remember the works of the LORD" (Psalms 77:11) He thinks about the Red Sea, when Yahweh led His people through the water.

JESUS FELT IT TOO. "Jesus wept" (John 11:35) at His friend's grave. In the garden He said His soul was very sorrowful. You don't have to fake being fine to have faith.

FEELINGS AND FAITH. Another lesson teaches that faith leads, not feelings. Psalm 77 agrees: the writer told Yahweh every feeling, and then chose to remember. Feelings get a voice, but they don't get the steering wheel.

GET HELP. If sadness won't lift, or you have thoughts of hurting yourself, tell a parent, pastor or doctor right away. That's not weak; it's wise.

JESUS. Jesus is the Lamb of Yahweh: "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29)

OTHER SAD SONGS. Psalm 77 isn't the only one. Psalm 13 starts with "How long wilt thou forget me, O LORD?" (Psalms 13:1) and ends with the writer saying he trusts Yahweh's mercy and will sing. Psalm 42 has the writer talking to himself: "Why art thou cast down, O my soul?" (Psalms 42:5) Then he tells his own soul to hope. Same pattern: say it, check it, remember. If the Bible has whole songs like this, it's safe for you to pray like this too.

YAHWEH KEEPS YOUR TEARS. One psalm asks Yahweh to put the writer's tears in His bottle. That means none of your sadness goes unnoticed.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: is there a feeling you think you're not supposed to have? Listen to the end before you answer, then teach one verse, Psalms 62:8, at the table. Kids, ask your mom or dad about a hard season and what helped them through; listen all the way through, then say it back in your own words. Friends, tell a friend one thing Yahweh has done for you, and pray for each other.`,
    teen: `THIS IS MY INFIRMITY: PSALM 77 AS A PATTERN OF LAMENT, SORROW POURED OUT TO YAHWEH, AND THE TURN TO REMEMBER. If you've ever been told just pray about it and you'll feel better, and then you didn't, Psalm 77 is for you.

THE REEL. A creator reads Psalm 77 as three steps: express it, examine it, remember. The creator says the church often skips lament and jumps to slogans, and frames the psalm as emotional regulation. Those are the creator's claims. The steps, though, really are in the psalm, in that order.

EXPRESS. "my soul refused to be comforted" (Psalms 77:2) The writer can't sleep, can't speak, and says so, to Yahweh. That's the key: lament isn't venting into the void. It's prayer. "pour out your heart before him" (Psalms 62:8)

EXAMINE. Then he lists the thoughts on repeat: will Yahweh cast me off forever? Is His mercy gone? Has He forgotten to be gracious? Naming the loop is how you break it. Paul's word is "bringing into captivity every thought" (2 Corinthians 10:5) Notice, test, capture, redirect. The thoughts felt true; under examination, they weren't.

THE TURN. "This is my infirmity" (Psalms 77:10) He labels it: this is weakness talking. Then one word changes everything: but.

REMEMBER. "I will remember the works of the LORD" (Psalms 77:11) He walks back through the Exodus, and says Yahweh's path went through the sea and His footsteps weren't seen. Remembering doesn't mean you'll trace every step; it means you know who's leading.

JESUS DIDN'T SKIP IT. "Jesus wept" (John 11:35) In Gethsemane He said His soul was exceeding sorrowful. Hebrews says He prayed with strong crying and tears. Faith isn't the absence of sorrow.

FAITH AND FEELINGS. One lesson says faith over feelings. This psalm doesn't contradict it: every feeling gets voiced to Yahweh, then the will chooses to remember. Feelings speak; they don't drive.

REAL TALK. If the dark doesn't lift, or there are thoughts of self-harm, tell a parent, pastor or doctor now. Reaching out is part of pouring out your heart.

JESUS. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29)

THE SAME SHAPE. Psalm 13 opens with "How long wilt thou forget me, O LORD?" (Psalms 13:1) and closes with trust and singing. Psalm 42 argues with itself: "Why art thou cast down, O my soul?" (Psalms 42:5) and then tells the soul to hope. Lamentations, written in a burned city, turns on "This I recall to my mind, therefore have I hope" (Lamentations 3:21) Lament isn't a one-off; it's a whole genre in Scripture. That means praying this way is not a lack of faith. It's one of the most biblical things you can do.

THE SLOGAN PROBLEM. When someone hurting hears a slogan, they usually feel more alone. The Bible says to weep with those who weep. Sometimes the best thing you can do for a friend is sit with them, listen, and pray Psalm 77 with them.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what thought have you been rehearsing lately? Listen to the end before you weigh in, then teach one verse, 2 Corinthians 10:5. Teens, ask your mom or dad about a time they felt Yahweh was silent and what they remembered; listen all the way through, then put it in your own words. Friends, tell a friend one thing you're grieving, and pray for each other.`,
    senior: `THIS IS MY INFIRMITY: PSALM 77 AS A PATTERN OF LAMENT, SORROW POURED OUT TO YAHWEH, AND THE TURN TO REMEMBER. A long life brings its share of sleepless nights. Psalm 77 was written by someone who knew them well, and it shows us what to do with them.

THE REEL. A short video reads the psalm in three steps: express the sorrow, examine the thoughts behind it, and remember Yahweh's faithfulness. The creator holds that many believers have not been taught to lament and speak of it in the terms of emotional regulation; those are the creator's framings. The pattern itself is the psalm's.

THE SORROW SPOKEN. "my soul refused to be comforted" (Psalms 77:2) The psalmist could not sleep or speak, and he told Yahweh so. The Word bids us "pour out your heart before him" (Psalms 62:8) Lament is sorrow made into prayer.

THE THOUGHTS NAMED. He wrote down his fears: will Yahweh cast off for ever, is His mercy clean gone, has He forgotten to be gracious? Paul calls us to the discipline of "bringing into captivity every thought" (2 Corinthians 10:5) to the obedience of Christ. Many of us have found that a fear named before Yahweh loses some of its grip.

THE TURN. "This is my infirmity" (Psalms 77:10) He owns his weakness, and then he chooses.

THE REMEMBERING. "I will remember the works of the LORD" (Psalms 77:11) He recalls the sea, where Yahweh's path was in the great waters though His footsteps were not known. Looking back over our own years, we can trace His hand where at the time we saw nothing.

OUR SAVIOR'S TEARS. "Jesus wept" (John 11:35) at the grave of His friend. He is the Man of sorrows, acquainted with grief, and He is touched with the feeling of our infirmities.

FAITH AND FEELING. Another lesson teaches faith over feelings in the hardest season. The psalm agrees: the feelings are brought to Yahweh, and then faith chooses where to look.

A WORD OF CARE. If sorrow lingers long, or brings dark thoughts, let us tell our pastor, our doctor or a friend without delay.

THE LAMB. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29)

THE OLD LAMENTS. Psalm 13 cries "How long wilt thou forget me, O LORD?" (Psalms 13:1) and ends in song. Psalm 42 speaks to its own soul, "Why art thou cast down, O my soul?" (Psalms 42:5), and bids it hope. Jeremiah, among the ashes of Jerusalem, wrote "This I recall to my mind, therefore have I hope" (Lamentations 3:21) Many of us learned these words in hard seasons, and they held.

SITTING WITH OTHERS. We who have grieved often know better than anyone that a slogan does not help a hurting heart. Our presence, our patience and a psalm read slowly can do more than any quick answer.

TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren one open question this week: when have you felt that Yahweh had forgotten you? Listen to the end before you share, then teach one verse, Psalms 77:11. Children, ask your mom, dad or grandparent about the hardest night they remember and what Yahweh did after it; listen all the way through, then retell it in your own words. Friends, tell a friend one of Yahweh's works you remember, and pray for each other.`,
  },
  quiz: {
    questions: [
      {
        q: 'What did the psalmist say about his soul in Psalms 77:2?',
        options: ['It was always happy', 'It refused to be comforted', 'It was asleep'],
        answer: 1,
        explain:
          '"In the day of my trouble I sought the Lord: my sore ran in the night, and ceased not: my soul refused to be comforted." (Psalms 77:2) The psalm begins honestly.',
      },
      {
        q: 'To whom did the psalmist cry in Psalms 77:1?',
        options: ['To his friends only', 'To Yahweh, with his voice', 'To no one'],
        answer: 1,
        explain: '"I cried unto God with my voice, even unto God with my voice; and he gave ear unto me." (Psalms 77:1) Lament is prayer.',
      },
      {
        q: 'What does Psalms 62:8 tell us to pour out before Him?',
        options: ['Your heart', 'Your money', 'Your plans'],
        answer: 0,
        explain: '"Trust in him at all times; ye people, pour out your heart before him: God is a refuge for us. Selah." (Psalms 62:8) He is a refuge.',
      },
      {
        q: 'Which question appears in Psalms 77:8?',
        options: ['Is his mercy clean gone for ever?', 'What shall we eat?', 'Where is the city?'],
        answer: 0,
        explain: '"Is his mercy clean gone for ever? doth his promise fail for evermore?" (Psalms 77:8) He named the thought.',
      },
      {
        q: 'What does 2 Corinthians 10:5 say to bring into captivity?',
        options: ['Every enemy', 'Every thought', 'Every feeling'],
        answer: 1,
        explain:
          '"Casting down imaginations, and every high thing that exalteth itself against the knowledge of God, and bringing into captivity every thought to the obedience of Christ;" (2 Corinthians 10:5) Thoughts are tested and captured.',
      },
      {
        q: 'What did the psalmist call his sorrow in Psalms 77:10?',
        options: ['My strength', 'My infirmity', 'My reward'],
        answer: 1,
        explain:
          '"And I said, This is my infirmity: but I will remember the years of the right hand of the most High." (Psalms 77:10) Then he chose to remember.',
      },
      {
        q: 'What did he resolve in Psalms 77:11?',
        options: ['To give up', 'To remember the works of Yahweh', 'To stay silent'],
        answer: 1,
        explain: '"I will remember the works of the LORD: surely I will remember thy wonders of old." (Psalms 77:11) The turn to remember.',
      },
      {
        q: 'What does Psalms 77:19 say about His footsteps in the sea?',
        options: ['They were easy to follow', 'They are not known', 'They were washed away'],
        answer: 1,
        explain:
          '"Thy way is in the sea, and thy path in the great waters, and thy footsteps are not known." (Psalms 77:19) We know who led, even when we cannot trace each step.',
      },
      {
        q: 'What did Jesus do at the tomb of Lazarus, according to John 11:35?',
        options: ['He wept', 'He laughed', 'He left'],
        answer: 0,
        explain: '"Jesus wept." (John 11:35) Our Savior did not bypass grief.',
      },
      {
        q: 'What comes in the morning, according to Psalms 30:5?',
        options: ['More weeping', 'Joy', 'Silence'],
        answer: 1,
        explain:
          '"For his anger endureth but a moment; in his favour is life: weeping may endure for a night, but joy cometh in the morning." (Psalms 30:5) Sorrow is not the last word.',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'Lament is sorrow spoken to Yahweh ("Therefore I will not refrain my mouth; I will speak in the anguish of my spirit; I will complain in the bitterness of my soul." (Job 7:11)).',
      'Name the thoughts and test them ("Finally, brethren, whatsoever things are true, whatsoever things are honest, whatsoever things are just, whatsoever things are pure, whatsoever things are lovely, whatsoever things are of good report; if there be any virtue, and if there be any praise, think on these things." (Philippians 4:8)).',
      'Remember into hope ("This I recall to my mind, therefore have I hope." (Lamentations 3:21)).',
    ],
    howToRun:
      'Ten minutes on Psalms 77:2 and 77:10; ten on the reel, its framings named as the creator’s; ten on the cry spoken to Him (Psalms 77:1, 77:3-4; Job 7:11; Psalms 62:8; 1 Peter 5:7; Psalms 56:8; 34:18); ten on the questions named and tested (Psalms 77:6-9; 2 Corinthians 10:5; Philippians 4:8); ten on the turn and the remembering (Psalms 77:10-15, 77:19-20; 143:5; 119:52; 103:2); ten on the same shape elsewhere and the Man of sorrows (Psalms 13:1-2, 13:5-6; 42:4-5; Lamentations 3:21-23; John 11:35; Matthew 26:38; Hebrews 5:7; 4:15; Isaiah 53:3); five on the promise (Psalms 30:5; Matthew 5:4), a word of care, and prayer.',
    discussionPrompts: [
      'What feeling have you thought you were not allowed to bring to Yahweh?',
      'What thought have you been rehearsing, and is it true?',
      'What work of Yahweh will you remember this week?',
    ],
  },
};
