// L479 — I Am Doing a Great Work: Not Selected, Rightly Received, and Back to Work (DR-2040).
// Built from a personal email forwarded with one word above it, Lesson: a candidate's own reflections after an
// internal selection for a senior project-management role went to someone else. It is taught generically by design
// (privacy): no names, no employer, no dates, no amounts and no credentials appear anywhere in the lesson, its test,
// its record or its commit. The candidate's and the manager's words are rendered for meaning, never quoted.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; of
// its 24 candidates the lesson teaches Nehemiah 6:3, Revelation 2:19, 1 Peter 1:17 and James 1:4. The rest come from
// the Word's own usage on promotion (Psalms 75:6-7), reproof (Proverbs 15:31-32; 12:1), plain writing (Habakkuk 2:2),
// hearing first (James 1:19), comparison (2 Corinthians 10:12), praise from another (Proverbs 27:2), counsel
// (Proverbs 20:18), the forgotten Joseph (Genesis 40:23; Psalms 105:19), and rejoicing with the chosen (Romans 12:15;
// Philippians 2:3).
//
// NEIGHBORS, NOT REPEATED: L309 (He Shall Stand Before Kings, DR-1479) teaches preparing for a selection; Project
// Management's twelfth lesson, Titles and fruits, teaches the person passed over for a title whose fruit still shows;
// pm21 (DR-1787) teaches an organization doing away with titles. This lesson names them and takes what is new: how a
// selection decision is explained and received, the difference between feedback and a justification, and the plan
// for next time. Two parables with invented people. No color marking is used.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 479;
export const ADDED = '2026-12-18';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. This lesson rests on one person’s own account of a selection and of the feedback that followed; it is that person’s report, taught generically, and no fact about any organization is asserted. The weighting of each qualification was not given in the account and is not guessed here. re-review: 2027-03-18.';

