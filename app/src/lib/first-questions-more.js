// More of what children ask Ari, each with the lesson that teaches it (DR-2561). Read before the first set (DR-2451).
//
// Darrell 2026-12-30, after Ari answered "What does Jesus look like?" with words about listening: "The Bible literally gives
// descriptions of what He looks like and who He is... so we can specifically say what He says and explain it in a way that
// makes sense to our children." And: "make sure our children can get answers directly from our lessons."
//
// [the ways it is asked, the answer, the lesson that teaches it]. Every quotation is the King James text, checked by the test.
const HE = '(yahweh|jesus|he)';
export const MORE_QUESTIONS = [
  [
    /^what (did|does|do) jesus (really )?look(ed)? like|^what (color|race|colour) (is|was) jesus|^(is|was) jesus (black|white|brown|jewish)|^what (kind of|color|colour) (hair|eyes|skin) (did|does|do) jesus/,
    `Jesus let John see Him in heaven, and John wrote it down. "His head and his hairs were white like wool, as white as snow; and his eyes were as a flame of fire" (Revelation 1:14) That means bright white hair, thick like the wool on a sheep, and eyes that shine like fire. His feet were "like unto fine brass, as if they burned in a furnace" (Revelation 1:15) Brass is a shiny brown and gold metal. And who He is matters most. He said, "I am meek and lowly in heart" (Matthew 11:29) That means strong and gentle.`,
    'll456-jesus-appearance-challenging-eurocentric-views',
  ],
  [
    /^what (did|does|do) (yahweh|he|the father) (really )?look(ed)? like|^can (we|you|i|anyone) see yahweh|^why cant (we|i) see (yahweh|him)/,
    `"No man hath seen God at any time" (John 1:18) The Father is a Spirit, so He does not have a body like ours. But He wanted us to know Him, so He sent His Son. Jesus said, "he that hath seen me hath seen the Father" (John 14:9) If you want to know what Yahweh is like, look at Jesus: how He loved, how He helped, and how He told the truth.`,
    'll194-i-am-who-he-said-he-was-every-hearer-all-of-them',
  ],
  [
    /^why (is|are|was|do|does|did) .*\b(pain|suffer|suffering|hurting)\b|^why does (it|life|my heart|everything) hurt|^why (do|does) (we|i|people|kids|children) (hurt|have to hurt|feel pain)|^what is pain( for)?$|^does (yahweh|he|jesus) (care|know) (when|if) (i|we) (hurt|am hurt|are hurt|am in pain)/,
    `When Yahweh made the world, "it was very good" (Genesis 1:31) Then sin came in, and pain came with it. Pain does not mean He stopped loving you. He stays close: "The LORD is nigh unto them that are of a broken heart" (Psalms 34:18) He can use even the hard things to help you grow, and to help you help somebody else. And one day He will end it all: "neither shall there be any more pain" (Revelation 21:4) If something hurts now, tell a grown-up you trust.`,
    'll374-look-to-the-king-in-pain',
  ],
  [
    /\b(lie|lies|lying|lied)\b.*\b(protect|help|save|keep|nice|good|ok|okay|safe)|\b(protect|help|save|good|ok|okay)\b.*\b(lie|lies|lying)\b|^why (do|should|must) (i|we|you) (have to |need to )?(tell the truth|be honest)|^what is (a )?(lie|truth|honesty)$|^are (there )?(little |white )*lies/,
    `You are right to think about that. A lie can look like it is helping, but it breaks trust, and trust is what keeps us safe. "speak every man truth with his neighbour" (Ephesians 4:25) You can always tell the truth kindly. And if you feel that you need a lie to be safe, that is a time to tell a grown-up you trust. Yahweh is on the side of the truth: "they that deal truly are his delight" (Proverbs 12:22)`,
    'll485-lie-not-one-to-another-credit-honest-disputes-and-counting',
  ],
  [
    /^why (am|do) i (feel )?(so )?(sad|crying|cry)|^why (do|does|did) (we|people|i|it) .*(sad|cry|miss)|^is it (ok|okay|bad|wrong) to (be sad|cry)|^did jesus (ever )?cry|^why does it hurt when (someone|somebody|people|a person|my) .*(die|dies|died)/,
    `It is all right to be sad. "Jesus wept." (John 11:35) His friend had died, and He cried with the family. We are sad because we love. Yahweh is not far from you when you cry: "The LORD is nigh unto them that are of a broken heart" (Psalms 34:18) Tell Him all about it. Then tell someone who loves you, and let them sit with you.`,
    'll27-the-god-who-documents-his-grief',
  ],
  [
    /^why (do|did) (we|people|everyone|everybody|i|they) (have to )?die$|^why (is there|did .* make) death/,
    `In the beginning nobody died. Then the first people disobeyed Yahweh: "by one man sin entered into the world, and death by sin" (Romans 5:12) That is why Jesus came. He died and rose again, so death does not get to keep us. "The last enemy that shall be destroyed is death." (1 Corinthians 15:26) If you trust Him, you will live with Him always.`,
    'll162-do-not-take-a-death-so-personal-that-you-undermine-your-way-home-let-him-be-him',
  ],
  [
    /^how (do|can|should) (i|we|you) (say|tell .*) (im |i am )?sorry|^what (is|does) (repent|repentance|an apology)( mean)?$|^how (do|can) i (make it right|apologize)/,
    `Say what you did, and do not blame anyone. Say, I was wrong, and I am sorry. Then fix what you can, and do not do it again. That last part is the real sorry. Tell Yahweh too: "If we confess our sins, he is faithful and just to forgive us our sins" (1 John 1:9) To confess means to tell Him the truth about it.`,
    'll291-fruits-meet-for-repentance',
  ],
  [
    /^why (do|did|does|is|would) .*\bsteal|^is (it )?(stealing|steal|ok to steal|bad to steal|wrong to steal)|^why is stealing/,
    `People steal when they want something more than they want to do right, and sometimes because they are in need. It is still wrong, because it takes what belongs to someone else. "Let him that stole steal no more: but rather let him labour" (Ephesians 4:28) To labour is to work. If you took something, give it back and say you are sorry. If you need something, ask.`,
    'll302-a-standard-for-every-age',
  ],
  [
    /^what (is|does) mercy( mean)?$|^what does it mean to (have|show) mercy/,
    `Mercy is being kind to someone when you could have punished them. Yahweh does that for us every day: "his compassions fail not" (Lamentations 3:22) That means His kindness does not run out. And He asks us to do the same: "Be ye therefore merciful, as your Father also is merciful." (Luke 6:36)`,
    'll398-mercy-rejoiceth-against-judgment-the-all-season-soldier',
  ],
  [
    /^what (is|does) hope( mean)?$|^what does it mean to (have )?hope/,
    `Hope is waiting for something good that you cannot see yet, because you trust the One who promised it. "But if we hope for that we see not, then do we with patience wait for it." (Romans 8:25) Our hope is not a wish. It is in Yahweh, and He keeps His Word.`,
    'll300-put-not-your-trust-in-princes',
  ],
  [
    /^what (is|does) (patience|being patient|longsuffering|patient)( mean)?$|^how (do|can) i be (more )?patient|^why (do|must|should) (i|we) (have to )?wait/,
    `Patience is waiting without getting mad or giving up. It grows a little every time you wait well. "But let patience have her perfect work" (James 1:4) That means, let the waiting do its job in you. Yahweh is patient with us, too.`,
    'll347-he-is-worth-the-rigor-growing-longsuffering-and-the-one',
  ],
  [
    /^what (is|does) (humility|humble|being humble|meek|meekness)( mean)?$|^what does it mean to be (humble|meek)|^how (do|can) i be humble/,
    `Being humble is knowing that you are not better than other people, and that everything good you have came from Yahweh. It is strong, and it is not weak. "God resisteth the proud, but giveth grace unto the humble." (James 4:6) A humble person can listen, can learn, and can say sorry.`,
    'll173-humility-is-the-strength-no-shame-and-feelings-that-arrive-late',
  ],
  [
    /^what (is|does) (jealous|jealousy|envy|being jealous)( mean)?$|^why (am|do) i (get |feel )?jealous|^is it (bad|wrong|a sin) to be jealous|^why is my (brother|sister|friend|cousin) (better|smarter|faster|prettier)|^how (do|can) i stop being jealous/,
    `Jealousy is being upset because someone has what you want. Everybody feels it. If you keep it, it hurts you from the inside: "envy the rottenness of the bones" (Proverbs 14:30) Here is what to do. Say something kind about them, and thank Yahweh for one thing He gave you. He made you on purpose, and He did not make a mistake.`,
    'll49-mastery-without-manipulation-lifes-task-envy-sober-mind',
  ],
  [
    /^how (do|can) (i|we|you) (be|become|get|stay) (more )?(wise|wisdom|smart)|^what (is|does) (wisdom|wise|being wise)( mean)?$/,
    `Wisdom is knowing what is right and doing it. You can ask for it! "If any of you lack wisdom, let him ask of God" (James 1:5) It starts with honoring Him: "The fear of the LORD is the beginning of wisdom" (Proverbs 9:10) So read His Word, listen to people who follow Him, and do the right thing that you already know.`,
    'll597-through-wisdom-is-an-house-builded-fifty-years-of-a-music',
  ],
  [
    /^how (do|can) (i|we|you) (be|get|become) (brave|bold|strong|not scared)|^what (is|does) (brave|bravery|courage|being brave)( mean)?$/,
    `Being brave is doing what is right even when you feel scared. You do not have to stop being scared first. Yahweh told Joshua, "Be strong and of a good courage; be not afraid" (Joshua 1:9) And He told him why: He was going with him. He goes with you, too. So pray, take one step, and ask someone to help.`,
    'll102-bold-as-a-lion-boldness-from-righteousness-not-bravado-no-fear',
  ],
  [
    new RegExp(
      `^how (do|can|will) (i|we|you) (hear|listen to|know what) ${HE}|^(does|can|will) ${HE} (talk|speak|talking) to (me|us|you|kids)|^how does ${HE} (talk|speak)`
    ),
    `The first way is His Word. When you read the Bible, Yahweh is talking. "Thy word is a lamp unto my feet" (Psalms 119:105) Jesus said, "My sheep hear my voice, and I know them, and they follow me" (John 10:27) So read a little, be quiet, and think about it. If a thought tells you to do wrong, it is not from Him, because He never goes against His Word. Ask a grown-up who loves Him, too.`,
    'll161-one-source-of-truth-his-voice-in-his-word-be-still-be-engrafted-build-each-other',
  ],
  [
    /^why (did|does|do|didnt|doesnt|wont|hasnt|isnt) .*(prayer|prayers|pray|yahweh|jesus|he) .*(answer|answered|say no|listen|hear me|work)|^why (didnt|doesnt|wont|hasnt) (yahweh|jesus|he) /,
    `He heard you. "if we ask any thing according to his will, he heareth us" (1 John 5:14) His will means what He knows is best. Sometimes the answer is yes, sometimes it is no, and sometimes it is wait. It is hard when we do not know why. You can tell Him that, too. Keep talking to Him, and ask someone to pray with you.`,
    '',
  ],
  [
    /^(can|will|does|did|would) (yahweh|jesus|he) (still )?(heal|fix|cure|help) /,
    `Yes, He can. "with God all things are possible." (Matthew 19:26) Jesus healed many sick people. Sometimes He heals right away, sometimes He uses doctors, and sometimes a person is made well when they are with Him, where nobody is ever sick. So pray for them, go and see them, and tell them that you love them.`,
    'll14-ten-healed-one-whole',
  ],
  [
    /^(are|is) (there )?(demons?|evil spirits?|devils) real|^what (is|are) (a )?(demons?|evil spirits?)|^are there (demons|evil spirits)/,
    `The Bible says that evil spirits are real, and that they have to obey Jesus: "with authority commandeth he even the unclean spirits, and they do obey him." (Mark 1:27) So you do not need to be afraid of them. If you belong to Him, "greater is he that is in you, than he that is in the world." (1 John 4:4) If you are scared, say the name of Jesus, and tell a grown-up.`,
    'll596-empty-swept-and-garnished-strongholds-a-moment-of',
  ],
  [
    /^(were|was|are|is) (there )?(any )?(black|african|brown) (people|person|men|women|man|woman)? ?in the bible|^who (was|were) black in the bible|^did black people .*bible/,
    `Yes! Moses "had married an Ethiopian woman" (Numbers 12:1) Ethiopia is in Africa. A leader from Ethiopia, "of great authority under Candace queen of the Ethiopians" (Acts 8:27) read the Word in his chariot, and he was baptized. Egypt is in Africa, too. And all of us are one family: He "made of one blood all nations of men" (Acts 17:26)`,
    'll660-because-of-the-ethiopian-woman-a-color-line-in-the-delta-the',
  ],
  [
    /^why (are|is|were|was|do|did) .*(racist|racism|hate (black|white|brown)|hate .*(skin|color))|^what is (racism|racist|a racist)|^why (do|are) people (have |have different |different )(skin|colors)|^why (am i|is my skin|are we) (black|brown|white|different)/,
    `Some people believe a lie, that one kind of people is better than another. Yahweh never said that. He "made of one blood all nations of men" (Acts 17:26) We are one family in many colors, and He made every color on purpose. He does not judge the way people do: "man looketh on the outward appearance, but the LORD looketh on the heart." (1 Samuel 16:7) If someone treats you badly because of your skin, tell a grown-up. You did nothing wrong.`,
    'll397-the-truth-shall-make-you-free-a-feed-of-race-claims-tested',
  ],
  [
    /^why did (yahweh|he) (send |make |do )?(the |a )?flood|^why did noah (build|make)|^what (was|is) the flood|^why was there a flood/,
    `People had become very cruel. Yahweh said, "the earth is filled with violence" (Genesis 6:13) Violence is hurting people. He was sad about it, and He was going to wash it away and start again. But Noah trusted Him, and he "prepared an ark to the saving of his house" (Hebrews 11:7) Noah built it because Yahweh told him to. Then He put a rainbow in the sky, and He promised never to do that again.`,
    'lil8-noah-grace-the-door-yahweh-shut-and-the-bow-in-the-cloud',
  ],
  [
    /^what (are|is) the (10|ten) commandments?|^how many commandments|^why (do we have|did .*(give|make)) .*(commandments|rules)/,
    `They are ten rules that Yahweh gave Moses on a mountain. The first is, "Thou shalt have no other gods before me." (Exodus 20:3) They also say to keep His name holy, to rest, to honor your father and mother, not to kill, to keep the promise of marriage, not to steal, not to lie about people, and not to want what is not yours. Jesus said that the greatest is to love Him "with all thy heart" (Matthew 22:37) and to love others.`,
    'll536-i-will-write-it-in-their-hearts-the-schoolmaster-unto-christ',
  ],
  [
    /^(what|why) (is|do we have|do we celebrate|do people celebrate) christmas/,
    `We remember that Jesus came to be with us as a baby. The angel said, "For unto you is born this day in the city of David a Saviour, which is Christ the Lord." (Luke 2:11) The Bible does not tell us the day He was born. The gifts and the tree came later. He is the gift.`,
    'll406-unto-us-a-son-is-given-xmas-the-tree-and-what-the-word-says',
  ],
  [
    /^(what|why) (is|do we have|do we celebrate|do people celebrate) (easter|resurrection)( sunday| day)?$|^how do we know jesus (rose|is alive|came back)/,
    `We remember that Jesus died for us and got up again on the third day. The angel at the tomb said, "He is not here: for he is risen, as he said." (Matthew 28:6) Many people saw Him alive, and He ate with His friends. The bunny and the eggs are not in the Bible. He is alive right now!`,
    'll335-not-done-in-a-corner',
  ],
  [
    /^what (is|does) (the )?rapture( mean)?$|^will i (get|be) left behind/,
    `That word is not in our Bible, but this promise is: people who trust Jesus will "be caught up together with them in the clouds, to meet the Lord in the air" (1 Thessalonians 4:17) Then it says, "and so shall we ever be with the Lord." (1 Thessalonians 4:17) That is good news, and it was written to comfort us. He does not forget His children.`,
    'll511-comfort-one-another-with-these-words-the-catching-up-read-as',
  ],
  [
    /^how (do|can) (i|we|you) (make|get|find|keep) (a |more |new |good )?friends?|^how (do|can) i be a good friend|^what (is|makes) a (good |real )?friend/,
    `Be a friend first. "A man that hath friends must shew himself friendly" (Proverbs 18:24) To shew is to show. Say hello, ask their name, share, and listen. Look for the person who is alone. Choose friends who help you do right. And you always have one Friend who stays closer than a brother. That is Jesus.`,
    'll595-iron-sharpeneth-iron-two-friends-from-one-prison-camp-a-boy',
  ],
  [
    /^(is it (ok|okay|bad|wrong|a sin) to|can i|should i|may i) (fight|hit|fight back|hit back|hit them back)|^why (cant|shouldnt) i (hit|fight)/,
    `Paying someone back is not ours to do. "If it be possible, as much as lieth in you, live peaceably with all men." (Romans 12:18) So stop, get away, and tell a grown-up right away. Getting away to be safe is not being weak, and telling is not tattling. If somebody is hurting you, keep telling until someone helps.`,
    'll360-theres-always-another-way',
  ],
  [
    /^does (yahweh|jesus|he) (ever )?(get )?(tired|sleep|sleepy|rest)/,
    `No, He never does. He "fainteth not, neither is weary" (Isaiah 40:28) That means He does not run out of strength. When He came here as a man, Jesus did get tired and sleep, because He really became one of us. So He knows how it feels, and He is always awake to hear you.`,
    'll151-the-tongue-death-and-life-in-a-little-member-and-the-knowledge-that-governs-it',
  ],
  [
    /^(is|are) (ai|a robot|robots|a computer|computers|chatbots?|siri|alexa) (alive|a person|real people|people|smart|yahweh)|^(does|do|can) (ai|robots?|computers?|a robot) (have|feel|think|love|pray|go to)|^are you (alive|a person|real|human|a robot)|^what is (ai|a robot|a chatbot)/,
    `No, a machine is not alive, and neither am I. People made me, to help you find what our lessons say. Only Yahweh gives life: He "breathed into his nostrils the breath of life; and man became a living soul" (Genesis 2:7) A machine cannot love you or pray for you. He can hear you, and your family can hug you.`,
    'll644-they-that-make-them-are-like-unto-them-the-old-idol-in-a-new',
  ],
  [
    /^why (should|do|must|does) (i|we|people) (have to )?(work|work hard|do chores|do homework|go to school|study)|^what (does|is) (diligent|diligence|being diligent)( mean)?$/,
    `Yahweh gave us work to do, and it is good for us. "And whatsoever ye do, do it heartily, as to the Lord, and not unto men" (Colossians 3:23) Heartily means with your whole heart. When you do your best, even at chores or homework, you are doing it for Him. You learn, you help your family, and you have something to share.`,
    'll254-laziness-is-a-character-matter-the-four-domains-and-the-five-marks-of-the-sluggard',
  ],
  [
    /^how (do|can|should) (i|we|you) (save|keep|make|spend) (my |some |more )?money|^why (should|do) (i|we) save|^what is a (budget|savings)/,
    `When you get money, do three things: give some, save some, and then spend some. A budget is just a plan for that. The Word says, "There is treasure to be desired and oil in the dwelling of the wise; but a foolish man spendeth it up." (Proverbs 21:20) So a wise person does not use up everything. Start small, and do it every time.`,
    'll490-treasure-in-the-dwelling-of-the-wise-the-five-thousand',
  ],
  [
    /^why (do|did|does|are|is) .*(jail|prison)$|^what is (jail|prison)$|^are people in (jail|prison) bad/,
    `Many people go because they broke a law or hurt someone. And some are there who did nothing wrong, like Joseph. "But the LORD was with Joseph" (Genesis 39:21) even in prison. Yahweh loves the people there, and He can change anyone. Jesus said that when we visit someone in prison, it is like visiting Him.`,
    'll595-iron-sharpeneth-iron-two-friends-from-one-prison-camp-a-boy',
  ],
  [
    /^(religious|religion)$|^what (is|does) (religious|religion|being religious)( mean)?$/,
    `Religion is how a person lives out what they believe about Yahweh. He tells us what the real kind looks like: "To visit the fatherless and widows in their affliction, and to keep himself unspotted from the world." (James 1:27) That means helping people who are hurting, and staying clean on the inside. It is knowing Him, and then doing what He says.`,
    'll79-justice-and-righteousness-travel-together',
  ],
  [
    /^(did|does) jesus have (an afro|long hair|curly hair|brown eyes|a beard|black hair|hair)|^(was|is) jesus.? hair/,
    `The Bible tells us one thing about His hair, from when John saw Him in heaven: "His head and his hairs were white like wool" (Revelation 1:14) Wool is thick and curly, like the coat of a lamb. It does not say how long it was. And it tells us much more about His heart: He is kind, He is strong, and He tells the truth.`,
    'll456-jesus-appearance-challenging-eurocentric-views',
  ],
  [
    /^who (is|was) samson$|^why was samson (so )?strong/,
    `Samson was a very strong man. His strength came from Yahweh. He made some bad choices and lost it, and he was very sorry. At the end he prayed, "remember me, I pray thee, and strengthen me" (Judges 16:28) and Yahweh heard him. Being strong on the outside is not enough. We need Him on the inside.`,
    '',
  ],
  [
    /^who (is|was) ruth$/,
    `Ruth was a young woman from another country. When her husband died, she did not leave his mother all alone. She said, "whither thou goest, I will go" (Ruth 1:16) Whither means where. She worked hard and trusted Yahweh, and He gave her a new family. King David was her great-grandson, and Jesus came from that family.`,
    '',
  ],
  [
    /^who (is|was) jonah$|^(why|how) (did|was) .*(whale|fish).*jonah|^why (did|was) jonah/,
    `Yahweh told Jonah to go and warn a city, and Jonah ran the other way. There was a storm, and then "the LORD had prepared a great fish to swallow up Jonah" (Jonah 1:17) He was inside it for three days, and he prayed. The fish put him back on land, and this time he went. The people were sorry, and Yahweh forgave them. The fish was not to hurt him. It saved him.`,
    'll534-should-not-i-spare-nineveh-the-sign-of-jonah-the-seed-that',
  ],
  [
    /^who (is|was) abraham$/,
    `Yahweh told Abraham to leave his home and go to a new land, and Abraham went, even though he did not know the way. He and Sarah were very old when Yahweh gave them a baby, Isaac, just as He promised. "Abraham believed God" (James 2:23) and he was called the friend of Yahweh. Jesus came from his family.`,
    'll488-children-of-the-promise-deuteronomy-28-the-gentile-witnesses',
  ],
  [
    /^who (is|was) (simon )?peter$/,
    `Peter was a fisherman who followed Jesus. Once "he walked on the water, to go to Jesus" (Matthew 14:29) until he got scared, and Jesus caught him. He was brave, and he made big mistakes. He even said that he did not know Jesus. Jesus forgave him, and Peter told thousands of people about Him.`,
    'll318-let-peter-answer-the-rock-the-keys-and-the-gates-that-cannot',
  ],
  [
    /^who (is|was) (the )?first king( of israel)?$|^who (is|was) (king )?saul( the king)?$/,
    `The first king of Israel was Saul. The people asked for a king, and Samuel told them, "See ye him whom the LORD hath chosen" (1 Samuel 10:24) Saul was tall and strong, but later he stopped obeying Yahweh. The next king was David. The best King is Jesus, and He is King for ever.`,
    '',
  ],
  [
    /^what (is|was) the ar(mor|mour) of (yahweh|the)|^what is spiritual armor/,
    `It is a word picture. A soldier wears armor to stay safe, and Yahweh gives us things that keep our hearts safe: the truth, doing right, peace, faith, knowing He saved us, and His Word. "Put on the whole armour of God, that ye may be able to stand" (Ephesians 6:11) You put it on by reading His Word and praying.`,
    'll125-rules-of-engagement-the-warfare-the-word-authorizes-the-open-doors-it-closes-and-where-it-stops',
  ],
  [
    /^(what is|why do (we|people)|do kids) (a )?fast(ing)?$/,
    `Fasting is going without something, most often food, for a little while, to spend that time with Yahweh. Jesus said to do it quietly and not to show off: "when thou fastest, anoint thine head, and wash thy face" (Matthew 6:17) Children should not stop eating. You can give up a game or a show for a day, and pray, if your family says yes.`,
    '',
  ],
  [
    /^(what|who) is (the )?(trinity|godhead)|^how (is|are|can) yahweh (be )?(three|3)/,
    `There is one Yahweh: the Father, the Son and the Holy Spirit. Jesus told us to baptize "in the name of the Father, and of the Son, and of the Holy Ghost" (Matthew 28:19) It says name, just one. They are not three gods. It is all right if that is hard to picture. He is greater than anything we can compare Him to.`,
    'll194-i-am-who-he-said-he-was-every-hearer-all-of-them',
  ],
  [
    /^(do|will|can) (little )?(babies|a baby|kids|children) go to heaven|^where do babies go/,
    `Jesus loves little ones. He said, "Suffer little children, and forbid them not, to come unto me: for of such is the kingdom of heaven." (Matthew 19:14) When King David's baby died, David said, "I shall go to him" (2 Samuel 12:23) So we can trust Yahweh with every little one. If you are missing someone, tell a grown-up, so that you do not carry it alone.`,
    'll594-weep-with-them-that-weep-which-deaths-a-country-mourns-the',
  ],
  [
    /^(is|are) (yahweh|he) a (boy|girl|man|woman)|^is (yahweh|he) (black|white)/,
    `Yahweh is not a boy or a girl. "God is a Spirit" (John 4:24) That means He does not have a body like ours. He tells us to call Him Father, because He takes care of us like the best father there could ever be. When the Son came to live with us, He came as a man: Jesus.`,
    'll194-i-am-who-he-said-he-was-every-hearer-all-of-them',
  ],
  [
    /^why did (adam and )?eve (and adam )?(eat|take)|^why did adam (eat|sin)|^what (fruit|did) .*(eve|adam) eat/,
    `Yahweh gave them every tree but one. The serpent told Eve a lie: "Ye shall not surely die" (Genesis 3:4) She looked at it and wanted it, and "she took of the fruit thereof, and did eat" (Genesis 3:6) Adam ate it too. They trusted a lie more than they trusted Him. The Bible does not say that it was an apple. Even then, Yahweh came looking for them.`,
    'll269-where-the-garden-was-and-the-gate-the-search-walks-past',
  ],
  [
    /^(who|why did yahweh|did yahweh|why did he) (made|make|create|created) (the )?(devil|satan|bad people|evil)|^where did (the devil|evil|satan) come from/,
    `Yahweh made everything good. He also let people and angels choose. The Bible speaks of "the angels that sinned" (2 Peter 2:4) They chose to turn away from Him, and the devil was one who did. Yahweh did not make him do wrong. People can choose wrong, too, and that is why Jesus came, so that we can turn back and be made right.`,
    'll130-three-days-and-three-nights-what-he-did-in-the-place-of-the-dead-and-why-the-devil-is-defeated-but-not-destroyed',
  ],
  [
    /^is it (a sin|bad|wrong|ok|okay) to (say bad words|cuss|curse|swear|say mean things)|^why (cant|shouldnt) i (cuss|curse|say bad words)/,
    `The Word says, "Let no corrupt communication proceed out of your mouth" (Ephesians 4:29) That means no rotten words. Words can hurt people, and they can help them, too. So use yours to build somebody up. If you said something bad, say you are sorry, and try again. He forgives you.`,
    'll151-the-tongue-death-and-life-in-a-little-member-and-the-knowledge-that-governs-it',
  ],
  [
    /^why (should|do|must) (i|we) (have to )?(share|give|be nice|be kind|help people|help others)|^what is sharing/,
    `Everything we have came from Yahweh, and He shares with us every day. "But to do good and to communicate forget not" (Hebrews 13:16) In that verse, to communicate means to share. When you share, somebody finds out what He is like. And there is a happy feeling in giving that you cannot get by keeping.`,
    'll339-the-profit-of-the-earth-is-for-all',
  ],
  [
    /^what did jesus (like to )?eat|^did jesus eat/,
    `Jesus ate the food His people ate, like bread and fish. He ate even after He rose from the dead! "And they gave him a piece of a broiled fish, and of an honeycomb. And he took it, and did eat before them." (Luke 24:42-43) He did it so that His friends would know He was really alive, and not a ghost.`,
    '',
  ],
  [
    /^why did judas (betray|sell|hurt|tell on) |^who (is|was) judas$/,
    `Judas was one of the twelve who walked with Jesus, but he loved money too much. He went to the leaders and said, "What will ye give me, and I will deliver him unto you?" (Matthew 26:15) They gave him thirty pieces of silver. To betray is to turn on a friend. Jesus knew, and He was still kind to him. It shows us to watch what we love.`,
    '',
  ],
  [
    /^why are (some )?(people|kids|families|we) (rich|poor)|^why (is|are) .*\bpoor\b/,
    `There are many reasons. Some people work and save, some were given a lot, and some had things taken from them or were never paid fairly. Being rich does not make someone better. "The rich and poor meet together: the LORD is the maker of them all." (Proverbs 22:2) He made us both, and He tells the ones who have more to share and to be fair.`,
    'll322-why-should-he-take-away-thy-bed',
  ],
  [
    /^who (is|are|was) (the )?(angels? )?(michael|gabriel)( and (michael|gabriel))?/,
    `They are the two angels of Yahweh whose names the Bible tells us. Gabriel brings messages. He said, "I am Gabriel, that stand in the presence of God" (Luke 1:19) and he told Mary that she would have Jesus. Michael fights for the people of Yahweh. They serve Him, and we pray only to Him.`,
    '',
  ],
  [
    /^(why does|why doesnt|why did|why cant) my (dad|mom|father|mother|parents) .*(live|leave|left|come|here|divorce)|^why .*(divorce|split up)/,
    `I am sorry. That can hurt, and it is all right to feel sad or mad about it. It is not your fault. Grown-ups have hard things between them that children did not cause and cannot fix. Yahweh stays: "I will never leave thee, nor forsake thee." (Hebrews 13:5) Please tell a grown-up who loves you how you feel, so that you do not carry it by yourself.`,
    'll27-the-god-who-documents-his-grief',
  ],
  [
    /^what is the longest book( in the bible)?$|^what is the shortest (verse|book)/,
    `The book of Psalms is the longest book. It has 150 songs and prayers in it. The shortest verse in our Bible is just two words: "Jesus wept." (John 11:35)`,
    '',
  ],
];

