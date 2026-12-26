#!/usr/bin/env python3
"""
lesson_king.py -- THE ISSUE, then WHAT DOES KING JESUS SAY? (DR-2382, DR-2414).

Darrell 2026-12-25: "what does the King Jesus Say?" Every lesson opens with the
issue in a sentence or two and then His own words on it, before any report.

THE MODEL NEVER QUOTES HIM. It picks a number from the list below, and code puts
the words there. Our Bible files do not mark who is speaking, so a model left to
choose from the Gospels could credit Him with another's words. Each line here was
cut from the King James file and read: only what He said, with the words around
it ("he said unto them") left out. test_lesson_king.py holds every one to the
file. When none of them speaks to the issue the model says 0, and the lesson says
plainly that no saying of His on it is written and gives the verse it stands on.
"""

ISSUE = "THE ISSUE."
KING = "WHAT DOES KING JESUS SAY?"
NO_SAYING = "No saying of His on this is written."
READERS = ("lesson", "child", "youth", "teen", "senior")
ISSUE_WORDS = 40

# (what it speaks to, where it is, His words)
SAYINGS = (
    (
        "loving God first",
        "Matthew 22:37",
        "Thou shalt love the Lord thy God with all thy heart, and with all thy soul, and with all thy mind.",
    ),
    (
        "loving your neighbour",
        "Matthew 22:39",
        "Thou shalt love thy neighbour as thyself.",
    ),
    (
        "loving one another",
        "John 13:34",
        "A new commandment I give unto you, That ye love one another; as I have loved you, that ye also love one another.",
    ),
    (
        "love shows whose we are",
        "John 13:35",
        "By this shall all men know that ye are my disciples, if ye have love one to another.",
    ),
    (
        "loving an enemy",
        "Matthew 5:44",
        "But I say unto you, Love your enemies, bless them that curse you, do good to them that hate you, and pray for them which despitefully use you, and persecute you;",
    ),
    (
        "treating people the way you want to be treated",
        "Matthew 7:12",
        "Therefore all things whatsoever ye would that men should do to you, do ye even so to them: for this is the law and the prophets.",
    ),
    (
        "judging fairly, not by looks",
        "John 7:24",
        "Judge not according to the appearance, but judge righteous judgment.",
    ),
    ("judging others", "Matthew 7:1", "Judge not, that ye be not judged."),
    (
        "seeing your own fault first",
        "Matthew 7:3",
        "And why beholdest thou the mote that is in thy brother’s eye, but considerest not the beam that is in thine own eye?",
    ),
    ("mercy", "Matthew 5:7", "Blessed are the merciful: for they shall obtain mercy."),
    (
        "forgiving others",
        "Matthew 6:14",
        "For if ye forgive men their trespasses, your heavenly Father will also forgive you:",
    ),
    (
        "making it right with a brother",
        "Matthew 5:24",
        "Leave there thy gift before the altar, and go thy way; first be reconciled to thy brother, and then come and offer thy gift.",
    ),
    (
        "making peace",
        "Matthew 5:9",
        "Blessed are the peacemakers: for they shall be called the children of God.",
    ),
    (
        "a wrong done between two people",
        "Matthew 18:15",
        "Moreover if thy brother shall trespass against thee, go and tell him his fault between thee and him alone: if he shall hear thee, thou hast gained thy brother.",
    ),
    (
        "hunger for what is right",
        "Matthew 5:6",
        "Blessed are they which do hunger and thirst after righteousness: for they shall be filled.",
    ),
    (
        "being hated or lied about",
        "Matthew 5:11",
        "Blessed are ye, when men shall revile you, and persecute you, and shall say all manner of evil against you falsely, for my sake.",
    ),
    (
        "grief and mourning",
        "Matthew 5:4",
        "Blessed are they that mourn: for they shall be comforted.",
    ),
    (
        "being meek",
        "Matthew 5:5",
        "Blessed are the meek: for they shall inherit the earth.",
    ),
    (
        "being humble before God",
        "Matthew 5:3",
        "Blessed are the poor in spirit: for theirs is the kingdom of heaven.",
    ),
    (
        "a clean heart",
        "Matthew 5:8",
        "Blessed are the pure in heart: for they shall see God.",
    ),
    (
        "being a light",
        "Matthew 5:16",
        "Let your light so shine before men, that they may see your good works, and glorify your Father which is in heaven.",
    ),
    (
        "being salt in the world",
        "Matthew 5:13",
        "Ye are the salt of the earth: but if the salt have lost his savour, wherewith shall it be salted? it is thenceforth good for nothing, but to be cast out, and to be trodden under foot of men.",
    ),
    (
        "keeping your word, plain speech",
        "Matthew 5:37",
        "But let your communication be, Yea, yea; Nay, nay: for whatsoever is more than these cometh of evil.",
    ),
    (
        "words and speech",
        "Matthew 12:36",
        "But I say unto you, That every idle word that men shall speak, they shall give account thereof in the day of judgment.",
    ),
    (
        "speaking from the heart",
        "Luke 6:45",
        "A good man out of the good treasure of his heart bringeth forth that which is good; and an evil man out of the evil treasure of his heart bringeth forth that which is evil: for of the abundance of the heart his mouth speaketh.",
    ),
    (
        "where evil comes from",
        "Mark 7:20",
        "That which cometh out of the man, that defileth the man.",
    ),
    (
        "lust and what the eyes want",
        "Matthew 5:28",
        "But I say unto you, That whosoever looketh on a woman to lust after her hath committed adultery with her already in his heart.",
    ),
    (
        "marriage",
        "Matthew 19:6",
        "Wherefore they are no more twain, but one flesh. What therefore God hath joined together, let not man put asunder.",
    ),
    (
        "children",
        "Matthew 19:14",
        "Suffer little children, and forbid them not, to come unto me: for of such is the kingdom of heaven.",
    ),
    (
        "harming a child",
        "Matthew 18:6",
        "But whoso shall offend one of these little ones which believe in me, it were better for him that a millstone were hanged about his neck, and that he were drowned in the depth of the sea.",
    ),
    (
        "honouring father and mother",
        "Matthew 15:4",
        "For God commanded, saying, Honour thy father and mother: and, He that curseth father or mother, let him die the death.",
    ),
    (
        "giving in secret",
        "Matthew 6:3",
        "But when thou doest alms, let not thy left hand know what thy right hand doeth:",
    ),
    (
        "giving to others",
        "Luke 6:38",
        "Give, and it shall be given unto you; good measure, pressed down, and shaken together, and running over, shall men give into your bosom. For with the same measure that ye mete withal it shall be measured to you again.",
    ),
    (
        "a widow's small gift",
        "Mark 12:43",
        "Verily I say unto you, That this poor widow hath cast more in, than all they which have cast into the treasury:",
    ),
    (
        "money as a master",
        "Matthew 6:24",
        "No man can serve two masters: for either he will hate the one, and love the other; or else he will hold to the one, and despise the other. Ye cannot serve God and mammon.",
    ),
    (
        "greed and possessions",
        "Luke 12:15",
        "Take heed, and beware of covetousness: for a man’s life consisteth not in the abundance of the things which he possesseth.",
    ),
    (
        "treasure and what we save for",
        "Matthew 6:20",
        "But lay up for yourselves treasures in heaven, where neither moth nor rust doth corrupt, and where thieves do not break through nor steal:",
    ),
    (
        "where the heart is",
        "Matthew 6:21",
        "For where your treasure is, there will your heart be also.",
    ),
    (
        "gaining the world and losing the soul",
        "Mark 8:36",
        "For what shall it profit a man, if he shall gain the whole world, and lose his own soul?",
    ),
    (
        "riches",
        "Mark 10:24",
        "Children, how hard is it for them that trust in riches to enter into the kingdom of God!",
    ),
    (
        "paying what is owed to rulers",
        "Matthew 22:21",
        "Render therefore unto Caesar the things which are Caesar’s; and unto God the things that are God’s.",
    ),
    (
        "worry about food and clothes",
        "Matthew 6:25",
        "Therefore I say unto you, Take no thought for your life, what ye shall eat, or what ye shall drink; nor yet for your body, what ye shall put on. Is not the life more than meat, and the body than raiment?",
    ),
    (
        "worry about tomorrow",
        "Matthew 6:34",
        "Take therefore no thought for the morrow: for the morrow shall take thought for the things of itself. Sufficient unto the day is the evil thereof.",
    ),
    (
        "putting the kingdom first",
        "Matthew 6:33",
        "But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.",
    ),
    (
        "planning and counting the cost",
        "Luke 14:28",
        "For which of you, intending to build a tower, sitteth not down first, and counteth the cost, whether he have sufficient to finish it?",
    ),
    (
        "building on a firm foundation",
        "Matthew 7:24",
        "Therefore whosoever heareth these sayings of mine, and doeth them, I will liken him unto a wise man, which built his house upon a rock:",
    ),
    (
        "faithful in small things",
        "Luke 16:10",
        "He that is faithful in that which is least is faithful also in much: and he that is unjust in the least is unjust also in much.",
    ),
    (
        "good work rewarded",
        "Matthew 25:21",
        "Well done, thou good and faithful servant: thou hast been faithful over a few things, I will make thee ruler over many things: enter thou into the joy of thy lord.",
    ),
    (
        "much given, much required",
        "Luke 12:48",
        "For unto whomsoever much is given, of him shall be much required: and to whom men have committed much, of him they will ask the more.",
    ),
    (
        "working while there is time",
        "John 9:4",
        "I must work the works of him that sent me, while it is day: the night cometh, when no man can work.",
    ),
    (
        "a labourer's pay",
        "Luke 10:7",
        "And in the same house remain, eating and drinking such things as they give: for the labourer is worthy of his hire. Go not from house to house.",
    ),
    (
        "being a servant and leading",
        "Mark 10:43",
        "But so shall it not be among you: but whosoever will be great among you, shall be your minister:",
    ),
    (
        "the Son of man came to serve",
        "Mark 10:45",
        "For even the Son of man came not to be ministered unto, but to minister, and to give his life a ransom for many.",
    ),
    (
        "washing one another's feet",
        "John 13:14",
        "If I then, your Lord and Master, have washed your feet; ye also ought to wash one another’s feet.",
    ),
    (
        "exalting yourself",
        "Luke 14:11",
        "For whosoever exalteth himself shall be abased; and he that humbleth himself shall be exalted.",
    ),
    (
        "doing good to be seen",
        "Matthew 6:1",
        "Take heed that ye do not your alms before men, to be seen of them: otherwise ye have no reward of your Father which is in heaven.",
    ),
    (
        "hypocrites",
        "Matthew 23:28",
        "Even so ye also outwardly appear righteous unto men, but within ye are full of hypocrisy and iniquity.",
    ),
    (
        "burdens laid on people",
        "Matthew 23:4",
        "For they bind heavy burdens and grievous to be borne, and lay them on men’s shoulders; but they themselves will not move them with one of their fingers.",
    ),
    (
        "justice left undone",
        "Matthew 23:23",
        "Woe unto you, scribes and Pharisees, hypocrites! for ye pay tithe of mint and anise and cummin, and have omitted the weightier matters of the law, judgment, mercy, and faith: these ought ye to have done, and not to leave the other undone.",
    ),
    (
        "helping the hungry, the stranger and the sick",
        "Matthew 25:35",
        "For I was an hungred, and ye gave me meat: I was thirsty, and ye gave me drink: I was a stranger, and ye took me in:",
    ),
    (
        "what is done to the least",
        "Matthew 25:40",
        "Verily I say unto you, Inasmuch as ye have done it unto one of the least of these my brethren, ye have done it unto me.",
    ),
    (
        "setting captives free, the poor and the broken",
        "Luke 4:18",
        "The Spirit of the Lord is upon me, because he hath anointed me to preach the gospel to the poor; he hath sent me to heal the brokenhearted, to preach deliverance to the captives, and recovering of sight to the blind, to set at liberty them that are bruised,",
    ),
    (
        "the sick need a physician",
        "Mark 2:17",
        "They that are whole have no need of the physician, but they that are sick: I came not to call the righteous, but sinners to repentance.",
    ),
    (
        "healing and faith",
        "Mark 5:34",
        "Daughter, thy faith hath made thee whole; go in peace, and be whole of thy plague.",
    ),
    (
        "rest for the weary",
        "Matthew 11:28",
        "Come unto me, all ye that labour and are heavy laden, and I will give you rest.",
    ),
    (
        "learning from Him",
        "Matthew 11:29",
        "Take my yoke upon you, and learn of me; for I am meek and lowly in heart: and ye shall find rest unto your souls.",
    ),
    (
        "stopping to rest",
        "Mark 6:31",
        "Come ye yourselves apart into a desert place, and rest a while",
    ),
    (
        "the sabbath made for man",
        "Mark 2:27",
        "The sabbath was made for man, and not man for the sabbath:",
    ),
    (
        "fear",
        "Luke 12:32",
        "Fear not, little flock; for it is your Father’s good pleasure to give you the kingdom.",
    ),
    (
        "fear of people",
        "Matthew 10:28",
        "And fear not them which kill the body, but are not able to kill the soul: but rather fear him which is able to destroy both soul and body in hell.",
    ),
    (
        "trouble in the world and His peace",
        "John 16:33",
        "These things I have spoken unto you, that in me ye might have peace. In the world ye shall have tribulation: but be of good cheer; I have overcome the world.",
    ),
    (
        "peace that is not the world's",
        "John 14:27",
        "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.",
    ),
    (
        "a troubled heart",
        "John 14:1",
        "Let not your heart be troubled: ye believe in God, believe also in me.",
    ),
    ("faith in God", "Mark 11:22", "Have faith in God."),
    (
        "small faith",
        "Matthew 17:20",
        "If ye have faith as a grain of mustard seed, ye shall say unto this mountain, Remove hence to yonder place; and it shall remove; and nothing shall be impossible unto you.",
    ),
    (
        "nothing impossible with God",
        "Matthew 19:26",
        "With men this is impossible; but with God all things are possible.",
    ),
    (
        "believing",
        "Mark 9:23",
        "If thou canst believe, all things are possible to him that believeth.",
    ),
    (
        "doubting until you see",
        "John 20:29",
        "Thomas, because thou hast seen me, thou hast believed: blessed are they that have not seen, and yet have believed.",
    ),
    (
        "asking in prayer",
        "Matthew 7:7",
        "Ask, and it shall be given you; seek, and ye shall find; knock, and it shall be opened unto you:",
    ),
    (
        "how to pray",
        "Matthew 6:9",
        "After this manner therefore pray ye: Our Father which art in heaven, Hallowed be thy name.",
    ),
    (
        "praying without show",
        "Matthew 6:6",
        "But thou, when thou prayest, enter into thy closet, and when thou hast shut thy door, pray to thy Father which is in secret; and thy Father which seeth in secret shall reward thee openly.",
    ),
    (
        "praying and not falling into temptation",
        "Matthew 26:41",
        "Watch and pray, that ye enter not into temptation: the spirit indeed is willing, but the flesh is weak.",
    ),
    (
        "the Father's will above ours",
        "Luke 22:42",
        "Father, if thou be willing, remove this cup from me: nevertheless not my will, but thine, be done.",
    ),
    (
        "truth that sets free",
        "John 8:32",
        "And ye shall know the truth, and the truth shall make you free.",
    ),
    (
        "the Word is truth",
        "John 17:17",
        "Sanctify them through thy truth: thy word is truth.",
    ),
    (
        "knowing Him and staying in His word",
        "John 8:31",
        "If ye continue in my word, then are ye my disciples indeed;",
    ),
    (
        "hearing and doing",
        "Luke 11:28",
        "Yea rather, blessed are they that hear the word of God, and keep it.",
    ),
    (
        "not living by bread alone",
        "Matthew 4:4",
        "It is written, Man shall not live by bread alone, but by every word that proceedeth out of the mouth of God.",
    ),
    (
        "His words never pass away",
        "Matthew 24:35",
        "Heaven and earth shall pass away, but my words shall not pass away.",
    ),
    (
        "searching the scriptures",
        "John 5:39",
        "Search the scriptures; for in them ye think ye have eternal life: and they are they which testify of me.",
    ),
    (
        "adding tradition over God's command",
        "Mark 7:9",
        "Full well ye reject the commandment of God, that ye may keep your own tradition.",
    ),
    (
        "false prophets and teachers",
        "Matthew 7:15",
        "Beware of false prophets, which come to you in sheep’s clothing, but inwardly they are ravening wolves.",
    ),
    (
        "known by their fruits",
        "Matthew 7:16",
        "Ye shall know them by their fruits. Do men gather grapes of thorns, or figs of thistles?",
    ),
    ("being deceived", "Matthew 24:4", "Take heed that no man deceive you."),
    (
        "wars and rumours of wars",
        "Matthew 24:6",
        "And ye shall hear of wars and rumours of wars: see that ye be not troubled: for all these things must come to pass, but the end is not yet.",
    ),
    (
        "no man knows the day",
        "Matthew 24:36",
        "But of that day and hour knoweth no man, no, not the angels of heaven, but my Father only.",
    ),
    (
        "watching and being ready",
        "Matthew 24:42",
        "Watch therefore: for ye know not what hour your Lord doth come.",
    ),
    (
        "nothing stays hidden",
        "Luke 12:2",
        "For there is nothing covered, that shall not be revealed; neither hid, that shall not be known.",
    ),
    (
        "light and what is done in darkness",
        "John 3:20",
        "For every one that doeth evil hateth the light, neither cometh to the light, lest his deeds should be reproved.",
    ),
    (
        "being wise and harmless",
        "Matthew 10:16",
        "Behold, I send you forth as sheep in the midst of wolves: be ye therefore wise as serpents, and harmless as doves.",
    ),
    (
        "the way, the truth and the life",
        "John 14:6",
        "I am the way, the truth, and the life: no man cometh unto the Father, but by me.",
    ),
    (
        "life more abundant, and the thief",
        "John 10:10",
        "The thief cometh not, but for to steal, and to kill, and to destroy: I am come that they might have life, and that they might have it more abundantly.",
    ),
    (
        "the good shepherd",
        "John 10:11",
        "I am the good shepherd: the good shepherd giveth his life for the sheep.",
    ),
    (
        "being born again",
        "John 3:3",
        "Verily, verily, I say unto thee, Except a man be born again, he cannot see the kingdom of God.",
    ),
    (
        "God's love and everlasting life",
        "John 3:16",
        "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
    ),
    (
        "He came to save, not condemn",
        "John 3:17",
        "For God sent not his Son into the world to condemn the world; but that the world through him might be saved.",
    ),
    (
        "the resurrection and the life",
        "John 11:25",
        "I am the resurrection, and the life: he that believeth in me, though he were dead, yet shall he live:",
    ),
    (
        "abiding in Him",
        "John 15:5",
        "I am the vine, ye are the branches: He that abideth in me, and I in him, the same bringeth forth much fruit: for without me ye can do nothing.",
    ),
    (
        "friends of His",
        "John 15:13",
        "Greater love hath no man than this, that a man lay down his life for his friends.",
    ),
    (
        "the light of the world",
        "John 8:12",
        "I am the light of the world: he that followeth me shall not walk in darkness, but shall have the light of life.",
    ),
    (
        "the bread of life",
        "John 6:35",
        "I am the bread of life: he that cometh to me shall never hunger; and he that believeth on me shall never thirst.",
    ),
    (
        "seeking and saving the lost",
        "Luke 19:10",
        "For the Son of man is come to seek and to save that which was lost.",
    ),
    (
        "one sinner who repents",
        "Luke 15:7",
        "I say unto you, that likewise joy shall be in heaven over one sinner that repenteth, more than over ninety and nine just persons, which need no repentance.",
    ),
    (
        "repenting",
        "Mark 1:15",
        "The time is fulfilled, and the kingdom of God is at hand: repent ye, and believe the gospel.",
    ),
    (
        "going and sinning no more",
        "John 8:11",
        "Neither do I condemn thee: go, and sin no more.",
    ),
    (
        "taking up the cross",
        "Luke 9:23",
        "If any man will come after me, let him deny himself, and take up his cross daily, and follow me.",
    ),
    (
        "not looking back",
        "Luke 9:62",
        "No man, having put his hand to the plough, and looking back, is fit for the kingdom of God.",
    ),
    (
        "the narrow gate",
        "Matthew 7:13",
        "Enter ye in at the strait gate: for wide is the gate, and broad is the way, that leadeth to destruction, and many there be which go in thereat:",
    ),
    (
        "the great harvest and few workers",
        "Matthew 9:37",
        "The harvest truly is plenteous, but the labourers are few;",
    ),
    (
        "teaching all nations",
        "Matthew 28:19",
        "Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost:",
    ),
    (
        "always with us",
        "Matthew 28:20",
        "Teaching them to observe all things whatsoever I have commanded you: and, lo, I am with you alway, even unto the end of the world.",
    ),
    (
        "the Holy Ghost and His power",
        "Acts 1:8",
        "But ye shall receive power, after that the Holy Ghost is come upon you: and ye shall be witnesses unto me both in Jerusalem, and in all Judaea, and in Samaria, and unto the uttermost part of the earth.",
    ),
    (
        "it is better to give",
        "Acts 20:35",
        "It is more blessed to give than to receive.",
    ),
    (
        "grace enough in weakness",
        "2 Corinthians 12:9",
        "My grace is sufficient for thee: for my strength is made perfect in weakness.",
    ),
    (
        "remembering Him at the table",
        "1 Corinthians 11:24",
        "Take, eat: this is my body, which is broken for you: this do in remembrance of me.",
    ),
    (
        "the first and the last",
        "Revelation 22:13",
        "I am Alpha and Omega, the beginning and the end, the first and the last.",
    ),
    (
        "standing at the door",
        "Revelation 3:20",
        "Behold, I stand at the door, and knock: if any man hear my voice, and open the door, I will come in to him, and will sup with him, and he with me.",
    ),
    (
        "faithful unto death",
        "Revelation 2:10",
        "Fear none of those things which thou shalt suffer: behold, the devil shall cast some of you into prison, that ye may be tried; and ye shall have tribulation ten days: be thou faithful unto death, and I will give thee a crown of life.",
    ),
    (
        "being one",
        "John 17:21",
        "That they all may be one; as thou, Father, art in me, and I in thee, that they also may be one in us: that the world may believe that thou hast sent me.",
    ),
    (
        "many mansions, heaven",
        "John 14:2",
        "In my Father’s house are many mansions: if it were not so, I would have told you. I go to prepare a place for you.",
    ),
    (
        "stones cast at others",
        "John 8:7",
        "He that is without sin among you, let him first cast a stone at her.",
    ),
    (
        "a house divided",
        "Mark 3:25",
        "And if a house be divided against itself, that house cannot stand.",
    ),
    (
        "new wine and old bottles",
        "Mark 2:22",
        "And no man putteth new wine into old bottles: else the new wine doth burst the bottles, and the wine is spilled, and the bottles will be marred: but new wine must be put into new bottles.",
    ),
    (
        "a prophet at home",
        "Mark 6:4",
        "A prophet is not without honour, but in his own country, and among his own kin, and in his own house.",
    ),
    (
        "worship in spirit and truth",
        "John 4:24",
        "God is a Spirit: and they that worship him must worship him in spirit and in truth.",
    ),
    (
        "rejoicing over names in heaven, not power",
        "Luke 10:20",
        "Notwithstanding in this rejoice not, that the spirits are subject unto you; but rather rejoice, because your names are written in heaven.",
    ),
    (
        "stewardship of what is another's",
        "Luke 16:12",
        "And if ye have not been faithful in that which is another man’s, who shall give you that which is your own?",
    ),
    (
        "caring for one soul that is lost",
        "Matthew 18:12",
        "How think ye? if a man have an hundred sheep, and one of them be gone astray, doth he not leave the ninety and nine, and goeth into the mountains, and seeketh that which is gone astray?",
    ),
    (
        "prayer for those who hurt us",
        "Luke 23:34",
        "Father, forgive them; for they know not what they do.",
    ),
    (
        "one thing needful, being too busy",
        "Luke 10:42",
        "But one thing is needful: and Mary hath chosen that good part, which shall not be taken away from her.",
    ),
    ("keeping His commandments", "John 14:15", "If ye love me, keep my commandments."),
)


