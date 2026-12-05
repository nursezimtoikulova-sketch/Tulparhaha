// Grammar for academic writing. lesson: mini-markdown (## h, - li, > tip, **b**, *i*)
// ex: [sentence with ___, options, correct index, explanation (RU)]
const GRAMMAR = [
{id:'articles',t:'Articles in academic writing',ru:'Артикли: a / the / ноль',lv:'B2–C1',lesson:`
Носители почти не ошибаются в артиклях, поэтому ошибки здесь сразу выдают неносителя. Главное — понять **обобщение vs конкретику**.
## Нулевой артикль (Ø)
- Обобщение с неисчисляемыми и множественными: *Ø Education is a human right. Ø Students need Ø feedback.*
- Названия дисциплин: *Ø psychology, Ø economics*.
## The
- Конкретное, уже упомянутое или единственное: *the results of this study, the government, the internet*.
- **the + noun + of**: *the role of technology, the impact of tourism* — почти всегда с the.
- Превосходная степень и порядковые: *the most significant factor, the first study*.
- Обобщение целого класса (формально): *The smartphone has changed communication.*
## A / an
- Одна из многих, впервые: *a recent study, a significant increase, a number of*.
> Частая ошибка: «The education is important» → **Education is important** (общее понятие).
> «In the conclusion» → **In conclusion** (фраза-связка без артикля).`,
ex:[
['___ globalisation has had a profound effect on local cultures.',['The','A','Ø (no article)'],2,'Абстрактное понятие в общем смысле — без артикля.'],
['This essay examines ___ role of social media in political campaigns.',['a','the','Ø'],1,'the + noun + of: the role of …'],
['___ recent study found that sleep loss impairs memory.',['A','The','Ø'],0,'Одно из многих исследований, упоминается впервые — a.'],
['There has been ___ sharp increase in tuition fees.',['the','a','Ø'],1,'a sharp increase / a significant decline — стандартные коллокации с a.'],
['___ unemployment rate rose to 9% in 2021.',['The','A','Ø'],0,'Конкретный показатель (rate) → the unemployment rate.'],
['___ students who participated in the trial reported less stress.',['Ø','The','A'],1,'Конкретные студенты, уточнённые придаточным (who participated…) → the.'],
['In ___ conclusion, the benefits outweigh the costs.',['the','a','Ø'],2,'Устойчивая связка: In conclusion (без артикля).'],
]},
{id:'uncount',t:'Uncountable academic nouns',ru:'Неисчисляемые: research, evidence, advice…',lv:'B2',lesson:`
В русском «исследования, доказательства, знания» — во множественном числе, в английском многие из них **неисчисляемые**.
| Неисчисляемое | Как сказать «одно/несколько» |
| research | a study / studies, a piece of research |
| evidence | a piece of evidence, some evidence |
| information | a piece of information |
| knowledge | — (knowledge of …) |
| advice | a piece of advice, recommendations |
| equipment, feedback, progress, software | a piece of …, some … |
- Без a/an и без -s: ~~researches~~, ~~an evidence~~, ~~informations~~.
- Квантификаторы: **much / little / a great deal of** evidence (не many / few).
> **Data** — формально множественное: *The data **are** / **suggest***. В неформальном тексте встречается *data is*, но в академическом лучше *are*.`,
ex:[
['Several ___ have shown that exercise improves mood.',['researches','studies','research'],1,'research неисчисляемое → «несколько исследований» = several studies.'],
['There is ___ evidence to support this claim.',['few','little','a few'],1,'evidence неисчисляемое → little / much.'],
['The participants received ___ on their writing.',['a feedback','feedbacks','feedback'],2,'feedback неисчисляемое.'],
['The data ___ a clear upward trend.',['shows','show','is showing'],1,'В академическом стиле data — множественное: the data show.'],
['Students need access to ___ information.',['reliable','a reliable','reliables'],0,'information неисчисляемое — без a.'],
['Significant ___ has been made in cancer treatment.',['progresses','a progress','progress'],2,'progress неисчисляемое, глагол в ед. числе (has been made).'],
]},
{id:'sva',t:'Subject–verb agreement',ru:'Согласование подлежащего и сказуемого',lv:'B2–C1',lesson:`
В длинных академических предложениях подлежащее далеко от глагола — легко ошибиться.
- Ищи **главное слово** подлежащего: *The **impact** of these policies on young people **is** …*
- **A number of** + plural → plural verb: *A number of studies **have** …*
- **The number of** + plural → singular verb: *The number of students **has** risen.*
- **Each / every / neither of** → singular: *Each of the participants **was** interviewed.*
- **Neither … nor / either … or** → глагол по ближайшему: *Neither the teacher nor the students **were** …*
- Герундий-подлежащее → singular: *Reducing emissions **requires** …*
- **The majority of** + plural → обычно plural: *The majority of respondents **were** satisfied.*`,
ex:[
['The effect of these policies on rural communities ___ been underestimated.',['have','has'],1,'Главное слово — effect (ед. ч.).'],
['A number of factors ___ to this decline.',['contributes','contribute'],1,'A number of + plural → plural.'],
['The number of international students ___ doubled since 2010.',['has','have'],0,'The number of → singular.'],
['Each of the respondents ___ asked to complete a questionnaire.',['were','was'],1,'Each of → singular.'],
['Neither the government nor the local councils ___ responsible.',['was','were'],1,'Согласование по ближайшему: councils → were.'],
['Implementing these changes ___ significant investment.',['require','requires'],1,'Герундий как подлежащее → ед. число.'],
]},
{id:'tenses',t:'Tenses for citing & literature review',ru:'Времена при цитировании и обзоре литературы',lv:'C1',lesson:`
Выбор времени показывает **отношение** к источнику.
| Время | Когда | Пример |
| Present simple | идея автора ещё актуальна; общие факты | *Smith (2019) **argues** that …* |
| Past simple | конкретное исследование, что сделали/нашли | *Lee (2015) **surveyed** 500 teachers and **found** …* |
| Present perfect | область в целом до сих пор; обобщение многих работ | *Several studies **have shown** … / Little research **has examined** …* |
- В разделе Method — **past simple**: *Participants **were** randomly assigned.*
- В Results — обычно past: *The results **showed** …*; в выводах — present: *This **suggests** that …*
> Present perfect + research gap: *Few studies **have investigated** …* — классика введения.`,
ex:[
['Several studies ___ a link between screen time and poor sleep.',['showed','have shown','show'],1,'Обобщение многих работ, актуально до сих пор → present perfect.'],
['In 2015, Lee ___ 500 teachers in Seoul.',['has surveyed','surveys','surveyed'],2,'Конкретное исследование в прошлом с датой → past simple.'],
['Smith (2019) ___ that inequality is the root cause of the crisis.',['argues','has argued','was arguing'],0,'Идея автора представлена как актуальная → present simple.'],
['The participants ___ randomly assigned to two groups.',['are','were','have been'],1,'Method — описание того, что было сделано → past.'],
['These findings ___ that early intervention is effective.',['suggested','suggest','had suggested'],1,'Интерпретация в Discussion → present.'],
['Relatively little research ___ the long-term effects of the policy.',['examined','has examined','examines'],1,'Research gap → present perfect.'],
]},
{id:'passive',t:'Passive & impersonal structures',ru:'Пассив и безличные конструкции',lv:'B2–C1',lesson:`
Академический текст фокусируется на **процессе и результате**, а не на «я».
## Пассив
- *We collected the data* → *The data **were collected** …*
- Используй, когда исполнитель неважен или очевиден.
## Безличные конструкции (reporting)
- **It is argued / believed / estimated that** + clause: *It is estimated that 2 billion people …*
- **Subject + is thought / said / believed + to-infinitive**: *The drug **is thought to reduce** inflammation.*
- Прошлое: *The city **is believed to have been founded** in 1200.*
## Другие безличные
- *There is growing evidence that …*, *It is important / essential to note that …*
> Не перебарщивай: активный залог с неодушевлённым подлежащим тоже академичен — *This study examines …*`,
ex:[
['It ___ that over 40% of species are at risk.',['estimates','is estimated','estimated'],1,'It is estimated that … — безличная пассивная конструкция.'],
['The new drug is thought ___ blood pressure.',['to reduce','reducing','that reduces'],0,'be thought + to-infinitive.'],
['The temple is believed ___ in the 12th century.',['to build','to be built','to have been built'],2,'Действие в прошлом + пассив → to have been built.'],
['The interviews ___ and transcribed by two researchers.',['recorded','were recorded','have recording'],1,'Пассив в Method.'],
['___ is widely accepted that diet affects mental health.',['This','It','There'],1,'It is widely accepted that …'],
['There ___ growing concern about data privacy.',['is','are','has'],0,'There is + неисчисляемое concern.'],
]},
{id:'hedging',t:'Hedging & cautious language',ru:'Хеджирование: осторожные формулировки',lv:'C1',lesson:`
В академическом английском **категоричность = ошибка**. Утверждения смягчают, чтобы показать научную точность.
| Средство | Примеры |
| Модальные | may, might, could, would |
| Глаголы | suggest, indicate, appear, seem, tend to |
| Наречия | possibly, arguably, likely, relatively, largely |
| Прилагательные | possible, probable, likely |
| Безличные | It could be argued that…, There is some evidence that… |
- ~~This proves that social media causes depression.~~ → *This **suggests** that social media **may contribute to** depression.*
- Не перебарщивай: ~~It might possibly perhaps suggest~~ — одного-двух средств достаточно.
> Сильные слова (prove, always, never, all) используй только с очень сильными доказательствами.`,
ex:[
['Choose the most academic version:',['This proves that video games cause violence.','This suggests that video games may contribute to aggressive behaviour.','Video games definitely make kids violent.'],1,'Осторожный глагол suggest + модальный may.'],
['The results ___ that the treatment is effective, although further trials are needed.',['prove','indicate','show clearly'],1,'indicate — осторожнее, чем prove, подходит к «further trials are needed».'],
['Older adults ___ to be more sceptical of online news.',['tend','are always','must'],0,'tend to — смягчённое обобщение.'],
['It ___ be argued that the policy was premature.',['could','must','will'],0,'It could be argued that …'],
['There appears ___ a link between noise and stress.',['being','to be','is'],1,'There appears to be …'],
['Which is over-hedged (too many softeners)?',['This may suggest a link.','This might possibly perhaps suggest a potential link.','This is likely to reduce costs.'],1,'Слишком много смягчителей подряд делает текст слабым.'],
]},
{id:'relative',t:'Relative clauses',ru:'Придаточные: which / that / whom / whose',lv:'B2–C1',lesson:`
## Defining (ограничительные) — без запятых
- *The students **who/that** failed the test were retested.* (только те, кто провалил)
## Non-defining (дополнительная информация) — с запятыми, **никогда не that**
- *The study, **which** was published in 2020, …*
- ~~The study, that was published…~~ ✗
## Формальный стиль
- Предлог перед which/whom: *the extent **to which**, the context **in which**, the people **with whom** …*
- **whose** — для людей и вещей: *a country **whose** economy depends on oil*.
- **which** может относиться ко всему предложению: *Prices rose, **which** reduced demand.*
## Сокращение придаточных
- *the data **collected** in 2020* (= which were collected), *students **living** abroad* (= who live).`,
ex:[
['The survey, ___ was conducted online, had 2,000 respondents.',['that','which','what'],1,'Non-defining с запятыми — только which.'],
['This essay examines the extent ___ technology has changed education.',['which','to which','that'],1,'the extent to which — формальная конструкция.'],
['Finland is a country ___ education system is often praised.',['which','whose','that its'],1,'whose — принадлежность (чья система).'],
['Unemployment rose sharply, ___ led to social unrest.',['that','what','which'],2,'which относится ко всему предложению.'],
['The researchers ___ the study was carried out declined to comment.',['by whom','by which','who'],0,'by whom — формально, для людей.'],
['The data ___ in the second phase were incomplete.',['collecting','collected','were collected'],1,'Сокращённое пассивное придаточное: (which were) collected.'],
]},
{id:'nominal',t:'Nominalisation',ru:'Номинализация: глагол → существительное',lv:'C1',lesson:`
Академический английский — **«именной»**: действия часто выражаются существительными. Это делает текст плотнее и объективнее.
| Разговорно (глагол) | Академично (существительное) |
| Prices increased, so people bought less. | The **increase** in prices led to a **reduction** in consumption. |
| We analysed the data and found … | **Analysis** of the data revealed … |
| If the government invests more … | Greater government **investment** … |
| Because people moved to cities … | **Urbanisation** / the **migration** of people to cities … |
- Модель: **the + noun + of + noun**: *the implementation of the policy*.
- Типичные суффиксы: -tion, -ment, -ance/-ence, -ity, -al (*approval, refusal*).
> Не превращай всё в существительные — 2–3 номинализации в предложении уже много.`,
ex:[
['The government decided to ___ (expand → noun) the programme, which was welcomed.',['expanding','the expansion of','expand of'],1,'The decision… / the expansion of the programme.'],
['Choose the most academic version:',['Because prices went up, people bought less.','The rise in prices resulted in a decline in consumption.','Prices went up a lot so people stopped buying.'],1,'Номинализация: the rise in…, a decline in…'],
['The ___ of new technology has transformed agriculture.',['introduce','introducing of','introduction'],2,'the introduction of …'],
['Noun form of "reduce":',['reducement','reduction','reducing'],1,'reduce → reduction.'],
['Noun form of "approve":',['approval','approvement','approvance'],0,'approve → approval.'],
['___ of the data revealed three main themes.',['Analysing','Analysis','Analyse'],1,'Analysis of the data revealed …'],
]},
{id:'conditionals',t:'Conditionals & formal alternatives',ru:'Условные предложения и формальные замены if',lv:'C1',lesson:`
- **Zero / first** для научных закономерностей и прогнозов: *If temperatures **rise**, ice **melts**. If this trend **continues**, costs **will** double.*
- **Second** — гипотетические рекомендации: *If governments **invested** more, outcomes **would** improve.*
- **Third** — анализ прошлого: *Had the bank **been** regulated, the crisis **might have been** avoided.*
## Формальные замены if
- **provided / providing that**, **as long as** — при условии что
- **unless** = if … not
- **in the event of** + noun, **should** + subject (инверсия): *Should the results be confirmed, …*
- **Were** + subject + to: *Were the policy to fail, …*
- **Otherwise** — иначе`,
ex:[
['The scheme will succeed ___ adequate funding is provided.',['unless','provided that','otherwise'],1,'provided that = при условии что.'],
['___ the results be confirmed, the treatment could be widely adopted.',['Should','Would','If'],0,'Инверсия Should + subject = If the results are confirmed.'],
['Had the warnings been heeded, the disaster ___ avoided.',['would be','might have been','will be'],1,'Third conditional с инверсией Had …'],
['Costs will continue to rise ___ action is taken.',['unless','provided','if'],0,'unless = if no action is taken.'],
['___ the government to raise taxes, consumer spending would fall.',['If','Were','Should'],1,'Were + subject + to-infinitive.'],
['If temperatures ___ above 0°C, ice melts.',['will rise','rise','would rise'],1,'Zero conditional — научный факт.'],
]},
{id:'inversion',t:'Inversion for emphasis',ru:'Инверсия для эмфазы',lv:'C1',lesson:`
После отрицательных/ограничительных выражений в начале предложения — **порядок как в вопросе** (вспомогательный глагол + подлежащее).
- **Not only** does X …, **but** (also) …: *Not only **does** pollution harm health, but it also reduces productivity.*
- **Rarely / Seldom / Never** has …: *Rarely **has** a policy been so controversial.*
- **Only by / Only when / Only if**: *Only by cooperating **can** nations tackle climate change.*
- **Under no circumstances / In no way** should …
- **Little** did they realise …
- **No sooner** had … **than** …; **Hardly** had … **when** …
> Используй 1–2 раза за эссе — это показатель уровня C1, но злоупотребление звучит театрально.`,
ex:[
['Not only ___ the policy expensive, but it is also ineffective.',['the policy is','is','does'],1,'Not only + is + subject.'],
['Only by investing in education ___ reduce inequality.',['we can','can we','we could'],1,'Only by … + инверсия can we.'],
['Rarely ___ such a dramatic shift in public opinion.',['we have seen','have we seen','we saw'],1,'Rarely + have we seen.'],
['Under no circumstances ___ personal data be shared without consent.',['should','it should','must not'],0,'Under no circumstances should …'],
['No sooner had the law been passed ___ protests began.',['when','than','that'],1,'No sooner … than.'],
['Little ___ that their research would change the field.',['they knew','did they know','knew they'],1,'Little did they know …'],
]},
{id:'participle',t:'Participle clauses',ru:'Причастные обороты (и «висячие» ошибки)',lv:'C1',lesson:`
Сокращают текст и связывают идеи.
- **-ing** (активное, одновременное): ***Using** a mixed-methods approach, the study explores …*
- **-ed** (пассивное): ***Published** in 2019, the report caused controversy.*
- **Having + V3** (действие раньше): ***Having analysed** the data, the team drew three conclusions.*
## Главная ловушка — dangling modifier
Подлежащее главного предложения должно быть тем, кто выполняет действие оборота.
- ~~Having analysed the data, **three conclusions** were drawn.~~ (выводы не анализировали!)
- ✓ *Having analysed the data, **the researchers** drew three conclusions.*`,
ex:[
['___ in 1998, the treaty aimed to reduce emissions.',['Signing','Signed','Having signing'],1,'Договор подписали (пассив) → Signed.'],
['___ the interviews, the researchers coded the transcripts.',['Having completed','Completed','Being completed'],0,'Сначала завершили интервью → Having completed.'],
['Which sentence is correct?',['Having read the report, the conclusions seemed weak.','Having read the report, I found the conclusions weak.'],1,'Читал «я», а не «выводы» — иначе dangling modifier.'],
['___ a sample of 300 adults, the study examines attitudes to AI.',['Use','Using','Used'],1,'Исследование использует (актив) → Using.'],
['Students ___ abroad often experience culture shock.',['studied','studying','who studying'],1,'Сокращённое придаточное: (who are) studying.'],
['The figures ___ in Table 2 show a clear pattern.',['presenting','presented','are presented'],1,'Цифры представлены (пассив) → presented.'],
]},
{id:'linking',t:'Linking words & punctuation',ru:'Связки и пунктуация',lv:'B2–C1',lesson:`
## Типы связок — разная пунктуация!
| Тип | Примеры | Пунктуация |
| Наречия (sentence adverbs) | However, Therefore, Moreover, Consequently, Nevertheless | **. However,** или **; however,** |
| Союзы (coordinating) | but, and, so, yet | **, but** |
| Подчинительные союзы | although, whereas, while, because, since | *Although X, Y.* / *Y although X.* |
| Предлоги + noun/-ing | despite, due to, because of, in spite of | *Despite **the cost**,* (не clause!) |
## Comma splice — частая ошибка
- ~~The results were clear, however they were not significant.~~
- ✓ *The results were clear; **however,** they were not significant.*
- ✓ *The results were clear. **However,** they were not significant.*
## Despite vs Although
- *Despite **the high cost**, …* / *Despite **being** expensive, …* / *Despite **the fact that** it is expensive, …*
- *Although **it is** expensive, …*`,
ex:[
['The method is cheap; ___, it is not very accurate.',['however','although','despite'],0,'; however, — наречие после точки с запятой.'],
['___ the high cost, the project was approved.',['Although','Despite','However'],1,'Despite + существительное.'],
['___ the sample was small, the results were significant.',['Despite','Although','In spite of'],1,'Although + полное предложение.'],
['Which is punctuated correctly?',['Costs rose, therefore profits fell.','Costs rose; therefore, profits fell.','Costs rose therefore, profits fell.'],1,'Наречие therefore между двумя предложениями: ; therefore,'],
['Funding was cut. ___, several schools closed.',['Because','Consequently','Due to'],1,'Consequently, — результат, отдельное предложение.'],
['The delay was ___ technical problems.',['because','due to','therefore'],1,'due to + существительное.'],
]},
{id:'parallel',t:'Parallel structure',ru:'Параллельные конструкции',lv:'B2–C1',lesson:`
Элементы списка или сравнения должны быть **в одной грамматической форме**.
- ~~The aim is to reduce costs, improving quality and the expansion of access.~~
- ✓ *The aim is to **reduce** costs, **improve** quality and **expand** access.*
- С парными союзами: **both … and, either … or, not only … but also** — после каждой части одинаковая форма: *not only **in Europe** but also **in Asia***.
- В сравнениях: ~~The salary of doctors is higher than nurses.~~ → *than **that of** nurses* / *than nurses' salaries*.`,
ex:[
['The programme aims to improve literacy, reduce dropout rates and ___ parental involvement.',['increasing','increase','the increase of'],1,'to improve…, reduce… and increase… — одинаковые инфинитивы.'],
['The policy was criticised not only by economists but also ___.',['politicians','by politicians','politicians were critical'],1,'not only by X but also by Y.'],
['The cost of living in London is higher than ___ in Manchester.',['Manchester','that','those'],1,'Сравниваем cost с cost → that (in Manchester).'],
['Which sentence is parallel?',['Students prefer studying at home and to work in groups.','Students prefer studying at home and working in groups.'],1,'studying … and working — одинаковые -ing.'],
['The report is both detailed and ___.',['it is accurate','accurate','accuracy'],1,'both + adj and + adj.'],
['Effective teachers are patient, creative, and ___.',['they have knowledge','knowledgeable','knowledge'],1,'Три прилагательных подряд.'],
]},
{id:'cleft',t:'Cleft sentences & emphasis',ru:'Расщеплённые предложения для эмфазы',lv:'C1',lesson:`
Позволяют выделить главное — полезно в тезисе и выводе.
- **It is/was … that/who …**: *It is **the lack of funding** that explains the failure.*
- **What … is/was …**: *What the data **show** is a clear decline.*
- **The reason why … is that …**: *The reason why the project failed **is that** it lacked support.*
- **All (that) … is …**: *All that is required is political will.*
- ~~The reason is because …~~ → **The reason is that …**`,
ex:[
['It is the cost of housing ___ drives young people out of cities.',['what','that','which is'],1,'It is X that …'],
['___ the evidence suggests is that the policy has failed.',['That','What','Which'],1,'What … is …'],
['The reason the scheme failed is ___ it was poorly funded.',['because','that','why'],1,'The reason is that … (не because).'],
['It was not until 2010 ___ the law was changed.',['when','that','which'],1,'It was not until … that …'],
['What is needed ___ a long-term strategy.',['are','is','being'],1,'What … is …'],
['All that remains ___ to test the model on new data.',['is','are','be'],0,'All that remains is …'],
]},
{id:'preps',t:'Dependent prepositions',ru:'Предлоги после слов',lv:'B2–C1',lesson:`
Предлоги не переводятся с русского дословно — их надо запоминать вместе со словом.
| Слово | Предлог | Пример |
| impact / effect / influence | **on** | the impact **on** health |
| focus / emphasis / reliance | **on** | an emphasis **on** accuracy |
| increase / decrease / rise | **in** (что растёт) / **of** (на сколько) | an increase **in** sales **of** 5% |
| result | **in** (вызывать) / **from** (следовать из) | Stress results **in** illness. Illness results **from** stress. |
| consist / composed | **of** | consist **of** three parts |
| contribute / lead / attribute | **to** | contribute **to**, lead **to** |
| depend / rely / based | **on** | based **on** data |
| differ | **from** | differ **from** |
| responsible | **for** | responsible **for** |
| access / approach / solution / key | **to** | access **to** education, a solution **to** |
| comply | **with** | comply **with** regulations |`,
ex:[
['Social media has a strong influence ___ young people.',['to','on','for'],1,'influence on.'],
['There was a 10% increase ___ the number of applications.',['of','in','on'],1,'increase in (что растёт).'],
['Poor diet can result ___ serious health problems.',['from','to','in'],2,'result in = вызывать.'],
['The committee consists ___ twelve members.',['from','in','of'],2,'consist of.'],
['Many families lack access ___ clean water.',['for','to','of'],1,'access to.'],
['There is no simple solution ___ this problem.',['of','for','to'],2,'a solution to.'],
]},
{id:'quant',t:'Comparatives & quantifiers',ru:'Сравнения и количество',lv:'B2',lesson:`
- **fewer** + исчисляемые, **less** + неисчисляемые: *fewer students, less funding*.
- **the number of** (исчисл.) vs **the amount of** (неисчисл.): *the number of cars, the amount of pollution*.
- **The more …, the more …**: *The more people use public transport, the less congestion there is.*
- Сравнение с усилением: **considerably / significantly / substantially** higher; **slightly** lower.
- **twice as … as**, **three times higher than**.
- **a large / significant proportion of**, **the vast majority of**.`,
ex:[
['___ students are choosing to study humanities.',['Less','Fewer','Little'],1,'students — исчисляемое → fewer.'],
['The ___ of plastic waste has doubled.',['number','amount','many'],1,'waste — неисчисляемое → amount.'],
['The more we invest in education, ___ the economy will grow.',['more','the more','the most'],1,'The more…, the more…'],
['Costs were ___ higher than expected.',['very','significantly','much more'],1,'significantly higher — академическое усиление.'],
['Women earned ___ less than men.',['considerably','very','too'],0,'considerably less.'],
['The ___ of respondents agreed.',['vast majority','big part','most part'],0,'the vast majority of.'],
]},
];
