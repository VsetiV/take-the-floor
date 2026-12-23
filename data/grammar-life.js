/* Everyday exercises for the first fourteen grammar topics, so practice mixes political and everyday contexts.
   Same exercise format as grammar1.js. */
(function () {
'use strict';
const G = (window.TTF && TTF.grammar) || [];
const add = (id, list) => { const t = G.find(x => x.id === id); if (t) t.ex = t.ex.concat(list); };

add("art", [
  ["mc","Can you pass me ___ salt, please?",["a","the","—"],1,"Понятно, о какой соли речь (она на столе) — the."],
  ["mc","I usually have ___ breakfast at eight.",["a","the","—"],2,"Приёмы пищи в общем смысле — без артикля."],
  ["mc","My sister is ___ engineer.",["a","an","the"],1,"Профессия — a / an; перед гласным звуком — an."],
  ["gap","I go to ___ gym three times a week.",["the"],"the gym, the cinema, the theatre — обычно с the."],
  ["tr","Я хожу в университет пешком.",["I walk to university.","I go to university on foot.","I walk to the university."],"go to university — часто без артикля (брит.)."]
]);
add("pp", [
  ["mc","I ___ my phone. Have you seen it?",["lost","have lost","had lost"],1,"Результат важен сейчас — Present Perfect."],
  ["mc","We ___ to Spain last summer.",["have been","went","have gone"],1,"Есть время в прошлом (last summer) — Past Simple."],
  ["mc","How long ___ each other?",["do you know","have you known","did you know"],1,"Длится до сих пор — Present Perfect."],
  ["gap","I ___ (not / see) him since Christmas.",["haven't seen","have not seen"],"since + момент — Present Perfect."],
  ["fix","I know her for five years.",["I've known her for five years.","I have known her for five years."],"Состояние длится до сих пор — Present Perfect."]
]);
add("pass", [
  ["mc","This bridge ___ in 1890.",["built","was built","has built"],1,"Пассив в прошлом — was + V3."],
  ["mc","English ___ all over the world.",["speaks","is spoken","is speaking"],1,"Пассив в настоящем — is + V3."],
  ["gap","My car ___ (repair) at the moment, so I'm taking the bus.",["is being repaired"],"Процесс сейчас в пассиве — is being + V3."],
  ["fix","The window was broke by the wind.",["The window was broken by the wind."],"Пассив: was + третья форма (broken)."],
  ["tr","Меня попросили подождать.",["I was asked to wait.","I've been asked to wait."],"Пассив с глаголом ask."]
]);
add("cond", [
  ["mc","If it ___ tomorrow, we'll cancel the picnic.",["rains","will rain","rained"],0,"Реальное условие — Present Simple после if."],
  ["mc","If I ___ you, I'd apologise.",["am","were","would be"],1,"Совет — If I were you."],
  ["mc","If I had known about the party, I ___.",["would come","would have come","will come"],1,"Нереальное прошлое — would have + V3."],
  ["gap","If you heat water to 100 degrees, it ___ (boil).",["boils"],"Общая истина — Present Simple в обеих частях."],
  ["tr","Если бы у меня была машина, я бы ездил на работу сам.",["If I had a car, I would drive to work.","If I had a car, I'd drive to work myself."],"Нереальное настоящее — Past Simple + would."]
]);
add("mod", [
  ["mc","She's not answering. She ___ be asleep.",["must","can't","should"],0,"Уверенный вывод — must be."],
  ["mc","That ___ be Tom at the door — he's in Paris this week.",["must","can't","might"],1,"Невозможно — can't be."],
  ["mc","I can't find my wallet. I ___ have left it at the café.",["must","can't","should"],0,"Почти уверен о прошлом — must have + V3."],
  ["gap","You ___ (should / tell) me you were ill! I would have helped.",["should have told"],"Упрёк о прошлом — should have + V3."],
  ["tr","Он, наверное, опоздал на поезд.",["He must have missed the train.","He might have missed the train.","He probably missed the train."],"Вывод о прошлом — must have или might have + V3."]
]);
add("rep", [
  ["mc","She said she ___ tired.",["is","was","has been"],1,"Согласование времён: is → was."],
  ["mc","He asked me where ___ the year before.",["did I live","I had lived","had I lived"],1,"Косвенный вопрос — прямой порядок слов и сдвиг времени."],
  ["gap","My friend told me she ___ (call) me later.",["would call"],"will → would."],
  ["fix","She asked me where do I work.",["She asked me where I worked.","She asked me where I work."],"Косвенный вопрос — без do, прямой порядок."],
  ["tr","Мама попросила меня не опаздывать.",["My mum asked me not to be late.","My mother asked me not to be late."],"Просьба — ask someone (not) to do."]
]);
add("rel", [
  ["mc","This is the café ___ we first met.",["which","where","who"],1,"Место — where."],
  ["mc","I have a friend ___ brother is a pilot.",["who","whose","which"],1,"«Чей» — whose."],
  ["mc","The film ___ we watched last night was boring.",["who","what","that"],2,"Для предметов — that или which (или без слова)."],
  ["gap","The woman ___ lives next door is a doctor.",["who","that"],"Для людей — who или that."],
  ["tr","Это книга, которую мне подарил брат.",["This is the book my brother gave me.","This is the book that my brother gave me.","This is the book which my brother gave me."],"that, which или без слова."]
]);
add("q", [
  ["mc","Where ___ you go on holiday last year?",["did","were","have"],0,"Past Simple — did в вопросе."],
  ["mc","Do you know what time ___?",["does the shop close","the shop closes","closes the shop"],1,"Косвенный вопрос — прямой порядок."],
  ["mc","Who ___ you about the party?",["did tell","told","did told"],1,"Вопрос к подлежащему — без did."],
  ["gap","How long ___ it take to get to the station?",["does"],"Present Simple — does."],
  ["tr","Как давно ты учишь английский?",["How long have you been learning English?","How long have you studied English?"],"How long + Present Perfect (Continuous)."]
]);
add("prep", [
  ["mc","I'll see you ___ Monday.",["in","on","at"],1,"Дни недели — on."],
  ["mc","The film starts ___ 8 o'clock.",["in","on","at"],2,"Время по часам — at."],
  ["mc","I'm interested ___ photography.",["in","on","about"],0,"interested in."],
  ["gap","It depends ___ the weather.",["on"],"depend on."],
  ["fix","I'm waiting you for twenty minutes!",["I've been waiting for you for twenty minutes!","I have been waiting for you for twenty minutes!"],"wait for someone; длится до сих пор — Present Perfect Continuous."]
]);
add("cnt", [
  ["mc","Can you give me some ___?",["advices","advice","an advice"],1,"advice — неисчисляемое."],
  ["mc","How ___ money do you need?",["many","much","few"],1,"money — неисчисляемое: much."],
  ["mc","I only have ___ friends in this city.",["a few","a little","much"],0,"friends — исчисляемое: a few."],
  ["gap","There isn't ___ (much / many) traffic today.",["much"],"traffic — неисчисляемое."],
  ["fix","I need to buy some furnitures for my flat.",["I need to buy some furniture for my flat."],"furniture — неисчисляемое, без -s."]
]);
add("ger", [
  ["mc","I enjoy ___ in the park on Sundays.",["to walk","walking","walk"],1,"enjoy + -ing."],
  ["mc","I've decided ___ a new job.",["looking for","to look for","look for"],1,"decide + to."],
  ["mc","Don't forget ___ the lights when you leave.",["turning off","to turn off","turn off"],1,"forget to do — не забыть сделать."],
  ["gap","I'm looking forward to ___ (see) you.",["seeing"],"look forward to + -ing."],
  ["tr","Я перестал есть сладкое.",["I've stopped eating sweets.","I stopped eating sweets.","I've given up sweets."],"stop + -ing — перестать."]
]);
add("link", [
  ["mc","___ it was raining, we went for a walk.",["Despite","Although","However"],1,"Although + предложение."],
  ["mc","I was tired, ___ I went to bed early.",["so","because","although"],0,"Следствие — so."],
  ["mc","Take a jacket ___ it gets cold.",["in case","because of","despite"],0,"На случай, если — in case."],
  ["gap","___ the traffic, we arrived on time.",["Despite","In spite of"],"Despite или In spite of + существительное."],
  ["tr","Хотя он устал, он закончил работу.",["Although he was tired, he finished the work.","Even though he was tired, he finished his work.","Although he was tired, he finished the job."],"Although + предложение."]
]);
add("cmp", [
  ["mc","My new flat is ___ than the old one.",["more big","bigger","biggest"],1,"Короткое прилагательное — -er."],
  ["mc","This is ___ restaurant in town.",["the best","the better","best"],0,"Превосходная степень — the best."],
  ["mc","It's not ___ cold today as yesterday.",["so much","as","more"],1,"not as ... as."],
  ["gap","Trains are much ___ (comfortable) than buses.",["more comfortable"],"Длинное прилагательное — more."],
  ["tr","Сегодня гораздо теплее, чем вчера.",["It's much warmer today than yesterday.","Today it's much warmer than yesterday.","It is much warmer today than it was yesterday."],"much + сравнительная степень."]
]);
add("it", [
  ["mc","___ is a nice café near the station.",["It","There","This"],1,"Что-то где-то есть — there is."],
  ["mc","___ takes twenty minutes to get to the university.",["It","There","That"],0,"Сколько времени занимает — it takes."],
  ["mc","___ was nice to meet you.",["There","It","This"],1,"It was nice to ..."],
  ["gap","___ is no point in waiting — the bus has gone.",["There"],"There is no point in + -ing."],
  ["tr","Сегодня очень ветрено.",["It's very windy today.","It is very windy today."],"Погода — it."]
]);
})();
