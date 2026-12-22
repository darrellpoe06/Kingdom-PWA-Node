// =============================================================================
// sov138-fill - build Sovereign A.I. week 138 as its own file (DR-2191)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video through the app's Research
// lesson door; app lesson row 490634c1-9eb2-45cf-9074-91a729902a75. A one-speaker
// commentary (narrator unnamed) warns that proposed American laws would ban the
// public download of open-weight A.I. models, and argues the real aim is to keep
// the tools of new wealth in a few large companies' hands. He names industry
// leaders and says what they told lawmakers; he praises hosting models beyond
// export controls and spreading them through encrypted and peer-to-peer channels.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 138, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen.
// Of its candidates the lesson teaches Proverbs 22:22, 1 Peter 2:16, Isaiah 5:8,
// Romans 13:1, Acts 5:29, Isaiah 10:1, Proverbs 22:7, Ecclesiastes 9:15 and Micah
// 4:4. The rest come from the Word's own usage: the woe in its setting (Isaiah
// 10:2), the Lord pleading the poor man's cause (Proverbs 22:23), no smith in
// Israel, read in its setting (1 Samuel 13:19, 13:20, 13:22), the withheld grain
// (Proverbs 11:26), the ruler for good and the dues owed (Romans 13:2, 13:3, 13:4,
// 13:7; 1 Peter 2:13, 2:17; Titus 3:1; Matthew 22:21), prayer for rulers (1
// Timothy 2:1, 2:2; Jeremiah 29:7), liberty that serves (Galatians 5:13), the
// prince who takes gifts (Proverbs 29:4; 28:16), testing a voice (Proverbs 18:17;
// 14:15), the open hand (Proverbs 3:27; Matthew 10:8), and why He allows it
// (Psalms 10:14; Ecclesiastes 4:1; Psalms 146:3; Proverbs 21:1; Psalms 24:1).
//
// CARE (DR-2084, DR-0100). His verdicts on politicians, executives and the elite
// are his. Every bill name, power and figure is his report (the bill's name may
// be misheard). The industry figures' words are his report. His call to spread
// models beyond export controls is tested against lawful authority, never repeated
// as advice.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 35 (the new
// players: open weights and a just weight) and week 124 (the grass withereth, the
// book remains). NEW HERE: who may hold the tools.
//
// re-review: 2027-03-22.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 138;
const ADDED = '2026-12-22';
const HELD = [];
const ID = 'sov138-there-was-no-smith-found-throughout-all-the-land';
const TITLE = 'There was no smith found throughout all the land - who may hold the tools, the rulers and the poor, and a free man under lawful authority';
// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov${WEEK}: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov${WEEK}: reference does not resolve in the corpus -> "${r}"`);
  return t;
}

const TOKEN = /\{\{kjv:([^}|]+?)(?:\|([^}]+))?\}\}/g;
const readerRefs = [];
const seenReader = new Set();

function fill(text, isReaderPlace = false) {
  return String(text).replace(TOKEN, (_, ref, part) => {
    const r = ref.trim();
    const t = verseText(r);
    let q = t;
    if (part) {
      if (!t.includes(part)) throw new Error(`sov${WEEK}: "${part}" is not in ${r}`);
      q = part;
    }
    if (isReaderPlace && !seenReader.has(r)) {
      seenReader.add(r);
      readerRefs.push(r);
    }
    return `"${q}" (${r})`;
  });
}

function fillDeep(value) {
  if (typeof value === 'string') return fill(value);
  if (Array.isArray(value)) return value.map(fillDeep);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = fillDeep(v);
    return out;
  }
  return value;
}

