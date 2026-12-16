/* Grammar topics, part 10 (notes/research/methods-v4.md, section B).
   Topics: g10vp verb + preposition, g10exc except / apart from / instead of / rather than, g10adv place of adverbs (often, already, still, even),
   g10rep spoken markers and repair of speech, g10num dates, years, numbers and per cent aloud, g10pos 's and of,
   g10cau cause and effect, g10iq indirect questions, g10how How ...? / What ... like? / Which or what?, g10pp Present Perfect with time markers.
   REPLACED against the plan (checked by grep on data/grammar*.js):
   - "future in time clauses (when / as soon as / until + present)" is already covered by fut (grammar4.js, grammar6.js) and g9tpr (grammar9.js); replaced by g10exc (except, apart from, instead of, rather than: no coverage found).
   - "static and dynamic verbs (I think / I'm thinking)" is already covered by pres (grammar6.js, "Present Simple vs Continuous, глаголы состояния"); replaced by g10how (How long / What ... like / Which or what / who called?).
   All text is original. Same format as grammar9.js; interpreting sentences at the end ("g" = everyday). */
window.TTF = window.TTF || {};
TTF.grammar = TTF.grammar || [];
TTF.grammar.push(
{id:"g10vp", title:"Verb + preposition", ru:"depend on, result in, account for, consist of, comply with: глагол и его предлог", color:"red",
 lead:"Предлог после глагола нужно учить вместе с глаголом: по-русски «зависит от», «состоит из», «соответствовать чему-то», а по-английски предлог часто другой, и угадать его нельзя. В докладах и новостях такие пары встречаются постоянно: result in, account for, comply with.",
 sec:[
  ["depend on, rely on, insist on, focus on","Предлог on идёт за многими глаголами: depend on — зависеть от, rely on — полагаться на, insist on — настаивать на, focus on — сосредоточиться на, comment on — комментировать, impose on — вводить (санкции) в отношении; навязывать. После предлога — существительное или -ing: depend on weather, insist on paying.",[["The outcome depends on the turnout.","Исход зависит от явки."],["Small states rely on their allies for security.","Малые государства полагаются на союзников в вопросах безопасности."],["She insisted on speaking first.","Она настояла на том, чтобы выступить первой."]]],
  ["result in и result from, lead to, contribute to","result in — приводить к (следствие): the talks resulted in a deal. result from — быть следствием (причина): the deal resulted from months of talks. lead to и contribute to — тоже с to. Не путайте: in указывает на результат, from — на причину.",[["The strike resulted in a ten-day delay.","Забастовка привела к десятидневной задержке."],["The shortage resulted from poor planning.","Нехватка стала следствием плохого планирования."],["Corruption contributed to the fall of the regime.","Коррупция способствовала падению режима."]]],
  ["account for, consist of, comply with, deal with","account for — объяснять и составлять (долю). consist of — состоять из. comply with — соблюдать (требования). deal with — заниматься, иметь дело с. Эти пары стоит выучить целиком.",[["Services account for sixty per cent of the economy.","На сферу услуг приходится шестьдесят процентов экономики."],["The committee consists of nine members.","Комитет состоит из девяти членов."],["All firms must comply with the new rules.","Все фирмы обязаны соблюдать новые правила."]]],
  ["Без предлога и с другим предлогом","Некоторые глаголы по-русски с предлогом, а по-английски без: discuss, mention, enter, attend, reach, approach, answer (the question). И наоборот: wait FOR, look AT, listen TO, apply FOR, pay FOR, apologise TO sb FOR sth. Один глагол — разные предлоги: agree WITH a person, agree ON a plan, agree TO a proposal.",[["The ministers discussed the budget for two hours.","Министры обсуждали бюджет два часа."],["We are still waiting for an answer.","Мы всё ещё ждём ответа."],["He apologised to the voters for the mistake.","Он извинился перед избирателями за ошибку."]]]
 ],
 traps:[["The crisis resulted to a war.","The crisis resulted in a war.","result IN (следствие)"],["The committee consists from ten members.","The committee consists of ten members.","consist OF"],["All firms must comply to the law.","All firms must comply with the law.","comply WITH"],["He apologised me for being late.","He apologised to me for being late.","apologise TO sb FOR sth"]],
 ex:[
  ["mc","The price of gas depends ___ the weather.",["on","of","from"],0,"depend on."],
  ["mc","The scandal resulted ___ his resignation.",["in","to","from"],0,"Следствие: result in."],
  ["mc","The shortage resulted ___ the drought. (причина)",["from","in","of"],0,"Причина: result from."],
  ["gap","The committee consists ___ nine members.",["of"],"consist of."],
  ["gap","Pensions account ___ a third of the budget.",["for"],"account for — составлять долю."],
  ["gap","Every company must comply ___ the law.",["with"],"comply with."],
  ["mc","Parliament ___ the new law yesterday.",["discussed","discussed about","discussed on"],0,"discuss — без предлога."],
  ["fix","We are waiting the results of the vote.",["We are waiting for the results of the vote."],"wait FOR."],
  ["fix","He insisted to see the minister.",["He insisted on seeing the minister.","He insisted on seeing the Minister."],"insist ON + -ing."],
  ["tr","Мы не можем полагаться на их обещания.",["We can't rely on their promises.","We cannot rely on their promises."],"rely on."],
  ["tr","Это решение привело к протестам.",["The decision led to protests.","This decision led to protests.","The decision resulted in protests.","This decision resulted in protests."],"lead to / result in."]
 ]},

{id:"g10exc", title:"Except, apart from, instead of, rather than", ru:"кроме, помимо, вместо, а не: except / besides / apart from / instead of / rather than", color:"blue",
 lead:"«Кроме» по-русски бывает двух видов: «все, кроме Ивана» (исключение) и «кроме английского, она знает французский» (добавление). По-английски это разные слова, и это частая ошибка. Отдельная ловушка — «вместо»: instead of + существительное или -ing.",
 sec:[
  ["except и except for: исключение","except — «кроме, за исключением»: все, кроме одного. После except идёт существительное; except for удобно в начале предложения и когда исключение — деталь: Except for a few details, the plan is good. Не говорят except of.",[["All the delegates except the Hungarian one voted in favour.","Все делегаты, кроме венгерского, проголосовали за."],["The streets were empty except for a few police officers.","Улицы были пусты, если не считать нескольких полицейских."],["I eat everything except fish.","Я ем всё, кроме рыбы."]]],
  ["apart from и besides: «помимо»","apart from может значить и «кроме» (исключение), и «помимо» (добавление). besides обычно значит «помимо, а ещё» (добавление); in addition to — то же, но формальнее. Когда речь идёт о добавлении, except не годится.",[["Apart from Russian, she speaks English and Arabic.","Помимо русского, она говорит по-английски и по-арабски."],["Besides the budget, the committee will discuss climate policy.","Помимо бюджета, комитет обсудит климатическую политику."],["Apart from the weather, the trip was perfect.","Если не считать погоды, поездка была отличной."]]],
  ["instead of и instead; rather than","instead of + существительное или -ing: instead of the old plan, instead of waiting. instead без of стоит отдельно, обычно в конце: He didn't call; he wrote instead. rather than — «а не»: She chose to negotiate rather than fight. После rather than стоит глагол в той же форме, что и перед ним; после to-инфинитива to перед вторым глаголом обычно опускают: chose to negotiate rather than fight.",[["The government chose dialogue instead of force.","Правительство выбрало диалог вместо силы."],["Let's take the train instead of driving.","Давайте поедем на поезде, а не на машине."],["Voters want solutions rather than promises.","Избиратели хотят решений, а не обещаний."]]],
  ["other than, anything but, no choice but","other than — «кроме, помимо»: nobody other than the president. no choice but to + глагол — «нет выбора, кроме как»; anything but — «что угодно, только не»: anything but simple, «совсем не простой».",[["We had no choice but to accept the offer.","У нас не было выбора, кроме как принять предложение."],["The result was anything but certain.","Результат был совсем не очевиден."],["Nobody other than the chairman can sign it.","Подписать это может только председатель."]]]
 ],
 traps:[["Everybody came except of him.","Everybody came except him.","except без of"],["Instead to wait, we left.","Instead of waiting, we left.","instead of + -ing"],["Except Russian, she speaks English and German.","Besides Russian, she speaks English and German.","«помимо» (добавление) — besides / apart from"],["He prefers to talk instead to act.","He prefers to talk rather than act.","rather than + глагол"]],
 ex:[
  ["mc","Everyone voted for the bill ___ two members.",["except","besides","instead of"],0,"Исключение — except."],
  ["mc","___ English, he speaks Spanish and German. (добавление)",["Besides","Except","Instead"],0,"Помимо — besides (или apart from)."],
  ["mc","They decided to talk ___ fight.",["rather than","instead","except"],0,"rather than + глагол."],
  ["gap","I wrote a letter ___ of calling him.",["instead"],"instead of + -ing."],
  ["gap","The room was empty ___ for one old chair.",["except","but"],"except for (but for) — если не считать."],
  ["gap","We had no choice ___ to wait.",["but"],"no choice but to."],
  ["gap","I didn't go to the party. I stayed at home ___ .",["instead"],"instead без of стоит в конце."],
  ["gap","___ from the cost, the plan has no disadvantages.",["Apart","Aside"],"Apart from (aside from) — если не считать."],
  ["fix","Everybody was there except of the director.",["Everybody was there except the director.","Everybody was there except for the director."],"except — без of."],
  ["fix","Instead to complain, he proposed a solution.",["Instead of complaining, he proposed a solution."],"instead of + -ing."],
  ["tr","Кроме нас, никто не пришёл.",["Nobody came except us.","No one came except us.","Nobody came apart from us.","No one came apart from us.","Nobody except us came.","No one except us came.","Nobody came but us.","No one came but us."],"except / apart from."]
 ]},

{id:"g10adv", title:"Place of adverbs: often, already, still, even", ru:"Место наречия: she often visits, he still hasn't answered, even the president", color:"yellow",
 lead:"По-русски наречия свободно ходят по предложению: «я часто хожу», «часто я хожу», «хожу часто». По-английски место закреплено. Частотные слова (always, often, never) и already, still, just ставятся рядом с глаголом, а слова well, hard, yesterday идут после дополнения.",
 sec:[
  ["always, often, usually, never: рядом с глаголом","Перед смысловым глаголом, но после be и после первого вспомогательного: She often visits; He is often late; We have never met; They don't often agree. Sometimes, usually, occasionally можно ставить и в начале предложения.",[["The minister rarely gives interviews.","Министр редко даёт интервью."],["I have never been to Brussels.","Я никогда не был в Брюсселе."],["They are always late for meetings.","Они всегда опаздывают на встречи."]]],
  ["already, still, yet, just","already — «уже», между вспомогательным и смысловым глаголом (has already left) или в конце ради акцента. yet — «ещё (не)», в конце отрицания и вопроса. still — «всё ещё», перед смысловым глаголом, но в отрицании перед вспомогательным: He still hasn't answered. just — «только что», рядом с глаголом.",[["The talks have already started.","Переговоры уже начались."],["The results haven't been published yet.","Результаты ещё не опубликованы."],["She still hasn't replied to my email.","Она всё ещё не ответила на моё письмо."]]],
  ["even, only, also: перед тем, к чему относятся","even («даже»), only («только»), also («также») ставятся прямо перед словом, к которому относятся. even перед подлежащим: Even the president was surprised. Перед глаголом: He didn't even read it (в отрицании: not even). only меняет смысл от места: Only I saw him (больше никто) — I only saw him (только видел).",[["Even the experts were surprised by the result.","Даже эксперты были удивлены результатом."],["He didn't even read the report.","Он даже не прочитал доклад."],["The proposal was supported only by two parties.","Предложение поддержали лишь две партии."]]],
  ["Порядок обстоятельств: не между глаголом и дополнением","Нельзя вставлять наречие между глаголом и прямым дополнением: не I like very much music, а I like music very much. Обычный порядок: глагол — дополнение — образ действия — место — время. well, badly, hard, fast — после дополнения.",[["She speaks English very well.","Она очень хорошо говорит по-английски."],["The delegation arrived in Geneva yesterday.","Делегация прибыла в Женеву вчера."],["He explained the plan clearly to the committee.","Он ясно объяснил план комитету."]]]
 ],
 traps:[["I like very much this film.","I like this film very much.","наречие не между глаголом и дополнением"],["He speaks well English.","He speaks English well.","well — после дополнения"],["She has been always late.","She has always been late.","always — после have, перед been"],["He hasn't still answered.","He still hasn't answered.","still в отрицании — перед hasn't"]],
 ex:[
  ["mc","She ___ to the cinema at weekends.",["often goes","goes often","is often going"],0,"Частотное наречие перед глаголом."],
  ["mc","They ___ on time.",["are always","always are","are being always"],0,"После be: are always."],
  ["mc","The government ___ the new budget.",["has already approved","has approved already the","already has approved"],0,"already — между has и V3."],
  ["gap","He is a pessimist: he ___ expects the worst. (always)",["always"],"Перед глаголом."],
  ["gap","The minister ___ hasn't commented on the scandal. (всё ещё)",["still"],"still перед hasn't."],
  ["gap","I haven't read the report ___ . (ещё)",["yet"],"yet — в конце отрицания."],
  ["gap","___ the experts disagreed about the cause. (даже)",["Even"],"Even перед подлежащим."],
  ["fix","I have seen already this film.",["I have already seen this film.","I have seen this film already."],"already — между have и V3 или в конце."],
  ["fix","He knows very well Chinese.",["He knows Chinese very well."],"Наречие после дополнения."],
  ["fix","We have been never to Oslo.",["We have never been to Oslo."],"never — после have."],
  ["tr","Она всё ещё живёт с родителями.",["She still lives with her parents.","She is still living with her parents."],"still перед смысловым глаголом / после be."]
 ]},

{id:"g10rep", title:"Spoken markers and repair", ru:"Разговорные маркеры: well, I mean, what I'm trying to say is, let me rephrase", color:"red",
 lead:"В живой речи нужно выиграть секунду на мысль, поправить себя, вернуться к главному. Вместо молчания и русского «ну…» есть готовые английские слова. С ними говорение звучит увереннее, даже если словарь небольшой. Эта тема для говорения: произносите примеры вслух.",
 sec:[
  ["Начало и пауза: well, let me think, how can I put it","well — мягкое начало, особенно ответа с сомнением: Well, it depends. Let me think … / Let me see … / How can I put it? — выигрыш времени. You know, like — тоже маркеры, но их нельзя ставить в каждую фразу: используйте редко.",[["Well, it depends on what you mean by democracy.","Ну, это зависит от того, что вы понимаете под демократией."],["Let me think for a second.","Дайте мне секунду подумать."],["How can I put it? The situation is complicated.","Как бы сказать? Ситуация сложная."]]],
  ["Поправить себя: I mean, or rather, sorry, I meant","I mean — «то есть, я хотел сказать» (поправка или пояснение). or rather — «вернее». Sorry, I meant … — «простите, я имел в виду». Не говорите I mistaked: такой формы нет. Глагол mistake неправильный (mistook) и значит «принять за другого» (I mistook him for his brother). Чтобы сказать «ошибся», используйте I made a mistake или I got it wrong.",[["It was in 2013, I mean 2014.","Это было в 2013, то есть в 2014."],["She is a diplomat, or rather a trade representative.","Она дипломат, вернее торговый представитель."],["Sorry, I meant the second option.","Простите, я имел в виду второй вариант."]]],
  ["Переформулировать: let me rephrase, what I'm trying to say is","Let me rephrase that — «позвольте сказать иначе». What I'm trying to say is that … — «я пытаюсь сказать, что». In other words — «другими словами». Let me + глагол без to. Если собеседник не понял: Let me explain.",[["Let me rephrase that: the plan is too expensive.","Скажу иначе: план слишком дорогой."],["What I'm trying to say is that the law is unclear.","Я пытаюсь сказать, что закон неясен."],["In other words, nobody is responsible.","Другими словами, никто не отвечает."]]],
  ["Не хватает слова и порядок мыслей","Забыли слово: What's the word? / I can't remember the word, but it's a kind of … / It's something like … Структура речи: first of all, then, anyway (вернёмся к теме), as I was saying, to sum up (подведём итог), to be honest.",[["I can't think of the word. It's a kind of tax.","Не могу вспомнить слово. Это вид налога."],["Anyway, as I was saying, the budget is too small.","Так или иначе, как я говорил, бюджет слишком мал."],["To sum up, we need more time.","Подведу итог: нам нужно больше времени."]]]
 ],
 traps:[["Sorry, I mistaked. I meant 2014.","Sorry, I made a mistake. I meant 2014.","формы mistaked нет: make a mistake / get it wrong"],["Let me to rephrase it.","Let me rephrase it.","let + глагол без to"],["How do you say this on English?","How do you say this in English?","in English"],["I don't remember how it will be in English.","I don't remember how to say it in English.","how to say it"]],
 ex:[
  ["mc","The meeting is on Monday, ___ Tuesday.",["I mean","by the way","for example"],0,"Поправка: I mean."],
  ["mc","Sorry, I lost my train of thought. ___ , as I was saying …",["Anyway","Moreover","Instead"],0,"Anyway — вернуться к теме."],
  ["mc","I'll say it differently. Let me ___ .",["rephrase that","to rephrase that","rephrasing"],0,"Let me + глагол без to."],
  ["gap","___ , I'm not sure that I agree. (русское «ну…»)",["Well","Hmm","Um","Er","Actually","Honestly"],"Well — мягкое начало ответа."],
  ["gap","What I'm trying to ___ is that we need more time. (сказать)",["say"],"What I'm trying to say is …"],
  ["gap","She is a historian, or ___ a political scientist.",["rather"],"or rather — вернее."],
  ["gap","I can't remember the word. It's a ___ of insurance.",["kind","sort","type"],"a kind / sort / type of."],
  ["fix","Sorry, I mistaked.",["Sorry, I made a mistake.","Sorry, I got it wrong."],"Формы mistaked нет: make a mistake / get it wrong."],
  ["fix","Let me to explain.",["Let me explain."],"let + глагол без to."],
  ["tr","Другими словами, мы не готовы.",["In other words, we are not ready.","In other words, we're not ready."],"In other words."],
  ["tr","Подведу итог: нужна помощь.",["To sum up, we need help.","To sum up, we need some help.","Let me sum up: we need help."],"To sum up."]
 ]},

{id:"g10num", title:"Dates, years, numbers and per cent aloud", ru:"Даты, годы, числа, проценты вслух: nineteen ninety-one, the ninth of May, twenty-five per cent", color:"blue",
 lead:"Числа по-английски читают иначе, чем по-русски. Года делят на две пары цифр, в числах ставят and (британский вариант), а после hundred и thousand нет окончания -s. Эта тема для говорения: произносите цифры вслух.",
 sec:[
  ["Годы вслух","Две пары цифр: 1991 — nineteen ninety-one; 1776 — seventeen seventy-six; 2014 — twenty fourteen; 2005 — two thousand and five (или twenty oh five); 2000 — two thousand. Предлог in и год без лишних слов: in 2014 (не in the year of 2014). Десятилетия: in the 1990s (the nineties).",[["The Soviet Union collapsed in 1991.","СССР распался в 1991 году."],["The treaty was signed in 2014.","Договор подписали в 2014 году."],["In the 1990s, the economy changed completely.","В 1990-е экономика изменилась полностью."]]],
  ["Даты вслух и предлоги","Читаем порядковые числа: the ninth of May или May the ninth (письменно 9 May, 9th May). Предлоги: on + дата или день недели (on 9 May, on Monday), in + месяц или год (in May, in 2014), at — время суток (at night, at 5 pm).",[["The summit starts on the twelfth of June.","Саммит начинается двенадцатого июня."],["The conference ended on 9 May.","Конференция закончилась 9 мая."],["The election will be held in November.","Выборы пройдут в ноябре."]]],
  ["Числа: hundred, thousand, million","После числительного hundred, thousand, million без -s: three hundred people, two million voters. С -s только когда нет числа: hundreds of people. И — перед десятками в британском варианте: 1,250 — one thousand two hundred and fifty. Запятая отделяет тысячи, точка — десятые: 0.5 — nought point five; 3/4 — three quarters; 1/2 — a half.",[["About three hundred people attended.","Присутствовало около трёхсот человек."],["Hundreds of protesters gathered outside.","Сотни протестующих собрались снаружи."],["The population is 2.5 million.","Население составляет 2,5 миллиона."]]],
  ["Проценты и изменение","25% — twenty-five per cent (американский вариант percent). Проценты с of: forty per cent of voters. Рост с предлогом by (на сколько) и to (до какого): rose by 5 per cent to 12 per cent. percentage point — процентный пункт. С per cent глагол по подлежащему: Ten per cent of the money was lost; Forty per cent of voters were undecided.",[["Unemployment rose by two percentage points last year.","Безработица выросла на два процентных пункта за прошлый год."],["Forty per cent of voters are still undecided.","Сорок процентов избирателей всё ещё не определились."],["The rate fell from eight to six per cent.","Ставка упала с восьми до шести процентов."]]]
 ],
 traps:[["three hundreds people","three hundred people","после числа — без -s"],["in the year of 2014","in 2014","in 2014, без the year of"],["in 9 May","on 9 May","дата — on"],["twenty-five percents","twenty-five per cent","per cent — без -s"]],
 ex:[
  ["mc","How do you read 1991?",["nineteen ninety-one","one thousand nine hundred ninety-one","ten ninety-one"],0,"Год — две пары цифр."],
  ["mc","The conference starts ___ 14 March.",["on","in","at"],0,"Дата — on."],
  ["mc","Two ___ voters took part.",["million","millions","millions of"],0,"После числа — без -s."],
  ["gap","1776 is read as seventeen ___ .",["seventy-six"],"seventy-six."],
  ["gap","2014 is read as twenty ___ .",["fourteen"],"twenty fourteen."],
  ["gap","Thousands ___ people marched through the capital.",["of"],"Без числа: thousands of."],
  ["gap","Prices rose ___ five per cent.",["by"],"rose by — на сколько."],
  ["gap","0.5 is read as nought ___ five.",["point"],"nought point five."],
  ["fix","He was born in the year of 1985.",["He was born in 1985."],"in 1985, без the year of."],
  ["fix","About two thousands people came.",["About two thousand people came."],"two thousand."],
  ["tr","Выборы пройдут 5 ноября.",["The election will be held on 5 November.","The election will be held on 5th November.","The election will take place on 5 November.","The election will take place on 5th November.","The election will be held on the fifth of November.","The election will be held on November 5.","The election will be held on November the fifth.","The elections will be held on 5 November."],"on + дата."]
 ]},

{id:"g10pos", title:"'s and of", ru:"Притяжательность: the President's speech или the end of the war", color:"yellow",
 lead:"По-русски «речь президента» и «конец войны» строятся одинаково: существительное + родительный падеж. По-английски два способа: 's (для людей, стран, групп, времени) и of (для вещей и абстракций). Обычная ошибка — сказать the Minister speech вообще без 's.",
 sec:[
  ["'s для людей, животных, стран и групп","Владелец-человек, страна, организация: the President's speech, Russia's economy, the government's decision. Единственное число — 's (the minister's), множественное на -s — только апостроф (the ministers' meeting), неправильное множественное — 's (children's, people's). Артикля перед вещью нет: the President's speech, а не the President's the speech.",[["The President's speech lasted an hour.","Речь президента длилась час."],["The government's decision surprised the markets.","Решение правительства удивило рынки."],["The delegates' hotel is near the airport.","Гостиница делегатов рядом с аэропортом."]]],
  ["of для вещей и абстракций","Вещи и абстракции — of: the end of the war, the capital of France, the roof of the building, the cause of the crisis. Для вещей обычно выбирают of: the roof of the building (the building's roof тоже встречается, но реже, особенно в письменной речи). Многие слова образуют устойчивые сочетания: a member of the committee.",[["The end of the war changed everything.","Конец войны всё изменил."],["Paris is the capital of France.","Париж — столица Франции."],["She is a member of the committee.","Она член комитета."]]],
  ["'s со временем и количеством; без существительного","Время и мера: yesterday's news, a week's holiday, two years' experience, today's meeting. Если существительное понятно из контекста, его опускают: at the doctor's (в приёмной врача), at Maria's. Двойной оборот: a friend of mine, a colleague of the minister's.",[["Yesterday's meeting was cancelled.","Вчерашнее заседание отменили."],["She has two years' experience in the ministry.","У неё двухлетний опыт работы в министерстве."],["He is a friend of mine.","Он мой друг."]]],
  ["Длинные названия и несколько владельцев","В длинной группе 's идёт в конце: the Minister of Defence's statement; the Prime Minister of Canada's visit звучит громоздко — лучше the visit of the Prime Minister of Canada. Два владельца: Tom and Ann's house (общий дом), Tom's and Ann's books (у каждого свои).",[["The Minister of Defence's statement shocked the allies.","Заявление министра обороны шокировало союзников."],["Tom and Ann's flat is in the centre.","Квартира Тома и Анны в центре."],["Tom's and Ann's opinions differ.","Мнения Тома и Анны разные."]]]
 ],
 traps:[["the Minister speech","the Minister's speech","'s показывает владельца"],["the book of my friend","my friend's book","владелец-человек — обычно 's"],["the childrens toys","the children's toys","неправильное множественное — children's"],["a friend of me","a friend of mine","a friend of + притяжательное местоимение"]],
 ex:[
  ["mc","The ___ speech lasted an hour. (президент)",["president's","president","of president"],0,"Человек — 's."],
  ["mc","The ___ decision surprised everyone. (несколько министров)",["ministers'","minister's","ministers"],0,"Множественное на -s: ministers'."],
  ["mc","He is a colleague ___ .",["of mine","of me","mine's"],0,"A colleague of mine."],
  ["gap","I'm going to the dentist___ . (к стоматологу)",["'s","’s"],"at the dentist's."],
  ["gap","the roof ___ the building",["of"],"Для вещей: of."],
  ["gap","The ___ rights must be protected. (дети)",["children's"],"children's — неправильное множественное."],
  ["gap","She has two ___ experience. (года)",["years'","years’"],"two years' experience."],
  ["fix","The Minister speech was long.",["The Minister's speech was long.","The minister's speech was long."],"Владелец-человек — 's."],
  ["fix","The childrens toys are on the floor.",["The children's toys are on the floor."],"Неправильное множественное — children's."],
  ["tr","Заявление министра вызвало споры.",["The minister's statement caused controversy.","The minister's statement caused a controversy.","The minister's statement provoked controversy.","The minister's statement caused debate.","The Minister's statement caused controversy."],"'s + без артикля перед statement."]
 ]},

{id:"g10cau", title:"Cause and effect", ru:"Причина и следствие: because of, due to, owing to, as a result, therefore, so that", color:"red",
 lead:"Причину и следствие мы выражаем союзами «потому что», «из-за», «поэтому», «чтобы». В английском они требуют разных конструкций: because + предложение, because of + существительное, so that — цель. Эта тема постоянно нужна в аргументации и в письме.",
 sec:[
  ["Причина: because, since, as + предложение; because of, due to + существительное","because / since / as + подлежащее + глагол: because the talks failed. because of / due to / owing to / thanks to + существительное или -ing: because of the failure. thanks to — причина хорошая. Нельзя ставить because of перед целым предложением.",[["The match was cancelled because it was raining.","Матч отменили, потому что шёл дождь."],["The match was cancelled because of the rain.","Матч отменили из-за дождя."],["Thanks to the new law, prices fell.","Благодаря новому закону цены упали."]]],
  ["Следствие: so, therefore, as a result, consequently","so — разговорное, перед ним ставится запятая. therefore, consequently, as a result — формальные, в начале предложения с запятой или после подлежащего: The talks failed. As a result, prices rose. as a result of + существительное — «в результате». Because и so в одном предложении не ставят.",[["The talks failed, so prices rose.","Переговоры провалились, поэтому цены выросли."],["The talks failed. As a result, prices rose.","Переговоры провалились. В результате цены выросли."],["Prices have therefore risen sharply.","Поэтому цены резко выросли."]]],
  ["Цель и степень: so that, in order to, so … that, such … that","so that + can / could / will / would — цель: He spoke slowly so that everyone could understand. in order to + глагол — цель с тем же подлежащим. so + прилагательное + that — «настолько … что»; such + (a) прилагательное + существительное + that: such a long speech that…",[["She spoke slowly so that everyone could understand.","Она говорила медленно, чтобы все поняли."],["He left early in order to avoid the traffic.","Он ушёл раньше, чтобы не стоять в пробке."],["The speech was so long that people left.","Речь была такой долгой, что люди ушли."]]],
  ["Глаголы и обороты: cause, lead to, result in, be due to, stem from","cause + дополнение — вызывать. lead to / result in — приводить к. be due to / result from / stem from — быть следствием. Не путайте направление: The cut caused the protest (причина — подлежащее); The protest was due to the cut (причина — после due to).",[["The cut caused the protest.","Сокращение вызвало протест."],["The protest was due to the cut.","Протест был вызван сокращением."],["The delay stems from a lack of funding.","Задержка происходит из-за нехватки средств."]]]
 ],
 traps:[["Because of the talks failed, prices rose.","Because the talks failed, prices rose.","because + предложение; because of + существительное"],["Because it was raining, so we stayed at home.","Because it was raining, we stayed at home.","because и so вместе не ставят"],["We left early so that don't miss the train.","We left early so that we wouldn't miss the train.","so that + подлежащее + глагол"],["The war resulted from thousands of deaths.","The war resulted in thousands of deaths.","result IN — следствие"]],
 ex:[
  ["mc","The flight was delayed ___ the storm.",["because of","because","so"],0,"Существительное — because of."],
  ["mc","The flight was delayed ___ there was a storm.",["because","because of","due to"],0,"Предложение — because."],
  ["mc","He studied hard ___ he could pass the exam.",["so that","because of","therefore"],0,"Цель — so that."],
  ["gap","The economy slowed. ___ a result, unemployment rose.",["As"],"As a result."],
  ["gap","The strike was ___ to low pay.",["due"],"be due to; owing to после be обычно не ставят."],
  ["gap","The meeting was so boring ___ half the audience fell asleep.",["that"],"so … that."],
  ["gap","It was ___ a cold day that we stayed in.",["such"],"such a + существительное … that."],
  ["fix","Owing the storm, the airport closed.",["Owing to the storm, the airport closed."],"owing to."],
  ["fix","Because of he was ill, he stayed home.",["Because he was ill, he stayed home.","Because of his illness, he stayed home.","Because of being ill, he stayed home."],"because + предложение."],
  ["tr","Из-за кризиса многие потеряли работу.",["Because of the crisis, many people lost their jobs.","Many people lost their jobs because of the crisis.","Due to the crisis, many people lost their jobs.","Many people lost their jobs due to the crisis.","Owing to the crisis, many people lost their jobs.","Because of the crisis, many lost their jobs.","Many lost their jobs because of the crisis.","Many people lost their jobs owing to the crisis."],"because of / due to + существительное."]
 ]},

{id:"g10iq", title:"Indirect questions", ru:"Вложенные вопросы: Could you tell me where the embassy is?", color:"blue",
 lead:"В прямом вопросе есть do/does и перестановка: Where is the embassy? Where does he live? Но вежливый вопрос — «Не подскажете, где посольство?» — строится как повествовательное предложение: Could you tell me where the embassy is? Это частая ошибка и очень полезная конструкция.",
 sec:[
  ["Прямой порядок слов после вводной фразы","После Could you tell me, Do you know, I wonder, I'd like to know, I have no idea — подлежащее, потом глагол, как в обычном предложении. Вспомогательное do / does / did исчезает; время и форма глагола возвращаются в обычные: Where does he live? — Do you know where he lives?",[["Could you tell me where the embassy is?","Не подскажете, где находится посольство?"],["Do you know what time the vote starts?","Вы знаете, во сколько начинается голосование?"],["I wonder why the talks failed.","Интересно, почему провалились переговоры."]]],
  ["Вопросы «да / нет»: if и whether","Вопрос без вопросительного слова превращается в придаточное с if или whether. Do you know if the bank is open? Whether часто в письме и с or not: I don't know whether he will come or not. Вопросительный знак — только если вся фраза вопрос (Do you know …?), а не I wonder.",[["Do you know if the bank is open today?","Вы не знаете, открыт ли банк сегодня?"],["I don't know whether the minister will resign.","Не знаю, уйдёт ли министр в отставку."],["Could you tell me whether this seat is free?","Скажите, это место свободно?"]]],
  ["Если вопросительное слово — подлежащее","Who, what, which как подлежащее порядок не меняют: Who won the election? — Do you know who won the election? Не нужно добавлять do. Если слово — дополнение, порядок прямой: What did he say? — I don't know what he said.",[["Do you know who won the election?","Вы знаете, кто выиграл выборы?"],["I'd like to know what happened.","Я хочу знать, что произошло."],["Nobody can explain how it works.","Никто не может объяснить, как это работает."]]],
  ["Вежливые начала и пересказ вопроса","Вежливые начала: Could you tell me …, Would you mind telling me …, Do you happen to know …, I was wondering if … Пересказ тоже прямой порядок и сдвиг времени: He asked where I lived. She asked if I had finished.",[["Would you mind telling me where the station is?","Не могли бы вы сказать, где вокзал?"],["I was wondering if you could help me.","Я хотел спросить, не могли бы вы помочь."],["She asked where I lived.","Она спросила, где я живу."]]]
 ],
 traps:[["Could you tell me where is the embassy?","Could you tell me where the embassy is?","после вводной фразы — прямой порядок"],["Do you know what does it mean?","Do you know what it means?","нет do / does"],["I wonder does he agree.","I wonder whether he agrees.","if / whether вместо перестановки"],["She asked me where did I live.","She asked me where I lived.","в пересказе — прямой порядок и сдвиг времени"]],
 ex:[
  ["mc","Could you tell me ___ ?",["where the bank is","where is the bank","where does the bank is"],0,"Прямой порядок."],
  ["mc","Do you know ___ the meeting starts?",["what time","what time does","what time is"],0,"Do you know what time the meeting starts?"],
  ["mc","I wonder ___ he will come.",["whether","do","that"],0,"Вопрос «да / нет» — whether / if."],
  ["gap","I don't know where he ___ . (live)",["lives"],"Прямой порядок: he lives."],
  ["gap","Do you know ___ the minister has resigned? (ли)",["if","whether"],"if / whether."],
  ["gap","Could you tell me what time it ___ ?",["is"],"Прямой порядок: it is."],
  ["gap","Do you know who ___ the letter? (написал)",["wrote","has written"],"Who — подлежащее, do не нужен."],
  ["fix","Do you know how much does it cost?",["Do you know how much it costs?"],"После Do you know — прямой порядок."],
  ["fix","She asked me where did I work.",["She asked me where I worked."],"Прямой порядок и сдвиг времени."],
  ["tr","Вы не знаете, где находится посольство?",["Do you know where the embassy is?","Could you tell me where the embassy is?","Do you know where the embassy is located?","Can you tell me where the embassy is?"],"Прямой порядок: where the embassy is."]
 ]},

{id:"g10how", title:"How ...? What ... like? Which or what?", ru:"How long, how often, What is it like?, Which или What, Who called?", color:"yellow",
 lead:"Русскоязычные часто строят вопросы по-русски и ошибаются: «How much time takes?», «How is she like?», «Which time is it?». Здесь собраны вопросы, которые нужны на каждом шагу в разговоре: how + прилагательное, What … like, which и what, и вопросы к подлежащему без do.",
 sec:[
  ["How + прилагательное или наречие","how long — как долго; how far — как далеко; how often — как часто; how many / much — сколько; how old, how tall, how big. Говорят How long does it take?, а не How long time. Также: how long have you lived here? — present perfect.",[["How long does the flight take?","Сколько длится перелёт?"],["How often do you meet?","Как часто вы встречаетесь?"],["How far is the airport from the centre?","Как далеко аэропорт от центра?"]]],
  ["What … like? и How …?","What is she like? — о характере и свойствах (какая она). How is she? — о самочувствии. What does it look like? — как выглядит. What's the weather like? — какая погода. How's the weather? — тоже говорят, но реже. Ответ на What is it like?: прилагательное или описание.",[["What is the new minister like?","Что за человек новый министр?"],["What does the building look like?","Как выглядит это здание?"],["What's the weather like in Berlin?","Какая погода в Берлине?"]]],
  ["Which и what","what — выбор из открытого круга: What time is it? What languages do you speak? which — выбор из известного набора: Which of the two candidates do you support? Which side are you on? Time — только what time, не which time.",[["What time does the debate start?","Во сколько начинаются дебаты?"],["Which of these two plans do you prefer?","Какой из этих двух планов вы предпочитаете?"],["What languages do you speak?","На каких языках вы говорите?"]]],
  ["Вопрос к подлежащему: без do","Если who / what — подлежащее, порядок как в утверждении: Who called you? What happened? Who wrote this report? Если вопросительное слово — дополнение: Who did you call? What did she say? Если спрашиваете, кто выполнил действие, do не нужен; если спрашиваете, кого или что, do нужен.",[["Who signed the agreement?","Кто подписал соглашение?"],["What happened at the meeting?","Что произошло на заседании?"],["Who did the president meet?","С кем встретился президент?"]]]
 ],
 traps:[["How long time does it take?","How long does it take?","how long — без time"],["How is she like?","What is she like?","характер — What … like"],["Who did call you?","Who called you?","Who — подлежащее, do нет"],["Which time is it?","What time is it?","с time — what"]],
 ex:[
  ["mc","___ is the capital from here?",["How far","How long time","How often"],0,"Расстояние — how far."],
  ["mc","What's your new boss ___ ?",["like","as","how"],0,"What is he like?"],
  ["mc","___ time does the train leave?",["What","Which","How"],0,"What time."],
  ["gap","___ often do you travel abroad?",["How"],"How often."],
  ["gap","What does she look ___ ?",["like"],"look like."],
  ["gap","___ of the two proposals do you prefer?",["Which"],"Известный набор из двух — which."],
  ["gap","Who ___ the speech? (написал)",["wrote","has written"],"Who — подлежащее, без did."],
  ["fix","Who did write this report?",["Who wrote this report?"],"Who — подлежащее, did не нужен."],
  ["fix","How is the new teacher like?",["What is the new teacher like?"],"What … like."],
  ["tr","Как долго длится заседание?",["How long does the meeting last?","How long is the meeting?","How long does the session last?","How long does the meeting take?"],"How long does it last?"]
 ]},

{id:"g10pp", title:"Present Perfect with time markers", ru:"Present Perfect: since, for, yet, already, so far, over the past decade — и Past Simple с ago, in 2014", color:"red",
 lead:"Чаще всего русскоязычные путают Present Perfect и Past Simple. Выбор определяют маркеры времени. Если есть слово «в 2014 году», «вчера», «два года назад» — Past Simple. Если период незакончен (с 2014 года, за последние годы, пока) — Present Perfect.",
 sec:[
  ["since и for: как давно","since + точка во времени: since 2014, since Monday, since the war began. for + отрезок: for ten years, for a long time. Вопрос How long …? — Present Perfect (или Present Perfect Continuous). У нас в русском настоящее время: «Я живу здесь с 2014». По-английски I have lived here since 2014, не I live.",[["She has been a minister since 2019.","Она министр с 2019 года."],["We have known each other for ten years.","Мы знакомы десять лет."],["How long have you worked here?","Как давно вы здесь работаете?"]]],
  ["already, yet, just, so far, ever, never","already — «уже»; yet — «ещё (не)» в отрицаниях и вопросах; just — «только что»; so far — «пока, до сих пор»; ever и never — «когда-либо» и «никогда» в опыте. Все они связывают прошлое с сегодняшним моментом.",[["The committee has already approved the budget.","Комитет уже одобрил бюджет."],["Have you finished yet?","Вы уже закончили?"],["So far, nobody has resigned.","Пока никто не ушёл в отставку."]]],
  ["Период, не закончившийся сейчас","over the past decade, in recent years, in the last few months, this week / this year, since then, recently, lately — период ещё идёт, поэтому Present Perfect: The economy has grown over the past decade. Если период закончился (last year, in 2014) — Past Simple: The economy grew last year.",[["Prices have risen sharply in recent years.","Цены резко выросли за последние годы."],["The country has changed a lot over the past decade.","Страна сильно изменилась за последнее десятилетие."],["Has he called this morning? (утро ещё идёт)","Он звонил сегодня утром?"]]],
  ["Past Simple: ago, in 2014, yesterday, when …?","Если названо точное время — Past Simple: yesterday, last year, two years ago, in 2014, at that time, when? Не бывает Present Perfect с ago и с конкретной датой. It's the first time + Present Perfect: It's the first time I've been here.",[["The treaty was signed two years ago.","Договор подписали два года назад."],["He resigned in 2020.","Он ушёл в отставку в 2020 году."],["When did you arrive?","Когда вы приехали?"]]]
 ],
 traps:[["I live here since 2014.","I have lived here since 2014.","с … по сей день — Present Perfect"],["He has resigned in 2020.","He resigned in 2020.","точное время — Past Simple"],["I have seen him yesterday.","I saw him yesterday.","yesterday — Past Simple"],["How long do you know him?","How long have you known him?","How long — Present Perfect"]],
 ex:[
  ["mc","She ___ in Brussels since 2018.",["has worked","worked","works"],0,"since + Present Perfect."],
  ["mc","The treaty ___ two years ago.",["was signed","has been signed","is signed"],0,"ago — Past Simple."],
  ["mc","So far, the talks ___ no result.",["have produced","produced","produce"],0,"So far — Present Perfect."],
  ["gap","He ___ (live) here for twenty years, and he isn't going to move.",["has lived","has been living"],"for + период, который ещё продолжается."],
  ["gap","I haven't finished the report ___ . (ещё)",["yet"],"yet."],
  ["gap","The war ___ (end) in 1945.",["ended"],"Конкретный год — Past Simple."],
  ["gap","Over the past decade, inflation ___ (fall).",["has fallen","has been falling"],"over the past decade — Present Perfect."],
  ["fix","I am a member of this party since 2010.",["I have been a member of this party since 2010."],"since — Present Perfect."],
  ["fix","We have met three years ago.",["We met three years ago."],"ago — Past Simple."],
  ["tr","Мы знакомы с 2015 года.",["We have known each other since 2015.","We've known each other since 2015."],"since + Present Perfect."],
  ["tr","Он выступил с речью вчера.",["He gave a speech yesterday.","He made a speech yesterday.","He delivered a speech yesterday."],"yesterday — Past Simple."]
 ]}
);

