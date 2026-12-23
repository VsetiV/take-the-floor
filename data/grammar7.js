/* Grammar topics, part 7: harder passives, reporting verbs, ability, need/had better/be to, the infinitive,
   Complex Object, confusing words. Topics follow the MGIMO course books (Yastrebova et al.); rules are retold briefly
   and all examples are original. Same format as grammar1.js; interpreting sentences at the end ("g" = everyday). */
window.TTF = window.TTF || {};
TTF.grammar = TTF.grammar || [];
TTF.grammar.push(
{id:"pas2", title:"Passive: harder cases", ru:"Пассив: два дополнения, глаголы с предлогом, by и with", color:"blue",
 lead:"Базовый пассив вы знаете. Здесь случаи, где русскоязычные ошибаются: «мне предложили работу», «о детях заботятся», «город был покрыт снегом», «не люблю, когда меня перебивают».",
 sec:[
  ["Два дополнения: I was given …","У глаголов give, offer, send, show, tell, promise, award два дополнения. В пассиве подлежащим обычно становится человек: She was offered a job. Можно и наоборот, но с to: A job was offered to her.",[["The minister was given a warm welcome.","Министру оказали тёплый приём."],["I was told to wait outside.","Мне сказали подождать снаружи."],["She was awarded the Nobel Prize.","Ей присудили Нобелевскую премию."]]],
  ["Глагол с предлогом: предлог остаётся","look after, listen to, laugh at, deal with, refer to, speak to — в пассиве предлог сохраняется сразу после глагола.",[["The problem is being dealt with.","Проблемой занимаются."],["Children here are well looked after.","О детях здесь хорошо заботятся."],["He hates being laughed at.","Он терпеть не может, когда над ним смеются."]]],
  ["by, with, in","by — кто или что совершает действие (исполнитель). with — инструмент или материал. covered / filled / crowded with или in — описание состояния.",[["The letter was signed by the president.","Письмо подписал президент."],["The door was opened with a key.","Дверь открыли ключом."],["The square was crowded with people.","Площадь была заполнена людьми."]]],
  ["Пассивный инфинитив и герундий","to be done — после want, hope, expect, need, have to, модальных. being done — после like, hate, avoid, enjoy, предлогов.",[["She hopes to be elected next year.","Она надеется, что её изберут в следующем году."],["Nobody likes being criticised in public.","Никто не любит, когда его критикуют публично."],["This rule must be followed.","Это правило нужно соблюдать."]]]
 ],
 traps:[["To me was offered a job.","I was offered a job.","подлежащее — человек"],["The children are looked well.","The children are well looked after.","предлог after остаётся"],["The letter was written with the minister.","The letter was written by the minister.","исполнитель — by"],["I don't like when people criticise me.","I don't like being criticised.","пассивный герундий"]],
 ex:[
  ["mc","She ___ a scholarship to study in Oxford.",["was given","gave","was giving"],0,"Ей дали — пассив с человеком в роли подлежащего."],
  ["mc","The issue will be dealt ___ next week.",["—","with","by"],1,"deal with — предлог остаётся."],
  ["mc","The streets were filled ___ protesters.",["by","with","of"],1,"filled with — чем заполнено."],
  ["gap","The delegates ___ (show) round the factory yesterday.",["were shown"],"Их провели — пассив с двумя дополнениями."],
  ["gap","He hates ___ (tell) what to do.",["being told"],"hate + пассивный герундий."],
  ["gap","This document needs ___ (sign) by both sides.",["to be signed"],"need + пассивный инфинитив."],
  ["gap","Your request ___ (look) into at the moment.",["is being looked"],"Сейчас — is being + V3; into остаётся после."],
  ["fix","To him was promised a promotion.",["He was promised a promotion.","A promotion was promised to him."],"Подлежащее — человек."],
  ["fix","The patients are taken care by nurses.",["The patients are taken care of by nurses."],"take care of — предлог остаётся."],
  ["fix","The decree was signed with the president.",["The decree was signed by the president."],"Исполнитель действия — by."],
  ["tr","Мне предложили стажировку в посольстве.",["I was offered an internship at the embassy.","I have been offered an internship at the embassy."],"I was offered …"],
  ["tr","Не люблю, когда меня перебивают.",["I don't like being interrupted.","I hate being interrupted."],"being + V3."]
 ]},

{id:"repv", title:"Reporting verbs", ru:"Глаголы пересказа: advise, deny, accuse, suggest …", color:"yellow",
 lead:"Пересказывать только через said и told скучно и неточно. Глаголы advise, warn, deny, admit, accuse, suggest сразу передают смысл, но у каждого своя схема — её и надо запомнить.",
 sec:[
  ["глагол + to do","agree, refuse, promise, offer, threaten, decide, claim + to do.",[["The minister refused to comment.","Министр отказался комментировать."],["They threatened to leave the coalition.","Они пригрозили выйти из коалиции."],["She offered to help.","Она предложила помочь."]]],
  ["глагол + кого-то + to do","advise, warn, urge, invite, persuade, remind, encourage, order, ask, tell + somebody + (not) to do.",[["Experts urged the government to act.","Эксперты призвали правительство действовать."],["He warned us not to sign.","Он предостерёг нас от подписания."],["She reminded me to call.","Она напомнила мне позвонить."]]],
  ["глагол + -ing и глагол + предлог + -ing","deny, admit, suggest, recommend + -ing. apologise for, insist on, accuse somebody of, blame somebody for, congratulate somebody on, warn somebody against + -ing.",[["He denied taking bribes.","Он отрицал, что брал взятки."],["They accused him of lying.","Его обвинили во лжи."],["She apologised for being late.","Она извинилась за опоздание."]]],
  ["глагол + that","explain, claim, insist, admit, complain, announce + that. suggest и recommend: suggest that somebody (should) do — но никогда suggest somebody to do.",[["The spokesman explained that the talks had failed.","Пресс-секретарь объяснил, что переговоры провалились."],["I suggest that we postpone the vote.","Предлагаю отложить голосование."]]]
 ],
 traps:[["He suggested me to wait.","He suggested that I (should) wait. / He suggested waiting.","suggest + somebody + to do — нельзя"],["She denied to take the money.","She denied taking the money.","deny + -ing"],["They accused him in corruption.","They accused him of corruption.","accuse of"],["He apologised to be late.","He apologised for being late.","apologise for + -ing"]],
 ex:[
  ["mc","The lawyer advised her ___ anything.",["not to sign","not signing","to not signing"],0,"advise somebody not to do."],
  ["mc","He admitted ___ the documents.",["to lose","losing","lose"],1,"admit + -ing."],
  ["mc","They congratulated the president ___ his victory.",["for","on","with"],1,"congratulate on."],
  ["gap","The union threatened ___ (strike) if wages were not raised.",["to strike"],"threaten + to do."],
  ["gap","The opposition accused the government ___ (hide) the truth.",["of hiding"],"accuse somebody of + -ing."],
  ["gap","She insisted ___ (pay) for everyone.",["on paying"],"insist on + -ing."],
  ["gap","The doctor recommended ___ (take) a few days off.",["taking"],"recommend + -ing."],
  ["fix","He suggested me to apply for the grant.",["He suggested that I apply for the grant.","He suggested that I should apply for the grant.","He suggested applying for the grant."],"suggest that … / suggest + -ing."],
  ["fix","The spokesman refused answering questions.",["The spokesman refused to answer questions."],"refuse + to do."],
  ["fix","They blamed the weather on the delay.",["They blamed the delay on the weather.","They blamed the weather for the delay."],"blame something on / blame somebody for."],
  ["tr","Министр отрицал, что знал о сделке.",["The minister denied knowing about the deal.","The minister denied that he had known about the deal."],"deny + -ing / that."],
  ["tr","Друзья уговорили меня поехать с ними.",["My friends persuaded me to go with them.","My friends talked me into going with them."],"persuade somebody to do."]
 ]},

{id:"abil", title:"Ability: can, could, be able to", ru:"Умение и возможность: can, could, be able to, manage to", color:"red",
 lead:"«Смог» по-английски не всегда could. Для общей способности в прошлом — could, а для конкретного успеха в трудной ситуации — was able to или managed to.",
 sec:[
  ["can / could — умение и общая возможность","can — умею, могу сейчас. could — умел в прошлом вообще. В других временах — be able to: will be able to, have been able to.",[["She can speak four languages.","Она говорит на четырёх языках."],["When I was a child, I could swim for hours.","В детстве я мог плавать часами."],["One day you'll be able to vote.","Однажды ты сможешь голосовать."]]],
  ["Конкретный успех: was able to, managed to","Если удалось сделать что-то один раз, особенно с трудом, — was able to или managed to (succeeded in + -ing). В отрицании couldn't подходит всегда.",[["After long talks, they were able to reach a deal.","После долгих переговоров им удалось договориться."],["He managed to escape.","Ему удалось сбежать."],["We couldn't find a hotel.","Мы не смогли найти гостиницу."]]],
  ["Просьбы и разрешение","Can I …? — обычно; Could I …? — вежливее; May I …? — формально. Could you …? — вежливая просьба.",[["Could you repeat the question, please?","Не могли бы вы повторить вопрос?"],["May I ask a question?","Можно задать вопрос?"]]],
  ["could have done — мог, но не сделал","could have + V3 — упущенная возможность или упрёк: «мог бы».",[["You could have told me earlier!","Ты мог бы сказать мне раньше!"],["The war could have been avoided.","Войны можно было избежать."]]]
 ],
 traps:[["After hours of work, we could finish the report.","After hours of work, we managed to finish the report.","разовый успех — managed to / were able to"],["I will can help you tomorrow.","I will be able to help you tomorrow.","после will — be able to"],["He succeeded to win.","He succeeded in winning.","succeed in + -ing"],["I can to drive.","I can drive.","после can нет to"]],
 ex:[
  ["mc","When she was young, she ___ run very fast.",["could","was able to have","managed"],0,"Общая способность в прошлом."],
  ["mc","The fire spread quickly, but everyone ___ get out.",["could","was able to","can"],1,"Конкретный успех — was able to."],
  ["mc","I haven't ___ sleep well recently.",["could","been able to","can"],1,"В Present Perfect — been able to."],
  ["gap","Despite the storm, the pilot ___ (manage) to land safely.",["managed"],"managed to — удалось."],
  ["gap","Will you ___ (able) to come tomorrow?",["be able"],"will be able to."],
  ["gap","They succeeded ___ (persuade) the voters.",["in persuading"],"succeed in + -ing."],
  ["gap","You ___ (could/warn) me! Why didn't you?",["could have warned"],"could have + V3 — упрёк."],
  ["fix","I can to speak Chinese a little.",["I can speak Chinese a little.","I can speak a little Chinese."],"can + глагол без to."],
  ["fix","She will can join us later.",["She will be able to join us later.","She'll be able to join us later."],"will be able to."],
  ["fix","We could catch the last train, so we got home.",["We managed to catch the last train, so we got home.","We were able to catch the last train, so we got home."],"Разовый успех."],
  ["tr","Им удалось избежать кризиса.",["They managed to avoid the crisis.","They were able to avoid a crisis.","They succeeded in avoiding the crisis."],"managed to / were able to."],
  ["tr","Не могли бы вы говорить помедленнее?",["Could you speak more slowly, please?","Could you speak a bit more slowly?"],"Could you …?"]
 ]},

{id:"need", title:"Need, had better, be to", ru:"Нужно, не нужно, лучше бы, предстоит: needn't, had better, be to", color:"blue",
 lead:"Русское «не нужно было» по-английски бывает двумя разными вещами: не делал, потому что не требовалось (didn't need to), или сделал, но зря (needn't have done). Здесь же — had better и официальное be to.",
 sec:[
  ["mustn't, don't have to, needn't","mustn't — запрещено. don't have to и needn't — не обязательно.",[["You mustn't use your phone during the exam.","На экзамене нельзя пользоваться телефоном."],["You don't have to come if you're busy.","Можешь не приходить, если занят."],["You needn't print it — email is fine.","Распечатывать не нужно, хватит письма."]]],
  ["didn't need to и needn't have done","didn't need to — не было нужды (и, скорее всего, не делали). needn't have + V3 — сделали, хотя было не нужно.",[["I didn't need to take a taxi: my friend drove me.","Брать такси не пришлось: меня подвёз друг."],["I needn't have taken a taxi: the station was next door.","Зря я взял такси: вокзал был рядом."]]],
  ["had better — лучше бы, а то …","Настойчивый совет или предупреждение о конкретной ситуации. Форма одна: had better + глагол без to; отрицание — had better not.",[["You'd better leave now, or you'll miss the train.","Тебе лучше уйти сейчас, иначе опоздаешь на поезд."],["We'd better not mention it.","Лучше об этом не упоминать."]]],
  ["be to — официальные планы и предписания","is/are to + глагол — запланировано официально (часто в новостях); was to have done — должно было, но не состоялось.",[["The president is to visit India next month.","В следующем месяце президент посетит Индию."],["All staff are to attend the meeting.","Всем сотрудникам надлежит быть на собрании."],["The summit was to have taken place in May.","Саммит должен был пройти в мае (но не прошёл)."]]]
 ],
 traps:[["You mustn't come tomorrow — it's a holiday.","You don't have to come tomorrow — it's a holiday.","не обязательно — don't have to"],["You needn't to worry.","You needn't worry.","needn't без to"],["You had better to go.","You had better go.","had better + глагол без to"],["I needn't have gone, so I stayed home.","I didn't need to go, so I stayed home.","не ходил — didn't need to"]],
 ex:[
  ["mc","Visitors ___ feed the animals — it's dangerous.",["mustn't","don't have to","needn't"],0,"Запрет — mustn't."],
  ["mc","We ___ cooked so much food — half of the guests didn't come.",["needn't have","didn't need to","mustn't have"],0,"Приготовили зря."],
  ["mc","The new law ___ come into force on 1 January.",["is to","has to be","would"],0,"Официальный план — be to."],
  ["gap","You'd better ___ (not/be) late again.",["not be"],"had better not + глагол."],
  ["gap","I ___ (not/need) to buy a ticket — my company paid for it.",["didn't need"],"Не пришлось — didn't need to."],
  ["gap","You ___ (not/have) to dress formally; it's a casual event.",["don't have"],"Не обязательно."],
  ["gap","The talks ___ (be) to resume on Tuesday.",["are"],"be to — запланировано."],
  ["fix","You needn't to bring anything.",["You needn't bring anything.","You don't need to bring anything."],"needn't + глагол без to."],
  ["fix","We'd better to call a taxi.",["We'd better call a taxi.","We had better call a taxi."],"had better + без to."],
  ["fix","You mustn't pay — the museum is free on Sundays.",["You don't have to pay — the museum is free on Sundays.","You needn't pay — the museum is free on Sundays."],"Не обязательно — don't have to."],
  ["tr","Зря я так волновался: экзамен был лёгким.",["I needn't have worried so much: the exam was easy.","I needn't have been so worried: the exam was easy."],"needn't have + V3."],
  ["tr","Премьер-министр должен выступить в парламенте в среду.",["The prime minister is to speak in parliament on Wednesday.","The prime minister is to address parliament on Wednesday."],"be to — официальные планы."]
 ]},

{id:"inf", title:"The infinitive", ru:"Инфинитив: формы, too/enough, the first to, in order to", color:"yellow",
 lead:"У инфинитива есть формы для пассива и прошлого (to be done, to have done), а сам он нужен в десятках конструкций: цель, too и enough, the first to, It takes … to.",
 sec:[
  ["Формы инфинитива","to do — простой; to be doing — в процессе; to have done — раньше другого действия; to be done — пассив; to have been done — пассив в прошлом.",[["He seems to know the answer.","Кажется, он знает ответ."],["She seems to have left already.","Похоже, она уже ушла."],["The report is expected to be published soon.","Ожидается, что доклад скоро опубликуют."]]],
  ["Цель: to, in order to, so as not to","Цель — просто to do или формально in order to. Отрицательная цель — in order not to / so as not to (не просто not to).",[["We left early to catch the train.","Мы вышли рано, чтобы успеть на поезд."],["He spoke quietly so as not to wake anyone.","Он говорил тихо, чтобы никого не разбудить."]]],
  ["too, enough, the first to","too + прилагательное + to do — слишком, чтобы. прилагательное + enough + to do — достаточно, чтобы. the first / the last / the only + to do — первый, кто сделал.",[["The text is too long to read in an hour.","Текст слишком длинный, чтобы прочитать за час."],["She isn't old enough to vote.","Она недостаточно взрослая, чтобы голосовать."],["Valentina Tereshkova was the first woman to fly into space.","Валентина Терешкова — первая женщина, полетевшая в космос."]]],
  ["Без to","После модальных глаголов, let, make (в активе), had better, would rather, why not, а также после see/hear somebody do.",[["Let me explain.","Позвольте объяснить."],["They made him apologise.","Его заставили извиниться."],["Why not ask the professor?","Почему бы не спросить профессора?"]]]
 ],
 traps:[["I came here for to study.","I came here to study.","цель — просто to do"],["He is enough old to drive.","He is old enough to drive.","enough — после прилагательного"],["She was the first flying across the ocean.","She was the first to fly across the ocean.","после the first — to do; the first who flew тоже верно, но длиннее"],["They made him to wait.","They made him wait.","make somebody do — без to"]],
 ex:[
  ["mc","He is said ___ a fortune in the 1990s.",["to make","to have made","making"],1,"Раньше — перфектный инфинитив."],
  ["mc","The box is too heavy ___.",["to lift it","to lift","for lift"],1,"too … to do; объект не повторяется: too heavy to lift (не to lift it)."],
  ["mc","Let me ___ you with your bags.",["to help","help","helping"],1,"let + без to."],
  ["gap","She was the youngest person ___ (elect) to parliament.",["to be elected"],"the first / youngest + to be done."],
  ["gap","We took a taxi so as ___ (not/be) late.",["not to be"],"so as not to do."],
  ["gap","It took me two hours ___ (write) this essay.",["to write"],"It takes … to do."],
  ["gap","The hall isn't big ___ for all the delegates.",["enough"],"big enough."],
  ["fix","I went to the library for to find sources.",["I went to the library to find sources."],"Цель — to do."],
  ["fix","He was the first coming to the meeting.",["He was the first to come to the meeting.","He was the first who came to the meeting."],"the first to do."],
  ["fix","She is enough experienced to lead the team.",["She is experienced enough to lead the team."],"enough — после прилагательного."],
  ["tr","Он был слишком уставшим, чтобы продолжать.",["He was too tired to go on.","He was too tired to continue."],"too … to."],
  ["tr","Кажется, они уже приняли решение.",["They seem to have made a decision already.","They seem to have already decided."],"seem to have done."]
 ]},

{id:"cobj", title:"Complex Object", ru:"Сложное дополнение: want him to, see him do", color:"red",
 lead:"«Я хочу, чтобы ты пришёл» по-английски — не I want that you come, а I want you to come. Это сложное дополнение: объект + инфинитив. Конструкция нужна и для восприятия: «я видел, как он ушёл».",
 sec:[
  ["want / would like / expect somebody to do","После want, would like, expect, need, prefer — объект + to do. Никакого that.",[["I want you to read this report.","Я хочу, чтобы ты прочитал этот доклад."],["Nobody expected the opposition to win.","Никто не ожидал, что оппозиция победит."],["We'd like the committee to reconsider.","Мы бы хотели, чтобы комиссия пересмотрела решение."]]],
  ["ask, tell, allow, help somebody to do","Глаголы просьбы, приказа, разрешения: ask, tell, order, allow, encourage, force, invite + объект + (not) to do. help — с to или без.",[["The police ordered the crowd to disperse.","Полиция приказала толпе разойтись."],["The law allows citizens to vote at 18.","Закон позволяет голосовать с 18 лет."],["Could you help me (to) carry this?","Поможешь мне это донести?"]]],
  ["see / hear / watch somebody do или doing","После глаголов восприятия — без to. do — всё действие целиком, doing — видели процесс, его часть.",[["I saw him leave the building.","Я видел, как он вышел из здания."],["We heard them arguing next door.","Мы слышали, как они ругались за стеной."]]],
  ["make, let — и что будет в пассиве","make / let somebody do — без to. В пассиве make требует to: He was made to apologise. let в пассиве не используют — говорят was allowed to.",[["They made us wait for hours.","Нас заставили ждать часами."],["He was made to resign.","Его вынудили уйти в отставку."],["We were allowed to take photos.","Нам разрешили фотографировать."]]]
 ],
 traps:[["I want that you help me.","I want you to help me.","want somebody to do"],["I saw him to cross the street.","I saw him cross the street.","после see — без to"],["She made me to repeat it.","She made me repeat it.","make somebody do"],["He was let to go.","He was allowed to go.","let в пассиве — be allowed to"]],
 ex:[
  ["mc","My parents want me ___ law.",["study","to study","that I study"],1,"want somebody to do."],
  ["mc","I heard someone ___ my name.",["call","to call","called"],0,"hear somebody do."],
  ["mc","The students were made ___ the essay again.",["rewrite","to rewrite","rewriting"],1,"В пассиве make + to."],
  ["gap","The teacher let us ___ (leave) early.",["leave"],"let + без to."],
  ["gap","I'd like you ___ (meet) my supervisor.",["to meet"],"would like somebody to do."],
  ["gap","We watched the sun ___ (set) over the river.",["set","setting"],"watch something do/doing."],
  ["gap","The new rules don't allow students ___ (use) phones.",["to use"],"allow somebody to do."],
  ["fix","I want that everybody listens.",["I want everybody to listen."],"want somebody to do."],
  ["fix","We saw the president to arrive.",["We saw the president arrive.","We saw the president arriving."],"see + без to."],
  ["fix","The journalists were let to ask questions.",["The journalists were allowed to ask questions."],"be allowed to."],
  ["tr","Я не ожидал, что он согласится.",["I didn't expect him to agree."],"expect somebody to do."],
  ["tr","Я видел, как они выходили из посольства.",["I saw them leaving the embassy.","I saw them leave the embassy.","I saw them coming out of the embassy."],"see somebody do/doing."]
 ]},

{id:"conf2", title:"Confusing words 2", ru:"Трудные слова: other/another, as/like, offer/suggest, refuse/reject, at first", color:"blue",
 lead:"Ещё одна порция слов, которые в русском переводятся одинаково: «другой», «как», «предложить», «отказаться», «сначала». Ошибка в них сразу выдаёт неносителя.",
 sec:[
  ["another, other, the other, others, else","another — ещё один, другой (один, с a). other + множественное число. the other — второй из двух, остальные. others — другие (без существительного). else — после something, anything, nobody, what, who.",[["Would you like another cup?","Хочешь ещё чашку?"],["Some countries agreed, others refused.","Одни страны согласились, другие отказались."],["Is there anything else?","Что-нибудь ещё?"]]],
  ["as и like","as — в качестве (он и есть) и перед придаточным: as I said. like — похоже на, как (сравнение) перед существительным.",[["She works as an interpreter.","Она работает переводчиком."],["He talks like a politician.","Он говорит как политик."],["As I said, the vote is on Monday.","Как я уже сказал, голосование в понедельник."]]],
  ["offer / suggest; refuse / reject / deny","offer to do — предложить сделать самому; offer somebody something. suggest doing / that … — предложить идею. refuse to do — отказаться делать; reject — отклонить (план, предложение); deny — отрицать.",[["She offered to drive us.","Она предложила нас подвезти."],["He suggested meeting on Friday.","Он предложил встретиться в пятницу."],["Parliament rejected the bill.","Парламент отклонил законопроект."]]],
  ["at first / first(ly); at last / finally / lastly","at first — сначала (потом изменилось). first, firstly — во-первых. at last — наконец-то (долгожданное). finally — в конце концов, наконец. lastly — в заключение (при перечислении).",[["At first I hated the city.","Сначала я ненавидел этот город."],["Firstly, let me thank the organisers.","Во-первых, позвольте поблагодарить организаторов."],["At last the war is over.","Наконец-то война закончилась."]]]
 ],
 traps:[["I need other pen.","I need another pen.","одна штука — another"],["He works like a teacher.","He works as a teacher.","профессия — as"],["She suggested to help me.","She offered to help me.","сама поможет — offer"],["The parliament refused the law.","Parliament rejected the bill.","отклонить — reject"]],
 ex:[
  ["mc","One of the twins is a lawyer; ___ is a doctor.",["another","the other","other"],1,"Второй из двух — the other."],
  ["mc","Nobody ___ came to the party.",["other","else","another"],1,"nobody else."],
  ["mc","___ I expected, the meeting was cancelled.",["Like","As","How"],1,"As + придаточное."],
  ["gap","He offered ___ (give) me a lift.",["to give"],"offer to do."],
  ["gap","The court ___ (reject) the appeal yesterday.",["rejected"],"Отклонить — reject."],
  ["gap","___ (сначала) the reform was popular, but then prices rose.",["At first"],"at first — потом изменилось."],
  ["gap","After ten years of war, peace came ___ (наконец).",["at last","finally"],"at last — долгожданное."],
  ["fix","She suggested me a new plan.",["She suggested a new plan to me.","She offered me a new plan.","She proposed a new plan to me."],"suggest something to somebody."],
  ["fix","He refused the accusations.",["He denied the accusations.","He rejected the accusations."],"Отрицать — deny."],
  ["fix","I'll take other one, please.",["I'll take another one, please.","I'll take the other one, please."],"another / the other."],
  ["tr","Сначала я не понимал лекции, но потом привык.",["At first I didn't understand the lectures, but then I got used to them.","At first I couldn't understand the lectures, but later I got used to them."],"at first."],
  ["tr","Она работает журналистом в Брюсселе.",["She works as a journalist in Brussels."],"as + профессия."]
 ]}
);

