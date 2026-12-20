// L510 — Before Abraham Was, I Am: What Jesus Said of Himself, the Worship He Received, and the Women Who Saw Him First (DR-2079).
// From an app lesson row (809ae7b5-a7e7-4b47-9c14-edddd1a77964): machine captions of a Christian commentator's reaction
// video to a recorded conversation between an apologist and a woman who calls herself a non-believer, on whether Jesus
// is God. The lesson does not stage the exchange as a contest (DR-0098); it teaches what the Word shows Jesus said of
// Himself. The commentator's passing caricature of another faith is not relayed, nor the barbs traded on either side.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on the material before any verse was chosen; of its
// 24 candidates the lesson teaches Mark 14:62, Matthew 26:63, Matthew 26:65, 2 Peter 1:21, 1 John 5:20 and Exodus 3:15.
// The rest come from the Word's own usage: the I AM (Exodus 3:14; John 8:24, 8:58-59), the Son of man (Daniel 7:13-14;
// Mark 14:61, 14:63-64), the sea (Job 9:8; Matthew 14:25, 14:27, 14:33), the first and the last (Isaiah 44:6; Revelation
// 1:17-18, 22:13), worship refused by others (Acts 10:25-26; Revelation 22:8-9), one with the Father (John 10:30, 10:33;
// John 5:18), Thomas (John 20:28-29, 20:31), the women (Luke 24:10-11; Mark 16:9; John 20:18), the risen Son (Romans 1:4;
// 1 Corinthians 15:14, 15:20), the Word inspired (2 Timothy 3:16; 2 Peter 1:16), and the seeker answered gently
// (Jeremiah 29:13; Mark 9:24; 1 Peter 3:15; 2 Timothy 2:24-25).
//
// ONE TEACHING, ONE LESSON (DR-0610): L335 (Not Done in a Corner) teaches the resurrection witnesses and the early
// creed, L349 (Let Him Say What He Says) lets the Son speak for Himself against other claims, and the Who He Is course
// walks the whole Word; all are named and none is re-taught. This lesson's own ground is the question the video asks:
// did Jesus Himself claim to be Yahweh, and what did those who heard Him understand?
// Scaffolded by scripts/new-lesson.mjs. Every quotation began as a kjv token that
// scripts/fill-verses.mjs filled from app/public/bible/kjv, and the catalog-wide
// verse gate (quoted-verse-is-the-verse.test.js) reads each one against its verse.
export const ORDER = 510;
export const ADDED = '2026-12-19';

// UNCHECKED: what was not read back from its source this session.
export const UNCHECKED =
  'Tiers. Reported, the apologist’s own citations, not read back here: the Josephus passages and the recent scholarship he names on them, and the criterion of embarrassment as he applies it. Documented: the Word’s texts quoted, each filled from the KJV. Not taught: the dispute over Mary’s age, on which the Word gives no age; the commentator’s caricature of another faith and the barbs on both sides; the closing appeal for support. re-review: 2027-03-19.';

