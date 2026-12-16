/* References: the textbooks the course follows, the research behind its method, and the dictionaries
   used to check the material. [group, title, authors and publisher, url, what it gives the app]
   Checked by linguist-professor (notes/reviews/2026-12-16-methods-v41.md). */
window.TTF = window.TTF || {};
TTF.references = [
  /* textbooks */
  ['textbooks', 'Английский язык для международников и регионоведов. Часть I', 'Ястребова Е. Б. и др. — МГИМО, 2009', '', 'Программа первого курса МГИМО (B1): темы, грамматика, типы упражнений'],
  ['textbooks', 'Английский язык для международников. Учебник для вузов в 2 ч.', 'Ястребова Е. Б., Кравцова О. А., Крячков Д. А. — Аспект Пресс, 2018/2020', 'https://shop.aspectpress.ru/product/yastrebova-e-b-kravtsova-o-a-kryachkov-d-a-angliyskiy-yazyk-dlya-mezhdunarodnikov-uchebnik-dlya-vuzov-v-dvuh-chastyah', '12 тем курса A2→B1: история, общество, право, спорт, искусство'],
  ['textbooks', 'Английский язык для международников 2. Часть 2', 'Ястребова Е. Б., Кравцова О. А., Палагина О. И., Галигузова А. В. — Аспект Пресс, 2022', 'https://znanium.ru/catalog/document?id=389841', 'Следующая ступень B1→B2: устойчивое развитие, города, наука'],
  ['textbooks', 'Английский для специалистов-международников', 'Кубъяс Л. Н. — АСТ, 2008', 'https://ast.ru/book/angliyskiy-dlya-spetsialistov-mezhdunarodnikov-english-for-experts-in-internation-004068/', 'Продвинутые тексты и лексика по МО и политологии'],
  ['textbooks', 'Advanced English for International Relations and European Studies', 'UNWE Publishing, Sofia', 'https://books.unwe.bg/wp-content/uploads/2021/02/Pages-2.pdf', 'Темы и упражнения для международников'],
  ['textbooks', 'English for Political Science 2, Professional English for International Relations, and Recent History', 'Cluj University Press', 'https://editura.ubbcluj.ro/index.php/puc/catalog/book/3266', 'Лексика политологии и новейшей истории'],
  ['textbooks', 'English for International Politics, Law and Finance', 'Diamantis G. V. — Interbooks, 2006', 'https://bookpoint.gr/book/1127367?print=1', 'Чтение, письмо и речь для студентов-международников'],
  ['textbooks', 'Oxford EAP: Upper-Intermediate/B2', 'de Chazal E., McCarter S. — Oxford University Press, 2012', 'https://india.oup.com/product/oxford-eap-upper-intermediate-b2-students-book-and-dvd-rom-pack-9780194001786/', 'Доклад, семинар и академическая речь на B2'],
  ['textbooks', 'English Collocations in Use: Intermediate (2nd ed.)', 'McCarthy M., O\'Dell F. — Cambridge University Press, 2017', 'https://blackwells.co.uk/bookshop/product/English-Collocations-in-Use-Intermediate-by-Michael-McCarthy-Felicity-ODell/9781316629758', 'Сочетаемость слов: основа беглой речи'],
  ['textbooks', 'Professional English in Use: Law', 'Brown G. D., Rice S. — Cambridge University Press, 2007', 'https://www.cambridge.es/en/catalogue/business-english/other-titles/professional-english-in-use/law', 'Юридическая лексика для тем «право и суд»'],

  /* method */
  ['method', 'The four strands', 'Nation I. S. P., 2007 — Innovation in Language Learning and Teaching 1(1), 2–13', 'https://openaccess.wgtn.ac.nz/articles/journal_contribution/The_four_strands/12552167', 'Баланс плана дня: вход, речь, язык, беглость'],
  ['method', 'Improving speaking fluency', 'Nation I. S. P., 1989 — System 17(3), 377–384', '', 'Откуда упражнение 4/3/2'],
  ['method', 'Fluency training in the ESL classroom: An experimental study of fluency development and proceduralization', 'de Jong N., Perfetti C. A., 2011 — Language Learning 61(2)', 'https://www.lrdc.pitt.edu/perfettilab/pubpdfs/de%20Jong%20Language%20Learning.pdf', '4/3/2 работает при повторе той же темы'],
  ['method', 'Test-enhanced learning: Taking memory tests improves long-term retention', 'Roediger H. L., Karpicke J. D., 2006 — Psychological Science 17(3)', 'https://pubmed.ncbi.nlm.nih.gov/16507066/', 'Почему карточки спрашивают, а не показывают'],
  ['method', 'Distributed practice in verbal recall tasks: A review and quantitative synthesis', 'Cepeda N. J., Pashler H., Vul E., Wixted J. T., Rohrer D., 2006 — Psychological Bulletin 132(3)', 'https://pubmed.ncbi.nlm.nih.gov/16719566/', 'Интервальное повторение'],
  ['method', 'The effects of spaced practice on second language learning: A meta-analysis', 'Kim S. K., Webb S., 2022 — Language Learning 72', 'https://doi.org/10.1111/lang.12479', 'Интервалы для слов: важно разнесение, а не точная формула'],
  ['method', 'The shuffling of mathematics problems improves learning', 'Rohrer D., Taylor K., 2007 — Instructional Science 35', 'https://doi.org/10.1007/S11251-007-9015-8', 'Чередование заданий в тренажёрах'],
  ['method', 'Similarity matters: A meta-analysis of interleaved learning and its moderators', 'Brunmair M., Richter T., 2019 — Psychological Bulletin 145(11)', 'https://pubmed.ncbi.nlm.nih.gov/31556629/', 'Когда чередование помогает, а когда нет'],
  ['method', 'Communicative competence: Some roles of comprehensible input and comprehensible output in its development', 'Swain M., 1985 — in Gass & Madden (eds.), Input in Second Language Acquisition', '', 'Зачем говорить и переводить вслух: pushed output'],
  ['method', 'Corrective feedback and learner uptake', 'Lyster R., Ranta L., 1997 — Studies in Second Language Acquisition 19(1)', 'https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/abs/corrective-feedback-and-learner-uptake/59229F0CA2F085F5F5016FB4674877BF', 'Сначала подсказка и вторая попытка, потом ответ'],
  ['method', 'Oral feedback in classroom SLA: A meta-analysis', 'Lyster R., Saito K., 2010 — Studies in Second Language Acquisition 32(2)', 'https://doi.org/10.1017/S0272263109990520', 'Какие исправления работают'],
  ['method', 'The effectiveness of corrective feedback in SLA: A meta-analysis', 'Li S., 2010 — Language Learning 60(2)', 'https://doi.org/10.1111/j.1467-9922.2010.00561.x', 'Эффект исправлений сохраняется со временем'],
  ['method', 'Formulaic sequences and perceived oral proficiency: Putting a Lexical Approach to the test', 'Boers F., Eyckmans J., Kappel J., Stengers H., Demecheleer M., 2006 — Language Teaching Research 10(3)', 'https://doi.org/10.1191/1362168806lr195oa', 'Готовые блоки делают речь беглее'],
  ['method', 'The effects of different lengths of time for planning on second language performance', 'Mehnert U., 1998 — Studies in Second Language Acquisition 20(1)', 'https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/abs/effects-of-different-lengths-of-time-for-planning-on-second-language-performance/B828DF63B5C5ADAA2E8CCD1A03870575', 'Минута подготовки перед речью'],
  ['method', 'Shadowing as a Practice in Second Language Acquisition: Connecting Inputs and Outputs', 'Kadota S., 2019 — Routledge', 'https://www.routledge.com/products/9781138485501', 'Как устроено shadowing'],
  ['method', 'Principles and Practice in Second Language Acquisition', 'Krashen S. D., 1982 — Pergamon', '', 'Понятный вход: тексты чуть выше своего уровня'],
  ['method', 'Unknown vocabulary density and reading comprehension', 'Hu M., Nation I. S. P., 2000 — Reading in a Foreign Language 13(1)', 'https://nflrc.hawaii.edu/rfl/item/43', 'Текст понятен, если знакомы 95–98 % слов'],

  /* dictionaries */
  ['dictionaries', 'Oxford Learner\'s Dictionaries, Oxford 3000 и 5000', 'Oxford University Press', 'https://www.oxfordlearnersdictionaries.com/about/wordlists/oxford3000-5000', 'Значения, примеры и уровни CEFR слов'],
  ['dictionaries', 'Practical English Usage', 'Swan M. — Oxford University Press', 'https://www.oxfordlearnersdictionaries.com/about/practical-english-usage/introduction.html', 'Справочник для спорных случаев грамматики'],
  ['dictionaries', 'Cambridge Dictionary', 'Cambridge University Press', '', 'Второй словарь для сверки значений'],
  ['dictionaries', 'Longman Dictionary of Contemporary English', 'Pearson', '', 'Сочетаемость и разговорные значения'],
  ['dictionaries', 'English Vocabulary Profile', 'Cambridge University Press', '', 'Уровни CEFR для слов и значений'],
  ['dictionaries', 'Corpus of Contemporary American English (COCA)', 'Davies M.', 'https://www.english-corpora.org/coca/help/tour.asp', 'Как слово употребляется на самом деле'],
  ['dictionaries', 'SkELL: Sketch Engine for Language Learning', 'Lexical Computing', '', 'Простые примеры из корпуса'],
  ['dictionaries', 'UNTERM: United Nations Terminology Database', 'United Nations', 'https://unterm.un.org/unterm2/en', 'Официальные термины ООН на английском и русском'],
  ['dictionaries', 'IATE: терминологическая база ЕС', 'European Union', '', 'Термины ЕС'],
  ['dictionaries', 'Большой англо-русский словарь', 'под ред. Ю. Д. Апресяна', '', 'Русские соответствия; Мультитран — только для перекрёстной проверки']
];
