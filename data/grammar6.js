/* Grammar topics, part 6: present tenses, Present Perfect Continuous, future continuous and perfect, quantifiers,
   adjectives and adverbs, inversion, articles with names. The choice of topics follows the grammar syllabus of the MGIMO
   course books (Yastrebova et al., parts 1 and 2); all rules are retold briefly and all examples are original.
   Same format as grammar1.js; interpreting sentences for these topics are added at the end ("g" marks everyday ones). */
window.TTF = window.TTF || {};
TTF.grammar = TTF.grammar || [];
TTF.grammar.push(
{id:"pres", title:"Present Simple vs Continuous", ru:"Настоящее: Simple или Continuous, глаголы состояния", color:"red",
 lead:"По-русски «он работает» значит и «вообще», и «прямо сейчас». В английском это два разных времени: постоянное и регулярное — Present Simple, происходящее сейчас или временное — Present Continuous.",
 sec:[
  ["Simple — факты, привычки, расписания","Что верно всегда или обычно: факты, регулярные действия, характер. Маркеры: usually, often, every day, never.",[["The Duma meets on Wednesdays.","Дума заседает по средам."],["She drinks coffee without sugar.","Она пьёт кофе без сахара."],["Russia borders fourteen countries.","Россия граничит с четырнадцатью странами."]]],
  ["Continuous — сейчас, временно, тенденции","Действие идёт в момент речи или в этот период, временная ситуация, меняющийся процесс (is growing, is getting).",[["The minister is giving a press conference right now.","Министр сейчас даёт пресс-конференцию."],["I'm living with my aunt until I find a flat.","Я пока живу у тёти, пока не найду квартиру."],["Inflation is slowly coming down.","Инфляция постепенно снижается."]]],
  ["Глаголы состояния — без Continuous","know, believe, understand, want, need, belong, own, seem, mean, prefer обычно не ставятся в Continuous. Некоторые глаголы меняют смысл: think (считать / обдумывать), have (иметь / есть, проводить), see (видеть / встречаться).",[["I don't know the answer.","Я не знаю ответа."],["I think he's right. — I'm thinking about it.","Я считаю, он прав. — Я обдумываю это."],["We have two cars. — We're having lunch.","У нас две машины. — Мы обедаем."]]],
  ["Заголовки и комментарий","В заголовках газет и в репортажах недавние события передают Present Simple: так короче и живее. always + Continuous выражает раздражение.",[["President signs new security law","Президент подписал новый закон о безопасности"],["Smith passes to Jones, Jones shoots — and scores!","Смит пасует Джонсу, тот бьёт — гол!"],["He's always interrupting me!","Он вечно меня перебивает!"]]]
 ],
 traps:[["I am knowing him for years.","I have known him for years.","know — глагол состояния; «давно знаю» — Present Perfect"],["Look! The prices go up again.","Look! Prices are going up again.","сейчас, на глазах — Continuous"],["Usually I am walking to work.","I usually walk to work.","привычка — Present Simple"],["What do you do now? (о текущем моменте)","What are you doing now?","что делаешь в эту минуту — Continuous"]],
 ex:[
  ["mc","Water ___ at 100 degrees.",["is boiling","boils","boil"],1,"Факт — Present Simple."],
  ["mc","Be quiet! The baby ___.",["sleeps","sleep","is sleeping"],2,"Прямо сейчас — Present Continuous."],
  ["mc","I ___ what you mean.",["see","am seeing","seeing"],0,"see = понимать — глагол состояния."],
  ["gap","More and more people ___ (move) to big cities these days.",["are moving"],"Тенденция в наше время — Continuous."],
  ["gap","This bag ___ (belong) to my sister.",["belongs"],"belong — глагол состояния."],
  ["gap","My brother usually ___ (work) from home on Fridays.",["works"],"Регулярно — Present Simple."],
  ["gap","Why ___ (you/smile)? What's funny?",["are you smiling"],"В эту минуту — Continuous; в вопросе are перед подлежащим."],
  ["fix","I am not understanding this article.",["I don't understand this article.","I do not understand this article."],"understand не употребляется в Continuous."],
  ["fix","She is having a big house in the country.",["She has a big house in the country."],"have = владеть — глагол состояния."],
  ["fix","The parliament is meeting every Wednesday.",["Parliament meets every Wednesday.","The parliament meets every Wednesday."],"Регулярное событие — Present Simple."],
  ["tr","Сейчас я пишу курсовую, поэтому почти не выхожу из дома.",["I'm writing a term paper now, so I hardly ever go out.","I am writing my coursework at the moment, so I rarely leave the house."],"Временное действие — Continuous, привычка — Simple."],
  ["tr","Я думаю, что санкции не работают.",["I think that sanctions don't work.","I think sanctions do not work.","I think sanctions aren't working."],"think = считать — Simple."]
 ]},

{id:"ppc", title:"Present Perfect Continuous", ru:"Present Perfect Continuous: «уже давно делаю»", color:"blue",
 lead:"«Я учу английский три года» — по-русски настоящее время, по-английски — Present Perfect Continuous: действие началось в прошлом и продолжается до сих пор.",
 sec:[
  ["have/has been + -ing: с какого времени и как долго","Действие длится до сих пор. Маркеры: for, since, how long, all day, lately.",[["I've been learning English for three years.","Я учу английский три года."],["They have been negotiating since Monday.","Они ведут переговоры с понедельника."],["How long have you been waiting?","Сколько вы уже ждёте?"]]],
  ["Процесс или результат","Continuous — внимание на процессе и длительности. Simple — на результате, количестве, завершённости.",[["I've been writing my thesis all morning.","Всё утро пишу диплом (процесс)."],["I've written three chapters.","Я написал три главы (результат)."]]],
  ["Видимые следы недавнего действия","Действие только что закончилось, а его последствия видны: усталость, грязные руки, мокрые улицы.",[["You look tired. — I've been working all night.","Ты выглядишь усталым. — Я работал всю ночь."],["It's been raining: the streets are wet.","Шёл дождь: улицы мокрые."]]],
  ["Когда Continuous нельзя","Глаголы состояния (know, believe, own, be) остаются в Present Perfect Simple. Для однократных и законченных действий — тоже Simple.",[["I've known her since school.","Я знаю её со школы."],["The country has been independent since 1991.","Страна независима с 1991 года."]]]
 ],
 traps:[["I learn English for five years.","I've been learning English for five years.","«уже столько-то лет» — Perfect Continuous"],["I am waiting here since ten.","I've been waiting here since ten.","since — только Perfect"],["I've been knowing him for years.","I've known him for years.","know не бывает в Continuous"],["I've been reading five books this month.","I've read five books this month.","количество, результат — Simple"]],
 ex:[
  ["mc","We ___ for the bus for twenty minutes.",["are waiting","have been waiting","wait"],1,"for + период до сих пор — Perfect Continuous."],
  ["mc","She ___ three articles this week.",["has been writing","has written","writes"],1,"Количество — результат, Present Perfect Simple."],
  ["mc","Your eyes are red. ___ crying?",["Have you been","Did you","Are you"],0,"Видимые следы недавнего процесса."],
  ["gap","Prices ___ (rise) all year.",["have been rising"],"all year и до сих пор — Perfect Continuous."],
  ["gap","How long ___ (you/live) in Moscow?",["have you been living","have you lived"],"How long — Perfect Continuous (или Simple)."],
  ["gap","I ___ (know) him since we were children.",["have known"],"know — глагол состояния."],
  ["gap","The opposition ___ (demand) early elections for months.",["has been demanding"],"Длительный процесс до сих пор."],
  ["fix","I study at this university since 2023.",["I have been studying at this university since 2023.","I've been studying at this university since 2023.","I have studied at this university since 2023."],"since — Present Perfect (Continuous)."],
  ["fix","They are discussing the budget for three hours.",["They have been discussing the budget for three hours.","They've been discussing the budget for three hours."],"for three hours до сих пор — Perfect Continuous."],
  ["fix","She has been owning this flat for ten years.",["She has owned this flat for ten years.","She's owned this flat for ten years."],"own — глагол состояния."],
  ["tr","Я жду ответа из посольства уже две недели.",["I've been waiting for an answer from the embassy for two weeks.","I have been waiting for a reply from the embassy for two weeks."],"Perfect Continuous + for."],
  ["tr","Чем ты занимался? Ты весь в краске!",["What have you been doing? You're covered in paint!","What have you been doing? You are covered with paint!"],"Видимые следы — Perfect Continuous."]
 ]},

{id:"pfut", title:"Future Continuous & Future Perfect", ru:"Будущее: will be doing и will have done", color:"yellow",
 lead:"Кроме will и going to, в английском есть «будущее в процессе» и «будущее к сроку». Это пригодится, когда говорите о планах, дедлайнах и прогнозах.",
 sec:[
  ["will be + -ing — процесс в момент будущего","Что будет происходить в определённый момент: this time tomorrow, at 8 o'clock, when you arrive.",[["This time tomorrow I'll be flying to Beijing.","Завтра в это время я буду лететь в Пекин."],["At ten the delegates will be discussing the resolution.","В десять делегаты будут обсуждать резолюцию."]]],
  ["will have + V3 — к сроку","Что будет сделано к определённому моменту: by Friday, by 2030, by the time.",[["By Friday we'll have finished the report.","К пятнице мы закончим доклад."],["By 2030 the country will have cut emissions by half.","К 2030 году страна сократит выбросы вдвое."]]],
  ["will have been + -ing — длительность к сроку","Как долго что-то будет продолжаться к моменту в будущем.",[["In June I'll have been working here for five years.","В июне будет пять лет, как я здесь работаю."]]],
  ["Вежливые вопросы и придаточные времени","Will you be using …? — вежливо узнать о планах, не прося напрямую. После when, until, by the time — Present Simple или Present Perfect вместо будущего.",[["Will you be using the car tonight?","Ты сегодня вечером будешь пользоваться машиной?"],["I'll call you when I've finished.","Я позвоню, когда закончу."],["By the time you arrive, we'll have left.","К тому времени, как ты приедешь, мы уже уйдём."]]]
 ],
 traps:[["By next year I will finish my degree.","By next year I will have finished my degree.","by + срок — Future Perfect"],["When I will finish, I'll call you.","When I finish, I'll call you.","после when будущее не ставится"],["At 9 tomorrow I will work.","At 9 tomorrow I will be working.","процесс в момент будущего — Future Continuous"],["By the time he will arrive, we'll have eaten.","By the time he arrives, we'll have eaten.","после by the time — Present Simple"]],
 ex:[
  ["mc","Don't call me at eight — I ___ the match.",["will watch","will be watching","watch"],1,"Процесс в момент будущего."],
  ["mc","By the end of the year, the company ___ 200 new staff.",["will hire","will be hiring","will have hired"],2,"by + срок — Future Perfect."],
  ["mc","___ the projector this afternoon? I need it.",["Will you be using","Will you using","Are you use"],0,"Вежливый вопрос о планах: Will you be + -ing?"],
  ["gap","By the time we get there, the film ___ (start).",["will have started"],"by the time — Future Perfect."],
  ["gap","This time next month I ___ (lie) on a beach in Sochi.",["will be lying"],"Процесс в момент будущего."],
  ["gap","In May she ___ (teach) at this school for thirty years.",["will have been teaching"],"Длительность к сроку."],
  ["gap","I'll send you the file as soon as I ___ (check) it.",["have checked","check"],"Придаточное времени: Present Perfect / Simple."],
  ["fix","By 2035 scientists will find a cure.",["By 2035 scientists will have found a cure."],"by + год — Future Perfect."],
  ["fix","Tomorrow at noon I will sit an exam.",["Tomorrow at noon I will be sitting an exam.","Tomorrow at noon I'll be sitting an exam."],"Процесс в момент — Continuous."],
  ["fix","We will wait until the results will be announced.",["We will wait until the results are announced.","We'll wait until the results are announced."],"после until — Present Simple."],
  ["tr","К концу недели парламент примет бюджет.",["By the end of the week parliament will have passed the budget.","By the end of the week, Parliament will have adopted the budget."],"Future Perfect."],
  ["tr","Завтра в это время мы будем сдавать экзамен.",["This time tomorrow we'll be taking an exam.","This time tomorrow we will be sitting an exam."],"Future Continuous."]
 ]},

{id:"quant", title:"Quantifiers", ru:"Количество: few, little, each, every, both, either, most", color:"red",
 lead:"«Мало», «немного», «каждый», «оба», «ни один» — в английском у каждого слова свои правила: с исчисляемыми или нет, с of или без.",
 sec:[
  ["a few / few, a little / little","a few, a little — немного, но достаточно (позитивно). few, little — мало, почти нет (негативно). few — с исчисляемыми, little — с неисчисляемыми.",[["I have a few questions.","У меня есть несколько вопросов."],["Few voters trust the parties.","Мало кто из избирателей доверяет партиям."],["There's little hope of a deal.","Надежды на сделку мало."]]],
  ["each, every, all, whole","every и each + единственное число (each — когда каждого по отдельности, часто из небольшой группы). all + множественное или неисчисляемое. the whole + единственное число.",[["Every citizen has the right to vote.","Каждый гражданин имеет право голоса."],["Each of the delegates spoke for five minutes.","Каждый из делегатов выступил по пять минут."],["She spent the whole day in the archive.","Она провела весь день в архиве."]]],
  ["both, either, neither — про двоих; none — про многих","both — оба; either — любой из двух; neither — ни один из двух. Про трёх и больше: all, any, none.",[["Both candidates support the reform.","Оба кандидата поддерживают реформу."],["Neither side wants a war.","Ни одна из сторон не хочет войны."],["None of the ministers resigned.","Ни один из министров не ушёл в отставку."]]],
  ["most, most of, plenty of, a great deal of","most + существительное = большинство вообще; most of the / my … = большинство из конкретных. a great deal of — с неисчисляемыми, a large number of — с исчисляемыми.",[["Most people support the idea.","Большинство людей поддерживает идею."],["Most of my friends study law.","Большинство моих друзей учатся на юристов."],["The project cost a great deal of money.","Проект стоил очень больших денег."]]]
 ],
 traps:[["We have few friends here, so we are never lonely.","We have a few friends here, so we are never lonely.","few = мало, почти нет; a few = несколько, и этого хватает"],["Every students must register.","Every student must register.","every + единственное число"],["The most people agree.","Most people agree.","most = большинство, без the"],["Both of them didn't come.","Neither of them came.","«оба не» — neither"]],
 ex:[
  ["mc","There's ___ milk left — buy some, please.",["little","a little","few"],0,"Почти нет — little."],
  ["mc","___ of the two answers is correct — both are wrong.",["Either","Neither","None"],1,"Ни один из двух — neither."],
  ["mc","___ people in this town speak English.",["Few","Little","A little"],0,"Мало (исчисляемые) — few."],
  ["gap","She knows ___ (немного) Spanish, enough to order food.",["a little","a bit of"],"Немного, но достаточно — a little."],
  ["gap","___ (каждый) of the students got a certificate.",["Each","Every one"],"each of / every one of."],
  ["gap","___ (большинство) of the deputies voted against.",["Most"],"most of the …"],
  ["gap","I've read ___ (оба) books — they're excellent.",["both"],"Про две книги — both."],
  ["fix","None of the two parties won a majority.",["Neither of the two parties won a majority.","Neither party won a majority."],"Про двоих — neither."],
  ["fix","We spent all the day in the library.",["We spent the whole day in the library.","We spent all day in the library."],"the whole day / all day."],
  ["fix","A large amount of people came to the rally.",["A large number of people came to the rally."],"с исчисляемыми — a large number of."],
  ["tr","Мало кто понимает, как работает эта система.",["Few people understand how this system works.","Very few people understand how the system works."],"Мало кто — few people."],
  ["tr","Ни один из министров не ответил на мой вопрос.",["None of the ministers answered my question.","Not one of the ministers answered my question."],"Про многих — none of."]
 ]},

{id:"adv", title:"Adjectives & adverbs", ru:"Прилагательное или наречие: well, hard/hardly, место наречия", color:"blue",
 lead:"По-русски «хороший — хорошо» звучат похоже, а в английском прилагательное и наречие часто путают: good — well, hard — hardly. Важно и место наречия в предложении.",
 sec:[
  ["Как образуется наречие","Обычно прилагательное + -ly: quick — quickly, careful — carefully. good — well. После глаголов-связок (be, look, seem, feel, sound, taste, smell, become) — прилагательное, а не наречие.",[["She speaks English well.","Она хорошо говорит по-английски."],["The plan sounds good.","План звучит хорошо."],["You look tired.","Ты выглядишь усталым."]]],
  ["Две формы с разным смыслом","hard — усердно / hardly — едва; late — поздно / lately — в последнее время; high — высоко / highly — весьма; near — близко / nearly — почти; most — больше всего / mostly — в основном.",[["He works hard.","Он много работает."],["I can hardly hear you.","Я тебя едва слышу."],["She is a highly respected expert.","Она весьма уважаемый эксперт."]]],
  ["Место наречия","Частотные (always, often, never) — перед смысловым глаголом, но после be и после первого вспомогательного. Наречие образа действия — после дополнения, не между глаголом и дополнением.",[["She always arrives on time.","Она всегда приходит вовремя."],["He has never been abroad.","Он никогда не был за границей."],["He speaks English very well.","Он очень хорошо говорит по-английски."]]],
  ["-ing или -ed","-ing — какой предмет или ситуация (interesting, boring, shocking). -ed — что чувствует человек (interested, bored, shocked).",[["The lecture was boring.","Лекция была скучной."],["I was bored at the lecture.","Мне было скучно на лекции."],["We were shocked by the results.","Результаты нас потрясли."]]]
 ],
 traps:[["He speaks very well English.","He speaks English very well.","наречие — после дополнения"],["I am boring at this lecture.","I am bored at this lecture.","чувство человека — -ed"],["She works very hardly.","She works very hard.","hard = усердно, hardly = едва"],["The soup tastes well.","The soup tastes good.","после taste — прилагательное"]],
 ex:[
  ["mc","He drives very ___.",["careful","carefully","care"],1,"Как водит? — наречие."],
  ["mc","I can ___ believe it!",["hard","hardly","hardy"],1,"hardly — едва."],
  ["mc","The results were ___.",["disappointing","disappointed","disappoint"],0,"Какие результаты — -ing."],
  ["gap","He ___ (hard) ever goes to the cinema.",["hardly"],"hardly ever — почти никогда."],
  ["gap","Have you been to the theatre ___ (late)?",["lately"],"lately — в последнее время."],
  ["gap","The minister is ___ (high) experienced.",["highly"],"highly — весьма."],
  ["gap","Everyone felt ___ (embarrass) after his speech.",["embarrassed"],"Чувство людей — -ed."],
  ["fix","He sings very good.",["He sings very well."],"Наречие от good — well."],
  ["fix","She often is late for class.",["She is often late for class."],"После be — often."],
  ["fix","I was very interesting in the debate.",["I was very interested in the debate."],"Чувство — interested."],
  ["tr","Он почти никогда не опаздывает.",["He is hardly ever late.","He almost never arrives late."],"hardly ever — почти никогда."],
  ["tr","Она прекрасно говорит по-китайски.",["She speaks Chinese very well.","She speaks Chinese perfectly."],"Наречие — после дополнения."]
 ]},

{id:"inv", title:"Inversion & emphasis", ru:"Инверсия: Hardly … when, Never have I, Not only", color:"yellow",
 lead:"В публичной речи и академическом письме порядок слов иногда переворачивают ради эффекта: «Никогда ещё мир не был так близок к войне». После отрицательных наречий в начале предложения идёт вспомогательный глагол, как в вопросе.",
 sec:[
  ["Hardly … when, No sooner … than","«Едва … как» — о двух событиях одно за другим в прошлом. Первая часть — Past Perfect, вторая — Past Simple. Hardly / Scarcely — с when, No sooner — с than.",[["Hardly had the speech begun when the lights went out.","Едва началась речь, как погас свет."],["No sooner had we arrived than it started to rain.","Не успели мы приехать, как начался дождь."]]],
  ["Never, rarely, seldom в начале","Для силы и драматизма: Never have I …, Rarely does he …, Seldom do we … Вспомогательный глагол — перед подлежащим.",[["Never have I seen such a crowd.","Никогда я не видел такой толпы."],["Rarely does the president give interviews.","Президент редко даёт интервью."]]],
  ["Not only … but also; Only then, Not until","Not only в начале — инверсия в первой части. Only then / only after / not until + инверсия в главной части.",[["Not only did they lose the vote, but they also lost their majority.","Они не только проиграли голосование, но и потеряли большинство."],["Only then did we realise the danger.","Только тогда мы поняли опасность."],["Not until 1991 did the country become independent.","Только в 1991 году страна стала независимой."]]],
  ["Устойчивые формулы","Under no circumstances, On no account, Little did they know, In no way. Чаще в письменной и официальной речи.",[["Under no circumstances should you sign this.","Ни в коем случае не подписывайте это."],["Little did they know what was coming.","Они и не подозревали, что их ждёт."]]]
 ],
 traps:[["Hardly we had arrived when …","Hardly had we arrived when …","после Hardly — had + подлежащее"],["No sooner had he left when …","No sooner had he left than …","No sooner … than"],["Never I have seen this.","Never have I seen this.","Never в начале — инверсия"],["Not only they lost, but …","Not only did they lose, but …","Not only в начале — did + подлежащее"]],
 ex:[
  ["mc","No sooner had the vote ended ___ the protests began.",["when","than","then"],1,"No sooner … than."],
  ["mc","Never ___ such a mess!",["I have seen","have I seen","I saw"],1,"Never в начале — инверсия."],
  ["mc","Hardly ___ home when the phone rang.",["I had got","had I got","I got"],1,"Hardly had + подлежащее + V3."],
  ["gap","Rarely ___ (do) she complain.",["does"],"Rarely + does + подлежащее."],
  ["gap","Not only ___ he speak French, but he also speaks Arabic.",["does"],"Not only + does."],
  ["gap","Only after the election ___ they reveal the true figures.",["did"],"Only after … + did."],
  ["gap","Under no circumstances ___ you open this door.",["should","must"],"Under no circumstances + should."],
  ["fix","Never I have heard such nonsense.",["Never have I heard such nonsense."],"Инверсия после Never."],
  ["fix","Hardly had she sat down than the meeting started.",["Hardly had she sat down when the meeting started.","No sooner had she sat down than the meeting started."],"Hardly … when."],
  ["fix","Little they knew about the plan.",["Little did they know about the plan."],"Little did they know."],
  ["tr","Едва мы вышли из дома, как пошёл дождь.",["Hardly had we left the house when it started to rain.","No sooner had we left the house than it began to rain."],"Hardly … when / No sooner … than."],
  ["tr","Никогда ещё страна не была так разделена.",["Never has the country been so divided.","Never before has the country been so divided."],"Never + has + подлежащее."]
 ]},

{id:"artp", title:"Articles with names", ru:"Артикли с названиями: страны, реки, здания, the + прилагательное", color:"red",
 lead:"Для политолога это ежедневная тема: the United States, но Russia; the Kremlin, но Red Square; the poor, the British. Правила простые, если запомнить несколько групп.",
 sec:[
  ["Страны, регионы, географические названия","Без артикля: большинство стран, городов, континентов, отдельные горы и озёра. С the: названия со словами States, Kingdom, Republic, Union, Federation; множественное число (the Netherlands); реки, моря, океаны, горные цепи, пустыни, группы островов.",[["Russia and China signed the agreement.","Россия и Китай подписали соглашение."],["the Russian Federation, the Czech Republic","Российская Федерация, Чешская Республика"],["the Volga, the Black Sea, the Urals","Волга, Чёрное море, Уральские горы"]]],
  ["Здания, организации, документы","С the: музеи, театры, гостиницы, известные здания, организации (the UN, the Kremlin, the Hermitage), документы (the Constitution). Без артикля: улицы и площади (Red Square), большинство аэропортов и вокзалов по названию города, университеты вида Oxford University.",[["The Kremlin issued a statement.","Кремль выступил с заявлением."],["The march went along Tverskaya Street.","Шествие прошло по Тверской улице."],["She studies at Moscow State University.","Она учится в МГУ."]]],
  ["the + прилагательное = группа людей","the poor, the rich, the young, the elderly, the unemployed — все люди этой группы, глагол во множественном числе. Национальности: the British, the French, the Chinese.",[["The rich are getting richer.","Богатые становятся богаче."],["The French love good food.","Французы любят хорошую еду."]]],
  ["Нулевой артикль с учреждениями","school, university, hospital, prison, court, church — без артикля, когда речь о назначении места: учиться, лечиться, сидеть, судиться. С the — когда речь о здании.",[["He went to prison for fraud.","Он сел в тюрьму за мошенничество."],["The case went to court.","Дело дошло до суда."],["Journalists gathered outside the prison.","Журналисты собрались у здания тюрьмы."]]]
 ],
 traps:[["The Russia is a big country.","Russia is a big country.","страны — обычно без артикля"],["She lives in United States.","She lives in the United States.","States, Kingdom, Republic — с the"],["Poor people suffer — the poors.","The poor suffer.","the + прилагательное, без -s"],["He was sent to the prison as a prisoner.","He was sent to prison.","как заключённый — без артикля"]],
 ex:[
  ["mc","___ Amazon is the largest river in South America.",["—","The","An"],1,"Реки — с the."],
  ["mc","We met on ___ Red Square.",["the","—","a"],1,"Площади и улицы — без артикля."],
  ["mc","___ elderly need better healthcare.",["The","—","An"],0,"the + прилагательное = группа людей."],
  ["gap","She went on holiday to ___ Maldives.",["the"],"Группы островов — с the."],
  ["gap","Mount Everest is in ___ Himalayas.",["the"],"Горные цепи — с the."],
  ["gap","He works for ___ European Commission.",["the"],"Организации — с the."],
  ["gap","Their son is still at ___ school.",["—"],"Учится — без артикля."],
  ["fix","The Canada is the second largest country.",["Canada is the second largest country."],"Страны — без артикля."],
  ["fix","The new museum is next to Kremlin.",["The new museum is next to the Kremlin."],"Известные здания — с the."],
  ["fix","The unemployeds are protesting.",["The unemployed are protesting."],"the unemployed — без -s."],
  ["tr","Нидерланды и Бельгия граничат друг с другом.",["The Netherlands and Belgium border each other.","The Netherlands and Belgium share a border."],"the Netherlands."],
  ["tr","Бедные страдают от инфляции больше всех.",["The poor suffer from inflation more than anyone.","The poor suffer most from inflation."],"the poor."]
 ]}
);