export default {
  id: 'll510-before-abraham-was-i-am-what-jesus-said-of-himself-the',
  title: 'Before Abraham Was, I Am: What Jesus Said of Himself, the Worship He Received, and the Women Who Saw Him First',
  bigIdea: `BEFORE ABRAHAM WAS, I AM: WHAT JESUS SAID OF HIMSELF, THE WORSHIP HE RECEIVED, AND THE WOMEN WHO SAW HIM FIRST. In a recorded conversation, a woman who does not believe asked a fair question: did Jesus ever say He is divine? The Word answers in His own words, and in what His hearers did when they heard them: "Jesus said unto them, Verily, verily, I say unto you, Before Abraham was, I am." (John 8:58) "Then took they up stones to cast at him: but Jesus hid himself, and went out of the temple, going through the midst of them, and so passed by." (John 8:59) They understood Him to take the name Yahweh gave Moses at the bush. And when He was raised, a doubter bowed and said what we confess: "And Thomas answered and said unto him, My Lord and my God." (John 20:28)`,
  inApp: `This week, do four things. Read John 8:58 beside Exodus 3:14 ("And God said unto Moses, I AM THAT I AM: and he said, Thus shalt thou say unto the children of Israel, I AM hath sent me unto you." (Exodus 3:14)). Read Mark 14:62 beside Daniel 7:13 ("And Jesus said, I am: and ye shall see the Son of man sitting on the right hand of power, and coming in the clouds of heaven." (Mark 14:62)). Notice who accepted worship and who refused it ("Then they that were in the ship came and worshipped him, saying, Of a truth thou art the Son of God." (Matthew 14:33)). And if someone asks you why you believe, answer the way the Word says ("But sanctify the Lord God in your hearts: and be ready always to give an answer to every man that asketh you a reason of the hope that is in you with meekness and fear:" (1 Peter 3:15)). Provenance, stated plainly: the row holds machine captions of a public reaction video; the historians and scholars the apologist cites are his own citations, and the Word is quoted from the KJV.`,
  anchor: {
    ref: 'John 8:58; John 8:59; Exodus 3:14; Exodus 3:15; John 8:24; Mark 14:61; Mark 14:62; Mark 14:63; Mark 14:64; Daniel 7:13; Daniel 7:14; Matthew 26:63; Matthew 26:65; Job 9:8; Matthew 14:25; Matthew 14:27; Matthew 14:33; Isaiah 44:6; Revelation 1:17; Revelation 1:18; Revelation 22:13; Acts 10:25; Acts 10:26; Revelation 22:8; Revelation 22:9; John 10:30; John 10:33; John 5:18; John 20:28; John 20:29; John 20:31; Luke 24:10; Luke 24:11; Mark 16:9; John 20:18; Romans 1:4; 1 Corinthians 15:14; 1 Corinthians 15:20; 2 Timothy 3:16; 2 Peter 1:16; 2 Peter 1:21; 1 John 5:20; Jeremiah 29:13; Mark 9:24; 1 Peter 3:15; 2 Timothy 2:24; 2 Timothy 2:25; John 1:29; Deuteronomy 6:7',
    theme:
      'The lesson opens on the I AM and Thomas’s confession (John 8:58, 8:59; John 20:28). It reads the name at the bush (Exodus 3:14, 3:15; John 8:24), the trial before the high priest (Mark 14:61, 14:62, 14:63, 14:64; Daniel 7:13, 7:14; Matthew 26:63, 26:65), the sea (Job 9:8; Matthew 14:25, 14:27, 14:33), the first and the last (Isaiah 44:6; Revelation 1:17, 1:18, 22:13), worship refused by others (Acts 10:25, 10:26; Revelation 22:8, 22:9), one with the Father (John 10:30, 10:33; 5:18), the risen Son (John 20:29, 20:31; Romans 1:4; 1 Corinthians 15:14, 15:20), the women first (Luke 24:10, 24:11; Mark 16:9; John 20:18), the Word given (2 Timothy 3:16; 2 Peter 1:16, 1:21; 1 John 5:20), and the seeker answered gently (Jeremiah 29:13; Mark 9:24; 1 Peter 3:15; 2 Timothy 2:24, 2:25; John 1:29), taught at home (Deuteronomy 6:7).',
  },
  benefits: [
    `You learn what Jesus said of Himself, in His own words: "Jesus said unto them, Verily, verily, I say unto you, Before Abraham was, I am." (John 8:58)`,
    `You learn why His hearers called it blasphemy: "The Jews answered him, saying, For a good work we stone thee not; but for blasphemy; and because that thou, being a man, makest thyself God." (John 10:33)`,
    `You learn whom the Word let be first to tell of the empty tomb: "It was Mary Magdalene, and Joanna, and Mary the mother of James, and other women that were with them, which told these things unto the apostles." (Luke 24:10)`,
    `You learn to answer an honest question with gentleness: "But sanctify the Lord God in your hearts: and be ready always to give an answer to every man that asketh you a reason of the hope that is in you with meekness and fear:" (1 Peter 3:15)`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The Name on the Mailbox',
      body: `This is an openly made-up story. When the Okafor family moved to a new street in Ohio, eight-year-old Grace noticed that every mailbox had a name on it. One evening her father asked her a riddle: if a man walked up to their mailbox, opened it, and said the house was his, what would the neighbors think? Grace said they would think he was either the owner or in trouble. Her father opened his Bible to the story of Moses at the burning bush, where Yahweh said His name was I AM. Then he turned to John 8, where Jesus said before Abraham was, I am. He asked her what the crowd did. Grace read that they picked up stones. She thought for a while and said they understood exactly what He meant: He was saying the house was His. Her father smiled and read the verse again: "Jesus said unto them, Verily, verily, I say unto you, Before Abraham was, I am." (John 8:58)`,
      verse: 'John 8:58',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The Midwife of Kumasi',
      body: `This is an openly made-up story, told with respect for the market women of Ghana, whose word holds a town together. In one town a midwife named Abena had delivered half the children of her neighborhood, yet when she spoke at the family council, some of the men waved her words away. One Easter morning her pastor read the account of the women at the tomb, and how the apostles thought their report was idle tales. He stopped and said that Yahweh chose women to carry the first news of the risen Jesus, even knowing they would be doubted. Abena wept quietly in the back row. That afternoon a young father came to her house to ask her advice about his sick child, and she gave it, and the child recovered. She wrote the verse on the inside cover of her Bible: "It was Mary Magdalene, and Joanna, and Mary the mother of James, and other women that were with them, which told these things unto the apostles." (Luke 24:10)`,
      verse: 'Luke 24:10',
    },
  ],
  lesson: `BEFORE ABRAHAM WAS, I AM: WHAT JESUS SAID OF HIMSELF, THE WORSHIP HE RECEIVED, AND THE WOMEN WHO SAW HIM FIRST.

WHAT THE WORD SAYS FIRST. Jesus answered the question Himself, and His hearers understood Him: "Jesus said unto them, Verily, verily, I say unto you, Before Abraham was, I am." (John 8:58) "Then took they up stones to cast at him: but Jesus hid himself, and went out of the temple, going through the midst of them, and so passed by." (John 8:59) And after He rose, the disciple who had doubted the most said it plainly: "And Thomas answered and said unto him, My Lord and my God." (John 20:28) This lesson stands on those two moments.

WHAT WAS SENT. A Christian commentator reacts to a recorded conversation between an apologist and a woman who says she believes nothing in particular. She asks on whose authority Jesus is called divine, and whether He ever said it of Himself. The apologist answers from the resurrection: if Jesus rose, what He said of Himself is true. He cites the Jewish historian Josephus and recent scholarship; those are his own citations, not read back here. Then he walks through texts, and she answers that they are open to interpretation. The commentator adds his own remarks throughout. We do not score the exchange; L335 has already taught the resurrection witnesses, and the Who He Is course walks the whole Word. Here we read the very texts the apologist named, in their places, and let them say what they say.

THE NAME AT THE BUSH. When Moses asked Yahweh His name, He answered: "And God said unto Moses, I AM THAT I AM: and he said, Thus shalt thou say unto the children of Israel, I AM hath sent me unto you." (Exodus 3:14) "And God said moreover unto Moses, Thus shalt thou say unto the children of Israel, The LORD God of your fathers, the God of Abraham, the God of Isaac, and the God of Jacob, hath sent me unto you: this is my name for ever, and this is my memorial unto all generations." (Exodus 3:15) So when Jesus said before Abraham was, I am, His hearers did not hear a riddle. They heard the name, and they reached for stones. Earlier in the same chapter He had said: "I said therefore unto you, that ye shall die in your sins: for if ye believe not that I am he, ye shall die in your sins." (John 8:24)

BEFORE THE HIGH PRIEST. At His trial the question was put to Him directly: "But he held his peace, and answered nothing. Again the high priest asked him, and said unto him, Art thou the Christ, the Son of the Blessed?" (Mark 14:61) "And Jesus said, I am: and ye shall see the Son of man sitting on the right hand of power, and coming in the clouds of heaven." (Mark 14:62) He joined the I AM to Daniel's vision: "I saw in the night visions, and, behold, one like the Son of man came with the clouds of heaven, and came to the Ancient of days, and they brought him near before him." (Daniel 7:13) "And there was given him dominion, and glory, and a kingdom, that all people, nations, and languages, should serve him: his dominion is an everlasting dominion, which shall not pass away, and his kingdom that which shall not be destroyed." (Daniel 7:14) The one who comes with the clouds receives a dominion that never ends and the service of every nation. The high priest understood: "Then the high priest rent his clothes, and saith, What need we any further witnesses?" (Mark 14:63) "Ye have heard the blasphemy: what think ye? And they all condemned him to be guilty of death." (Mark 14:64) Matthew records the same oath and the same verdict: "But Jesus held his peace. And the high priest answered and said unto him, I adjure thee by the living God, that thou tell us whether thou be the Christ, the Son of God." (Matthew 26:63) "Then the high priest rent his clothes, saying, He hath spoken blasphemy; what further need have we of witnesses? behold, now ye have heard his blasphemy." (Matthew 26:65) He was condemned for what He claimed to be.

THE ONE WHO WALKS ON THE SEA. Job described Yahweh this way: "Which alone spreadeth out the heavens, and treadeth upon the waves of the sea." (Job 9:8) Then, on a stormy night: "And in the fourth watch of the night Jesus went unto them, walking on the sea." (Matthew 14:25) "But straightway Jesus spake unto them, saying, Be of good cheer; it is I; be not afraid." (Matthew 14:27) His words, it is I, carry the same I am. And the men in the boat responded: "Then they that were in the ship came and worshipped him, saying, Of a truth thou art the Son of God." (Matthew 14:33)

THE FIRST AND THE LAST. Isaiah heard Yahweh say: "Thus saith the LORD the King of Israel, and his redeemer the LORD of hosts; I am the first, and I am the last; and beside me there is no God." (Isaiah 44:6) John, on Patmos, heard the risen Jesus say: "And when I saw him, I fell at his feet as dead. And he laid his right hand upon me, saying unto me, Fear not; I am the first and the last:" (Revelation 1:17) "I am he that liveth, and was dead; and, behold, I am alive for evermore, Amen; and have the keys of hell and of death." (Revelation 1:18) And at the close of the book: "I am Alpha and Omega, the beginning and the end, the first and the last." (Revelation 22:13) There is one First and one Last, and He spoke both times.

WORSHIP REFUSED, WORSHIP RECEIVED. When Cornelius bowed to Peter: "And as Peter was coming in, Cornelius met him, and fell down at his feet, and worshipped him." (Acts 10:25) "But Peter took him up, saying, Stand up; I myself also am a man." (Acts 10:26) When John bowed to an angel: "And I John saw these things, and heard them. And when I had heard and seen, I fell down to worship before the feet of the angel which shewed me these things." (Revelation 22:8) "Then saith he unto me, See thou do it not: for I am thy fellowservant, and of thy brethren the prophets, and of them which keep the sayings of this book: worship God." (Revelation 22:9) L493 has taught that refusal. Yet Jesus received worship in the boat and from Thomas, and He did not correct them. A good man or a holy angel refuses worship; He received it.

ONE WITH THE FATHER. "I and my Father are one." (John 10:30) "The Jews answered him, saying, For a good work we stone thee not; but for blasphemy; and because that thou, being a man, makest thyself God." (John 10:33) John explained why His enemies sought His life: "Therefore the Jews sought the more to kill him, because he not only had broken the sabbath, but said also that God was his Father, making himself equal with God." (John 5:18) The question of whether Jesus claimed to be equal with the Father was settled by the very people who opposed Him.

THE WOMEN WHO SAW HIM FIRST. The woman in the video said the Bible was written by men for men. The Word's own account answers her gently. "Now when Jesus was risen early the first day of the week, he appeared first to Mary Magdalene, out of whom he had cast seven devils." (Mark 16:9) "Mary Magdalene came and told the disciples that she had seen the Lord, and that he had spoken these things unto her." (John 20:18) "It was Mary Magdalene, and Joanna, and Mary the mother of James, and other women that were with them, which told these things unto the apostles." (Luke 24:10) "And their words seemed to them as idle tales, and they believed them not." (Luke 24:11) The apologist calls this a detail no one inventing a story would choose; that is his argument. What the Word records is plain: Yahweh chose women to carry the first news of the risen Son, and the men did not believe them at first.

THE RISEN SON. Everything rests on the resurrection: "And if Christ be not risen, then is our preaching vain, and your faith is also vain." (1 Corinthians 15:14) "But now is Christ risen from the dead, and become the firstfruits of them that slept." (1 Corinthians 15:20) Paul says He was "declared to be the Son of God with power, according to the spirit of holiness, by the resurrection from the dead" (Romans 1:4) (Romans 1:4) And John wrote with a purpose: "But these are written, that ye might believe that Jesus is the Christ, the Son of God; and that believing ye might have life through his name." (John 20:31) Jesus blessed the ones who would come later: "Jesus saith unto him, Thomas, because thou hast seen me, thou hast believed: blessed are they that have not seen, and yet have believed." (John 20:29)

THE WORD GIVEN THROUGH MEN. She asked how a book written by people could be trusted. The Word speaks of its own making: "All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness:" (2 Timothy 3:16) "For the prophecy came not in old time by the will of man: but holy men of God spake as they were moved by the Holy Ghost." (2 Peter 1:21) And its writers say they were eyewitnesses: "For we have not followed cunningly devised fables, when we made known unto you the power and coming of our Lord Jesus Christ, but were eyewitnesses of his majesty." (2 Peter 1:16) John's letter closes the matter: "And we know that the Son of God is come, and hath given us an understanding, that we may know him that is true, and we are in him that is true, even in his Son Jesus Christ. This is the true God, and eternal life." (1 John 5:20)

ANSWERING THE SEEKER. She ended by saying the only thing she knows for sure is that she knows nothing for sure. That is a hard and honest place. The Word holds out a promise: "And ye shall seek me, and find me, when ye shall search for me with all your heart." (Jeremiah 29:13) And it shows the prayer of a man between faith and doubt: "And straightway the father of the child cried out, and said with tears, Lord, I believe; help thou mine unbelief." (Mark 9:24) For believers, the Word sets the manner of the answer: "But sanctify the Lord God in your hearts: and be ready always to give an answer to every man that asketh you a reason of the hope that is in you with meekness and fear:" (1 Peter 3:15) "And the servant of the Lord must not strive; but be gentle unto all men, apt to teach, patient," (2 Timothy 2:24) "In meekness instructing those that oppose themselves; if God peradventure will give them repentance to the acknowledging of the truth;" (2 Timothy 2:25) Neither winning nor mocking is the goal; the truth told with meekness is.

THE HEART OF YAHWEH. The I AM came near. Jesus is the Lamb of Yahweh and His Eternal Son: "The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world." (John 1:29) The One who said before Abraham was, I am, laid down His life and took it again, and He still receives the Thomas who comes to Him with doubts.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: who do you say Jesus is? Listen to the end before you teach, then teach one verse, John 8:58, once today, at the table, on the way, at bedtime or first thing in the morning: "talk of them when thou sittest in thine house, and when thou walkest by the way" (Deuteronomy 6:7) (Deuteronomy 6:7) Children, ask your mom, dad or grandparent when they first believed Jesus is who He says He is; listen all the way through, then retell it in your own words. Friends, ask a friend what question about Jesus they have never been able to settle, listen to the end, and pray for each other.`,
  levels: {
    child: `BEFORE ABRAHAM WAS, I AM: WHAT JESUS SAID OF HIMSELF, THE WORSHIP HE RECEIVED, AND THE WOMEN WHO SAW HIM FIRST. This lesson is about who Jesus said He is.

A GOOD QUESTION. In a video, a woman asked, did Jesus ever say He is Yahweh? That is a good question. We can look in the Bible and see what Jesus said.

YAHWEH'S NAME. Long ago, Yahweh spoke to Moses from a bush that was on fire but did not burn up. Moses asked His name. Yahweh said His name is I AM. That means He always was and always will be.

JESUS SAID IT TOO. Jesus said, "Before Abraham was, I am" (John 8:58) Abraham lived a very long time before Jesus was born in Bethlehem. Jesus was saying He was alive before that, because He is I AM. The people knew what He meant.

IN FRONT OF THE HIGH PRIEST. When Jesus was on trial, the high priest asked Him if He was Yahweh's Son. Jesus said, "I am: and ye shall see the Son of man" (Mark 14:62) coming in the clouds.

WALKING ON WATER. One night Jesus walked on top of the sea in a storm. Only Yahweh can do that. His friends in the boat "worshipped him" (Matthew 14:33)

ONLY YAHWEH GETS WORSHIP. When people tried to worship Peter, he said, stand up, I am just a man. When John tried to worship an angel, the angel said, don't do it. But when people worshipped Jesus, He let them, because He is Yahweh's Son.

FIRST AND LAST. Jesus said He is "the first and the last" (Revelation 22:13) Nobody came before Him, and nobody will come after.

THOMAS. Thomas did not believe Jesus was alive. Then he saw Him and said, "My Lord and my God" (John 20:28)

THE WOMEN. On Easter morning, women saw that Jesus was alive and ran to tell the men. But the men thought "their words seemed to them as idle tales" (Luke 24:11) The women were right! Jesus picked them to tell the good news first.

BE KIND. When someone asks about Jesus, we answer kindly. We don't make fun of anyone.

JESUS. Jesus is the Lamb of Yahweh. "Behold the Lamb of God" (John 1:29)

A PRAYER FOR TODAY. Jesus, You are I AM. Thank You for coming to save me. Help me tell others about You in a kind way. Amen.

ASK AND LOOK. When you have a question about Jesus, you can ask a grown-up and look in the Bible together. Yahweh is happy when we seek Him. He promises that when we look for Him with all our heart, we will find Him.

TALK ABOUT IT TOGETHER. Parents, read this with your children and ask them one question: who do you think Jesus is? Listen to the end, then teach one verse, John 8:58, at bedtime tonight. Kids, ask your mom, dad or grandma when they first believed in Jesus. Listen all the way to the end. Then tell it back in your own words. Tell a friend this week one thing Jesus said about Himself, and pray together.`,
    youth: `BEFORE ABRAHAM WAS, I AM: WHAT JESUS SAID OF HIMSELF, THE WORSHIP HE RECEIVED, AND THE WOMEN WHO SAW HIM FIRST. People sometimes say Jesus never claimed to be divine. Let's look at what He actually said.

THE VIDEO. A Christian commentator reacts to a talk between a Christian and a woman who doesn't believe. She asks if Jesus ever said He is divine. The Christian points to Bible verses, and she says they could mean different things. Instead of picking a winner, let's read those verses ourselves.

THE BURNING BUSH. When Moses asked Yahweh's name, He said I AM THAT I AM. That name means He has always existed.

BEFORE ABRAHAM. Jesus said "Before Abraham was, I am" (John 8:58) Abraham lived about two thousand years before Him. The crowd picked up stones because they knew He was using Yahweh's own name.

THE TRIAL. The high priest asked if He was the Christ, Yahweh's Son. Jesus answered "I am: and ye shall see the Son of man" (Mark 14:62) coming in the clouds, words from Daniel's vision of someone every nation serves. The high priest tore his clothes and called it blasphemy.

THE SEA. The book of Job says only Yahweh walks on the waves. Jesus walked on the sea, and the disciples "worshipped him" (Matthew 14:33)

WHO GETS WORSHIP. Peter refused worship. An angel refused worship. Jesus accepted it, from the disciples and from Thomas. That only makes sense if He is who He said.

FIRST AND LAST. Yahweh says in Isaiah that He is the first and the last. Jesus says in Revelation, "the first and the last" (Revelation 22:13) Same title.

THOMAS. Thomas doubted until he saw the risen Jesus. Then he said "My Lord and my God" (John 20:28) Jesus didn't correct him.

THE WOMEN. The woman in the video said the Bible was written for men. But the first people to tell the news that Jesus was alive were women, and the apostles thought "their words seemed to them as idle tales" (Luke 24:11) Yahweh chose them anyway.

ANSWERING WELL. The Bible says to be ready to give a reason for your hope, with meekness. That means no mocking and no trying to win. Just tell the truth kindly.

JESUS. Jesus is the Lamb of Yahweh: "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29)

ONE WITH THE FATHER. Jesus also said He and the Father are one. The people who heard Him said He was making Himself equal with Yahweh. Even His enemies understood what He was claiming. That's worth noticing: the people closest to the words heard the claim loud and clear.

THE RESURRECTION. Paul says if Jesus didn't rise, our faith is empty. But He did rise, and that's how Yahweh showed the world that Jesus is His Son. That's why the Christian in the video started with the resurrection.

WHEN YOU DOUBT. A dad in the Bible once said to Jesus, I believe; help my unbelief. Jesus didn't send him away. He healed his son. Doubts aren't the end of faith. Bring them to Jesus and keep reading.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: if a friend asked you whether Jesus ever said He is divine, what would you show them? Listen to the end before you answer, then teach one verse, John 8:58, at the table. Kids, ask your mom or dad what helped them believe; listen all the way through, then say it back in your own words. Friends, tell a friend one verse about who Jesus is, and pray for each other.`,
    teen: `BEFORE ABRAHAM WAS, I AM: WHAT JESUS SAID OF HIMSELF, THE WORSHIP HE RECEIVED, AND THE WOMEN WHO SAW HIM FIRST. You've probably heard someone say Jesus never claimed to be divine. It sounds confident. It doesn't survive reading the text.

THE VIDEO. A commentator reacts to a recorded talk between an apologist and a woman who calls herself a non-believer. She asks for a verbatim quote where Jesus says He is divine. The apologist lists verses; she calls them metaphorical. We're not going to score the debate. We're going to read the verses where they sit.

THE NAME. At the burning bush, Yahweh gave His name as I AM. Jesus said "Before Abraham was, I am" (John 8:58) Not I was, but I am: present tense, before Abraham. His audience grabbed stones. They weren't confused about the claim.

THE TRIAL. Asked under oath if He was the Son of the Blessed, Jesus said "I am: and ye shall see the Son of man" (Mark 14:62) That's Daniel 7, the figure who rides the clouds and receives everlasting dominion. The high priest tore his robe. That's the reaction to a claim, not a metaphor.

THE SEA. Job 9:8 says Yahweh alone treads on the waves. Jesus walks on the sea, says it is I, and the disciples "worshipped him" (Matthew 14:33)

THE WORSHIP TEST. In the Bible, apostles and angels shut worship down fast. Jesus received it, from the boat and from Thomas, who said "My Lord and my God" (John 20:28) If He weren't Yahweh's Son, that would be the worst thing He ever allowed.

THE TITLE. Isaiah: Yahweh is the first and the last. Revelation: Jesus is "the first and the last" (Revelation 22:13)

THE WOMEN. She said the Bible was by men, for men. Yet the Gospels record women as the first witnesses, and the apostles thought "their words seemed to them as idle tales" (Luke 24:11) The apologist argues nobody inventing a story would write it that way. The text itself just shows Yahweh choosing them first.

HUMAN WRITERS. The Bible says holy men spoke as the Holy Ghost moved them. Human hands, divine source.

HOW TO ANSWER. Peter says give a reason for your hope with meekness and fear. Winning the room isn't the point. Mocking anyone, any person or any faith, isn't either.

JESUS. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29)

ONE WITH THE FATHER. Jesus said He and the Father are one, and the crowd said He made Himself equal with Yahweh. John even explains that this is why they wanted Him dead. If His enemies understood the claim that clearly, the claim was clear.

THE RESURRECTION IS THE HINGE. Paul is blunt: if Christ is not raised, your faith is empty. The apologist starts there for a reason. If Jesus rose, His claims about Himself carry Yahweh's own signature.

DOUBT IS NOT THE ENEMY. Thomas doubted, and Jesus met him. A father once prayed, I believe; help my unbelief, and Jesus answered him. Honest questions brought to the text are a good thing. What hurts is refusing to read.

TALK ABOUT IT TOGETHER. Parents, ask your children one open question tonight: what would you say if someone told you Jesus never claimed to be divine? Listen to the end before you weigh in, then teach one verse, Mark 14:62. Teens, ask your mom or dad about a doubt they once had about Jesus and how it was answered; listen all the way through, then put it in your own words. Friends, tell a friend the verse that convinces you most, and pray for each other.`,
    senior: `BEFORE ABRAHAM WAS, I AM: WHAT JESUS SAID OF HIMSELF, THE WORSHIP HE RECEIVED, AND THE WOMEN WHO SAW HIM FIRST. Many of us have been asked by a grandchild or a neighbor whether Jesus ever claimed to be divine. A recent video takes up the question, and we answer it from the Word.

THE VIDEO. A Christian commentator reacts to a recorded conversation between an apologist and a woman who professes no belief. She asks where Jesus says He is divine. The apologist reasons from the resurrection and cites historians, which are his own citations, and then names the texts. We read those texts in their places and leave the scoring aside.

THE NAME AT THE BUSH. Yahweh told Moses His name: I AM THAT I AM. Our Savior said "Before Abraham was, I am" (John 8:58) and His hearers took up stones, knowing exactly what He claimed.

BEFORE CAIAPHAS. Asked if He was the Christ, the Son of the Blessed, He answered "I am: and ye shall see the Son of man" (Mark 14:62) sitting at the right hand of power, the very figure of Daniel's vision. The high priest rent his clothes and called it blasphemy.

UPON THE WAVES. Job spoke of the One who alone treads upon the waves of the sea. Jesus walked upon the sea, and the disciples "worshipped him" (Matthew 14:33)

WORSHIP RECEIVED. Peter lifted Cornelius to his feet, and the angel forbade John to bow. Yet Jesus received the worship of the disciples and of Thomas, who confessed "My Lord and my God" (John 20:28)

THE FIRST AND THE LAST. The title Yahweh claims in Isaiah, Jesus claims in Revelation: "the first and the last" (Revelation 22:13)

THE WOMEN AT THE TOMB. Mary Magdalene and the other women carried the first news, and to the apostles "their words seemed to them as idle tales" (Luke 24:11) Many of us have mothers and grandmothers whose faithful witness was doubted, then proven true.

THE WORD AND ITS WRITERS. Peter wrote that holy men spoke as they were moved by the Holy Ghost, and that they were eyewitnesses of His majesty, not followers of clever fables.

THE GENTLE ANSWER. Paul told Timothy that the servant of the Lord must not strive but be gentle, apt to teach and patient. Many seekers have come to faith through a patient friend rather than a clever argument.

THE LAMB. "Behold the Lamb of God, which taketh away the sin of the world" (John 1:29)

ONE WITH THE FATHER. Our Lord said that He and the Father are one, and His hearers said He made Himself equal with Yahweh. John explains that this is why they sought to kill Him. The claim was understood by those who heard it first.

THE HINGE OF THE RESURRECTION. Paul wrote that if Christ be not raised, our faith is vain; but now is Christ risen. He was declared to be the Son with power by the resurrection from the dead. Many of us have leaned on that in the hardest seasons of our lives.

THE SEEKER'S PRAYER. A father once cried to Jesus, I believe; help my unbelief, and was not turned away. Those of us who have walked long with our Savior know how often that prayer has been our own.

TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren one open question this week: who do you say Jesus is? Listen to the end before you share, then teach one verse, John 20:28. Children, ask your mom, dad or grandparent who first told them about Jesus; listen all the way through, then retell it in your own words. Friends, tell a friend how you came to believe, and pray for each other.`,
  },
  quiz: {
    questions: [
      {
        q: 'What did Jesus say in John 8:58?',
        options: ['Before Abraham was, I am', 'I am a teacher only', 'Abraham was before me'],
        answer: 0,
        explain: '"Jesus said unto them, Verily, verily, I say unto you, Before Abraham was, I am." (John 8:58) He took the name given at the bush.',
      },
      {
        q: 'What did the crowd do when they heard it, according to John 8:59?',
        options: ['They cheered', 'They took up stones', 'They went home'],
        answer: 1,
        explain:
          '"Then took they up stones to cast at him: but Jesus hid himself, and went out of the temple, going through the midst of them, and so passed by." (John 8:59) They understood the claim.',
      },
      {
        q: 'What name did Yahweh give Moses in Exodus 3:14?',
        options: ['I AM THAT I AM', 'The Ancient One', 'The Teacher'],
        answer: 0,
        explain:
          '"And God said unto Moses, I AM THAT I AM: and he said, Thus shalt thou say unto the children of Israel, I AM hath sent me unto you." (Exodus 3:14) The name Jesus spoke.',
      },
      {
        q: 'How did Jesus answer the high priest in Mark 14:62?',
        options: ['I am', 'I do not know', 'Ask the people'],
        answer: 0,
        explain:
          '"And Jesus said, I am: and ye shall see the Son of man sitting on the right hand of power, and coming in the clouds of heaven." (Mark 14:62) He joined the I AM to Daniel’s vision.',
      },
      {
        q: 'What did the high priest call His answer in Mark 14:64?',
        options: ['Wisdom', 'Blasphemy', 'A joke'],
        answer: 1,
        explain:
          '"Ye have heard the blasphemy: what think ye? And they all condemned him to be guilty of death." (Mark 14:64) He was condemned for what He claimed.',
      },
      {
        q: 'According to Job 9:8, who treads upon the waves of the sea?',
        options: ['Any strong man', 'He which alone spreadeth out the heavens', 'The angels'],
        answer: 1,
        explain: '"Which alone spreadeth out the heavens, and treadeth upon the waves of the sea." (Job 9:8) Then Jesus walked on the sea.',
      },
      {
        q: 'What did the disciples in the boat do in Matthew 14:33?',
        options: ['They worshipped him', 'They ran away', 'They slept'],
        answer: 0,
        explain:
          '"Then they that were in the ship came and worshipped him, saying, Of a truth thou art the Son of God." (Matthew 14:33) He received their worship.',
      },
      {
        q: 'What did Peter say when Cornelius bowed to him in Acts 10:26?',
        options: ['Stand up; I myself also am a man', 'You may worship me', 'Bow lower'],
        answer: 0,
        explain: '"But Peter took him up, saying, Stand up; I myself also am a man." (Acts 10:26) Men refuse worship; Jesus received it.',
      },
      {
        q: 'What did Thomas say in John 20:28?',
        options: ['He confessed Jesus as his Lord and called Him by the divine title', 'I still doubt', 'Good teacher'],
        answer: 0,
        explain: '"And Thomas answered and said unto him, My Lord and my God." (John 20:28) Jesus did not correct him.',
      },
      {
        q: 'How did the apostles first receive the women’s report in Luke 24:11?',
        options: ['As idle tales', 'With joy at once', 'With a feast'],
        answer: 0,
        explain: '"And their words seemed to them as idle tales, and they believed them not." (Luke 24:11) Yet Yahweh chose the women to tell it first.',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'His hearers understood the claim ("The Jews answered him, saying, For a good work we stone thee not; but for blasphemy; and because that thou, being a man, makest thyself God." (John 10:33)).',
      'The resurrection declares Him ("But now is Christ risen from the dead, and become the firstfruits of them that slept." (1 Corinthians 15:20)).',
      'Answer the seeker gently ("And the servant of the Lord must not strive; but be gentle unto all men, apt to teach, patient," (2 Timothy 2:24)).',
    ],
    howToRun:
      'Ten minutes on John 8:58-59 and John 20:28; ten on the video, the apologist’s citations named as his and no score kept; ten on the name and the trial (Exodus 3:14-15; John 8:24; Mark 14:61-64; Daniel 7:13-14; Matthew 26:63, 26:65); ten on the sea and the title (Job 9:8; Matthew 14:25, 14:27, 14:33; Isaiah 44:6; Revelation 1:17-18, 22:13); ten on worship refused and received (Acts 10:25-26; Revelation 22:8-9; John 10:30, 10:33; 5:18); ten on the women and the risen Son (Mark 16:9; John 20:18; Luke 24:10-11; 1 Corinthians 15:14, 15:20; Romans 1:4; John 20:29, 20:31); five on the Word given and the gentle answer (2 Timothy 3:16; 2 Peter 1:16, 1:21; 1 John 5:20; Jeremiah 29:13; Mark 9:24; 1 Peter 3:15; 2 Timothy 2:24-25) and prayer.',
    discussionPrompts: [
      'Which of these texts would you show a friend first, and why?',
      'Why does it matter who accepts worship and who refuses it?',
      'How can we answer a seeker without mocking or trying to win?',
    ],
  },
};
