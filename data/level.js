/* Level test A1–C2: original items written for this app. Multiple choice: [level, question, options, index of the
   right option, short explanation in Russian]. Options are shuffled on screen. */
window.TTF = window.TTF || {};
TTF.levelTest = {
grammar: [
  ['A1', 'My brother ___ in Moscow.', ['lives', 'live', 'living', 'is live'], 0, 'He/she/it + глагол с -s: lives.'],
  ['A1', '___ you speak English?', ['Do', 'Does', 'Are', 'Is'], 0, 'Вопрос в Present Simple с you: Do you…?'],
  ['A1', 'There ___ two parties in the coalition.', ['are', 'is', 'be', 'has'], 0, 'There are + множественное число.'],
  ['A1', 'I ___ at home yesterday.', ['was', 'am', 'were', 'be'], 0, 'Yesterday — прошедшее время: I was.'],
  ['A2', 'The election ___ last Sunday.', ['took place', 'takes place', 'has taken place', 'is taking place'], 0, 'Last Sunday — законченное время в прошлом: Past Simple.'],
  ['A2', 'This bill is ___ than the previous one.', ['more important', 'importanter', 'most important', 'the more important'], 0, 'Длинные прилагательные: more … than.'],
  ['A2', 'We ___ the new museum tomorrow — we already have tickets.', ['are visiting', 'visit', 'visited', 'have visited'], 0, 'Договорённость на будущее: Present Continuous.'],
  ['A2', 'How ___ people voted for the proposal?', ['many', 'much', 'lot', 'more'], 0, 'People — исчисляемое: how many.'],
  ['B1', 'The minister ___ in office since 2021.', ['has been', 'is', 'was', 'had'], 0, 'Since + момент в прошлом, до сих пор: Present Perfect.'],
  ['B1', 'If the government raises taxes, people ___ unhappy.', ['will be', 'would be', 'are being', 'had been'], 0, 'Реальное условие: if + Present, will + глагол.'],
  ['B1', 'The treaty ___ in 1648.', ['was signed', 'signed', 'has signed', 'is signing'], 0, 'Договор подписали (его подписали) — пассив: was signed.'],
  ['B1', 'She asked me where ___.', ['I worked', 'did I work', 'do I work', 'I am work'], 0, 'Косвенный вопрос: прямой порядок слов, без do.'],
  ['B2', 'If the parliament had approved the budget, the crisis ___.', ['would have been avoided', 'would be avoided', 'will be avoided', 'had been avoided'], 0, 'Нереальное условие в прошлом: had + V3 … would have + V3.'],
  ['B2', 'By the time the results were announced, most voters ___ home.', ['had gone', 'went', 'have gone', 'were going'], 0, 'Действие раньше другого в прошлом: Past Perfect.'],
  ['B2', 'The reform, ___ was criticised by experts, passed easily.', ['which', 'that', 'what', 'who'], 0, 'Определительное с запятыми: which, не that.'],
  ['B2', 'He denied ___ the documents to journalists.', ['leaking', 'to leak', 'leak', 'to leaking'], 0, 'Deny + -ing.'],
  ['C1', 'Not only ___ the vote, but she also resigned from the party.', ['did she lose', 'she lost', 'she did lose', 'lost she'], 0, 'Not only в начале — инверсия: did she lose.'],
  ['C1', 'The new law is expected ___ into force next year.', ['to come', 'coming', 'that it comes', 'to coming'], 0, 'Be expected + to + глагол.'],
  ['C1', 'It is high time the government ___ action.', ['took', 'takes', 'will take', 'has taken'], 0, 'It is high time + Past Simple.'],
  ['C1', 'Had the talks failed in March, the conflict ___ by April.', ['would have escalated', 'would escalate', 'will escalate', 'had escalated'], 0, 'Had + V3 в начале = if … had: would have + V3.'],
  ['C2', 'Little ___ that the agreement would collapse within a week.', ['did they know', 'they knew', 'they did know', 'knew they'], 0, 'Little в начале — инверсия: did they know.'],
  ['C2', 'The committee insisted that the report ___ published before the summit.', ['be', 'is', 'was being', 'will be'], 0, 'Insist that + сослагательное: (should) be.'],
  ['C2', '___ the economic situation, the reforms were postponed.', ['Given', 'Giving', 'To give', 'Having given'], 0, 'Given = учитывая.'],
  ['C2', 'So severe ___ that the government declared a state of emergency.', ['were the floods', 'the floods were', 'the floods had', 'had the floods'], 0, 'So + прилагательное в начале — инверсия: were the floods.']
],
vocab: [
  ['A1', 'Paris is the ___ of France.', ['capital', 'country', 'centre', 'state'], 0, 'Capital — столица.'],
  ['A1', 'The opposite of "cheap" is ___.', ['expensive', 'poor', 'rich', 'small'], 0, 'Cheap — дешёвый, expensive — дорогой.'],
  ['A1', 'I usually ___ breakfast at seven.', ['have', 'do', 'make up', 'take on'], 0, 'Have breakfast — завтракать.'],
  ['A2', 'The president gave a ___ to the nation on TV.', ['speech', 'talk', 'word', 'tell'], 0, 'Give a speech — выступить с речью.'],
  ['A2', 'Citizens ___ a new parliament every four years.', ['elect', 'vote', 'pick out', 'decide'], 0, 'Elect — избирать (vote нужен с for).'],
  ['A2', 'I have to ___ my homework before the seminar.', ['do', 'make', 'take', 'say'], 0, 'Do homework.'],
  ['B1', 'The government plans to ___ taxes on fuel.', ['raise', 'rise', 'arise', 'grow'], 0, 'Raise (что-то) — поднимать; rise — подниматься самому.'],
  ['B1', 'After years of war, the two countries signed a peace ___.', ['treaty', 'contract', 'receipt', 'licence'], 0, 'Peace treaty — мирный договор.'],
  ['B1', 'The opposition ___ the decision as unfair.', ['criticised', 'blamed', 'complained', 'accused'], 0, 'Criticise smth as… Blame/accuse/complain требуют других конструкций.'],
  ['B2', 'The minister was forced to ___ after the scandal.', ['resign', 'resist', 'reside', 'refrain'], 0, 'Resign — уйти в отставку.'],
  ['B2', 'The new policy had a significant ___ on unemployment.', ['impact', 'affect', 'result', 'reason'], 0, 'Have an impact on.'],
  ['B2', 'Sanctions were ___ on the country in 2014.', ['imposed', 'put up', 'made', 'laid out'], 0, 'Impose sanctions on — ввести санкции против.'],
  ['C1', 'The report ___ the need for urgent reform, calling it "the top priority".', ['underlines', 'undermines', 'underlies', 'undertakes'], 0, 'Underline — подчёркивать; undermine — подрывать.'],
  ['C1', 'Her answer was deliberately ___, so both sides could claim victory.', ['ambiguous', 'ambitious', 'anonymous', 'unanimous'], 0, 'Ambiguous — двусмысленный.'],
  ['C1', 'The talks reached a ___: neither side was willing to compromise.', ['stalemate', 'landslide', 'turnout', 'checkpoint'], 0, 'Stalemate — тупик.'],
  ['C2', 'The response was widely seen as a ___ gesture with no real substance.', ['token', 'pivotal', 'seminal', 'landmark'], 0, 'Token gesture — жест для галочки.'],
  ['C2', 'The envoy tried to ___ tensions ahead of the summit.', ['defuse', 'diffuse', 'refuse', 'confuse'], 0, 'Defuse — разрядить (обстановку).'],
  ['C2', 'His ___ refusal to answer the question only fuelled speculation.', ['adamant', 'adamantly', 'amenable', 'ardently'], 0, 'Adamant — непреклонный.']
],
reading: [
  { level: 'A2', title: 'A new library',
    text: 'Last year the people of Greenford voted for a new town library. The old library was small and only opened three days a week. The new one is in the centre of the town, next to the bus station. It is open every day from nine in the morning to eight in the evening. It has a café, a room for children and twenty computers. Students often go there after classes because it is quiet and the internet is free. Some older residents were against the project because it cost a lot of money, but now most people say it was a good decision.',
    qs: [
      ['Why do students like the new library?', ['It is quiet and the internet is free.', 'It is next to the university.', 'It sells cheap coffee.', 'It opens at night.'], 0],
      ['What did some older residents think about the project?', ['It was too expensive.', 'It was too small.', 'It was too far from the centre.', 'It had too few computers.'], 0]
    ] },
  { level: 'B1', title: 'Young voters',
    text: 'In many democracies, young people vote less often than older citizens. Researchers give several reasons for this. Young people move house more often, so they may not be registered at their current address. Many of them also feel that politicians do not talk about the issues that matter to them, such as housing and the cost of education. However, the picture is not completely negative. Young people are often active in other ways: they sign petitions, join protests and discuss politics online. Some countries have tried to increase turnout by allowing online registration or by lowering the voting age to sixteen, and early results suggest that young people who vote once are more likely to vote again.',
    qs: [
      ['According to the text, why might young people not be able to vote?', ['They are not registered where they live now.', 'They do not have a passport.', 'They are not allowed to sign petitions.', 'They are too busy with exams.'], 0],
      ['What does the text say about young people and politics?', ['They take part in politics in other ways.', 'They are not interested in politics at all.', 'They prefer older politicians.', 'They always vote for the same party.'], 0],
      ['What do the early results suggest?', ['Voting once makes people more likely to vote again.', 'Online registration does not work.', 'Sixteen-year-olds should not vote.', 'Turnout among older citizens is falling.'], 0]
    ] },
  { level: 'B2', title: 'The age of coalitions',
    text: 'For much of the twentieth century, many European countries were governed by one large party or by a stable alliance of two. Today, parliaments are far more fragmented. New parties have emerged on the left and the right, and traditional parties have lost votes they once took for granted. As a result, forming a government often requires weeks or even months of negotiation between three or four parties. Supporters of this system argue that coalitions force politicians to compromise and represent a wider range of voters. Critics reply that coalition agreements are written behind closed doors, and that voters cannot know in advance which of the promises they voted for will survive the bargaining. Both sides agree on one point: the era of easy majorities is unlikely to return soon.',
    qs: [
      ['What is the main idea of the text?', ['Fragmented parliaments have made coalition government the norm, with costs and benefits.', 'Coalition governments are always more stable than single-party ones.', 'Traditional parties have recovered the votes they lost.', 'Voters prefer long negotiations between parties.'], 0],
      ['What is the critics’ main concern?', ['Voters cannot be sure which promises will be kept.', 'Coalitions represent too many voters.', 'Negotiations are broadcast on television.', 'Small parties refuse to compromise.'], 0],
      ['In the text, "took for granted" means…', ['expected without question', 'received as a gift', 'lost by mistake', 'shared with others'], 0]
    ] },
  { level: 'C1', title: 'Do sanctions work?',
    text: 'Economic sanctions have become one of the most frequently used tools of foreign policy, yet their record is, at best, mixed. Studies that measure success by whether the target state changed its behaviour tend to find that sanctions achieve their stated aims only in a minority of cases. Defenders counter that this yardstick is too narrow. Sanctions, they argue, also serve to signal disapproval, to reassure allies and to raise the cost of objectionable policies, even when they fail to reverse them. Sceptics, for their part, point to the unintended consequences: ordinary citizens often bear the brunt of the hardship, while ruling elites find ways to profit from the resulting black markets. The debate, in other words, is less about whether sanctions have effects than about which effects should count.',
    qs: [
      ['How would you describe the author’s position?', ['Balanced: the author presents several views and reframes the debate.', 'Strongly in favour of sanctions.', 'Strongly against sanctions.', 'Uninterested in the outcome of the debate.'], 0],
      ['According to defenders of sanctions, the usual measure of success is…', ['too narrow', 'too generous', 'completely accurate', 'impossible to apply'], 0],
      ['"Bear the brunt of" is closest in meaning to…', ['suffer most from', 'benefit most from', 'protest loudly against', 'carefully avoid'], 0]
    ] }
],
listening: [
  ['A2', 'The meeting starts at half past three, not at three o’clock.', 'When does the meeting start?', ['At 3:30', 'At 3:00', 'At 3:15', 'At 2:30'], 0],
  ['A2', 'I usually take the bus to university, but today I walked because the weather was so nice.', 'How did the speaker get to university today?', ['On foot', 'By bus', 'By car', 'By bike'], 0],
  ['B1', 'Turnout was lower than expected: only about half of registered voters went to the polls.', 'What was surprising about the election?', ['How few people voted', 'The winner', 'How many parties took part', 'The date of the vote'], 0],
  ['B1', 'The museum will be closed on Monday for repairs, so the guided tour has been moved to Tuesday.', 'Why was the tour moved?', ['Because of repairs at the museum', 'Because the guide is ill', 'Because Monday is a holiday', 'Because of bad weather'], 0],
  ['B2', 'Although the government insists that the economy is recovering, many families say they haven’t felt any improvement in their daily lives.', 'What is the main point?', ['Official claims and people’s experience differ.', 'The economy is clearly getting worse.', 'Families support the government.', 'Prices have fallen sharply.'], 0],
  ['B2', 'If the negotiators hadn’t agreed to extend the deadline, the talks would have collapsed on Friday.', 'What actually happened?', ['The deadline was extended and the talks continued.', 'The talks collapsed on Friday.', 'The negotiators refused to meet.', 'The deadline was moved to an earlier day.'], 0],
  ['C1', 'The minister stopped short of calling the deal a failure, but she made it clear that it had fallen well below expectations.', 'What was the minister’s view of the deal?', ['It was disappointing.', 'It was a complete failure.', 'It was better than expected.', 'She had no opinion.'], 0],
  ['C1', 'Critics argue that the reform, far from reducing bureaucracy, has merely shifted it from central to local government.', 'According to the critics, the reform…', ['moved bureaucracy to another level of government.', 'reduced bureaucracy.', 'abolished local government.', 'gave more power to the central government.'], 0],
  ['C2', 'For all the talk of a new era in relations, the summit yielded little beyond a carefully worded communiqué that committed neither side to anything.', 'The speaker thinks the summit…', ['produced almost no real results.', 'was a historic breakthrough.', 'ended in open conflict.', 'was cancelled at the last minute.'], 0],
  ['C2', 'It would be disingenuous to pretend that the sanctions have had no effect; the real question is whether it is the effect their architects intended.', 'The speaker suggests that the sanctions…', ['may have had effects other than the intended ones.', 'had no effect at all.', 'worked exactly as planned.', 'should be lifted immediately.'], 0]
],
speaking: [
  { id: 's1', sec: 60, prompt: 'Tell me about yourself: what you study, what you are interested in and why you are learning English.', ru: 'Расскажите о себе: что вы изучаете, чем интересуетесь и зачем учите английский.' },
  { id: 's2', sec: 90, prompt: 'Some people say that social media is bad for democracy. Do you agree? Give reasons and an example.', ru: 'Говорят, что соцсети вредят демократии. Согласны ли вы? Приведите доводы и пример.' }
]
};
