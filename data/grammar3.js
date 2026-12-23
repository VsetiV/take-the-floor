/* Grammar topics, part 3: gerund/infinitive, linking, comparison, it/there. */
window.TTF = window.TTF || {};
TTF.grammar = TTF.grammar || [];
TTF.grammar.push(
{id:'ger', title:'Gerund or infinitive', ru:'-ing или to + глагол', color:'blue',
 lead:'После одних глаголов нужен -ing, после других — to + глагол. Здесь нет логики, которую можно вывести, — учите короткими списками и сразу в предложениях.',
 sec:[
  ['+ -ing','avoid, consider, deny, admit, suggest, risk, keep, finish, involve; после предлогов (by doing, before signing); look forward to, be used to, object to.',[['They avoided discussing the issue.','Они избегали обсуждения этого вопроса.'],['We look forward to working with you.','Мы с нетерпением ждём сотрудничества с вами.']]],
  ['+ to + глагол','decide, refuse, agree, promise, threaten, plan, hope, manage, fail, seem, tend, aim, afford, offer.',[['The government refused to negotiate.','Правительство отказалось вести переговоры.'],['He decided to run for parliament.','Он решил баллотироваться в парламент.']]],
  ['Меняется смысл','remember doing (помню, как делал) / remember to do (не забыть сделать); stop doing (прекратить) / stop to do (остановиться, чтобы); try doing (попробовать) / try to do (стараться).',[['I remember reading about the crisis.','Я помню, как читал о кризисе.'],['The country stopped importing gas.','Страна прекратила импорт газа.']]],
  ['used to / be used to','used to do — раньше (в прошлом, теперь нет); be used to doing — привык.',[['The party used to be popular.','Раньше партия была популярной.'],['I\'m used to reading in English.','Я привык читать по-английски.']]]
 ],
 traps:[['They avoided to discuss it.','They avoided discussing it.','avoid + -ing'],['We look forward to work with you.','We look forward to working with you.','здесь to — предлог → -ing'],['The president suggested to hold a referendum.','The president suggested holding a referendum.','suggest + -ing (или suggest that...)'],['He refused negotiating.','He refused to negotiate.','refuse + to']],
 ex:[
  ['mc','The government refused ___ with the protesters.',['negotiating','to negotiate','negotiate'],1,'refuse + to.'],
  ['mc','They avoided ___ the issue in public.',['to discuss','discussing','discuss'],1,'avoid + -ing.'],
  ['mc','We look forward to ___ with your delegation.',['work','working','be working'],1,'look forward to + -ing.'],
  ['mc','The president suggested ___ a referendum.',['to hold','holding','hold'],1,'suggest + -ing.'],
  ['mc','The party ___ be much more popular in the 1990s.',['used to','was used to','is used to'],0,'used to + V — привычное состояние в прошлом.'],
  ['gap','The country stopped ___ (import) Russian gas.',['importing'],'stop doing — прекратить.'],
  ['gap','He decided ___ (run) for parliament.',['to run'],'decide + to.'],
  ['gap','It\'s worth ___ (consider) other explanations.',['considering'],'It\'s worth + -ing.'],
  ['gap','The minister denied ___ (receive) the money.',['receiving','having received'],'deny + -ing.'],
  ['fix','I\'m used to read the news in English.',['I\'m used to reading the news in English.','I am used to reading the news in English.'],'be used to + -ing.'],
  ['fix','They managed signing the agreement.',['They managed to sign the agreement.'],'manage + to.'],
  ['tr','Мы планируем провести исследование в следующем году.',['We plan to conduct research next year.','We are planning to conduct a study next year.','We plan to do research next year.','We are planning to carry out research next year.','We plan to carry out a study next year.','We are planning to conduct research next year.'],'plan + to.']
 ]},
{id:'link', title:'Linking & concession', ru:'Связки: уступка, контраст, причина', color:'yellow',
 lead:'Связки делают речь связной и академичной. Главные ошибки: despite + предложение, although + существительное, however без запятой.',
 sec:[
  ['Уступка','although / even though + предложение; despite / in spite of + существительное или -ing; despite the fact that + предложение.',[['Although elections were held, they were not free.','Хотя выборы прошли, они не были свободными.'],['Despite the sanctions, the economy grew.','Несмотря на санкции, экономика росла.']]],
  ['Контраст','however — в начале нового предложения, с запятой; whereas / while — внутри предложения.',[['The reform was popular; however, it failed.','Реформа была популярной, однако провалилась.'],['Realists focus on power, whereas liberals focus on institutions.','Реалисты делают акцент на силе, тогда как либералы — на институтах.']]],
  ['Причина и следствие','because + предложение; because of / due to + существительное; therefore, as a result, that is why.',[['Because of the crisis, the government resigned.','Из-за кризиса правительство ушло в отставку.'],['As a result, turnout fell.','В результате явка упала.']]],
  ['Добавление и цель','moreover, furthermore, in addition; in order to + V, so that + предложение.',[['Moreover, the reform increased inequality.','Кроме того, реформа увеличила неравенство.'],['They raised taxes in order to reduce the deficit.','Они повысили налоги, чтобы сократить дефицит.']]]
 ],
 traps:[['Despite the sanctions were imposed, ...','Although the sanctions were imposed, ...','despite + существительное, although + предложение'],['Although the crisis, ...','Despite the crisis, ...','although требует предложения'],['Because of the economy was weak, ...','Because the economy was weak, ...','because of + существительное'],['However the reform failed.','However, the reform failed.','после however — запятая']],
 ex:[
  ['mc','___ the sanctions, the economy continued to grow.',['Although','Despite','However'],1,'Существительное → despite.'],
  ['mc','___ elections were held, they were not competitive.',['Despite','Although','In spite of'],1,'Предложение → although.'],
  ['mc','The reform was popular. ___, it failed.',['Although','However','Despite'],1,'Новое предложение с контрастом → However,'],
  ['mc','Realists emphasise power, ___ liberals emphasise institutions.',['whereas','however','despite'],0,'Контраст внутри предложения → whereas.'],
  ['mc','The government resigned ___ the scandal.',['because','because of','although'],1,'Существительное → because of.'],
  ['mc','They raised taxes ___ reduce the deficit.',['so that','in order to','because'],1,'Цель + глагол → in order to.'],
  ['gap','In spite ___ the protests, the law was passed.',['of'],'in spite of.'],
  ['gap','Despite ___ (lose) the election, the party remained influential.',['losing','having lost'],'despite + -ing.'],
  ['fix','Despite the economy was weak, the president was popular.',['Although the economy was weak, the president was popular.','Despite the weak economy, the president was popular.','Despite the fact that the economy was weak, the president was popular.','Even though the economy was weak, the president was popular.'],'despite + существительное; с предложением — although.'],
  ['fix','Because of the turnout was low, the result was surprising.',['Because the turnout was low, the result was surprising.','Because turnout was low, the result was surprising.','Because of the low turnout, the result was surprising.'],'because + предложение или because of + существительное.'],
  ['tr','Кроме того, реформа не решила проблему коррупции.',['Moreover, the reform did not solve the problem of corruption.','In addition, the reform didn\'t solve the problem of corruption.','Furthermore, the reform did not solve the problem of corruption.','Moreover, the reform failed to solve the problem of corruption.','Moreover, the reform didn\'t solve the corruption problem.'],'Moreover / In addition / Furthermore + запятая.']
 ]},
{id:'cmp', title:'Comparison', ru:'Сравнение', color:'red',
 lead:'Сравнение — основа анализа. Запомните усилители (much, far, even + -er), конструкцию the more..., the more... и as ... as.',
 sec:[
  ['Формы','Короткие: -er / -est (larger, the largest); длинные: more / most (more complex, the most important); неправильные: good — better — best, bad — worse — worst.',[['China is growing faster than Europe.','Китай растёт быстрее Европы.'],['the most important treaty of the century','самый важный договор века']]],
  ['Усилители','much / far / a lot / even + сравнительная степень; slightly / a bit — немного. very со сравнительной степенью не используется.',[['Today\'s world is far more complex.','Сегодняшний мир гораздо сложнее.']]],
  ['Чем ..., тем ...','The + сравнительная степень ..., the + сравнительная степень ...',[['The higher the inequality, the stronger the populism.','Чем выше неравенство, тем сильнее популизм.']]],
  ['as ... as','as ... as — такой же, как; not as ... as — не такой, как.',[['The war was not as long as expected.','Война была не такой долгой, как ожидалось.']]]
 ],
 traps:[['more stronger','stronger / much stronger','не соединяйте more и -er'],['the most biggest','the biggest','одна форма превосходной степени'],['very more important','much more important','very не усиливает сравнительную степень'],['Than more people vote, than ...','The more people vote, the more ...','the ..., the ...']],
 ex:[
  ['mc','Today\'s conflicts are ___ more complex than those of the past.',['very','much','more'],1,'Усилитель сравнительной степени — much / far.'],
  ['mc','___ the inequality, the stronger the populism.',['More high','The higher','Higher'],1,'The + -er ..., the + -er ...'],
  ['mc','This was ___ treaty of the century.',['the most important','the more important','most important'],0,'Превосходная степень: the most + прилагательное.'],
  ["mc","The war was not ___ long as expected.",["more","as","than"],1,"not as ... as."],
  ['gap','Germany is ___ (large) economy in Europe.',['the largest'],'Превосходная степень: the largest.'],
  ['gap','The situation is getting ___ (bad) and worse.',['worse'],'bad — worse.'],
  ['fix','This party is more stronger than before.',['This party is stronger than before.','This party is much stronger than before.'],'stronger или much stronger, без more.'],
  ['tr','Чем больше людей голосует, тем легитимнее результат.',['The more people vote, the more legitimate the result.','The more people vote, the more legitimate the result is.','The more people that vote, the more legitimate the result.'],'The more ..., the more ...']
 ]},
{id:'it', title:'It / There & emphasis', ru:'It, there и выделение «именно»', color:'blue',
 lead:'В английском предложении обязательно есть подлежащее. Русские «Важно...», «Трудно сказать...», «В парламенте 450 депутатов» требуют it или there.',
 sec:[
  ['It + прилагательное + to / that','',[['It is important to understand the context.','Важно понимать контекст.'],['It is unclear whether the truce will hold.','Неясно, сохранится ли перемирие.'],['It took ten years to rebuild the economy.','На восстановление экономики ушло десять лет.']]],
  ['There is / are — что-то есть','',[['There are 450 deputies in the Duma.','В Думе 450 депутатов.'],['There was a lot of debate.','Было много споров.'],['There is no doubt that...','Нет сомнений, что...']]],
  ['Выделение: It is / was ... that / who','Так передаётся русское «именно».',[['It was the economy that decided the election.','Именно экономика решила исход выборов.'],['It is the voters who decide.','Решают именно избиратели.']]],
  ['What-конструкция','',[['What matters is the result.','Важен (именно) результат.'],['What surprised me was the low turnout.','Меня удивила низкая явка.']]]
 ],
 traps:[['Is important to understand.','It is important to understand.','нужно подлежащее it'],['In parliament are 450 deputies.','There are 450 deputies in parliament.','наличие → there are'],['Exactly the economy decided the election.','It was the economy that decided the election.','«именно» → It was ... that'],['It is many problems.','There are many problems.','наличие → there']],
 ex:[
  ['mc','___ is important to understand the historical context.',['There','It','This'],1,'Формальное подлежащее → it.'],
  ['mc','___ are 27 member states in the EU.',['It','There','They'],1,'Наличие → there are.'],
  ['mc','It was the economy ___ decided the outcome.',['what','that','which it'],1,'It was ... that.'],
  ['mc','___ took ten years to rebuild the economy.',['It','There','That'],0,'It took + время + to.'],
  ['gap','___ is no doubt that the crisis will affect the election.',['There'],'There is no doubt.'],
  ['gap','___ is unclear whether the ceasefire will hold.',['It'],'It is unclear whether...'],
  ['fix','Is difficult to say who will win.',['It is difficult to say who will win.','It\'s difficult to say who will win.'],'Нужно подлежащее it.'],
  ['tr','Именно избиратели решают, кто будет править.',['It is the voters who decide who will govern.','It\'s the voters who decide who will rule.','It is the voters who decide who governs.','It is the voters who decide who will rule.'],'It is ... who ...']
 ]}
);
