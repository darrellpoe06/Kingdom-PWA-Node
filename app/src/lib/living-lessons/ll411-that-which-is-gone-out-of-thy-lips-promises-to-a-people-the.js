// L411 — That Which Is Gone Out of Thy Lips: Promises to a People, the Receipts, and the Price of Desperation (DR-1941).
// From an app lesson row (f426edc9-f6b9-44b7-902a-36a5f107e317), sent through the Research page lesson door: machine
// captions (youtube-asr) of a public television interview (YouTube C98i1AS4oRQ) with the head of Color of Change, a
// national racial-justice organization, on its new tracker of companies that made public promises to Black workers
// and communities in 2020 and later walked them back. The captions were read, not heard; no one is quoted from them;
// the guest is not named, since the captions' spelling of her name could not be confirmed.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; of
// its 24 candidates the lesson teaches Deuteronomy 23:23, 1 Kings 8:56 and Isaiah 55:1. The rest come from the
// Word's own usage on vows (Ecclesiastes 5:4-5; Psalms 15:4; Matthew 5:37), records (Esther 6:1-2; Malachi 3:16),
// the price of the poor (Amos 8:4-6; Proverbs 22:16, 22:22) and wages (James 5:4; Deuteronomy 24:14; Leviticus 19:13).
//
// NEIGHBORS, NOT REPEATED: L379 (In Returning and Rest, DR-1833) teaches a community staying home and a retailer's
// rollback; the earlier lesson They Called Every One of Them George names the Montgomery bus boycott. This lesson
// cites each once and takes what is new: the vow that must be kept, the record that remembers, and the price set
// by desperation. The guest's political claims about named officials are not carried; the Word is the authority,
// not either side (DR-0098). Two parables with invented people. No color marking is used.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 411;
export const ADDED = '2026-12-16';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. Documented, read through search results on 2026-12-16 (NPR, Fortune, CBS): in January 2025 more than 98 percent of Costco shares voted against a shareholder proposal asking the company to weigh the risks of its diversity programs, and its board defended those programs. Reported, as the guest gave them and not found elsewhere in our search: the tracker and its list of twelve companies, the claim that companies price by a shopper’s desperation and pay by a worker’s debt, that companies who kept their promises did as well or better, and that one retailer’s chief executive left over the backlash. Not carried: the guest’s claims about named officials and parties, and her name. re-review: 2027-03-16.';

