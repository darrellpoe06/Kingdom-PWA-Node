// L693 — Ye Have Compassed This Mountain Long Enough: The Loop That Stopped the Church’s Network (DR-2619).
// Asked for by Darrell in the build channel, 2026-12-31, 5:04 PM Central: teach the loop, why it shut the network down, and how
// it was found and fixed. The times are from checks made on the day; who did what is Darrell’s account.
// Who put the cable in is not told, and nobody recorded which ports, so the lesson says so.
// Darrell, Bishop Gwin and Brother Clifton are named, at Darrell’s word (2027-01-01: “Give credit where credit is due”): Brother Clifton found the loops.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671): verse_retrieval.py ran on his words first, and each passage was read in its place.
// The forty years at Seir were a judgment for unbelief and Achan was found because of sin; the cable was a mistake, and the
// lesson says which is which.
//
// THE MECHANICS are settled: a switch floods a broadcast to every other port, a frame has no hop count, and a loop makes a
// storm. Spanning tree is Radia Perlman’s, 1985. The Boston hospital (Beth Israel Deaconess, November 2002) was read in CIO
// magazine’s All Systems Down. SIBLINGS (DR-0610): L537, L549 and L613 are named once and not re-taught.
export const ORDER = 693;
export const ADDED = '2026-12-31';

