// Writing data: prompts, essay structures, paraphrasing, formal register, analyser word lists
const PROMPTS = [
['Opinion','Some people believe that university education should be free for all students. To what extent do you agree or disagree?'],
['Opinion','Governments should invest more in public transport than in building new roads. Discuss to what extent you agree.'],
['Opinion','Artificial intelligence will do more harm than good to the job market. To what extent do you agree?'],
['Discussion','Some argue that online learning is as effective as classroom learning, while others disagree. Discuss both views and give your own opinion.'],
['Discussion','Some people think that the best way to reduce crime is longer prison sentences. Others believe there are better alternatives. Discuss both views.'],
['Discussion','Should museums be free to the public, or should visitors pay? Discuss both sides.'],
['Problem–Solution','Many cities suffer from severe air pollution. What are the main causes, and what measures could be taken to address this problem?'],
['Problem–Solution','Increasing numbers of young people report feeling lonely. What are the causes of this, and what can be done?'],
['Advantages–Disadvantages','More and more people are choosing to work remotely. Do the advantages of this trend outweigh the disadvantages?'],
['Advantages–Disadvantages','Many students now take a gap year before university. What are the advantages and disadvantages?'],
['Cause–Effect','The proportion of older people in many societies is increasing. What are the causes and effects of an ageing population?'],
['Academic paragraph','Write an academic paragraph (150–200 words) explaining one factor that contributes to income inequality. Use at least one hedge and one citation, e.g. (Piketty, 2014).'],
['Academic paragraph','Write a paragraph comparing two approaches to learning a foreign language. Use whereas / by contrast / similarly.'],
['Summary','Summarise in 120 words the main arguments for and against a four-day working week, using reporting verbs (argue, claim, suggest, contend).'],
];

const STRUCTURES = [
{t:'Opinion (Argumentative) essay',ru:'Эссе-мнение',p:[
['Introduction','Background → paraphrase the question → clear thesis (your position) → (optional) outline.','While some contend that …, this essay argues that … because … and …'],
['Body 1','Topic sentence (reason 1) → explanation → example / evidence → link back to thesis.','The primary reason for this view is that … For instance, … This demonstrates that …'],
['Body 2','Topic sentence (reason 2) → explanation → evidence.','Furthermore, … A clear example of this is … Consequently, …'],
['Body 3 (concession)','Counter-argument → rebuttal. Shows critical thinking.','Admittedly, … However, this argument overlooks the fact that …'],
['Conclusion','Restate thesis in new words → summarise reasons → final thought / recommendation. No new arguments!','In conclusion, although …, the evidence suggests that … It is therefore recommended that …']]},
{t:'Discussion essay (both views)',ru:'Обсуждение двух точек зрения',p:[
['Introduction','Topic → both views mentioned → your opinion (if asked).','Opinions differ as to whether … This essay discusses both perspectives before arguing that …'],
['View A','Arguments of the first side + example.','Proponents of … argue that … This is because …'],
['View B','Arguments of the other side + example.','On the other hand, critics maintain that …'],
['Conclusion','Summary of both + your balanced judgement.','Having considered both views, I believe that … provided that …']]},
{t:'Problem–Solution essay',ru:'Проблема – решение',p:[
['Introduction','Define the problem, why it matters, outline.','… has become a pressing issue in many countries. This essay examines its main causes and proposes several measures.'],
['Causes / Problems','2 causes with explanation.','One of the main reasons for … is … This is exacerbated by …'],
['Solutions','Match each solution to a cause; say who should act.','To mitigate this problem, governments could … Such a measure would …'],
['Conclusion','Summarise; evaluate which solution is most feasible.','In conclusion, … can be addressed effectively if …']]},
{t:'Academic paragraph (PEEL)',ru:'Абзац по схеме PEEL',p:[
['P — Point','Topic sentence with the main claim.','Income inequality is largely driven by differences in access to education.'],
['E — Evidence','Data, citation, example.','According to the OECD (2021), adults with tertiary education earn 54% more on average.'],
['E — Explain','Interpret the evidence; hedge if needed.','This suggests that unequal educational opportunity may reproduce economic inequality across generations.'],
['L — Link','Link back to thesis or next paragraph.','Therefore, policies that widen access to higher education are likely to reduce inequality.']]},
];

// [original, model paraphrase, technique]
const PARAPHRASE = [
['The number of people who own cars has increased dramatically in the last ten years.','Car ownership has risen sharply over the past decade.','Номинализация (car ownership) + синонимы (rise sharply, decade)'],
['Many scientists believe that climate change is mainly caused by human activity.','Human activity is widely considered to be the primary cause of climate change.','Пассив + безличная конструкция + синонимы'],
['Children who read a lot usually do better at school.','Extensive reading tends to be associated with higher academic achievement among children.','Номинализация + хеджирование (tends to be associated)'],
['Because the government cut funding, many libraries had to close.','Reductions in government funding led to the closure of numerous libraries.','Причина через существительное + led to'],
['It is difficult to say exactly how many species live in the ocean.','The precise number of marine species remains difficult to determine.','Смена подлежащего + academic vocabulary (marine, determine)'],
['Social media can make teenagers feel anxious.','Social media use may contribute to anxiety among adolescents.','Хедж (may contribute to) + синонимы (adolescents)'],
['People are living longer because medicine has improved.','Advances in medicine have resulted in increased life expectancy.','Номинализация + result in'],
['Lots of students find it hard to manage their time.','A considerable proportion of students experience difficulties with time management.','Формальная лексика вместо lots of'],
['Tourism brings money to poor countries, but it can also damage the environment.','Although tourism generates income for developing nations, it may also cause environmental degradation.','Although + generate + developing nations + degradation'],
['Experts don\'t agree about whether homework helps young children.','The benefits of homework for young children remain disputed among experts.','Смена структуры + remain disputed'],
['Cities are getting bigger very quickly in Africa and Asia.','Africa and Asia are experiencing rapid urbanisation.','Номинализация (urbanisation)'],
['If we don\'t do something now, the problem will get worse.','Unless immediate action is taken, the problem is likely to be exacerbated.','Unless + пассив + exacerbate'],
];

