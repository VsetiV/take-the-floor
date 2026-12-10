/* Grammar topics, part 2: reported speech, relative clauses, questions, prepositions, countable nouns. */
window.TTF = window.TTF || {};
TTF.grammar = TTF.grammar || [];
TTF.grammar.push(
{id:'rep', title:'Reported speech', ru:'Косвенная речь и согласование времён', color:'yellow',
 lead:'Когда пересказываем чужие слова в прошлом (said, asked, warned), время сдвигается на шаг назад. В русском этого нет, отсюда ошибки.',
 sec:[
  ['Сдвиг времён','is → was, will → would, can → could, did / has done → had done.',[['He said the talks were going well.','Он сказал, что переговоры идут хорошо.'],['They said they would not resign.','Они сказали, что не уйдут в отставку.']]],
  ['Косвенные вопросы','Прямой порядок слов, без do / did; вопрос «да / нет» — через if / whether.',[['She asked when the treaty would be signed.','Она спросила, когда подпишут договор.'],['He asked whether I supported the reform.','Он спросил, поддерживаю ли я реформу.']]],
  ['Глаголы пересказа','deny / admit + doing; warn that / warn sb not to; promise / refuse to; accuse sb of doing; claim that.',[['The ambassador denied meeting the opposition.','Посол отрицал, что встречался с оппозицией.'],['Experts warned that the crisis could deepen.','Эксперты предупредили, что кризис может усилиться.']]],
  ['Когда сдвиг не нужен','Если глагол в настоящем (says, reports) или факт по-прежнему верен.',[['The report says that inequality is rising.','В докладе говорится, что неравенство растёт.']]]
 ],
 traps:[['He said that he will not run.','He said that he would not run.','said → will превращается в would'],['She asked when will the treaty be signed.','She asked when the treaty would be signed.','косвенный вопрос — прямой порядок слов'],['He asked do I support the reform.','He asked whether I supported the reform.','вопрос «да / нет» → if / whether'],['He told that the crisis was over.','He said that the crisis was over.','told требует, кому: told us / me']],
 ex:[
  ['mc','The minister said the negotiations ___ well.',['are going','were going','go'],1,'said → сдвиг: are going → were going.'],
  ['mc','She asked me ___ the reform.',['do I support','whether I supported','did I support'],1,'Косвенный вопрос «да / нет» → whether + прямой порядок.'],
  ['mc','The journalist asked when the treaty ___ .',['will be signed','would be signed','would sign'],1,'Сдвиг will → would + пассив.'],
  ['mc','The ambassador denied ___ the opposition leader.',['to meet','meeting','that meet'],1,'deny + -ing.'],
  ['mc','Experts warned the government ___ the budget.',['not to cut','to not cutting','don\'t cut'],0,'warn sb (not) to do sth.'],
  ['gap','“We will not raise taxes,” he said. → He said they ___ (not / raise) taxes.',['would not raise','wouldn\'t raise'],'will → would.'],
  ['gap','“Has the meeting been cancelled?” → She asked if the meeting ___ (cancel).',['had been cancelled','had been canceled'],'has been → had been.'],
  ['gap','The opposition accused the government ___ (rig) the election.',['of rigging'],'accuse sb of + -ing.'],
  ['fix','He told that the crisis was over.',['He said that the crisis was over.','He said the crisis was over.','He told us that the crisis was over.','He told us the crisis was over.','He told me that the crisis was over.','He told me the crisis was over.'],'said that... или told + кому.'],
  ['fix','She asked where is the UN headquarters.',['She asked where the UN headquarters was.','She asked where the UN headquarters is.','She asked where the UN headquarters were.'],'В косвенном вопросе подлежащее перед глаголом.'],
  ['tr','Президент пообещал, что не будет повышать налоги.',['The president promised that he would not raise taxes.','The president promised not to raise taxes.','The president promised he wouldn\'t raise taxes.','The president promised that he wouldn\'t raise taxes.'],'promised that ... would / promised not to ...']
 ]},
{id:'rel', title:'Relative clauses', ru:'Придаточные с «который»', color:'red',
 lead:'«Который» — это who (люди), which (вещи), that (и то и другое, без запятых), whose (чей), where / when. Запятые меняют смысл.',
 sec:[
  ['Определяющие — без запятых','Уточняют, о ком или чём речь. Можно that; если слово — дополнение, его можно опустить.',[['The reform (that) the government proposed failed.','Реформа, которую предложило правительство, провалилась.'],['The people I work with are interested in politics.','Люди, с которыми я работаю, интересуются политикой.']]],
  ['Неопределяющие — с запятыми','Дополнительная информация о понятном предмете. Только who / which, не that, и опустить нельзя.',[['Churchill, who was prime minister during the war, lost the 1945 election.','Черчилль, который был премьером во время войны, проиграл выборы 1945 года.']]],
  ['whose, where, when','',[['The politician whose speech we discussed has resigned.','Политик, чью речь мы обсуждали, ушёл в отставку.'],['1989 was the year when the Wall fell.','1989 — год, когда пала Стена.']]],
  ['Предлог в конце','В разговорной речи предлог уходит в конец: the country we talked about. Формально: the country about which we talked.',[]]
 ],
 traps:[['The treaty, that was signed in 1919, ...','The treaty, which was signed in 1919, ...','после запятой that нельзя'],['The man which leads the party ...','The man who leads the party ...','люди → who'],['The reform which it failed ...','The reform which failed ...','не повторяйте подлежащее (it)'],['Everything what he said ...','Everything that he said ...','everything / all + that, не what']],
 ex:[
  ['mc','The politician ___ speech caused the scandal has resigned.',['who','whose','which'],1,'«чья речь» → whose.'],
  ['mc','Churchill, ___ was prime minister during the war, lost the election.',['that','who','which'],1,'Человек + запятые → who.'],
  ['mc','This is the city ___ the summit took place.',['which','where','when'],1,'Место → where.'],
  ['mc','Everything ___ he said turned out to be true.',['what','that','which it'],1,'everything that.'],
  ['mc','The EU, ___ has 27 members, is a unique organisation.',['that','which','who'],1,'После запятой — which, не that.'],
  ['gap','1991 was the year ___ the Soviet Union collapsed.',['when','in which','that'],'Время → when.'],
  ['gap','The sanctions ___ were imposed in 2014 are still in force.',['that','which'],'Вещи без запятых → that / which.'],
  ['gap','The country ___ we were talking about is Finland. (если слово не нужно, поставьте -)',['that','which','-','—'],'Дополнение в определяющем придаточном можно опустить.'],
  ['fix','The man which proposed the reform is now in prison.',['The man who proposed the reform is now in prison.','The man that proposed the reform is now in prison.'],'Для людей — who (или that).'],
  ['fix','Moscow, that is the capital of Russia, is a huge city.',['Moscow, which is the capital of Russia, is a huge city.'],'С запятыми — which.'],
  ['tr','Это статья, на которую ссылаются все исследователи.',['This is the article that all researchers cite.','This is the article which all researchers cite.','This is the article all researchers cite.','This is the article that all researchers refer to.','This is the article all researchers refer to.','This is the article which all researchers refer to.'],'Определяющее придаточное; cite / refer to.']
 ]},
{id:'q', title:'Questions & word order', ru:'Вопросы и порядок слов', color:'blue',
 lead:'Порядок слов в английском вопросе жёсткий: вопросительное слово + вспомогательный глагол + подлежащее + глагол. Исключения — вопросы к подлежащему и косвенные вопросы.',
 sec:[
  ['Общая схема','',[['Why did the Soviet Union collapse?','Почему распался СССР?'],['How long did the war last?','Сколько длилась война?'],['Has parliament approved the budget?','Парламент утвердил бюджет?']]],
  ['Вопрос к подлежащему — без do / did','Если who / what — подлежащее, порядок как в утверждении.',[['Who started the war?','Кто начал войну?'],['What caused the crisis?','Что вызвало кризис?'],['Who did the president meet?','С кем встретился президент? (who здесь — дополнение)']]],
  ['Косвенные вопросы — прямой порядок','Do you know / Could you tell me / I wonder + вопросительное слово + подлежащее + глагол.',[['Do you know when the election will be held?','Вы знаете, когда будут выборы?'],['I wonder why the talks failed.','Интересно, почему провалились переговоры.']]],
  ['Предлог в конце','',[['Who did you discuss it with?','С кем вы это обсуждали?'],['What is this decision based on?','На чём основано это решение?']]]
 ],
 traps:[['Why the Soviet Union collapsed?','Why did the Soviet Union collapse?','нужен did'],['Who did start the war?','Who started the war?','вопрос к подлежащему — без did'],['Do you know when will the election be held?','Do you know when the election will be held?','косвенный вопрос — прямой порядок'],['How many countries there are in the EU?','How many countries are there in the EU?','are there']],
 ex:[
  ['mc','Why ___ the League of Nations fail?',['did','was','has'],0,'Вопрос в прошлом → did + V.'],
  ['mc','Who ___ the First World War?',['did start','started','was started'],1,'Who — подлежащее → без did.'],
  ['mc','Could you tell me where ___ ?',['is the UN headquarters','the UN headquarters is','does the UN headquarters'],1,'Косвенный вопрос → прямой порядок.'],
  ['mc','What ___ the crisis?',['did cause','caused','was caused'],1,'What — подлежащее → caused.'],
  ['mc','Who ___ you discuss the issue with yesterday?',['did','do','were'],0,'Who — дополнение → нужен did.'],
  ['gap','How long ___ the Cold War last?',['did'],'Прошлое → did.'],
  ['gap','I wonder what the voters ___ (think) about this reform.',['think'],'После I wonder — прямой порядок, без do.'],
  ['gap','How many member states ___ the EU have?',['does'],'Present Simple, 3-е лицо → does.'],
  ['fix','Why the reform failed?',['Why did the reform fail?'],'Нужен вспомогательный did + V1.'],
  ['fix','Do you know when will the results be announced?',['Do you know when the results will be announced?'],'В косвенном вопросе — прямой порядок слов.'],
  ['tr','Что, по-вашему, стало главной причиной кризиса?',['What do you think was the main cause of the crisis?','What, in your opinion, was the main cause of the crisis?','In your opinion, what was the main cause of the crisis?'],'What do you think + was ... (без инверсии во второй части).']
 ]},
{id:'prep', title:'Prepositions', ru:'Предлоги и управление', color:'yellow',
 lead:'Предлоги не переводятся дословно. Учите их вместе с глаголом или существительным: depend on, impact on, responsible for, interested in.',
 sec:[
  ['Глагол + предлог','depend on, rely on, focus on, insist on, agree with sb / on sth, result in, lead to, contribute to, participate in, consist of, benefit from.',[['The outcome depends on turnout.','Исход зависит от явки.'],['The crisis led to protests.','Кризис привёл к протестам.']]],
  ['Без предлога, хотя в русском он есть','discuss sth (не about), enter a country (не into), join an organisation, attend a meeting, influence / affect sth.',[['We discussed the problem.','Мы обсудили проблему.'],['Finland joined NATO in 2023.','Финляндия вступила в НАТО в 2023 году.']]],
  ['Существительное / прилагательное + предлог','impact / effect / influence on, reason for, cause of, solution to, demand for, increase / fall in (рост чего), by (на сколько), responsible for, interested in, aware of.',[['Demand for oil fell by 10%.','Спрос на нефть упал на 10%.'],['an increase in inequality','рост неравенства']]],
  ['Время и место','in 1991, in May, in the 20th century; on 9 November, on Monday; at the summit, at the conference, at university; in parliament, in Geneva.',[]]
 ],
 traps:[['We discussed about the problem.','We discussed the problem.','discuss — без about'],['It depends from the results.','It depends on the results.','depend on'],['Russia entered into the WTO.','Russia joined the WTO.','вступить в организацию — join'],['Prices increased on 10%.','Prices increased by 10%.','на сколько — by']],
 ex:[
  ['mc','Everything depends ___ the election results.',['from','on','of'],1,'depend on.'],
  ['mc','We discussed ___ the problem for two hours.',['about','—','on'],1,'discuss + дополнение без предлога.'],
  ['mc','Finland joined ___ NATO in 2023.',['—','to','in'],0,'join + организация без предлога.'],
  ['mc','The sanctions had a serious impact ___ the economy.',['to','on','for'],1,'impact on.'],
  ['mc','Who is responsible ___ foreign policy?',['for','of','about'],0,'responsible for.'],
  ['mc','Unemployment rose ___ 3 per cent last year.',['on','by','for'],1,'изменение на сколько → by.'],
  ['gap','She is interested ___ international law.',['in'],'interested in.'],
  ['gap','The Berlin Wall fell ___ 9 November 1989.',['on'],'Дата → on.'],
  ['gap','The war led ___ the collapse of four empires.',['to'],'lead to.'],
  ['gap','There is a growing demand ___ energy.',['for'],'demand for.'],
  ['fix','The delegation arrived to Geneva in the morning.',['The delegation arrived in Geneva in the morning.'],'arrive in (город, страна), arrive at (здание, аэропорт).'],
  ['fix','Many young people don\'t participate at elections.',['Many young people don\'t participate in elections.','Many young people do not participate in elections.'],'participate in.'],
  ['tr','Я не согласен с вами в этом вопросе.',['I don\'t agree with you on this issue.','I disagree with you on this issue.','I don\'t agree with you on this point.','I disagree with you on this point.','I don\'t agree with you on this.','I disagree with you on this.'],'agree / disagree with sb on sth.']
 ]},
{id:'cnt', title:'Countable & uncountable', ru:'Исчисляемые и неисчисляемые', color:'red',
 lead:'Многие слова в английском неисчисляемые, хотя в русском исчисляемые: information, evidence, research, advice, news, knowledge, progress, equipment, damage. С ними нет a / an и окончания -s.',
 sec:[
  ['Не бывают во множественном числе','',[['This information is useful.','Эта информация полезна.'],['There is not enough evidence.','Недостаточно доказательств.'],['a lot of research','много исследований'],['The news was bad.','Новости были плохими.']]],
  ['Как посчитать','a piece of advice / information / evidence; a study или a research project вместо a research.',[['Two recent studies show that...','Два недавних исследования показывают, что...']]],
  ['much / many, less / fewer','much, little, less — с неисчисляемыми; many, few, fewer — с исчисляемыми; a lot of, some, any — с теми и другими.',[['How much money?','Сколько денег?'],['How many people?','Сколько людей?'],['Fewer people voted.','Проголосовало меньше людей.']]],
  ['data, police','data в академическом стиле часто во мн. ч. (the data show), но the data shows тоже допустимо. police — всегда мн. ч.: The police were...',[]]
 ],
 traps:[['informations','information','нет множественного числа'],['an evidence','evidence / a piece of evidence','без a'],['researches show','studies show / research shows','research неисчисляемое'],['less people','fewer people','people исчисляемое → fewer']],
 ex:[
  ['mc','This information ___ very useful.',['is','are','were'],0,'information — единственное число.'],
  ['mc','There isn\'t enough ___ to prove the claim.',['evidences','evidence','an evidence'],1,'evidence неисчисляемое.'],
  ['mc','He gave me some good ___ .',['advices','advice','an advice'],1,'advice неисчисляемое.'],
  ['mc','___ people voted than in the previous election.',['Less','Fewer','Little'],1,'С исчисляемыми — fewer.'],
  ['mc','The news ___ shocking.',['were','was','are'],1,'news — единственное число.'],
  ['mc','How ___ money did the government spend on defence?',['many','much','few'],1,'money неисчисляемое → much.'],
  ['gap','A lot of ___ (research) has been done on populism.',['research'],'research без -es.'],
  ['gap','The police ___ (be) on the streets all night.',['were'],'police — множественное число.'],
  ['fix','Recent researches show that sanctions rarely work.',['Recent research shows that sanctions rarely work.','Recent studies show that sanctions rarely work.','Recent research suggests that sanctions rarely work.'],'research неисчисляемое → research shows или studies show.'],
  ['fix','We need more informations about the candidates.',['We need more information about the candidates.'],'information без -s.'],
  ['tr','Нам нужно больше доказательств.',['We need more evidence.'],'evidence — без -s.'],
  ['tr','Экономика добилась значительного прогресса.',['The economy has made significant progress.','The economy made significant progress.','The economy has made considerable progress.','The economy made considerable progress.'],'make progress; progress неисчисляемое.']
 ]}
);
