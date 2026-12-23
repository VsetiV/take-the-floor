/* Comprehension questions for the app's own texts (data/texts*.js), four per text; they work without an AI key.
   TTF.textChecks[id] = [[question, right answer, wrong, wrong], …]; the options are shuffled on the screen. Original material. */
window.TTF = window.TTF || {};
TTF.textChecks = {
t13: [
 ["Why must each state rely on itself?", "No world government protects it", "Its neighbours refuse to trade", "Its army is too small"],
 ["What happens when one state builds up its army?", "Its neighbours feel less safe and do the same", "Its neighbours ask it for protection from other states", "Its neighbours reduce their forces"],
 ["What makes the dilemma so dangerous?", "Defensive steps can end in war", "States always plan to attack", "Weapons are too expensive"],
 ["What can reduce the danger, according to the scholars?", "Trust and openness", "A stronger army", "Fewer neighbours"]],
t14: [
 ["What do hybrid regimes have in common with democracies?", "They hold regular elections", "They have independent courts", "Power often changes hands"],
 ["How does the government keep its advantage?", "It controls the main media and uses the courts", "It cancels elections whenever it may lose them", "It bans all parties"],
 ["Why does the opposition rarely win?", "The competition is not fair", "It does not take part", "Voters do not know it exists"],
 ["What may happen to a hybrid regime later?", "It may move in either direction", "It always becomes a democracy", "It never changes"]],
t15: [
 ["Why do governments like sanctions?", "They cost less than war and look like action", "They reach their goals in almost every single case", "They bring in money"],
 ["How often did sanctions reach their goals in the study mentioned?", "In about one case out of three", "In most of the cases that were studied", "Almost never"],
 ["How can sanctions help the leaders of the target state?", "They can blame foreign enemies", "They receive more trade", "They get help from critics"],
 ["What is special about targeted sanctions?", "They hit certain people and firms", "They hit the whole population", "They last only a year"]],
t16: [
 ["How do populists see society?", "As honest people against a corrupt elite", "As many equal groups that have to share power", "As rich and poor countries"],
 ["What decides whether populism is left-wing or right-wing?", "Who is seen as the enemy", "The size of the party", "The age of the leader"],
 ["Why do social media help populists?", "Emotional and simple messages do well there", "Governments pay them to support populist parties", "They show long debates"],
 ["What is one result of the rise of populism?", "It is harder to find a compromise", "Traditional parties are stronger", "People argue less"]],
t18: [
 ["When is liberty safe, according to Montesquieu?", "When power is shared by different institutions", "When a wise king makes all the important decisions", "When there are no courts"],
 ["Who carries out the laws?", "The executive", "The legislature", "The courts"],
 ["What happens if one body holds all three powers?", "Tyranny", "Faster reform", "Fairer courts"],
 ["What did the American authors add?", "Ways for each branch to limit the others", "A fourth branch that watches the other three", "A stronger president"]],
lt1: [
 ["What does the brain do while we sleep?", "It sorts and keeps what we learnt", "It switches off completely until the morning", "It forgets the whole day"],
 ["What is better before an exam?", "A good night's sleep", "Studying until three", "An early training session"],
 ["What does lack of sleep affect?", "Mood, memory and decisions", "Only our mood, and only for a short time", "Mostly our eyesight"],
 ["What do experts advise?", "To go to bed at a regular time", "To read messages in bed", "To sleep longer only at weekends"]],
lt3: [
 ["What do children usually do better than adults?", "They get a better accent", "They learn grammar faster", "They know more words at the start"],
 ["What is the main problem for adults?", "They are afraid of mistakes", "They are too old to remember new words", "They have no teachers"],
 ["Why is speaking compared with driving?", "You learn it by doing it", "It is dangerous", "You need a licence"],
 ["What works best?", "A little practice every day", "One long lesson a week", "Reading about the language"]],
lt4: [
 ["What did people like about working from home at first?", "They did not have to travel to work", "They earned more money for the same work", "They had more meetings"],
 ["What problem appeared soon?", "It was hard to stop working", "Computers were too slow", "Families complained about the clothes"],
 ["What did managers worry about?", "How teams would work together", "How employees would pay for their flats", "The number of customers"],
 ["What have many companies chosen?", "Some days at home and some in the office", "A return to full-time work in the office for everyone", "Work only at night"]],
lt5: [
 ["Where did most people live for most of history?", "In villages", "In small towns by the sea", "In large cities"],
 ["Why do young people move to cities?", "To begin their careers", "To find cheap housing", "To enjoy clean air"],
 ["What makes a move to the countryside easier today?", "The chance to work online", "Cheaper petrol", "New hospitals in villages"],
 ["What kind of city do planners want?", "One where people can walk and afford to live", "One with more roads and more places to park cars", "One without universities"]],
lt6: [
 ["What do many people not notice?", "How often they check their phones", "How much money they spend on their phones", "How much their phone costs"],
 ["What is the effect of constant notifications?", "It is hard to focus for long", "People sleep better", "Work gets done faster"],
 ["What is a 'digital detox'?", "Turning the phone off for a while", "Buying a much simpler phone without internet", "Deleting photos"],
 ["What is its aim?", "To use technology with thought", "To give up modern technology for good", "To save money"]],
lt7: [
 ["How can you pay less for flights?", "Book early and avoid the high season", "Buy the tickets at the airport on the same day", "Fly at weekends"],
 ["What is a plus of hostels?", "You meet people from other countries", "You always get a quiet room of your own", "They are always in the centre"],
 ["What can you do on a train that you cannot do on a plane?", "See small towns and the landscape", "Arrive sooner than you would by plane", "Travel without a ticket"],
 ["Where does the writer suggest eating?", "Where local people eat", "Near the famous sights", "Only in the hostel"]],
lt8: [
 ["What is the number 150 about?", "The relationships one person can keep up", "The number of friends people have on social media", "Hours needed to make a friend"],
 ["Whom would we call in a crisis?", "About five very close friends", "Any acquaintance", "People we met online"],
 ["What does close friendship need?", "Many hours together", "A shared flat", "A social media account"],
 ["What advice does the text end with?", "Be curious and keep in touch", "Choose only a few friends", "Avoid moving to a new city"]],
bt1: [
 ["What is special about England among the four nations?", "It has no parliament of its own", "It has the smallest population", "It left the UK Parliament"],
 ["What is devolution?", "Giving some powers to national parliaments or assemblies", "Holding a vote on leaving the United Kingdom for good", "Joining two parliaments"],
 ["What does London still control?", "Defence and foreign policy", "Schools and hospitals in Scotland", "Hospitals in Wales"],
 ["What did Scottish voters decide in 2014?", "To stay in the UK", "To leave the UK", "To hold another vote"]],
bt2: [
 ["What were the authors of the Constitution most afraid of?", "Too much power in one place", "A weak army that could lose a war", "High taxes"],
 ["What can Congress do if the president vetoes a bill?", "Pass it with two thirds of the votes in both houses", "Pass it again with a simple majority in one house", "Nothing at all"],
 ["What can the Supreme Court do?", "Cancel laws that break the Constitution", "Write new laws together with the president", "Choose the president"],
 ["What do supporters say about the slow system?", "It protects freedom", "It should be faster", "It saves money"]],
bt3: [
 ["What share of the world's population are international migrants?", "Less than four per cent", "About ten per cent", "Nearly a third"],
 ["Why do most migrants move?", "For work, study or family", "To escape war", "Because of the climate"],
 ["What do receiving countries worry about?", "Housing and public services", "The number of tourists in big cities", "A lack of languages"],
 ["What is the debate really about, according to the writer?", "What keeps a society together", "The exact number of people who arrive", "The price of tickets"]],
bt4: [
 ["What does fair play mean besides following the rules?", "Respect for the opponent and the referee", "A wish to win the game at any price", "Playing without a referee"],
 ["Which example of fair play is given?", "Admitting a mistake the referee missed", "Asking for a new match after losing one", "Paying a rival"],
 ["Why is the temptation to cheat so strong today?", "A lot of money and pride are at stake", "The rules have become too hard to understand", "There are no tests"],
 ["What have doping scandals led to?", "Bans for whole teams", "Better training", "Bigger prizes"]],
bt5: [
 ["What did Keynes predict in 1930?", "A very short working week", "The invention of the internet", "A world war"],
 ["How good were many experts at predicting?", "Little better than chance", "Almost always right", "Much worse than other people"],
 ["Who made the best forecasts?", "Modest people who could change their minds", "Famous economists with one big theory", "Famous economists"],
 ["What should we ask people who describe 2050?", "How often they were right before", "Which books about the future they have read", "How old they are"]],
bt6: [
 ["What number keeps a population stable without migration?", "About 2.1 children per woman", "Exactly one child", "Three children"],
 ["What is the problem with an ageing population?", "Fewer workers support more pensioners", "Schools and universities are too full", "Housing becomes free"],
 ["How well have measures such as baby bonuses worked?", "The effect has been small", "They have solved the problem", "They have made things worse"],
 ["Which answer do some experts see as the only realistic one?", "Immigration", "Shorter parental leave", "Earlier retirement"]],
bt8: [
 ["Who sits on a jury?", "Ordinary people chosen at random", "Young lawyers who need more experience", "Judges from other courts"],
 ["What does the judge do?", "Explains the law", "Decides who is guilty", "Chooses the witnesses"],
 ["Why do some people support juries?", "They protect citizens from the state", "They know the law better than judges do", "They know the law well"],
 ["Which cases may be too hard for juries, according to critics?", "Complex fraud", "Simple theft", "Family disputes"]],
bt10: [
 ["What is social mobility?", "How easily people move up or down in society", "How often people move from one city to another", "How fast incomes grow"],
 ["Where do parents' incomes matter less for children's earnings?", "In the Nordic countries", "In Britain", "In the United States"],
 ["What makes education a harder ladder to climb?", "Expensive homes near good schools", "The large number of exams at school", "A lack of teachers"],
 ["What happens when people think hard work does not pay?", "They lose trust in the political system", "They work even harder than they did before", "They move abroad"]],
bt11: [
 ["How long does an average visitor look at a painting?", "Under half a minute", "About five minutes", "An hour"],
 ["What is the better plan?", "To choose a few works", "To see every room", "To follow a guide"],
 ["What should you look at first?", "The whole picture", "The light", "The name of the painter"],
 ["What is the advantage of this plan?", "You remember the paintings longer", "You can leave the gallery much sooner", "You pay less"]],
bt12: [
 ["What often happens when students move away?", "Their habits get worse", "They start to cook", "They join a team at once"],
 ["How much exercise does the WHO recommend?", "At least 150 minutes a week", "150 minutes a day", "Twenty minutes a week"],
 ["What small change can help?", "Walking fast to class", "Skipping lunch", "Studying at night"],
 ["Why find a partner?", "To keep going when it gets hard", "To share the cost of the sports club", "To win competitions"]],
v4t1: [
 ["What is turnout?", "The share of eligible voters who vote", "The number of candidates who take part in an election", "The result of an election"],
 ["When are people more likely to vote?", "When the race is close", "When the winner is clear", "When there are many parties"],
 ["Why is low turnout a problem?", "The winners may not represent everyone", "Elections cost too much when few people come", "The count takes longer"],
 ["What do critics say about compulsory voting?", "It does not make voters better informed", "It makes even more people stay at home", "It is impossible to organise"]],
v4t2: [
 ["Why do supporters call a referendum the purest form of democracy?", "People decide directly", "It is cheap", "Experts choose the answer"],
 ["What may voters do instead of answering the question?", "Punish the government", "Write their own question", "Vote twice"],
 ["What can happen after a 52 to 48 result?", "The country stays divided", "The vote is always repeated", "Everybody accepts it at once"],
 ["How do some states protect themselves?", "They require a larger majority or a minimum turnout", "They let the judges of the highest court decide instead", "They let judges decide"]],
v4t3: [
 ["What can the five permanent members do?", "Stop a resolution alone", "Choose the other ten members", "Change the UN Charter alone"],
 ["Why did the great powers insist on the veto?", "It was their condition for joining", "They wanted a smaller Council", "The League of Nations had used it well"],
 ["How do defenders explain the veto?", "It keeps the great powers at the table", "It helps small states to defend their interests", "It protects small states"],
 ["Why is reform so difficult?", "The same five states must agree to it", "Nobody has made any serious proposals so far", "New members refuse to join"]],
v4t4: [
 ["What did experts fear in the 1960s?", "That dozens of states would get the bomb", "That nuclear energy would end", "That nobody would sign treaties"],
 ["What do states without nuclear weapons promise?", "Not to get them", "To close all nuclear plants", "To pay for inspections"],
 ["What do non-nuclear states complain about?", "Disarmament is too slow", "Inspections are too rare", "The treaty is too new"],
 ["Why does the writer call the result an achievement?", "Far fewer states have the bomb than expected", "All nuclear weapons in the world have been destroyed", "Every state has signed"]],
v4t5: [
 ["What is the difference between misinformation and disinformation?", "The second is spread on purpose", "The first is more dangerous", "The second is only about politics"],
 ["Why do many experts not want to ban content?", "The power to ban could silence fair criticism", "It would cost governments too much money to ban it", "Nobody reads false news"],
 ["What should you check besides the headline?", "The date and the original source", "The number of likes under the story", "The length of the text"],
 ["Why should strong emotions make you careful?", "False stories are built on them", "They make you read more slowly", "They prove the story is true"]],
v4t6: [
 ["What do poorer countries argue?", "Rich countries caused more of the problem and should pay more", "Every country, rich or poor, should pay exactly the same amount", "Everyone should pay the same"],
 ["What are small island states afraid of?", "Losing their land to the sea", "Losing the money they earn from oil", "Higher solar prices"],
 ["How did the Paris Agreement work?", "Each country chose its own target", "The UN set one target for all", "Rich countries set the targets"],
 ["What is its weak point?", "There is no real penalty for failing", "Only a small number of countries signed it", "It ended in 2015"]],
v4t7: [
 ["What was wrong with the second flat?", "The rent was too high", "It was far from the metro", "It had no balcony"],
 ["How big was the deposit?", "One month's rent", "Two months' rent", "Five hundred euros more than the rent"],
 ["Why did Anna take photos of the scratches?", "So that she would not be blamed for them", "So that she could ask for a lower price later", "To show them to a friend"],
 ["When did she finally relax?", "When the first bill was correct", "When she got the keys", "When she signed the contract"]],
v4t8: [
 ["When had Tom's symptoms started?", "Two days before the visit", "That morning", "A week before"],
 ["Why did the doctor not give him antibiotics?", "They would not help against a virus", "He had told her that he was allergic to them", "The pharmacy was closed"],
 ["What did he get for his university?", "A medical certificate", "A prescription", "An insurance card"],
 ["When should he come back earlier than in a week?", "If his temperature rose", "If he finished the spray", "If he missed a class"]],
v4t9: [
 ["When could Maria work?", "In the evenings and at weekends", "Only in the mornings before classes", "Any time in summer"],
 ["What had she learnt at the café?", "To deal with difficult customers", "To make good coffee very quickly", "To manage a team"],
 ["What weakness did she mention?", "She was slow to decide", "She was often late", "She was shy"],
 ["Why is it good to ask questions at an interview?", "It shows that you are interested", "It makes the interview shorter", "It raises the salary"]],
v4t10: [
 ["How did Ivan solve the problem with his suitcase?", "He put a book into his hand luggage", "He paid a fee for the two extra kilos", "He left it at the airport"],
 ["Why was the flight late?", "Because of bad weather", "Because of a technical fault", "Because of a missing passenger"],
 ["What was he worried about?", "His next flight", "His suitcase", "His speech"],
 ["Why did he call the hotel?", "To say he would be late", "To cancel the room for that night", "To ask for a taxi"]],
v41t2: [
 ["Who wins a seat in a first-past-the-post system?", "The candidate with the most votes in the district", "The candidate whose party has the most members", "Anyone with over half of the national vote"],
 ["What does the British example of 2024 show?", "Seats may not match votes", "Small parties always win", "Turnout was very high"],
 ["What is the price of proportional representation?", "Long talks to form a coalition", "More votes that have no effect at all", "No link to parties"],
 ["What does Germany do?", "It combines both systems", "It uses only districts", "It changes the system every election"]],
v41t3: [
 ["Why does the Universal Declaration not bind states in law?", "It is not a treaty", "It was never adopted", "It is only about Europe"],
 ["What is unusual about the Court in Strasbourg?", "A person can bring a case against their own state", "Its judges work in secret and never explain decisions", "It judges only companies"],
 ["What must a person do before going to that Court?", "Try the courts of their own country", "Ask the UN General Assembly for permission", "Leave the country"],
 ["What do critics say?", "Judges sometimes overrule elected parliaments", "The Court pays people far too much compensation", "Compensation is too high"]],
v41t4: [
 ["What is soft power?", "Getting what you want through attraction", "Using sanctions instead of an army", "Paying other states"],
 ["What made South Korea well known?", "Its music, films and series", "Its language schools in other countries", "Its army"],
 ["Why can governments not fully control soft power?", "It often comes from companies and society", "It is against the law in most democracies", "It is against the law"],
 ["What is smart power?", "Using both hard and soft power well", "Using new technology instead of diplomacy", "Avoiding any force"]],
v41t5: [
 ["What is the main difference between a refugee and a migrant?", "A refugee cannot safely go home", "A refugee moves to another country for work", "A migrant has no passport"],
 ["What does non-refoulement forbid?", "Sending people back into danger", "Crossing a border twice", "Working without a permit"],
 ["Who is an asylum seeker?", "A person still waiting for a decision", "A person whose claim has been refused", "Anyone who lives abroad"],
 ["Where do most displaced people stay?", "In their own or a neighbouring country", "In Europe, far away from their home", "In refugee camps in Geneva"]],
v41t6: [
 ["Where does the name BRIC come from?", "An economist used it for four growing economies", "A bank in Shanghai chose it for its first project", "The members voted for it in 2009"],
 ["What was the New Development Bank created for?", "To pay for infrastructure", "To replace national banks", "To help the IMF"],
 ["Why do supporters like the group?", "It gives developing countries a stronger voice", "All its members agree on every important question", "It has one president"],
 ["Why does the group avoid sharp conflicts?", "It decides by consensus and its members are very different", "It has very few meetings, and the UN controls most of its decisions", "The UN controls it"]],
v41t7: [
 ["How much of the food produced is lost or wasted?", "About a third", "About a tenth", "More than half"],
 ["What happens in a circular economy?", "Things are repaired and used again", "Goods travel around the world twice", "Clothes become cheaper"],
 ["Why can't everyone buy sustainable products?", "They can be more expensive", "They are hard to repair", "They are sold only online"],
 ["What do many economists think matters most?", "Fair rules for the whole market", "The feeling of guilt of each buyer", "Company reports"]],
v41t8: [
 ["What does the UN expect by 2050?", "About two thirds of people will live in cities", "Cities will become smaller and less crowded", "Half of all cities will be green"],
 ["Why is the centre hotter in summer?", "Because of concrete and asphalt", "Because of too many office workers", "Because of offices"],
 ["What is the idea of a compact city?", "Everything you need is close", "Buildings are very low", "Cars drive faster"],
 ["What else should a sustainable city be, besides green?", "Affordable and fair", "Quiet and small", "Rich and modern"]],
v41t9: [
 ["What does science do, according to the text?", "It shows what is happening and what is possible", "It decides what the whole society should do next", "It replaces politics"],
 ["Why is a discovery alone not enough?", "It must reach people at a price they can pay", "It must first win an important international prize", "It must win a prize"],
 ["Why do many developing states depend on foreign technology?", "Rich countries spend far more on research", "They have no interest in technology of their own", "The UN forbids local research"],
 ["What do good scientists explain besides results?", "What they are not sure about", "How much they earn", "Which party they support"]],
v41t10: [
 ["What uses most of the fresh water people take?", "Farming", "Factories", "Homes"],
 ["Why can water become a political issue?", "Rivers cross borders", "Water is sold by banks", "Glaciers are growing"],
 ["What is desertification?", "Good soil turning into desert", "Planting trees in a desert", "Moving deserts north"],
 ["What do the solutions need most?", "Cooperation", "Very large sums of money", "New rivers"]],
v41t11: [
 ["What target was set in 1970?", "To give 0.7 per cent of national income", "To cancel all the debts of poorer countries", "To build seventeen schools"],
 ["How many donors meet it regularly?", "Only a few", "Almost all", "None"],
 ["Which criticism of aid is mentioned?", "Part of the money goes back to the donor", "It never reaches schools and hospitals", "It is given only in food"],
 ["What is often more important than aid?", "Trade, debt relief and money from migrants", "Tourism from rich countries in the north", "Military help"]],
v41t12: [
 ["Why do editors leave words out?", "They have little space", "They want to save time", "They dislike grammar"],
 ["What does 'PM to quit' mean?", "The prime minister is going to leave", "The prime minister left long ago", "The prime minister refused to leave"],
 ["What does 'row' mean in a headline?", "A quarrel", "A line", "A vote"],
 ["Why should you read the first paragraph too?", "A headline can sound stronger than the facts", "It only repeats what is written in the headline", "It is written by another editor"]]
};