// [informal, [options], correct index, explanation]
const FORMAL = [
['We got a lot of good results.',['We obtained a number of positive results.','We got loads of nice results.','We obtained lot of good results.'],0,'got → obtained; a lot of → a number of / numerous.'],
['Scientists have looked into the problem.',['Scientists have looked at the problem.','Scientists have investigated the problem.','Scientists have peeked into the problem.'],1,'Фразовые глаголы → однословные латинские: look into → investigate.'],
['The price went up.',['The price increased.','The price got up.','The price went higher up.'],0,'go up → increase / rise.'],
['This is a really big problem.',['This is a very huge problem.','This is a significant problem.','This is a super big problem.'],1,'really big → significant / substantial / major.'],
['Things like pollution and noise …',['Stuff like pollution and noise …','Factors such as pollution and noise …','Things such pollution and noise …'],1,'things/stuff → factors/issues + such as.'],
['I think that the policy won\'t work.',['I believe the policy won\'t work.','It could be argued that the policy is unlikely to succeed.','In my opinion the policy won\'t work out.'],1,'Без I think и сокращений, с хеджированием.'],
['We need to cut down on emissions.',['Emissions need to be reduced.','We need to cut emissions down.','We gotta reduce emissions.'],0,'cut down on → reduce; безличная/пассивная форма.'],
['The researchers found out that …',['The researchers discovered that …','The researchers figured out that …','The researchers got to know that …'],0,'find out → discover / establish / determine.'],
['So, the plan failed.',['So the plan was a fail.','Consequently, the plan failed.','And so, the plan failed.'],1,'So в начале → Consequently / Therefore / As a result.'],
['Kids spend too much time online.',['Kids are spending too much time online.','Children spend an excessive amount of time online.','Children spend a lot of time online.'],1,'kids → children; too much → an excessive amount of.'],
['It\'s clear that …',['It is evident that …','It\'s obvious that …','It is super clear that …'],0,'Без сокращений; clear → evident.'],
['The project got a lot of criticism.',['The project received considerable criticism.','The project got much criticism.','The project took a lot of criticism.'],0,'get → receive; a lot of → considerable.'],
['Nowadays, everyone uses smartphones.',['These days everybody uses smartphones.','Smartphone use has become almost universal in recent years.','Nowadays, all people use smartphones.'],1,'Избегай чрезмерных обобщений (everyone) и клише (nowadays).'],
['The results were kind of surprising.',['The results were sort of surprising.','The results were somewhat unexpected.','The results were kinda surprising.'],1,'kind of → somewhat / rather.'],
];

// Analyser: informal → suggestion
const INFORMAL = {
"a lot of":"numerous / a considerable amount of / a large number of","lots of":"numerous / a great deal of","get":"obtain / receive / become","got":"obtained / received / became","gets":"becomes / obtains",
"big":"significant / substantial / major","huge":"substantial / considerable","really":"(удали) / considerably","very":"highly / extremely / (сильнее прилагательное)","thing":"factor / aspect / issue","things":"factors / aspects / issues",
"stuff":"material / items","kids":"children","nowadays":"currently / in recent years","so":"therefore / consequently (в начале предложения)","anyway":"(удали)","totally":"entirely / completely",
"pretty":"fairly / relatively","maybe":"perhaps / possibly","ok":"acceptable","okay":"acceptable","bad":"negative / detrimental / harmful","good":"beneficial / positive / effective","show up":"appear / emerge",
"find out":"discover / establish","look into":"investigate / examine","come up with":"devise / propose","cut down":"reduce","go up":"increase / rise","go down":"decrease / decline","set up":"establish","deal with":"address / tackle",
"like":"such as / for example (если «например»)","etc":"and so on / (перечисли полностью)","basically":"(удали)","obviously":"evidently / clearly","i think":"It could be argued that / This suggests","in my opinion":"(допустимо в IELTS, но в научной работе лучше безличная форма)",
"you":"one / people / students (не обращайся к читателю)","your":"one's / their","everyone":"most people / the majority","always":"usually / generally / consistently","never":"rarely / seldom","prove":"suggest / demonstrate / indicate","proves":"suggests / demonstrates"
};
const LINKERS = ['however','moreover','furthermore','therefore','consequently','nevertheless','in addition','for instance','for example','whereas','although','despite','in contrast','by contrast','as a result','thus','hence','similarly','conversely','in conclusion','overall','additionally','notably','namely','in particular','on the other hand','albeit','while','admittedly'];
const HEDGES = ['may','might','could','suggest','suggests','indicate','indicates','appear','appears','seem','seems','tend','tends','likely','possibly','arguably','relatively','somewhat','to some extent','perhaps','largely','generally'];