TTF.sentences.push(
["xps1","pas2","Мне предложили работу в министерстве.","I was offered a job at the ministry.|I've been offered a job in the ministry."],
["xps2","pas2","Об этой проблеме уже позаботились.","The problem has already been dealt with.|This problem has already been taken care of."],
["xps3","pas2","Площадь была заполнена демонстрантами.","The square was filled with demonstrators.|The square was crowded with protesters."],
["xps4","pas2","Никто не любит, когда его обманывают.","Nobody likes being deceived.|No one likes being lied to.","g"],
["xps5","pas2","Нам сказали подождать в коридоре.","We were told to wait in the corridor.","g"],
["xrv1","repv","Эксперты призвали правительство снизить налоги.","Experts urged the government to cut taxes.|Experts called on the government to lower taxes."],
["xrv2","repv","Он извинился за опоздание.","He apologised for being late.|He apologized for his lateness.","g"],
["xrv3","repv","Её обвинили во взяточничестве.","She was accused of bribery.|They accused her of taking bribes."],
["xrv4","repv","Министр отказался отвечать на вопросы.","The minister refused to answer questions.|The minister refused to answer any questions."],
["xrv5","repv","Друг предложил пойти в кино.","My friend suggested going to the cinema.|A friend suggested that we go to the cinema.","g"],
["xab1","abil","Им удалось договориться после долгих переговоров.","They managed to reach an agreement after long negotiations.|After long talks they were able to agree."],
["xab2","abil","В детстве я умел играть на гитаре.","As a child, I could play the guitar.|When I was a child, I could play the guitar.","g"],
["xab3","abil","Завтра я не смогу прийти на семинар.","I won't be able to come to the seminar tomorrow.|I will not be able to attend the seminar tomorrow.","g"],
["xab4","abil","Этой войны можно было избежать.","This war could have been avoided.|The war could have been prevented."],
["xab5","abil","Не могли бы вы повторить вопрос?","Could you repeat the question, please?|Could you repeat the question?","g"],
["xne1","need","Можешь не приходить завтра: собрание отменили.","You don't have to come tomorrow: the meeting has been cancelled.|You needn't come tomorrow — the meeting was cancelled.","g"],
["xne2","need","Зря я купил этот учебник: он есть в библиотеке.","I needn't have bought this textbook: it's in the library.|I needn't have bought this textbook — the library has it.","g"],
["xne3","need","Президент посетит Китай в следующем месяце.","The president is to visit China next month.|The president will visit China next month."],
["xne4","need","Тебе лучше позвонить ей сегодня.","You'd better call her today.|You had better phone her today.","g"],
["xne5","need","Во время экзамена нельзя пользоваться телефоном.","You mustn't use your phone during the exam.|You are not allowed to use your phone during the exam.","g"],
["xif1","inf","Она была первой женщиной, возглавившей партию.","She was the first woman to lead the party.|She was the first woman to head the party."],
["xif2","inf","Мы вышли пораньше, чтобы не опоздать.","We left early so as not to be late.|We left early in order not to be late.","g"],
["xif3","inf","Говорят, он заработал состояние в девяностые.","He is said to have made a fortune in the nineties.|He is said to have made a fortune in the 1990s."],
["xif4","inf","Текст слишком сложный, чтобы перевести его за час.","The text is too difficult to translate in an hour.|The text is too complicated to translate in one hour."],
["xif5","inf","Он недостаточно взрослый, чтобы голосовать.","He isn't old enough to vote.|He is not old enough to vote.","g"],
["xco1","cobj","Я хочу, чтобы ты прочитал этот доклад.","I want you to read this report.","g"],
["xco2","cobj","Никто не ожидал, что оппозиция победит.","Nobody expected the opposition to win.|No one expected the opposition to win."],
["xco3","cobj","Я слышал, как они спорили в коридоре.","I heard them arguing in the corridor.|I heard them argue in the corridor.","g"],
["xco4","cobj","Полиция приказала толпе разойтись.","The police ordered the crowd to disperse.|The police told the crowd to disperse."],
["xco5","cobj","Его вынудили уйти в отставку.","He was made to resign.|He was forced to resign."],
["xcf1","conf2","Одни страны согласились, другие отказались.","Some countries agreed, others refused.|Some countries agreed and others refused."],
["xcf2","conf2","Она работает переводчиком в ООН.","She works as an interpreter at the UN.|She works as a translator at the UN."],
["xcf3","conf2","Парламент отклонил законопроект.","Parliament rejected the bill.|The parliament rejected the bill."],
["xcf4","conf2","Сначала мне не понравился город.","At first I didn't like the city.|At first I did not like the city.","g"],
["xcf5","conf2","Хотите ещё чашку чая?","Would you like another cup of tea?","g"]
);