TTF.sentences = TTF.sentences || [];
TTF.sentences.push(
["xg10vp1","g10vp","Исход голосования зависит от явки.","The outcome of the vote depends on the turnout.|The result of the vote depends on the turnout."],
["xg10vp2","g10vp","Это решение привело к кризису.","This decision led to a crisis.|This decision resulted in a crisis.|The decision resulted in a crisis.|The decision led to a crisis."],
["xg10vp3","g10vp","Комитет состоит из девяти человек.","The committee consists of nine people.|The committee consists of nine members.","g"],
["xg10vp4","g10vp","Все компании обязаны соблюдать закон.","All companies must comply with the law.|All companies have to comply with the law."],
["xg10exc1","g10exc","Все проголосовали за, кроме одного.","Everyone voted in favour except one.|Everybody voted in favour except one.|Everyone voted for it except one.|Everybody voted for it except one."],
["xg10exc2","g10exc","Помимо английского, он знает французский.","Besides English, he knows French.|Apart from English, he knows French.|Besides English, he speaks French.|Apart from English, he speaks French."],
["xg10exc3","g10exc","Мы пошли пешком вместо того, чтобы ехать на автобусе.","We walked instead of taking the bus.|We went on foot instead of taking the bus.","g"],
["xg10exc4","g10exc","У нас не было выбора, кроме как согласиться.","We had no choice but to agree.|We had no choice other than to agree."],
["xg10adv1","g10adv","Министр редко даёт интервью.","The minister rarely gives interviews.|The minister seldom gives interviews."],
["xg10adv2","g10adv","Они всё ещё не ответили.","They still haven't answered.|They still have not answered.|They still haven't replied.|They still have not replied."],
["xg10adv3","g10adv","Я очень люблю этот город.","I like this city very much.|I love this city very much.|I really like this city.|I really love this city.","g"],
["xg10adv4","g10adv","Даже эксперты не смогли это объяснить.","Even the experts couldn't explain it.|Even the experts could not explain it.|Even experts couldn't explain it."],
["xg10rep1","g10rep","Это было в 2013, то есть в 2014.","It was in 2013, I mean 2014.|It was in 2013, or rather 2014."],
["xg10rep2","g10rep","Позвольте, я скажу иначе.","Let me rephrase that.|Let me put it differently.|Let me say it differently.","g"],
["xg10rep3","g10rep","Я пытаюсь сказать, что закон неясен.","What I'm trying to say is that the law is unclear.|What I am trying to say is that the law is unclear."],
["xg10rep4","g10rep","Подведу итог: нам нужно больше времени.","To sum up, we need more time.|Let me sum up: we need more time."],
["xg10num1","g10num","Выборы пройдут десятого июня.","The election will be held on the tenth of June.|The election will be held on 10 June.|The election will be held on June the tenth.|The election will take place on the tenth of June.|The elections will be held on 10 June."],
["xg10num2","g10num","В 1990-е годы всё изменилось.","In the 1990s everything changed.|Everything changed in the 1990s.|In the nineties everything changed.|Everything changed in the nineties."],
["xg10num3","g10num","Около трёхсот человек пришли на митинг.","About three hundred people came to the rally.|About three hundred people attended the rally.","g"],
["xg10num4","g10num","Безработица выросла на два процентных пункта.","Unemployment rose by two percentage points.|Unemployment has risen by two percentage points."],
["xg10pos1","g10pos","Речь президента длилась час.","The President's speech lasted an hour.|The President's speech lasted one hour.|The president's speech lasted an hour."],
["xg10pos2","g10pos","Столица Франции — Париж.","Paris is the capital of France.|The capital of France is Paris."],
["xg10pos3","g10pos","Вчерашние новости меня расстроили.","Yesterday's news upset me.|Yesterday's news made me upset.","g"],
["xg10pos4","g10pos","Он мой старый друг.","He is an old friend of mine.|He's an old friend of mine.|He is my old friend.|He's my old friend."],
["xg10cau1","g10cau","Из-за дождя матч отменили.","The match was cancelled because of the rain.|The match was cancelled due to the rain.|Because of the rain, the match was cancelled.|Due to the rain, the match was cancelled.|The match was called off because of the rain."],
["xg10cau2","g10cau","Переговоры провалились, поэтому цены выросли.","The talks failed, so prices rose.|The talks failed and, as a result, prices rose.|The talks failed. As a result, prices rose.|The talks failed, and therefore prices rose.|The talks failed. Therefore, prices rose."],
["xg10cau3","g10cau","Он говорил медленно, чтобы все поняли.","He spoke slowly so that everyone could understand.|He spoke slowly so that everybody could understand."],
["xg10cau4","g10cau","Речь была настолько длинной, что люди ушли.","The speech was so long that people left.|The speech was so long that the people left."],
["xg10iq1","g10iq","Не подскажете, где находится посольство?","Could you tell me where the embassy is?|Can you tell me where the embassy is?|Could you tell me where the embassy is located?"],
["xg10iq2","g10iq","Вы знаете, во сколько начинается голосование?","Do you know what time the vote starts?|Do you know what time the voting starts?|Do you know what time the vote begins?"],
["xg10iq3","g10iq","Не знаю, откроется ли банк сегодня.","I don't know if the bank will open today.|I don't know whether the bank will open today.|I do not know if the bank will be open today.","g"],
["xg10iq4","g10iq","Она спросила, где я работаю.","She asked where I worked.|She asked me where I worked.|She asked where I was working.|She asked me where I was working."],
["xg10how1","g10how","Сколько длится перелёт?","How long does the flight take?|How long is the flight?|How long does the flight last?"],
["xg10how2","g10how","Какой он человек?","What is he like?|What's he like?","g"],
["xg10how3","g10how","Во сколько начинаются дебаты?","What time do the debates start?|What time does the debate start?|What time do the debates begin?|What time does the debate begin?"],
["xg10how4","g10how","Кто подписал этот договор?","Who signed this treaty?|Who signed this agreement?|Who has signed this treaty?|Who signed the treaty?"],
["xg10pp1","g10pp","Она министр с 2019 года.","She has been a minister since 2019.|She has been the minister since 2019."],
["xg10pp2","g10pp","Договор подписали два года назад.","The treaty was signed two years ago.|The agreement was signed two years ago."],
["xg10pp3","g10pp","Мы знаем друг друга десять лет.","We have known each other for ten years.|We've known each other for ten years.","g"],
["xg10pp4","g10pp","За последнее десятилетие цены сильно выросли.","Prices have risen sharply over the past decade.|Prices have risen a lot over the past decade.|Over the past decade, prices have risen sharply.|Over the past decade, prices have risen a lot.|Prices have risen sharply in the past decade."]
);
