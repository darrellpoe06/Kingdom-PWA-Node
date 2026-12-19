// L494 — Exact No More Than That Which Is Appointed: the Fixed Payment That Rose, the County’s Bill, and the House You Keep (DR-2058).
// From an app lesson row (7e427866-0642-44dd-b771-38c791adb56e): machine captions of a homeowner-finance video on why
// a fixed-rate mortgage payment can still rise through escrow. The speaker's plugs for his own sites are dropped; his
// figures and forecasts are rendered for meaning and named as his.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; of its
// 24 candidates the lesson teaches Romans 13:7, Nehemiah 5:4, 2 Kings 23:35, Matthew 17:24 and Nehemiah 5:11. The rest
// come from the Word's own usage on paying what is due (Matthew 22:21; Matthew 17:27; 1 Peter 2:13), exacting no more
// than appointed (Luke 3:13; Deuteronomy 25:15; Proverbs 20:10; Ezra 7:24), the land that is His (Leviticus 25:23;
// Psalms 24:1; Nehemiah 5:3), foresight (Proverbs 27:12; Proverbs 6:6, 6:8; Proverbs 21:5; Proverbs 24:27), and the
// house kept (Isaiah 65:21; Micah 4:4; Proverbs 24:3-4; Proverbs 13:22).
//
// ONE TEACHING, ONE LESSON (DR-0610): no earlier lesson teaches escrow or the property tax bill; L490 (Treasure in the
// Dwelling of the Wise) teaches the car and the whole cost, and L485 (Lie Not One to Another) credit and debt; both are
// named, not repeated. No color marking is used.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 494;
export const ADDED = '2026-12-19';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. Documented, how escrow works: a lender collects taxes and insurance monthly, runs a yearly escrow analysis, and federal rules limit the cushion it may hold to about two months of those bills. Reported, the speaker’s own: the example of a fixed-rate payment that rose by several hundred dollars a month, a tracking company’s forecast of shortages, the five-year rises he gives for taxes and insurance, his forecast that taxes will climb further, the net-worth figures he cites for owners and renters, a servicing sale, and the rules he gives for spreading a shortage and closing escrow. The lesson gives no tax or legal advice; a homeowner should check the rules with the county, the insurer and the servicer. re-review: 2027-03-19.';

