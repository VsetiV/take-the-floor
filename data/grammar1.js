/* Grammar topics, part 1.
   sec: [heading, text, [[en, ru], ...]]   traps: [wrong, right, why]
   ex: ['mc', q, options, correctIndex, why] | ['gap', q, [answers], why] | ['fix', wrong, [answers], why] | ['tr', ru, [answers], why] */
window.TTF = window.TTF || {};
TTF.grammar = TTF.grammar || [];
TTF.grammar.push(
{id:'art', title:'Articles', ru:'Артикли a / an / the / —', color:'red',
 lead:'В русском нет артиклей, поэтому это ошибка №1. Спросите себя: исчисляемое ли слово и понятно ли слушателю, о каком именно предмете речь?',
 sec:[
  ['A / an — «один из», впервые','Исчисляемое существительное в единственном числе, которое упоминается впервые или относится к классу предметов.',[['The government announced a new reform.','Правительство объявило о (какой-то) новой реформе.'],['NATO is a military alliance.','НАТО — военный союз (один из).']]],
  ['The — конкретный и известный','Уже упоминали; предмет единственный; есть уточнение (of..., который...); превосходная степень.',[['The reform failed.','(Эта) реформа провалилась.'],['the president of France','президент Франции'],['the most important treaty of the century','самый важный договор века']]],
  ['Нулевой артикль — в общем смысле','Неисчисляемые и множественное число в общем значении — без артикля.',[['Democracy requires a free press.','Демократия требует свободной прессы.'],['Sanctions rarely work.','Санкции редко работают.']]],
  ['Названия','С the: the UN, the EU, the United States, the United Kingdom, the Cold War, the Treaty of Versailles, the Kremlin. Без артикля: Russia, France, Europe, NATO, Moscow, World War II. Должность после elect / become / appoint — без артикля: He was elected president.',[['The UN was founded in 1945.','ООН основана в 1945 году.'],['He became president in 2012.','Он стал президентом в 2012 году.']]]
 ],
 traps:[['Russia is one of largest countries.','Russia is one of the largest countries.','превосходная степень → the'],['UN was founded in 1945.','The UN was founded in 1945.','аббревиатуры, читаемые по буквам: the UN, the EU (но NATO — без артикля)'],['The history teaches us a lot.','History teaches us a lot.','общее понятие → без артикля'],['It is a important issue.','It is an important issue.','an — перед гласным звуком']],
 ex:[
  ['mc','___ United Nations was founded in 1945.',['—','The','A'],1,'Названия-аббревиатуры по буквам (the UN, the EU) — с the.'],
  ['mc','Russia is one of ___ largest countries in the world.',['—','a','the'],2,'Превосходная степень всегда с the.'],
  ['mc','___ democracy requires free and fair elections.',['—','The','A'],0,'Абстрактное понятие в общем смысле — без артикля.'],
  ['mc','The president announced ___ new reform yesterday.',['a','the','—'],0,'Упоминаем впервые, одна из возможных реформ → a.'],
  ['mc','The president announced a reform. ___ reform aims to reduce corruption.',['A','The','—'],1,'Второе упоминание — уже известная реформа → the.'],
  ['mc','She is ___ expert in international law.',['a','an','the'],1,'Одна из экспертов → неопределённый артикль; перед гласным звуком — an.'],
  ['mc','He was elected ___ president in 2012.',['the','a','—'],2,'После elect / become / appoint уникальная должность идёт без артикля.'],
  ['mc','___ Cold War ended in 1991.',['—','The','A'],1,'Названия исторических периодов и войн: the Cold War, the Second World War.'],
  ['gap','___ sanctions imposed in 2014 are still in force. (a / the / —)',['the'],'Конкретные санкции, уточнённые фразой imposed in 2014 → the.'],
  ['gap','NATO is ___ military alliance. (a / the / —)',['a'],'Один из союзов, классификация → a.'],
  ['fix','The history teaches us many lessons.',['History teaches us many lessons.'],'История вообще — без артикля.'],
  ['fix','It was a most important decision of the century.',['It was the most important decision of the century.'],'Превосходная степень → the.'],
  ['tr','Конституция была принята в 1993 году.',['The constitution was adopted in 1993.','The Constitution was adopted in 1993.'],'Конкретная конституция страны → the.']
 ]},
{id:'pp', title:'Present Perfect vs Past', ru:'Present Perfect или Past Simple', color:'blue',
 lead:'Past Simple — законченное прошлое с указанием времени (yesterday, in 1991, when?). Present Perfect — связь с настоящим: опыт, результат, период до сих пор (since, for, already, yet, ever, never).',
 sec:[
  ['Past Simple — точка в прошлом','Есть время в прошлом или рассказываем историю по порядку.',[['The Soviet Union collapsed in 1991.','СССР распался в 1991 году.'],['When did the talks begin?','Когда начались переговоры?']]],
  ['Present Perfect — результат и опыт','Время не названо, важен результат сейчас; или период ещё не закончился.',[['Relations have deteriorated in recent years.','Отношения ухудшились за последние годы.'],['I have never been to Geneva.','Я никогда не был в Женеве.'],['The government has just resigned.','Правительство только что ушло в отставку.']]],
  ['«Уже три года» = Perfect','Русское настоящее время с «уже ... лет / с ... года» переводится Present Perfect (Continuous).',[['We have been discussing this for three hours.','Мы обсуждаем это уже три часа.'],['The sanctions have been in place since 2014.','Санкции действуют с 2014 года.']]],
  ['Слова-маркеры','Past: yesterday, last year, in 1991, two years ago, when. Perfect: ever, never, already, yet, just, so far, recently, since, for, this year (если он не закончился).',[]]
 ],
 traps:[['I have visited Brussels in 2019.','I visited Brussels in 2019.','есть дата → Past Simple'],['I live here since 2020.','I have lived here since 2020.','since → Present Perfect'],['When have the talks started?','When did the talks start?','вопрос when → Past Simple'],['The war has ended in 1945.','The war ended in 1945.','дата → Past Simple']],
 ex:[
  ['mc','The Berlin Wall ___ in 1989.',['has fallen','fell','had fell'],1,'Есть дата → Past Simple.'],
  ['mc','Relations between the two countries ___ worse since 2014.',['got','have got','get'],1,'since → Present Perfect.'],
  ['mc','I ___ to New York, but I would love to go.',['have never been','never was','was never'],0,'Жизненный опыт без даты → Present Perfect.'],
  ['mc','When ___ the negotiations start?',['have','did','has'],1,'Вопрос when — о точке в прошлом → Past Simple.'],
  ['mc','So far, the new policy ___ any results.',['didn\'t bring','hasn\'t brought','doesn\'t bring'],1,'so far (пока, до сих пор) → Present Perfect.'],
  ['gap','The government ___ (just / declare) a state of emergency.',['has just declared'],'just → Present Perfect; just ставится между has и V3.'],
  ['gap','We ___ (discuss) this problem for three hours already.',['have been discussing','\'ve been discussing','have discussed'],'for + период, действие продолжается → Present Perfect (Continuous).'],
  ['gap','The sanctions ___ (be) in place since 2014.',['have been'],'since 2014 → Present Perfect.'],
  ['gap','Napoleon ___ (lose) the Battle of Waterloo in 1815.',['lost'],'Дата → Past Simple.'],
  ['fix','I study English since 2018.',['I have been studying English since 2018.','I have studied English since 2018.','I\'ve been studying English since 2018.','I\'ve studied English since 2018.'],'since → Present Perfect (Continuous).'],
  ['fix','The coalition has collapsed last week.',['The coalition collapsed last week.'],'last week → Past Simple.'],
  ['tr','Вы когда-нибудь участвовали в дебатах?',['Have you ever taken part in a debate?','Have you ever participated in a debate?','Have you ever taken part in debates?','Have you ever participated in debates?'],'ever + опыт → Present Perfect.']
 ]},
{id:'pass', title:'The Passive', ru:'Пассивный залог', color:'yellow',
 lead:'Пассив нужен, когда важно действие, а не исполнитель. В академическом и политическом английском он повсюду: was signed, are held, is believed to.',
 sec:[
  ['Формула: be + V3','Время показывает глагол be.',[['The treaty was signed in 1919.','Договор был подписан в 1919 году.'],['Elections are held every four years.','Выборы проводятся каждые четыре года.'],['The bill is being discussed.','Законопроект сейчас обсуждается.'],['The decision has been made.','Решение принято.'],['The resolution will be adopted.','Резолюция будет принята.']]],
  ['«Считается», «говорят»','It is believed / said / thought that... или Subject + is believed to + V; для прошлого — to have + V3.',[['It is believed that the reform failed.','Считается, что реформа провалилась.'],['The reform is believed to have failed.','Реформа, как считается, провалилась.'],['The minister is said to be resigning.','Говорят, что министр уходит в отставку.']]],
  ['«Его арестовали» = пассив','Русские неопределённо-личные предложения («посла вызвали», «закон приняли») переводятся пассивом.',[['The ambassador was summoned.','Посла вызвали.'],['The law was passed last year.','Закон приняли в прошлом году.']]],
  ['by — только если важно, кто','Исполнитель с by добавляем, когда он важен для смысла.',[['The bill was vetoed by the president.','Законопроект был заветирован президентом.']]]
 ],
 traps:[['The treaty signed in 1919.','The treaty was signed in 1919.','без be получится «договор подписал»'],['Elections are holding every year.','Elections are held every year.','в пассиве нужна V3, а не -ing'],['The bill is discussing now.','The bill is being discussed now.','длительный пассив: is being + V3'],['It is believed the reform to fail.','The reform is believed to have failed.','Subject + is believed + to (have) V']],
 ex:[
  ['mc','The UN Charter ___ in San Francisco in 1945.',['signed','was signed','has signed'],1,'Устав подписали (его подписали) → пассив was signed.'],
  ['mc','Presidential elections ___ every six years.',['hold','are held','are holding'],1,'Регулярное действие над подлежащим → Present Simple Passive.'],
  ['mc','The bill ___ in parliament at the moment.',['is discussed','is being discussed','discusses'],1,'at the moment → длительный пассив is being + V3.'],
  ['mc','The reform is believed ___ .',['to fail','to have failed','having failed'],1,'Провал в прошлом → to have + V3.'],
  ['gap','Many protesters ___ (arrest) last night.',['were arrested'],'Их арестовали → Past Simple Passive.'],
  ['gap','A new constitution ___ (adopt) next year.',['will be adopted','is going to be adopted'],'Будущее время пассива: will be + V3.'],
  ['gap','This issue ___ (never / discuss) openly.',['has never been discussed'],'Опыт до сих пор → has been + V3; never — после has.'],
  ['gap','The ambassador ___ (summon) to the foreign ministry yesterday.',['was summoned'],'yesterday → Past Simple Passive.'],
  ['fix','The decision was make in advance.',['The decision was made in advance.'],'После was нужна третья форма: made.'],
  ['fix','It is said the minister to resign.',['The minister is said to be resigning.','The minister is said to resign.','It is said that the minister will resign.','It is said that the minister is resigning.','The minister is said to be going to resign.'],'Либо It is said that + предложение, либо The minister is said to + V.'],
  ['tr','Санкции были введены в 2014 году.',['The sanctions were imposed in 2014.','Sanctions were imposed in 2014.','The sanctions were introduced in 2014.','Sanctions were introduced in 2014.'],'Пассив + impose sanctions — основная коллокация.'],
  ['tr','Считается, что эта война была неизбежной.',['It is believed that this war was inevitable.','This war is believed to have been inevitable.','It is thought that this war was inevitable.','This war is considered to have been inevitable.','It is considered that this war was inevitable.'],'It is believed that... или ... is believed to have been ...']
 ]},
{id:'cond', title:'Conditionals', ru:'Условные предложения', color:'red',
 lead:'Для политолога и историка — главный инструмент: прогнозы (1-й тип), гипотезы (2-й) и «что было бы, если» (3-й и смешанный). Главное правило: после if не ставим will / would.',
 sec:[
  ['1-й тип — реальное будущее','If + Present Simple, will + V. Unless = if not.',[['If the sanctions are lifted, trade will recover.','Если санкции снимут, торговля восстановится.'],['Unless the government acts, the protests will continue.','Если правительство не примет мер, протесты продолжатся.']]],
  ['2-й тип — гипотеза о настоящем','If + Past Simple, would + V. Глагол be — were для всех лиц.',[['If I were president, I would reform the courts.','Если бы я был президентом, я бы реформировал суды.'],['If it weren\'t for oil, the economy would be much weaker.','Если бы не нефть, экономика была бы гораздо слабее.']]],
  ['3-й тип — контрфактическая история','If + Past Perfect, would / might / could have + V3.',[['If the treaty had been less harsh, the war might have been avoided.','Если бы договор был мягче, войны, возможно, удалось бы избежать.']]],
  ['Смешанный тип','Условие в прошлом, результат сейчас: If + Past Perfect, would + V.',[['If they had agreed then, there would be no war now.','Если бы они тогда договорились, сейчас не было бы войны.']]]
 ],
 traps:[['If the sanctions will be lifted, trade will recover.','If the sanctions are lifted, trade will recover.','после if — настоящее время'],['If I would be president, ...','If I were president, ...','would после if не ставится'],['If Germany would have won, ...','If Germany had won, ...','3-й тип: if + had + V3'],['If they had agreed, there would be no war in 1939.','If they had agreed, there would have been no war in 1939.','результат в прошлом → would have + V3']],
 ex:[
  ['mc','If turnout ___ low, the ruling party will win.',['will be','is','would be'],1,'1-й тип: после if — Present Simple.'],
  ['mc','If I ___ in charge, I would change the electoral law.',['am','were','will be'],1,'2-й тип: if + were.'],
  ['mc','If the US had joined the League, it ___ more effective.',['would be','might have been','will have been'],1,'3-й тип: might have + V3.'],
  ['mc','___ the government changes course, the crisis will deepen.',['If','Unless','When'],1,'Unless = if not: «если не изменит курс».'],
  ['mc','If they had signed the deal in 2015, the conflict ___ over now.',['would be','would have been','will be'],0,'Смешанный тип: прошлое условие → результат сейчас (would be).'],
  ['gap','If the treaty ___ (be) less harsh, Germany might have accepted it.',['had been'],'3-й тип: if + Past Perfect.'],
  ['gap','What would you do if you ___ (be) the foreign minister?',['were','was'],'2-й тип: were (в разговорной речи допустимо was).'],
  ['gap','If oil prices fall, the budget ___ (suffer).',['will suffer'],'1-й тип: will + V.'],
  ['gap','If it ___ (not / be) for the alliance, the country would be defenceless.',['weren\'t','were not','wasn\'t','was not'],'If it weren\'t for... — «если бы не...».'],
  ['fix','If parliament will reject the bill, the government will resign.',['If parliament rejects the bill, the government will resign.'],'После if — Present Simple, не will.'],
  ['fix','If Napoleon would have won at Waterloo, Europe would look different.',['If Napoleon had won at Waterloo, Europe would look different.','If Napoleon had won at Waterloo, Europe would have looked different.'],'В части с if: had + V3.'],
  ['tr','Если бы у нас было больше данных, мы могли бы проверить гипотезу.',['If we had more data, we could test the hypothesis.','If we had more data, we would be able to test the hypothesis.'],'2-й тип: if + Past, could + V.']
 ]},
{id:'mod', title:'Modals of deduction', ru:'Модальные: уверенность и упрёк', color:'blue',
 lead:'Аналитику нужны оттенки уверенности: must (почти уверен), might / may / could (возможно), can\'t (исключено). Для прошлого — модальный глагол + have + V3.',
 sec:[
  ['Настоящее и будущее','',[['The coalition might collapse.','Коалиция может распасться.'],['This can\'t be true.','Не может быть, что это правда.'],['They must be worried.','Они, должно быть, обеспокоены.']]],
  ['Прошлое: modal + have + V3','',[['They must have known about the risks.','Они наверняка знали о рисках.'],['The decision may have been made earlier.','Возможно, решение приняли раньше.'],['They can\'t have expected this.','Не может быть, чтобы они этого ожидали.']]],
  ['Упрёк и упущенные возможности','should have — следовало (но не сделали); could have — могли бы; needn\'t have / didn\'t have to — не обязательно было.',[['The government should have acted earlier.','Правительству следовало действовать раньше.'],['The leaders could have avoided the war.','Лидеры могли бы избежать войны.']]],
  ['Вероятность','be likely to (вероятно), be bound to (неизбежно), be unlikely to (вряд ли).',[['The party is likely to lose.','Партия, вероятно, проиграет.'],['Tensions are bound to rise.','Напряжённость неизбежно вырастет.']]]
 ],
 traps:[['They must knew about it.','They must have known about it.','прошлое: must + have + V3'],['He should resign last year.','He should have resigned last year.','упрёк о прошлом → should have + V3'],['It mustn\'t be a mistake (в значении «не может быть»).','It can\'t be a mistake.','невозможность — can\'t; mustn\'t = запрет'],['They could avoid the war (но не избежали).','They could have avoided the war.','упущенная возможность → could have + V3']],
 ex:[
  ['mc','The leaders ___ known about the risks — the reports were on their desks.',['must have','should have','can have'],0,'Логический вывод о прошлом с уверенностью → must have.'],
  ['mc','They ___ expected such a strong reaction; everyone was shocked.',['must have','can\'t have','should have'],1,'Исключаем вариант → can\'t have.'],
  ['mc','The government ___ started negotiations earlier. Now it is too late.',['must have','should have','might'],1,'Упрёк → should have.'],
  ['mc','The ceasefire ___ hold, but nobody is sure.',['might','must','can\'t'],0,'Неуверенность → might.'],
  ['mc','The party is ___ to lose its majority.',['likely','probable','possible'],0,'Конструкция be likely to + V.'],
  ['gap','The decision ___ (may / make) in advance, but we have no evidence.',['may have been made'],'Предположение о прошлом + пассив: may have been + V3.'],
  ['gap','The war ___ (could / avoid) if both sides had compromised.',['could have been avoided'],'could have been + V3 — упущенная возможность в пассиве.'],
  ['gap','The minister ___ (needn\'t / resign); nobody asked him to.',['needn\'t have resigned','need not have resigned'],'needn\'t have + V3 — сделал, хотя не было необходимости.'],
  ['fix','They must knew about the plan.',['They must have known about the plan.'],'must + have + V3.'],
  ['fix','He should apologise yesterday.',['He should have apologised yesterday.','He should have apologized yesterday.'],'Упрёк о прошлом → should have + V3.'],
  ['tr','Должно быть, это была ошибка разведки.',['It must have been an intelligence failure.','It must have been an intelligence mistake.','It must have been a mistake by the intelligence services.','It must have been an intelligence error.'],'Вывод о прошлом → must have been.'],
  ['tr','Возможно, они не поняли вопрос.',['They may not have understood the question.','They might not have understood the question.','Perhaps they didn\'t understand the question.','Maybe they didn\'t understand the question.'],'may / might not have + V3.']
 ]}
);