export default {
  id: 'll693-ye-have-compassed-this-mountain-long-enough-the-loop-that',
  title: 'Ye Have Compassed This Mountain Long Enough: The Loop That Stopped the Church’s Network',
  bigIdea: `YE HAVE COMPASSED THIS MOUNTAIN LONG ENOUGH: THE LOOP THAT STOPPED THE CHURCH’S NETWORK. One extra cable sent the same messages around in a circle until the whole church went quiet. This lesson shows how a loop works, how this one was found and fixed, and Who breaks the circles we cannot break. "Ye have compassed this mountain long enough: turn you northward." (Deuteronomy 2:3)`,
  inApp: `This week, do four things. Read Deuteronomy 2:3 and name one circle you are ready to leave. Read Proverbs 26:20 and let one story stop with you. Read 1 Corinthians 14:40 and tag both ends of one cord at home or at church. Read Galatians 6:1 and speak gently to somebody who made a mistake. Provenance, stated plainly: this lesson was asked for by Darrell Poe on December 31, 2026. The times come from checks made that afternoon and from what Darrell Poe has told us: that we talked it over in Bishop Gwin’s office, and that Brother Clifton went upstairs and found the loops. Who put the cable in is not told here, because it does not matter. The hospital story was read in CIO magazine’s report.`,
  anchor: {
    ref: 'Deuteronomy 2:3',
    theme: `The lesson moves from a circle to a turn: the way and the rest King Jesus gives (John 14:6; Matthew 6:7, 11:28); what a loop is (Ecclesiastes 1:6) and why all feel it (1 Corinthians 12:26, 5:6; James 3:5); Israel at Seir, in its place (Deuteronomy 1:2, 2:1-7; Hebrews 3:19); finding the fault by order and proof (Joshua 7:14; 1 Thessalonians 5:21; Nehemiah 2:13; Proverbs 25:2, 18:13); removing before restarting (Proverbs 28:13); the one who slipped (Galatians 6:1-2); order that holds (1 Corinthians 14:40; Proverbs 22:3; Habakkuk 2:2); loops of the heart (Judges 2:18-19; Proverbs 26:20; Philippians 4:6-7; Lamentations 3:40; Psalms 119:59); and the Lamb who was offered once (Hebrews 9:12, 10:11-14).`,
  },
  benefits: [
    `You learn what a network loop is and why one cable can quiet a whole building: "whether one member suffer, all the members suffer with it" (1 Corinthians 12:26)`,
    `You learn to find trouble one step at a time: "Prove all things; hold fast that which is good" (1 Thessalonians 5:21)`,
    `You learn how to treat the person who made the mistake: "restore such an one in the spirit of meekness" (Galatians 6:1)`,
    `You leave with one circle to turn from: "Ye have compassed this mountain long enough: turn you northward" (Deuteronomy 2:3)`,
  ],
  stories: [
    {
      kind: `parable`,
      tone: `light`,
      title: `The Announcement That Would Not Sit Down`,
      body: `This is an openly made-up story. At the Tuesday supper Deacon Freeman stood up and said, The pie is ready. Sister Lorraine was hard of hearing, so she said it louder for her end of the table. Little Isaac thought that was a new announcement, so he ran and told the kitchen. The kitchen told the hallway. The hallway came in and told Deacon Freeman, who was so pleased to hear it that he stood up and said, The pie is ready. This went on for eleven minutes. People tried to say grace, ask for a fork, and find a lost shoe, and nobody could get a word in. At last a girl named Naomi, who was seven, put one hand gently over Isaac’s mouth. The kitchen heard nothing. The hallway heard nothing. The room got quiet, and everybody looked at the table. The pie was gone, because the men from the parking lot had only needed to hear it once. Here is the point. Nobody was being bad. They were all being helpful, in a circle. This week, when a story comes around to you, be the one who does not send it on. "Where no wood is, there the fire goeth out: so where there is no talebearer, the strife ceaseth." (Proverbs 26:20)`,
      verse: `Proverbs 26:20`,
    },
    {
      kind: `parable`,
      tone: `solemn`,
      title: `The Lantern Keeper’s Two Ropes`,
      body: `This is an openly made-up story, told the way a grandfather in a fishing village in Ghana might tell it. Between the harbor and the hill ran a rope with a bell on it. When a boat was in trouble, the harbor pulled and the hill came running. One night young Kofi, wanting to help, tied a second rope between the two bells, so that no call would ever be missed. The first pull rang the hill. The hill’s bell pulled the harbor’s. The harbor’s bell pulled the hill’s, and all night long the bells rang each other. The village ran up and ran down until they were too tired to run. When a real boat called near morning, no one could tell its ringing from the rest. The boat came in, battered, with every man alive. The old keeper cut the second rope and found Kofi weeping behind the nets. He did not call the village to look. He sat down beside him and said, I tied a worse knot than that at your age. Tomorrow you will show the others how to tie it right. Here is the point. The boy’s heart was good and his rope was wrong, and the keeper mended both. This week, when somebody’s help makes trouble, take out the rope and keep the boy. "Brethren, if a man be overtaken in a fault, ye which are spiritual, restore such an one in the spirit of meekness; considering thyself, lest thou also be tempted." (Galatians 6:1)`,
      verse: `Galatians 6:1`,
    },
  ],
  lesson: `YE HAVE COMPASSED THIS MOUNTAIN LONG ENOUGH: THE LOOP THAT STOPPED THE CHURCH’S NETWORK.

THE ISSUE. One cable in the wrong place sent the same messages around in a circle until every computer in the church lost the network. How do you find a circle, and how do you get out of one?

WHAT DOES KING JESUS SAY? A circle has no way out of it. He said there is one: "Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me." (John 14:6) He warned about words that only go around: "But when ye pray, use not vain repetitions, as the heathen do: for they think that they shall be heard for their much speaking." (Matthew 6:7) And to people worn out from going around He said: "Come unto me, all ye that labour and are heavy laden, and I will give you rest." (Matthew 11:28) He does not tell a tired person to run the circle faster. He says come.

WHAT HAPPENED AT THE CHURCH. On the afternoon of December 30, 2026, a cable in the church’s network closet went in where it did not belong. Somebody was trying to help. By 3:57 the office was down, both computers in the media booth were out of reach, and so was the internet. We sat down together in Bishop Gwin’s office to work out why the network was gone. We asked an AI what the problem could be, and Darrell Poe asked whether a cable loop could do it. It could. So we all agreed: Brother Clifton would go and look for a loop, and if there was none, the church would buy switches we knew would work. Brother Clifton went upstairs right away. About ten minutes later he had found two loops on the top switch, pulled those cables and restarted both switches. Nothing had to be bought. By 4:09 the booth and the internet had answered again, and soon after that the office was working. Nobody wrote down which hole each cable had been in, so this lesson does not guess.

WHAT A SWITCH DOES. A switch is a box with a row of holes for cables. It passes messages between everything plugged into it. When a message is meant for one computer, the switch learns where that computer is and sends it there. Some messages are meant for everybody, like a person standing up and asking, who has this address? The switch copies those out of every hole except the one it came in. That is how it should work, and it works all day long without anyone noticing.

WHY A LOOP SHUTS IT ALL DOWN. Now run a cable from the switch back to itself, or run a second cable between two switches. The message for everybody goes out one end and comes back in the other. The switch does not know it has seen it before, so it copies it out again. A message on this kind of network carries no count of how many times it has gone around, so it never gets old and never stops. Each new message joins the circle. In moments the switch is so busy repeating itself that no real message can pass. Technicians call it a broadcast storm. The switch was not broken. It was doing its job, over and over, on the same words. "The wind goeth toward the south, and turneth about unto the north; it whirleth about continually, and the wind returneth again according to his circuits." (Ecclesiastes 1:6).

WHY EVERYBODY FELT IT. The cable was in one closet, but the office, the booth and the internet all went down together, because they share one network. Paul said that about people first: "And whether one member suffer, all the members suffer with it; or one member be honoured, all the members rejoice with it." (1 Corinthians 12:26) "Know ye not that a little leaven leaveneth the whole lump?" (1 Corinthians 5:6) And James said it of a word: "Behold, how great a matter a little fire kindleth!" (James 3:5) Small does not mean harmless when everything is joined.

IT HAS STOPPED A HOSPITAL. In November 2002 a hospital in Boston had its network fail again and again over four days. CIO magazine reported that data had begun to loop between its switches. The staff went back to paper, and laboratory results that usually took under an hour took as long as five. Those were trained people in a famous place. A loop does not care who you are.

THE MOUNTAIN. Israel knew a circle. From Horeb to the edge of the promised land was eleven days by foot (Deuteronomy 1:2). They were out there forty years. "and we compassed mount Seir many days" (Deuteronomy 2:1) Then Yahweh spoke: "Ye have compassed this mountain long enough: turn you northward." (Deuteronomy 2:3) Read it in its place. They had not taken a wrong turn by accident. Yahweh had judged them for refusing to trust Him: "So we see that they could not enter in because of unbelief." (Hebrews 3:19) The cable in our closet was a mistake and not a judgment. What the two share is this. You can walk every day, work hard, and get nowhere. And it ends the same way, when He says enough and you turn.

HOW TO FIND A LOOP. Do not pull everything at once. Unplug one cable. Wait. Look. If things come back, that was the one, so leave it out. If not, put it back and try the next. The old way of finding trouble in Israel worked from large to small in the same manner: "In the morning therefore ye shall be brought according to your tribes: and it shall be, that the tribe which the LORD taketh shall come according to the families thereof; and the family which the LORD shall take shall come by households; and the household which the LORD shall take shall come man by man." (Joshua 7:14) Tribe, family, household, man. Paul gave the rule in few words: "Prove all things; hold fast that which is good." (1 Thessalonians 5:21) Nehemiah went and looked at the wall himself, at night, before he said a word about it: "And I went out by night by the gate of the valley, even before the dragon well, and to the dung port, and viewed the walls of Jerusalem, which were broken down, and the gates thereof were consumed with fire." (Nehemiah 2:13) "It is the glory of God to conceal a thing: but the honour of kings is to search out a matter." (Proverbs 25:2).

RESTARTING WAS NOT ENOUGH. If you only turn the switch off and on, the circle starts again, because the cable is still in. The loop has to come out first, and then the restart lets everything learn its way again. It is the same with us. A fresh start that leaves the old cable plugged in is only another lap. "He that covereth his sins shall not prosper: but whoso confesseth and forsaketh them shall have mercy." (Proverbs 28:13) He names both parts. Confess it, and forsake it.

DO NOT BLAME THE LOOP FOR EVERYTHING. After the network came back, the sound board still could not be reached. It would have been easy to say the loop did it. But a check from 3:21 that afternoon, before the trouble, showed the board was already missing. That was a different problem with a different answer. "He that answereth a matter before he heareth it, it is folly and shame unto him." (Proverbs 18:13) Write down what you see and when you saw it, and the times will tell you the truth.

THE ONE WHO PLUGGED IT IN. A person who is trying to help and makes a mistake is not an enemy. This one is not named here, and he does not need to be. "Brethren, if a man be overtaken in a fault, ye which are spiritual, restore such an one in the spirit of meekness; considering thyself, lest thou also be tempted." (Galatians 6:1) "Bear ye one another’s burdens, and so fulfil the law of Christ." (Galatians 6:2) Shaming him teaches everybody else to hide the next mistake, and a hidden cable takes far longer to find. Thank the man who says, I think it was me.

HOW TO KEEP IT FROM COMING BACK. "Let all things be done decently and in order." (1 Corinthians 14:40) Run one cable from each switch to the main one. Put a tag on both ends of every cable. Take a picture before you move anything. Move one thing at a time and write down the time. The better switches can also watch for loops and close the extra path on their own. That is called spanning tree, and Radia Perlman, an engineer, worked it out in 1985. The simplest switches do not have it, so the tag still matters. "A prudent man foreseeth the evil, and hideth himself: but the simple pass on, and are punished." (Proverbs 22:3) "Write the vision, and make it plain upon tables, that he may run that readeth it" (Habakkuk 2:2).

LOOPS THAT ARE NOT MADE OF WIRE. The Book of Judges is a loop: the people turned away, trouble came, Yahweh raised up a judge, and then: "when the judge was dead, that they returned, and corrupted themselves more than their fathers" (Judges 2:19) A rumor is a loop, and one person can unplug it: "Where no wood is, there the fire goeth out: so where there is no talebearer, the strife ceaseth." (Proverbs 26:20) Worry is a loop, and Paul gave a different place to send it: "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God." (Philippians 4:6) So is the same argument at the same table every month. "Let us search and try our ways, and turn again to the LORD." (Lamentations 3:40) "I thought on my ways, and turned my feet unto thy testimonies." (Psalms 119:59).

THE LAMB. The priests under the law stood every day offering the same sacrifices again. The writer of Hebrews says they "can never take away sins" (Hebrews 10:11) and that every year brought sin back to mind (Hebrews 10:3). Then the Lamb of Yahweh, His Eternal Son, came one time. "But this man, after he had offered one sacrifice for sins for ever, sat down on the right hand of God;" (Hebrews 10:12) "by his own blood he entered in once into the holy place, having obtained eternal redemption for us" (Hebrews 9:12) Once. He did not go around again. He sat down. He is the end of the circle of sin and guilt and trying harder, for anyone who comes to Him.

WHY HE ALLOWS IT. Why does Yahweh let us go around so long? Moses told Israel what those years were for: "And thou shalt remember all the way which the LORD thy God led thee these forty years in the wilderness, to humble thee, and to prove thee, to know what was in thine heart, whether thou wouldest keep his commandments, or no." (Deuteronomy 8:2) The circle shows us what is in us. And He did not leave them while they walked it: "these forty years the LORD thy God hath been with thee; thou hast lacked nothing" (Deuteronomy 2:7) He is patient on the way around, and He is the One who says turn.

OTHER LESSONS NAMED. L537 teaches the one offering. L549 teaches restoring in the spirit of meekness. L613 teaches testing what we hear. This lesson teaches the circle and the way out.

WEIGHED BY THE WORD. A loop repeats what is false and what is true with the same strength, because it does not listen. So repeating is not proving. The Word gives the better way: test it (1 Thessalonians 5:21), put it in order (1 Corinthians 14:40), restore the one who slipped (Galatians 6:1), and turn when He says turn (Deuteronomy 2:3).

FAITHFUL STEWARDS. The network carries the Word to people who cannot be in the room. Keeping its closet neat is service. "As every man hath received the gift, even so minister the same one to another, as good stewards of the manifold grace of God." (1 Peter 4:10) "Be thou diligent to know the state of thy flocks, and look well to thy herds." (Proverbs 27:23).

TALK ABOUT IT TOGETHER. Parents, ask your children what goes around and around in your house, and read Deuteronomy 2:3 together. Ask your parents or grandparents about a circle they were stuck in and how Yahweh turned them. Read Galatians 6:1 with a friend and talk about how you want to be treated when the mistake is yours.`,
  levels: {
    child: `YE HAVE COMPASSED THIS MOUNTAIN LONG ENOUGH: THE LOOP THAT STOPPED THE CHURCH’S NETWORK.

THE ISSUE. At church one day, all the computers stopped at the same time. No one could send a thing. Nothing was broken! So what was wrong?

WHAT DOES KING JESUS SAY? Have you ever been lost? You walk and walk, and you see the same tree again. King Jesus said, "I am the way, the truth, and the life" (John 14:6) He knows the way out. He also said, "Come unto me" (Matthew 11:28) We can go to Him when we are tired.

WHAT HAPPENED. The church has a box called a switch. Cords go into it. The box sends notes from one computer to the next. A helper was trying to fix something. He put a cord in the wrong hole by mistake. Then the notes went out of the box and came right back in. Out and in. Out and in. They went around like a dog that runs after its tail.

WHY IT ALL STOPPED. Think of a hall at school. Two boys run in a circle in the hall. Then more boys run too. Soon no one can get to class. That is what the notes did. They did not mean to be bad. There were just too many, and they would not stop. This is called a loop. You can make one with a string. Tie the two ends. Now put your finger on it and go. Can you find the end? You can’t. A loop has no end.

ONE CORD HURT THEM ALL. The cord was in one small room. But the whole church felt it. The Bible says, "whether one member suffer, all the members suffer with it" (1 Corinthians 12:26) A member is a part. When your toe hurts, all of you hurts. We are joined, too.

HOW IT GOT FIXED. Mr. Darrell Poe asked, could it be a loop? Brother Clifton went up to look. He found two loops. He took out those cords. Then he turned the boxes off and on. The computers woke up! When you look for what is wrong, try one thing. Then see. Then try the next. The Bible says, "Prove all things; hold fast that which is good" (1 Thessalonians 5:21) Prove means test it.

THE LONG WALK. Long ago Yahweh’s people walked around a mountain for many, many days. They had not trusted Him. Then He told them, "Ye have compassed this mountain long enough: turn you northward" (Deuteronomy 2:3) Compassed means went around. He said, that is enough. Now turn. And He had cared for them the whole time.

BE KIND TO THE ONE WHO SLIPPED. Do you ever spill milk? You did not want to. How do you want Mom to talk to you? The Bible says to "restore such an one in the spirit of meekness" (Galatians 6:1) Restore means help him back up. Meekness means you are gentle. So we do not laugh at the helper. We say, it is okay. Let us fix it. And if you are the one who slipped, tell the truth. Say, I think it was me. Then the fix comes fast.

KEEP IT NEAT. The Bible says, "Let all things be done decently and in order" (1 Corinthians 14:40) In order means each thing is in its place. So now the cords get a tag. A tag tells you where a cord goes. Do your toys have a place, too?

OTHER LOOPS. You hit. He hits. You hit back. That is a loop! Someone has to stop first. You can be the one. Put your hands down. Take a breath. Say, I am done with this. A mean story about a friend can go around, too. You can stop it. Just do not tell it. "where there is no talebearer, the strife ceaseth" (Proverbs 26:20) A talebearer is one who tells tales. Strife is a fight.

JESUS THE LAMB. Long ago men gave a lamb for sin. Then they did it the next day. And the next. It went on and on. Then Jesus came. He is the Lamb of Yahweh. He died for us one time, and He rose. He "sat down on the right hand of God" (Hebrews 10:12) You sit down when the work is done. It is done!

WHY DOES YAHWEH LET US GO AROUND? He wants us to see that we need Him. Then we turn. He does not leave us. "these forty years the LORD thy God hath been with thee" (Deuteronomy 2:7).

WEIGHED BY THE WORD. If we say a thing ten times, is it true? No. We test it. If a friend makes a mistake, do we shame him? No. We help him up.

TALK ABOUT IT TOGETHER. Parents, ask your children to walk in a circle and then to turn when you say turn, and read Deuteronomy 2:3. Ask your parents or grandparents how they stop a fight that goes around and around. Read Galatians 6:1 with a friend and talk about how you can be gentle.`,
    youth: `YE HAVE COMPASSED THIS MOUNTAIN LONG ENOUGH: THE LOOP THAT STOPPED THE CHURCH’S NETWORK.

THE ISSUE. Have you ever had the same fight with the same person about the same thing for the fifth time? The church’s network did something like that, and it knocked every computer offline. What is a loop, and how do you get out?

WHAT DOES KING JESUS SAY? He did not say He would show us a faster lap. He said, "I am the way, the truth, and the life: no man cometh unto the Father, but by me" (John 14:6) He also warned against prayers that are only noise on repeat: "use not vain repetitions, as the heathen do" (Matthew 6:7) Vain means empty.

THE AFTERNOON IT WENT DOWN. It was December 30, the day before the New Year’s Eve service. Somebody was trying to help in the network closet, and a cable got plugged in where it should not have been. By 3:57 the office, the media booth and the internet were gone. So the grownups huddled in Bishop Gwin’s office. What breaks a whole building at once? Mr. Darrell Poe wondered about a loop, and nobody argued. Brother Clifton went up the stairs with one job: look for it. Ten minutes later he had it. Two cables on the top switch were running in circles, so out they came, and both switches got a fresh start. At 4:09 the screens lit up, and the church kept the money it had been ready to spend on new switches.

INSIDE THE SWITCH. Picture a switch as a helper in a room with many doors. Most notes are for one person, so the helper takes them to one door. Some notes say, for everybody. The helper copies those and slides one under every door except the one it came from. Now connect two of those doors with a hallway. The note goes out one door, comes back in the other, and the helper copies it again. And again. Nobody ever stamped the note to say, already seen. In moments the helper is buried, and your real message is stuck at the bottom of the pile. That pileup is called a broadcast storm.

ONE CLOSET, WHOLE BUILDING. "And whether one member suffer, all the members suffer with it" (1 Corinthians 12:26) Paul wrote that about the church, and it is true of anything that is connected. One cable did it. One comment in a group chat can do it, too. "Behold, how great a matter a little fire kindleth!" (James 3:5) Kindleth means sets on fire.

ISRAEL’S LONG LAP. The trip should have taken about eleven days (Deuteronomy 1:2). It took forty years, because the people would not trust Yahweh to bring them in. Finally He said, "Ye have compassed this mountain long enough: turn you northward" (Deuteronomy 2:3) Compassed means walked around. Their circle came from unbelief. The cable was only an accident. But both of them needed the same thing, which was a turn.

FINDING IT. If you yank out every cable, you will never know which one it was. Good troubleshooters change one thing, wait, and watch. When Joshua had to find the trouble in the camp, he went by tribe, then family, then household, then "man by man" (Joshua 7:14) Big to small. And test what you think you know: "Prove all things; hold fast that which is good" (1 Thessalonians 5:21).

TURNING IT OFF AND ON. People joke that this fixes everything. It would not have fixed this. With the cable still in, the storm would have started right back up. Pull the cable first. When we say sorry and change nothing, we are doing the same thing. The Word says mercy is for the one who "confesseth and forsaketh" (Proverbs 28:13) Forsaketh means leaves it behind.

DON’T GUESS. The sound board was missing from the network that day, and the loop looked guilty. But the notes from 3:21, before the crash, showed the board was gone already. "He that answereth a matter before he heareth it, it is folly and shame unto him" (Proverbs 18:13) Check the times before you blame somebody.

ABOUT THE ONE WHO SLIPPED. He was helping. He made a mistake. We are not telling you his name, because it is not a story about him. When someone slips, "restore such an one in the spirit of meekness; considering thyself, lest thou also be tempted" (Galatians 6:1) Next time it could be you holding the cable. If people laugh, the next person will hide it.

SETTING IT UP RIGHT. "Let all things be done decently and in order" (1 Corinthians 14:40) Use one cable between switches. Tag both ends. Take a photo first. Smarter switches can spot a loop and shut one path by themselves, using an idea Radia Perlman came up with in 1985 called spanning tree. It lets every room be reached with no circles anywhere.

LOOPS YOU KNOW. Gossip goes around because each person passes it on. Be the switch that does not copy it: "where there is no talebearer, the strife ceaseth" (Proverbs 26:20) Worry goes around at night. Send it somewhere: "let your requests be made known unto God" (Philippians 4:6) And if you keep ending up in the same trouble with the same friends, ask which cable is still plugged in.

THE LAMB. The priests offered sacrifices every day, and the next day they had to do it again (Hebrews 10:11). Then Jesus, the Lamb of Yahweh, offered Himself. "after he had offered one sacrifice for sins for ever, sat down on the right hand of God" (Hebrews 10:12) One time was enough. You do not have to keep paying for what He already finished.

WHY HE ALLOWS IT. Moses said the wilderness years were "to humble thee, and to prove thee, to know what was in thine heart" (Deuteronomy 8:2) Going around shows you what you keep holding on to. Even then Yahweh fed them and stayed.

OTHER LESSONS. L537 is about the one offering, L549 is about restoring people gently, and L613 is about testing what we hear.

WEIGHED BY THE WORD. Hearing something a hundred times does not make it true. Test it, put things in order, be gentle with the one who slipped, and turn when Yahweh says turn.

TALK ABOUT IT TOGETHER. Parents, ask your kids which argument at home keeps coming back, and read Proverbs 26:20 together. Ask your parents or grandparents what finally got them out of a bad habit. Read Deuteronomy 2:3 with a friend and talk about one turn each of you needs to make this week.`,
    teen: `YE HAVE COMPASSED THIS MOUNTAIN LONG ENOUGH: THE LOOP THAT STOPPED THE CHURCH’S NETWORK.

THE ISSUE. A church network once worked so hard at repeating itself that no message got through. How do you tell motion from progress, and what does it take to break a cycle?

WHAT DOES KING JESUS SAY? Thomas told Him they did not know the way, and He answered with Himself: "I am the way, the truth, and the life: no man cometh unto the Father, but by me" (John 14:6) A way goes somewhere. He also separated prayer from noise, telling us to "use not vain repetitions, as the heathen do: for they think that they shall be heard for their much speaking" (Matthew 6:7) More volume and more laps are not the same as being heard.

THE OUTAGE. On December 30, 2026, with a New Year’s Eve service a day away, a cable in the church’s network closet ended up where it should not have been. Somebody had been trying to help. By 3:57 in the afternoon the office, the booth and the internet had dropped together. In Bishop Gwin’s office the team talked it through, and Darrell Poe asked about a loop. Brother Clifton went upstairs, traced the cables, found two loops on the top switch, removed them and restarted both switches. If he had found nothing, the next step was to buy new switches. At 4:09 a check from inside the building found the internet, the router and the main switch answering every time.

HOW A LOOP WORKS. A switch sends most traffic straight to the device it belongs to. Broadcasts are different. They are addressed to everyone, so the switch copies them out of every port but the one they arrived on. Give those copies a circular path, and each one returns and is copied again. Traffic between networks carries a counter that eventually kills a lost message. Traffic inside a switched network has no counter, so a looped message can live as long as the loop does. The switch also keeps a list of which device is on which port, and in a loop that list is rewritten constantly, because the same device seems to appear in two places at once. Capacity fills up with copies. Real traffic gets thrown away. One computer in the booth had thrown out about 5,700 pieces of traffic by the time it was over, when it had thrown out none that afternoon before.

CONNECTION CUTS BOTH WAYS. The network that lets the booth help the office is the same network that carried the failure to both. "And whether one member suffer, all the members suffer with it; or one member be honoured, all the members rejoice with it" (1 Corinthians 12:26) Nobody in a body gets to have a private problem for long.

IT IS NOT ONLY SMALL PLACES. A major Boston hospital fought repeated network failures for four days in November 2002. CIO magazine traced it to data looping among switches. Staff worked from paper while engineers rebuilt the core. Expertise did not make them immune. It helped them recover.

ISRAEL AT SEIR. Eleven days of road (Deuteronomy 1:2) became forty years, and the cause was not geography. "So we see that they could not enter in because of unbelief" (Hebrews 3:19) As those years came to an end, Yahweh said, "Ye have compassed this mountain long enough: turn you northward" (Deuteronomy 2:3) Be careful with the comparison. The wilderness was a judgment, and the cable was an accident. What they have in common is a path that cannot arrive anywhere until somebody turns.

ISOLATE THE FAULT. Troubleshooting is a discipline of narrowing. Change one thing, wait, observe, and only then change another. Joshua narrowed a whole nation down by tribe, by family, by household, and at last "man by man" (Joshua 7:14) If you change five things and it starts working, you have relief and no knowledge. "Prove all things; hold fast that which is good" (1 Thessalonians 5:21).

A RESTART IS NOT REPENTANCE. Rebooting a switch with the bad cable still in it starts the storm over. People do this. New year, new notebook, new promise, same cable. Mercy is promised to the person who "confesseth and forsaketh" (Proverbs 28:13) Confessing names the loop. Forsaking unplugs it.

EVIDENCE BEFORE BLAME. The sound board was unreachable after the repair, and everyone could have pinned it on the loop. A record from 3:21, over half an hour before the network fell, showed the board already missing. It was a separate fault. Deciding early feels efficient, and the Word calls it "folly and shame" (Proverbs 18:13) Timestamps are a form of honesty.

HOW TO TREAT WHOEVER DID IT. Someone was working on a problem and caused a bigger one. That has happened to everybody who ever fixed anything. The name is left out on purpose. "restore such an one in the spirit of meekness; considering thyself, lest thou also be tempted" (Galatians 6:1) A team that humiliates people gets silence, and silence makes the next outage longer. A team that restores people hears the truth in the first minute.

BUILD IT SO IT HOLDS. "Let all things be done decently and in order" (1 Corinthians 14:40) Keep one path between switches, label both ends, photograph the rack before touching it, and log each change. In 1985 the engineer Radia Perlman designed spanning tree, a method by which switches agree among themselves on a map with no circles and hold extra links in reserve. Basic switches lack it, so discipline has to cover what the equipment cannot.

LOOPS WITHOUT WIRES. Judges runs the same cycle again and again: rebellion, trouble, rescue, and then they "returned, and corrupted themselves more than their fathers" (Judges 2:19) A feed that shows you what made you angry yesterday is a cycle built on purpose. Gossip needs carriers, and "where there is no talebearer, the strife ceaseth" (Proverbs 26:20) Anxiety replays one scene until you hand it over (Philippians 4:6-7). Some cycles, such as an addiction or harm at home, are not yours to break alone. Tell a trusted adult. Asking for help is a turn.

THE LAMB. Sacrifice under the law was a repeating process that could not finish. The priest stood daily, offering what "can never take away sins" (Hebrews 10:11) Jesus, the Lamb of Yahweh, broke the cycle from inside it: "But this man, after he had offered one sacrifice for sins for ever, sat down on the right hand of God" (Hebrews 10:12) Every other priest stood, since the job was never over. He sat.

WHY HE ALLOWS IT. Yahweh could have marched them in on day twelve. Moses explained the years as a test "to know what was in thine heart, whether thou wouldest keep his commandments, or no" (Deuteronomy 8:2) Cycles expose what we trust. And Moses added that they had lacked nothing along the way (Deuteronomy 2:7).

OTHER LESSONS. L537 covers the one offering, L549 covers restoring in meekness, and L613 covers testing what we hear.

WEIGHED BY THE WORD. A loop amplifies whatever enters it, true or false. So popularity and repetition prove nothing. What stands is what has been tested, set in order, and handled with mercy.

TALK ABOUT IT TOGETHER. Parents, ask your children which cycle in your home they would unplug first, and listen before you answer (Proverbs 18:13). Ask your parents or grandparents what they repeated for years before they turned. Read Hebrews 10:11-12 with a friend and talk about what it means that He sat down.`,
    senior: `YE HAVE COMPASSED THIS MOUNTAIN LONG ENOUGH: THE LOOP THAT STOPPED THE CHURCH’S NETWORK.

THE ISSUE. Many of us know the same quarrel, the same worry at two in the morning, the same promise renewed each January. How does one recognize a circle, and how is one delivered from it?

WHAT DOES KING JESUS SAY? He described Himself as a road with a destination: "I am the way, the truth, and the life: no man cometh unto the Father, but by me" (John 14:6) He cautioned against repetition mistaken for devotion (Matthew 6:7), and He addressed the weary directly: "Come unto me, all ye that labour and are heavy laden, and I will give you rest." (Matthew 11:28) Rest, in His mouth, is not the reward for completing another circuit. It is found in coming to Him.

AN ACCOUNT OF THE AFTERNOON. On December 30, 2026, the day before the congregation’s New Year’s Eve service, a cable was connected in the network closet where it did not belong, by somebody who meant to help. By 3:57 the office computers, the booth where the services are sent out, and the internet itself had become unreachable. Those responsible gathered in Bishop Gwin’s office, where Darrell Poe raised the question of a loop, and all agreed on what to try first. Brother Clifton went upstairs, examined the wiring, discovered two loops upon the upper switch, withdrew those cables and restarted the equipment. By 4:09 the network was answering, and the offices reported themselves restored a short while later.

THE MECHANISM IN PLAIN TERMS. Some of us remember the party line, when several households shared a single telephone circuit and one conversation occupied everyone. Consider a switchboard operator instructed to repeat certain announcements to every household except the one that called. Suppose, by accident, two of her lines were joined to each other. The announcement she sends upon one returns upon the other, sounding like a new call, and she faithfully repeats it. Nothing on the announcement tells her she has already heard it. Before long she can attend to nothing else. She has done nothing improper; the wiring has made her faithfulness useless. That is a network loop, and the flood it produces is called a broadcast storm.

THE BODY AFFECTED TOGETHER. The fault lay in one closet, yet every room experienced it. The Apostle’s observation applies: "And whether one member suffer, all the members suffer with it; or one member be honoured, all the members rejoice with it" (1 Corinthians 12:26) Many of us have watched a single careless remark travel through a family for a generation. "Even so the tongue is a little member, and boasteth great things" (James 3:5).

THE LONGER CIRCUIT. Moses recorded that Kadeshbarnea lay eleven days from Horeb (Deuteronomy 1:2), and that Israel required forty years. "Ye have compassed this mountain long enough: turn you northward" (Deuteronomy 2:3) The passage deserves careful handling. Those years were a sentence upon unbelief (Numbers 14:33-34; Hebrews 3:19), whereas our cable represented only an honest error. The resemblance is limited to this: strenuous travel had ceased to be progress, and deliverance arrived as a command to turn. It is worth noticing also to whom He spoke. A new generation was permitted to go where their parents had not, and Moses, advanced in years, was the one who told them so.

PATIENT DISCOVERY. Panic disconnects everything at once and learns nothing from it. Experience removes one cable, waits, and observes. The search for Achan proceeded by tribe, by family, by household and finally "man by man" (Joshua 7:14) and Nehemiah surveyed Jerusalem’s ruined wall personally before proposing its repair (Nehemiah 2:12-16). "Prove all things; hold fast that which is good" (1 Thessalonians 5:21) This is a contribution that older members are well equipped to make: calmness, sequence, and the memory of how the matter was resolved previously.

REMOVAL BEFORE RENEWAL. Restarting the equipment while the offending cable remained would have resumed the storm. Resolutions made without relinquishment behave similarly. "He that covereth his sins shall not prosper: but whoso confesseth and forsaketh them shall have mercy." (Proverbs 28:13) Mercy is attached to confession joined with forsaking.

JUDGMENT WITHHELD UNTIL THE EVIDENCE IS HEARD. The sound board could not be reached following the repair, and the loop was the convenient explanation. A record taken at 3:21, prior to the failure, established that the board had been absent already. "He that answereth a matter before he heareth it, it is folly and shame unto him." (Proverbs 18:13) How many family histories would read differently had someone consulted the dates?

TENDERNESS TOWARD THE ONE WHO ERRED. Whoever held that cable was serving. His identity is withheld deliberately, since the lesson requires his experience and not his embarrassment. "Brethren, if a man be overtaken in a fault, ye which are spiritual, restore such an one in the spirit of meekness; considering thyself, lest thou also be tempted." (Galatians 6:1) The older among us can say to a younger worker what few others can say with equal authority: I have done that myself, and here is what I learned.

ORDER AS AN ACT OF LOVE. "Let all things be done decently and in order" (1 Corinthians 14:40) A single cable between switches, labels at both ends, a photograph beforehand and a written record of each alteration will spare whoever comes after us. More capable equipment includes a safeguard called spanning tree, devised by the engineer Radia Perlman in 1985, which arranges every connection into a pattern without circles. The same principle governs household papers, medicine lists and account information. Written plainly, they permit another person to help (Habakkuk 2:2).

CIRCLES WE HAVE KNOWN. Judges recounts a nation delivered repeatedly, and repeatedly returning to its former ways (Judges 2:18-19). Estrangement may circle in this manner, each side awaiting the other’s telephone call. Rumor perishes when it is not carried: "where there is no talebearer, the strife ceaseth" (Proverbs 26:20) Regret revisits the same evening decades afterward. For that the Word prescribes neither denial nor rehearsal but prayer with thanksgiving, and a peace which "shall keep your hearts and minds through Christ Jesus" (Philippians 4:7).

THE LAMB. For centuries the priests remained standing, because their labor could not be completed. "And every priest standeth daily ministering and offering oftentimes the same sacrifices, which can never take away sins:" (Hebrews 10:11) Then the Eternal Son of Yahweh, the Lamb, presented Himself. "But this man, after he had offered one sacrifice for sins for ever, sat down on the right hand of God;" (Hebrews 10:12) "For by one offering he hath perfected for ever them that are sanctified" (Hebrews 10:14) Whoever has spent years attempting to compensate for an old sin may lay down that work. It was completed by Another, and it was completed once.

WHY HE ALLOWS IT. Looking backward, Moses did not call the wilderness wasted. Yahweh had led them there "to humble thee, and to prove thee, to know what was in thine heart" (Deuteronomy 8:2) and had accompanied them throughout: "these forty years the LORD thy God hath been with thee; thou hast lacked nothing" (Deuteronomy 2:7) He may permit the circuit to continue until we understand our need of Him. He does not abandon us upon it.

RELATED LESSONS. L537 considers the one offering, L549 considers restoration in meekness, and L613 considers testing what we hear.

WEIGHED BY THE WORD. Repetition lends familiarity, and familiarity is easily mistaken for truth. The Word requires testing, order, gentleness toward the fallen, and obedience when Yahweh says that we have gone around long enough.

TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren to help you label one set of cords or papers this week, and read 1 Corinthians 14:40 while you work. Ask your parents, if they are living, or an elder of the church, when Yahweh told them it had been long enough. Read Deuteronomy 2:1-7 with a friend and talk about one circle each of you is ready to leave.`,
  },
  quiz: {
    questions: [
      {
        q: `What did Yahweh tell Israel after they had gone around mount Seir many days?`,
        options: [`Go around once more`, `Ye have compassed this mountain long enough`, `Return to Egypt`],
        answer: 1,
        explain: `"Ye have compassed this mountain long enough: turn you northward." (Deuteronomy 2:3) Compassed means went around. Then He told them which way to turn.`,
      },
      {
        q: `Why does a loop fill up a network?`,
        options: [`The same messages are copied around and around and never stop`, `The cable is too long`, `The computers are old`],
        answer: 0,
        explain: `The switch copies a message for everybody each time it comes back. "it whirleth about continually" (Ecclesiastes 1:6)`,
      },
      {
        q: `What did King Jesus say He is?`,
        options: [`One way among many`, `A teacher of ways`, `The way, the truth, and the life`],
        answer: 2,
        explain: `"Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me." (John 14:6) A circle has no way out of it. He is the way.`,
      },
      {
        q: `One cable was in one closet. Why did the whole church feel it?`,
        options: [`Every room had its own loop`, `They all share one network`, `The power went out`],
        answer: 1,
        explain: `"And whether one member suffer, all the members suffer with it; or one member be honoured, all the members rejoice with it." (1 Corinthians 12:26) What is joined is hurt together and helped together.`,
      },
      {
        q: `What is the best way to find a loop?`,
        options: [`Unplug one cable, wait, and look`, `Unplug everything at once`, `Buy a new switch`],
        answer: 0,
        explain: `"Prove all things; hold fast that which is good." (1 Thessalonians 5:21) Change one thing at a time and you learn which one it was.`,
      },
      {
        q: `Why would restarting the switch not have been enough by itself?`,
        options: [`Switches cannot be restarted`, `It takes a full day`, `The bad cable would still be plugged in`],
        answer: 2,
        explain: `"He that covereth his sins shall not prosper: but whoso confesseth and forsaketh them shall have mercy." (Proverbs 28:13) Name it, and leave it. Then start again.`,
      },
      {
        q: `The sound board was missing too. How did we learn the loop was not the cause?`,
        options: [`Somebody guessed`, `A record from before the trouble showed it was already missing`, `The board was new`],
        answer: 1,
        explain: `"He that answereth a matter before he heareth it, it is folly and shame unto him." (Proverbs 18:13) Look at the times before you decide.`,
      },
      {
        q: `How are we told to treat a brother overtaken in a fault?`,
        options: [`Restore him in the spirit of meekness`, `Tell everyone his name`, `Send him away`],
        answer: 0,
        explain: `"Brethren, if a man be overtaken in a fault, ye which are spiritual, restore such an one in the spirit of meekness; considering thyself, lest thou also be tempted." (Galatians 6:1) A team that restores people hears the truth sooner.`,
      },
      {
        q: `What happens to strife where there is no talebearer?`,
        options: [`It grows`, `It moves to another house`, `It ceases`],
        answer: 2,
        explain: `"Where no wood is, there the fire goeth out: so where there is no talebearer, the strife ceaseth." (Proverbs 26:20) A rumor is a loop, and you can be the one who does not pass it on.`,
      },
      {
        q: `How many times did Christ offer Himself for sins?`,
        options: [`Every year`, `Once`, `Every day`],
        answer: 1,
        explain: `"But this man, after he had offered one sacrifice for sins for ever, sat down on the right hand of God;" (Hebrews 10:12) The priests stood because the work was never done. He sat down.`,
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      `Act the loop out before you explain it. Stand people in a ring, pass a slip that says, for everybody, and have each one copy it and pass it on. Then try to send one real message across. Take one person out of the ring and let the room feel the quiet (1 Corinthians 12:26).`,
      `Handle Deuteronomy 2:3 in its place. The forty years were a judgment for unbelief (Numbers 14:33-34; Hebrews 3:19), and the cable was an honest mistake. The shared point is the turn. Say too that Achan was found because of sin (Joshua 7); only the way of searching is borrowed.`,
      `If somebody asks who put the cable in, say it does not matter, and do not let the room guess. Teach restoring in meekness (Galatians 6:1). If someone speaks of a cycle of addiction or harm at home, stop, listen, and connect them with help that day. Close on the Lamb who was offered once (Hebrews 10:12).`,
    ],
    howToRun: `About 40 minutes: 5 on the issue and what King Jesus says, 10 on acting out the loop and what happened, 10 on the mountain, finding the fault and removing it, 10 on mercy for a mistake, order and the loops without wires, and 5 on the Lamb and the closing conversation.`,
    discussionPrompts: [
      `What is the difference between being busy and getting somewhere?`,
      `When you made a mistake that hurt everybody, what did you need to hear?`,
      `Which cable is still plugged in?`,
    ],
  },
};