export default {
  id: 'll411-that-which-is-gone-out-of-thy-lips-promises-to-a-people-the',
  title: 'That Which Is Gone Out of Thy Lips: Promises to a People, the Receipts, and the Price of Desperation',
  bigIdea: `THAT WHICH IS GONE OUT OF THY LIPS: PROMISES TO A PEOPLE, THE RECEIPTS, AND THE PRICE OF DESPERATION. In 2020 many companies made public promises to Black workers and communities and called them their deepest values. Many have since walked them back. A national organization now keeps a record of who kept their word and who did not. The Word set the rule for every promise long before any company existed: "That which is gone out of thy lips thou shalt keep and perform; even a freewill offering, according as thou hast vowed unto the LORD thy God, which thou hast promised with thy mouth." (Deuteronomy 23:23)`,
  inApp: `This week, do four things. Keep one promise you have been putting off, even if it costs you ("He that sweareth to his own hurt, and changeth not" (Psalms 15:4)). Write down one promise someone made to your family or church, and when it was made, so it is remembered rightly ("a book of remembrance was written" (Malachi 3:16)). Before you spend money this week, ask whether the business treats the poor fairly, and thank one that does ("honour to whom honour" (Romans 13:7)). Speak up once for someone who has no voice in a decision ("Open thy mouth for the dumb" (Proverbs 31:8)). Provenance, stated plainly: the row holds machine captions of a public television interview; we checked the Costco vote in several news reports; the tracker and the pricing claims are the organization’s own.`,
  anchor: {
    ref: 'Deuteronomy 23:23; Ecclesiastes 5:4; Ecclesiastes 5:5; Psalms 15:4; Matthew 5:37; Proverbs 20:6; 1 Peter 1:7; Esther 6:1; Esther 6:2; Malachi 3:16; Amos 8:4; Amos 8:5; Amos 8:6; Proverbs 22:16; Proverbs 22:22; James 5:4; Deuteronomy 24:14; Leviticus 19:13; Isaiah 55:1; Exodus 23:8; Proverbs 31:8; Proverbs 31:9; Romans 13:7; Galatians 6:9; 1 Kings 8:56; 2 Corinthians 1:20; Deuteronomy 6:7',
    theme:
      'The lesson opens on the vow that must be kept (Deuteronomy 23:23; Ecclesiastes 5:4, 5:5) and the person who keeps it at a cost (Psalms 15:4; Matthew 5:37), weighs public goodness against tested faithfulness (Proverbs 20:6; 1 Peter 1:7), honors the record that remembers (Esther 6:1, 6:2; Malachi 3:16), and judges the price set by desperation and the wage held back (Amos 8:4, 8:5, 8:6; Proverbs 22:16, 22:22; James 5:4; Deuteronomy 24:14; Leviticus 19:13) against Yahweh’s own price for the poor (Isaiah 55:1). It sends the reader to an unbought voice (Exodus 23:8; Proverbs 31:8, 31:9), honor where it is due (Romans 13:7), patience in well doing (Galatians 6:9), and the One whose promises never fail (1 Kings 8:56; 2 Corinthians 1:20), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn that a public promise is a vow, and Yahweh expects it kept: "Better is it that thou shouldest not vow, than that thou shouldest vow and not pay." (Ecclesiastes 5:5)`,
    `You learn why keeping the record matters, as the king’s chronicle remembered a good deed: "And it was found written" (Esther 6:2)`,
    `You learn what the Word says about prices and wages that feed on desperation: "Rob not the poor, because he is poor: neither oppress the afflicted in the gate:" (Proverbs 22:22)`,
    `You leave with a practice for the week: keep one costly promise and honor one faithful business, because "He that sweareth to his own hurt, and changeth not" (Psalms 15:4)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The Lemonade Stand Pledge',
      body: `This is an openly made-up story. Every summer the kids on Maple Street ran a lemonade stand, and this year Darnell, who was ten, made a big sign: Half of Every Dollar Goes to the Animal Shelter. People loved the sign. They paid extra. By the end of June the jar was full, and Darnell started thinking about the new video game at the store. His little sister Kiana had been keeping a notebook of every sale, because she liked numbers. When Darnell said maybe the shelter could have a little less, Kiana opened the notebook and read the total out loud, and then she pointed at the sign. Darnell looked at it for a long time. Then he laughed and said, well, I did write it in giant letters. They walked to the shelter together with exactly half, counted to the penny. The shelter lady took their picture with a puppy named Biscuit and put it on the wall. The next summer the line at their stand was twice as long, because people remembered. Kiana wrote a verse at the top of the new notebook: "pay that which thou hast vowed" (Ecclesiastes 5:4)`,
      verse: 'Ecclesiastes 5:4',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Well Owner of the Dry Season',
      body: `This is an openly made-up story, told with respect for the market towns of the Sahel in West Africa, where in the dry season a working well can decide whether a village lives. In one town a man named Amadou owned the deepest well. In the rainy season he sold water for a small coin a jar. When the dry season came and the other wells failed, a trader from the city advised him: now they have nowhere else to go; triple your price, and charge most to the families who look the most desperate. Amadou did the arithmetic and it was very good arithmetic. That night a widow came to the well with three children and no coin at all. Amadou thought of the trader’s advice, and then he thought of what his grandfather, an old believer, had read to him as a boy. He filled her jars and kept his price where it had always been. The trader called him a fool. But when the rains came back, the whole town remembered who had sold them water fairly when they were desperate, and Amadou’s stall was never empty again. Over the well he carved the prophet’s words: "come ye, buy, and eat; yea, come, buy wine and milk without money and without price" (Isaiah 55:1)`,
      verse: 'Isaiah 55:1',
    },
  ],
  lesson: `THAT WHICH IS GONE OUT OF THY LIPS: PROMISES TO A PEOPLE, THE RECEIPTS, AND THE PRICE OF DESPERATION.

WHAT THE WORD SAYS FIRST. Yahweh does not treat a public promise as a mood. He treats it as a vow: "That which is gone out of thy lips thou shalt keep and perform; even a freewill offering, according as thou hast vowed unto the LORD thy God, which thou hast promised with thy mouth." (Deuteronomy 23:23) The Preacher says the same, plainly: "When thou vowest a vow unto God, defer not to pay it; for he hath no pleasure in fools: pay that which thou hast vowed." (Ecclesiastes 5:4) "Better is it that thou shouldest not vow, than that thou shouldest vow and not pay." (Ecclesiastes 5:5) And the psalmist describes the person who may dwell with Yahweh: "He that sweareth to his own hurt, and changeth not" (Psalms 15:4) A promise that is kept only while it is cheap was never a promise. Jesus put it in one line: "But let your communication be, Yea, yea; Nay, nay: for whatsoever is more than these cometh of evil." (Matthew 5:37)

WHAT WAS SENT. A television program interviewed the head of Color of Change, a national racial-justice organization. In 2020, after the killing of George Floyd, many large companies made public promises to Black workers, Black-owned businesses and Black communities, and said those promises came from their deepest values. The organization says many of those companies have since walked the promises back, and it has launched a tracker that names twelve of them and keeps what it calls the receipts. It also says it will praise companies that kept their word. The guest made sharp political claims about named officials as well; this lesson does not carry those, because the question here is not a party but a promise.

EVERY MAN PROCLAIMS HIS GOODNESS. The Word saw the summer of public statements coming: "Most men will proclaim every one his own goodness: but a faithful man who can find?" (Proverbs 20:6) Anyone can post a promise when the whole country is watching. The test comes later, when keeping it costs something. The guest put it this way, in her own words rendered for meaning: values that are never tested are not yet values, and many folded when tested. Peter says that tested faith is the kind worth having: "That the trial of your faith, being much more precious than of gold that perisheth" (1 Peter 1:7)

THE RECORD THAT REMEMBERS. Keeping receipts is not spite; it is memory, and the Word keeps memory. One sleepless night the king of Persia had the chronicles read to him: "On that night could not the king sleep, and he commanded to bring the book of records of the chronicles; and they were read before the king." (Esther 6:1) "And it was found written, that Mordecai had told of Bigthana and Teresh, two of the king’s chamberlains, the keepers of the door, who sought to lay hand on the king Ahasuerus." (Esther 6:2) A good deed nobody had rewarded was found written, and it changed the story. Yahweh Himself keeps such a book: "Then they that feared the LORD spake often one to another: and the LORD hearkened, and heard it, and a book of remembrance was written before him for them that feared the LORD, and that thought upon his name." (Malachi 3:16) A true record protects the faithful as much as it exposes the unfaithful. The test of any record is that it is true. A list that cannot be checked is only a grudge; a list that can be checked is a witness.

THE PRICE SET BY DESPERATION. The guest also warned about a newer practice she said her organization will expose: pay and prices set not by the work or the goods but by how desperate a person is. In her account, a ride-share driver deep in debt is offered less for the same ride, and a shopper with fewer options pays more for the same shoes. Those are her claims, and the companies involved would describe their pricing differently. But the Word has already judged the practice she describes, whoever is doing it. Amos heard the merchants of his day: "Hear this, O ye that swallow up the needy, even to make the poor of the land to fail," (Amos 8:4) "Saying, When will the new moon be gone, that we may sell corn? and the sabbath, that we may set forth wheat, making the ephah small, and the shekel great, and falsifying the balances by deceit?" (Amos 8:5) "That we may buy the poor for silver, and the needy for a pair of shoes; yea, and sell the refuse of the wheat?" (Amos 8:6) Solomon named it twice: "He that oppresseth the poor to increase his riches, and he that giveth to the rich, shall surely come to want." (Proverbs 22:16) "Rob not the poor, because he is poor: neither oppress the afflicted in the gate:" (Proverbs 22:22) And the wage held back cries out: "Behold, the hire of the labourers who have reaped down your fields, which is of you kept back by fraud, crieth: and the cries of them which have reaped are entered into the ears of the Lord of sabaoth." (James 5:4) "Thou shalt not oppress an hired servant that is poor and needy, whether he be of thy brethren, or of thy strangers that are in thy land within thy gates:" (Deuteronomy 24:14) "Thou shalt not defraud thy neighbour, neither rob him: the wages of him that is hired shall not abide with thee all night until the morning." (Leviticus 19:13) Set beside all of that is Yahweh’s own price list for the poor: "Ho, every one that thirsteth, come ye to the waters, and he that hath no money; come ye, buy, and eat; yea, come, buy wine and milk without money and without price." (Isaiah 55:1)

THE ONES WHO KEPT THEIR WORD. The guest said there were companies that did not fold, and named one. That much we can state as documented: in January 2025, more than ninety-eight percent of Costco’s shares voted against a proposal pressing it to reconsider its diversity programs, and its board stood by them. The Word tells us to give honor where it is earned: "Render therefore to all their dues: tribute to whom tribute is due; custom to whom custom; fear to whom fear; honour to whom honour." (Romans 13:7)

AN UNBOUGHT VOICE. The organization says it takes no corporate money, so it can call companies out freely. The Word knows why that matters: "And thou shalt take no gift: for the gift blindeth the wise, and perverteth the words of the righteous." (Exodus 23:8) A voice that is paid by the one it judges is not free to judge. And the Word gives every believer the same duty to speak: "Open thy mouth for the dumb in the cause of all such as are appointed to destruction." (Proverbs 31:8) "Open thy mouth, judge righteously, and plead the cause of the poor and needy." (Proverbs 31:9)

THE WALLET, THE VOICE, AND PATIENCE. She closed with the Montgomery bus boycott, which the earlier lesson They Called Every One of Them George names, and which L379 (In Returning and Rest) set beside a community’s decision to stay home. Her point was the fourth day: what was meant as a one-day protest became a commitment to stay off the buses until they won. That is the Word’s own counsel for long work: "And let us not be weary in well doing: for in due season we shall reap, if we faint not." (Galatians 6:9) Where you spend, what you say and how long you keep at it are all stewardship.

THE HEART OF YAHWEH. Companies will keep some promises and break others. Yahweh keeps every one: "Blessed be the LORD, that hath given rest unto his people Israel, according to all that he promised: there hath not failed one word of all his good promise, which he promised by the hand of Moses his servant." (1 Kings 8:56) "For all the promises of God in him are yea, and in him Amen, unto the glory of God by us." (2 Corinthians 1:20) Jesus, the Lamb of Yahweh and His Eternal Son, is that Yea and Amen, and His people are called to be the same: people whose word is kept when it costs.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what is a promise you made that was hard to keep? Listen to the end before you teach, then teach one verse, Ecclesiastes 5:5, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) Children, ask your mom, dad or grandparent about a time someone kept a promise to them that mattered; listen all the way through, then retell it in your own words. Friends, tell a friend this week one promise you intend to keep, ask which business they know that treats people fairly, listen to the end, and pray for each other to be people of their word.`,
  levels: {
    child: `THAT WHICH IS GONE OUT OF THY LIPS: PROMISES TO A PEOPLE, THE RECEIPTS, AND THE PRICE OF DESPERATION. This lesson is about keeping promises. It is about big companies that made promises. And it is about being fair to people who are poor.

KEEP YOUR WORD. Yahweh says when you promise, you must do it. "That which is gone out of thy lips thou shalt keep and perform" (Deuteronomy 23:23) Lips means your mouth. If your mouth says it, your hands should do it.

BETTER NOT TO PROMISE. The Bible says it is better not to promise at all than to promise and not do it. "Better is it that thou shouldest not vow, than that thou shouldest vow and not pay" (Ecclesiastes 5:5)

BIG PROMISES. A few years ago, some big companies made promises. They said they would be fair to Black workers and Black families. Later, some of them stopped. A group of people is now keeping a list. They want everyone to remember who kept their promise.

EASY TO SAY. The Bible says lots of people say they are good. But a faithful person is hard to find. "a faithful man who can find?" (Proverbs 20:6) Saying is easy. Doing is the test.

A BOOK THAT REMEMBERS. Long ago a king could not sleep. He read his book of records. He found a good thing a man named Mordecai did. "And it was found written" (Esther 6:2) Then the king rewarded him. Writing things down helps us remember the truth.

FAIR PRICES. The Bible says do not take advantage of poor people. "Rob not the poor, because he is poor" (Proverbs 22:22) Some people say stores charge more when people are desperate. That is not fair. Yahweh invites poor people to come and have what they need, "without money and without price" (Isaiah 55:1). He says, "he that hath no money; come ye, buy, and eat" (Isaiah 55:1)

SAY THANK YOU. Some companies kept their promises. We should thank them. "honour to whom honour" (Romans 13:7)

SPEAK UP. When someone is treated unfairly, we can speak up for them. "Open thy mouth for the dumb" (Proverbs 31:8)

DON’T GIVE UP. Long ago, people in a city called Montgomery walked instead of riding the bus for a whole year. They did it to make things fair. "let us not be weary in well doing" (Galatians 6:9)

YAHWEH ALWAYS KEEPS HIS WORD. People break promises. Yahweh never does. "there hath not failed one word of all his good promise" (1 Kings 8:56)

WHAT YOU CAN DO. Think before you promise. Only say yes if you mean it. If you made a promise, keep it, even if it is hard. If you cannot keep it, go and say sorry. Be fair when you share. Do not take more just because someone needs it badly.

A PRAYER FOR TODAY. Yahweh, help me keep my promises. Help me be fair to everyone. Amen.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: what promise is hard for you to keep? Listen to the end, then teach one verse, Ecclesiastes 5:5, at bedtime tonight. Kids, ask your mom or dad about a promise someone kept to them. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week about a promise you will keep, and pray together to be people who keep our word.`,
    youth: `THAT WHICH IS GONE OUT OF THY LIPS: PROMISES TO A PEOPLE, THE RECEIPTS, AND THE PRICE OF DESPERATION. This lesson is about promises companies made, what the Word says about keeping your word, and why fair prices matter to Yahweh.

WORDS ARE VOWS. "That which is gone out of thy lips thou shalt keep and perform" (Deuteronomy 23:23) When you say it, do it. "Better is it that thou shouldest not vow, than that thou shouldest vow and not pay" (Ecclesiastes 5:5)

WHAT HAPPENED. In 2020, after George Floyd was killed, many big companies promised to treat Black workers and communities better. They said these were their deepest values. A national group called Color of Change says many of them later walked those promises back. Now it keeps a list of twelve companies and calls it keeping the receipts.

TALK IS CHEAP. "Most men will proclaim every one his own goodness: but a faithful man who can find?" (Proverbs 20:6) It was easy to post a promise when everyone was watching. The test came when it cost something. "He that sweareth to his own hurt, and changeth not" (Psalms 15:4)

WHY KEEP RECORDS. In Esther, a king read his records at night and found a good deed nobody had rewarded. "And it was found written" (Esther 6:2) A true record helps people remember fairly. It only counts if it is true and can be checked.

PRICES AND PEOPLE. The guest also said some companies now charge more, or pay less, depending on how desperate someone is. That is her claim. But the Word already judged that kind of thing. Amos called out merchants who "buy the poor for silver, and the needy for a pair of shoes" (Amos 8:6) "Rob not the poor, because he is poor" (Proverbs 22:22) Yahweh does the opposite: "come, buy wine and milk without money and without price" (Isaiah 55:1)

THE ONES WHO KEPT IT. One company, Costco, kept its programs. In January 2025, more than ninety-eight percent of its shareholder votes went against a plan to drop them. "honour to whom honour" (Romans 13:7)

YOUR PART. Where you spend money and what you say both matter. Speak up for people who are not heard. "Open thy mouth for the dumb" (Proverbs 31:8) And keep going, like the people of Montgomery who walked for a year instead of riding unfair buses. "let us not be weary in well doing" (Galatians 6:9)

WHEN YOU MAKE A PROMISE. This is not only about big companies. You make promises too. You tell a friend you will be there. You tell your parents you will finish a chore. You sign up for a team. Before you say yes, ask if you can really do it. If you can, say yes and do it. If you cannot, say no now. That is what Jesus meant when He said let your yes be yes. "Yea, yea; Nay, nay" (Matthew 5:37)

CHECK BEFORE YOU SHARE. Lists like this one can be shared online fast. Before you share one, ask two questions. Is it true? Can it be checked? A list that is true helps people remember. A list that is not true hurts people. Being fair matters even when we are upset. And remember to share the good stories too. When a company or a person keeps their word, tell people. That is part of being fair.

YAHWEH KEEPS EVERY PROMISE. "there hath not failed one word of all his good promise" (1 Kings 8:56) Jesus is the Lamb of Yahweh and His Eternal Son.

TALK ABOUT IT TOGETHER. Parents, ask your child one open question today: is it ever okay to break a promise when keeping it gets hard? Listen all the way to the end, then teach one verse, Ecclesiastes 5:5. Children, ask your mom, dad or grandparent about a company or person who kept their word to them, then retell it in your own words. Friends, tell a friend one promise you will keep this week, listen to theirs, and pray together.`,
    teen: `THAT WHICH IS GONE OUT OF THY LIPS: PROMISES TO A PEOPLE, THE RECEIPTS, AND THE PRICE OF DESPERATION. You watched 2020 happen online. This lesson asks what happened to the promises, and what the Word says about keeping your word when it costs you.

THE RULE. "That which is gone out of thy lips thou shalt keep and perform" (Deuteronomy 23:23) "Better is it that thou shouldest not vow, than that thou shouldest vow and not pay" (Ecclesiastes 5:5) Jesus: "let your communication be, Yea, yea; Nay, nay" (Matthew 5:37)

THE STORY. After George Floyd’s murder, a wave of companies posted pledges to Black workers, suppliers and communities and called them core values. Color of Change, a national racial-justice group, says many walked those pledges back, and it launched a tracker naming twelve and keeping the receipts. The guest also took political shots at named officials; we are leaving those out. This is about promises, not parties.

TESTED, NOT POSTED. "Most men will proclaim every one his own goodness: but a faithful man who can find?" (Proverbs 20:6) Posting a pledge when everyone is watching is easy. Keeping it when it costs money is the test. "He that sweareth to his own hurt, and changeth not" (Psalms 15:4)

RECEIPTS. Keeping a record is biblical, as long as it is true. The king in Esther couldn’t sleep, read the chronicles, and found Mordecai’s unrewarded loyalty: "And it was found written" (Esther 6:2) A checkable record is a witness. An uncheckable one is a grudge.

PRICED BY DESPERATION. The guest says some companies now set pay by a worker’s debt and prices by a shopper’s lack of options. Those are her claims, and the companies would tell it differently. But the practice she describes is one the prophets already condemned: "That we may buy the poor for silver, and the needy for a pair of shoes" (Amos 8:6) "He that oppresseth the poor to increase his riches" (Proverbs 22:16) Yahweh’s price is the reverse: "without money and without price" (Isaiah 55:1)

CREDIT WHERE DUE. Costco held its programs; in January 2025 over ninety-eight percent of shares voted down a proposal to reconsider them. "honour to whom honour" (Romans 13:7)

UNBOUGHT. The group says it takes no corporate money so it can speak freely. "the gift blindeth the wise" (Exodus 23:8)

STAYING POWER. Montgomery’s one-day boycott became a year of walking. "let us not be weary in well doing" (Galatians 6:9) Your wallet and your voice are both stewardship.

WHAT THIS LOOKS LIKE FOR YOU. You are not a company, but you make public promises all the time: a post, a pledge for a cause, a commitment to a team or a friend. The question is not whether your words sounded good when you said them. The question is whether you keep them when nobody is clapping anymore. Before you post a promise, decide whether you would keep it if it cost you something. And before you repost someone else’s list of who broke their word, check that it is true. Fair receipts are a witness. Unfair ones are gossip with a link. And keep a list of the faithful too. When a coach, a boss or a business keeps its word to you, say so publicly. Honor travels as fast as blame if you let it, and the Word asks for both in their place: "honour to whom honour" (Romans 13:7)

THE ONE WHO NEVER BREAKS HIS WORD. "there hath not failed one word of all his good promise" (1 Kings 8:56) Jesus is the Lamb of Yahweh and His Eternal Son.

TALK ABOUT IT TOGETHER. Parents, ask your son or daughter one open question today: what is a public promise you have seen someone break, and how did it make you feel? Listen to the end before you answer, then teach one verse, Psalms 15:4. Teens, ask your mom, dad or a grandparent which businesses they trust and why, and retell it in your own words. Then tell a friend one promise you will keep this week even if it costs you, listen to theirs, and pray together.`,
    senior: `THAT WHICH IS GONE OUT OF THY LIPS: PROMISES TO A PEOPLE, THE RECEIPTS, AND THE PRICE OF DESPERATION. Many of us have lived long enough to see promises made to our people in one decade and quietly withdrawn in the next. This lesson sets the latest of those against the Word’s unchanging rule for promises.

THE RULE OF THE VOW. "That which is gone out of thy lips thou shalt keep and perform" (Deuteronomy 23:23) The Preacher adds, "Better is it that thou shouldest not vow, than that thou shouldest vow and not pay" (Ecclesiastes 5:5) and the psalmist describes the one who abides with Yahweh as "He that sweareth to his own hurt, and changeth not" (Psalms 15:4)

THE OCCASION. A television interview featured the head of Color of Change, a national racial-justice organization. In 2020, following the murder of George Floyd, many large firms announced commitments to Black employees, suppliers and communities, describing them as matters of deep conviction. The organization now maintains a tracker naming twelve firms it says withdrew those commitments, and it promises to commend those that held firm. The guest also offered pointed political judgments about named officials, which this lesson leaves aside.

PROCLAIMED GOODNESS AND PROVEN FAITHFULNESS. "Most men will proclaim every one his own goodness: but a faithful man who can find?" (Proverbs 20:6) The apostle Peter counted tested faith "much more precious than of gold that perisheth" (1 Peter 1:7)

THE RECORD THAT REMEMBERS. When the Persian king could not sleep and had the chronicles read, "it was found written" (Esther 6:2) that Mordecai’s loyalty had gone unrewarded, and the course of events turned. Yahweh Himself keeps "a book of remembrance" (Malachi 3:16) An honest record serves justice, provided it can be checked.

THE PRICE OF DESPERATION. The guest charged that some firms now set wages by a worker’s indebtedness and prices by a shopper’s lack of alternatives. These are her charges. Yet the conduct she describes was condemned long ago: Amos rebuked those who would "buy the poor for silver, and the needy for a pair of shoes" (Amos 8:6) and James warned that withheld wages cry out, "the hire of the labourers who have reaped down your fields, which is of you kept back by fraud, crieth" (James 5:4) Over against all such dealing stands Yahweh’s own invitation: "come, buy wine and milk without money and without price" (Isaiah 55:1)

HONOR TO THE FAITHFUL. It is documented that in January 2025 more than ninety-eight percent of Costco’s shares were voted against a proposal pressing it to reconsider its diversity programs. "honour to whom honour" (Romans 13:7)

AN UNBOUGHT VOICE, AND A LONG OBEDIENCE. The organization declines corporate money in order to speak freely; Scripture warns that "the gift blindeth the wise" (Exodus 23:8) Many of us remember, or were raised on the memory of, Montgomery, where a protest of one day became a year of walking. "let us not be weary in well doing: for in due season we shall reap, if we faint not" (Galatians 6:9)

THE COUNSEL OF EXPERIENCE. Those of us who have lived long know that public promises are most often broken quietly, years later, when attention has moved elsewhere. Our part is threefold: to keep our own word at cost, to remember accurately and without bitterness, and to honor those who proved faithful when it would have been easier to fold. The young are watching how we speak of such things, and they will learn their own faithfulness from ours. "Open thy mouth, judge righteously, and plead the cause of the poor and needy" (Proverbs 31:9)

THE PROMISE-KEEPER. "there hath not failed one word of all his good promise" (1 Kings 8:56) Jesus, the Lamb of Yahweh and His Eternal Son, is the Yea and Amen of every promise.

TALK ABOUT IT TOGETHER. Grandparents and parents, sit with a child or grandchild this week and tell them of a promise made to our people that you saw kept or broken, then ask what they think a promise is worth; listen to the end before you counsel, then teach them one verse, Ecclesiastes 5:5. Children and grandchildren, ask your grandparents or parents about Montgomery or another time people stood together, and retell it in your own words. Then tell a friend of long standing which business has kept faith with your community, listen to theirs, and pray together.`,
  },
  quiz: {
    questions: [
      {
        q: 'What does Deuteronomy 23:23 say about what goes out of your lips?',
        options: ['Forget it if it gets hard', 'Thou shalt keep and perform it', 'It only counts if written'],
        answer: 1,
        explain: 'Yahweh treats a public promise as a vow. "thou shalt keep and perform" (Deuteronomy 23:23)',
      },
      {
        q: 'What does Ecclesiastes 5:5 say is better than vowing and not paying?',
        options: ['Vowing louder', 'Not vowing at all', 'Paying half'],
        answer: 1,
        explain: 'A promise you will not keep is worse than silence. "Better is it that thou shouldest not vow" (Ecclesiastes 5:5)',
      },
      {
        q: 'Whom does Psalms 15:4 describe as dwelling with Yahweh?',
        options: ['The one who swears only when it is easy', 'He that sweareth to his own hurt, and changeth not', 'The one who never promises'],
        answer: 1,
        explain: 'A promise kept only while it is cheap was never a promise. "changeth not" (Psalms 15:4)',
      },
      {
        q: 'What does Proverbs 20:6 say about proclaimed goodness?',
        options: ['It is always true', 'Most men will proclaim their own goodness, but a faithful man is hard to find', 'It should never be spoken'],
        answer: 1,
        explain: 'The test of a public pledge comes later, when it costs something. "a faithful man who can find?" (Proverbs 20:6)',
      },
      {
        q: 'What did the Persian king find when he read his records (Esther 6:2)?',
        options: ['A debt', 'Mordecai’s unrewarded good deed', 'Nothing'],
        answer: 1,
        explain:
          'A true record protects the faithful as much as it exposes the unfaithful. "he commanded to bring the book of records of the chronicles" (Esther 6:1)',
      },
      {
        q: 'What did Amos condemn the merchants for in Amos 8:6?',
        options: ['Closing on the sabbath', 'Buying the poor for silver, and the needy for a pair of shoes', 'Selling good wheat'],
        answer: 1,
        explain: 'The Word judges prices that feed on desperation, whoever sets them. "ye that swallow up the needy" (Amos 8:4)',
      },
      {
        q: 'What is Yahweh’s own price for the poor in Isaiah 55:1?',
        options: ['Whatever the market will bear', 'Without money and without price', 'Double for the desperate'],
        answer: 1,
        explain: 'Set beside every price that preys on need is His invitation. "he that hath no money; come ye, buy, and eat" (Isaiah 55:1)',
      },
      {
        q: 'What is documented about Costco in January 2025?',
        options: [
          'It dropped its programs',
          'More than ninety-eight percent of its shares voted against a proposal to reconsider them',
          'It closed its stores',
        ],
        answer: 1,
        explain: 'Honor is due where a promise was kept. "honour to whom honour" (Romans 13:7)',
      },
      {
        q: 'Why does an unbought voice matter (Exodus 23:8)?',
        options: ['It is louder', 'A gift blindeth the wise and perverteth the words of the righteous', 'It costs less'],
        answer: 1,
        explain: 'A voice paid by the one it judges is not free to judge. "the gift blindeth the wise" (Exodus 23:8)',
      },
      {
        q: 'What does 1 Kings 8:56 say about Yahweh’s promises?',
        options: ['Some failed', 'There hath not failed one word of all his good promise', 'They were conditional on the market'],
        answer: 1,
        explain: 'People break promises; Yahweh keeps every one. "For all the promises of God in him are yea, and in him Amen" (2 Corinthians 1:20)',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'That which is gone out of thy lips thou shalt keep (Deuteronomy 23:23; Ecclesiastes 5:4-5).',
      'He that sweareth to his own hurt, and changeth not (Psalms 15:4; Matthew 5:37).',
      'A faithful man who can find (Proverbs 20:6; 1 Peter 1:7).',
      'It was found written (Esther 6:1-2; Malachi 3:16).',
      'Buy the poor for silver (Amos 8:4-6; Proverbs 22:16, 22:22; James 5:4).',
      'Without money and without price (Isaiah 55:1).',
      'Not one word hath failed (1 Kings 8:56; 2 Corinthians 1:20).',
    ],
    howToRun:
      'Sixty minutes. 0-10: read Deuteronomy 23:23 and Psalms 15:4 aloud. 10-20: the 2020 promises and the tracker, told plainly, the political claims left aside. 20-30: proclaimed goodness and tested faithfulness, and the record that remembers (Esther 6). 30-45: the price of desperation, the guest’s claims and the Word’s judgment (Amos 8; Isaiah 55:1). 45-55: honor to the faithful, the unbought voice, Montgomery and patience. 55-60: 1 Kings 8:56 and the talk-together directions.',
    discussionPrompts: [
      'What promise have you made that is hard to keep right now?',
      'How is a true record different from a grudge?',
      'Where have you seen a price or a wage set by someone’s desperation?',
      'Which business has kept faith with your family or church, and how can you honor it?',
    ],
  },
};
