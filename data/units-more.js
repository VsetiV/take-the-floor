/* More for the units (data/units.js): four extra speaking questions per unit and the final task.
   q: [question, seconds, IELTS Speaking part or 0]; they go from a personal answer to an argument. The first question is speak.q in units.js.
   t: the final task. type: "speak" (said aloud), "interpret" (Russian → English aloud) or "write";
      limit = seconds, words = [min, max] for writing, points = a plan, a = a sample answer shown only after the attempt.
   All texts are original. */
window.TTF = window.TTF || {};
TTF.unitMore = {
/* ===================== B1 ===================== */
u01: { q: [
  ["What do you usually do in your spare time? How did you get into it?", 45, 1],
  ["Tell me about one subject you are good at and one that is hard for you. Why?", 45, 1],
  ["What makes a good group mate or flatmate?", 45, 0],
  ["Is it better to choose a degree you love or a degree that leads to a good job? Give two reasons.", 60, 3]],
 t: { type: "speak", limit: 60, prompt: "It is your first seminar in a new group. Introduce yourself.", points: ["your name and where you come from", "what you study and why", "one thing you are keen on", "one goal for this year"],
  a: "Hi, everyone. I'm Alex and I come from Kazan. I'm a first-year student and I'm studying politics, because I want to understand how decisions are made. In my spare time I'm really into basketball; I play twice a week. This year I'd like to improve my spoken English and give at least two talks in class. Nice to meet you all." } },
u02: { q: [
  ["Are you an early bird or a night owl? How does it affect your studies?", 45, 1],
  ["What did you use to do every day as a child that you don't do any more?", 45, 1],
  ["Which part of your day would you like to change, and what stops you?", 60, 0],
  ["Should universities start classes later in the morning? Why, or why not?", 60, 3]],
 t: { type: "speak", limit: 60, prompt: "A friend from abroad is going to spend a week with you. Explain what your weekdays look like.", points: ["when you get up and leave home", "what you usually and hardly ever do", "how your routine used to be different", "when you are free to meet"],
  a: "On weekdays I usually get up at seven and leave home at eight, because I commute for almost an hour. I have classes until three, and then I often stay in the library. I hardly ever have a proper lunch. I used to go to the gym in the evenings, but now I'm always in a hurry, so I work out at weekends. I'm normally free after six, so let's meet then." } },
u03: { q: [
  ["How do you usually get to university or work? How long does it take?", 45, 1],
  ["Your flight has been delayed by five hours. Talk to the airline desk: ask what happened and what they can offer you.", 60, 0],
  ["Which is more comfortable for a long trip: a train or a plane? Why?", 45, 1],
  ["Should public transport in big cities be free? Give reasons for your answer.", 60, 3]],
 t: { type: "speak", limit: 60, prompt: "A visitor is standing at the nearest metro station or bus stop and calls you. Explain how to get to your home.", points: ["which exit or street to take", "where to turn left or right", "what they will see on the way", "how long it takes"],
  a: "OK, take exit number two and go straight ahead until you see a pharmacy on the corner. Turn left there and walk past the school. After about two hundred metres there's a pedestrian crossing. Go across the road and take the first street on the right. My building is the tall grey one opposite the park. It takes about ten minutes on foot. If you get lost, just call me again." } },
u04: { q: [
  ["Have you ever got lost in a new place? What did you do?", 45, 1],
  ["What kind of holiday do you like best, and what have you never tried?", 45, 1],
  ["Describe a meal you had on a trip or in a café that you still remember.", 60, 2],
  ["Is it better to travel to many countries for a few days or to live in one place for a month? Explain why.", 60, 3]],
 t: { type: "speak", limit: 90, prompt: "Send a friend a voice message about something funny or unexpected that happened to you on a trip.", points: ["where you were and what you were doing", "what happened", "how it ended", "would you go there again?"],
  a: "Hi! You won't believe what happened last summer. We were staying in a small town by the sea, and one morning we were walking to the beach when it suddenly started to rain. We ran into the first open door and it turned out to be somebody's kitchen! The owner didn't get angry at all. She gave us tea and home-made cakes, and we talked for two hours. I've been to many places since then, but I've never met such kind people. It was definitely worth it." } },
u05: { q: [
  ["How much time do you spend reading or watching the news every day? Is it too much?", 45, 1],
  ["Describe a news outlet or a channel you follow. You should say what it covers, how often you read it and why you like it.", 90, 2],
  ["How do you check whether a story is true?", 45, 0],
  ["Do people today know more about the world than their parents did? Why, or why not?", 60, 3]],
 t: { type: "interpret", limit: 60, prompt: "Скажите по-английски, как будто переводите другу новости: «Вчера правительство объявило о новых мерах. По данным агентства, они уже вступили в силу. Министр ещё не ответил на вопросы журналистов.»",
  a: "Yesterday the government announced new measures. According to the agency, they have already come into force. The minister hasn't answered journalists' questions yet." } },
u06: { q: [
  ["What are you doing this weekend?", 45, 1],
  ["Is there a skill you are going to learn this year? How are you going to do it?", 45, 1],
  ["A friend invites you to a party, but you can't make it. Say no politely, explain why and suggest another day.", 45, 0],
  ["Is it a good idea to plan your career ten years ahead? Why, or why not?", 60, 3]],
 t: { type: "speak", limit: 60, prompt: "You are applying for a summer internship. Tell the interviewer about your plans.", points: ["what you are doing this year", "what you are going to do after university", "what you hope to learn here", "what you think will change in your field"],
  a: "At the moment I'm finishing my second year and I'm taking an exam in English in June. After I graduate, I'm going to apply for a master's course in public policy. I'd like to work here because I hope to learn how real projects are run. I think data will become much more important in our field, so I'm also planning to take a short course in statistics." } },
u07: { q: [
  ["What rules did you have at school? Which one did you dislike most?", 45, 1],
  ["What do you have to do before you travel abroad?", 45, 0],
  ["Should phones be allowed in classrooms? Why, or why not?", 60, 3],
  ["Is it ever right to break a law? Give an example and explain your view.", 60, 3]],
 t: { type: "speak", limit: 60, prompt: "A new international student has just moved into your building. Explain the rules of the place and of the city.", points: ["two things they must do", "two things they mustn't do", "one thing they don't have to do", "one piece of advice"],
  a: "Welcome! There are a few things you should know. You must register within a few days, and you have to show your student card at the entrance. You mustn't smoke inside the building, and you mustn't play loud music after eleven. You don't have to pay for the internet; it's included. And you should buy a travel card, because single tickets are quite expensive." } },
u08: { q: [
  ["Compare the place where you grew up with the place where you live now.", 60, 1],
  ["Which city would you like to live in, and how is it better than yours?", 45, 1],
  ["Compare studying alone with studying in a group. Which works better for you?", 45, 0],
  ["Is it fair to compare countries by the size of their economies? What else should we look at?", 60, 3]],
 t: { type: "interpret", limit: 60, prompt: "Скажите по-английски: «Жизнь в столице намного дороже, чем в большинстве других городов, но зарплаты там выше. Чем больше город, тем труднее найти тихий район. Маленькие города не такие шумные, как большие.»",
  a: "Life in the capital is much more expensive than in most other cities, but salaries are higher there. The bigger the city, the harder it is to find a quiet area. Small towns aren't as noisy as big cities." } },
u09: { q: [
  ["What did you eat yesterday? Was it a healthy day?", 45, 1],
  ["Do you prefer eating out or cooking at home? Why?", 45, 1],
  ["You are at a pharmacy abroad and you have a sore throat. Explain the problem and ask for advice.", 45, 0],
  ["Should governments put a tax on sugary drinks? Give reasons.", 60, 3]],
 t: { type: "write", words: [50, 90], prompt: "Write a short message to a doctor's clinic: say what is wrong, how long you have felt ill, and ask for an appointment.",
  a: "Dear Sir or Madam,\nI'd like to make an appointment with a doctor. I've had a sore throat and a high temperature for three days, and I've also got a bad cough. I've taken some medicine from the pharmacy, but it hasn't helped much. Do you have any free time tomorrow morning? I could also come after five.\nThank you for your help.\nAlex Orlov" } },
u10: { q: [
  ["What do you do to save energy or water at home?", 45, 1],
  ["If you could change one thing about the air, parks or traffic in your city, what would it be?", 60, 0],
  ["What will happen if summers get hotter every year where you live?", 60, 3],
  ["Who should pay for the switch to clean energy: people, companies or the state? Why?", 60, 3]],
 t: { type: "speak", limit: 75, prompt: "You are speaking at a meeting about the environment in your city. Suggest one change and say what would happen.", points: ["what the problem is", "what will happen if nothing changes", "what would happen if the city accepted your idea", "one difficulty and how to solve it"],
  a: "The biggest problem in our city is traffic. If nothing changes, the air will get worse and more people will fall ill. I think we should close the centre to cars at weekends. If we did that, more people would walk or take the bus, and cafés would have more customers. Of course, some drivers wouldn't be happy. But if the city built large car parks near the metro, they would soon get used to it." } },
u11: { q: [
  ["Have you ever voted, for example in a class or student election? How did you choose?", 45, 1],
  ["How do people in your country find out about candidates?", 45, 0],
  ["What qualities does a good candidate need?", 60, 3],
  ["Should voting be compulsory? Give one argument for and one against, then say what you think.", 75, 3]],
 t: { type: "interpret", limit: 60, prompt: "Скажите по-английски: «Президента выбирают на четыре года. Кандидаты проводят кампании, а избиратели голосуют на участках. Результаты объявят завтра утром.»",
  a: "The president is elected for four years. The candidates run campaigns, and voters cast their votes at polling stations. The results will be announced tomorrow morning." } },
u12: { q: [
  ["Have you ever complained about something you bought? What happened?", 45, 1],
  ["Call a restaurant: book a table for four, ask about parking and say that one guest doesn't eat meat.", 45, 0],
  ["A parcel arrived broken. Explain the problem to the shop and ask for your money back.", 45, 0],
  ["Do people complain too much or too little? What makes a complaint work?", 60, 3]],
 t: { type: "write", words: [70, 120], prompt: "Write a polite e-mail to a hotel about a problem you had: what happened, what you expected and what you would like them to do.",
  a: "Dear Sir or Madam,\nI stayed at your hotel from 4 to 7 May, in room 215. Unfortunately, the air conditioning, which I had asked about when I booked, did not work. I told reception twice, but nobody came to fix it, so I hardly slept for three nights.\nI expected a room that matched the description on your website. Could you please refund the cost of one night? I would be grateful if you could reply by Friday.\nYours faithfully,\nAlex Orlov" } },
/* ===================== B2 ===================== */
u13: { q: [
  ["Tell me about a time when you were late for something important. What had gone wrong?", 60, 1],
  ["Describe a day that did not go as you had planned. You should say what you had planned, what happened and how you felt.", 90, 2],
  ["Why do people remember some events clearly and forget others?", 60, 3],
  ["Do the media make crises look worse than they are? Give an example.", 60, 3]],
 t: { type: "speak", limit: 90, prompt: "Tell the story of a problem that grew quickly: at university, at work, on a trip or in your city.", points: ["what was happening before it started", "what had already gone wrong", "the turning point", "what people have learned since then"],
  a: "Last winter we were preparing a conference for two hundred people. Everything was going well until, two days before the event, we found out that nobody had confirmed the hall. The person responsible had fallen ill and hadn't told anyone. While I was calling other universities, my friends were writing to the speakers. By the evening we had found a smaller hall and moved half of the programme online. In the end it worked, and since then we have always kept a shared checklist." } },
u14: { q: [
  ["Describe a friend who is very different from you.", 60, 1],
  ["Describe a building or a public place that you like. You should say where it is, what it looks like, what people do there, and explain why you like it.", 90, 2],
  ["What makes an institution, such as a court or a university, trustworthy?", 60, 3],
  ["Do we expect too much from public figures? Explain your view.", 60, 3]],
 t: { type: "interpret", limit: 75, prompt: "Скажите по-английски: «Это эксперт, который консультирует правительство. Её доклад, который вышел в мае, обсуждали на встрече, где присутствовали послы. Люди, чьё мнение она изучала, живут в небольших городах.»",
  a: "She is an expert who advises the government. Her report, which came out in May, was discussed at a meeting where ambassadors were present. The people whose opinions she studied live in small towns." } },
u15: { q: [
  ["What is the best advice anyone has ever given you? What exactly did they say?", 60, 1],
  ["What did your teachers at school often tell you to do or not to do?", 45, 1],
  ["Tell me about a misunderstanding: what did one person say, and what did the other one think?", 60, 0],
  ["Should journalists publish what an official told them in private? Why, or why not?", 60, 3]],
 t: { type: "interpret", limit: 60, prompt: "Скажите по-английски: «Министр заявил, что переговоры продолжатся, и отрицал, что стороны разошлись во мнениях. Журналист спросил, когда пройдёт следующая встреча. Министр ответил, что дату пока не выбрали.»",
  a: "The minister said that the talks would continue and denied that the two sides had disagreed. A journalist asked when the next meeting would take place. The minister replied that they had not chosen a date yet." } },
u16: { q: [
  ["What do you enjoy doing with other people, and what do you prefer to do alone?", 45, 1],
  ["Have you ever tried to persuade someone to change their mind? What did you do?", 60, 1],
  ["You want to rent a room, but the price is too high. Negotiate with the owner: say what you can pay and offer something in return.", 60, 0],
  ["Is it better to reach a weak compromise or to walk away from the talks? Explain why.", 75, 3]],
 t: { type: "speak", limit: 90, prompt: "Your group is choosing between two topics for a joint project. Report to the teacher how you reached a decision.", points: ["what each side wanted to do", "what you suggested doing", "what you agreed or refused to do", "what you have managed to decide"],
  a: "Half of the group wanted to write about housing, and the other half were interested in studying local elections. We spent an hour arguing, and then I suggested combining the two. At first some people refused to change the plan because they had already started collecting data. In the end we agreed to look at how housing problems influence local voting. We've managed to divide the work, and everyone has promised to send a draft by Friday." } },
u17: { q: [
  ["What makes you change your plans most often?", 45, 1],
  ["Have prices changed in your area recently? How has it affected people you know?", 60, 1],
  ["Why do so many young people move to big cities, and what does it lead to?", 60, 3],
  ["Is it right to punish a whole country for the decisions of its government? Give reasons.", 75, 3]],
 t: { type: "speak", limit: 90, prompt: "Choose one economic measure (a tax, a subsidy, a price limit or a trade ban) and explain its effects.", points: ["what the measure is and why it is used", "one direct effect", "one effect nobody planned", "your conclusion"],
  a: "Let's take a limit on rent. It is usually introduced because housing has become too expensive. In the short run it leads to lower costs for people who already have a flat, so it is popular. However, it can also result in fewer flats on the market, since some owners decide to sell. As a consequence, newcomers may find it even harder to rent. So a rent limit can help some people, but it only works if the city builds more homes at the same time." } },
u18: { q: [
  ["If you could live in another century for a week, which one would you choose?", 45, 1],
  ["What do you wish you had learned earlier?", 45, 1],
  ["What would you have done if you had not gone to your university or got your job?", 60, 0],
  ["Should leaders admit their mistakes in public? What would happen if they did it more often?", 75, 3]],
 t: { type: "speak", limit: 90, prompt: "Talk about a choice that changed your life, even a small one.", points: ["what you chose", "what would have happened if you had chosen differently", "one thing you regret or do not regret", "what you would tell a friend in the same situation"],
  a: "Three years ago I joined a debate club almost by accident. If a friend hadn't invited me, I would never have gone. At that time I was afraid to speak in public. If I had stayed at home, I'd probably still be the quietest person in the room. I only wish I had started earlier. If a friend of mine were in the same situation, I'd say: go once, and act as if you weren't nervous. The worst thing that can happen is one bad evening." } },
u19: { q: [
  ["Have you ever taken part in a Model UN or another simulation, or would you like to?", 45, 1],
  ["How are decisions made in your group, family or team?", 45, 0],
  ["Why do states join international organisations if they lose some freedom?", 60, 3],
  ["Should any country have the right to block a decision of the majority? Give reasons.", 75, 3]],
 t: { type: "interpret", limit: 75, prompt: "Скажите по-английски: «Резолюция была принята большинством голосов, но договор ещё должен быть ратифицирован парламентами. Сейчас обсуждаются сроки. Считается, что он вступит в силу в следующем году.»",
  a: "The resolution was adopted by a majority vote, but the treaty still has to be ratified by the parliaments. The timetable is being discussed now. It is believed that the treaty will come into force next year." } },
u20: { q: [
  ["How much do you use your phone a day? Has the figure gone up or down?", 45, 1],
  ["Which numbers matter in your daily life: marks, prices, steps, hours of sleep?", 45, 1],
  ["Why do people believe a claim more easily when it includes a number?", 60, 3],
  ["Can statistics lie? Explain how the same data can support two opposite views.", 75, 3]],
 t: { type: "speak", limit: 75, prompt: "Present this data to a seminar. Inflation was 6% in 2024, reached a peak of 9% in 2025 and fell to 4% in 2026.", points: ["what the figures show", "the main change, with numbers", "a possible reason", "what remains unclear"],
  a: "These figures show inflation over three years. In 2024 it stood at six per cent. It then rose sharply and peaked at nine per cent in 2025. After that it fell by more than half, to four per cent in 2026. One possible reason is that energy became cheaper, but the figures alone don't prove it. It's also important to remember that lower inflation doesn't mean lower prices: they are still rising, only more slowly." } },
u21: { q: [
  ["Your friend hasn't answered your messages for two days. What might have happened?", 45, 0],
  ["Think of a famous unsolved question or mystery. What do you think must have happened?", 60, 0],
  ["What might your city look like in thirty years?", 60, 3],
  ["Is it dangerous when experts make predictions in public and turn out to be wrong? Why?", 60, 3]],
 t: { type: "interpret", limit: 75, prompt: "Скажите по-английски: «Он, наверное, опоздал на рейс. Он не мог получить наше письмо, иначе он бы уже ответил. Возможно, он сменил номер телефона. Надо было позвонить ему вчера.»",
  a: "He must have missed his flight. He can't have received our letter, otherwise he would have answered by now. He may have changed his phone number. We should have called him yesterday." } },
u22: { q: [
  ["What do you like most about your neighbourhood? What annoys you?", 45, 1],
  ["Would you rather live in an old building in the centre or in a new one far away from it?", 45, 1],
  ["What do cities need to do to become more comfortable for older people?", 60, 3],
  ["Why do people leave their home country, and what do both countries gain or lose?", 75, 3]],
 t: { type: "write", words: [80, 130], prompt: "Write a message to a landlord abroad: introduce yourself, ask three questions about the flat and the rent, and suggest a time for a call.",
  a: "Dear Ms Brown,\nMy name is Alex Orlov and I'm a student from Kazan. I'm coming to Leeds in September for a one-year course, and I'm interested in the flat on Park Street that you advertised.\nCould you tell me whether the bills are included in the rent? I'd also like to know how much the deposit is and whether the flat is furnished. I'm a quiet person and I don't smoke or keep pets.\nWould you be free for a short video call on Thursday or Friday after 5 p.m.?\nKind regards,\nAlex" } },
u23: { q: [
  ["Which app would be the hardest for you to delete? Why?", 45, 1],
  ["Do you read the privacy settings before you start using an app? Should you?", 45, 1],
  ["Would you accept more cameras in the streets if they made the city safer?", 60, 3],
  ["Who should be responsible for false information online: the author, the platform or the reader?", 75, 3]],
 t: { type: "speak", limit: 90, prompt: "Speak on a student podcast: should children under 14 be allowed to use social media?", points: ["your view in one sentence", "two reasons with an example", "what the other side says", "what you would suggest"],
  a: "I don't think a complete ban is the answer, but children under fourteen do need protection. First, many apps are designed to keep us scrolling, and a twelve-year-old finds it much harder to stop than an adult. Second, young users often don't realise how much they reveal about themselves. Some people argue that children will simply lie about their age, and that's true. So instead of a ban I'd suggest accounts without adverts and without messages from strangers, and lessons about privacy at school." } },
u24: { q: [
  ["Do you find it easy to disagree with a teacher? Why, or why not?", 45, 0],
  ["Your friend says that nobody needs to learn languages because of AI translation. Disagree politely.", 60, 0],
  ["Is it more important in a seminar to be right or to listen well?", 60, 3],
  ["Should students take part in choosing what is taught at university? Answer one possible objection.", 75, 3]],
 t: { type: "speak", limit: 90, prompt: "Speak for or against: 'People should be able to vote at 16.'", points: ["your position", "two arguments", "one counter-argument and your answer to it", "a conclusion"],
  a: "I'd argue against lowering the voting age to sixteen, although I see why the idea is attractive. To begin with, most people of that age still live with their parents and may simply repeat their views. What's more, interest in politics can be developed in other ways, for example through youth councils. It is true that sixteen-year-olds can work in many countries and pay tax. However, we also set different ages for driving, marriage and military service. To sum up, I'd rather invest in good civic education first and then return to this question." } },
/* ===================== C1 ===================== */
u25: { q: [
  ["When do you have to speak or write formally? How does your language change?", 60, 0],
  ["Open a meeting of two student delegations: welcome the guests, present the agenda and thank the organisers.", 60, 0],
  ["Why do diplomats often use vague language? Is it useful or harmful?", 75, 3],
  ["Do summits achieve anything, or are they mainly for the cameras? Support your view.", 90, 3]],
 t: { type: "speak", limit: 120, prompt: "Read out a joint statement of two countries after a summit. You choose the countries and the topic.", points: ["what the sides agreed on", "what concern they share", "what they call on others to do", "the next steps"],
  a: "The two sides held constructive talks on the management of shared rivers. They agreed on the need for regular exchange of data and reaffirmed their commitment to existing treaties. Both governments expressed deep concern at the decline in water levels over the past decade. They recommended that a joint group of experts be set up by the end of the year and that it report to both parliaments. In addition, they called on neighbouring states to join this effort. The next round of consultations will take place in the spring." } },
u26: { q: [
  ["How careful are you when you talk about things you are not sure about?", 45, 0],
  ["Some people say that reading on a screen is worse than reading on paper. How strong do you think this claim is?", 60, 0],
  ["Why do newspapers often make research sound more certain than it is?", 75, 3],
  ["Should scientists give clear advice even when the evidence is incomplete? Explain your position.", 90, 3]],
 t: { type: "write", words: [60, 110], prompt: "Rewrite these three claims as careful academic sentences: 1) Social media destroys democracy. 2) Sanctions never work. 3) Young people don't care about politics.",
  a: "1) Heavy use of social media may, under certain conditions, weaken trust in democratic institutions, although the evidence remains mixed.\n2) Sanctions appear to be less effective when they are applied by a single state, and their impact tends to depend on the goals that were set.\n3) Survey data suggest that young people are less likely to vote in some countries; however, this does not necessarily indicate a lack of interest in political issues." } },
u27: { q: [
  ["What makes a speaker boring? What makes you listen?", 60, 0],
  ["Convince your friends to give up one everyday convenience for a month.", 60, 0],
  ["Is a good speaker more likely to win an election than a good manager? Why?", 75, 3],
  ["Where is the line between persuasion and manipulation?", 90, 3]],
 t: { type: "speak", limit: 90, prompt: "Open a public meeting about a local problem: a park, a road, a library, noise or rubbish. Make people care.", points: ["a strong first sentence", "what the problem really is (What we need is …)", "why now (Never before … / Not only …)", "what you ask people to do"],
  a: "Ten years ago there were forty trees in this square. Today there are six. What we have lost is not just shade; it is the place where our children learned to ride a bike. Never before have so many families complained about the heat in our street. And it is not money that is missing: the budget exists. What is missing is our voice. So I am asking each of you to do one simple thing tonight. Sign the letter, and come to the council on Tuesday." } },
u28: { q: [
  ["Tell me about something you like in spite of its obvious disadvantages.", 45, 0],
  ["Remote work has advantages and drawbacks. Which matter more to you?", 60, 3],
  ["Although cars pollute cities, many people cannot live without them. How can a city deal with this?", 75, 3],
  ["Should governments introduce unpopular reforms if experts support them? Consider both sides.", 90, 3]],
 t: { type: "speak", limit: 120, prompt: "Give a balanced view of a four-day working week, then take a side.", points: ["the strongest argument for it", "the strongest argument against it", "when it might work and when it might not", "your position"],
  a: "Supporters of a four-day week point out that people who are rested make fewer mistakes, and several companies that tried it reported no fall in output. Convincing as this sounds, most of these firms work in offices. In hospitals or in transport, by contrast, somebody has to cover the fifth day, and that costs money. Even so, I don't think this is a reason to reject the idea altogether. However difficult it may be for some sectors, others could start right away. On balance, I'd support a voluntary scheme, provided that wages stay the same." } },
u29: { q: [
  ["When did a headline last mislead you?", 45, 0],
  ["Compare the words 'protester', 'activist' and 'rioter'. How does each one shape our opinion?", 60, 0],
  ["Is it possible to report the news without any bias at all?", 75, 3],
  ["Should schools teach children how the media work? What exactly would you teach?", 90, 3]],
 t: { type: "interpret", limit: 75, prompt: "Скажите по-английски: «Прочитав заголовок, многие не открывают статью. Заголовки, написанные ради кликов, вводят читателей в заблуждение. Не зная контекста, трудно судить о событии.»",
  a: "Having read the headline, many people don't open the article. Headlines written for clicks mislead readers. Without knowing the context, it is hard to judge an event." } },
u30: { q: [
  ["What natural place near you would you hate to lose?", 45, 0],
  ["Which everyday habits would you change if energy were three times more expensive?", 60, 0],
  ["Why is it so hard for countries to agree on climate goals even when they accept the science?", 75, 3],
  ["Should economic growth be limited for the sake of the environment? Defend your view.", 90, 3]],
 t: { type: "speak", limit: 120, prompt: "You represent a small island state at climate talks. Speak to the conference.", points: ["what is already happening to your country", "what could have been avoided (Had we …)", "what will happen without a deal (Should … fail …)", "what you ask for"],
  a: "Mr President, three villages in my country have already been moved inland. Had action been taken thirty years ago, those families would still be living in their homes. We are not asking for charity. We produce almost no emissions, yet we pay for the emissions of others. Should these talks fail, our children will have to look for another country, and they won't be the only ones. Were it not for the support of our neighbours, we couldn't even repair our sea walls. We therefore ask for two things: a fund that pays without delay, and targets that can be checked." } },
u31: { q: [
  ["What do you miss first when you are away from home?", 45, 0],
  ["Which traditions of your family or region matter to you, and which don't?", 60, 1],
  ["Can a person feel at home in two cultures at the same time?", 75, 3],
  ["Should newcomers adapt to the local culture, or should the local culture adapt to them?", 90, 3]],
 t: { type: "speak", limit: 90, prompt: "A city council has asked you how to help newcomers feel at home. Give your recommendations.", points: ["what newcomers usually struggle with", "two practical steps", "what local people can do", "one mistake to avoid"],
  a: "Most newcomers struggle with two things: the language and loneliness. Free evening classes would help with the first, and they could be held in local libraries. As for the second, a neighbour can often do more than an office can. I'd therefore set up a simple scheme in which each family is introduced to a local one. Some people will want to take part and some won't, and that's fine. The mistake to avoid is treating newcomers as a problem to be solved. Many of them have skills the city needs, so ask what they can offer." } },
u32: { q: [
  ["What makes you feel safe in a city?", 45, 0],
  ["What will your country's biggest cities have achieved, or failed to achieve, by 2040?", 60, 3],
  ["Do military alliances make the world safer, or do they create new tensions?", 90, 3],
  ["Are cyberattacks as serious a threat as traditional weapons? Explain.", 75, 3]],
 t: { type: "interpret", limit: 75, prompt: "Скажите по-английски: «Страны, которые ещё не ратифицировали договор, должны сделать это до конца года; иначе переговоры окажутся под угрозой. К тому времени эксперты уже подготовят новый проект. Стороны вот-вот согласуют дату встречи.»",
  a: "The countries that have not yet ratified the treaty are to do so by the end of the year; otherwise the talks will be at risk. By then, the experts will have prepared a new draft. The two sides are about to agree on a date for the meeting." } },
u33: { q: [
  ["Would you prefer an interesting job with a low salary or a boring one with a high salary?", 45, 1],
  ["What has become much more expensive recently, and how do people you know cope?", 60, 1],
  ["Why do some useful jobs, such as teaching or nursing, often pay so little?", 75, 3],
  ["Should every citizen receive a basic income from the state? Argue your case.", 90, 3]],
 t: { type: "write", words: [90, 140], prompt: "Write the main paragraph of a cover letter for an internship in an international organisation: your experience, your skills and what you can offer.",
  a: "I am a third-year student of politics with a strong interest in labour migration. Last year I took part in the organisation of a student conference, where I was responsible for the selection of papers and communication with speakers from six countries. This experience improved my ability to work under pressure and to write clearly in English. In addition, my analysis of local employment data received a university award. I would bring to your team accuracy, a willingness to learn and a good command of two languages. An internship in your research department would be a valuable opportunity for me to contribute to projects with a real impact." } },
u34: { q: [
  ["What do you use AI for, and what would you never use it for?", 60, 1],
  ["Should a student who uses AI for an essay have to say so?", 60, 0],
  ["Who is to blame when a self-driving car causes an accident?", 75, 3],
  ["Could AI make government decisions fairer? What are the risks?", 90, 3]],
 t: { type: "speak", limit: 120, prompt: "You are an adviser to a parliamentary committee on AI. Give your recommendations.", points: ["why rules are needed", "three recommendations (I recommend that … be …)", "one risk of too much regulation", "what should happen first"],
  a: "Thank you, Chair. Algorithms already influence who gets a loan or a job interview, yet most people never learn why they were refused. I therefore make three recommendations. First, I recommend that every person be informed when a decision about them is made by a machine. Second, it is essential that companies keep records which an independent body can check. Third, I propose that high-risk systems be tested before they are used, not after. At the same time, strict rules for everyone could crush small firms, so requirements should depend on risk. The first step should be a public register of systems used by the state." } },
u35: { q: [
  ["How do you tell a friend something they don't want to hear?", 60, 0],
  ["Your group mate has not done their part of a joint project. Talk to them without ruining the relationship.", 60, 0],
  ["Refuse extra work from your boss politely and suggest a solution.", 60, 0],
  ["Is honesty always better than politeness? Give examples from work or politics.", 90, 3]],
 t: { type: "write", words: [80, 130], prompt: "Write a firm but polite e-mail to a language school or another service that did not deliver what was agreed. Ask for a clear solution.",
  a: "Dear Ms Green,\nI am writing about the course I started on 3 March. According to our agreement, the group was to have no more than eight students and two classes a week. In fact there are fifteen of us, and four classes have been cancelled without notice.\nI appreciate that it may be difficult to find teachers at short notice. However, I'm afraid the present situation is not what I paid for. I would therefore ask you either to move me to a smaller group or to refund the cancelled classes. I would be grateful for a reply by 20 April.\nYours sincerely,\nAlex Orlov" } },
u36: { q: [
  ["What worries you most before you speak in public? What helps?", 60, 0],
  ["After your talk someone says: 'Your examples are too old to prove anything.' Reply as the speaker.", 60, 0],
  ["What is the difference between a strong argument and a strong opinion?", 75, 3],
  ["Has the quality of public debate become better or worse in the age of social media? Defend your position.", 90, 3]],
 t: { type: "speak", limit: 180, prompt: "Give a three-minute presentation on a problem you care about and defend your position.", points: ["what the problem is and why it matters", "two arguments with evidence or examples", "the strongest objection and your reply", "a conclusion the audience will remember"],
  a: "Today I'd like to talk about empty villages, and about why we should stop thinking of them as a lost cause. In many countries young people leave the countryside as soon as they finish school. What disappears with them is not only the shop and the bus, but also the reason for anyone else to stay.\nMy first argument is economic. Big cities are crowded and housing there is expensive, while whole streets of good houses stand empty three hours away. If fast internet were available, some jobs could be done from there. My second argument concerns people. Older residents need doctors and transport, and it costs the state more to help them when everyone around them has left.\nThe strongest objection is that nobody can force people to live in a village, and that public money should go where the voters are. I accept the first part completely. But nobody is asking for force. What I'm suggesting is a fair choice: a decent road, a clinic within half an hour and a stable connection.\nTo conclude, a village doesn't die because people stop loving it. It dies because the last bus is cancelled. Let's keep the bus running and see what happens. Thank you, and I'm happy to take your questions." } }
};
(TTF.units || []).forEach(u => {
  const m = TTF.unitMore[u.id]; if (!m) return;
  u.qs = [{ q: u.speak.q, limit: u.speak.limit || (u.speak.part === 2 ? 90 : 60), ielts: u.speak.ielts ? u.speak.part : 0 }].concat(m.q.map(x => ({ q: x[0], limit: x[1], ielts: x[2] })));
  u.task = m.t;
});