/** The lesson that teaches an answer in the first set (DR-2451). The first that fits the question is used. */
export const LESSON_FOR = [
  [/\bforgiv/, 'll416-forgiveness-and-renewal'],
  [/\b(slave|slaves|slavery|enslaved)\b/, 'll467-the-transatlantic-slave-trade-and-yahwehs-word'],
  [/\b(angry|mad)\b/, 'll360-theres-always-another-way'],
  [/\b(lie|lies|lying)\b/, 'll485-lie-not-one-to-another-credit-honest-disputes-and-counting'],
  [/\bfaith\b/, 'll176-faith-is-the-substance-and-the-evidence-and-he-made-me-then-died-for-me'],
  [/^what (is|does) love/, 'll157-what-is-love-in-depth-and-in-range-action-based-word-first'],
  [/\bnoah\b/, 'lil8-noah-grace-the-door-yahweh-shut-and-the-bow-in-the-cloud'],
  [/\b(goliath)\b|^who (is|was) (king )?david/, 'lil3-big-and-small-goliath-and-the-mustard-seed'],
  [/(sick|bad things|suffer|sad things)/, 'll374-look-to-the-king-in-pain'],
  [/^(who|what) (is|was|are) (jesus|christ)|jesus and yahweh|jesus yahweh/, 'll194-i-am-who-he-said-he-was-every-hearer-all-of-them'],
  [/\b(devil|satan)\b/, 'll130-three-days-and-three-nights-what-he-did-in-the-place-of-the-dead-and-why-the-devil-is-defeated-but-not-destroyed'],
  [/\b(mom|dad|mother|father|parents)\b/, 'll205-talk-about-it-together-parents-children-friends-until-we-see-yahweh-has-been-right'],
];

