// first-questions: what children ask most, answered from the Word (DR-2451).
//
// A search through the lessons answered "Is Egypt in Africa?" well and "Who is Jesus?" badly: the greatest questions are
// spoken of in every lesson and defined in few. So these are written, short, for a child of six and up. Every quotation is
// the King James text, checked against its verse by the test. Where the Word does not say, the answer says so.
//
// Each row: the ways it is asked, then the answer. The question arrives in small letters with no marks (see `plain`), and
// God, the Lord and Yahweh all arrive as "yahweh".
import { LESSON_FOR, LESSON_NAMES, MORE_QUESTIONS } from './first-questions-more.js';

const HE = '(yahweh|jesus|he)';
export const FIRST_QUESTIONS = Object.freeze(
  [
    [
      /^(so )?(who|what) (is|was|are) (jesus|christ|jesus christ|the lamb)\b.{0,12}$|^tell me about jesus$/,
      `Jesus is the Son of Yahweh, and He is Yahweh, come to be with us. He was there before the world began, and then He came here as a baby and grew up. "And the Word was made flesh, and dwelt among us" (John 1:14) He never did wrong. He died for our sins, He rose again, and He is alive now. He is the King.`,
    ],
    [
      /^why (did|do|would) (jesus|he) (have to |had to |need to )?die|why (did|was|were) .*(jesus|him|he) .*(cross|crucif|nailed|killed)|^why did (they|people) (kill|hurt) jesus/,
      `He died for us, because He loves us. We have all done wrong, and He took our place. "Christ died for our sins according to the scriptures" (1 Corinthians 15:3) Nobody made Him do it. He gave Himself. Then, on the third day, He rose again!`,
    ],
    [
      new RegExp(
        `^(who|what) (made|created) ${HE}|^where did ${HE} come from|^how (old is|did) ${HE}( born| start| get here| begin)?$|^(was|when was) yahweh (born|made)`
      ),
      `Nobody made Yahweh. He has always been here. He had no birthday and no beginning, and He will never end. "even from everlasting to everlasting, thou art God." (Psalms 90:2) Everything else was made, and He is the One who made it. It is all right if that feels too big to think about. He is that great.`,
    ],
    [
      /^(who|what) is (yahweh|the father)( the father)?$|^what is (the )?(name of yahweh|yahweh name)/,
      `Yahweh is the One who made everything, and there is no other like Him. "In the beginning God created the heaven and the earth." (Genesis 1:1) Yahweh is His name, the name He gave to Moses. The Father, the Son and the Holy Spirit are One, and He loves you.`,
    ],
    [
      /^(is|are) (yahweh|jesus|he) real|^how do (we|you|i) know (yahweh|jesus|he|that yahweh|that jesus) (is )?(real|here|there|exists)|does yahweh exist/,
      `Yes, He is real. We can't see Him, but we can see what He made: the sun, the trees, and you. The Bible says that His power is "clearly seen, being understood by the things that are made" (Romans 1:20) You can also talk to Him, and see what He does.`,
    ],
    [
      /^(is|are) ((yahweh|jesus) and (yahweh|jesus)|jesus|they) (yahweh|one|the same|the same person)/,
      `Yes! Jesus is Yahweh, and so is the Father, and so is the Holy Spirit. They are One. Jesus said, "I and my Father are one." (John 10:30) The Son came to show us what the Father is like.`,
    ],
    [
      /^(who|what) is (the )?holy (spirit|ghost)/,
      `The Holy Spirit is Yahweh, living with us. He lives in people who trust Jesus. Jesus called Him the Comforter, and said, "he shall teach you all things" (John 14:26) He helps you know what is right, and He helps you do it.`,
    ],
    [
      /^what (is|are|does) (a |the )?sins?( mean)?$|^what counts as (a )?sin/,
      `Sin is when we do wrong in the eyes of Yahweh. It can be something we do, say or think. "sin is the transgression of the law." (1 John 3:4) That means breaking His law. Everybody has done it, and that is why Jesus came. When you tell Him you are sorry, He forgives you.`,
    ],
    [
      /(does|do|did|will|how much does) (yahweh|jesus|he) (still )?(really )?(love|like|care about) (me|us|everybody|everyone|people)/,
      `Yes! He loves you so much. "For God so loved the world, that he gave his only begotten Son" (John 3:16) You do not have to earn it. He loved you first, and He loves you on your bad days too.`,
    ],
    [
      /(does|did|do) jesus (like|love|care about) (kids|children|babies)|^are kids important/,
      `Yes! Once some grown-ups tried to keep the children away from Jesus. He did not like that at all. He said, "Suffer the little children to come unto me, and forbid them not" (Mark 10:14) Suffer means let. Let them come! That means you.`,
    ],
    [
      /^(is|where is|what is|whats|how is) heaven( real| like)?( like)?$|^is there (really )?(a )?heaven|^what does heaven look like/,
      `Yes, heaven is real. It is where Yahweh lives. Jesus said, "In my Father’s house are many mansions" (John 14:2) He said that He was going there to make a place ready for us. There will be no crying there, and nothing will hurt.`,
    ],
    [
      /^what happens (to (us|me|you|people) )?(when|after|if) (i|we|you|people|someone|they) (die|dies)|^where do (we|people|you) go when/,
      `Your body stops, but that is not the end of you. If you trust Jesus, you go to be with Him. He said, "he that believeth in me, though he were dead, yet shall he live" (John 11:25) One day He will raise us up with new bodies. If you miss someone who died, it is all right to be sad. Tell a grown-up about it.`,
    ],
    [
      /^(is|what is|where is) (there )?(a )?hell( real)?$|^who goes to hell|^will i go to hell/,
      `The Bible says that hell is real. It is being away from Yahweh for ever. He does not want anyone to go there. He is "not willing that any should perish" (2 Peter 3:9) That is why He sent Jesus. When you trust Jesus, you are safe with Him.`,
    ],
    [
      /(dog|cat|pet|pets|animal|animals|puppy|hamster|fish).*(heaven)/,
      `The Bible does not tell us for sure, so I will not make it up. It does tell us that He cares about animals. Jesus said about little birds, "not one of them is forgotten before God" (Luke 12:6) So you can trust Him with your pet.`,
    ],
    [
      /^how (do|can|should) (i|we|you) (pray|talk to (yahweh|jesus))|^what is (a )?pray(er|ing)$|^what (do|should) (i|we) say when (i|we) pray/,
      `Prayer is talking to Yahweh. You can do it anywhere, out loud or in your head. Jesus showed us how to start: "Our Father which art in heaven, Hallowed be thy name." (Matthew 6:9) Then tell Him thank You, tell Him you are sorry, and ask Him for what you need. He hears you.`,
    ],
    [
      /^(does|can|will) (yahweh|jesus|he) (hear|answer|listen)/,
      `Yes, He hears you every time. The Bible tells us, "let your requests be made known unto God." (Philippians 4:6) Sometimes He says yes, sometimes He says no, and sometimes He says wait. He always knows what is best.`,
    ],
    [
      /^(can|does|will|is) (yahweh|jesus|he) (see|watch|watching|know|with|everywhere|always)/,
      `Yes. "The eyes of the LORD are in every place" (Proverbs 15:3) He sees you when you are happy and when you are hiding. He is not trying to catch you. He cares about you, and He knows when you need help.`,
    ],
    [
      /^can (yahweh|jesus|he) do (anything|everything)|^how (strong|big|powerful) is (yahweh|jesus|he)/,
      `Yes. Jesus said, "with God all things are possible." (Matthew 19:26) He made the stars by His Word. And He will never do anything wrong, because He is good.`,
    ],
    [
      /^why (do|does|did|would) .*(bad|sad) things? happen|^why (does|do|did|would) (yahweh|he) (let|allow)|^why do (good )?people (get sick|suffer|die)/,
      `That is a hard question, and grown-ups ask it too. The world was made good, and sin broke it, so sad things happen, even to good people. It does not mean that Yahweh is mad at you. Jesus said, "In the world ye shall have tribulation: but be of good cheer; I have overcome the world." (John 16:33) Tribulation means trouble. He stays with you in it, and one day He will wipe away every tear. The Bible does not tell us every why.`,
    ],
    [
      /(mean|bully|bullies|bullied|bullying|picks? on|teas(e|es|ing)|makes? fun|unkind|mess(es|ing)? with) .*(me|kids?|you|people|school)|what .*(mean to|bully)/,
      `I am sorry. That hurts. First, tell a grown-up, like your mom, your dad or your teacher. That is not tattling. You can say, stop, and walk away. Then ask Jesus to help you do right even when they do not. "Be not overcome of evil, but overcome evil with good." (Romans 12:21)`,
    ],
    [
      /^why (do|should|must) (i|we|you) .*forgive|^what (is|does) forgiv(e|ing|eness)( mean)?$|^how do i forgive|^do i have to forgive/,
      `We forgive because He forgave us. "forgiving one another, even as God for Christ’s sake hath forgiven you." (Ephesians 4:32) To forgive is to stop paying someone back for a wrong. It does not mean that the wrong was all right. And you can forgive someone and still tell a grown-up, so that you are safe.`,
    ],
    [
      /^(is it|why is it) (bad|wrong|a sin|ok|okay) to lie|^why (is lying|shouldnt i lie|cant i lie)|^is lying (a sin|bad|wrong)/,
      `Yes, lying is wrong. "Lying lips are abomination to the LORD: but they that deal truly are his delight." (Proverbs 12:22) That means He hates lying, and He is glad when we tell the truth. If you told a lie, you can make it right. Say you are sorry, and tell the truth.`,
    ],
    [
      /(when|if) i(m| am| get| feel) (mad|angry|upset)|^is it (bad|wrong|a sin|ok|okay) to be (mad|angry)|^what do i do .*(mad|angry)/,
      `Everybody gets mad. Being mad is not a sin by itself. It is what we do next. "Be ye angry, and sin not: let not the sun go down upon your wrath" (Ephesians 4:26) So stop. Take a slow breath. Tell Yahweh about it. Use a soft voice, and make it right before bed.`,
    ],
    [
      /\bi(m| am| get| feel) (so )?(scared|afraid|worried)|^what (do|should|can) i do .*(scared|afraid)|scared (at night|of the dark)/,
      `Everybody gets scared sometimes. The Bible has a short prayer for it: "What time I am afraid, I will trust in thee." (Psalms 56:3) You can say it right in your bed. Then tell a grown-up what scared you. You do not have to be brave all by yourself.`,
    ],
    [
      /^how (do|can) (i|we|you) (get|be|become) (saved|a christian)|^what does (it mean to be )?saved( mean)?$|^how (do|can) i (follow|trust|know) jesus|^how (do|can) i (get|go) to heaven/,
      `Trust Jesus. Tell Him you have done wrong and you are sorry. Believe that He died for you and that He rose again. Ask Him to be your King. "if thou shalt confess with thy mouth the Lord Jesus, and shalt believe in thine heart that God hath raised him from the dead, thou shalt be saved." (Romans 10:9) Then tell your teacher or your family. They will be so glad!`,
    ],
    [
      /^(why|what) (do|does|is|are|did|happens).*bapti[sz]/,
      `Being baptized is how we show that we belong to Jesus. You go down into the water, and you come up again, like He was buried and He rose. "Therefore we are buried with him by baptism into death" (Romans 6:4) Talk to your family and your pastor if you want to be baptized.`,
    ],
    [
      /^what (is|does) faith( mean)?$|^what does it mean to (believe|have faith)/,
      `Faith is trusting Yahweh, even when you cannot see how it will turn out. "Now faith is the substance of things hoped for, the evidence of things not seen." (Hebrews 11:1) You sit in a chair because you trust it to hold you. Faith is trusting that He will hold you.`,
    ],
    [
      /^what (is|does) grace( mean)?$/,
      `Grace is a gift that you did not earn. "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God" (Ephesians 2:8) He is good to us because He is good, not because we were perfect.`,
    ],
    [
      /^what (is|does) (worship|praise)( mean)?$|^(why|how) do we (worship|praise)/,
      `Worship is loving Yahweh and telling Him how great He is. We can do it with songs, with prayer, and by how we live. "the true worshippers shall worship the Father in spirit and in truth" (John 4:23) That means with your whole heart, and for real.`,
    ],
    [
      /^what (is|does) amen( mean)?$|^why do we say amen/,
      `Amen means yes, let it be so. When you say it after a prayer, you are saying, I mean it, and I trust You, Father. The Bible says about His promises, "all the promises of God in him are yea, and in him Amen" (2 Corinthians 1:20)`,
    ],
    [
      /^what (is|are|does) (a )?parables?( mean)?$/,
      `A parable is a story about everyday things, like seeds or sheep, that teaches something about Yahweh. "All these things spake Jesus unto the multitude in parables" (Matthew 13:34) When you hear one, ask, what is He showing me?`,
    ],
    [
      /^what (is|are) (an )?angels?$|^are angels real|^do i have an angel/,
      `Angels are real. Yahweh made them. They serve Him, and He sends them to help His people. "Are they not all ministering spirits" (Hebrews 1:14) We do not pray to angels. We pray to Him.`,
    ],
    [
      /^(who|what) is (the )?(devil|satan|lucifer)$|^is (the )?(devil|satan) real/,
      `Yes, the devil is real. He is the enemy of Yahweh, and he tells lies. Jesus said, "he is a liar, and the father of it." (John 8:44) You do not need to be scared. Jesus is much, much stronger. "Submit yourselves therefore to God. Resist the devil, and he will flee from you." (James 4:7) Flee means run away.`,
    ],
    [
      /^how (did|was) .*(world|earth|everything|universe).*(made|make|created|create|start|begin)?$|^who (made|created) (the )?(world|earth|everything|people|us|me|animals|stars|sun)/,
      `Yahweh made it all, and He made it by speaking. "In the beginning God created the heaven and the earth." (Genesis 1:1) He said, let there be light, and there was light. He made the land, the seas, the stars, the animals, and then people. He made you too.`,
    ],
    [
      /dinosaur/,
      `The word dinosaur is not in the Bible. People made that word up less than two hundred years ago. But the Bible does tell us who made every animal, big and small: "God made the beast of the earth after his kind" (Genesis 1:25) So He made them too. We find their bones, and scientists study them. It is a great thing to look up with a grown-up!`,
    ],
    [
      /^who (wrote|made) the (bible|word)|^where did the bible come from|^is the bible (true|real)/,
      `Yahweh gave it, and He used people to write it down, about forty of them, over many, many years. "holy men of God spake as they were moved by the Holy Ghost." (2 Peter 1:21) Moses, David, Isaiah, John and Paul all wrote parts of it. That is why we call it His Word, and why we can trust it.`,
    ],
    [
      /^how many books .*bible/,
      `There are 66 books in our Bible. The Old Testament has 39, and the New Testament has 27. "All scripture is given by inspiration of God" (2 Timothy 3:16) Can you find the first one and the last one?`,
    ],
    [
      /^why do we (go|come|have to go) to (church|sunday school)|^why (is|do we have) church|^why do we go .*sunday/,
      `We go to be with the family of Yahweh. We sing, we pray, we learn His Word, and we help each other. "Not forsaking the assembling of ourselves together" (Hebrews 10:25) That means, do not stop meeting. We meet on Sunday because Jesus rose on the first day of the week.`,
    ],
    [
      /^why do (we|people|you) (give|have to give|put) .*(money|offering|tithe)|^what is (a |the )?(tithe|offering)/,
      `We give to say thank You to Yahweh, and to help His work and people in need. It should come from a happy heart. "for God loveth a cheerful giver." (2 Corinthians 9:7) You can give more than money. You can give time, or help, or share what you have.`,
    ],
    [
      /^(is|will|when is|when will) (jesus|he) (coming|come|be) back/,
      `Yes, He is coming back! When He went up to heaven, angels said, "this same Jesus, which is taken up from you into heaven, shall so come in like manner as ye have seen him go into heaven." (Acts 1:11) Nobody knows the day. So we love Him, we do good, and we stay ready.`,
    ],
    [
      /^(when|where) was jesus born|^(what|why) (is|do we have) christmas|^(who|what) (was|is) (jesus|his) (mom|mother)|^who (is|was) mary$/,
      `Jesus was born in Bethlehem. His mother was Mary. He slept in a manger, where animals eat. An angel told the shepherds, "For unto you is born this day in the city of David a Saviour, which is Christ the Lord." (Luke 2:11) At Christmas we thank Yahweh for sending Him. The Bible does not tell us the date.`,
    ],
    [
      /^(what|why) (is|do we have) (easter|resurrection)|^did jesus (really )?(come back|rise|get up|wake up)|^how did jesus (come back|rise|get up)/,
      `Yes! Three days after He died, the grave was empty. An angel said, "He is not here: for he is risen, as he said." (Matthew 28:6) Many people saw Him, talked with Him, and ate with Him. He is still alive today.`,
    ],
    [
      /^who (is|was) moses$/,
      `Moses was a baby whom Yahweh saved in a basket on the river. He grew up, and Yahweh sent him to lead His people out of Egypt, where they were slaves. "And Moses stretched out his hand over the sea" (Exodus 14:21) and Yahweh made a dry road through the water!`,
    ],
    [
      /^who (is|was) (king )?david$/,
      `David was a shepherd boy who trusted Yahweh. He faced a giant named Goliath and said, "I come to thee in the name of the LORD of hosts" (1 Samuel 17:45) Later he became the king, and he wrote many of the Psalms. Jesus came from his family.`,
    ],
    [
      /^who (is|was) noah$/,
      `Noah loved Yahweh when almost everyone else was doing wrong. "But Noah found grace in the eyes of the LORD." (Genesis 6:8) Yahweh told him to build a big boat, called an ark. Noah did it, and his family and the animals were kept safe from the flood.`,
    ],
    [
      /^who (is|was) (queen )?esther$/,
      `Esther was a Jewish girl who became a queen. A bad man wanted to hurt her people. She was scared, but she spoke up to the king and saved them. Her cousin had told her that maybe she was made queen "for such a time as this" (Esther 4:14)`,
    ],
    [
      /^who (is|was) daniel$|^why .*daniel .*(lion|den)/,
      `Daniel was taken far from home when he was young, and he never stopped praying to Yahweh. Some men made a trap for him because he prayed, and he was put in a den of lions. He was not hurt! He said, "My God hath sent his angel, and hath shut the lions’ mouths" (Daniel 6:22)`,
    ],
    [
      /^who (is|was) (the apostle )?paul$|^who (is|was) saul$/,
      `Paul once hurt people who followed Jesus. Then Jesus met him on a road, and it changed his whole life. The Lord said about him, "he is a chosen vessel unto me, to bear my name" (Acts 9:15) Paul told people about Jesus in many lands, and he wrote many letters in the Bible.`,
    ],
    [
      /^who (is|was|were) adam( and eve)?$|^who (was|were) the first (person|people|man|woman)|^who (is|was) eve$/,
      `Adam was the first man, and Eve was the first woman. Yahweh made Adam from the dust "and breathed into his nostrils the breath of life" (Genesis 2:7) They lived in a garden. They did wrong, and that is how sin came into the world. Every one of us comes from them, so we are all one family.`,
    ],
    [
      /^why (did|was) (yahweh|he) (make|made) me|^why am i (here|alive)|^am i (special|ugly|good|important|pretty|smart)/,
      `Yahweh made you on purpose, and He does not make mistakes. You can say this to Him: "I will praise thee; for I am fearfully and wonderfully made" (Psalms 139:14) He made you to know Him, to love people, and to do good things that only you can do.`,
    ],
    [
      /^why (do|should|must) i (have to )?(obey|listen to|mind) (my )?(mom|dad|mother|father|parents|grandma|teacher)/,
      `Yahweh gave you people to take care of you and to teach you. "Honour thy father and thy mother" (Exodus 20:12) To honor is to listen and to show respect. If a grown-up ever asks you to do something wrong or hurts you, that is different. Tell another grown-up right away.`,
    ],
    [
      /^(will|does|can|did) (yahweh|jesus|he) (forgive|still forgive) (me|us)|^what (if|do i do (if|when)) i (did|do|sin|mess|messed)/,
      `Yes, He forgives. "If we confess our sins, he is faithful and just to forgive us our sins" (1 John 1:9) To confess is to tell the truth about it. So tell Him what you did, and tell Him you are sorry. Then make it right with the person, and try again. He will help you.`,
    ],
    [
      /^who is (the |our )?king( of (kings|the world|everything))?$/,
      `Jesus is the King. The Bible says that on Him a name is written, "KING OF KINGS, AND LORD OF LORDS." (Revelation 19:16) There are many kings in the Bible, and some were good and some were bad. He is over them all, and He is always good.`,
    ],
    [
      /^did jesus have (any )?(brothers|sisters|siblings|a brother|a sister|a family)|^who (are|were) jesus brothers/,
      `Yes. The Bible names His brothers, and it says that He had sisters too: "the brother of James, and Joses, and of Juda, and Simon" (Mark 6:3) He grew up in a family, and He worked with wood. At first His brothers did not believe in Him. Later, James did!`,
    ],
    [
      /^(who|how many) (are|were|was) (the |jesus )?(12 |twelve )?(disciples|apostles)|^what is (a |an )?(disciple|apostle)$/,
      `A disciple is someone who follows a teacher and learns to live like him. Jesus had many. "of them he chose twelve, whom also he named apostles" (Luke 6:13) Peter, James, John and Matthew were four of the twelve. If you follow Jesus, you are His disciple too.`,
    ],
    [
      /^(what|why) (is|do we (have|take|do)) (the )?(communion|lords supper|yahweh supper)|^why do we (eat|drink) .*(bread|juice|cracker)/,
      `It is how we remember what Jesus did for us. The night before He died, He gave His friends bread and a cup. He said, "This is my body which is given for you: this do in remembrance of me." (Luke 22:19) The bread helps us remember His body, and the cup helps us remember His Blood.`,
    ],
    [
      /^what (is|does) (a |the )?sabbath( mean)?$/,
      `Sabbath means rest. Yahweh made the world in six days, and He rested on day seven. He told His people, "Remember the sabbath day, to keep it holy." (Exodus 20:8) It is a day to stop working, to rest, and to be with Him.`,
    ],
    [
      /^what (is|does) (holy|holiness|hallowed)( mean)?$|^what does it mean to be holy/,
      `Holy means set apart, clean and good, not like anything else. Yahweh is holy, and He wants us to be like Him. "Be ye holy; for I am holy." (1 Peter 1:16) When we pray, Hallowed be Thy name, we are saying that His name is holy.`,
    ],
    [
      /^(who|what) is (a |my |our )?neighbou?rs?$/,
      `Your neighbor is anyone near you who needs you, even someone who is not your friend. Jesus told a story about a hurt man on a road. The one who stopped to help was the real neighbor. Then He said, "Go, and do thou likewise." (Luke 10:37) That means, you do that too.`,
    ],
    [
      /^what (is|are) (a )?miracles?$/,
      `A miracle is something that only Yahweh can do. Jesus made sick people well. He walked on water. His first miracle was at a wedding, where He turned water into wine. "This beginning of miracles did Jesus in Cana of Galilee" (John 2:11) Miracles show us who He is.`,
    ],
    [
      /^why (did|was|does) joseph .*(jail|prison)|^why .*put joseph/,
      `Joseph did nothing wrong. Someone told a lie about him, and his master believed it and put him in prison. "But the LORD was with Joseph" (Genesis 39:21) Yahweh did not forget him. Later Joseph got out, and he helped save many people from hunger.`,
    ],
    [
      /^who (is|was) joseph$/,
      `There are two men named Joseph to know. One was a boy with a special coat. His brothers were jealous and "sold Joseph to the Ishmeelites" (Genesis 37:28) He was taken to Egypt, and he became a great leader there and forgave them. The other Joseph was the husband of Mary, who took care of Jesus.`,
    ],
    [
      /^who (is|was) naaman$|^what did the (little )?girl (tell|say)/,
      `Naaman was a great soldier, and he had a very bad skin sickness. A little girl who worked in his house said that a prophet in Israel could help him. Naaman went, and he had to wash seven times in a river. He did it, "and he was clean." (2 Kings 5:14) A child told him where to go!`,
    ],
    [
      /^who (is|was) goliath$/,
      `Goliath was a giant soldier who made fun of Yahweh and His people. Everyone was afraid of him, but David was not. "So David prevailed over the Philistine with a sling and with a stone" (1 Samuel 17:50) To prevail is to win. David won because he trusted Yahweh.`,
    ],
    [
      /^what (is|does) love( mean)?$/,
      `Love is more than a feeling. It is what you do. "Charity suffereth long, and is kind" (1 Corinthians 13:4) Charity is an old word for love, and it means that love waits and love is kind. The best love of all is Jesus, who gave Himself for us.`,
    ],
    [
      /^why did (jesus|he) wash /,
      `Jesus is the King, and He washed His friends’ dirty feet! That was a job for a servant. He was showing them how to love. He said, "If I then, your Lord and Master, have washed your feet; ye also ought to wash one another’s feet." (John 13:14) So we help each other, and no job is too small.`,
    ],
    [
      /^what (is|are|was) (a |the )?covenants?$/,
      `A covenant is a very strong promise that is meant to be kept. After the flood, Yahweh promised that a flood would never cover the earth again, and He put a rainbow in the sky. "it shall be for a token of a covenant between me and the earth." (Genesis 9:13) A token is a sign. He always keeps His promises.`,
    ],
    [
      /^what (is|was) (the )?ark( of the covenant)?$|^what was in the ark/,
      `The Bible has two arks. One was the big boat that Noah built. The other, the ark of the covenant, was a special gold box. Yahweh told Moses, "thou shalt put into the ark the testimony which I shall give thee." (Exodus 25:16) The testimony was the ten commandments, written on stone. It showed that He was with His people.`,
    ],
    [
      /^who (is|was) (king )?nebuchadnezzar$/,
      `He was the king of Babylon, and he was very proud. He took Daniel and his friends far from home. Yahweh taught him that he was not the greatest. In the end the king said, "I Nebuchadnezzar praise and extol and honour the King of heaven" (Daniel 4:37)`,
    ],
    [
      /^why (were|are|did) .*(slaves?|slavery|enslaved)|^is slavery (wrong|a sin|bad)|^what is (a slave|slavery)$/,
      `A slave is a person who is treated like a thing that someone owns. That is wrong. People did it because they were greedy, and they told lies to make it seem all right. Yahweh said, "he that stealeth a man, and selleth him" (Exodus 21:16) had done a very great wrong. The people who were slaves had done nothing to earn it. He saw them, He heard them, and every person is made by Him.`,
    ],
  ].map(([ask, answer]) => Object.freeze({ ask, answer }))
);
/** Every written answer, the newer set first (DR-2561). */
export const ALL_QUESTIONS = Object.freeze([...MORE_QUESTIONS.map(([ask, answer, lessonId]) => Object.freeze({ ask, answer, lessonId })), ...FIRST_QUESTIONS]);

/** A question in small letters with no marks, with one name for Yahweh. */
export function plain(question) {
  return String(question || '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(god|the lord|lord|yaweh|yahwehs?|yah)\b/g, 'yahweh')
    .replace(/^(hey |hi |hello |ok |okay |um |so |please |ari |but |and |can you tell me |tell me |do you know |i want to know |i wonder )+/g, '')
    .replace(/\bwhos\b/g, 'who is')
    .replace(/\bwhats\b/g, 'what is')
    .trim();
}

/** The written answer to a question, and the lesson that teaches it: { answer, lesson }. Null when it is not one of these. */
export function firstFound(question) {
  const q = plain(question);
  const hit = q && ALL_QUESTIONS.find((x) => x.ask.test(q));
  if (!hit) return null;
  const id = hit.lessonId || (LESSON_FOR.find(([re]) => re.test(q)) || [])[1];
  return { answer: hit.answer, lesson: id ? { lessonId: id, courseKey: id.startsWith('lil') ? 'little-learners' : 'living-lessons', title: LESSON_NAMES[id] } : null };
}

export function firstAnswer(question) {
  const found = firstFound(question);
  return found ? found.answer : '';
}
