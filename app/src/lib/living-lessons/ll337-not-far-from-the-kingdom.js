// L337 — Not Far from the Kingdom (DR-1583). Sent in by Darrell, 2026-11-19: a
// 1964 television interview of Malcolm X by Mike Wallace, the one word Lesson,
// and the question whether he moved closer to being a Christian.
// REBUILT 2026-12-01 so the reader hears HIM: every line of his is quoted from
// his own published words (The Autobiography of Malcolm X, Ballantine 1973-format
// paperback; the letter from Mecca printed there), each checked as a verbatim
// span of that text, with chapter and page kept in `sources`, never on the page.
// Nothing is quoted from the Wallace interview. Dated facts trace to `sources`.
// Every quotation of Scripture began as a kjv token that scripts/fill-verses.mjs
// filled from app/public/bible/kjv, and the catalog-wide verse gate
// (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 337;
export const ADDED = '2026-11-19';

const AUTO_URL =
  'https://archive.org/stream/the-autobiography-of-malcolm-x-as-told-to-alex-haley-malcolm-x-alex-haley-1992/1%20The%20autobiography%20of%20Malcolm%20X%2C%20as%20told%20to%20Alex%20Haley%20-%20Malcolm%20X%2C%20Alex%20Haley%20-%201973_djvu.txt';
const SPEAKS_URL =
  'https://archive.org/stream/the-autobiography-of-malcolm-x-as-told-to-alex-haley-malcolm-x-alex-haley-1992/Malcolm%20X%20speaks%2C%20selected%20speeches%20and%20statements%20-%20Malcolm%20X_djvu.txt';
const AUTO_PUB = 'Ballantine Books (by arrangement with Grove Press), 1973-format paperback; first published by Grove Press, 1965';