def king_prompt(outline, how):
    return "\n\n".join(
        [
            "TASK: THE ISSUE AND THE KING for the lesson '{}', as ONE JSON object and nothing else.".format(
                outline["title"]
            ),
            "THE MOVEMENTS\n"
            + "\n".join(
                "- {}: {}".format(m["title"], m["point"]) for m in outline["movements"]
            ),
            "WHAT KING JESUS SAID, BY NUMBER\n"
            + "\n".join(f"{i}. {on}" for i, (on, _, _) in enumerate(SAYINGS, 1)),
            '{"saying": 0, '
            + ", ".join(f'"{r}": {{"issue": "...", "plain": "..."}}' for r in READERS)
            + "}",
            "saying: the ONE number above that speaks most directly to what this lesson is about. Write 0 only when none "
            "of them does. Never write His words yourself; the builder puts them there.\n"
            f"issue: what is wrong, hard or asked, in one or two plain sentences, at most {ISSUE_WORDS - 8} words. Name the "
            "matter itself, not the lesson.\n"
            "plain: one sentence of at most 25 words saying what His words ask of this reader about it. Add nothing He "
            "did not say.\n"
            "Each reader is told in different words: lesson is for an adult.\n" + how,
        ]
    )


def king_of(obj, problems):
    """(the choice and its ten sentences, the faults). `problems` is the shared text check."""
    if not isinstance(obj, dict):
        return None, ["not an object"]
    n = obj.get("saying")
    if isinstance(n, bool) or not isinstance(n, int) or not 0 <= n <= len(SAYINGS):
        return None, [f"saying must be a number from 0 to {len(SAYINGS)}"]
    out, p = {"saying": n}, []
    for r in READERS:
        got = obj.get(r)
        if not isinstance(got, dict) or not all(
            isinstance(got.get(k), str) and got[k].strip() for k in ("issue", "plain")
        ):
            return None, [f"{r} needs an issue and a plain sentence"]
        out[r] = {k: " ".join(got[k].split()) for k in ("issue", "plain")}
        p += [
            f"{r} issue: {x}" for x in problems(out[r]["issue"], lo=4, hi=ISSUE_WORDS)
        ]
        p += [f"{r} plain: {x}" for x in problems(out[r]["plain"], lo=3, hi=35)]
    return out, p


def king_paragraphs(king, reader, say, stand):
    """The two paragraphs after the title. `say` cleans our words; `stand` is the quoted verse the lesson stands on."""
    told, n = king[reader], king["saying"]
    issue = " ".join((say(told["issue"]) or told["issue"]).split()[:ISSUE_WORDS])
    if not n:
        return [
            f"{ISSUE} {issue}",
            f"{KING} {NO_SAYING} The Word speaks to it here: {stand}",
        ]
    _, ref, span = SAYINGS[n - 1]
    return [
        f"{ISSUE} {issue}",
        f'{KING} "{span}" ({ref}) {say(told["plain"]) or told["plain"]}',
    ]
