/* Speaking and writing tasks, conversation scenarios. */
window.TTF = window.TTF || {};

/* Short answers, 30-60 seconds. [id, question] */
TTF.questions = [
['q1','Why did you choose to study political science?'],
['q2','Which country would you like to live in for a year, and why?'],
['q3','Do you think democracy is the best form of government? Why or why not?'],
['q4','What is the most important international organisation today?'],
['q5','Should voting be compulsory?'],
['q6','How do you usually follow international news?'],
['q7','Can economic sanctions change a country\'s policy?'],
['q8','Which politician of today do you find the most interesting to listen to? Why?'],
['q9','Is the world today more dangerous than during the Cold War?'],
['q10','Should young people be more involved in politics?'],
['q11','What makes a political leader successful?'],
['q12','Is it possible to be completely objective when reporting the news?'],
['q13','Do social media make democracy stronger or weaker?'],
['q14','Should the UN Security Council be reformed?'],
['q15','What is the main cause of political polarisation?'],
['q16','Is globalisation coming to an end?'],
['q17','Why do some revolutions succeed while others fail?'],
['q18','What role should religion play in politics?'],
['q19','Is nationalism always dangerous?'],
['q20','Which country do you think will be the most powerful in 2050?'],
['q21','Should historical monuments to controversial figures be removed?'],
['q22','Can international law really constrain great powers?'],
['q23','Why do people vote for populist parties?'],
['q24','Is a multipolar world more stable than a unipolar one?'],
['q25','What is the biggest challenge facing your country?'],
['q26','Would you like to work in diplomacy? Why or why not?'],
['q27','Is censorship ever justified?'],
['q28','Why do some countries become rich quickly while others stay poor?'],
['q29','Should rich countries accept more refugees?'],
['q30','Does economic growth always lead to democracy?'],
['q31','Which political book or article has influenced you the most?'],
['q32','Is it better to have a strong president or a strong parliament?'],
['q33','Why is corruption so hard to fight?'],
['q34','How will artificial intelligence change politics?'],
['q35','Should former leaders be prosecuted for their decisions in office?'],
['q36','What makes a peace agreement last?']
];

/* Long turn, 1-2 minutes. */
TTF.longTurns = [
{id:'l1', title:'A historical turning point', prompt:'Talk about an event of the last ten years that changed the world.', points:['what happened and when','why it happened','what its consequences were','why you think it was a turning point'], ph:['st1','ce1','ce5','cn1']},
{id:'l2', title:'An international organisation', prompt:'Describe an international organisation and evaluate how effective it is.', points:['what it is and when it was created','what it does','one success and one failure','whether it should be reformed'], ph:['ev1','cc1','hd1','cn3']},
{id:'l3', title:'A political leader', prompt:'Talk about a political leader you find interesting (positively or negatively).', points:['who they are and when they were in power','what they did','how people see them today','what you think of them'], ph:['st2','ev3','op2','cn2']},
{id:'l4', title:'Your research interest', prompt:'Describe a topic you would like to research in political science.', points:['what the topic is','why it matters','what question you would ask','what sources or data you would use'], ph:['st1','op6','st4','cn7']},
{id:'l5', title:'A political system', prompt:'Describe the political system of a country you know well.', points:['the form of government','how leaders are chosen','the balance between the branches of power','its main strengths and weaknesses'], ph:['st2','cc5','cm3','cn3']},
{id:'l6', title:'An international crisis', prompt:'Talk about an international crisis and how it was (or was not) resolved.', points:['the background','the key actors','how the crisis developed','what lessons can be learned'], ph:['ev3','ce3','sp1','cn1']},
{id:'l7', title:'A book or film about politics', prompt:'Describe a book, documentary or film about politics or history.', points:['what it is about','why you chose it','what you learned from it','whether you would recommend it'], ph:['st1','ev1','op4','cn5']},
{id:'l8', title:'A reform', prompt:'Talk about a political or economic reform in any country.', points:['why it was introduced','what it changed','who supported and opposed it','whether it succeeded'], ph:['ce4','cc2','hd6','cn2']},
{id:'l9', title:'An election', prompt:'Describe an election that you followed closely.', points:['when and where it took place','the main candidates or parties','the key issues','the result and what it meant'], ph:['st2','ev4','ce2','cn4']},
{id:'l10', title:'A city with history', prompt:'Describe a city where important political events took place.', points:['where it is','what happened there','how the city remembers these events','why it matters to you'], ph:['ev6','ev8','op8','cn7']},
{id:'l11', title:'A theory that explains the world', prompt:'Explain one theory of international relations and give an example.', points:['the main idea','its key thinkers','a historical example','its main weakness'], ph:['op7','ev3','cc7','cn3']},
{id:'l12', title:'A protest movement', prompt:'Talk about a protest movement in history or today.', points:['what people wanted','how they protested','how the authorities responded','what the movement achieved'], ph:['ce4','cc3','ce5','cn2']},
{id:'l13', title:'The future of Europe', prompt:'Talk about the main challenges Europe will face in the next twenty years.', points:['security','economy','demography and migration','your forecast'], ph:['st8','sp3','sp6','sp7']},
{id:'l14', title:'A personal experience of politics', prompt:'Describe a moment when politics directly affected your life.', points:['what happened','how you felt','what you did','what you think about it now'], ph:['bt7','ce2','cl2','cn7']}
];

