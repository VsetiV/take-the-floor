/* Everyday speaking and writing tasks and role-plays, so the learner can talk about more than politics.
   Questions carry "g" as the third element; other items carry g:1. */
window.TTF = window.TTF || {};

TTF.questions.push(
["q37","What do you usually do at the weekend?","g"],
["q38","Describe your hometown. What do you like and dislike about it?","g"],
["q39","What is the best trip you have ever taken?","g"],
["q40","How do you usually spend your evenings?","g"],
["q41","What kind of music do you listen to, and why?","g"],
["q42","Would you rather live in a big city or a small town?","g"],
["q43","What is your favourite book or film, and why?","g"],
["q44","How do you deal with stress before exams?","g"],
["q45","What would you do if you suddenly had a lot of money?","g"],
["q46","Is it better to study alone or with other people?","g"],
["q47","What skill would you like to learn, and why?","g"],
["q48","How has technology changed the way people make friends?","g"],
["q49","What do you like to cook, or what would you like to learn to cook?","g"],
["q50","Describe a person who has influenced you.","g"],
["q51","Does social media make people happier or unhappier?","g"],
["q52","What does a perfect day look like for you?","g"],
["q53","Would you like to live abroad? Where, and why?","g"],
["q54","How important is sport in your life?","g"],
["q55","What is the most useful thing you learnt at school?","g"],
["q56","How do you usually make important decisions?","g"],
["q57","What do you do when you can't fall asleep?","g"],
["q58","Should students work while they study?","g"],
["q59","What family tradition do you like most?","g"],
["q60","Which season do you like most, and why?","g"],
["q61","What would you change about your daily routine?","g"],
["q62","Do you prefer reading on paper or on a screen?","g"],
["q63","What makes a good friend?","g"],
["q64","How do you manage your money?","g"],
["q65","What job would you like to have in ten years?","g"],
["q66","What is something you have changed your mind about recently?","g"]
);

TTF.longTurns.push(
{id:"l15", g:1, title:"A place you love", prompt:"Describe a place that is special to you.", points:["where it is","when you first went there","what you do there","why it is special for you"]},
{id:"l16", g:1, title:"A memorable journey", prompt:"Talk about a journey you remember well.", points:["where you went and who you went with","how you travelled","what happened on the way","why you still remember it"]},
{id:"l17", g:1, title:"A skill you learnt", prompt:"Describe a skill you learnt outside school or university.", points:["what the skill is","how and when you learnt it","what was difficult","how it helps you now"]},
{id:"l18", g:1, title:"Your ideal job", prompt:"Describe the job you would like to have in the future.", points:["what the job is","what a typical day would look like","what skills it needs","why it suits you"]},
{id:"l19", g:1, title:"A book or film", prompt:"Talk about a book or film that made a strong impression on you.", points:["what it is about","when you read or saw it","what you liked or disliked","what it made you think about"]},
{id:"l20", g:1, title:"A difficult decision", prompt:"Describe a difficult decision you have made.", points:["what the decision was","what options you had","how you finally decided","whether you would decide differently now"]},
{id:"l21", g:1, title:"Your hometown", prompt:"Describe your hometown to someone who has never been there.", points:["where it is and how big it is","what it is known for","what you would show a visitor","how it has changed"]},
{id:"l22", g:1, title:"A person you admire", prompt:"Talk about a person you know personally and admire.", points:["who they are","how you know them","what they are like","what you have learnt from them"]}
);

TTF.debates.push(
{id:"d17", g:1, motion:"This house believes that social media does more harm than good.", pro:["it can be addictive and cause anxiety","fake news spreads quickly","people spend less time face to face"], con:["it keeps friends and families in touch","it gives everyone a voice","it is useful for learning and finding work"]},
{id:"d18", g:1, motion:"This house would ban homework in primary schools.", pro:["children need time to rest and play","homework increases inequality between families","it causes stress at home"], con:["practice builds skills","it teaches discipline and independence","parents can see what their children learn"]},
{id:"d19", g:1, motion:"This house believes that it is better to live in a city than in the countryside.", pro:["more jobs and opportunities","culture, sport and entertainment","better transport and services"], con:["cleaner air and less stress","cheaper housing","stronger communities"]},
{id:"d20", g:1, motion:"This house would replace final exams with continuous assessment.", pro:["less stress on a single day","it measures real work over time","it encourages regular study"], con:["exams are anonymous and fair","it is harder to cheat in an exam","students learn to work under pressure"]},
{id:"d21", g:1, motion:"This house believes that working from home is better than working in an office.", pro:["no commute, more free time","a flexible schedule","fewer interruptions"], con:["loneliness and isolation","teamwork is harder","work and private life get mixed up"]},
{id:"d22", g:1, motion:"This house believes that young people should take a gap year before university.", pro:["they gain life experience","they choose their subject more carefully","they can earn and save money"], con:["they lose a year of study","it is easy to lose the habit of studying","only richer families can afford to travel"]}
);

