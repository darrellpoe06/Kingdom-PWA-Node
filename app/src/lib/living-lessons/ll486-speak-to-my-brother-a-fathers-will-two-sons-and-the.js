// L486 — Speak to My Brother: a Father's Will, Two Sons, and the Inheritance That Fadeth Not (DR-2047).
// From an app lesson row (5aad8d20-977d-4995-aad5-f2051bec35a5): machine captions of a narrated online advice story
// about a father's will and a disputed inheritance. No creator is named; the people in it are private and are given
// by role only (the elder son, the younger son, the mother, the father, the younger son's wife). The captions were
// read, not heard; no one is quoted from them; the story is rendered for meaning.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; of its
// 24 candidates the lesson teaches Esther 2:7 (Mordecai raising a child as his own), Genesis 27:41 (a brother's
// hatred over a father's blessing) and Proverbs 27:10. The rest come from the Word's own usage on inheritance and the
// will (Luke 12:13-15; Proverbs 13:22; 20:21; Galatians 3:15; Hebrews 9:17; Acts 5:4), the two sons (Luke 15),
// adoption (Galatians 4:7), honoring parents (Exodus 20:12), secrets and covering (Proverbs 11:13; 17:9), and
// reconciliation (Genesis 33:4; Matthew 5:24; Romans 12:18).
//
// NEIGHBORS, NOT REPEATED: L319 (What the Trust Could Not Keep) teaches the plan for the money and the heart nobody
// planned for; L394 (The Steward Owns Nothing) teaches trusts and counsel. This lesson takes what is new: brothers at
// a father's will, a father who raised a son not his by blood, and peace without surrender of what is right. No
// verdict is given on any real person's heart. Two parables with invented people. No color marking is used.
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 486;
export const ADDED = '2026-12-18';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. Reported, the narrator’s own and unconfirmable: every event of the story, from an anonymous online advice format whose stories are often retold or embellished; it is taught as a story, not as a documented case. Not carried: the narrator’s judgments of his mother, and any legal question about lifetime gifts and estates, which varies by state and belongs to an attorney. re-review: 2027-03-18.';