/** The front of each lesson's title, as its button says it. The test holds each to the lesson. */
export const LESSON_NAMES = {
  'll456-jesus-appearance-challenging-eurocentric-views': 'Made Like unto His Brethren',
  'll194-i-am-who-he-said-he-was-every-hearer-all-of-them': 'I AM',
  'll374-look-to-the-king-in-pain': 'Look to the King in Pain',
  'll485-lie-not-one-to-another-credit-honest-disputes-and-counting': 'Lie Not One to Another',
  'll27-the-god-who-documents-his-grief': 'The God Who Documents His Grief',
  'll162-do-not-take-a-death-so-personal-that-you-undermine-your-way-home-let-him-be-him': 'Do Not Take a Death So Personal That You Undermine Your Way Home',
  'll291-fruits-meet-for-repentance': 'Fruits Meet for Repentance',
  'll302-a-standard-for-every-age': 'A Standard for Every Age',
  'll398-mercy-rejoiceth-against-judgment-the-all-season-soldier': 'Mercy Rejoiceth Against Judgment',
  'll300-put-not-your-trust-in-princes': 'Put Not Your Trust In Princes',
  'll347-he-is-worth-the-rigor-growing-longsuffering-and-the-one': 'He Is Worth the Rigor',
  'll173-humility-is-the-strength-no-shame-and-feelings-that-arrive-late': 'Humility Is the Strength',
  'll49-mastery-without-manipulation-lifes-task-envy-sober-mind': 'Mastery Without Manipulation',
  'll597-through-wisdom-is-an-house-builded-fifty-years-of-a-music': 'Through Wisdom Is an House Builded',
  'll102-bold-as-a-lion-boldness-from-righteousness-not-bravado-no-fear': 'Bold as a Lion',
  'll161-one-source-of-truth-his-voice-in-his-word-be-still-be-engrafted-build-each-other': 'One Source of Truth',
  'll14-ten-healed-one-whole': 'Ten Healed, One Made Whole',
  'll596-empty-swept-and-garnished-strongholds-a-moment-of': 'Empty, Swept, and Garnished',
  'll660-because-of-the-ethiopian-woman-a-color-line-in-the-delta-the': 'Because of the Ethiopian Woman',
  'll397-the-truth-shall-make-you-free-a-feed-of-race-claims-tested': 'The Truth Shall Make You Free',
  'lil8-noah-grace-the-door-yahweh-shut-and-the-bow-in-the-cloud': 'Noah',
  'll536-i-will-write-it-in-their-hearts-the-schoolmaster-unto-christ': 'I Will Write It in Their Hearts',
  'll406-unto-us-a-son-is-given-xmas-the-tree-and-what-the-word-says': 'Unto Us a Son Is Given',
  'll335-not-done-in-a-corner': 'Not Done in a Corner',
  'll511-comfort-one-another-with-these-words-the-catching-up-read-as': 'Comfort One Another With These Words',
  'll595-iron-sharpeneth-iron-two-friends-from-one-prison-camp-a-boy': 'Iron Sharpeneth Iron',
  'll360-theres-always-another-way': 'There’s Always Another Way',
  'll151-the-tongue-death-and-life-in-a-little-member-and-the-knowledge-that-governs-it': 'The Tongue',
  'll644-they-that-make-them-are-like-unto-them-the-old-idol-in-a-new': 'They That Make Them Are Like unto Them',
  'll254-laziness-is-a-character-matter-the-four-domains-and-the-five-marks-of-the-sluggard': 'Laziness Is a Character Matter',
  'll490-treasure-in-the-dwelling-of-the-wise-the-five-thousand': 'Treasure in the Dwelling of the Wise',
  'll79-justice-and-righteousness-travel-together': 'A Gospel With a Hole In It',
  'll534-should-not-i-spare-nineveh-the-sign-of-jonah-the-seed-that': 'Should Not I Spare Nineveh',
  'll488-children-of-the-promise-deuteronomy-28-the-gentile-witnesses': 'Children of the Promise',
  'll318-let-peter-answer-the-rock-the-keys-and-the-gates-that-cannot': 'Let Peter Answer',
  'll125-rules-of-engagement-the-warfare-the-word-authorizes-the-open-doors-it-closes-and-where-it-stops': 'Rules of Engagement',
  'll594-weep-with-them-that-weep-which-deaths-a-country-mourns-the': 'Weep With Them That Weep',
  'll269-where-the-garden-was-and-the-gate-the-search-walks-past': 'Where the Garden Was',
  'll130-three-days-and-three-nights-what-he-did-in-the-place-of-the-dead-and-why-the-devil-is-defeated-but-not-destroyed': 'Three Days and Three Nights',
  'll339-the-profit-of-the-earth-is-for-all': 'The Profit of the Earth Is for All',
  'll322-why-should-he-take-away-thy-bed': 'Why Should He Take Away Thy Bed',
  'll416-forgiveness-and-renewal': 'Forgiveness and Renewal',
  'll467-the-transatlantic-slave-trade-and-yahwehs-word': 'Sold by His Own Brethren',
  'll176-faith-is-the-substance-and-the-evidence-and-he-made-me-then-died-for-me': 'Faith Is the Substance and the Evidence, and He Made Me Then Died for Me',
  'll157-what-is-love-in-depth-and-in-range-action-based-word-first': 'What Is Love',
  'lil3-big-and-small-goliath-and-the-mustard-seed': 'Big and Small',
  'll205-talk-about-it-together-parents-children-friends-until-we-see-yahweh-has-been-right': 'Talk About It Together',
};