TTF.writing.push(
{id:"w25", g:1, kind:"para", prompt:"Write an email to a friend inviting them to visit you for a weekend. Suggest what you could do together.", words:[80,130]},
{id:"w26", g:1, kind:"para", prompt:"Describe a typical day in your life as a student.", words:[80,130]},
{id:"w27", g:1, kind:"para", prompt:"Write a short review of a café, restaurant or film you tried recently.", words:[80,130]},
{id:"w28", g:1, kind:"para", prompt:"Write an email to your landlord about a problem in your flat (for example, the heating does not work).", words:[80,130]},
{id:"w29", g:1, kind:"para", prompt:"Describe the best present you have ever received and explain why it mattered to you.", words:[80,130]},
{id:"w30", g:1, kind:"para", prompt:"Give advice to a first-year student who has just started at your university.", words:[80,130]},
{id:"w31", g:1, kind:"para", prompt:"Write an email to a teacher politely asking for more time to finish your essay. Explain the reason.", words:[80,130]},
{id:"w32", g:1, kind:"para", prompt:"Describe a holiday or tradition that is important in your family.", words:[80,130]},
{id:"w33", g:1, kind:"essay", prompt:"Some people think young people should travel or work for a year before university, while others think they should start studying immediately. Discuss both views and give your opinion.", words:[200,300]},
{id:"w34", g:1, kind:"essay", prompt:"Do the advantages of social media outweigh the disadvantages?", words:[200,300]}
);

TTF.scenarios.push(
{id:"c9", g:1, title:"At a café", ru:"В кафе: заказ и small talk с бариста", role:"a friendly barista in a busy café in London. Take the student's order, ask about size, milk and whether they want to eat in or take away, and make a little small talk", opener:"Hi there! What can I get you today?"},
{id:"c10", g:1, title:"Hotel check-in", ru:"Заселение в отель", role:"a hotel receptionist. Check the student in, ask for the name on the booking, explain breakfast times and the Wi-Fi, and politely deal with a small problem: the room is not ready yet", opener:"Good afternoon and welcome to the Riverside Hotel. Do you have a reservation with us?"},
{id:"c11", g:1, title:"At the airport", ru:"В аэропорту: регистрация и задержка рейса", role:"an airline check-in agent. The student's flight is delayed by three hours. Check them in, answer questions about luggage and offer options such as a meal voucher or a later flight", opener:"Good morning. Can I see your passport, please? I'm afraid I have some news about your flight."},
{id:"c12", g:1, title:"A new flatmate", ru:"Знакомство с новым соседом по квартире", role:"a friendly new flatmate who has just moved in. Get to know the student, ask about their studies and habits, and agree on a few house rules about cleaning, guests and noise", opener:"Hey! I'm Alex, I've just moved into the room next to yours. How long have you lived here?"},
{id:"c13", g:1, title:"At the doctor's", ru:"На приёме у врача", role:"a family doctor. Ask the student about their symptoms and how long they have had them, and give simple general advice. This is a language exercise, so keep the medical side simple and general", opener:"Hello, come in and take a seat. So, what seems to be the problem?"},
{id:"c14", g:1, title:"Asking for directions", ru:"Как пройти: спросить дорогу", role:"a local person in the street of a city the student is visiting. Give clear directions using simple landmarks, and check that the student has understood", opener:"You look a bit lost. Can I help you find something?"},
{id:"c15", g:1, title:"Rescheduling a call", ru:"Перенести запись по телефону", role:"a receptionist at a dental clinic. The student is calling to move an appointment. Offer two or three other times and confirm the details", opener:"Good morning, Smile Dental Clinic, Emma speaking. How can I help you?"},
{id:"c16", g:1, title:"Coffee-break small talk", ru:"Small talk с коллегами на перерыве", role:"a friendly colleague at an international company, chatting in the office kitchen during a coffee break. Talk about the weekend, plans, hobbies and the city, and share a little about yourself", opener:"Morning! Did you do anything nice at the weekend?"}
);