export default {
  id: 'll337-not-far-from-the-kingdom',
  title: 'Malcolm X — Not Far from the Kingdom: a fallen leader, a changed mind, and the one Name',
  bigIdea:
    'MALCOLM X — NOT FAR FROM THE KINGDOM: A FALLEN LEADER, A CHANGED MIND, AND THE ONE NAME. For twelve years Malcolm X trusted one man as if he could do no wrong, and in 1963 he learned that the man had betrayed his own followers. He wrote that "my faith had been shaken in a way that I can never fully describe" (The Autobiography of Malcolm X). At Mecca he saw people of every color worship together, turned from the hate he had preached, and said he was for truth no matter who told it. The Word had said each of those things first. But near is not in. He died a Muslim, and there is one Name. "Neither is there salvation in any other: for there is none other name under heaven given among men, whereby we must be saved." (Acts 4:12)',
  inApp:
    'This week, do four things. Learn Acts 4:12 by heart. Name one voice you believe without checking, and check it against the Word. Ask Yahweh to show you any people you were raised to look down on, and turn from it. And pray by name for one person who is near the kingdom and not yet in. The lesson quotes Malcolm X in his own words, from his autobiography, and weighs each line by the Word, quoted from the King James text.',
  anchor: {
    ref: 'Mark 12:34',
    theme:
      'ONE: who he was (Luke 12:2). TWO: the man he trusted, and the fall (Psalms 146:3; Luke 12:2; 1 Timothy 5:20; Acts 10:26; Acts 14:15; Matthew 23:8). THREE: what cannot be shaken (Hebrews 12:28; Jeremiah 17:7). FOUR: one blood, and turning from hate (Genesis 1:27; Acts 17:26; Romans 3:23; Acts 10:28, 34-35; Proverbs 28:13). FIVE: truth and justice no matter who (Leviticus 19:15; Micah 6:8; 1 Thessalonians 5:21; John 14:6; John 8:32). SIX: not far is not in (Mark 12:34; Acts 26:28; Acts 4:12; 1 John 2:23; John 1:29; Acts 10:43).',
  },
  sources: [
    {
      claim:
        'His words: "I believed in him not only as a leader in the ordinary human sense, but also I believed in him as a divine leader" (The Autobiography of Malcolm X).',
      title: 'The Autobiography of Malcolm X, with the assistance of Alex Haley, Chapter Nineteen, 1965, p. 372',
      publisher: AUTO_PUB,
      url: AUTO_URL,
      asOf: '2026-12-01',
    },
    {
      claim:
        'His words: "my faith had been shaken in a way that I can never fully describe" (The Autobiography of Malcolm X), and "I had discovered Muslims had been betrayed by Elijah Muhammad himself" (The Autobiography of Malcolm X).',
      title: 'The Autobiography of Malcolm X, Chapter Sixteen, pp. 300-301',
      publisher: AUTO_PUB,
      url: AUTO_URL,
      asOf: '2026-12-01',
    },
    {
      claim: 'His words, after Elijah Muhammad silenced him for ninety days: "But I was a follower of Mr. Muhammad" (The Autobiography of Malcolm X).',
      title: 'The Autobiography of Malcolm X, Chapter Sixteen, p. 308',
      publisher: AUTO_PUB,
      url: AUTO_URL,
      asOf: '2026-12-01',
    },
    {
      claim: 'His words, of the break: "I felt as though something in nature had failed, like the sun, or the stars" (The Autobiography of Malcolm X).',
      title: 'The Autobiography of Malcolm X, Chapter Sixteen, p. 311',
      publisher: AUTO_PUB,
      url: AUTO_URL,
      asOf: '2026-12-01',
    },
    {
      claim:
        'His words on Mount Arafat: "The brotherhood! The people of all races, colors, from all over the world coming together as one" (The Autobiography of Malcolm X).',
      title: 'The Autobiography of Malcolm X, Chapter Seventeen, Mecca, p. 345',
      publisher: AUTO_PUB,
      url: AUTO_URL,
      asOf: '2026-12-01',
    },
    {
      claim:
        'His words on his return, May 1964: "In the past, yes, I have made sweeping indictments of all white people. I never will be guilty of that again" (The Autobiography of Malcolm X), and "a blanket indictment of all white people is as wrong as when whites make blanket indictments against blacks" (The Autobiography of Malcolm X).',
      title: 'The Autobiography of Malcolm X, Chapter Eighteen, El-Hajj Malik El-Shabazz, pp. 369-370',
      publisher: AUTO_PUB,
      url: AUTO_URL,
      asOf: '2026-12-01',
    },
    {
      claim:
        'His words, written to friends during his 1964 travels: "I’m for truth, no matter who tells it. I’m for justice, no matter who it is for or against" (The Autobiography of Malcolm X).',
      title: 'The Autobiography of Malcolm X, Chapter Nineteen, 1965, p. 373',
      publisher: AUTO_PUB,
      url: AUTO_URL,
      asOf: '2026-12-01',
    },
    {
      claim:
        'In 1931 his father was run over by a streetcar in Lansing and lived two and a half hours afterward; he tells that Negroes in Lansing always whispered he had been attacked first.',
      title: 'The Autobiography of Malcolm X, Chapter One, Nightmare, p. 10',
      publisher: AUTO_PUB,
      url: AUTO_URL,
      asOf: '2026-12-01',
    },
    {
      claim:
        'Born in Omaha, Nebraska, on May 19, 1925; sent to prison for burglary in his twenty-first year; converted there to the Nation of Islam; out of prison in 1952; withdrew from the Nation in March 1964; assassinated in New York on February 21, 1965.',
      title: 'Malcolm X Speaks, ed. George Breitman, Foreword',
      publisher: 'Grove Press, 1965',
      url: SPEAKS_URL,
      asOf: '2026-12-01',
    },
    {
      claim:
        'His father Earl Little, a Baptist minister and follower of Marcus Garvey; Klan threats drove the family from Omaha; the Lansing home burned in 1929; his father died in 1931, officially ruled a streetcar accident, and his mother believed the Black Legion killed him; his mother committed in 1938 and the children sent to foster homes; as a young man he lived by hustling and crime in Boston (Roxbury) and Harlem; in April 1963 he spoke with Wallace Muhammad and the young women and came to believe the reports about Elijah Muhammad, who confirmed them; silenced for ninety days after his December 1, 1963 remark on the Kennedy assassination; announced his break on March 8, 1964; became a Sunni Muslim; the Nation taught that white people were devils made by a scientist named Yakub.',
      title: 'Malcolm X (Wikipedia, citing Marable 2011, Perry 1991 and others)',
      publisher: 'Wikimedia Foundation',
      url: 'https://en.wikipedia.org/wiki/Malcolm_X',
      asOf: '2026-12-01',
    },
    {
      claim:
        'Shot and killed on February 21, 1965, at the Audubon Ballroom, Manhattan, at the age of 39; three men convicted in 1966; on November 18, 2021, Muhammad Abdul Aziz and Khalil Islam were exonerated after a review found the FBI and the New York Police Department withheld evidence.',
      title: 'Assassination of Malcolm X (Wikipedia, citing The New York Times, November 17, 2021, and AP)',
      publisher: 'Wikimedia Foundation',
      url: 'https://en.wikipedia.org/wiki/Assassination_of_Malcolm_X',
      asOf: '2026-12-01',
    },
  ],
  benefits: [
    'You learn where to rest your trust when a leader fails: "Put not your trust in princes, nor in the son of man, in whom there is no help." (Psalms 146:3)',
    'You learn what the Word says of every nation, the thing Malcolm X saw at Mecca: "And hath made of one blood all nations of men for to dwell on all the face of the earth, and hath determined the times before appointed, and the bounds of their habitation;" (Acts 17:26)',
    'You learn the difference between near and in: "And when Jesus saw that he answered discreetly, he said unto him, Thou art not far from the kingdom of God. And no man after that durst ask him any question." (Mark 12:34)',
    'You leave with a practice for the week: learn Acts 4:12, check one voice you trust against the Word, turn from any contempt for a people, and pray for one person who is near: "Neither is there salvation in any other" (Acts 4:12)',
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The Ribs at the Joint Cookout',
      body: 'Here is a made-up story to hold the idea. Every summer Uncle Reggie ran the grill at the church cookout in Memphis, and every summer he said the same thing about the church across town, the one with the Korean name on the sign: they keep to themselves, they don’t like us, don’t waste your time. His nephew Jalen, fourteen, had never met one of them. Then a storm took the roof off a widow’s house on their street, and the two churches were sent to fix it together. Jalen ended up on the same ladder as a boy named Min-jun, who could not hammer straight but would not quit. On the third day Min-jun’s grandmother brought kimchi and rice for every worker, and Uncle Reggie’s ribs went down the other line, and somebody laughed, and nobody stopped. When the roof was done, the two pastors prayed together in the yard, and the widow cried. That night at home Uncle Reggie started up again about those people. Jalen put down his plate. He said, Unc, I worked a ladder with those people for a week. That is not so. His uncle looked at him a long time. Then he said, Well, the ribs were good over there too. The next summer the cookout was one cookout. "And hath made of one blood all nations of men for to dwell on all the face of the earth, and hath determined the times before appointed, and the bounds of their habitation;" (Acts 17:26)',
      verse: 'Acts 17:26',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Gate in Kumasi',
      body: 'Here is a second made-up story. In Kumasi, in Ghana, a schoolmaster named Kwabena gave forty years to the children of his town. He was honest when honesty cost him, and he was fair to the rich man’s son and the poor man’s daughter alike. When a headmaster he had trusted for years was found taking the school fees, Kwabena was the one who reported it, and he lost friends for it. Across the road from his house stood a small chapel, and on Sundays the singing came over the wall. His wife went. Kwabena did not. He said the Book was full of good sense, and that he agreed with most of it, and that a man could live well without bowing to anyone. He was a good neighbor to the pastor and fixed the chapel gate when it hung loose. Many times the pastor stood at that gate and told him that Jesus had come for him by name. Kwabena would smile and say, another day. He grew old. One morning in the rainy season he did not wake. The town filled the road for his burial, and every speaker said he was a just man, and it was true. His wife stood by the grave and grieved most for the one thing no speaker could say. He had stood at the gate, he had even mended it, and he had not gone in. "And when Jesus saw that he answered discreetly, he said unto him, Thou art not far from the kingdom of God. And no man after that durst ask him any question." (Mark 12:34)',
      verse: 'Mark 12:34',
    },
  ],
  lesson:
    'MALCOLM X — NOT FAR FROM THE KINGDOM: A FALLEN LEADER, A CHANGED MIND, AND THE ONE NAME. People still ask whether Malcolm X moved closer to being a Christian. Here he speaks for himself, from his autobiography, and the Word weighs what he said. The plain answer first: he came near to several things the Word teaches, and he did not come to Christ. He lived and died a Muslim.\n\nWHO HE WAS. He was born Malcolm Little in Omaha, Nebraska, on May 19, 1925. His father, Earl Little, was a Baptist preacher who followed Marcus Garvey. Klan threats drove the family out of Omaha, and in 1929 their house in Lansing, Michigan, burned to the ground. In 1931 his father died; the death was ruled a streetcar accident, and his mother believed the Black Legion, a white supremacist gang, had murdered him. In 1938 his mother was committed to a state hospital and the children were scattered to foster homes. At twenty he went to prison for burglary, and there he joined the Nation of Islam, led by Elijah Muhammad. He came out in 1952 as Malcolm X and became its best-known minister.\n\nTHE MAN HE TRUSTED. For twelve years he trusted Elijah Muhammad without reserve. In his own words, "I believed in him not only as a leader in the ordinary human sense, but also I believed in him as a divine leader." (The Autobiography of Malcolm X) He taught what the Nation taught, including that white people were a race of devils, a teaching he would later turn from.\n\nTHE FALL. In 1963 he came to believe the reports that Elijah Muhammad had fathered children with young secretaries of the movement. He spoke with Muhammad’s son Wallace and with the young women, and Muhammad confirmed it. He wrote that "my faith had been shaken in a way that I can never fully describe" (The Autobiography of Malcolm X), because "I had discovered Muslims had been betrayed by Elijah Muhammad himself." (The Autobiography of Malcolm X) In December 1963, over a remark about the murder of President Kennedy, Muhammad silenced him for ninety days, and he obeyed: "But I was a follower of Mr. Muhammad." (The Autobiography of Malcolm X) As the break came, he said, "I felt as though something in nature had failed, like the sun, or the stars." (The Autobiography of Malcolm X) On March 8, 1964, he left the Nation. He soon became a Sunni Muslim, and in April he made the pilgrimage to Mecca.\n\nWHAT HE SAW. On Mount Arafat other pilgrims asked what had moved him most. He answered, "The brotherhood! The people of all races, colors, from all over the world coming together as one!" (The Autobiography of Malcolm X) Home again in May 1964, he said, "In the past, yes, I have made sweeping indictments of all white people. I never will be guilty of that again" (The Autobiography of Malcolm X). He still said plainly that racism in America ran deep. Looking back from Mecca, he saw how dangerous it is to hold any human being as one who cannot do wrong. And he wrote to friends, "I’m for truth, no matter who tells it. I’m for justice, no matter who it is for or against." (The Autobiography of Malcolm X)\n\nWHEN A LEADER FALLS. The Word had told him. Hidden things come out: "For there is nothing covered, that shall not be revealed; neither hid, that shall not be known." (Luke 12:2) A leader’s sin is named, not hushed: "Them that sin rebuke before all, that others also may fear." (1 Timothy 5:20) And no man is to be held as one who cannot fail. When Cornelius fell at Peter’s feet, Peter lifted him up: "Stand up; I myself also am a man" (Acts 10:26). When a crowd called Paul and Barnabas gods, they ran in among the people crying "We also are men of like passions with you" (Acts 14:15). "Put not your trust in princes, nor in the son of man, in whom there is no help." (Psalms 146:3) Jesus said it of every teacher: "for one is your Master, even Christ; and all ye are brethren" (Matthew 23:8). His faith was shaken because it rested on a man. The Word offers what does not shake: "we receiving a kingdom which cannot be moved" (Hebrews 12:28) "Blessed is the man that trusteth in the LORD, and whose hope the LORD is." (Jeremiah 17:7)\n\nONE BLOOD. The teaching that one race is devils by nature was false before he renounced it. Every person bears the Maker’s image: "So God created man in his own image, in the image of God created he him; male and female created he them." (Genesis 1:27) "And hath made of one blood all nations of men for to dwell on all the face of the earth, and hath determined the times before appointed, and the bounds of their habitation;" (Acts 17:26) And the sickness is not in one color but in every heart: "For all have sinned, and come short of the glory of God;" (Romans 3:23) What he saw on Arafat, Peter had already confessed: "Then Peter opened his mouth, and said, Of a truth I perceive that God is no respecter of persons:" (Acts 10:34) "But in every nation he that feareth him, and worketh righteousness, is accepted with him." (Acts 10:35) Peter too was raised to keep apart, and he turned: "God hath shewed me that I should not call any man common or unclean" (Acts 10:28). Turning from a hatred you once taught is repentance, and the Word honors it: "whoso confesseth and forsaketh them shall have mercy" (Proverbs 28:13). And justice for or against anyone is the Word’s own rule: "in righteousness shalt thou judge thy neighbour" (Leviticus 19:15). "He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?" (Micah 6:8)\n\nTRUTH, NO MATTER WHO TELLS IT. That is a sound rule: "Prove all things; hold fast that which is good." (1 Thessalonians 5:21) But the Word goes further. Truth is a Person, and He tells it about Himself: "Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me." (John 14:6) "And ye shall know the truth, and the truth shall make you free." (John 8:32)\n\nNOT FAR IS NOT IN. Now the question itself. A scribe once answered Jesus well, and Jesus told him how close he stood: "And when Jesus saw that he answered discreetly, he said unto him, Thou art not far from the kingdom of God. And no man after that durst ask him any question." (Mark 12:34) A king came near too: "Then Agrippa said unto Paul, Almost thou persuadest me to be a Christian." (Acts 26:28) He saw that people are one blood, turned from a hate he had preached, and would take truth from anyone. That is near, and it is not the door. He remained a Muslim to the end and signed his letter from Mecca El-Hajj Malik El-Shabazz. The door is one Name: "Neither is there salvation in any other: for there is none other name under heaven given among men, whereby we must be saved." (Acts 4:12) "Whosoever denieth the Son, the same hath not the Father: he that acknowledgeth the Son hath the Father also." (1 John 2:23) Jesus is the Lamb of Yahweh and His Eternal Son: "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29). On February 21, 1965, Malcolm X was shot and killed at the Audubon Ballroom in New York as he began to speak. He was thirty-nine. Three men were convicted; in 2021 two of them were cleared, after a review found that the FBI and the New York police had held back evidence. We do not pronounce on his soul; the Word does not tell us what passed in his heart at the end. We take the warning for ourselves, and the hope: "To him give all the prophets witness, that through his name whosoever believeth in him shall receive remission of sins." (Acts 10:43)\n\nTALK TOGETHER. Parents, ask your children what they would do if someone they looked up to did something very wrong, and listen to the end before you read Psalms 146:3 with them. Children, ask your mom, dad or grandparent about a time they changed their mind because they learned the truth. Tell a friend this week that Yahweh made all nations of one blood, and pray for each other.\n\nTHIS WEEK. Learn Acts 4:12. Check one voice you believe without checking. Turn from any contempt you hold for a people. And pray by name for one person who is near the kingdom and not yet in. Then tell that person, kindly and plainly, about the Lamb of Yahweh who saves.',
  levels: {
    child:
      'MALCOLM X — NOT FAR FROM THE KINGDOM: A FALLEN LEADER, A CHANGED MIND, AND THE ONE NAME. This is about a real man. His name was Malcolm X. He lived long ago. Let us hear what he said. Then let us hear what the Bible says.\n\nWHO HE WAS. Malcolm was born in 1925. His dad was a preacher. Some mean men hated his family because they were Black. They made the family move. Then their house burned down. His dad died when Malcolm was six. His mom got very sick, and the kids had to live with other families. When Malcolm grew up, he did wrong things. He went to jail. In jail he joined a group called the Nation of Islam. He was a Muslim, not a Christian.\n\nTHE LEADER HE TRUSTED. The group had a leader. Malcolm thought the leader could do no wrong. For twelve years he trusted him. Then he found out the leader had done bad things in secret. Malcolm was so sad. Soon the group pushed him out. He said it felt as if the sun or the stars had failed. The Bible says secrets come out. "there is nothing covered, that shall not be revealed" (Luke 12:2) It also tells us not to trust any man all the way. "Put not your trust in princes" (Psalms 146:3) A prince is a big leader. Only Yahweh never fails.\n\nONE BIG FAMILY. Malcolm’s group taught that white people were bad. That was not true. Then Malcolm took a long trip to a far land. He saw people of every color pray and eat together. He said it was "The people of all races, colors, from all over the world coming together as one!" (The Autobiography of Malcolm X) He changed his mind. The Bible said it first. Yahweh "hath made of one blood all nations of men" (Acts 17:26) And "God is no respecter of persons" (Acts 10:34) That means Yahweh has no favorite color.\n\nBE FAIR. Malcolm said he was for the truth, no matter who said it. That is good. Yahweh wants us to be fair. He wants us "to do justly, and to love mercy" (Micah 6:8) To do justly is to be fair. To love mercy is to be kind.\n\nCLOSE IS NOT INSIDE. Malcolm learned true things. But he did not come to Jesus. He stayed a Muslim. One day a man gave Jesus a good answer. Jesus told him, "Thou art not far from the kingdom of God" (Mark 12:34) Think of a door. You can stand close to it. But you are not in the house yet. Jesus is the way in. "Neither is there salvation in any other" (Acts 4:12) Only Jesus saves. He is the Lamb of Yahweh. He loves every person of every color.\n\nTALK TOGETHER. Parents, ask your children what they would do if a grown-up they liked did something wrong. Listen all the way. Children, ask your mom, dad or grandparent about a time they changed their mind. Tell a friend that Yahweh made all people one family, and pray for each other.\n\nA PRAYER. Yahweh, You made us all. Help me be fair and kind. Thank You for Jesus. Amen.\n\nYour job: be kind to a kid who looks different from you, tell the truth when it is hard, and learn Acts 17:26.',
    youth:
      'MALCOLM X — NOT FAR FROM THE KINGDOM: A FALLEN LEADER, A CHANGED MIND, AND THE ONE NAME. Malcolm X was one of the most famous Black leaders in America. This lesson lets you hear him in his own words, from the book he wrote about his life. Then we test what he said by the Bible.\n\nHIS STORY. He was born Malcolm Little in Omaha, Nebraska, in 1925. His father was a Baptist preacher. White men who hated Black people who spoke up made the family run from town to town, and their house in Michigan was burned. His father died when Malcolm was six. His mother broke down, and the children were split up. Malcolm dropped out of school, turned to crime, and went to prison at twenty. In prison he joined the Nation of Islam. When he got out in 1952, he took the name Malcolm X and became the group’s most powerful speaker.\n\nTHE MAN HE THOUGHT COULD NOT FAIL. The leader of the Nation was Elijah Muhammad. Malcolm believed this man could not make a mistake. Then in 1963 he learned that his leader had been sleeping with young women who worked for him, and had children with them. Malcolm talked to the women himself, and the leader admitted it. Malcolm wrote, "my faith had been shaken in a way that I can never fully describe" (The Autobiography of Malcolm X). In March 1964 he left the group.\n\nWHAT THE BIBLE SAYS ABOUT THAT. You can’t hide sin forever. "there is nothing covered, that shall not be revealed" (Luke 12:2) And no leader should get the trust that belongs to Yahweh alone. "Put not your trust in princes" (Psalms 146:3) When a man bowed down to the apostle Peter, Peter told him to get up. "Stand up; I myself also am a man." (Acts 10:26) Respect good leaders. But only Yahweh never fails.\n\nTHE TRIP THAT CHANGED HIM. Malcolm’s old group taught that white people were evil by birth. That was a lie. In April 1964 he went to Mecca, in Saudi Arabia, on a trip Muslims call the Hajj. He prayed and ate beside people with blue eyes and people with black skin, and he saw them treat each other like brothers. He came home and said he would never again condemn a whole race. The Bible said it long before. Yahweh "hath made of one blood all nations of men" (Acts 17:26) And Peter learned that "God is no respecter of persons" (Acts 10:34) Changing your mind when you find out you were wrong is a good thing. The Bible calls it turning around.\n\nTRUTH FROM ANYONE. Malcolm wrote to his friends, "I’m for truth, no matter who tells it. I’m for justice, no matter who it is for or against." (The Autobiography of Malcolm X) That is a good rule. Yahweh asks us "to do justly, and to love mercy" (Micah 6:8) But the Bible goes deeper. Truth is not only an idea. Truth is a Person. Jesus said, "I am the way, the truth, and the life" (John 14:6)\n\nCLOSE, BUT NOT IN. So did Malcolm become a Christian? No. After Mecca he was a Sunni Muslim, and he died a Muslim. He was shot and killed in New York in February 1965, at thirty-nine. He got close to some things the Bible teaches. Jesus once told a man who answered well, "Thou art not far from the kingdom of God" (Mark 12:34) Close is not inside. "Neither is there salvation in any other" (Acts 4:12) Being fair, being honest and loving all people are good, but none of them saves anyone. Only Jesus does, the Lamb of Yahweh. We do not judge Malcolm’s heart. We make sure of our own.\n\nTALK TOGETHER. Parents, ask your kids who they look up to most, and listen before you answer. Ask your mom, dad or grandparent about a leader who let them down, and what they learned. Tell a friend one thing Malcolm got right and one thing only Jesus can do, and pray for each other.\n\nTHIS WEEK. Learn Acts 17:26. Sit with someone at lunch who is not like you. Check one thing you heard against the Bible.',
    teen: 'MALCOLM X — NOT FAR FROM THE KINGDOM: A FALLEN LEADER, A CHANGED MIND, AND THE ONE NAME. Malcolm X is quoted on posters and T-shirts, but most people have never heard his story the way he told it. Here is a piece of it in his own words, weighed by the Word, because the question underneath is yours too: what do you do when the person you trusted most turns out to be a fraud?\n\nWHERE HE CAME FROM. Malcolm Little was born in Omaha in 1925. His father, a Baptist preacher, was hated for speaking up for Black people; Klan threats drove the family out, and in 1929 their house in Lansing, Michigan, burned. In 1931 his father was run over by a streetcar and died hours later. It was ruled an accident; his mother believed a white supremacist gang had killed him. The family fell apart. Malcolm became a hustler and a thief in Boston and Harlem and was locked up at twenty. In prison he joined the Nation of Islam, and when he walked out in 1952 he became its loudest voice.\n\nALL IN ON ONE MAN. He did not just follow Elijah Muhammad. He wrote, "I believed in him not only as a leader in the ordinary human sense, but also I believed in him as a divine leader." (The Autobiography of Malcolm X) He thought the man could not make a mistake. He also preached the Nation’s teaching that white people were a race of devils.\n\nTHE DAY IT BROKE. In 1963 Malcolm learned that Muhammad had been having affairs with young secretaries in the movement and had fathered children with them. He checked it with the women and with Muhammad’s own son, and Muhammad admitted it. "my faith had been shaken in a way that I can never fully describe" (The Autobiography of Malcolm X). That December, after a remark about the murder of President Kennedy, Muhammad silenced him for ninety days. Malcolm obeyed, but the movement was already closing its doors to him, and in March 1964 he walked out of the only spiritual home he had known as a man. Picture that: everything you built your life on, gone in a season.\n\nWHAT THE WORD SAYS. None of this surprised Yahweh. "there is nothing covered, that shall not be revealed" (Luke 12:2) The Word never let anyone put that much weight on a human being. "Put not your trust in princes" (Psalms 146:3) Paul and Barnabas, when people tried to worship them, shouted "We also are men of like passions with you" (Acts 14:15). Jesus put it plainly: "one is your Master, even Christ; and all ye are brethren" (Matthew 23:8) If your faith is built on a pastor, a coach or an influencer, it will shake when they do. Build it on the One who cannot fall. The Word calls what He gives "a kingdom which cannot be moved" (Hebrews 12:28), and that is the only kind of ground that holds when a hero falls.\n\nMECCA. In April 1964 he made the pilgrimage to Mecca as a Sunni Muslim. He ate, slept and prayed beside pilgrims of every color and came home saying, "In the past, yes, I have made sweeping indictments of all white people. I never will be guilty of that again" (The Autobiography of Malcolm X). That is a big thing to admit in public, in front of the people who had cheered the old message. The Word has a name for owning your error and dropping it: "whoso confesseth and forsaketh them shall have mercy" (Proverbs 28:13). Peter had to do the same thing; he was raised to keep away from other nations until Yahweh showed him "that I should not call any man common or unclean" (Acts 10:28). The Word had said it all along: Yahweh "hath made of one blood all nations of men" (Acts 17:26) and "God is no respecter of persons" (Acts 10:34) He still named the racism he saw at home, and he was right to; the Word does not ask anyone to call wrong right.\n\nTRUTH FROM ANYONE. He wrote, "I’m for truth, no matter who tells it." (The Autobiography of Malcolm X) Good. The Word says test everything and keep what is good, and it asks us "to do justly, and to love mercy" (Micah 6:8) But truth is not only a rule. Jesus said He is the truth (John 14:6). So the best version of Malcolm’s rule is to follow the truth all the way to the Person it leads to, even when He asks you to leave something you love.\n\nNEAR IS NOT IN. Did he become a Christian? No. He died a Muslim; he was assassinated in New York on February 21, 1965. He came close to truths the Word teaches, like the scribe Jesus told, "Thou art not far from the kingdom of God" (Mark 12:34) Close is not in. "Neither is there salvation in any other" (Acts 4:12) Only Jesus, the Lamb of Yahweh, saves. We leave his heart to Yahweh and make sure of our own.\n\nTALK TOGETHER. Parents, ask your son or daughter who they trust most, and listen before you answer. Ask your mom, dad or a grandparent about a time someone they trusted fell, and how their faith held. Talk with a friend about the difference between near and in, and pray for each other.\n\nTHIS WEEK. Learn Acts 4:12. Name the person you trust most and ask whether your faith rests on them or on Jesus. Pray for one friend who is close but not in.',
    senior:
      'MALCOLM X — NOT FAR FROM THE KINGDOM: A FALLEN LEADER, A CHANGED MIND, AND THE ONE NAME. Many of you remember Malcolm X as a voice on the evening news, sharp and unafraid, and you may remember how the country argued about him. This lesson lets him speak in his own published words, and then sets those words beside the Word, so that we can honor what was true in him and still answer plainly the question people still ask: did he move closer to being a Christian?\n\nTHE ROAD HE WALKED. He was born Malcolm Little in Omaha, Nebraska, on May 19, 1925, the son of Earl Little, a Baptist preacher and a follower of Marcus Garvey. The Klan drove the family from Omaha; their home in Lansing, Michigan, burned in 1929; and in 1931 his father died in what was ruled a streetcar accident, though his mother believed a white supremacist gang called the Black Legion had murdered him. In 1938 his mother was committed to a state hospital and the children were placed with other families. He drifted into crime, was imprisoned for burglary at twenty, and in prison embraced the Nation of Islam under Elijah Muhammad. Released in 1952, he became the movement’s most famous minister.\n\nA TRUST THAT BROKE. He gave Elijah Muhammad a devotion no man should receive. Then, in 1963, he learned that Muhammad had fathered children with young secretaries of the Nation; he spoke with the women and with Muhammad’s son Wallace, and Muhammad confirmed it. He wrote that "I had discovered Muslims had been betrayed by Elijah Muhammad himself." (The Autobiography of Malcolm X) After he was silenced for ninety days and the break came, he wrote, "I felt as though something in nature had failed, like the sun, or the stars." (The Autobiography of Malcolm X) On March 8, 1964, he left.\n\nTHE WORD ON A FALLEN LEADER. Scripture is not naive about leaders, and it is not cynical either. It promises that concealed sin is brought into the light: "there is nothing covered, that shall not be revealed" (Luke 12:2) It commands that a leader’s sin be named rather than hushed: "Them that sin rebuke before all, that others also may fear." (1 Timothy 5:20) And it forbids the kind of trust Malcolm had given: "Put not your trust in princes" (Psalms 146:3) Those of us who have watched a respected pastor or a trusted public man fall know the shaking he described. The Word’s comfort is that the kingdom we receive "cannot be moved" (Hebrews 12:28), and "Blessed is the man that trusteth in the LORD, and whose hope the LORD is." (Jeremiah 17:7)\n\nTHE CHANGE AT MECCA. He became a Sunni Muslim and in April 1964 made the pilgrimage to Mecca. On Mount Arafat, asked what had moved him most, he answered, "The brotherhood! The people of all races, colors, from all over the world coming together as one!" (The Autobiography of Malcolm X) He returned and publicly renounced the sweeping condemnation of white people he had preached for a dozen years, while still naming without apology the racism his people endured. That was repentance from a real error, and it deserves to be honored. It is also what the Word had always taught: Yahweh "hath made of one blood all nations of men" (Acts 17:26), and with Peter we say that "God is no respecter of persons" (Acts 10:34) He wrote, too, that he was for truth and for justice no matter whom it favored, which is the Word’s own demand, laid down long before any of us were born, "to do justly, and to love mercy" (Micah 6:8)\n\nTRUTH AND THE ONE WHO IS TRUTH. His rule of taking truth from any mouth is sound as far as it goes; the Word says "Prove all things; hold fast that which is good" (1 Thessalonians 5:21). Yet Scripture does not leave truth an abstraction. Jesus said, "I am the way, the truth, and the life" (John 14:6). A man may follow the truth a long way, through prison, through betrayal, across the world, and still stop short of the One to whom it was leading.\n\nNOT FAR, AND NOT IN. Yet he did not come to Christ. He remained a Muslim, and he was shot and killed at the Audubon Ballroom in New York on February 21, 1965, at thirty-nine; in 2021 two of the three men convicted of his murder were cleared, after a review found that the FBI and the New York police had withheld evidence. Jesus once said to a scribe who answered wisely, "Thou art not far from the kingdom of God" (Mark 12:34) Nearness to the truth about people is not the same as receiving the Truth Himself. "Neither is there salvation in any other" (Acts 4:12) Jesus, the Lamb of Yahweh and His Eternal Son, is that one Name. We do not pronounce on Malcolm X’s soul, for the Word does not tell us what passed in his heart; we take the warning, and we pray for those we love who stand near the door.\n\nTALK TOGETHER. Grandparents, ask your grandchildren whom they admire most, and listen before you share what you have seen of leaders who fell. Tell your family the story of a time your own mind was changed by the truth. Sit with a friend from church, talk over the difference between near and in, and pray for each other by name.\n\nTHIS WEEK. Learn Acts 4:12 again, slowly. Write down the name of one person you love who is near the kingdom and pray for them each morning.',
  },
  quiz: {
    questions: [
      {
        q: 'How did Malcolm X say he had believed in Elijah Muhammad?',
        options: ['As an ordinary leader only', 'As a divine leader, not only a human one', 'As a stranger he never trusted'],
        answer: 1,
        explain:
          'He wrote that he believed in him "as a divine leader" (The Autobiography of Malcolm X). The Word forbids that weight on any man: "Put not your trust in princes" (Psalms 146:3)',
      },
      {
        q: 'What does Luke 12:2 say about what is covered?',
        options: ['It stays hidden', 'It shall be revealed', 'It does not matter'],
        answer: 1,
        explain:
          '"For there is nothing covered, that shall not be revealed; neither hid, that shall not be known." (Luke 12:2) What Elijah Muhammad hid from his followers came out, as the Word says hidden things do.',
      },
      {
        q: 'What did Peter say when Cornelius fell at his feet?',
        options: ['That he deserved honor', 'Stand up, I myself also am a man', 'That only priests may bow'],
        answer: 1,
        explain: '"But Peter took him up, saying, Stand up; I myself also am a man." (Acts 10:26) No human leader is to be held as one who cannot fail.',
      },
      {
        q: 'What did Malcolm X say impressed him most on the Hajj?',
        options: ['The buildings', 'The brotherhood of all races and colors', 'The long journey'],
        answer: 1,
        explain:
          'He answered, "The brotherhood! The people of all races, colors, from all over the world coming together as one!" (The Autobiography of Malcolm X) The Word said it first: "hath made of one blood all nations of men" (Acts 17:26)',
      },
      {
        q: 'Of what did Yahweh make all nations of men?',
        options: ['One blood', 'Many bloods', 'Different dust'],
        answer: 0,
        explain:
          '"And hath made of one blood all nations of men for to dwell on all the face of the earth, and hath determined the times before appointed, and the bounds of their habitation;" (Acts 17:26) So no people is evil by birth, which is why the teaching of a race of devils was false.',
      },
      {
        q: 'What did Peter perceive in Acts 10:34?',
        options: ['That his own nation was best', 'That strangers are unclean', 'That Yahweh shows no favor by nation'],
        answer: 2,
        explain:
          '"Then Peter opened his mouth, and said, Of a truth I perceive that God is no respecter of persons:" (Acts 10:34) "But in every nation he that feareth him, and worketh righteousness, is accepted with him." (Acts 10:35)',
      },
      {
        q: 'What does Micah 6:8 say Yahweh requires?',
        options: ['To do justly, love mercy and walk humbly', 'To win every argument', 'To trust a strong leader'],
        answer: 0,
        explain:
          '"He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?" (Micah 6:8) Malcolm X said he was for justice no matter who it was for or against; the Word asks for justice with mercy and humility.',
      },
      {
        q: 'Malcolm X said he was for truth no matter who tells it. Who does the Word say the truth is?',
        options: ['Whatever most people agree on', 'Jesus, who is the way, the truth and the life', 'Whatever each person feels'],
        answer: 1,
        explain:
          '"Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me." (John 14:6) Truth is a Person, and He tells it about Himself.',
      },
      {
        q: 'What did Jesus tell the scribe who answered well?',
        options: ['Thou art in the kingdom', 'Thou art lost', 'Thou art not far from the kingdom'],
        answer: 2,
        explain:
          '"And when Jesus saw that he answered discreetly, he said unto him, Thou art not far from the kingdom of God. And no man after that durst ask him any question." (Mark 12:34) Near is not in. Seeing true things about people is good, and it is not salvation.',
      },
      {
        q: 'In how many other names is there salvation?',
        options: ['Many', 'None', 'A few'],
        answer: 1,
        explain:
          '"Neither is there salvation in any other: for there is none other name under heaven given among men, whereby we must be saved." (Acts 4:12) Jesus is the Lamb of Yahweh: "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29)',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'Answer the question plainly and without scorn. He came near to things the Word teaches (Acts 17:26; Acts 10:34-35; Micah 6:8) and did not come to Christ; he lived and died a Muslim. Near is not in (Mark 12:34; Acts 4:12). Do not pronounce on his soul; the Word does not tell us.',
      'Let him speak. Read his lines aloud as written: the divine leader, the shaken faith, the brotherhood at Arafat, the end of sweeping indictments, truth no matter who tells it. Then let the Word answer each one (Psalms 146:3; Luke 12:2; Acts 10:26; Acts 17:26; John 14:6).',
      'Someone in the room has been hurt by a leader. Read Psalms 146:3, Hebrews 12:28 and Jeremiah 17:7 slowly. A leader’s sin is named and not hushed (1 Timothy 5:20). Do not ask anyone to tell their story aloud.',
      'Honor his turning from a teaching of hate as real repentance (Proverbs 28:13; Acts 10:28), and state the harm done to his family plainly: the burned house, his father’s death, his own assassination, and the two men cleared in 2021.',
    ],
    howToRun:
      'Fifty minutes. 5 min: read Mark 12:34 and state the plain answer. 8 min: who he was. 10 min: the man he trusted and the fall, reading his words, then Psalms 146:3, Luke 12:2 and Acts 10:26. 10 min: Mecca and one blood, reading his words, then Acts 17:26 and Acts 10:28-35. 5 min: truth no matter who tells it, and John 14:6. 10 min: not far is not in, Acts 4:12 and John 1:29. 2 min: pray silently, by name, for one person who is near.',
    discussionPrompts: [
      'When someone you trusted failed, what did it do to your faith, and what does Psalms 146:3 say about where that faith was resting?',
      'Peter was raised to keep away from other nations and Yahweh corrected him (Acts 10:28). Is there a people you were raised to think less of?',
      'What is the difference between being right about many things and being in the kingdom (Mark 12:34; Acts 4:12)?',
    ],
  },
};
