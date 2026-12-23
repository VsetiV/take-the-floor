/* Grammar topics, part 4: future forms, narrative tenses, used to, wishes. Examples mix everyday life and politics.
   Same format as grammar1.js. Interpreting sentences for these topics are added at the end; "g" marks everyday ones. */
window.TTF = window.TTF || {};
TTF.grammar = TTF.grammar || [];
TTF.grammar.push(
{id:"fut", title:"Future forms", ru:"Будущее: will, going to, Present Continuous", color:"yellow",
 lead:"В русском одно будущее время, в английском несколько форм. Выбор зависит от того, что это: решение в момент речи, план, договорённость или прогноз.",
 sec:[
  ["Will — решение прямо сейчас, обещание, прогноз-мнение","Решили в момент речи, обещаете или просто думаете, что так будет (I think, probably).",[["I'll get the door.","Я открою (решил сейчас)."],["I think the opposition will win.","Думаю, оппозиция победит."],["I promise I'll call you tonight.","Обещаю, позвоню вечером."]]],
  ["Going to — план или очевидный прогноз","Решение принято заранее, или признаки видны уже сейчас.",[["I'm going to apply for a master's next year.","Я собираюсь поступать в магистратуру в следующем году."],["Look at those clouds — it's going to rain.","Посмотри на тучи: сейчас пойдёт дождь."],["The government is going to raise taxes.","Правительство собирается поднять налоги."]]],
  ["Present Continuous — договорённость на конкретное время","Всё уже согласовано: билет куплен, встреча назначена.",[["I'm meeting my supervisor on Friday.","В пятницу у меня встреча с научным руководителем."],["The leaders are meeting in Geneva next week.","Лидеры встречаются в Женеве на следующей неделе."]]],
  ["Present Simple — расписание и придаточные времени","Расписания и официальные графики — Present Simple. После when, if, as soon as, until, before будущее не ставится.",[["The train leaves at 7.15.","Поезд отправляется в 7:15."],["The summit starts on Monday.","Саммит начинается в понедельник."],["I'll call you when I get home.","Позвоню, когда приду домой."]]]
 ],
 traps:[["I will call you when I will get home.","I'll call you when I get home.","после when, if, as soon as — Present Simple"],["I meet my friends tonight.","I'm meeting my friends tonight.","договорённость на конкретное время — Present Continuous"],["Wait, I help you!","Wait, I'll help you!","решение в момент речи — will"],["I will to study abroad.","I'm going to study abroad.","после will нет to; заранее принятый план — going to"]],
 ex:[
  ["mc","A: The phone's ringing. B: OK, I ___ it.",["answer","'ll answer","am going to answer"],1,"Решение в момент речи — will."],
  ["mc","I ___ my grandparents this weekend — I've already bought the tickets.",["will visit","visit","am visiting"],2,"Договорённость, билеты куплены — Present Continuous."],
  ["mc","Look at the polls! The ruling party ___ lose its majority.",["is going to","will be","loses"],0,"Прогноз по очевидным признакам — going to."],
  ["mc","The conference ___ at 9 a.m. on Thursday.",["starts","will be start","is going start"],0,"Расписание — Present Simple."],
  ["gap","I'll text you as soon as I ___ (arrive).",["arrive"],"После as soon as — Present Simple."],
  ["gap","I think the new law ___ (not / pass): too many MPs are against it.",["won't pass","will not pass"],"Прогноз-мнение после I think — will."],
  ["gap","We ___ (have) a party on Saturday. Do you want to come?",["are having","'re having","are going to have","'re going to have"],"Договорённость — Present Continuous; намерение — going to."],
  ["fix","When the minister will arrive, the press conference will begin.",["When the minister arrives, the press conference will begin."],"В придаточном времени — Present Simple."],
  ["fix","I promise I call you tomorrow.",["I promise I'll call you tomorrow.","I promise I will call you tomorrow."],"Обещание — will."],
  ["tr","Я собираюсь выучить испанский этим летом.",["I'm going to learn Spanish this summer.","I am going to learn Spanish this summer."],"Заранее принятый план — going to."],
  ["tr","Думаю, переговоры продлятся несколько недель.",["I think the negotiations will last several weeks.","I think the talks will last a few weeks.","I think the talks will last for several weeks."],"Прогноз-мнение — will."],
  ["tr","Завтра в десять я встречаюсь с преподавателем.",["I'm meeting my teacher at ten tomorrow.","I am meeting my teacher tomorrow at ten.","I'm meeting my tutor at ten tomorrow."],"Договорённость — Present Continuous."]
 ]},
{id:"nar", title:"Narrative tenses", ru:"Рассказ о прошлом: Past Continuous и Past Perfect", color:"red",
 lead:"Чтобы рассказать историю, одного Past Simple мало: фон передаёт Past Continuous, а то, что случилось ещё раньше, — Past Perfect.",
 sec:[
  ["Past Simple — цепочка событий","Действия по порядку: сначала одно, потом другое.",[["I got up, had a coffee and left.","Я встал, выпил кофе и ушёл."],["The army crossed the border and took the capital.","Армия пересекла границу и взяла столицу."]]],
  ["Past Continuous — фон, процесс","Что происходило, когда случилось главное событие (while, when).",[["I was walking home when it started to rain.","Я шёл домой, когда начался дождь."],["While the delegates were negotiating, protests broke out outside.","Пока делегаты вели переговоры, снаружи начались протесты."]]],
  ["Past Perfect — «предпрошедшее»","Событие случилось раньше другого события в прошлом: had + V3.",[["When I arrived, the lecture had already started.","Когда я пришёл, лекция уже началась."],["By 1991 the Soviet economy had collapsed.","К 1991 году советская экономика рухнула."]]],
  ["Past Perfect Continuous — как долго до момента в прошлом","had been + -ing: длительность до точки в прошлом.",[["I had been waiting for an hour when he finally called.","Я прождал час, когда он наконец позвонил."],["The two countries had been fighting for years before the truce.","Страны воевали годами до перемирия."]]]
 ],
 traps:[["When I came, the film already started.","When I came, the film had already started.","раньше другого события в прошлом — Past Perfect"],["I watched TV when the lights went out.","I was watching TV when the lights went out.","фон, процесс — Past Continuous"],["While I walked home, I met an old friend.","While I was walking home, I met an old friend.","после while обычно процесс — Past Continuous"],["He said he has lost his keys.","He said he had lost his keys.","в рассказе о прошлом — had lost"]],
 ex:[
  ["mc","I ___ a shower when the phone rang.",["had","was having","have had"],1,"Фон в момент события — Past Continuous."],
  ["mc","When we got to the station, the train ___.",["already left","was already leaving","had already left"],2,"Раньше другого прошлого события — Past Perfect."],
  ["mc","While the president ___ his speech, someone threw an egg.",["gave","was giving","had given"],1,"Процесс, прерванный событием — Past Continuous."],
  ["mc","She ___ for the company for ten years before she was promoted.",["had been working","was working","has worked"],0,"Длительность до момента в прошлом — Past Perfect Continuous."],
  ["gap","By the time the police arrived, the thieves ___ (escape).",["had escaped"],"By the time + прошлое → Past Perfect."],
  ["gap","It ___ (snow) heavily, so we decided to stay at home.",["was snowing"],"Фон истории — Past Continuous."],
  ["gap","The treaty ___ (sign) in 1648 after thirty years of war.",["was signed"],"Отдельное событие в прошлом, пассив — Past Simple."],
  ["fix","I didn't recognise him because he grew a beard.",["I didn't recognise him because he had grown a beard."],"Борода выросла раньше — Past Perfect."],
  ["fix","I was tired because I didn't sleep the night before.",["I was tired because I hadn't slept the night before.","I was tired because I had not slept the night before."],"Причина раньше другого прошлого — Past Perfect."],
  ["tr","Когда я позвонил, она уже ушла.",["When I called, she had already left.","When I phoned, she had already gone."],"Более раннее действие — Past Perfect."],
  ["tr","Пока я готовил ужин, мой сосед смотрел футбол.",["While I was cooking dinner, my flatmate was watching football.","While I was making dinner, my neighbour was watching football."],"Два параллельных процесса — Past Continuous."],
  ["tr","К концу войны империя потеряла половину территорий.",["By the end of the war, the empire had lost half of its territory.","By the end of the war the empire had lost half its territories."],"By the end of ... → Past Perfect."]
 ]},
{id:"used", title:"Used to & be used to", ru:"Привычки: used to, would, be used to", color:"blue",
 lead:"«Раньше я…» — used to. «Я привык…» — be used to + -ing. Их легко перепутать: в первой нет be, во второй после to идёт -ing.",
 sec:[
  ["Used to + глагол — «раньше (а теперь нет)»","Прошлые привычки и состояния, которых больше нет.",[["I used to live in Kazan.","Раньше я жил в Казани."],["There used to be a wall in the middle of Berlin.","Раньше посреди Берлина была стена."],["Did you use to play football?","Ты раньше играл в футбол?"]]],
  ["Would — повторяющиеся действия в рассказе","Только для действий, не для состояний. Звучит немного ностальгично.",[["Every summer we would go to the seaside.","Каждое лето мы ездили на море."],["My grandfather would tell us stories about the war.","Дедушка рассказывал нам истории о войне."]]],
  ["Be used to + -ing или существительное — «привык»","Что-то уже привычно и не трудно.",[["I'm used to getting up early.","Я привык рано вставать."],["She isn't used to the cold.","Она не привыкла к холоду."]]],
  ["Get used to + -ing — «привыкнуть» (процесс)","Постепенно становится привычным.",[["You'll soon get used to driving on the left.","Ты скоро привыкнешь ездить по левой стороне."],["The new government had to get used to working in a coalition.","Новому правительству пришлось привыкать работать в коалиции."]]]
 ],
 traps:[["I am used to get up early.","I'm used to getting up early.","be used to + -ing"],["I use to live in Moscow.","I used to live in Moscow.","о прошлом — used to"],["Did you used to smoke?","Did you use to smoke?","после did — use to"],["When I was a child, I would have a dog.","When I was a child, I used to have a dog.","would — только для действий, не для состояний"]],
 ex:[
  ["mc","I ___ live in a small town, but now I live in Moscow.",["am used to","used to","use to"],1,"Прошлое состояние, которого больше нет — used to."],
  ["mc","I've lived in London for a year, so I ___ the rain.",["used to","am used to","use to"],1,"Привычно сейчас — be used to + существительное."],
  ["mc","It took me months to ___ working at night.",["get used to","used to","be use to"],0,"Процесс привыкания — get used to + -ing."],
  ["mc","When I was little, my dad ___ read to me every evening.",["was used to","would","is used to"],1,"Повторяющееся действие в прошлом — would (или used to)."],
  ["gap","There ___ (be) a cinema here, but it closed years ago.",["used to be"],"Прошлое состояние — used to be."],
  ["gap","Are you used to ___ (speak) English every day?",["speaking"],"be used to + -ing."],
  ["gap","Parliament ___ (not / use to) broadcast its debates.",["didn't use to","did not use to"],"Отрицание: didn't use to."],
  ["fix","I'm not used to wake up so early.",["I'm not used to waking up so early.","I am not used to waking up so early."],"be used to + -ing."],
  ["fix","He use to work in a bank.",["He used to work in a bank."],"В утверждении — used to."],
  ["tr","Раньше я много курил.",["I used to smoke a lot."],"Прошлая привычка — used to."],
  ["tr","Я никак не могу привыкнуть к местной еде.",["I can't get used to the local food.","I just can't get used to the local food."],"Процесс привыкания — get used to."],
  ["tr","Раньше в Европе было гораздо больше границ.",["There used to be many more borders in Europe.","Europe used to have many more borders."],"Прошлое состояние — used to be."]
 ]},
{id:"wish", title:"Wishes & regrets", ru:"Сожаления: wish, if only, I'd rather", color:"yellow",
 lead:"«Жаль, что…» и «хотел бы, чтобы…» передаются через wish с шагом назад во времени: о настоящем — Past Simple, о прошлом — Past Perfect.",
 sec:[
  ["Wish + Past Simple — жаль, что сейчас не так","",[["I wish I had more free time.","Жаль, что у меня мало свободного времени."],["I wish I spoke French.","Жаль, что я не говорю по-французски."],["I wish I were taller.","Хотел бы я быть выше (were — во всех лицах, особенно формально)."]]],
  ["Wish + Past Perfect — жаль, что так вышло в прошлом","",[["I wish I had studied harder at school.","Жаль, что я плохо учился в школе."],["Many leaders wish they had acted sooner.","Многие лидеры жалеют, что не действовали раньше."]]],
  ["Wish + would — хочется, чтобы кто-то изменился","Про чужое поведение, которое раздражает или хочется изменить.",[["I wish you would stop interrupting me.","Перестань, пожалуйста, меня перебивать."],["I wish the government would listen to students.","Хотелось бы, чтобы правительство прислушалось к студентам."]]],
  ["If only, I'd rather, It's time","If only — эмоциональнее, чем wish. I'd rather you + Past — «я бы предпочёл, чтобы ты…». It's time we + Past — «нам пора».",[["If only I had listened to you!","Если бы только я тебя послушал!"],["I'd rather you didn't tell anyone.","Я бы предпочёл, чтобы ты никому не говорил."],["It's time we left.","Нам пора идти."]]]
 ],
 traps:[["I wish I have a car.","I wish I had a car.","о настоящем — Past Simple"],["I wish I didn't say that.","I wish I hadn't said that.","о прошлом — Past Perfect"],["I wish I would be rich.","I wish I were rich.","wish + would — про других; про себя — Past Simple"],["It's time we go.","It's time we went.","It's time + Past Simple"]],
 ex:[
  ["mc","I wish I ___ a car. I hate taking the bus.",["have","had","would have"],1,"Сожаление о настоящем — Past Simple."],
  ["mc","I wish I ___ that email. Now my boss is angry.",["didn't send","hadn't sent","wouldn't send"],1,"Сожаление о прошлом — Past Perfect."],
  ["mc","I wish my neighbours ___ so much noise at night.",["wouldn't make","didn't made","hadn't make"],0,"Раздражение чужим поведением — wish + would."],
  ["mc","If only the two sides ___ a compromise before the war started!",["found","had found","would find"],1,"Сожаление о прошлом — Past Perfect."],
  ["gap","I wish I ___ (can) speak Chinese.",["could"],"can → could."],
  ["gap","It's time we ___ (go) home.",["went"],"It's time + Past Simple."],
  ["gap","I'd rather you ___ (not / smoke) in the flat.",["didn't smoke","did not smoke"],"I'd rather + другое лицо + Past Simple."],
  ["fix","I wish I knew about the exam yesterday.",["I wish I had known about the exam yesterday."],"О прошлом — Past Perfect."],
  ["fix","I wish I am on holiday now.",["I wish I were on holiday now.","I wish I was on holiday now."],"О настоящем — were / was."],
  ["tr","Жаль, что я не пошёл на вечеринку.",["I wish I had gone to the party.","I wish I'd gone to the party."],"Сожаление о прошлом — Past Perfect."],
  ["tr","Жаль, что у меня нет больше времени на чтение.",["I wish I had more time for reading.","I wish I had more time to read."],"Сожаление о настоящем — Past Simple."],
  ["tr","Хотелось бы, чтобы политики говорили правду.",["I wish politicians would tell the truth.","I wish politicians told the truth."],"Желание, чтобы другие изменились — wish + would."]
 ]}
);
TTF.sentences = TTF.sentences || [];
TTF.sentences.push(
["gf1","fut","Я позвоню тебе, когда закончу.","I'll call you when I finish.|I will call you when I'm done.|I'll call you when I've finished.","g"],
["gf2","fut","Мы собираемся снять квартиру вместе.","We're going to rent a flat together.|We are going to rent an apartment together.","g"],
["gf3","fut","Не волнуйся, я тебе помогу.","Don't worry, I'll help you.|Don't worry, I will help you.","g"],
["gf4","fut","Во сколько отправляется поезд?","What time does the train leave?|When does the train leave?","g"],
["gf5","fut","Министр выступает в парламенте в среду.","The minister is addressing parliament on Wednesday.|The minister is speaking in parliament on Wednesday.|The minister will address parliament on Wednesday."],
["gf6","fut","Эксперты считают, что инфляция замедлится.","Experts think inflation will slow down.|Experts believe that inflation will slow down."],
["gf7","fut","Посмотри на опросы: он проиграет выборы.","Look at the polls: he's going to lose the election.|Look at the polls — he is going to lose the election."],
["gf8","fut","Пока мы не получим ответ, ничего не изменится.","Until we get an answer, nothing will change.|Nothing will change until we get a reply."],
["gn1","nar","Я спал, когда ты позвонил.","I was sleeping when you called.|I was asleep when you called.","g"],
["gn2","nar","Когда мы приехали, концерт уже начался.","When we arrived, the concert had already started.|By the time we arrived, the concert had already begun.","g"],
["gn3","nar","Я не узнал её, потому что она перекрасила волосы.","I didn't recognise her because she had dyed her hair.|I didn't recognize her because she had dyed her hair.","g"],
["gn4","nar","Пока мы гуляли, начался дождь.","While we were walking, it started to rain.|While we were out walking, it began to rain.","g"],
["gn5","nar","Я ждал автобус полчаса, прежде чем он пришёл.","I had been waiting for the bus for half an hour before it came.|I'd been waiting for the bus for thirty minutes before it arrived.","g"],
["gn6","nar","Пока шли переговоры, ситуация на границе ухудшилась.","While the talks were going on, the situation on the border got worse.|While the negotiations were taking place, the situation at the border deteriorated."],
["gn7","nar","К 1945 году Европа была разрушена.","By 1945 Europe had been destroyed.|By 1945, Europe had been devastated."],
["gn8","nar","Президент выступал, когда в зале погас свет.","The president was speaking when the lights went out in the hall.|The president was giving a speech when the lights went out."],
["gu1","used","Раньше я жил с родителями.","I used to live with my parents.","g"],
["gu2","used","Я привык работать по ночам.","I'm used to working at night.|I am used to working at night.","g"],
["gu3","used","Ты скоро привыкнешь к новому графику.","You'll soon get used to the new schedule.|You will get used to the new timetable soon.","g"],
["gu4","used","В детстве мы каждое лето ездили к бабушке.","When we were children, we would visit our grandmother every summer.|As kids, we used to go to our grandma's every summer.","g"],
["gu5","used","Раньше эта страна была колонией.","This country used to be a colony.|The country used to be a colony."],
["gu6","used","Избиратели привыкли к обещаниям, которые не выполняются.","Voters are used to promises that are not kept.|Voters have got used to broken promises."],
["gu7","used","Раньше газеты были главным источником новостей.","Newspapers used to be the main source of news."],
["gw1","wish","Жаль, что я не умею плавать.","I wish I could swim.","g"],
["gw2","wish","Жаль, что я не взял зонт.","I wish I had taken an umbrella.|I wish I'd brought an umbrella.","g"],
["gw3","wish","Хоть бы ты перестал опаздывать!","I wish you would stop being late!|I wish you'd stop being late!","g"],
["gw4","wish","Нам пора начинать.","It's time we started.|It is time we started.","g"],
["gw5","wish","Если бы только я выучил английский раньше!","If only I had learnt English earlier!|If only I had learned English sooner!","g"],
["gw6","wish","Многие жалеют, что не пошли голосовать.","Many people wish they had voted.|Many people regret not voting."],
["gw7","wish","Жаль, что дипломаты не нашли компромисс.","I wish the diplomats had found a compromise.|It's a pity the diplomats didn't find a compromise."]
);