const REVIEW = 're-review: 2027-03-22';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, by the speaker alone and taught as his: that lawmakers of both parties are pushing to classify open-weight models as a national security threat; that a bill he names would give the Commerce Department sweeping powers over A.I. (the name may be misheard in the captions); that an export control would require developers to verify the identity and location of everyone who downloads their code; that leaders of large A.I. companies asked Congress for licenses or warned that open models could help hackers; that the last two years saw unprecedented wealth created by A.I.; and that large companies monitor every prompt. His verdicts on politicians, executives and the elite are his. None of it is checked here. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A man made a video saying new laws might stop people from downloading some computer brains. That is what he says. We have not checked it. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Everything about the laws, the bill's name, and what company leaders said is the speaker's report. We haven't checked it, and the bill's name might be misheard. His opinions about politicians and the elite are his. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. The bills, the powers, the download checks and the leaders' words are the speaker's report, unchecked here; the bill's name may be misheard. His verdicts on whole groups are his. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The account of the proposed laws, the powers they would grant, and the words of the industry leaders belong to the speaker, and we have not checked them; his verdicts on politicians and the wealthy are his own. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with your children tonight and ask them one open question: who should be allowed to own powerful tools? Listen all the way to the end, then teach them 1 Samuel 13:19-20. Children, ask your mother or father how they decide whether to obey a rule they think is unfair. Then ask a friend to read Romans 13:1-7 with you this week, talk about it honestly, and pray for one another and for those in authority.`,
  child: `TALK ABOUT IT TOGETHER. Parents, read Micah 4:4 with your children at bedtime and ask them what it would mean for every family to have what it needs. Kids, ask your parents why we pray for leaders. Tell a friend one thing you share freely, and then pray with that friend.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids one question tonight: is it fair when a few people control a tool everyone needs? Listen first, then read Isaiah 5:8 together. Kids, ask your parents how they respond to a law they disagree with. Read 1 Peter 2:16 with a friend this week, and pray for each other and for our leaders.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your teenage children one honest question tonight: if a law kept a useful tool from ordinary people, what would be the right way to respond? Listen to the end, then read Romans 13:1-7 together. Teens, ask your parents how they have spoken up lawfully. Read 1 Samuel 13:19-22 with a friend, and pray for each other.`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and tell them about a time ordinary people won a fair share of something the powerful held. Ask your own family how they pray for those in authority, and listen to the end. Call a friend of many years who served in public life, and pray together for wise laws.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. In the days of Saul, Israel's oppressors controlled every forge: {{kjv:1 Samuel 13:19}} {{kjv:1 Samuel 13:20}} {{kjv:1 Samuel 13:22}} That is the Word's own picture of what it costs a people when a few hold the tools. And Yahweh pronounced woe on those who gather everything to themselves: {{kjv:Isaiah 5:8}} He pleads the poor man's cause: {{kjv:Proverbs 22:22}} {{kjv:Proverbs 22:23}}`,
  `WHAT WAS SENT. A one-speaker commentary sent in through the app. He warns that lawmakers of both parties are pushing bills to ban the public download of open-weight A.I. models, ones whose design and trained weights anyone can download and run on a decent home computer. The stated reason is keeping advanced A.I. from rival nations; he says the real target is ordinary people, and that large companies are lobbying for these rules to build a moat around their business and force everyone to rent their services forever. He says leaders of large A.I. companies asked Congress for licenses and warned that open models could help hackers. He praises developers who host models outside the reach of export controls and share them through encrypted and peer-to-peer channels. Every bill, power and quotation is his report, and his verdicts on whole groups are his. Week 35 taught open weights and a just weight, and week 124 taught small models; this week does not repeat them.`,
  `WHO MAY HOLD THE TOOLS. The Word's picture of a good society is every family with its own means: {{kjv:Micah 4:4}} {{kjv:1 Kings 4:25}} Withholding what people need for gain is named: {{kjv:Proverbs 11:26}} {{kjv:Proverbs 22:7}} And the poor man's wisdom is too easily forgotten: {{kjv:Ecclesiastes 9:15}} {{kjv:Ecclesiastes 9:16}} The speaker's concern that a few will hold what many need is a concern the Word shares.`,
  `THE RULERS AND THE POOR. Yahweh's woe to Judah's rulers in Isaiah's day is a pattern for every lawmaker: {{kjv:Isaiah 10:1}} {{kjv:Isaiah 10:2}} A prince who takes gifts overthrows the land: {{kjv:Proverbs 29:4}} {{kjv:Proverbs 28:16}} If the speaker is right that companies are buying rules that shut others out, that is the very thing these verses name. Whether he is right must be tested: {{kjv:Proverbs 18:17}} {{kjv:Proverbs 14:15}}`,
  `A FREE MAN UNDER LAWFUL AUTHORITY. Here the Word draws a line the speaker does not. Authority is ordained by Yahweh: {{kjv:Romans 13:1}} {{kjv:Romans 13:2}} {{kjv:Romans 13:3}} {{kjv:Romans 13:4}} {{kjv:Romans 13:7}} Believers are free, but not to use liberty as a cover: {{kjv:1 Peter 2:13}} {{kjv:1 Peter 2:16}} {{kjv:1 Peter 2:17}} {{kjv:Titus 3:1}} {{kjv:Galatians 5:13}} The apostles refused a command to stop preaching: {{kjv:Acts 5:29}} That is the line: when a law commands sin. A law about downloading software does not command sin. So his call to move tools beyond lawful export controls and spread them through hidden channels is not counsel this house follows; the Word's way is to speak, to petition, to vote, and to keep the law while working to change it. {{kjv:Matthew 22:21}}`,
  `PRAY AND SPEAK. {{kjv:1 Timothy 2:1}} {{kjv:1 Timothy 2:2}} {{kjv:Jeremiah 29:7}} The open hand is still the Word's way for what we lawfully hold: {{kjv:Proverbs 3:27}} {{kjv:Matthew 10:8}}`,
  `WHY HE ALLOWS IT. Why would Yahweh let the powerful gather the tools of a new age into a few hands? The gathering is man's, and He sees it: {{kjv:Psalms 10:14}} {{kjv:Ecclesiastes 4:1}} He warns against trusting princes: {{kjv:Psalms 146:3}} The rulers' hearts are in His hand: {{kjv:Proverbs 21:1}} And the earth and its tools are His: {{kjv:Psalms 24:1}}`,
  `WEIGHED BY THE WORD. The speaker is near His Ways in caring that ordinary people keep access to the tools of their age, for {{kjv:Isaiah 5:8|Woe unto them that join house to house}}, and in asking whether those who profit from a rule are the ones writing it (Proverbs 29:4). He is far in praising the evasion of lawful controls through hidden channels, for {{kjv:1 Peter 2:16|As free, and not using your liberty for a cloke of maliciousness}}, and partly far in his sweeping verdicts on whole groups. The leaders he names, by his report, raised real concerns about misuse; whether their aim is safety or a moat is not shown here. No one is weighed with contempt.`,
  `THE LAMB. Jesus, the Lamb of Yahweh, rendered to Caesar what was Caesar's and gave freely what was His: {{kjv:John 1:29}}`,
];

