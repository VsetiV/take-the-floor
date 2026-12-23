/* Grammar topics, part 5: obligation, confusing words, question tags, causatives. Examples mix everyday life and politics. */
window.TTF = window.TTF || {};
TTF.grammar = TTF.grammar || [];
TTF.grammar.push(
{id:"obl", title:"Must, have to, should", ru:"Долженствование: must, have to, should, need", color:"red",
 lead:"Русские «должен», «надо», «нужно», «следует» распадаются на несколько слов. Главное — различать необходимость, совет, запрет и «не обязательно».",
 sec:[
  ["Must и have to — необходимость","Must — говорящий сам считает это нужным; правила и надписи. Have to — обязанность извне: работа, закон. В прошлом — только had to.",[["I must call my mum tonight.","Мне надо позвонить маме вечером (сам так решил)."],["I have to wear a uniform at work.","На работе я должен носить форму (правило)."],["We had to wait for two hours.","Нам пришлось ждать два часа."]]],
  ["Mustn't и don't have to — совсем разное","Mustn't — нельзя. Don't have to, don't need to, needn't — не обязательно.",[["You mustn't smoke here.","Здесь нельзя курить."],["You don't have to come if you're busy.","Можешь не приходить, если занят."],["Members don't have to agree on everything.","Членам не обязательно соглашаться во всём."]]],
  ["Should и ought to — совет, мнение","«Следует», «стоит», «лучше бы». Should have + V3 — упрёк: «надо было».",[["You should see a doctor.","Тебе стоит сходить к врачу."],["The government should invest more in education.","Правительству следует больше вкладывать в образование."],["You should have told me.","Надо было мне сказать."]]],
  ["Can, could, may — разрешение и просьба","Can I...? — нейтрально, Could I...? — вежливее, May I...? — формально.",[["Can I sit here?","Можно здесь сесть?"],["Could you send me the file?","Не могли бы вы прислать файл?"],["May I ask a question?","Позвольте задать вопрос."]]]
 ],
 traps:[["You mustn't come tomorrow, it's Sunday.","You don't have to come tomorrow, it's Sunday.","«не обязательно» — don't have to; mustn't = нельзя"],["I must to go.","I must go.","после must нет to"],["Yesterday I must work late.","Yesterday I had to work late.","в прошлом — had to"],["You should to try it.","You should try it.","после should нет to (но ought to)"]],
 ex:[
  ["mc","You ___ use your phone during the exam. It's forbidden.",["don't have to","mustn't","needn't"],1,"Запрет — mustn't."],
  ["mc","It's Saturday tomorrow, so I ___ get up early.",["mustn't","don't have to","shouldn't"],1,"Нет необходимости — don't have to."],
  ["mc","I ___ work late yesterday, so I missed the film.",["must","had to","have to"],1,"Прошлое — had to."],
  ["mc","You look tired. You ___ go to bed earlier.",["should","must to","have"],0,"Совет — should."],
  ["gap","You ___ (not / need) to bring anything — we have everything.",["don't need","do not need"],"Нет необходимости — don't need to."],
  ["gap","Candidates ___ (have to) collect 100,000 signatures to register.",["have to"],"Требование закона — have to."],
  ["gap","You should ___ (tell) me earlier — now it's too late.",["have told"],"Упрёк о прошлом — should have + V3."],
  ["fix","You mustn't pay — the museum is free.",["You don't have to pay — the museum is free.","You don't need to pay — the museum is free.","You needn't pay — the museum is free.","You do not have to pay — the museum is free.","You do not need to pay — the museum is free."],"Не обязательно — don't have to."],
  ["fix","We must to respect the rules.",["We must respect the rules."],"После must — без to."],
  ["tr","Тебе не нужно мне платить.",["You don't need to pay me.","You don't have to pay me.","You needn't pay me."],"Нет необходимости."],
  ["tr","Вчера мне пришлось ждать врача два часа.",["Yesterday I had to wait for the doctor for two hours.","I had to wait two hours for the doctor yesterday."],"В прошлом — had to."],
  ["tr","Государство должно защищать права граждан.",["The state must protect the rights of its citizens.","The state should protect citizens' rights.","The state has to protect the rights of citizens."],"Must, should или has to."]
 ]},
{id:"conf", title:"Confusing words", ru:"Слова-ловушки: make / do, say / tell и другие", color:"blue",
 lead:"Русским «делать», «говорить», «брать» в английском соответствуют разные слова. Запоминайте их вместе с типичными сочетаниями.",
 sec:[
  ["Make или do","Make — создать результат: make a decision, a mistake, a plan, progress, money, a speech. Do — деятельность, работа: do homework, research, business, a favour, your best.",[["She made a mistake in the report.","Она сделала ошибку в отчёте."],["I need to do some research for my essay.","Мне нужно провести исследование для эссе."],["The two sides made progress at the talks.","Стороны добились прогресса на переговорах."]]],
  ["Say, tell, speak, talk","Say something (to someone); tell someone something, a story, the truth, a lie; speak a language, speak at a conference; talk to or about — разговаривать.",[["He said that he was tired.","Он сказал, что устал."],["She told me the truth.","Она сказала мне правду."],["The minister spoke at the conference.","Министр выступил на конференции."],["We talked about politics all night.","Мы всю ночь говорили о политике."]]],
  ["Rise и raise, lose и miss, borrow и lend","Rise — подниматься самому, raise — поднимать что-то. Lose — потерять, miss — пропустить или скучать. Borrow from — брать в долг, lend to — давать в долг.",[["Prices rose by 10%.","Цены выросли на 10%."],["The bank raised interest rates.","Банк поднял ставки."],["I missed the bus.","Я опоздал на автобус."],["Can you lend me some money?","Одолжишь мне денег?"]]],
  ["Remember и remind, bring и take, win и beat","Remind someone of or to — напомнить; bring — принести сюда, take — взять с собой, унести; win a game or an election, beat a rival.",[["Remind me to buy bread.","Напомни мне купить хлеб."],["Take an umbrella with you.","Возьми с собой зонт."],["The opposition won the election and beat the ruling party.","Оппозиция выиграла выборы и победила правящую партию."]]]
 ],
 traps:[["I did a mistake.","I made a mistake.","make a mistake"],["He said me the truth.","He told me the truth.","tell someone; say something (to someone)"],["Can you borrow me your pen?","Can you lend me your pen?","lend — давать; borrow — брать"],["The government rose taxes.","The government raised taxes.","raise — поднять что-то; rise — подняться самому"]],
 ex:[
  ["mc","I need to ___ a decision by Friday.",["do","make","take on"],1,"make a decision."],
  ["mc","Could you ___ me a favour?",["make","do","give"],1,"do someone a favour."],
  ["mc","She ___ me that she was moving to Berlin.",["said","told","spoke"],1,"tell + кому."],
  ["mc","I've ___ my keys again! Can you open the door?",["missed","lost","lose"],1,"lose — потерять."],
  ["mc","Unemployment ___ sharply last year.",["raised","rose","risen"],1,"rise (rose, risen) — подниматься самому."],
  ["gap","Can I ___ (borrow / lend) your laptop for an hour?",["borrow"],"Брать у кого-то — borrow."],
  ["gap","This song ___ (remember / remind) me of my school years.",["reminds"],"remind someone of — напоминать."],
  ["gap","Which party ___ (win / beat) the most seats?",["won"],"win seats, an election."],
  ["fix","We did a lot of progress today.",["We made a lot of progress today."],"make progress."],
  ["fix","Please say me your name.",["Please tell me your name."],"tell someone."],
  ["tr","Не забудь взять с собой паспорт.",["Don't forget to take your passport with you.","Don't forget to take your passport."],"take — взять с собой."],
  ["tr","Я наделал ошибок, но старался изо всех сил.",["I made a lot of mistakes, but I did my best.","I made many mistakes, but I did my best."],"make mistakes; do your best."]
 ]},
{id:"tags", title:"Question tags & short answers", ru:"Разделительные вопросы и краткие ответы", color:"yellow",
 lead:"Русское «…, правда?» или «…, да?» по-английски — хвостик из вспомогательного глагола. Так же строятся краткие ответы и реакции «я тоже», «я тоже нет».",
 sec:[
  ["Question tags","Утверждение → отрицательный хвостик, отрицание → положительный. Глагол-помощник тот же, что в предложении, или do, does, did.",[["It's cold today, isn't it?","Сегодня холодно, правда?"],["You don't eat meat, do you?","Ты ведь не ешь мясо?"],["The treaty was signed in 1919, wasn't it?","Договор подписали в 1919-м, верно?"]]],
  ["Особые случаи","I am → aren't I; Let's → shall we; повелительное → will you; there is → isn't there.",[["I'm late, aren't I?","Я опоздал, да?"],["Let's start, shall we?","Начнём?"],["There's a problem, isn't there?","Есть проблема, да?"]]],
  ["Краткие ответы","Не просто Yes или No, а с глаголом-помощником: звучит естественно и вежливо.",[["Do you like jazz? — Yes, I do.","Ты любишь джаз? — Да."],["Have you been to Rome? — No, I haven't.","Был в Риме? — Нет."],["Will they sign the deal? — I think they will.","Они подпишут соглашение? — Думаю, да."]]],
  ["So do I, Neither do I и реакции","Согласие: So + помощник + I; Neither или Nor + помощник + I. Удивление: Do you? Haven't you? — «Правда?»",[["I love travelling. — So do I.","Обожаю путешествовать. — Я тоже."],["I can't swim. — Neither can I.","Я не умею плавать. — Я тоже."],["I've never voted. — Haven't you?","Я ни разу не голосовал. — Правда?"]]]
 ],
 traps:[["You are a student, isn't it?","You're a student, aren't you?","хвостик повторяет подлежащее и глагол: aren't you"],["She likes coffee, isn't she?","She likes coffee, doesn't she?","Present Simple → does"],["I don't like it. — So don't I.","I don't like it. — Neither do I.","согласие с отрицанием — Neither / Nor"],["I'm right, amn't I?","I'm right, aren't I?","I am → aren't I"]],
 ex:[
  ["mc","You're coming tomorrow, ___?",["aren't you","isn't it","don't you"],0,"are → aren't you."],
  ["mc","She works at the embassy, ___?",["isn't she","doesn't she","does she"],1,"Present Simple → doesn't."],
  ["mc","They haven't voted yet, ___?",["have they","haven't they","did they"],0,"Отрицание → положительный хвостик."],
  ["mc","I'm right, ___?",["amn't I","aren't I","isn't I"],1,"I am → aren't I."],
  ["mc","I didn't like the film. — ___",["So did I.","Neither did I.","Neither I did."],1,"Согласие с отрицанием — Neither did I."],
  ["gap","Let's take a break, ___ we?",["shall"],"Let's → shall we."],
  ["gap","The talks failed, ___ they?",["didn't"],"Past Simple → didn't."],
  ["gap","I've never been to Japan. — Neither ___ I.",["have"],"Помощник из предложения — have."],
  ["gap","Do you speak German? — No, I ___.",["don't","do not"],"Краткий ответ — No, I don't."],
  ["fix","You live in Moscow, isn't it?",["You live in Moscow, don't you?"],"Present Simple → don't you."],
  ["tr","Ты ведь не забыл про встречу?",["You haven't forgotten about the meeting, have you?","You didn't forget about the meeting, did you?"],"Отрицание + положительный хвостик."],
  ["tr","Я устал. — Я тоже.",["I'm tired. — So am I.","I am tired. — So am I.","I'm tired. — Me too."],"So am I."]
 ]},
{id:"caus", title:"Causatives", ru:"Каузатив: have something done, make, let", color:"red",
 lead:"«Я подстригся» по-английски — I had my hair cut: делал не я, а для меня. А «заставить» и «разрешить» — make и let, после них глагол без to.",
 sec:[
  ["Have something done","Кто-то делает для вас, обычно за деньги: have + предмет + V3. Так же говорят о неприятностях.",[["I had my hair cut yesterday.","Я вчера подстригся (в парикмахерской)."],["We're having the flat repaired.","Нам делают ремонт в квартире."],["She had her bag stolen on the train.","У неё в поезде украли сумку."]]],
  ["Get something done","То же, что have, но разговорнее; иногда — «добиться, чтобы сделали».",[["I need to get my phone fixed.","Мне нужно отдать телефон в ремонт."],["The campaign got the law changed.","Кампания добилась изменения закона."]]],
  ["Make и let + глагол без to","Make — заставить; let — разрешить, позволить. Без to!",[["My parents made me study every evening.","Родители заставляли меня заниматься каждый вечер."],["Let me help you.","Давай я помогу."],["The regime didn't let journalists enter the country.","Режим не пускал журналистов в страну."]]],
  ["Get someone to do и have someone do","Get someone to do — уговорить, попросить; have someone do — поручить.",[["I got my brother to help me move.","Я уговорил брата помочь с переездом."],["The professor had us read three articles.","Профессор велел нам прочитать три статьи."]]]
 ],
 traps:[["I cut my hair at the hairdresser's.","I had my hair cut at the hairdresser's.","делает другой человек — have something done"],["They made me to wait.","They made me wait.","make + глагол без to"],["Let me to explain.","Let me explain.","let + глагол без to"],["I must repair my car at the garage.","I must have my car repaired at the garage.","ремонтирует мастер — have something done"]],
 ex:[
  ["mc","I ___ my eyes tested last week.",["had","made","did"],0,"have something done."],
  ["mc","The teacher ___ us rewrite the essay.",["let","made","got"],1,"Заставить — make + глагол без to."],
  ["mc","My parents never ___ me stay out after midnight.",["let","made","had"],0,"Разрешать — let."],
  ["mc","You should get your car ___ before the trip.",["check","checked","to check"],1,"get + предмет + V3."],
  ["gap","We're having our kitchen ___ (paint) next week.",["painted"],"have + предмет + V3."],
  ["gap","The guards made the journalists ___ (leave) the building.",["leave"],"make + глагол без to."],
  ["gap","I finally got my landlord ___ (fix) the heating.",["to fix"],"get someone to do — уговорить."],
  ["fix","I cut my hair yesterday — do you like it?",["I had my hair cut yesterday — do you like it?","I got my hair cut yesterday — do you like it?"],"Стриг парикмахер — have или get something done."],
  ["fix","The police let us to go.",["The police let us go."],"let + без to."],
  ["tr","Мне нужно отдать ноутбук в ремонт.",["I need to have my laptop repaired.","I need to get my laptop fixed.","I need to get my laptop repaired."],"Ремонт делает мастер."],
  ["tr","Не заставляй меня ждать.",["Don't make me wait."],"make + без to."],
  ["tr","Власти не разрешили оппозиции провести митинг.",["The authorities didn't let the opposition hold a rally.","The authorities did not allow the opposition to hold a rally."],"let + без to; allow + to."]
 ]}
);
TTF.sentences.push(
["go1","obl","Можно здесь сесть?","Can I sit here?|May I sit here?|Is it OK if I sit here?","g"],
["go2","obl","Тебе не нужно приходить так рано.","You don't need to come so early.|You don't have to come so early.|You needn't come so early.","g"],
["go3","obl","Здесь нельзя фотографировать.","You mustn't take photos here.|You can't take pictures here.|Taking photos is not allowed here.","g"],
["go4","obl","Тебе стоит больше спать.","You should sleep more.|You should get more sleep.|You ought to sleep more.","g"],
["go5","obl","Мне пришлось отменить поездку.","I had to cancel the trip.|I had to cancel my trip.","g"],
["go6","obl","Депутаты обязаны декларировать доходы.","MPs have to declare their income.|Deputies must declare their incomes."],
["go7","obl","Правительству не следовало повышать налоги.","The government shouldn't have raised taxes.|The government should not have raised taxes."],
["gc1","conf","Я сделал много ошибок в тесте.","I made a lot of mistakes in the test.|I made many mistakes on the test.","g"],
["gc2","conf","Можешь одолжить мне свою зарядку?","Can you lend me your charger?|Could you lend me your charger?|Can I borrow your charger?","g"],
["gc3","conf","Он сказал мне, что опоздает.","He told me he would be late.|He told me that he'd be late.","g"],
["gc4","conf","Я опоздал на последний поезд.","I missed the last train.","g"],
["gc5","conf","Напомни мне позвонить в банк.","Remind me to call the bank.","g"],
["gc6","conf","Центробанк поднял ключевую ставку.","The central bank raised its key interest rate.|The central bank raised the key rate."],
["gc7","conf","Делегации добились прогресса, но не приняли решения.","The delegations made progress but did not make a decision.|The delegations made progress but didn't reach a decision."],
["gt1","tags","Сегодня жарко, правда?","It's hot today, isn't it?|It is hot today, isn't it?","g"],
["gt2","tags","Ты ведь говоришь по-немецки?","You speak German, don't you?","g"],
["gt3","tags","Я люблю кофе. — Я тоже.","I love coffee. — So do I.|I love coffee. — Me too.","g"],
["gt4","tags","Я не смотрел этот фильм. — Я тоже.","I haven't seen this film. — Neither have I.|I haven't seen that film. — Me neither.","g"],
["gt5","tags","Выборы ведь были в марте?","The election was in March, wasn't it?|The elections were in March, weren't they?"],
["gt6","tags","Санкции не сработали, правда?","The sanctions didn't work, did they?|Sanctions didn't work, did they?"],
["gk1","caus","Где ты подстригся?","Where did you have your hair cut?|Where did you get your hair cut?","g"],
["gk2","caus","Нам нужно отремонтировать машину.","We need to have the car repaired.|We need to get our car fixed.|We need to get the car repaired.","g"],
["gk3","caus","Мама заставляла меня есть кашу.","My mum made me eat porridge.|My mother made me eat porridge.","g"],
["gk4","caus","Дай мне подумать.","Let me think.","g"],
["gk5","caus","У меня украли телефон в метро.","I had my phone stolen on the metro.|My phone was stolen on the metro.|I had my phone stolen on the underground.","g"],
["gk6","caus","Режим не позволял гражданам выезжать за границу.","The regime did not let citizens travel abroad.|The regime didn't allow citizens to travel abroad."],
["gk7","caus","Протесты заставили правительство отказаться от реформы.","The protests made the government abandon the reform.|The protests forced the government to drop the reform."]
);