export default {
  id: 'll494-exact-no-more-than-that-which-is-appointed-the-fixed-payment',
  title: 'Exact No More Than That Which Is Appointed: the Fixed Payment That Rose, the County’s Bill, and the House You Keep',
  bigIdea: `EXACT NO MORE THAN THAT WHICH IS APPOINTED: THE FIXED PAYMENT THAT ROSE, THE COUNTY’S BILL, AND THE HOUSE YOU KEEP. A homeowner video explains why a fixed-rate mortgage payment can still climb: the taxes and insurance riding on top of the loan change every year. The Word teaches both sides of that bill. Pay what is truly owed: "Render therefore to all their dues: tribute to whom tribute is due; custom to whom custom; fear to whom fear; honour to whom honour." (Romans 13:7) And no one should collect more than is due: "And he said unto them, Exact no more than that which is appointed you." (Luke 3:13)`,
  inApp: `This week, do four things. Find your last escrow letter (escrow is money held by a third party, the loan servicer, to pay the tax and insurance bills) and set it beside the real county tax bill and insurance bill ("a perfect and just measure shalt thou have" (Deuteronomy 25:15)). If the numbers do not match, call and ask why ("A prudent man foreseeth the evil, and hideth himself; but the simple pass on, and are punished." (Proverbs 27:12)). Look up whether your county offers a homestead or senior exemption you have not applied for. And thank Yahweh for the roof over you, which is His before it is anyone’s ("The earth is the LORD’s, and the fulness thereof; the world, and they that dwell therein." (Psalms 24:1)). Provenance, stated plainly: the row holds machine captions of a public homeowner-finance video; his figures and forecasts are his, and this lesson gives no tax or legal advice.`,
  anchor: {
    ref: 'Romans 13:7; Luke 3:13; Nehemiah 5:3; Nehemiah 5:4; 2 Kings 23:35; Leviticus 25:23; Psalms 24:1; Matthew 22:21; Matthew 17:24; Matthew 17:27; 1 Peter 2:13; Deuteronomy 25:15; Proverbs 20:10; Nehemiah 5:11; Ezra 7:24; Proverbs 27:12; Proverbs 6:6; Proverbs 6:8; Proverbs 21:5; Proverbs 24:27; Isaiah 65:21; Micah 4:4; Proverbs 24:3; Proverbs 24:4; Proverbs 13:22; John 1:29; Deuteronomy 6:7',
    theme:
      'The lesson opens on paying what is due and taking no more than is appointed (Romans 13:7; Luke 3:13). It sees the old weight of tribute on houses and fields (Nehemiah 5:3, 5:4; 2 Kings 23:35) and answers the claim that the county is the real landlord (Leviticus 25:23; Psalms 24:1). It teaches honest payment of what is owed (Matthew 22:21; 17:24, 17:27; 1 Peter 2:13), honest measure in the bill itself (Deuteronomy 25:15; Proverbs 20:10; Nehemiah 5:11; Ezra 7:24), foresight before the shortage comes (Proverbs 27:12; 6:6, 6:8; 21:5; 24:27), and the house kept and handed on (Isaiah 65:21; Micah 4:4; Proverbs 24:3, 24:4; 13:22; John 1:29), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn that paying your taxes is part of following Jesus: "Render therefore to all their dues: tribute to whom tribute is due; custom to whom custom; fear to whom fear; honour to whom honour." (Romans 13:7)`,
    `You learn that checking a bill and asking for a correction is honest, not rebellious: "And he said unto them, Exact no more than that which is appointed you." (Luke 3:13)`,
    `You learn whose land your house really stands on: "The land shall not be sold for ever: for the land is mine; for ye are strangers and sojourners with me." (Leviticus 25:23)`,
    `You leave with a practice for the week: look ahead at the bills on your house, because "A prudent man foreseeth the evil, and hideth himself; but the simple pass on, and are punished." (Proverbs 27:12)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'Grandpa Walt’s Shoebox',
      body: `This is an openly made-up story. When the escrow letter came, Danielle stared at it in her kitchen. Her house payment was going up two hundred and forty dollars a month, and she had not changed a thing. She called her grandfather, Walt, who had paid off his house in 1998. He told her to bring the letter and come for supper. After the dishes, he pulled out a shoebox full of old tax bills, every one since 1971. He showed her how to find the county’s assessed value on her bill and the insurer’s premium on her policy, and how to set them beside the numbers in the letter. The insurance matched. The tax line did not; the servicer had guessed high. Walt helped her write a short, polite letter asking them to run the analysis again. Three weeks later the increase dropped to ninety dollars. Danielle bought a shoebox of her own. On the lid, Walt wrote a verse for her: "A prudent man foreseeth the evil, and hideth himself; but the simple pass on, and are punished." (Proverbs 27:12)`,
      verse: 'Proverbs 27:12',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Widow’s House in Kumasi',
      body: `This is an openly made-up story, told with respect for the families of Kumasi, Ghana, where a family house often passes down through the generations. Auntie Efua was a widow who lived in the house her husband had built. When the district assessed the houses on her street, her bill came in at three times her neighbor’s, for a house the same size. She did not know what to do, and a young man from the district office told her to pay or lose the house. Her pastor’s son, a clerk named Kwabena, read the paper with her. He found that her house had been entered as a shop. He went with her to the office, and they stood in line together all morning. He did not shout or threaten; he set the papers on the desk and showed the error. The officer corrected it that afternoon. On the walk home, Auntie Efua asked why he had spent his day on an old woman’s bill. Kwabena said he had only asked them to do what the law already said. He wrote it for her on the back of the receipt: "And he said unto them, Exact no more than that which is appointed you." (Luke 3:13)`,
      verse: 'Luke 3:13',
    },
  ],
  lesson: `EXACT NO MORE THAN THAT WHICH IS APPOINTED: THE FIXED PAYMENT THAT ROSE, THE COUNTY’S BILL, AND THE HOUSE YOU KEEP.

WHAT THE WORD SAYS FIRST. When tax collectors came to John the Baptist and asked what they should do, he did not tell them to quit. He gave them a measure: "And he said unto them, Exact no more than that which is appointed you." (Luke 3:13) And Paul told the church in Rome to pay what is truly owed: "Render therefore to all their dues: tribute to whom tribute is due; custom to whom custom; fear to whom fear; honour to whom honour." (Romans 13:7) Those two verses hold the whole lesson. Pay what is due, fully and without grumbling. And no one, not the collector, not the clerk, not the company that handles your account, should take more than is appointed.

WHAT WAS SENT. A homeowner-finance video explains why a fixed-rate mortgage payment can still rise. The speaker says three hands reach into the payment: the bank, the insurance company and the county. The bank promised a fixed rate, but the insurer and the county set new prices every year, and the company that services the loan passes them along through an escrow account, money held by a third party to pay those two bills, a holding tank for them. Once a year the account is checked; if it has come up short, the payment rises to cover both the higher bills and the shortage. He gives the example of a family whose payment rose by hundreds of dollars a month with no change to the loan, and he forecasts that property taxes will climb further. He calls the tax a charge on gains no one has sold, and says the county was the landlord the whole time. He still says owning beats renting for a regular family, and he gives five things homeowners are doing. Those figures and forecasts are his; this lesson gives no tax or legal advice. The earlier lessons Treasure in the Dwelling of the Wise (L490) and Lie Not One to Another (L485) teach the car and credit; this lesson takes the house bill itself.

AN OLD WEIGHT ON HOUSES. The pressure the speaker describes is not new. In Nehemiah’s day families came to him in distress: "Some also there were that said, We have mortgaged our lands, vineyards, and houses, that we might buy corn, because of the dearth." (Nehemiah 5:3) "There were also that said, We have borrowed money for the king’s tribute, and that upon our lands and vineyards." (Nehemiah 5:4) A king of Judah once paid a foreign ruler by assessing the people: "And Jehoiakim gave the silver and the gold to Pharaoh; but he taxed the land to give the money according to the commandment of Pharaoh: he exacted the silver and the gold of the people of the land, of every one according to his taxation, to give it unto Pharaohnechoh." (2 Kings 23:35) Every man was charged according to his taxation, an assessment set by someone else. Families have long felt the weight of a charge on the land that they did not choose.

WHOSE LAND IS IT? The speaker says the county is the real landlord, because even a paid-off house can be lost for unpaid taxes. The Word goes higher. Yahweh told Israel plainly: "The land shall not be sold for ever: for the land is mine; for ye are strangers and sojourners with me." (Leviticus 25:23) "The earth is the LORD’s, and the fulness thereof; the world, and they that dwell therein." (Psalms 24:1) No county, bank or insurer owns the ground under your house. Yahweh does, and we hold it from Him as stewards. That frees us from both fear and pride. The bill is real, but the county is not the final owner, and neither are we.

PAY WHAT IS DUE. The Word does not teach anyone to dodge a fair tax. Jesus answered the trap about Caesar plainly: "They say unto him, Caesar’s. Then saith he unto them, Render therefore unto Caesar the things which are Caesar’s; and unto God the things that are God’s." (Matthew 22:21) When collectors asked Peter whether his Master paid the temple tax, "And when they were come to Capernaum, they that received tribute money came to Peter, and said, Doth not your master pay tribute?" (Matthew 17:24) Jesus paid it, though He owed nothing: "Notwithstanding, lest we should offend them, go thou to the sea, and cast an hook, and take up the fish that first cometh up; and when thou hast opened his mouth, thou shalt find a piece of money: that take, and give unto them for me and thee." (Matthew 17:27) Peter later wrote: "Submit yourselves to every ordinance of man for the Lord’s sake: whether it be to the king, as supreme;" (1 Peter 2:13) So a believer pays the property tax and keeps the insurance current, and does it with a clear conscience.

NO MORE THAN APPOINTED. Paying what is due also means not paying what is not due. The Law required honest measures: "But thou shalt have a perfect and just weight, a perfect and just measure shalt thou have: that thy days may be lengthened in the land which the LORD thy God giveth thee." (Deuteronomy 25:15) "Divers weights, and divers measures, both of them are alike abomination to the LORD." (Proverbs 20:10) When Nehemiah found rulers exacting too much from the families, he told them to give it back: "Restore, I pray you, to them, even this day, their lands, their vineyards, their oliveyards, and their houses, also the hundredth part of the money, and of the corn, the wine, and the oil, that ye exact of them." (Nehemiah 5:11) Even the Persian decree for the temple wrote an exemption into the law: "Also we certify you, that touching any of the priests and Levites, singers, porters, Nethinims, or ministers of this house of God, it shall not be lawful to impose toll, tribute, or custom, upon them." (Ezra 7:24) So setting the escrow letter beside the real bills, asking for a correction, appealing an assessment that is too high, and applying for an exemption the law already gives are not rebellion. They are asking the bill to be a just measure. Do it politely, with the papers in hand.

FORESEE THE SHORTAGE. A shortage that arrives as a surprise hurts more than one you saw coming: "A prudent man foreseeth the evil, and hideth himself; but the simple pass on, and are punished." (Proverbs 27:12) Solomon pointed to the ant: "Go to the ant, thou sluggard; consider her ways, and be wise:" (Proverbs 6:6) "Provideth her meat in the summer, and gathereth her food in the harvest." (Proverbs 6:8) The bills on a house rise in seasons, and a household that sets a little aside each month is ready when they do. If you ever take the escrow account into your own hands, that discipline is the whole difference: "The thoughts of the diligent tend only to plenteousness; but of every one that is hasty only to want." (Proverbs 21:5) And before buying a house at all, count the bills that ride on top of the loan: "Prepare thy work without, and make it fit for thyself in the field; and afterwards build thine house." (Proverbs 24:27)

THE HOUSE YOU KEEP. The speaker does not tell people to give up on owning, and neither does the Word. Yahweh’s promise to His people includes houses that stay theirs: "And they shall build houses, and inhabit them; and they shall plant vineyards, and eat the fruit of them." (Isaiah 65:21) "But they shall sit every man under his vine and under his fig tree; and none shall make them afraid: for the mouth of the LORD of hosts hath spoken it." (Micah 4:4) A house is built and kept by more than money: "Through wisdom is an house builded; and by understanding it is established:" (Proverbs 24:3) "And by knowledge shall the chambers be filled with all precious and pleasant riches." (Proverbs 24:4) A house kept faithfully can bless the grandchildren: "A good man leaveth an inheritance to his children’s children: and the wealth of the sinner is laid up for the just." (Proverbs 13:22)

THE HEART OF YAHWEH. He sees the family reading a letter they do not understand, the widow with a bill she cannot pay, and the clerk who can help. Jesus is the Lamb of Yahweh and His Eternal Son: "The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world." (John 1:29) The house is His, the bill is in His sight, and the one who belongs to Him has a home no tax can take away.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: who do we pay so we can live in our home? Listen to the end before you teach, then teach one verse, Romans 13:7, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) Children, ask your mom, dad or grandparent about the first home they ever lived in and how they paid for it; listen all the way through, then retell it in your own words. Friends, tell a friend one bill you find hard to understand, ask about theirs, listen to the end, and pray for each other.`,
  levels: {
    child: `EXACT NO MORE THAN THAT WHICH IS APPOINTED: THE FIXED PAYMENT THAT ROSE, THE COUNTY’S BILL, AND THE HOUSE YOU KEEP. This lesson is about houses, bills and being fair.

A HOUSE HAS BILLS. When a family buys a house, they pay for it a little each month. They also pay the town for roads and schools. That is called a tax. And they pay for insurance, in case of a fire or a storm.

THE BILL WENT UP. A man in a video says some families had a surprise. The house payment went up, even though the house did not change. The tax and the insurance cost more.

PAY WHAT YOU OWE. The Bible says we should pay what we owe. "Render therefore to all their dues" (Romans 13:7) Jesus paid His taxes too.

BE FAIR. People who collect money should be fair. They should not take too much. John the Baptist told the tax men, "Exact no more than that which is appointed you" (Luke 3:13) That means take only what is right.

CHECK THE BILL. Grown-ups can look at the bill and see if it is right. If it is wrong, they can ask nicely to fix it. That is fair, not rude.

WHO OWNS THE LAND? The Bible says the land belongs to Yahweh. "the land is mine" (Leviticus 25:23) We take care of it for Him.

GET READY. A wise family gets ready for bills before they come. "A prudent man foreseeth the evil" (Proverbs 27:12) The ant gets ready too. She saves food in summer for winter.

A HOME TO KEEP. Yahweh loves to give families homes. The Bible says "they shall build houses, and inhabit them" (Isaiah 65:21) That means they get to live in the houses they built.

AN OLD PROBLEM. Long ago, in the Bible, families had the same worry. Some of them had to borrow money to pay the king. They said, "We have borrowed money for the king’s tribute" (Nehemiah 5:4) Nehemiah listened to them and helped them.

JESUS PAID TOO. One day some men asked Peter if Jesus paid the tax. Jesus sent Peter fishing. Peter found a coin in a fish’s mouth! Jesus said to pay it, "lest we should offend them" (Matthew 17:27)

FAIR WEIGHTS. In Bible times people used scales to weigh things they sold. Yahweh wanted every scale to be honest. "a perfect and just measure shalt thou have" (Deuteronomy 25:15) A bill is like a scale. It should be honest too.

THE ANT. The Bible tells us to watch the ant. "Go to the ant, thou sluggard; consider her ways, and be wise" (Proverbs 6:6) She works hard and saves for later. We can save a little for later too.

EVERYTHING IS HIS. The whole world belongs to Yahweh. "The earth is the LORD’s, and the fulness thereof" (Psalms 24:1) Our home is a gift from Him.

JESUS. Jesus is the Lamb of Yahweh. "Behold the Lamb of God" (John 1:29) He loves every family.

A PRAYER FOR TODAY. Yahweh, thank You for our home. Help my family pay what we owe. Help me always be fair. Amen.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: who helps us keep our home? Listen to the end, then teach one verse, Romans 13:7, at bedtime tonight. Kids, ask your mom, dad or grandma about the first home they lived in. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week why being fair matters, and pray together.`,
    youth: `EXACT NO MORE THAN THAT WHICH IS APPOINTED: THE FIXED PAYMENT THAT ROSE, THE COUNTY’S BILL, AND THE HOUSE YOU KEEP. Grown-ups get a lot of bills. This lesson looks at one of the biggest, the house payment, and what the Bible says about it.

THE VIDEO. A man explains that a house payment has three parts. One part pays back the bank. One part pays the county for taxes. One part pays for insurance. The bank part stays the same, but the other two can go up every year. He says some families saw their payment jump by hundreds of dollars. Those are his numbers.

PAY WHAT IS OWED. The Bible says "Render therefore to all their dues: tribute to whom tribute is due" (Romans 13:7) Tribute is an old word for tax. Jesus paid the temple tax even though He did not owe it.

NO MORE THAN WHAT IS RIGHT. Tax collectors asked John the Baptist what to do. He said "Exact no more than that which is appointed you" (Luke 3:13) So a bill should be fair. If a bill is wrong, it is good to check it and ask for it to be fixed. The Bible calls for "a perfect and just measure" (Deuteronomy 25:15)

WHOSE LAND? The man says the county is like the real landlord. But the Bible says Yahweh owns the land. "for the land is mine; for ye are strangers and sojourners with me" (Leviticus 25:23) We take care of it for Him.

PLAN AHEAD. "A prudent man foreseeth the evil, and hideth himself" (Proverbs 27:12) Smart families save a little each month for bills that go up. The ant does that too. She gathers food in the harvest to eat later.

A HOME. The man still says owning a home is a good goal. Yahweh promised His people "they shall build houses, and inhabit them" (Isaiah 65:21) A home kept well can be a gift to your own kids one day.

AN OLD STORY. This problem is very old. In the days of Nehemiah, some families came to him upset. They said "We have borrowed money for the king’s tribute, and that upon our lands and vineyards" (Nehemiah 5:4) Nehemiah found out the leaders were taking too much. He told them to give it back: "Restore, I pray you, to them, even this day" (Nehemiah 5:11)

JESUS AND THE TAX. Once, the men who collected the temple tax asked Peter if Jesus paid it. Jesus did not owe the tax, but He paid it anyway. He told Peter to catch a fish, and in its mouth was a coin. Jesus said to give it "lest we should offend them" (Matthew 17:27)

THE ANT’S PLAN. The Bible says "Go to the ant, thou sluggard; consider her ways, and be wise" (Proverbs 6:6) The ant works and saves when food is easy to find, so she has enough later. Families can do that with money. A little saved each month makes the big bill easier.

WHAT FAMILIES CAN DO. The man in the video lists things homeowners do. They check the letter against the real bills. They shop for cheaper insurance. They ask for more time to pay a shortage. They ask the county to look at the value again if it seems too high. These are his ideas, but they all match the Bible’s call to be careful and fair. "The thoughts of the diligent tend only to plenteousness" (Proverbs 21:5)

IT ALL BELONGS TO HIM. "The earth is the LORD’s, and the fulness thereof" (Psalms 24:1) That means our house, our money and our family all belong to Yahweh first.

JESUS. Jesus is the Lamb of Yahweh: "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29) He cares about every family and every bill.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what do you think it costs to live in our home? Listen to the end before you answer, then teach one verse, Luke 3:13, at the table. Kids, ask your mom or dad about the first home they paid for; listen all the way through, then say it back in your own words. Friends, tell a friend one way you could save for something, and pray for each other.`,
    teen: `EXACT NO MORE THAN THAT WHICH IS APPOINTED: THE FIXED PAYMENT THAT ROSE, THE COUNTY’S BILL, AND THE HOUSE YOU KEEP. Someday you may own a house, and the payment will not be just one bill. Here is what one homeowner video says, weighed by the Word.

THE SETUP. A mortgage payment usually carries three things: the loan, the property tax and the insurance. The loan’s rate can be fixed, but the tax and insurance are collected into a side account called escrow, money held by a third party to pay those bills, and they change every year. When that account runs short, the payment goes up to cover the new bills and refill the account. The speaker says some fixed-rate payments jumped by hundreds a month. His numbers, his forecast.

PAY YOUR DUES. "Render therefore to all their dues: tribute to whom tribute is due" (Romans 13:7) Jesus told the crowd to "Render therefore unto Caesar the things which are Caesar’s" (Matthew 22:21) Paying taxes isn’t optional for a Christian.

BUT CHECK THE MATH. John the Baptist told tax collectors "Exact no more than that which is appointed you" (Luke 3:13) The Bible hates rigged measures: "Divers weights, and divers measures, both of them are alike abomination to the LORD" (Proverbs 20:10) So comparing the escrow letter to the real bills, appealing a bad assessment, and claiming an exemption the law offers are all fair moves.

WHO REALLY OWNS IT? The speaker says the county was your landlord all along. The Bible says Yahweh is: "for the land is mine; for ye are strangers and sojourners with me" (Leviticus 25:23) That takes the fear out of it. You’re a steward, not an owner who has to cling.

SEE IT COMING. "A prudent man foreseeth the evil, and hideth himself" (Proverbs 27:12) Bills on a house rise in seasons. Setting a little aside every month beats a surprise every year.

KEEP THE HOUSE. The speaker says owning still beats renting for regular families. Yahweh’s promise was that "they shall build houses, and inhabit them" (Isaiah 65:21) A house kept faithfully can bless your grandkids.

NOTHING NEW UNDER THE SUN. Families in Nehemiah’s time complained: "We have mortgaged our lands, vineyards, and houses" (Nehemiah 5:3) Others said "We have borrowed money for the king’s tribute" (Nehemiah 5:4) Nehemiah didn’t tell them to stop paying the king; he stopped the rulers from squeezing them, and told them to give back what they had exacted. That is the balance: pay what you owe, and push back when someone takes more.

JESUS AND THE FISH. When collectors asked Peter if Jesus paid the temple tax, Jesus pointed out that He didn’t owe it, then paid it anyway, with a coin from a fish’s mouth, "lest we should offend them" (Matthew 17:27) Being right doesn’t mean you have to pick a fight.

THE FIVE MOVES. The speaker says homeowners are doing five things: checking the escrow letter against the real tax and insurance bills, shopping their insurance, asking for more time on a shortage, appealing the assessment and claiming exemptions, and in some cases closing escrow to pay the bills themselves. Those are his. Every one of them depends on paying attention. "The thoughts of the diligent tend only to plenteousness; but of every one that is hasty only to want" (Proverbs 21:5)

THE ANT’S BUDGET. "Go to the ant, thou sluggard; consider her ways, and be wise" (Proverbs 6:6) If you ever pay your own taxes and insurance, you have to be the ant: save every month for a bill that comes once a year.

BEFORE YOU BUY. Solomon gave an order of operations: "Prepare thy work without, and make it fit for thyself in the field; and afterwards build thine house" (Proverbs 24:27) Get your income and savings in order first, then count every bill that rides on the house, not just the loan, before you sign anything.

JESUS. He is the Lamb of Yahweh: "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29) He owns the earth, and He still paid the tax.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what bills do you think come with owning a home? Listen to the end before you weigh in, then teach one verse, Romans 13:7. Teens, ask your mom or dad about the most confusing bill they ever got; listen all the way through, then put it in your own words. Friends, tell a friend one money goal you have, and pray for each other.`,
    senior: `EXACT NO MORE THAN THAT WHICH IS APPOINTED: THE FIXED PAYMENT THAT ROSE, THE COUNTY’S BILL, AND THE HOUSE YOU KEEP. Many of us have paid a house off, only to find the tax bill and the insurance premium, the regular payment you make so the house stays covered, still arriving every year. A recent video explains why even a fixed-rate payment can rise, and we weigh it by the Word.

THE ARGUMENT. The speaker explains that the monthly payment carries the loan and, through an escrow account, money held by a third party to pay the bills, the property tax and the homeowner’s insurance. The loan’s rate is fixed, but the county and the insurer reset their prices each year, and a yearly review raises the payment when the account runs short. He reports large rises in both bills over recent years and forecasts that taxes will climb further. These are his figures and forecasts; this lesson gives no tax or legal advice.

WHAT IS DUE. "Render therefore to all their dues: tribute to whom tribute is due" (Romans 13:7) Our Savior paid the temple tax, "lest we should offend them" (Matthew 17:27), and a believer pays a fair tax with a clear conscience.

NO MORE THAN APPOINTED. Yet the Word limits the collector as well: "Exact no more than that which is appointed you" (Luke 3:13) Seniors on fixed incomes are often the ones a mistaken assessment hurts most. Comparing the escrow statement to the actual bills, appealing an assessment that is too high, and applying for a senior or homestead exemption, which in many places must be requested, are ways of asking for a just measure. Nehemiah himself made the rulers restore what they had exacted.

WHOSE LAND. The speaker says the county is the real landlord. The Word answers: "for the land is mine; for ye are strangers and sojourners with me" (Leviticus 25:23) We hold our homes as stewards of Yahweh, who will outlast every assessor.

FORESIGHT. "A prudent man foreseeth the evil, and hideth himself" (Proverbs 27:12) A small amount set aside each month for the bills that ride on a house spares much distress in the season they rise.

A HOUSE TO HAND ON. Yahweh’s promise to His people was that "they shall build houses, and inhabit them" (Isaiah 65:21) A paid-off home, kept current on its taxes and protected by insurance, can be a blessing to children’s children. Grandparents can also teach the young to read these letters, a gift worth more than many lectures.

AN ANCIENT BURDEN. The families who came to Nehemiah said "We have mortgaged our lands, vineyards, and houses" (Nehemiah 5:3) and "We have borrowed money for the king’s tribute" (Nehemiah 5:4) Nehemiah did not tell them to stop paying, but he did tell the rulers to "Restore, I pray you, to them, even this day" (Nehemiah 5:11) what they had exacted beyond what was right.

THE SPEAKER’S FIVE STEPS. He lists checking the escrow letter against the real bills, shopping the insurance at every renewal, asking for more time to repay a shortage, appealing the assessment and claiming exemptions, and, for some, closing escrow and paying the bills directly, which he warns takes discipline. They are his, and each is worth discussing with the county, the insurer or the servicer before acting.

THE ANT. "Provideth her meat in the summer, and gathereth her food in the harvest" (Proverbs 6:8) The habit of setting aside a little each month is one many of us learned from parents who lived through hard years.

A HOUSE BUILT WITH WISDOM. "Through wisdom is an house builded; and by understanding it is established" (Proverbs 24:3) Many of us have learned that the wisdom of a household shows less in the day it buys a home than in the long years it keeps one.

THE LAMB. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29) The earth is His, and so are we.

TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren one open question this week: what do you think it costs to keep a home after it is paid for? Listen to the end before you share, then teach one verse, Romans 13:7. Children, ask your mom, dad or grandparent about the home they kept the longest and how they cared for it; listen all the way through, then retell it in your own words. Friends, tell a friend about a bill you learned to read, and pray for each other.`,
  },
  quiz: {
    questions: [
      {
        q: 'What did John the Baptist tell the tax collectors in Luke 3:13?',
        options: ['Quit your job', 'Exact no more than that which is appointed you', 'Collect all you can'],
        answer: 1,
        explain: '"And he said unto them, Exact no more than that which is appointed you." (Luke 3:13) A collector may take what is due, and no more.',
      },
      {
        q: 'What does Romans 13:7 tell believers to do?',
        options: ['Avoid every tax', 'Render to all their dues', 'Pay only what they like'],
        answer: 1,
        explain:
          '"Render therefore to all their dues: tribute to whom tribute is due; custom to whom custom; fear to whom fear; honour to whom honour." (Romans 13:7) Paying what is truly owed is part of following Jesus.',
      },
      {
        q: 'What did some families tell Nehemiah they had borrowed money for?',
        options: ['A feast', 'The king’s tribute, upon their lands and vineyards', 'A new house'],
        answer: 1,
        explain:
          '"There were also that said, We have borrowed money for the king’s tribute, and that upon our lands and vineyards." (Nehemiah 5:4) The weight of a charge on the land is old.',
      },
      {
        q: 'Whose land is it, according to Leviticus 25:23?',
        options: ['The county’s', 'The bank’s', 'Yahweh’s; we are strangers and sojourners with Him'],
        answer: 2,
        explain:
          '"The land shall not be sold for ever: for the land is mine; for ye are strangers and sojourners with me." (Leviticus 25:23) We hold our homes as His stewards.',
      },
      {
        q: 'Why did Jesus pay the temple tax in Matthew 17:27?',
        options: ['Because He owed it', 'Lest we should offend them', 'To get a reward'],
        answer: 1,
        explain:
          '"Notwithstanding, lest we should offend them, go thou to the sea, and cast an hook, and take up the fish that first cometh up; and when thou hast opened his mouth, thou shalt find a piece of money: that take, and give unto them for me and thee." (Matthew 17:27) He paid it though He owed nothing.',
      },
      {
        q: 'What does Deuteronomy 25:15 require?',
        options: ['A perfect and just weight and measure', 'Any measure that works', 'No measures at all'],
        answer: 0,
        explain:
          '"But thou shalt have a perfect and just weight, a perfect and just measure shalt thou have: that thy days may be lengthened in the land which the LORD thy God giveth thee." (Deuteronomy 25:15) A bill should be a just measure.',
      },
      {
        q: 'What did Nehemiah tell the rulers to do with what they had exacted?',
        options: ['Keep it', 'Restore it, even that day', 'Double it'],
        answer: 1,
        explain:
          '"Restore, I pray you, to them, even this day, their lands, their vineyards, their oliveyards, and their houses, also the hundredth part of the money, and of the corn, the wine, and the oil, that ye exact of them." (Nehemiah 5:11) What is taken beyond what is due should be given back.',
      },
      {
        q: 'What does the prudent man do, according to Proverbs 27:12?',
        options: ['Foreseeth the evil and hideth himself', 'Passes on and is punished', 'Ignores the bills'],
        answer: 0,
        explain:
          '"A prudent man foreseeth the evil, and hideth himself; but the simple pass on, and are punished." (Proverbs 27:12) See the rising bill before it arrives.',
      },
      {
        q: 'What does the ant do, according to Proverbs 6:8?',
        options: ['Sleeps all summer', 'Provideth her meat in the summer and gathereth her food in the harvest', 'Borrows from others'],
        answer: 1,
        explain:
          '"Provideth her meat in the summer, and gathereth her food in the harvest." (Proverbs 6:8) Setting aside a little each month is the ant’s way.',
      },
      {
        q: 'What does Isaiah 65:21 promise Yahweh’s people?',
        options: ['They shall build houses, and inhabit them', 'They shall always rent', 'They shall never pay a bill'],
        answer: 0,
        explain:
          '"And they shall build houses, and inhabit them; and they shall plant vineyards, and eat the fruit of them." (Isaiah 65:21) A home that stays theirs is part of His promise.',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'Pay what is due and exact no more than is appointed; both halves are the Word ("Render therefore to all their dues" (Romans 13:7)).',
      'The land is Yahweh’s before it is the county’s or ours ("The earth is the LORD’s, and the fulness thereof; the world, and they that dwell therein." (Psalms 24:1)).',
      'Foresight and a just measure keep a household out of the shortage ("The thoughts of the diligent tend only to plenteousness; but of every one that is hasty only to want." (Proverbs 21:5)).',
    ],
    howToRun:
      'Ten minutes on Luke 3:13 and Romans 13:7; ten on the video’s explanation of escrow, named as his; ten on the old weight of tribute (Nehemiah 5:3-4; 2 Kings 23:35) and whose land it is (Leviticus 25:23; Psalms 24:1); ten on paying what is due (Matthew 22:21; 17:24-27; 1 Peter 2:13); fifteen on a just measure in the bill (Deuteronomy 25:15; Proverbs 20:10; Nehemiah 5:11; Ezra 7:24); ten on foresight and the house kept (Proverbs 27:12; 6:6-8; Isaiah 65:21; Proverbs 13:22); five in prayer for families facing a rising bill.',
    discussionPrompts: [
      'Why does the Word teach both paying taxes and limiting the collector?',
      'What would change if you read your escrow letter beside the real bills each year?',
      'How does knowing the land is Yahweh’s change the way you hold your home?',
    ],
  },
};