const CHILD = `${TITLE}.
FIRST, THE BIBLE. Long ago, Israel's enemies would not let Israel have any blacksmiths. {{kjv:1 Samuel 13:19|Now there was no smith found throughout all the land of Israel}} So the people had to go to their enemies just to sharpen their farm tools. That was not fair.
WHAT HAPPENED. A man made a video about computer helpers. Some of these computer helpers can be downloaded for free and used at home. The man says some leaders want new laws so people can't download them anymore. He thinks big companies want to keep the best tools for themselves. Those are his ideas, and we have not checked them.
YAHWEH CARES ABOUT FAIRNESS. The Bible says {{kjv:Isaiah 5:8|Woe unto them that join house to house}} That means Yahweh does not like it when a few people take everything and leave nothing for others.
YAHWEH STANDS UP FOR THE POOR. The Bible says {{kjv:Proverbs 22:22|Rob not the poor, because he is poor}} Yahweh takes the side of people who have less.
EVERY FAMILY. The Bible says one day everyone will sit under their own vine and fig tree. That means every family will have what it needs.
OBEY THE RULES. The Bible also says to obey leaders. {{kjv:Romans 13:1|Let every soul be subject unto the higher powers}} If we think a rule is unfair, we can speak up and pray. We do not sneak around it.
FREE, BUT GOOD. The Bible says we are free, but we should not use our freedom to do wrong. {{kjv:1 Peter 2:16|not using your liberty for a cloke of maliciousness}}
PRAY FOR LEADERS. The Bible tells us to pray for kings and everyone in charge. Even when we think a leader is wrong, we still pray for them, because Yahweh can change hearts. TAKE CARE OF YOUR TOOLS. Families can own good tools and take care of them, like a hammer, a bike, or a computer. When we own our tools and use them well, we can help other people too.
SHARE. Jesus said {{kjv:Matthew 10:8|freely ye have received, freely give}}
WHY DOES YAHWEH LET A FEW PEOPLE KEEP THE BEST THINGS? People can be greedy. Yahweh sees it, and He cares about people who have less. Everything really belongs to Him.
WEIGHED BY THE WORD. Wanting everyone to have good tools is Yahweh's way. Sneaking around the rules is not.
JESUS. Jesus is the Lamb of Yahweh. He obeyed the rules and gave freely. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, help me share, obey, and speak up kindly when things are not fair. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. In Saul's time, the Philistines made sure {{kjv:1 Samuel 13:19|there was no smith found throughout all the land of Israel}}, so Israel couldn't make weapons or even sharpen plows without going to them. Controlling the tools meant controlling the people.
THE VIDEO. A commentator warns that lawmakers want to ban downloading open-weight A.I. models, the kind anyone can run on their own computer. He says the stated reason is national security, but the real goal is to keep powerful tools with a few giant companies so everyone else has to rent from them. He also cheers developers who move models offshore and share them through hidden networks. Those claims and opinions are his.
THE WOE. {{kjv:Isaiah 5:8|Woe unto them that join house to house, that lay field to field}} Yahweh doesn't like it when a few gather everything. He stands up for the poor: {{kjv:Proverbs 22:22|Rob not the poor, because he is poor}}
UNFAIR LAWS. Isaiah also warned rulers who make unfair laws that take from the needy. Proverbs says a ruler who takes bribes ruins the land. If companies are buying laws to shut others out, the Bible names it. But we have to check if that's really what's happening, because the first person to tell a story sounds right until someone else asks questions.
WHERE THE BIBLE DRAWS THE LINE. {{kjv:Romans 13:1|Let every soul be subject unto the higher powers}} We're free, but {{kjv:1 Peter 2:16|not using your liberty for a cloke of maliciousness}} The apostles disobeyed only when told to stop preaching. A download law isn't a command to sin. So sneaking around it through hidden channels isn't the Bible's way. Speaking up, voting, and petitioning are.
PRAY FOR LEADERS. Paul says pray for everyone in authority so we can live quiet, godly lives. That includes the leaders you'd never vote for. OWN YOUR TOOLS LAWFULLY. There's nothing wrong with a family or a small business running its own tools at home, as long as it follows the law. Owning your tools means you're not stuck renting from someone forever, and it means you can share what you build. Do it in the open, inside the rules, and speak up when the rules seem unfair.
SHARE WHAT YOU CAN. {{kjv:Matthew 10:8|freely ye have received, freely give}} Lawful open sharing is a good thing.
WHY HE ALLOWS IT. Why does Yahweh let the powerful grab the tools? People are greedy, and He sees it. He says don't put your trust in princes. Leaders' hearts are in His hand, and the earth is His.
WEIGHED BY THE WORD. The speaker is near in caring that regular people keep access to good tools. He's far in cheering people who dodge the law. His opinions about whole groups are his. No contempt.
WHAT YOU CAN DO. If you care about a law, learn it, talk to your representatives, and pray. That's how believers change things.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and He paid His taxes and gave freely.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE STANDARD. Under Saul, the Philistines kept the forges: {{kjv:1 Samuel 13:19|Now there was no smith found throughout all the land of Israel}} Israel had to go to them to sharpen every plow, and on the day of battle almost no one had a sword. Whoever holds the tools holds the people.
THE VIDEO. A commentator says lawmakers in both parties want to ban downloading open-weight models, which anyone can run on a home computer. The official reason is keeping A.I. from rival nations. His claim is that big companies are lobbying for these rules to lock everyone into renting their services. He also praises developers who host models beyond export rules and pass them along through encrypted and peer-to-peer channels. All of that is his report and his view.
THE WOE. {{kjv:Isaiah 5:8|Woe unto them that join house to house, that lay field to field}} Gathering everything into a few hands is something Yahweh names. And {{kjv:Proverbs 22:22|Rob not the poor, because he is poor}}, for He pleads their cause.
UNJUST RULES. Isaiah's woe on those who write unfair decrees that rob the needy is a pattern for every lawmaker. Proverbs says a ruler who takes gifts overturns the land. If the speaker is right, the Word names it. Whether he is right must be tested, because the first to speak seems just until his neighbor searches him out.
THE LINE. {{kjv:Romans 13:1|Let every soul be subject unto the higher powers}} Peter adds that we are free, yet {{kjv:1 Peter 2:16|not using your liberty for a cloke of maliciousness}} The apostles refused only a command to stop preaching. A software rule does not command sin. So moving tools past lawful controls through hidden channels is not the Bible's answer. Speaking, voting, petitioning and keeping the law while working to change it are.
PRAY. Paul says to pray for kings and all in authority, so that we may live quietly. That is not a call to be silent; it is a call to keep our hearts right while we speak. OWN LAWFULLY. A household or a small shop may run its own tools at home, and that independence is worth protecting. But protect it inside the law, openly, where your neighbors and your leaders can see what you do and why.
SHARE. {{kjv:Matthew 10:8|freely ye have received, freely give}} Lawful sharing is good.
WHY HE ALLOWS IT. Why does Yahweh let the powerful gather new tools? The gathering is ours, and He sees it. Don't trust princes. The king's heart is in His hand. The earth and its tools are His.
WEIGHED BY THE WORD. The speaker is near in caring that ordinary people keep their tools. He is far in praising evasion of lawful rules, and partly far in his verdicts on whole groups. No contempt.
WHAT TO DO WITH THIS. If a law worries you, read it yourself, contact your representatives, and pray. Build and share lawfully.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} who rendered to Caesar and gave freely.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. In the days of Saul the Philistines saw to it that {{kjv:1 Samuel 13:19|there was no smith found throughout all the land of Israel}}, so that every plowman had to go down to his oppressor to sharpen his share, and on the day of battle no sword was found in the hand of the people.
WHAT WAS SENT. A commentator warns that proposed laws would forbid the public download of open-weight A.I. models, which anyone may run on a home computer, and argues that large companies seek such laws to keep the tools of a new age in their own hands; he also commends those who move models beyond export controls and share them through hidden channels. His account and his verdicts are his own.
THE WOE. {{kjv:Isaiah 5:8|Woe unto them that join house to house, that lay field to field}}, and {{kjv:Proverbs 22:22|Rob not the poor, because he is poor}}, for Yahweh will plead their cause. Many of us have seen a few hands gather what many needed.
UNJUST DECREES. Isaiah's woe upon those who write grievous decrees that turn aside the needy stands as a pattern for every lawmaker, and the proverb says that a king who receiveth gifts overthroweth the land. Yet the speaker's charge must be tested, for he that is first in his own cause seemeth just.
THE LINE. {{kjv:Romans 13:1|Let every soul be subject unto the higher powers}}, and we are free, {{kjv:1 Peter 2:16|not using your liberty for a cloke of maliciousness}}. The apostles refused only a command to cease preaching; a law about software commands no sin. The Word's way is to speak, petition, vote and keep the law while laboring to change it, not to slip around it through hidden channels.
PRAY. Supplications and prayers are to be made for kings and all in authority, that we may lead a quiet and peaceable life. OWN LAWFULLY. Many of us kept our own tools and our own small shops for decades, independent of any great company, and we did it in the open, under the law, which is the freedom worth teaching our grandchildren.
SHARE. {{kjv:Matthew 10:8|freely ye have received, freely give}}; lawful open sharing honors Him.
WHY HE ALLOWS IT. Many of us have asked why Yahweh lets the powerful gather new tools. The gathering is man's and He beholds it; He bids us not trust in princes; the king's heart is in His hand; and the earth is His.
WEIGHED BY THE WORD. The speaker is near in caring that ordinary people keep their tools, far in praising the evasion of lawful controls, and partly far in sweeping verdicts. No contempt.
FOR OUR GRANDCHILDREN. They will live under laws about these tools. We can teach them to read the law, to speak to those who make it, to pray for them, and to build and share within it.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} who rendered to Caesar the things that are Caesar's. {{kjv:Matthew 22:21}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a commentary through the app's lesson door: a speaker warns that proposed laws would ban downloading open-weight A.I. models and keep new tools in a few hands.
THE WORD FIRST. {{kjv:1 Samuel 13:19|Now there was no smith found throughout all the land of Israel}} {{kjv:Isaiah 5:8|Woe unto them that join house to house}}
THE BRIGHT LINE. Care that ordinary people keep the tools of their age, and work for it lawfully: speak, petition, vote and pray, never slip around the law through hidden channels.
PLACEMENT. Sovereign A.I., week 138, because a house that owns its own tools must hold them under lawful authority.
CLOSE. Jesus, the Lamb of Yahweh, rendered to Caesar and gave freely.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 138 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One tool your household depends on that a few hands control. One lawful step you could take about it. One leader you will pray for by name. {{kjv:1 Timothy 2:2|For kings, and for all that are in authority}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:1 Samuel 13:19}} {{kjv:Isaiah 5:8}} {{kjv:Proverbs 22:22}} {{kjv:Romans 13:1}} {{kjv:1 Peter 2:16}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on the tools you hold.
First, read 1 Samuel 13:19-22. Write down what it cost Israel to have no smith.
Second, read Isaiah 5:8 and Proverbs 22:22-23. Write one sentence on what Yahweh says of gathering what others need.
Third, read Romans 13:1-7 and 1 Peter 2:13-17. Write down where the Word draws the line on obeying a law you dislike.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the tool. Name one tool your household relies on that you do not control.
Two: the lawful step. Name one way to keep access lawfully: a local copy you are allowed to keep, a letter, a vote, a petition.
Three: the prayer. Name one leader you will pray for by name each day.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Take the lawful step you named.
Pray for the leader you named each day.
At the end of the week, answer three questions to the person who is asking. What tool did you weigh? What lawful step did you take? Whom did you pray for?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A commentary sent through the lesson door, answered from the Word. {{kjv:1 Samuel 13:19|there was no smith found throughout all the land of Israel}}`,
    `The woe on gathering. {{kjv:Isaiah 5:8|Woe unto them that join house to house}}`,
    `The poor man's cause. {{kjv:Proverbs 22:22|Rob not the poor, because he is poor}}`,
    `Every man under his vine. {{kjv:Micah 4:4|they shall sit every man under his vine and under his fig tree}}`,
    `Subject to the powers. {{kjv:Romans 13:1|Let every soul be subject unto the higher powers}}`,
    `Free, without a cloke. {{kjv:1 Peter 2:16|not using your liberty for a cloke of maliciousness}}`,
    `Where the line is. {{kjv:Acts 5:29|We ought to obey God rather than men}}`,
    `Pray for those in authority. {{kjv:1 Timothy 2:2|For kings, and for all that are in authority}}`,
    `Week 35 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, who rendered to Caesar and gave freely.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The tool library',
      body: `This is an openly made-up story. A town's only hardware store closed, and the nearest one charged rental fees most families could not pay. A retired machinist and his neighbors started a tool library in a church basement, with a signed lending agreement, a sign-out sheet and the town's blessing. When a company later lobbied the council to ban free tool lending, the members did not hide the tools. They went to the meeting, spoke one by one, and brought a petition. The council kept the library open. The machinist had painted one verse above the door: {{kjv:Micah 4:4|they shall sit every man under his vine and under his fig tree; and none shall make them afraid}}`,
      verse: 'Micah 4:4',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The shortcut that cost the shop',
      body: `This is an openly made-up story. A young developer believed a new rule was unjust, so he quietly moved his company's files to a server overseas to get around it. When it came out, the company was fined and lost its biggest client, and his coworkers lost their jobs. His pastor sat with him afterward and said the rule may well have been wrong, but there had been a lawful way to fight it, and he had not tried it. He handed him a card with a verse on it: {{kjv:1 Peter 2:16|As free, and not using your liberty for a cloke of maliciousness, but as the servants of God}}`,
      verse: '1 Peter 2:16',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What was missing in Israel in 1 Samuel 13:19?',
        options: ['A smith', 'A king', 'A prophet'],
        answer: 0,
        explain: 'Whoever holds the tools holds the people. {{kjv:1 Samuel 13:19}}',
      },
      {
        q: 'What does Isaiah 5:8 pronounce on those who join house to house?',
        options: ['Woe', 'Blessing', 'Nothing'],
        answer: 0,
        explain: 'Gathering everything into a few hands. {{kjv:Isaiah 5:8}}',
      },
      {
        q: 'What does Proverbs 22:22 command?',
        options: ['Rob not the poor, because he is poor', 'Take what you can', 'Ignore the gate'],
        answer: 0,
        explain: 'He pleads their cause. {{kjv:Proverbs 22:22}}',
      },
      {
        q: 'Where does every man sit in Micah 4:4?',
        options: ['Under his vine and under his fig tree', 'In a rented room', 'In the city gate'],
        answer: 0,
        explain: 'Every family with its own means. {{kjv:Micah 4:4}}',
      },
      {
        q: 'What does Romans 13:1 ask of every soul?',
        options: ['Be subject unto the higher powers', 'Resist all rulers', 'Ignore the law'],
        answer: 0,
        explain: 'Authority is ordained by Yahweh. {{kjv:Romans 13:1}}',
      },
      {
        q: 'How does 1 Peter 2:16 say to use liberty?',
        options: ['Not as a cloke of maliciousness', 'However you like', 'To hide what you do'],
        answer: 0,
        explain: 'Free, as His servants. {{kjv:1 Peter 2:16}}',
      },
      {
        q: 'When did the apostles say they must obey Yahweh first, in Acts 5:29?',
        options: ['When commanded to stop preaching', 'Whenever a law was inconvenient', 'Never'],
        answer: 0,
        explain: 'The line is a command to sin. {{kjv:Acts 5:29}}',
      },
      {
        q: 'What does Proverbs 29:4 say of a king who receiveth gifts?',
        options: ['He overthroweth the land', 'He establishes it', 'Nothing'],
        answer: 0,
        explain: 'Rules bought by gifts. {{kjv:Proverbs 29:4}}',
      },
      {
        q: 'For whom does 1 Timothy 2:2 ask us to pray?',
        options: ['Kings and all that are in authority', 'Only our friends', 'No one'],
        answer: 0,
        explain: 'Pray and speak. {{kjv:1 Timothy 2:2}}',
      },
      {
        q: 'Whose is the earth, according to Psalms 24:1?',
        options: ['Yahweh’s', 'The companies’', 'No one’s'],
        answer: 0,
        explain: 'The tools are His too. {{kjv:Psalms 24:1}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read 1 Samuel 13:19-22 and Isaiah 5:8 aloud before you say a word about A.I. Then ask the room: what tool does your household depend on that someone else controls?
MINUTES 0 TO 10 - NO SMITH IN ISRAEL. 1 Samuel 13:19-22. Name week 35.
MINUTES 10 TO 20 - WHO MAY HOLD THE TOOLS. Micah 4:4; 1 Kings 4:25; Proverbs 11:26; 22:7; Ecclesiastes 9:15-16.
MINUTES 20 TO 30 - THE RULERS AND THE POOR. Isaiah 10:1-2; Proverbs 22:22-23; 29:4; 28:16; Proverbs 18:17.
MINUTES 30 TO 40 - THE LINE. Romans 13:1-7; 1 Peter 2:13-17; Titus 3:1; Galatians 5:13; Acts 5:29; Matthew 22:21.
MINUTES 40 TO 50 - PRAY AND SPEAK, AND WHY HE ALLOWS IT. 1 Timothy 2:1-2; Jeremiah 29:7; Psalms 10:14; 146:3; Proverbs 21:1; Psalms 24:1.
MINUTES 50 TO 60 - WEIGHED, AND THE CLOSE. John 1:29.`,
    talkingPoints: [
      `No smith in Israel (1 Samuel 13:19).`,
      `Woe to joining house to house (Isaiah 5:8).`,
      `Rob not the poor (Proverbs 22:22).`,
      `Subject to the powers (Romans 13:1).`,
      `Free, without a cloke (1 Peter 2:16).`,
      `Pray for those in authority (1 Timothy 2:2).`,
    ],
    discussionPrompts: [
      `Which tools should every household be able to hold?`,
      `Where does the Word draw the line on obeying a law you dislike?`,
      `What lawful step could you take about a rule you think is unjust?`,
      `How do you pray for leaders you disagree with?`,
    ],
  },
  prayer: `Yahweh, You see when a few gather what many need, and You plead the poor man's cause. Give our leaders wisdom to make just laws, give us courage to speak for what is right through every lawful door, and keep us from using our liberty as a cover. Teach us to hold our tools as Yours and to share them freely. Thank You for Jesus, the Lamb of Yahweh, who rendered to Caesar and gave Himself freely. In Jesus’ Name, Amen.`,
  lesson: [...LESSON, FACTS.lesson, TALK.lesson].join('\n\n'),
  levels: { child: CHILD, youth: YOUTH, teen: TEEN, senior: SENIOR },
};
const filled = fillDeep({ ...MODULE, anchor: { ...MODULE.anchor, ref: '' } });
readerRefs.length = 0;
seenReader.clear();
filled.bigIdea = fill(MODULE.bigIdea, true);
filled.inApp = fill(MODULE.inApp, true);
filled.lesson = fill(MODULE.lesson, true);
filled.levels = {
  child: fill(CHILD, true),
  youth: fill(YOUTH, true),
  teen: fill(TEEN, true),
  senior: fill(SENIOR, true),
};
filled.anchor.theme = fill(MODULE.anchor.theme);
filled.anchor.ref = readerRefs.join('; ');

// -----------------------------------------------------------------------------
// Refuse to write a lesson that fails its own measures
// -----------------------------------------------------------------------------
const { fourBandFaults, fk, words, overlapOf, FOUR_BANDS } = await import('../app/src/__tests__/fixtures/four-band-ladder.js');
const adultWords = words(filled.lesson);
console.log(`sov${WEEK}: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov${WEEK}: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov${WEEK}: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : `sov${WEEK}: no four-band faults`);
  console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} anchor references`);
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error(`sov${WEEK}: refusing to write a lesson that fails the four-band ladder`);
}

const out = writeSovLessonFile({
  module: filled,
  added: ADDED,
  held: HELD,
  header: [
    `// sov${WEEK} - ${TITLE} (DR-2191).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row 490634c1-9eb2-45cf-9074-91a729902a75, a commentary on proposed bans of open-weight models; his claims reported, his evasion counsel tested and not repeated.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