/* Debate motions. */
TTF.debates = [
{id:'d1', motion:'This house believes that economic sanctions do more harm than good.', pro:['they hurt ordinary people','regimes blame foreign enemies','rally-round-the-flag effect'], con:['cheaper than war','send a moral signal','targeted sanctions limit elites']},
{id:'d2', motion:'This house would abolish the veto in the UN Security Council.', pro:['the veto blocks action on atrocities','it reflects 1945, not today','unequal and undemocratic'], con:['great powers would leave the UN','the veto prevents war between great powers','reform is unrealistic']},
{id:'d3', motion:'This house believes that democracy is the best guarantee of peace.', pro:['democracies rarely fight each other','transparency and accountability','public opinion limits war'], con:['democracies started many wars','correlation is not causation','young democracies can be aggressive']},
{id:'d4', motion:'This house would make voting compulsory.', pro:['higher turnout and legitimacy','representation of the poor','civic duty'], con:['freedom not to vote','uninformed votes','hard to enforce']},
{id:'d5', motion:'This house believes that history is written by the victors.', pro:['winners control archives and education','official narratives','losers silenced'], con:['historians revise narratives','losers also write memoirs','modern access to sources']},
{id:'d6', motion:'This house believes that social media are a threat to democracy.', pro:['disinformation','polarisation and echo chambers','foreign interference'], con:['give voice to citizens','help organise protests','democratise information']},
{id:'d7', motion:'This house believes that globalisation has failed.', pro:['inequality inside countries','loss of industrial jobs','fragile supply chains'], con:['millions lifted out of poverty','cheaper goods','cooperation and exchange']},
{id:'d8', motion:'This house would remove monuments to controversial historical figures.', pro:['public space honours values','hurts victims\' descendants','history belongs in museums'], con:['erasing history','monuments can be explained, not destroyed','who decides what is controversial?']},
{id:'d9', motion:'This house believes that a multipolar world is safer than a unipolar one.', pro:['no single power can impose its will','balance of power','more voices'], con:['more rivals means more risk','unipolar 1990s were relatively stable','miscalculation is more likely']},
{id:'d10', motion:'This house believes that national interest should always come before human rights in foreign policy.', pro:['governments serve their citizens','realism','moral crusades backfire'], con:['universal values','long-term interest includes stability','credibility and soft power']},
{id:'d11', motion:'This house would ban political advertising on social media.', pro:['micro-targeting manipulates voters','money distorts elections','disinformation'], con:['freedom of speech','helps small parties','hard to define "political"']},
{id:'d12', motion:'This house believes that revolutions do more harm than good.', pro:['violence and chaos','often lead to new dictatorships','economic collapse'], con:['some regimes cannot be reformed','revolutions brought rights and freedoms','change is sometimes necessary']},
{id:'d13', motion:'This house believes that the European Union should become a federal state.', pro:['strength in a world of giants','common foreign policy','efficiency'], con:['loss of national sovereignty','democratic deficit','too much diversity']},
{id:'d14', motion:'This house believes that international law is only for the weak.', pro:['great powers ignore rulings','no world police','the veto protects the powerful'], con:['most states comply most of the time','reputational costs','law shapes expectations']},
{id:'d15', motion:'This house believes that the state should own strategic industries.', pro:['national security','profits stay in the country','long-term planning'], con:['inefficiency and corruption','less innovation','political interference']},
{id:'d16', motion:'This house believes that term limits for leaders are essential for democracy.', pro:['prevent the concentration of power','renewal of elites','reduce corruption'], con:['voters should decide','lose experienced leaders','lame-duck problem']}
];