export default {
  id: 'll479-i-am-doing-a-great-work-not-selected-rightly-received-and',
  title: 'I Am Doing a Great Work: Not Selected, Rightly Received, and Back to Work',
  bigIdea: `I AM DOING A GREAT WORK: NOT SELECTED, RIGHTLY RECEIVED, AND BACK TO WORK. You applied for the role, prepared, presented, and someone else was chosen. The feedback said you were doing a great job and it was close. What do you do with a decision you did not choose and reasons you were not fully given? Nehemiah answered the voices calling him down off the wall: "I am doing a great work, so that I cannot come down" (Nehemiah 6:3)`,
  inApp: `This week, do four things. Write down one thing the feedback asked you to improve, and start on it ("he that heareth reproof getteth understanding" (Proverbs 15:32)). Rewrite one presentation so its main point comes first ("make it plain upon tables, that he may run that readeth it" (Habakkuk 2:2)). Ask one forward question: which specific skills and measurable results would make you the strongest candidate next time ("Every purpose is established by counsel" (Proverbs 20:18)). Congratulate the person who was chosen, and mean it ("Rejoice with them that do rejoice" (Romans 12:15)). Provenance, stated plainly: this lesson comes from one person’s own reflections, taught without names, places or numbers.`,
  anchor: {
    ref: 'Nehemiah 6:3; Psalms 75:6; Psalms 75:7; Revelation 2:19; 1 Peter 1:17; James 1:19; Proverbs 15:31; Proverbs 15:32; Proverbs 12:1; Habakkuk 2:2; 2 Corinthians 10:12; Proverbs 27:2; Proverbs 20:18; Genesis 40:23; Psalms 105:19; James 1:4; Romans 12:15; Philippians 2:3; Colossians 3:23; Galatians 6:9; Deuteronomy 6:7',
    theme:
      'The lesson opens on the work that does not come down (Nehemiah 6:3) and on the One who lifts up and puts down (Psalms 75:6, 75:7), who knows every work (Revelation 2:19; 1 Peter 1:17). It receives the feedback rightly (James 1:19; Proverbs 15:31, 15:32; 12:1), learns to lead with the main point (Habakkuk 2:2), stops measuring by comparison and self-praise (2 Corinthians 10:12; Proverbs 27:2), asks forward with counsel (Proverbs 20:18), waits like the forgotten Joseph (Genesis 40:23; Psalms 105:19; James 1:4), rejoices with the one chosen (Romans 12:15; Philippians 2:3), and goes back to work heartily (Colossians 3:23; Galatians 6:9), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn where promotion really comes from, and who has the last word on it: "But God is the judge: he putteth down one, and setteth up another." (Psalms 75:7)`,
    `You learn to tell feedback that helps you grow from a reason that explains a decision, and to hear both: "The ear that heareth the reproof of life abideth among the wise." (Proverbs 15:31)`,
    `You learn to lead with your main point, because a good record can hide behind too many slides: "And the LORD answered me, and said, Write the vision, and make it plain upon tables, that he may run that readeth it." (Habakkuk 2:2)`,
    `You leave with a practice for the week: congratulate the one chosen and go back to excellent work, because "I am doing a great work, so that I cannot come down" (Nehemiah 6:3)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The Science Fair Poster With Twenty Facts',
      body: `This is an openly made-up story. Eleven-year-old Marcus built a volcano for the science fair, and it was the best volcano the school had ever seen. He also made a poster with twenty facts about volcanoes, in tiny letters, from top to bottom. The judges gave first place to a girl named Rosa, whose project was simpler: why ice melts faster on some plates than others. Marcus was crushed. Afterward one judge sat with him. She said his volcano was amazing and that he had done nothing wrong. But Rosa’s poster said one thing in big letters at the top: Metal plates melt ice fastest, and here is why. The judges understood her whole project in ten seconds. Marcus’s best idea was hidden somewhere in fact number fourteen. Marcus thought about it all week. Then he walked over to Rosa and told her congratulations, and asked her how she made her poster so clear. Next year his poster had one big sentence at the top. His grandmother taped a verse on his bedroom door: "make it plain upon tables, that he may run that readeth it" (Habakkuk 2:2)`,
      verse: 'Habakkuk 2:2',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Second Weaver of the Guild',
      body: `This is an openly made-up story, told with respect for the weaving guilds of the old Andean highlands, where a master weaver’s place was given by the elders after long watching. In one village two weavers hoped to be named master of the guild: Tupac, who had woven faithfully for twenty years and whom every family asked for by name, and a younger woman, Illari, who understood the new looms better than anyone. The elders chose Illari. Tupac went home hurt. That night he told his wife it was unfair: he had given twenty years. His wife asked him whether the elders had said he wove badly. No, he said; they said he wove beautifully, and that Illari knew the looms they would need next. Then they did not reject you, she said. They chose what the guild needs next. Ask them what you would need to be chosen after her. In the morning Tupac went to the elders and asked exactly that. Then he went to Illari, congratulated her, and asked her to teach him the new looms. Within a few years the two of them ran the guild’s school together. Over its door they carved Nehemiah’s answer: "I am doing a great work, so that I cannot come down" (Nehemiah 6:3)`,
      verse: 'Nehemiah 6:3',
    },
  ],
  lesson: `I AM DOING A GREAT WORK: NOT SELECTED, RIGHTLY RECEIVED, AND BACK TO WORK.

WHAT THE WORD SAYS FIRST. Advancement is not finally in any manager’s hand: "For promotion cometh neither from the east, nor from the west, nor from the south." (Psalms 75:6) "But God is the judge: he putteth down one, and setteth up another." (Psalms 75:7) And no faithful work goes unseen by the One who weighs it. Jesus told one church: "I know thy works, and charity, and service, and faith, and thy patience" (Revelation 2:19) Peter adds that the Father "without respect of persons judgeth according to every man’s work" (1 Peter 1:17) Hold that before you read any feedback, because it puts the decision in its place: real, important, and not the last word.

WHAT WAS SENT. Darrell sent, with one word above it, a person’s own reflections after an internal selection. The person had applied for a senior project-management role, prepared, presented, and was not chosen. The hiring manager met with them afterward and named three differences. First, the presentation held so much information that the main points were hidden. Second, the selected candidate brought more technical knowledge: following architecture discussions, judging how long technical work should take, and turning technical talk into clear action items. Third, the choice compared what each candidate brought, not one person’s performance alone. The manager also said, in substance, that the person was doing nothing wrong, was doing a great job, that the decision was close, and offered help with presentations, project standards and shadowing.

HEAR IT FIRST. The first work is to listen well: "Wherefore, my beloved brethren, let every man be swift to hear, slow to speak, slow to wrath:" (James 1:19) The Word calls correction a gift for the wise: "The ear that heareth the reproof of life abideth among the wise." (Proverbs 15:31) "He that refuseth instruction despiseth his own soul: but he that heareth reproof getteth understanding." (Proverbs 15:32) And it warns the other way: "Whoso loveth instruction loveth knowledge: but he that hateth reproof is brutish." (Proverbs 12:1)

TWO KINDS OF ANSWER. The person noticed something wise. Developmental feedback answers the question, what can I improve? A selection justification answers a different one: what made the other candidate stronger, against which criteria, weighted how? This feedback answered the first more clearly than the second. That is common, and it is not dishonest; but it means the person should ask the second question plainly and respectfully, and accept that some of it may not be shared. Being qualified does not mean being the strongest candidate on the day.

LEAD WITH THE MAIN POINT. A strong record can hide behind too many slides. The prophet was told how to write a message people could act on: "And the LORD answered me, and said, Write the vision, and make it plain upon tables, that he may run that readeth it." (Habakkuk 2:2) One clear sentence at the top, the evidence under it, and the details held for questions.

ARGUE FROM FRUIT, NOT FROM YEARS. The person had a real record: long service, consistent delivery, people asking for them by name, savings that kept recurring, and leadership that built trust and mentored others. The temptation is to argue from tenure, or to compare oneself with colleagues. The Word warns: "they measuring themselves by themselves, and comparing themselves among themselves, are not wise" (2 Corinthians 10:12) And it gives a better witness: "Let another man praise thee, and not thine own mouth; a stranger, and not thine own lips." (Proverbs 27:2) The strongest case is results measured against the role’s own criteria, shown with evidence. It is never built on a colleague’s confidential experience. The person was honest enough to call the thought that the team had not supported them a feeling, not a fact.

ASK FORWARD, WITH COUNSEL. Instead of relitigating the past, ask: which specific skills and which measurable results would make me competitive next time? Put the answers in a written development plan, and keep a portfolio of evidence. "Every purpose is established by counsel" (Proverbs 20:18) The manager offered help; take it.

WAIT LIKE JOSEPH. Joseph interpreted a dream for the king’s butler and asked to be remembered. "Yet did not the chief butler remember Joseph, but forgat him." (Genesis 40:23) Two more years passed in prison. The psalmist explains the wait: "Until the time that his word came: the word of the LORD tried him." (Psalms 105:19) When the day came, it came suddenly: "Then Pharaoh sent and called Joseph, and they brought him hastily out of the dungeon: and he shaved himself, and changed his raiment, and came in unto Pharaoh." (Genesis 41:14) "And Pharaoh said unto Joseph, See, I have set thee over all the land of Egypt." (Genesis 41:41) The forgotten man was not forgotten by Yahweh. Waiting is not wasted when patience is allowed to finish its work: "But let patience have her perfect work, that ye may be perfect and entire, wanting nothing." (James 1:4)

REJOICE WITH THE ONE CHOSEN. You can respect a decision without agreeing with every reason, and you can support the person chosen without shrinking your own record. "Rejoice with them that do rejoice" (Romans 12:15) "Let nothing be done through strife or vainglory; but in lowliness of mind let each esteem other better than themselves." (Philippians 2:3)

BACK TO WORK. The email ended with three words: back to work. Nehemiah gave the same answer to everyone who wanted him off the wall: "And I sent messengers unto them, saying, I am doing a great work, so that I cannot come down: why should the work cease, whilst I leave it, and come down to you?" (Nehemiah 6:3) "And whatsoever ye do, do it heartily, as to the Lord, and not unto men;" (Colossians 3:23) "And let us not be weary in well doing: for in due season we shall reap, if we faint not." (Galatians 6:9)

THE STEPS ARE HIS. A person makes plans, and should: "A man’s heart deviseth his way: but the LORD directeth his steps." (Proverbs 16:9) "Trust in the LORD with all thine heart; and lean not unto thine own understanding." (Proverbs 3:5) "In all thy ways acknowledge him, and he shall direct thy paths." (Proverbs 3:6) The plan for next time is written in pencil, and handed to the One who directs the steps. "Commit thy way unto the LORD; trust also in him; and he shall bring it to pass." (Psalms 37:5) And in the meantime, the waiting has a promise of its own: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint." (Isaiah 40:31)

HOW TO WAIT. Jeremiah, in the book of his grief, wrote what he learned about waiting: "The LORD is good unto them that wait for him, to the soul that seeketh him." (Lamentations 3:25) "It is good that a man should both hope and quietly wait for the salvation of the LORD." (Lamentations 3:26) David told himself the same: "Wait on the LORD: be of good courage, and he shall strengthen thine heart: wait, I say, on the LORD." (Psalms 27:14) And Micah set his eyes where they belong: "Therefore I will look unto the LORD; I will wait for the God of my salvation: my God will hear me." (Micah 7:7)

FAITHFUL IN THE FEW THINGS. The role went to someone else, but the work in front of you did not. Jesus told of the servant who was faithful with what he had: "His lord said unto him, Well done, thou good and faithful servant: thou hast been faithful over a few things, I will make thee ruler over many things: enter thou into the joy of thy lord." (Matthew 25:21) The Word says diligence is noticed: "Seest thou a man diligent in his business? he shall stand before kings; he shall not stand before mean men." (Proverbs 22:29)

THE HEART OF YAHWEH. Jesus, the Lamb of Yahweh and His Eternal Son, knows your works when no committee names them, and He has never once overlooked a faithful servant.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: when you did not get picked for something, what helped you most? Listen to the end before you teach, then teach one verse, Nehemiah 6:3, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) Children, ask your mom, dad or grandparent about a time they were not chosen and what they did next; listen all the way through, then retell it in your own words. Friends, tell a friend this week about one piece of hard feedback you are working on, ask what they are working on, listen to the end, and pray for each other.`,
  levels: {
    child: `I AM DOING A GREAT WORK: NOT SELECTED, RIGHTLY RECEIVED, AND BACK TO WORK. This lesson is about not getting picked. It is about listening to what people tell you. And it is about getting back to work.

NOT PICKED. Have you ever wanted to be picked for something? Maybe a team or a part in a play. Someone else got picked. That hurts. Grown-ups feel that too. A grown-up wanted a bigger job. Someone else got it.

YAHWEH DECIDES. The Bible says who goes up and who stays is up to Yahweh. "he putteth down one, and setteth up another" (Psalms 75:7) He sees everything you do. Jesus said "I know thy works" (Revelation 2:19) Nothing good you do is lost.

LISTEN FIRST. The boss told the grown-up why. The Bible says to listen first and not get angry fast. "let every man be swift to hear, slow to speak, slow to wrath" (James 1:19) Listening is hard when you are sad. It is still the right thing.

MAKE IT CLEAR. The boss said the grown-up’s slides had too much on them. The big idea was hard to find. The Bible says to make things plain. "make it plain" (Habakkuk 2:2) Say the big idea first.

ASK HOW TO GROW. Instead of being mad, ask, what can I do better next time? Then do it. The Bible says a wise person gets wiser when taught. "he that heareth reproof getteth understanding" (Proverbs 15:32)

JOSEPH WAITED. In the Bible, Joseph helped a man. The man forgot him! "Yet did not the chief butler remember Joseph, but forgat him" (Genesis 40:23) Joseph waited two more years. Then Yahweh lifted him up.

BE HAPPY FOR THEM. When someone else gets picked, say congratulations. "Rejoice with them that do rejoice" (Romans 12:15) That is hard. It is also kind.

BACK TO WORK. Nehemiah was building a wall. People tried to stop him. He said "I am doing a great work, so that I cannot come down" (Nehemiah 6:3) Keep doing your best.

YAHWEH HELPS YOU WAIT. Waiting is hard. The Bible says Yahweh gives strength to people who wait for Him. "they shall run, and not be weary" (Isaiah 40:31) You can be brave while you wait. You can pray while you wait. And you can cheer for your friends while you wait. You can keep practicing. Next time, you will be ready.

DO YOUR BEST NOW. Do your chores well. Do your homework well. Be kind on the team, even on the bench. Jesus told about a helper who did small jobs well, and his master said "Well done, thou good and faithful servant" (Matthew 25:21)

A PRAYER FOR TODAY. Yahweh, when I am not picked, help me listen, learn and keep working. Help me be happy for others. Amen.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: how did you feel the last time you were not picked? Listen to the end, then teach one verse, Nehemiah 6:3, at bedtime tonight. Kids, ask your mom or dad about a time they were not picked for something. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week something kind about someone who got picked, and pray together.`,
    youth: `I AM DOING A GREAT WORK: NOT SELECTED, RIGHTLY RECEIVED, AND BACK TO WORK. This lesson is about not being chosen, hearing hard feedback well, and getting back to good work.

THE WORD FIRST. "he putteth down one, and setteth up another" (Psalms 75:7) Who rises is finally up to Yahweh. "I know thy works" (Revelation 2:19) He sees what you do.

WHAT HAPPENED. A grown-up applied for a senior job at work. They prepared and gave a presentation. Someone else got the job. The boss explained three things. The slides had too much information, so the main points got lost. The other person knew more about the technical side of the work. And the choice was a comparison of everyone, not a grade on one person. The boss also said this person was doing a great job, it was close, and offered to help them grow.

LISTEN WELL. "swift to hear, slow to speak, slow to wrath" (James 1:19) "The ear that heareth the reproof of life abideth among the wise" (Proverbs 15:31)

TWO DIFFERENT QUESTIONS. Feedback answers, what can I improve? A reason for a decision answers, why was the other person stronger? The grown-up noticed they got more of the first than the second. It is fair to ask about both, kindly. Being good enough is not the same as being the strongest one that day.

SAY IT CLEARLY. "make it plain upon tables, that he may run that readeth it" (Habakkuk 2:2) Put your main point first, then your proof.

DON’T COMPARE. It is tempting to say, but I have worked here longer. The Bible warns about "comparing themselves among themselves" (2 Corinthians 10:12) Show real results instead. And let others praise you: "Let another man praise thee, and not thine own mouth" (Proverbs 27:2)

ASK FOR A PLAN. Ask what skills would make you the best choice next time. Write them down. "Every purpose is established by counsel" (Proverbs 20:18)

WHAT TO DO WITH THE HURT. It is okay to feel disappointed. Tell Yahweh about it. Tell someone you trust. But do not let the hurt turn into gossip or blaming. The person who wrote this email was honest with themself: they said the thought that their team let them down was a feeling, not a fact. That is wise. Feelings are real, but they are not proof. Write down what you actually know, and work from that list.

DO THE SMALL THINGS WELL. You might not get the big part this time. Do the small part well. Show up early. Help the person who got the part. Practice the thing they said you need. Small faithful steps add up over a season. Jesus said the faithful servant heard "Well done, thou good and faithful servant" (Matthew 25:21) Yahweh notices.

PLANS AND STEPS. Make a plan, and trust Him with it. Write down two skills to build and one person to ask for help. Look at the list every week. When you get better at one, tell someone and pick the next. Growing slowly is still growing, and Yahweh sees every step. The next chance may come sooner than you think, and you will be ready. "A man’s heart deviseth his way: but the LORD directeth his steps" (Proverbs 16:9)

WAIT AND KEEP WORKING. Joseph was forgotten for two years. "Yet did not the chief butler remember Joseph, but forgat him" (Genesis 40:23) Yahweh had not forgotten him. Congratulate the one chosen: "Rejoice with them that do rejoice" (Romans 12:15) And get back to work: "I am doing a great work, so that I cannot come down" (Nehemiah 6:3)

TALK ABOUT IT TOGETHER. Parents, ask your child one open question today: what is one piece of feedback you got that helped you, even though it stung? Listen all the way to the end, then teach one verse, Proverbs 15:31. Children, ask your mom, dad or grandparent about a time they were not chosen, then retell it in your own words. Friends, tell a friend one thing you are working to improve, listen to theirs, and pray together.`,
    teen: `I AM DOING A GREAT WORK: NOT SELECTED, RIGHTLY RECEIVED, AND BACK TO WORK. Tryouts, applications, auditions, scholarships: you will not get every one. This lesson is about how to take a no well.

THE WORD FIRST. "he putteth down one, and setteth up another" (Psalms 75:7) Promotion is finally Yahweh’s. "I know thy works" (Revelation 2:19) "without respect of persons judgeth according to every man’s work" (1 Peter 1:17)

THE CASE. An adult applied for a senior project-manager role inside their own organization and was not chosen. The manager gave three reasons: a presentation so packed the main points disappeared; the other candidate’s stronger technical knowledge; and a decision that compared candidates instead of scoring one alone. The manager also said they were doing great work, it was close, and offered coaching.

HEAR IT. "swift to hear, slow to speak, slow to wrath" (James 1:19) "Whoso loveth instruction loveth knowledge" (Proverbs 12:1)

FEEDBACK VERSUS REASONS. Feedback says what to improve. A justification says why the other person won, by which criteria, weighted how. This person got clearer feedback than justification. Ask for the second respectfully, and accept that some of it may stay private. Qualified is not the same as strongest.

LEAD WITH THE POINT. "make it plain upon tables, that he may run that readeth it" (Habakkuk 2:2) One headline, then evidence.

RESULTS, NOT RANK. Years of service are real, but the case is results against the criteria. "comparing themselves among themselves, are not wise" (2 Corinthians 10:12) "Let another man praise thee" (Proverbs 27:2) And never use a coworker’s private story to make your case.

THE NEXT-TIME PLAN. Ask which skills and measurable results would make you competitive. Write a plan. Keep proof of your work. "Every purpose is established by counsel" (Proverbs 20:18)

FEELINGS VERSUS FACTS. The person wrote that the thought their team had not backed them was a feeling, not a fact. That is a skill worth learning young. When you lose, your mind writes a story fast: they did not like me, it was rigged, nobody supported me. Some of that may be true. Most of the time, it is not proven. Separate what you know from what you feel, and only act on what you know. Talk the feelings through with Yahweh and with someone you trust, not with the whole group chat. And when you talk to the person who decided, ask what you can build, not why they were wrong. Then thank them for telling you the truth. People remember who took a hard answer with grace, and they remember it the next time a choice comes up. A no handled well is often the first line of the next yes. Keep your proof: projects, results, thank-you notes. Put them in one folder so you are ready. Next time, open your presentation with one sentence that says why you.

THE SMALL THINGS. You may sit on the bench this season. Show up anyway. Practice harder. Encourage the starter. Ask the coach for one skill to work on, then work on it every day until the next tryout. "thou hast been faithful over a few things, I will make thee ruler over many things" (Matthew 25:21)

WAITING AND CHEERING. Joseph sat forgotten for two years, "Yet did not the chief butler remember Joseph, but forgat him" (Genesis 40:23) yet "the word of the LORD tried him" (Psalms 105:19) Cheer for the winner: "Rejoice with them that do rejoice" (Romans 12:15) Then: "I am doing a great work, so that I cannot come down" (Nehemiah 6:3)

TALK ABOUT IT TOGETHER. Parents, ask your son or daughter one open question today: what is the hardest no you have gotten, and what did you learn from it? Listen to the end before you answer, then teach one verse, Psalms 75:7. Teens, ask your mom, dad or a grandparent about a time they were not chosen at work, and retell it in your own words. Then tell a friend one skill you will build before your next tryout or application, listen to theirs, and pray together.`,
    senior: `I AM DOING A GREAT WORK: NOT SELECTED, RIGHTLY RECEIVED, AND BACK TO WORK. Many of us have been passed over at some point in a long working life, and some of us have done the choosing. This lesson considers how a decision of selection may be received with grace, and how the next season may be prepared.

THE WORD BEFORE THE WORK. "For promotion cometh neither from the east, nor from the west, nor from the south" (Psalms 75:6) "he putteth down one, and setteth up another" (Psalms 75:7) The Lord of the church says to His servants, "I know thy works, and charity, and service, and faith, and thy patience" (Revelation 2:19)

THE OCCASION. An internal candidate for a senior project-management position was not selected. In a private conversation the hiring manager named three differences: a presentation so full that its principal points were obscured; the greater technical knowledge of the selected candidate; and a decision that weighed all the candidates together rather than judging one performance alone. The manager also affirmed that the candidate was doing excellent work, described the decision as close, and offered assistance.

RECEIVING CORRECTION. "swift to hear, slow to speak, slow to wrath" (James 1:19) "The ear that heareth the reproof of life abideth among the wise" (Proverbs 15:31)

COUNSEL AND JUSTIFICATION. The candidate observed that the conversation answered what to improve more fully than why another was preferred. Both questions are proper; the second may be asked respectfully, with the understanding that not every weighing can be disclosed. To be qualified is not to be the strongest candidate on a given day.

PLAINNESS. "make it plain upon tables, that he may run that readeth it" (Habakkuk 2:2)

THE MEASURE OF A RECORD. Length of service and the regard of colleagues are genuine, yet the persuasive case is results measured against the position’s criteria. Scripture cautions against "comparing themselves among themselves" (2 Corinthians 10:12) and counsels, "Let another man praise thee, and not thine own mouth" (Proverbs 27:2) The confidences of colleagues are never to be used as evidence.

THE COUNSEL OF EXPERIENCE. Those of us who have waited know the value of a written plan and of patience, and those of us who have done the choosing know how close many such decisions are, and how little they say about a person’s worth. Our part now may be to sit with a younger colleague after such a day and help them hear it rightly, as someone once did for us. Experience given away in that hour is among the most valuable things an elder can offer a younger worker, and it costs nothing but time and a listening ear. Joseph was forgotten by the butler for two full years, "Until the time that his word came: the word of the LORD tried him" (Psalms 105:19) and patience has "her perfect work" (James 1:4) "Every purpose is established by counsel" (Proverbs 20:18)

THE STEPS ARE HIS. A plan written after disappointment is still a plan made in faith: "A man’s heart deviseth his way: but the LORD directeth his steps" (Proverbs 16:9) "they that wait upon the LORD shall renew their strength" (Isaiah 40:31) Many of us can testify, looking back over decades, that a door closed in one season was not the last door, that the disappointment taught what success would not have taught, and that faithfulness in the lesser place prepared us for what came: "thou hast been faithful over a few things, I will make thee ruler over many things" (Matthew 25:21)

GRACE TOWARD THE ONE CHOSEN, AND RETURN TO THE WALL. "Rejoice with them that do rejoice" (Romans 12:15) "I am doing a great work, so that I cannot come down" (Nehemiah 6:3) Jesus, the Lamb of Yahweh and His Eternal Son, overlooks no faithful servant.

TALK ABOUT IT TOGETHER. Grandparents and parents, sit with a child or grandchild this week and tell them of a time you were passed over and what you did next; listen to their questions to the end before you counsel, then teach them one verse, Nehemiah 6:3. Children and grandchildren, ask your grandparents or parents what they wish someone had told them after a hard no, and retell it in your own words. Then tell a friend of long standing how you have learned to receive correction, listen to their counsel, and pray together.`,
  },
  quiz: {
    questions: [
      {
        q: 'According to Psalms 75:6-7, where does promotion finally come from?',
        options: ['From the east or the west', 'From the judge who putteth down one, and setteth up another', 'Only from years of service'],
        answer: 1,
        explain: 'A selection is real and important, but it is not the last word. "he putteth down one, and setteth up another" (Psalms 75:7)',
      },
      {
        q: 'What does Revelation 2:19 say Jesus knows?',
        options: ['Only the results', 'Thy works, and charity, and service, and faith, and thy patience', 'Nothing about work'],
        answer: 1,
        explain: 'No faithful work goes unseen by Him. "I know thy works" (Revelation 2:19)',
      },
      {
        q: 'What does James 1:19 ask of someone receiving hard feedback?',
        options: ['Be quick to argue', 'Be swift to hear, slow to speak, slow to wrath', 'Say nothing ever'],
        answer: 1,
        explain: 'Listening comes first, even when it stings. "let every man be swift to hear" (James 1:19)',
      },
      {
        q: 'What does Proverbs 15:32 promise the one who hears reproof?',
        options: ['Shame', 'Understanding', 'A raise'],
        answer: 1,
        explain: 'Correction rightly heard grows a person. "he that heareth reproof getteth understanding" (Proverbs 15:32)',
      },
      {
        q: 'What is the difference the candidate noticed between feedback and a selection justification?',
        options: [
          'There is none',
          'Feedback says what to improve; a justification says why the other candidate was stronger, by which criteria',
          'Feedback is always dishonest',
        ],
        answer: 1,
        explain: 'Ask for both respectfully, and accept that some weighing stays private. "Every purpose is established by counsel" (Proverbs 20:18)',
      },
      {
        q: 'What does Habakkuk 2:2 say about how a message should be written?',
        options: ['Make it long', 'Make it plain upon tables, that he may run that readeth it', 'Hide the main point'],
        answer: 1,
        explain: 'Lead with the main point; a strong record can hide behind too many slides. "Write the vision, and make it plain" (Habakkuk 2:2)',
      },
      {
        q: 'What does 2 Corinthians 10:12 say about comparing ourselves among ourselves?',
        options: ['It is wise', 'They that do so are not wise', 'It is required'],
        answer: 1,
        explain:
          'Argue from results against the criteria, not from comparison or tenure. "Let another man praise thee, and not thine own mouth" (Proverbs 27:2)',
      },
      {
        q: 'What happened to Joseph after he helped the chief butler (Genesis 40:23)?',
        options: ['He was freed at once', 'The butler forgot him', 'He was made king'],
        answer: 1,
        explain:
          'Joseph waited two more years, and the psalm says why: "Until the time that his word came" (Psalms 105:19). "Yet did not the chief butler remember Joseph, but forgat him" (Genesis 40:23)',
      },
      {
        q: 'How should we treat the person who was chosen, according to Romans 12:15?',
        options: ['Avoid them', 'Rejoice with them that do rejoice', 'Compete against them'],
        answer: 1,
        explain:
          'You can respect a decision without agreeing with every reason. "in lowliness of mind let each esteem other better than themselves" (Philippians 2:3)',
      },
      {
        q: 'What did Nehemiah answer the voices calling him off the wall?',
        options: ['I will come down at once', 'I am doing a great work, so that I cannot come down', 'The work can wait'],
        answer: 1,
        explain: 'Back to work, heartily, as to the Lord. "whatsoever ye do, do it heartily, as to the Lord" (Colossians 3:23)',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'Promotion cometh neither from the east (Psalms 75:6-7).',
      'I know thy works (Revelation 2:19; 1 Peter 1:17).',
      'Swift to hear (James 1:19; Proverbs 15:31-32).',
      'Make it plain (Habakkuk 2:2).',
      'Not comparing among ourselves (2 Corinthians 10:12; Proverbs 27:2).',
      'Purposes established by counsel (Proverbs 20:18).',
      'The forgotten Joseph (Genesis 40:23; Psalms 105:19; James 1:4).',
      'I am doing a great work (Nehemiah 6:3; Romans 12:15).',
    ],
    howToRun:
      'Sixty minutes, gently: some in the room carry a recent no. 0-10: read Psalms 75:6-7 and Revelation 2:19 aloud. 10-20: the account, told without names. 20-30: hearing correction (James 1:19; Proverbs 15:31-32), and feedback versus justification. 30-40: plainness (Habakkuk 2:2) and results over comparison (2 Corinthians 10:12; Proverbs 27:2). 40-50: the forward plan and the wait (Proverbs 20:18; Genesis 40:23; Psalms 105:19). 50-60: rejoice with the chosen and back to the wall (Romans 12:15; Nehemiah 6:3), then the talk-together directions.',
    discussionPrompts: [
      'When were you not chosen, and what did you do next?',
      'What is the difference between feedback and a reason for a decision?',
      'What would your main point be, in one sentence, if you presented tomorrow?',
      'How can you congratulate someone sincerely when you wanted their place?',
    ],
  },
};