export default {
  id: 'll486-speak-to-my-brother-a-fathers-will-two-sons-and-the',
  title: 'Speak to My Brother: a Father’s Will, Two Sons, and the Inheritance That Fadeth Not',
  bigIdea: `SPEAK TO MY BROTHER: A FATHER’S WILL, TWO SONS, AND THE INHERITANCE THAT FADETH NOT. A man tells online how his family split apart three days after his father’s burial, over a house, a will, and a secret his father carried alone. Jesus was once asked to settle a fight just like it, and His answer went past the property to the heart: "And he said unto them, Take heed, and beware of covetousness: for a man’s life consisteth not in the abundance of the things which he possesseth." (Luke 12:15)`,
  inApp: `This week, do four things. If you have a will, read it again; if you do not, begin one, and tell your family where it is ("A good man leaveth an inheritance to his children’s children: and the wealth of the sinner is laid up for the just." (Proverbs 13:22)). Name one way a parent provided for you that you have never thanked them for ("Honour thy father and thy mother: that thy days may be long upon the land which the LORD thy God giveth thee." (Exodus 20:12)). If there is a brother or sister you are at odds with, take one step toward peace ("If it be possible, as much as lieth in you, live peaceably with all men." (Romans 12:18)). And thank Yahweh for the inheritance no one can contest ("To an inheritance incorruptible, and undefiled, and that fadeth not away, reserved in heaven for you," (1 Peter 1:4)). Provenance, stated plainly: the row holds machine captions of an anonymous online story; the people are given by role, and the story is taught as a story.`,
  anchor: {
    ref: 'Luke 12:13; Luke 12:14; Luke 12:15; Proverbs 13:22; Ecclesiastes 2:18; Ecclesiastes 2:19; Proverbs 20:21; Galatians 3:15; Hebrews 9:17; Acts 5:4; Luke 15:12; Luke 15:13; Luke 15:29; Luke 15:31; Luke 15:32; Genesis 27:41; Esther 2:7; Galatians 4:7; Romans 8:15; Exodus 20:12; 1 Timothy 5:8; Proverbs 11:13; Proverbs 17:9; Luke 6:42; Proverbs 18:19; Proverbs 27:10; Genesis 33:4; Matthew 5:24; Romans 12:18; Psalms 133:1; 1 Corinthians 4:2; Proverbs 22:1; 1 Peter 1:4; Colossians 3:24; John 1:29; Deuteronomy 6:7',
    theme:
      'The lesson opens on the man who asked Jesus to divide an inheritance (Luke 12:13, 12:14, 12:15). It weighs a father’s will (Proverbs 13:22; Ecclesiastes 2:18, 2:19; Proverbs 20:21; Galatians 3:15; Hebrews 9:17; Acts 5:4) through the two sons of Luke 15 (Luke 15:12, 15:13, 15:29, 15:31, 15:32) and the brother who hated over a blessing (Genesis 27:41). It honors a father who raised a child as his own (Esther 2:7; Galatians 4:7; Romans 8:15), honors a mother without yielding what is not hers (Exodus 20:12; 1 Timothy 5:8), and weighs secrets (Proverbs 11:13; 17:9; Luke 6:42). It seeks peace between brothers (Proverbs 18:19; 27:10; Genesis 33:4; Matthew 5:24; Romans 12:18; Psalms 133:1), faithful stewardship and a good name (1 Corinthians 4:2; Proverbs 22:1), and the inheritance that fades not (1 Peter 1:4; Colossians 3:24; John 1:29), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn how Jesus answered a man fighting his brother over an inheritance: "Man, who made me a judge or a divider over you?" (Luke 12:14)`,
    `You learn what the Word says about a will once it is made: "Though it be but a man’s covenant, yet if it be confirmed, no man disannulleth, or addeth thereto" (Galatians 3:15)`,
    `You learn the father’s answer to the brother who felt overlooked: "And he said unto him, Son, thou art ever with me, and all that I have is thine." (Luke 15:31)`,
    `You leave with a practice for the week: take one step toward peace with a brother or sister, because "Behold, how good and how pleasant it is for brethren to dwell together in unity!" (Psalms 133:1)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The Toolbox in the Garage',
      body: `This is an openly made-up story. When Grandpa Lewis died, he left his old red toolbox to his granddaughter Maya, who was ten, and his fishing boat to her cousin Theo, who was twelve. At first Theo was jealous; the toolbox had the good socket set he loved. Maya was jealous too, because she had always wanted the boat. For a whole week they barely spoke. Then their grandmother sat them both down in the garage and opened the toolbox. Inside the lid was a note in Grandpa’s handwriting. It said that the toolbox was for Maya because she had always asked how things worked, and the boat was for Theo because he never tired of sitting still and waiting for a fish. At the bottom it said: share them both, and fix the boat together. Maya and Theo looked at each other and laughed. That summer they spent every Saturday repairing the boat with the tools from the box, and by August they took it out on the lake together. Grandma watched them from the dock and said the will had worked just as he hoped. Then she quoted the old psalm he loved: "Behold, how good and how pleasant it is for brethren to dwell together in unity!" (Psalms 133:1)`,
      verse: 'Psalms 133:1',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Two Sons of the Rice Farmer',
      body: `This is an openly made-up story, told with respect for the farming families of the Philippines, who have passed rice terraces from parent to child for generations. An old farmer named Mang Ramon had two sons. The elder worked beside him in the terraces from boyhood and never asked for anything. The younger left for the city, came home in need many times, and each time his father quietly helped him. When Mang Ramon died, his will gave the terraces to the elder son. The younger son was angry and said it was unfair. The elder son, grieving, found his father’s small notebook in a tin box. In it, in careful pencil, was every gift the father had given the younger son over thirty years, and beside the elder son’s name only a few words: he has always been with me. The elder son did not wave the notebook in his brother’s face. He invited him to the terraces instead, and asked him to plant the first row of the season beside him. The younger son wept, and so did he. The village priest, hearing of it later, said they had found the end of the parable Jesus told: "It was meet that we should make merry, and be glad: for this thy brother was dead, and is alive again; and was lost, and is found." (Luke 15:32)`,
      verse: 'Luke 15:32',
    },
  ],
  lesson: `SPEAK TO MY BROTHER: A FATHER’S WILL, TWO SONS, AND THE INHERITANCE THAT FADETH NOT.

WHAT THE WORD SAYS FIRST. Someone in a crowd once interrupted Jesus with a family fight: "And one of the company said unto him, Master, speak to my brother, that he divide the inheritance with me." (Luke 12:13) Jesus refused the role he was handed: "And he said unto him, Man, who made me a judge or a divider over you?" (Luke 12:14) And then He spoke to the heart beneath the property: "And he said unto them, Take heed, and beware of covetousness: for a man’s life consisteth not in the abundance of the things which he possesseth." (Luke 12:15)

WHAT WAS SENT. An anonymous online story is taught here as a story, with the people given only by role. Three days after his father’s burial, an elder son is asked by his younger brother when he will hand over half the father’s paid-off house, because their mother, long divorced from the father, had already promised it. The father’s will, finished months before his last illness, left the house to the elder son and a smaller sum to the younger. The elder son had supported himself from his teens; the younger, hardworking but always short, had been helped by both parents again and again. In his father’s desk the elder son finds a ledger, in his father’s hand, of every payment made to the younger son over the years, adding up to more than the house, with a zero beside his own name. He also finds that his father had learned, two years before his death, that the younger son was not his by blood, and had gone on loving and supporting him without a word. The brother’s family tries to move in, the locks are changed, and the brothers end in an uneasy peace. The earlier lessons What the Trust Could Not Keep (L319) and The Steward Owns Nothing (L394) teach planning an estate; this lesson takes up the brothers at the will.

A WILL IS A FATHER’S LAST WORD. The Word honors a parent who plans: "A good man leaveth an inheritance to his children’s children: and the wealth of the sinner is laid up for the just." (Proverbs 13:22) The Preacher knew the ache of leaving one’s labor to another: "Yea, I hated all my labour which I had taken under the sun: because I should leave it unto the man that shall be after me." (Ecclesiastes 2:18) "And who knoweth whether he shall be a wise man or a fool? yet shall he have rule over all my labour wherein I have laboured, and wherein I have shewed myself wise under the sun. This is also vanity." (Ecclesiastes 2:19) It warns against grabbing at an inheritance: "An inheritance may be gotten hastily at the beginning; but the end thereof shall not be blessed." (Proverbs 20:21) It treats a confirmed will as settled: "Brethren, I speak after the manner of men; Though it be but a man’s covenant, yet if it be confirmed, no man disannulleth, or addeth thereto." (Galatians 3:15) "For a testament is of force after men are dead: otherwise it is of no strength at all while the testator liveth." (Hebrews 9:17) And it recognizes that what is someone’s own is theirs to give: "Whiles it remained, was it not thine own? and after it was sold, was it not in thine own power?" (Acts 5:4) A promise made with another person’s property is not a debt that the rightful heir must pay.

THE TWO SONS. Jesus told of two brothers. The younger asked early for his share and spent it: "And the younger of them said to his father, Father, give me the portion of goods that falleth to me. And he divided unto them his living." (Luke 15:12) "And not many days after the younger son gathered all together, and took his journey into a far country, and there wasted his substance with riotous living." (Luke 15:13) The elder, who had stayed, felt overlooked: "And he answering said to his father, Lo, these many years do I serve thee, neither transgressed I at any time thy commandment: and yet thou never gavest me a kid, that I might make merry with my friends:" (Luke 15:29) The father answered him: "And he said unto him, Son, thou art ever with me, and all that I have is thine." (Luke 15:31) "It was meet that we should make merry, and be glad: for this thy brother was dead, and is alive again; and was lost, and is found." (Luke 15:32) The ledger in the story says the same thing in numbers: both sons received, only at different times. The father in the parable wanted both sons at the table. The Word also shows how a father’s blessing can turn a brother murderous when the heart is not guarded: "And Esau hated Jacob because of the blessing wherewith his father blessed him: and Esau said in his heart, The days of mourning for my father are at hand; then will I slay my brother Jacob." (Genesis 27:41)

A FATHER WHO RAISED A SON AS HIS OWN. The father learned the truth and kept loving the son he had raised. The Word honors such love. Mordecai raised a girl who was not his child: "And he brought up Hadassah, that is, Esther, his uncle’s daughter: for she had neither father nor mother, and the maid was fair and beautiful; whom Mordecai, when her father and mother were dead, took for his own daughter." (Esther 2:7) And Yahweh Himself makes sons out of those who were not born His: "Wherefore thou art no more a servant, but a son; and if a son, then an heir of God through Christ." (Galatians 4:7) "For ye have not received the spirit of bondage again to fear; but ye have received the Spirit of adoption, whereby we cry, Abba, Father." (Romans 8:15) The younger son was his father’s son in every way that mattered to that father.

HONOR, NOT SURRENDER. The commandment stands: "Honour thy father and thy mother: that thy days may be long upon the land which the LORD thy God giveth thee." (Exodus 20:12) Honoring a mother does not mean giving her what was never hers to promise. Providing for one’s own household is a duty: "But if any provide not for his own, and specially for those of his own house, he hath denied the faith, and is worse than an infidel." (1 Timothy 5:8) But a son can refuse a demand, gently and clearly, and still speak to his mother with respect.

SECRETS AND THE TABLE. Some things a father keeps are not for broadcasting: "A talebearer revealeth secrets: but he that is of a faithful spirit concealeth the matter." (Proverbs 11:13) "He that covereth a transgression seeketh love; but he that repeateth a matter separateth very friends." (Proverbs 17:9) The elder son in the story regrets how he exposed his brother’s debts before his brother’s wife. Before judging a brother, the Word sends us to our own eye first: "Either how canst thou say to thy brother, Brother, let me pull out the mote that is in thine eye, when thou thyself beholdest not the beam that is in thine own eye? Thou hypocrite, cast out first the beam out of thine own eye, and then shalt thou see clearly to pull out the mote that is in thy brother’s eye." (Luke 6:42)

PEACE BETWEEN BROTHERS. The Word is realistic about how hard this is: "A brother offended is harder to be won than a strong city: and their contentions are like the bars of a castle." (Proverbs 18:19) "Thine own friend, and thy father’s friend, forsake not; neither go into thy brother’s house in the day of thy calamity: for better is a neighbour that is near than a brother far off." (Proverbs 27:10) Yet it records brothers who wept and embraced after twenty years: "And Esau ran to meet him, and embraced him, and fell on his neck, and kissed him: and they wept." (Genesis 33:4) It puts reconciliation ahead of worship: "Leave there thy gift before the altar, and go thy way; first be reconciled to thy brother, and then come and offer thy gift." (Matthew 5:24) And it sets the limit honestly: "If it be possible, as much as lieth in you, live peaceably with all men." (Romans 12:18) The goal is the one the psalm sings: "Behold, how good and how pleasant it is for brethren to dwell together in unity!" (Psalms 133:1)

FAITHFUL STEWARDS. Whatever we inherit, we hold it in trust: "Moreover it is required in stewards, that a man be found faithful." (1 Corinthians 4:2) The elder son chose to rent the house to others rather than put his brother in a debt he could not carry. That too can be stewardship, and it guards the thing worth more than the house: "A good name is rather to be chosen than great riches, and loving favour rather than silver and gold." (Proverbs 22:1)

THE HEART OF YAHWEH. There is an inheritance no will can divide and no brother can take: "To an inheritance incorruptible, and undefiled, and that fadeth not away, reserved in heaven for you," (1 Peter 1:4) "Knowing that of the Lord ye shall receive the reward of the inheritance: for ye serve the Lord Christ." (Colossians 3:24) Jesus is the Lamb of Yahweh and His Eternal Son, who made us heirs with Him: "The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world." (John 1:29) Those who have that inheritance can afford to be generous with the other kind.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what does it mean for something to be fair? Listen to the end before you teach, then teach one verse, Luke 12:15, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) Children, ask your mom, dad or grandparent what they hope to pass on to you that money cannot buy; listen all the way through, then retell it in your own words. Friends, tell a friend about a brother or sister you want to be at peace with, ask about theirs, listen to the end, and pray for each other.`,
  levels: {
    child: `SPEAK TO MY BROTHER: A FATHER’S WILL, TWO SONS, AND THE INHERITANCE THAT FADETH NOT. This lesson is about two brothers, their dad, and what was fair.

A WILL. A will is a paper that a grown-up writes. It says who gets their things after they die. A good dad plans ahead for his family. The Bible says "A good man leaveth an inheritance to his children’s children" (Proverbs 13:22)

TWO BROTHERS. In this story, a dad had two sons. The older son worked hard and did not ask for much. The younger son needed help many times, and the dad helped him again and again. When the dad died, he gave his house to the older son. The younger son was upset. He thought it was not fair.

THE DAD’S NOTEBOOK. Then the older son found his dad’s notebook. The dad had written down every time he helped the younger son. It added up to a lot! The dad had been fair after all. He gave to both sons, just at different times.

JESUS AND THE FIGHT. One day a man asked Jesus to make his brother share. Jesus did not take sides. He said to watch out for wanting more and more. The Bible says "beware of covetousness" (Luke 12:15) Covetousness means always wanting what someone else has.

A STORY JESUS TOLD. Jesus told about a dad with two sons. The older son felt left out. The dad said "Son, thou art ever with me, and all that I have is thine" (Luke 15:31) The dad loved both sons the same.

A DAD WHO LOVED. The dad in the story loved both of his sons all his life. He took care of them and never stopped. That is a lot like how Yahweh loves us. He makes us His children.

HONOR MOM AND DAD. The Bible says "Honour thy father and thy mother" (Exodus 20:12) We can be kind to our parents even when we do not agree.

MAKE PEACE. Brothers and sisters fight sometimes. But Yahweh wants us to make up. The Bible says "how good and how pleasant it is for brethren to dwell together in unity" (Psalms 133:1) You can say sorry first. You can share. You can forgive. Jesus said "first be reconciled to thy brother" (Matthew 5:24) In the Bible, two brothers named Esau and Jacob had a big fight. Years later, "Esau ran to meet him, and embraced him" (Genesis 33:4) They hugged and cried. Making up is a happy thing.

A GIFT NO ONE CAN TAKE. Jesus gives us a gift in heaven. No one can take it away. It never gets old. The Bible calls it "an inheritance incorruptible, and undefiled, and that fadeth not away" (1 Peter 1:4) That is the best gift of all.

A PRAYER FOR TODAY. Yahweh, thank You for my family. Help me not to want what others have. Help me make peace with my brothers and sisters. Amen.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: what does fair mean? Listen to the end, then teach one verse, Psalms 133:1, at bedtime tonight. Kids, ask your mom, dad or grandma what they want to give you that money cannot buy. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week about the dad’s notebook, and pray together.`,
    youth: `SPEAK TO MY BROTHER: A FATHER’S WILL, TWO SONS, AND THE INHERITANCE THAT FADETH NOT. Families can fall apart over money, especially after someone dies. This lesson looks at one story like that, and at what Jesus said about it.

THE STORY. A man shares online that, days after his father’s funeral, his younger brother asked when he would get half the father’s house. Their mother had promised it to him. But the father’s will left the house to the older son and a smaller amount to the younger. The older son had always paid his own way. The younger son worked hard but was often short, and the parents helped him many times. The story is shared anonymously, so we learn from it as a story.

THE LEDGER. In his father’s desk the older son found a notebook. It listed every payment the father had made to the younger son over many years: a truck, rent, a wedding and more. The total was more than the house. Next to the older son’s name was a zero. The father had been fair; he just gave at different times.

A HARD SECRET. The older son also learned that his father had found out the younger son was not his by birth. His father kept loving and helping him anyway. The Bible tells of Mordecai, who raised his cousin Esther as his own daughter. And Yahweh adopts us: "thou art no more a servant, but a son" (Galatians 4:7)

WHAT JESUS SAID. A man asked Jesus to make his brother share an inheritance. Jesus said "Take heed, and beware of covetousness" (Luke 12:15) He cared more about their hearts than the property.

THE TWO SONS. In Jesus’ story, the older brother felt overlooked. The father told him "Son, thou art ever with me, and all that I have is thine" (Luke 15:31) Both sons were loved. The father wanted both of them at the party. He did not love one more than the other. He loved them in different ways, at different times.

A WILL MATTERS. The Bible says a settled agreement should not be changed by others. "A good man leaveth an inheritance to his children’s children" (Proverbs 13:22) Honoring a will honors the person who wrote it. Paul wrote that even a human agreement, once it is settled, "no man disannulleth, or addeth thereto" (Galatians 3:15)

HONOR WITHOUT GIVING IN. "Honour thy father and thy mother" (Exodus 20:12) You can respect a parent and still say no to something that isn’t right.

SECRETS AND RESPECT. The older son says he made one mistake. He showed his brother’s debts in front of his brother’s wife. That hurt his brother. The Bible says "He that covereth a transgression seeketh love" (Proverbs 17:9) Jesus also said to look at our own faults first: "cast out first the beam out of thine own eye" (Luke 6:42) Being right does not give us the right to shame someone.

PEACE. "how good and how pleasant it is for brethren to dwell together in unity" (Psalms 133:1) Making peace takes time. The brothers in this story still talk today. That is a start. Jesus said "first be reconciled to thy brother" (Matthew 5:24) And the Bible tells of Jacob and Esau, who had not spoken for years: "Esau ran to meet him, and embraced him" (Genesis 33:4) It is not always easy. The Bible is honest: "If it be possible, as much as lieth in you, live peaceably with all men" (Romans 12:18)

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: when have you felt something was unfair between you and a brother or sister? Listen to the end before you answer, then teach one verse, Luke 12:15, at the table. Kids, ask your mom or dad what they hope to pass down; listen all the way through, then say it back in your own words. Friends, tell a friend about someone you want to make peace with, and pray for each other.`,
    teen: `SPEAK TO MY BROTHER: A FATHER’S WILL, TWO SONS, AND THE INHERITANCE THAT FADETH NOT. You’ve probably seen these posts: someone asks the internet whether they’re wrong in a family fight. This one is about a will, two brothers and a father’s secret. Let’s read it with the Word open.

WHAT HAPPENED. Three days after his dad’s burial, a man’s younger brother asked when he’d get half the house. Their mom had promised it. The will, written months before the dad got sick, gave the house to the older son and a smaller amount to the younger. The older son had paid his own way since he was sixteen. The younger one worked hard but burned through money, and both parents kept bailing him out. It’s an anonymous post, so treat the details as a story.

THE RECEIPTS. The older son found his dad’s ledger: every payment to the younger son for years, totaling more than the house. His own name had a zero. The dad had balanced it already. He had done what the proverb says: "A good man leaveth an inheritance to his children’s children" (Proverbs 13:22)

THE SECRET. He also found that his dad had learned the younger son wasn’t his biologically, and had kept loving him for two more years without telling anyone. That’s heavy. Imagine carrying that alone, still paying your son’s rent, still showing up at his kids’ birthdays, and never saying a word about it. The Word honors that kind of love. Mordecai raised Esther as his own, and Yahweh adopts us: "thou art no more a servant, but a son" (Galatians 4:7)

JESUS ON INHERITANCE FIGHTS. Someone asked Jesus to make his brother split the inheritance. Jesus didn’t take the case. He said "Take heed, and beware of covetousness" (Luke 12:15) The real problem was wanting.

THE OLDER BROTHER. In Jesus’ story, the older son felt like he got nothing for being faithful. The father said "Son, thou art ever with me, and all that I have is thine" (Luke 15:31) Sometimes the faithful one already has more than they realize.

WHAT THE OLDER SON GOT WRONG. He admits he showed his brother’s debts in front of his brother’s wife. Being right isn’t the same as being wise about how you show it, and humiliating someone in front of the person they love most rarely brings them closer to the truth. Jesus said to deal with the beam in your own eye first.

BROTHERS IN THE WORD. The Bible is full of brothers torn apart by a father’s blessing, and it doesn’t pretend that’s rare. When Jacob received the blessing, "Esau hated Jacob because of the blessing wherewith his father blessed him" (Genesis 27:41) The Proverbs admit how hard the damage is to undo: "A brother offended is harder to be won than a strong city" (Proverbs 18:19) Yet twenty years later, "Esau ran to meet him, and embraced him" (Genesis 33:4) So healing is possible, even after a long silence, but someone has to take the first step: "first be reconciled to thy brother" (Matthew 5:24)

HONOR WITHOUT CAVING. "Honour thy father and thy mother" (Exodus 20:12) You can respect your parents and still refuse to give away what isn’t theirs to promise.

PEACE IS THE GOAL. "how good and how pleasant it is for brethren to dwell together in unity" (Psalms 133:1) The brothers ended up on okay terms. Not perfect, but not enemies.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: have you ever felt a sibling got more than you? Listen to the end before you weigh in, then teach one verse, Luke 12:15. Teens, ask your mom or dad how they’d want family money handled someday; listen all the way through, then put it in your own words. Friends, tell a friend about a family relationship you want to heal, and pray for each other.`,
    senior: `SPEAK TO MY BROTHER: A FATHER’S WILL, TWO SONS, AND THE INHERITANCE THAT FADETH NOT. Many of us have watched families divide over an estate, and some of us are writing wills now. This lesson weighs one story by the Word.

THE STORY. Days after a father’s burial, his younger son asked the elder when he would receive half the father’s house, a share the long-divorced mother had already promised. The will, completed well before the father’s final illness, left the house to the elder son and a smaller sum to the younger. The elder had been self-supporting from youth; the younger, though hardworking, had been helped repeatedly by both parents. The account comes from an anonymous online forum, and we receive it as a story.

THE LEDGER AND THE SECRET. In the father’s desk the elder son found a careful ledger of every gift to the younger son, exceeding the house in value, with a zero beside his own name. He also found that the father had learned, two years before his death, that the younger son was not his by blood, and had gone on loving him without a word. The Word honors such fatherhood. Mordecai raised Esther as his own daughter, and Yahweh makes sons of those not born His: "thou art no more a servant, but a son" (Galatians 4:7)

THE COUNSEL OF JESUS. When asked to divide an inheritance, He declined the role and warned: "Take heed, and beware of covetousness" (Luke 12:15) To the elder brother in His parable, the father said "Son, thou art ever with me, and all that I have is thine" (Luke 15:31)

A WORD TO THOSE WRITING WILLS. "A good man leaveth an inheritance to his children’s children" (Proverbs 13:22) This story suggests a kindness we can give our heirs: plan clearly, keep records, and where possible explain our reasons while we live, so that the will is not the first time our children learn our mind. The father in this story carried his grief alone; we need not.

HONOR AND TRUTH. "Honour thy father and thy mother" (Exodus 20:12) Honor does not require yielding what was never a parent’s to promise, but it does require gentleness in refusing, and continued care for a parent who may be grieving and afraid for her own future.

SECRETS AND THE COVERING OF LOVE. The elder son confesses that he exposed his brother’s debts before his brother’s wife, and calls it his own fault. The Proverbs counsel otherwise: "he that is of a faithful spirit concealeth the matter" (Proverbs 11:13) and "He that covereth a transgression seeketh love" (Proverbs 17:9) The father had kept a far heavier secret, out of love. The Proverbs also know how stubborn a wounded brother can be: "A brother offended is harder to be won than a strong city" (Proverbs 18:19) Yet Jacob and Esau embraced after twenty years: "Esau ran to meet him, and embraced him" (Genesis 33:4)

PEACE AMONG BROTHERS. "how good and how pleasant it is for brethren to dwell together in unity" (Psalms 133:1) The brothers in the story reached an uneasy peace. Many of us know that such peace can grow, slowly, with prayer. And whatever we leave, the Word asks one thing of every steward: "it is required in stewards, that a man be found faithful" (1 Corinthians 4:2)

TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren one open question this week: what would you want us to know about how we plan for our family? Listen to the end before you share, then teach one verse, Luke 12:15. Children, ask your mom, dad or grandparent what they hope to pass on that money cannot buy; listen all the way through, then retell it in your own words. Friends, tell a friend about a family relationship you are praying to see healed, and pray for each other.`,
  },
  quiz: {
    questions: [
      {
        q: 'What did the man in the crowd ask Jesus to do?',
        options: ['Heal his brother', 'Make his brother divide the inheritance with him', 'Bless his house'],
        answer: 1,
        explain:
          '"And one of the company said unto him, Master, speak to my brother, that he divide the inheritance with me." (Luke 12:13) He wanted Jesus to settle a family quarrel over an inheritance.',
      },
      {
        q: 'How did Jesus answer him first?',
        options: ['He asked who made Him a judge or divider over them', 'He divided it evenly', 'He gave it all to the elder'],
        answer: 0,
        explain:
          '"And he said unto him, Man, who made me a judge or a divider over you?" (Luke 12:14) Jesus declined the role and turned to the heart beneath the quarrel.',
      },
      {
        q: 'What did Jesus warn against?',
        options: ['Writing wills', 'Covetousness', 'Saving money'],
        answer: 1,
        explain:
          '"And he said unto them, Take heed, and beware of covetousness: for a man’s life consisteth not in the abundance of the things which he possesseth." (Luke 12:15) A man’s life does not consist in the abundance of his possessions.',
      },
      {
        q: 'What does a good man leave, according to Proverbs 13:22?',
        options: ['Debts', 'An inheritance to his children’s children', 'Nothing at all'],
        answer: 1,
        explain:
          '"A good man leaveth an inheritance to his children’s children: and the wealth of the sinner is laid up for the just." (Proverbs 13:22) The Word honors a parent who plans for the generations after.',
      },
      {
        q: 'What does Galatians 3:15 say about a confirmed covenant between people?',
        options: ['Anyone may change it', 'No man disannulleth or addeth thereto', 'It expires in a year'],
        answer: 1,
        explain:
          '"Brethren, I speak after the manner of men; Though it be but a man’s covenant, yet if it be confirmed, no man disannulleth, or addeth thereto." (Galatians 3:15) Even a human covenant, once confirmed, is not to be altered by others.',
      },
      {
        q: 'What did the father say to the elder son in Luke 15?',
        options: ['You must leave home', 'Son, thou art ever with me, and all that I have is thine', 'Your brother is no longer mine'],
        answer: 1,
        explain:
          '"And he said unto him, Son, thou art ever with me, and all that I have is thine." (Luke 15:31) The faithful son already had his father’s presence and all he owned.',
      },
      {
        q: 'Whom did Mordecai raise as his own daughter?',
        options: ['Esther, his uncle’s daughter', 'Ruth', 'Miriam'],
        answer: 0,
        explain:
          '"And he brought up Hadassah, that is, Esther, his uncle’s daughter: for she had neither father nor mother, and the maid was fair and beautiful; whom Mordecai, when her father and mother were dead, took for his own daughter." (Esther 2:7) Mordecai took Esther as his own when her parents died, a love not of blood.',
      },
      {
        q: 'What does Galatians 4:7 say we are in Christ?',
        options: ['Servants still', 'Sons and heirs', 'Strangers'],
        answer: 1,
        explain:
          '"Wherefore thou art no more a servant, but a son; and if a son, then an heir of God through Christ." (Galatians 4:7) Yahweh makes sons and heirs of those who were not born His.',
      },
      {
        q: 'What did Esau and Jacob do when they met after twenty years?',
        options: ['They fought', 'They embraced and wept', 'They divided the land'],
        answer: 1,
        explain:
          '"And Esau ran to meet him, and embraced him, and fell on his neck, and kissed him: and they wept." (Genesis 33:4) Brothers once divided by a blessing were reconciled.',
      },
      {
        q: 'What kind of inheritance does Peter describe?',
        options: ['One that fades', 'One incorruptible, undefiled, that fadeth not away', 'One only for the rich'],
        answer: 1,
        explain:
          '"To an inheritance incorruptible, and undefiled, and that fadeth not away, reserved in heaven for you," (1 Peter 1:4) It is reserved in heaven, beyond any will or quarrel.',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'Jesus would not divide the property but addressed the heart ("And he said unto them, Take heed, and beware of covetousness: for a man’s life consisteth not in the abundance of the things which he possesseth." (Luke 12:15)).',
      'A father who raised a son not his by blood mirrors the adoption Yahweh offers ("ye have received the Spirit of adoption, whereby we cry, Abba, Father" (Romans 8:15)).',
      'Being right is not the same as being wise; seek peace as far as it lies with you ("If it be possible, as much as lieth in you, live peaceably with all men." (Romans 12:18)).',
    ],
    howToRun:
      'Ten minutes on Luke 12:13-15; ten on the story, told by role; fifteen on the two sons of Luke 15 and the ledger; ten on the father who raised a son as his own (Esther 2:7; Galatians 4:7); ten on honor without surrender and on secrets (Exodus 20:12; Proverbs 17:9); fifteen on peace between brothers (Genesis 33:4; Matthew 5:24), ending in prayer for families divided over an estate. Encourage anyone writing a will to seek qualified counsel.',
    discussionPrompts: [
      'Where was the elder son right, and where could he have been wiser?',
      'Why does Jesus refuse to divide the inheritance, and what does He give instead?',
      'What could you do now so that your own will is not the first time your family learns your mind?',
    ],
  },
};