TTF.sentences.push(
["xpr1","pres","Правительство обычно объявляет бюджет в сентябре.","The government usually announces the budget in September."],
["xpr2","pres","Сейчас министр отвечает на вопросы журналистов.","The minister is answering journalists' questions right now.|Right now the minister is answering questions from journalists."],
["xpr3","pres","Я не верю этим обещаниям.","I don't believe these promises.|I do not believe those promises."],
["xpr4","pres","Цены на жильё растут с каждым месяцем.","Housing prices are rising every month.|House prices are going up every month."],
["xpr5","pres","Что ты сейчас читаешь?","What are you reading now?|What are you reading at the moment?","g"],
["xpr6","pres","Она всегда пьёт чай без сахара.","She always drinks tea without sugar.","g"],
["xpc1","ppc","Мы ждём автобус уже полчаса.","We've been waiting for the bus for half an hour.|We have been waiting for the bus for thirty minutes.","g"],
["xpc2","ppc","Переговоры идут с понедельника.","The negotiations have been going on since Monday.|Talks have been going on since Monday."],
["xpc3","ppc","Я весь день готовлюсь к экзамену.","I've been preparing for the exam all day.|I have been studying for the exam all day.","g"],
["xpc4","ppc","Оппозиция уже несколько месяцев требует новых выборов.","The opposition has been demanding new elections for several months.|For months the opposition has been calling for new elections."],
["xpc5","ppc","Сколько ты уже учишь английский?","How long have you been learning English?|How long have you been studying English?","g"],
["xpf1","pfut","Завтра в это время я буду сдавать экзамен.","This time tomorrow I'll be taking an exam.|This time tomorrow I will be sitting an exam.","g"],
["xpf2","pfut","К пятнице мы закончим доклад.","By Friday we'll have finished the report.|We will have finished the report by Friday."],
["xpf3","pfut","К 2030 году город построит новое метро.","By 2030 the city will have built a new metro.|The city will have built a new metro line by 2030."],
["xpf4","pfut","Ты будешь пользоваться ноутбуком вечером?","Will you be using the laptop tonight?|Will you be using your laptop this evening?","g"],
["xpf5","pfut","Когда ты приедешь, делегация уже уедет.","By the time you arrive, the delegation will have left.|When you arrive, the delegation will already have left."],
["xqu1","quant","Мало кто верит, что реформа сработает.","Few people believe that the reform will work.|Very few people believe the reform will work."],
["xqu2","quant","У меня есть несколько вопросов к докладчику.","I have a few questions for the speaker.|I've got a few questions for the speaker."],
["xqu3","quant","Ни один из двух кандидатов не набрал большинства.","Neither of the two candidates won a majority.|Neither candidate got a majority."],
["xqu4","quant","Каждый гражданин имеет право на защиту.","Every citizen has the right to protection.|Each citizen has the right to protection."],
["xqu5","quant","Большинство моих друзей живут в общежитии.","Most of my friends live in the dorm.|Most of my friends live in a hall of residence.","g"],
["xad1","adv","Он очень хорошо говорит по-немецки.","He speaks German very well."],
["xad2","adv","Я тебя едва слышу.","I can hardly hear you.","g"],
["xad3","adv","В последнее время я много работаю.","I've been working hard lately.|Lately I have been working a lot.","g"],
["xad4","adv","Нас потрясли результаты выборов.","We were shocked by the election results.|The election results shocked us."],
["xad5","adv","Это весьма уважаемый дипломат.","He is a highly respected diplomat.|She is a highly respected diplomat."],
["xin1","inv","Едва началась конференция, как отключили свет.","Hardly had the conference begun when the lights went out.|No sooner had the conference started than the power went off."],
["xin2","inv","Никогда я не видел такой толпы.","Never have I seen such a crowd.|I have never seen such a crowd."],
["xin3","inv","Они не только проиграли выборы, но и потеряли лидера.","Not only did they lose the election, but they also lost their leader.|They not only lost the election but also lost their leader."],
["xin4","inv","Только тогда мы поняли, что произошло.","Only then did we realise what had happened.|Only then did we understand what had happened."],
["xin5","inv","Ни в коем случае не открывай эту дверь.","Under no circumstances should you open this door.|Don't open this door under any circumstances.","g"],
["xap1","artp","Кремль отказался от комментариев.","The Kremlin declined to comment.|The Kremlin refused to comment."],
["xap2","artp","Соединённые Штаты и Великобритания — союзники.","The United States and Great Britain are allies.|The US and the UK are allies."],
["xap3","artp","Богатые платят меньше налогов, чем бедные.","The rich pay less tax than the poor.|The rich pay fewer taxes than the poor."],
["xap4","artp","Волга впадает в Каспийское море.","The Volga flows into the Caspian Sea."],
["xap5","artp","Её брат сейчас в больнице.","Her brother is in hospital now.|Her brother is in the hospital now.","g"]
);