/* Writing tasks. kind: para (80-130 words) | essay (200-300 words) */
TTF.writing = [
{id:'w1', kind:'para', prompt:'Explain in one paragraph why it is hard to reform the United Nations.', words:[80,130]},
{id:'w2', kind:'para', prompt:'Define "soft power" and give one example from any country.', words:[80,130]},
{id:'w3', kind:'para', prompt:'Describe the main reasons why young people move to big cities.', words:[80,130]},
{id:'w4', kind:'para', prompt:'Compare a presidential and a parliamentary system.', words:[80,130]},
{id:'w5', kind:'para', prompt:'Explain the security dilemma using a historical example.', words:[80,130]},
{id:'w6', kind:'para', prompt:'Give two reasons for and one reason against learning a second foreign language.', words:[80,130]},
{id:'w7', kind:'para', prompt:'Explain why authoritarian leaders hold elections.', words:[80,130]},
{id:'w8', kind:'para', prompt:'Describe the consequences of the collapse of the Soviet Union for one region.', words:[80,130]},
{id:'w9', kind:'para', prompt:'Write the introduction to an essay about the effectiveness of sanctions.', words:[80,130]},
{id:'w10', kind:'para', prompt:'Write an email to a professor asking for an extension of a deadline (formal style).', words:[80,130]},
{id:'w11', kind:'para', prompt:'Describe a chart or statistic about elections or the economy that you know, and explain what it shows.', words:[80,130]},
{id:'w12', kind:'para', prompt:'Write an abstract (short summary) of your own research project or a course paper.', words:[80,130]},
{id:'w13', kind:'essay', prompt:'Some people believe that economic sanctions are an effective tool of foreign policy, while others think they mainly hurt ordinary people. Discuss both views and give your own opinion.', words:[200,300]},
{id:'w14', kind:'essay', prompt:'To what extent is the United Nations still relevant in the 21st century?', words:[200,300]},
{id:'w15', kind:'essay', prompt:'Social media have made politics more democratic. Do you agree or disagree?', words:[200,300]},
{id:'w16', kind:'essay', prompt:'Will most people work from home in twenty years? Give reasons for your answer.', words:[200,300]},
{id:'w17', kind:'essay', prompt:'Should governments prioritise national security over civil liberties? Discuss.', words:[200,300]},
{id:'w18', kind:'essay', prompt:'What are the main causes of the rise of populism in Europe, and what can be done about it?', words:[200,300]},
{id:'w19', kind:'essay', prompt:'"History is written by the victors." To what extent do you agree?', words:[200,300]},
{id:'w20', kind:'essay', prompt:'Is a multipolar world more stable than a unipolar one?', words:[200,300]},
{id:'w21', kind:'essay', prompt:'Should voting be compulsory in democratic countries? Discuss the advantages and disadvantages.', words:[200,300]},
{id:'w22', kind:'essay', prompt:'Can international law constrain great powers? Use historical examples.', words:[200,300]},
{id:'w23', kind:'essay', prompt:'Does economic development lead to democracy? Discuss with reference to at least one country.', words:[200,300]},
{id:'w24', kind:'essay', prompt:'How should world leaders behave in a crisis? Give reasons and examples.', words:[200,300]}
];

/* Conversation partner scenarios (in-app chat and Claude voice mode). */
TTF.scenarios = [
{id:'c1', title:'Seminar discussion', ru:'Семинар по политологии', role:'a university lecturer leading a seminar on comparative politics. Ask the student for their opinion on one topic (for example, whether democracy is spreading or declining), challenge their arguments politely and ask follow-up questions', opener:'Good afternoon! Today\'s seminar question is simple but tricky: is democracy in decline around the world? What do you think?'},
{id:'c2', title:'Internship interview', ru:'Собеседование на стажировку в аналитический центр', role:'an interviewer at an international think tank interviewing the student for a research internship. Ask about their studies, research interests, skills and motivation, one question at a time', opener:'Hello, and thank you for coming. Could you start by telling me a little about yourself and your studies?'},
{id:'c3', title:'Debate partner', ru:'Партнёр по дебатам', role:'a debate opponent. The motion is "This house believes that economic sanctions do more harm than good". You argue the opposite side to the student, give one short argument at a time and invite them to respond', opener:'Let\'s debate! The motion is: economic sanctions do more harm than good. Which side would you like to take?'},
{id:'c4', title:'Office hours', ru:'Консультация у профессора', role:'a friendly professor of international relations during office hours. The student wants to discuss the topic of their essay. Help them clarify their research question by asking questions', opener:'Come in, come in! So, what would you like to talk about today?'},
{id:'c5', title:'Conference Q&A', ru:'Вопросы после доклада на конференции', role:'a member of the audience at an academic conference. The student has just presented a paper on a political science topic of their choice. Ask critical but polite questions about their method, evidence and conclusions', opener:'Thank you for your presentation. Before I ask my question, could you briefly remind us of your main argument?'},
{id:'c6', title:'Model UN', ru:'Модель ООН: Совет Безопасности', role:'the chair of a Model UN Security Council session on a fictional crisis between two neighbouring states over a disputed border region. Give the floor to the student as a delegate, ask for their country\'s position and proposals, and react as other delegates would', opener:'The meeting is called to order. The Council is discussing the border crisis between Arland and Belmor. The chair recognises the delegate. What is your country\'s position?'},
{id:'c7', title:'Podcast interview', ru:'Интервью для подкаста об истории', role:'the host of a history podcast. Interview the student about a historical event or period they know well. Ask open questions and show interest', opener:'Welcome to the show! Today our guest is going to tell us about a historical event they find fascinating. So, what are we talking about today?'},
{id:'c8', title:'Coffee break', ru:'Small talk на конференции', role:'another participant at an international conference during a coffee break. Make friendly small talk: where they are from, what they study, the conference, travel, plans', opener:'Hi! Great coffee, isn\'t it? Are you enjoying the conference so far?'}
];
