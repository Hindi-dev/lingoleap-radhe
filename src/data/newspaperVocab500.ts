export interface NewspaperCsvWord {
  id: string;
  category: string;
  word: string;
  englishMeaning: string;
  hindiMeaning: string;
  cefrLevel: 'A2' | 'B1' | 'B2' | 'C1';
}

const RAW_CSV = `1,"Governance, Policy & Administration",Abeyance,temporary suspension,आस्थगन / अस्थायी रोक,C1
2,"Governance, Policy & Administration",Abrogate,repeal or abolish formally,निरस्त करना / रद्द करना,C1
3,"Governance, Policy & Administration",Accountability,responsibility for actions,जवाबदेही,B2
4,"Governance, Policy & Administration",Adjudicate,make a formal judgment,अधिनिर्णय करना / न्यायिक निर्णय देना,C1
5,"Governance, Policy & Administration",Administration,management of public affairs,प्रशासन,B1
6,"Governance, Policy & Administration",Affidavit,written statement under oath,शपथ-पत्र / हलफनामा,B2
7,"Governance, Policy & Administration",Allocation,distribution of resources,आवंटन,B2
8,"Governance, Policy & Administration",Amendment,formal change to a law,संशोधन,B2
9,"Governance, Policy & Administration",Anomaly,something deviating from standard,विसंगति / असमानता,C1
10,"Governance, Policy & Administration",Apex,highest level or body,शीर्ष / सर्वोच्च,B2
11,"Governance, Policy & Administration",Arbitrary,"based on whim, not reason",मनमाना / स्वेच्छाचारी,C1
12,"Governance, Policy & Administration",Assent,official approval,सहमति / स्वीकृति,C1
13,"Governance, Policy & Administration",Autonomy,self-governance,स्वायत्तता,B2
14,"Governance, Policy & Administration",Bifurcate,divide into two branches,द्विविभाजित करना / दो भागों में बाँटना,C1
15,"Governance, Policy & Administration",Bureaucracy,administrative system of officials,नौकरशाही / दफ़्तरशाही,B2
16,"Governance, Policy & Administration",Caveat,warning or condition,चेतावनी / शर्त,C1
17,"Governance, Policy & Administration",Centralisation,concentrating power centrally,केंद्रीकरण,B2
18,"Governance, Policy & Administration",Coalition,alliance of parties/groups,गठबंधन,B2
19,"Governance, Policy & Administration",Compliance,following rules or standards,अनुपालन,B2
20,"Governance, Policy & Administration",Consensus,general agreement,आम सहमति / सर्वसम्मति,B2
21,"Governance, Policy & Administration",Constitutional,permitted by a constitution,संवैधानिक,B2
22,"Governance, Policy & Administration",Decentralisation,delegating power locally,विकेंद्रीकरण,B2
23,"Governance, Policy & Administration",Deferral,postponement,स्थगन / टालना,C1
24,"Governance, Policy & Administration",Delegation,assigning authority,प्रत्यायोजन / प्रतिनिधिमंडल,B2
25,"Governance, Policy & Administration",Directive,official instruction,निदेश / आधिकारिक आदेश,B2
26,"Governance, Policy & Administration",Discretion,freedom to decide,विवेकाधिकार,C1
27,"Governance, Policy & Administration",Enactment,passing of a law,अधिनियमन / कानून बनाना,C1
28,"Governance, Policy & Administration",Federalism,division of power between centre and states,संघवाद,C1
29,"Governance, Policy & Administration",Governance,act of governing,शासन / अभिशासन,B2
30,"Governance, Policy & Administration",Grievance,official complaint,शिकायत / परिवेदना,B2
31,"Governance, Policy & Administration",Implementation,putting a plan into effect,कार्यान्वयन / क्रियान्वयन,B2
32,"Governance, Policy & Administration",Incentive,motivating benefit,प्रोत्साहन,B2
33,"Governance, Policy & Administration",Incumbent,current holder of office,पदधारी / वर्तमान पदाधिकारी,C1
34,"Governance, Policy & Administration",Jurisdiction,area of legal authority,अधिकार-क्षेत्र / क्षेत्राधिकार,C1
35,"Governance, Policy & Administration",Legislation,laws enacted by a body,विधायन / कानून,B2
36,"Governance, Policy & Administration",Mandate,official order or authority,जनादेश / अधिदेश,B2
37,"Governance, Policy & Administration",Mechanism,established process,तंत्र / प्रणाली,B2
38,"Governance, Policy & Administration",Moratorium,temporary ban or pause,रोक / स्थगन आदेश,C1
39,"Governance, Policy & Administration",Norm,accepted standard,मानदंड / नियम,B2
40,"Governance, Policy & Administration",Notification,formal public announcement,अधिसूचना,B1
41,"Governance, Policy & Administration",Ordinance,authoritative order/temporary law,अध्यादेश,C1
42,"Governance, Policy & Administration",Oversight,supervision (or an accidental miss),निगरानी / चूक,B2
43,"Governance, Policy & Administration",Policy,course of action adopted by government,नीति,B1
44,"Governance, Policy & Administration",Proviso,attached condition,परंतुक / शर्त,C1
45,"Governance, Policy & Administration",Ratify,formally approve,पुष्टि करना / अनुसमर्थन करना,C1
46,"Governance, Policy & Administration",Redressal,remedy for a grievance,निवारण,C1
47,"Governance, Policy & Administration",Regulation,rule maintained by authority,विनियम / नियम,B2
48,"Governance, Policy & Administration",Resolution,formal decision passed by a body,प्रस्ताव / संकल्प,B2
49,"Governance, Policy & Administration",Stakeholder,party with an interest,हितधारक,B2
50,"Governance, Policy & Administration",Transparency,openness and accountability,पारदर्शिता,B2
51,"Law, Courts & Crime",Acquittal,formal clearing of charges,दोषमुक्ति / बरी किया जाना,C1
52,"Law, Courts & Crime",Adjourn,suspend a proceeding temporarily,स्थगित करना,B2
53,"Law, Courts & Crime",Allegation,unproved accusation,आरोप,B2
54,"Law, Courts & Crime",Amicus curiae,impartial court adviser,न्याय मित्र,C1
55,"Law, Courts & Crime",Appeal,request to review a ruling,अपील / पुनर्विचार याचिका,B1
56,"Law, Courts & Crime",Arraign,call before court to answer charges,दोषारोपण करना / न्यायालय में पेश करना,C1
57,"Law, Courts & Crime",Bail,temporary release pending trial,जमानत,B1
58,"Law, Courts & Crime",Bench,judges hearing a case,पीठ / न्यायपीठ,B2
59,"Law, Courts & Crime",Breach,violation of law or agreement,उल्लंघन,B2
60,"Law, Courts & Crime",Chargesheet,formal police report of charges,आरोप-पत्र,B2
61,"Law, Courts & Crime",Cognisance,judicial notice of an offence,संज्ञान,C1
62,"Law, Courts & Crime",Collusion,secret illegal cooperation,मिलीभगत / साँठ-गाँठ,C1
63,"Law, Courts & Crime",Contempt,disrespect of court authority,अवमानना,B2
64,"Law, Courts & Crime",Contravene,violate a rule or law,उल्लंघन करना,C1
65,"Law, Courts & Crime",Conviction,formal finding of guilt,दोषसिद्धि,B2
66,"Law, Courts & Crime",Custody,legal detention,हिरासत / अभिरक्षा,B2
67,"Law, Courts & Crime",Defamation,damaging someone's reputation,मानहानि,B2
68,"Law, Courts & Crime",Defendant,party accused or sued,प्रतिवादी / अभियुक्त,B2
69,"Law, Courts & Crime",Deterrent,something discouraging crime,निवारक / डराने वाला उपाय,C1
70,"Law, Courts & Crime",Due process,fair legal procedure,उचित कानूनी प्रक्रिया,B2
71,"Law, Courts & Crime",Embezzlement,theft of entrusted funds,गबन,C1
72,"Law, Courts & Crime",Evidence,proof presented in court,साक्ष्य / सबूत,B1
73,"Law, Courts & Crime",Extradition,handing over a fugitive,प्रत्यर्पण,C1
74,"Law, Courts & Crime",Forgery,illegal copying of documents,जालसाजी / कूट रचना,B2
75,"Law, Courts & Crime",Fraud,wrongful deception for gain,धोखाधड़ी,B1
76,"Law, Courts & Crime",Habeas corpus,writ against unlawful detention,बंदी प्रत्यक्षीकरण,C1
77,"Law, Courts & Crime",Heinous,extremely wicked or shocking,जघन्य / घोर,C1
78,"Law, Courts & Crime",Indict,formally charge with a crime,अभियोग लगाना,C1
79,"Law, Courts & Crime",Injunction,court order to stop an action,निषेधाज्ञा / स्थगन आदेश,C1
80,"Law, Courts & Crime",Interim,"temporary, in the meantime",अंतरिम / अस्थायी,B2
81,"Law, Courts & Crime",Litigation,process of taking legal action,मुकदमेबाजी,B2
82,"Law, Courts & Crime",Mala fide,in bad faith,दुर्भावनापूर्ण,C1
83,"Law, Courts & Crime",Negligence,failure to take proper care,लापरवाही,B2
84,"Law, Courts & Crime",Pardon,official forgiveness of punishment,क्षमादान,B2
85,"Law, Courts & Crime",Perjury,lying under oath,झूठी गवाही,C1
86,"Law, Courts & Crime",Petition,formal written request to court,याचिका,B2
87,"Law, Courts & Crime",Plaintiff,person bringing a lawsuit,वादी / फरियादी,B2
88,"Law, Courts & Crime",Precedent,earlier ruling used as a guide,मिसाल / पूर्व निर्णय,C1
89,"Law, Courts & Crime",Prima facie,at first sight,प्रथम दृष्टया,C1
90,"Law, Courts & Crime",Probe,official investigation,जाँच,B2
91,"Law, Courts & Crime",Prosecution,side bringing criminal charges,अभियोजन पक्ष,B2
92,"Law, Courts & Crime",Quash,cancel officially,रद्द करना / निरस्त करना,C1
93,"Law, Courts & Crime",Remand,send back to custody,रिमांड / वापस हिरासत में भेजना,B2
94,"Law, Courts & Crime",Reprieve,temporary cancellation of punishment,दंडविराम / राहत,C1
95,"Law, Courts & Crime",Sanction,penalty (or official approval),प्रतिबंध / मंजूरी,B2
96,"Law, Courts & Crime",Sentence,punishment ordered by court,सजा / दंड,B1
97,"Law, Courts & Crime",Stay,temporary halt ordered by court,रोक / स्थगन,B1
98,"Law, Courts & Crime",Sub judice,under judicial consideration,न्यायाधीन / विचाराधीन,C1
99,"Law, Courts & Crime",Summons,order to appear in court,समन / बुलावा आदेश,B2
100,"Law, Courts & Crime",Verdict,formal decision of a court,फैसला / निर्णय,B2
101,"Economy, Business & Finance",Acquisition,buying one company by another,अधिग्रहण,B2
102,"Economy, Business & Finance",Allocation,budgeted assignment of funds,आवंटन,B2
103,"Economy, Business & Finance",Appreciation,rise in value,मूल्यवृद्धि,B2
104,"Economy, Business & Finance",Austerity,strict economic spending cuts,मितव्ययिता / कठोर आर्थिक संयम,C1
105,"Economy, Business & Finance",Bailout,financial rescue,वित्तीय राहत पैकेज,B2
106,"Economy, Business & Finance",Benchmark,standard for comparison,मानक / मानदंड,B2
107,"Economy, Business & Finance",Boom,period of rapid growth,तेज़ी / उछाल,B1
108,"Economy, Business & Finance",Capital,financial assets or wealth,पूँजी,B1
109,"Economy, Business & Finance",Commodity,raw material or primary product,वस्तु / जिंस,B2
110,"Economy, Business & Finance",Conglomerate,large multi-industry corporation,व्यावसायिक समूह,C1
111,"Economy, Business & Finance",Consolidation,combining smaller entities,समेकन / एकीकरण,B2
112,"Economy, Business & Finance",Contraction,shrinking of the economy,संकुचन / सिकुड़न,B2
113,"Economy, Business & Finance",Creditor,entity owed money,लेनदार / ऋणदाता,B2
114,"Economy, Business & Finance",Default,failure to repay debt,चूक / भुगतान न कर पाना,B2
115,"Economy, Business & Finance",Deficit,shortfall of revenue vs. spending,घाटा,B2
116,"Economy, Business & Finance",Deflation,general fall in prices,अपस्फीति / मूल्य गिरावट,C1
117,"Economy, Business & Finance",Depreciation,fall in asset/currency value,मूल्यह्रास,B2
118,"Economy, Business & Finance",Deregulation,removing state controls,विनियमन मुक्ति,C1
119,"Economy, Business & Finance",Disinvestment,selling government equity,विनिवेश,C1
120,"Economy, Business & Finance",Dividend,share of profits paid to shareholders,लाभांश,B2
121,"Economy, Business & Finance",Downturn,decline in economic activity,मंदी / गिरावट,B2
122,"Economy, Business & Finance",Equity,ownership value in a company,हिस्सेदारी / समता,B2
123,"Economy, Business & Finance",Fiscal,relating to government revenue/spending,राजकोषीय / वित्तीय,B2
124,"Economy, Business & Finance",Fluctuation,irregular rise and fall,उतार-चढ़ाव,B2
125,"Economy, Business & Finance",Forecast,projected estimate,पूर्वानुमान,B1
126,"Economy, Business & Finance",Inflation,general rise in price levels,महँगाई / मुद्रास्फीति,B2
127,"Economy, Business & Finance",Insolvency,inability to pay debts,दिवालियापन,C1
128,"Economy, Business & Finance",Levy,impose or collect a tax/fee,कर लगाना / वसूलना,B2
129,"Economy, Business & Finance",Liquidity,ease of converting assets to cash,तरलता / नकदी उपलब्धता,C1
130,"Economy, Business & Finance",Macroeconomic,concerning the overall economy,समष्टि-आर्थिक,C1
131,"Economy, Business & Finance",Merger,combining two companies,विलय,B2
132,"Economy, Business & Finance",Monetary,relating to money supply/interest rates,मौद्रिक,B2
133,"Economy, Business & Finance",Monopoly,exclusive market control,एकाधिकार,B2
134,"Economy, Business & Finance",Outlay,amount of money spent,परिव्यय / कुल खर्च,B2
135,"Economy, Business & Finance",Overhaul,thorough restructuring,कायापलट / पुनर्गठन,B2
136,"Economy, Business & Finance",Procurement,purchasing goods or services,खरीद / प्रापण,B2
137,"Economy, Business & Finance",Productivity,output per unit of input,उत्पादकता,B2
138,"Economy, Business & Finance",Projection,future financial estimate,अनुमान / प्रक्षेपण,B2
139,"Economy, Business & Finance",Recession,prolonged economic decline,आर्थिक मंदी,B2
140,"Economy, Business & Finance",Remittance,"money sent, often from abroad",प्रेषित धन / रेमिटेंस,B2
141,"Economy, Business & Finance",Repo rate,central bank lending rate,रेपो दर,B2
142,"Economy, Business & Finance",Revenue,total income generated,राजस्व / आय,B1
143,"Economy, Business & Finance",Sanction,trade or financial restriction,आर्थिक प्रतिबंध,B2
144,"Economy, Business & Finance",Slump,sudden sharp fall,भारी गिरावट,B2
145,"Economy, Business & Finance",Stagflation,inflation with stagnant growth,मंदी के साथ महँगाई,C1
146,"Economy, Business & Finance",Stimulus,measures to boost the economy,प्रोत्साहन पैकेज,B2
147,"Economy, Business & Finance",Subsidy,government financial support,सब्सीडी / आर्थिक सहायता,B1
148,"Economy, Business & Finance",Surplus,excess of income over spending,अधिशेष / अतिरिक्त,B2
149,"Economy, Business & Finance",Tariff,tax on imports/exports,शुल्क / आयात-निर्यात कर,B2
150,"Economy, Business & Finance",Volatility,"rapid, unpredictable change",अस्थिरता / उतार-चढ़ाव,C1
151,"Politics, Elections & Diplomacy",Alliance,formal union of parties/nations,गठबंधन / संधि,B1
152,"Politics, Elections & Diplomacy",Ambivalent,having mixed feelings,असमंजसपूर्ण / दुविधाग्रस्त,C1
153,"Politics, Elections & Diplomacy",Armistice,temporary truce,युद्धविराम,C1
154,"Politics, Elections & Diplomacy",Bilateral,involving two countries,द्विपक्षीय,B2
155,"Politics, Elections & Diplomacy",Bipartisan,supported by two rival parties,द्विदलीय,C1
156,"Politics, Elections & Diplomacy",Boycott,organised refusal to participate,बहिष्कार,B1
157,"Politics, Elections & Diplomacy",Campaign,organised effort to win support,अभियान,B1
158,"Politics, Elections & Diplomacy",Canvass,solicit votes or opinions,वोट माँगना / प्रचार करना,B2
159,"Politics, Elections & Diplomacy",Caucus,closed group meeting of members,गुट बैठक / विचार-मंच,C1
160,"Politics, Elections & Diplomacy",Ceasefire,agreed halt in fighting,संघर्षविराम,B2
161,"Politics, Elections & Diplomacy",Clout,political influence or power,प्रभाव / दबदबा,B2
162,"Politics, Elections & Diplomacy",Constituency,electoral district,निर्वाचन क्षेत्र,B2
163,"Politics, Elections & Diplomacy",Coup,sudden seizure of power,तख्तापलट,B2
164,"Politics, Elections & Diplomacy",Deadlock,complete standstill,गतिरोध,B2
165,"Politics, Elections & Diplomacy",Defect,switch political allegiance,दलबदल करना,B2
166,"Politics, Elections & Diplomacy",Diplomacy,managing international relations,कूटनीति,B2
167,"Politics, Elections & Diplomacy",Dissent,disagreement with official view,असहमति,B2
168,"Politics, Elections & Diplomacy",Dissident,person opposing official policy,असंतुष्ट / विरोधी,C1
169,"Politics, Elections & Diplomacy",Electorate,all eligible voters,मतदाता वर्ग,B2
170,"Politics, Elections & Diplomacy",Embargo,official ban on trade,व्यापारिक प्रतिबंध,C1
171,"Politics, Elections & Diplomacy",Envoy,diplomatic representative,दूत / राजनयिक,B2
172,"Politics, Elections & Diplomacy",Faction,small dissenting group,गुट / धड़ा,B2
173,"Politics, Elections & Diplomacy",Foreign policy,a nation's external strategy,विदेश नीति,B1
174,"Politics, Elections & Diplomacy",Geopolitics,geography's influence on politics,भू-राजनीति,C1
175,"Politics, Elections & Diplomacy",Hegemony,dominant leadership over others,वर्चस्व / आधिपत्य,C1
176,"Politics, Elections & Diplomacy",Ideology,system of political beliefs,विचारधारा,B2
177,"Politics, Elections & Diplomacy",Impasse,deadlock with no progress,गतिरोध / बंद गली,C1
178,"Politics, Elections & Diplomacy",Inaugurate,formally begin a term or project,उद्घाटन करना,B1
179,"Politics, Elections & Diplomacy",Insurgency,armed rebellion against authority,उग्रवाद / विद्रोह,C1
180,"Politics, Elections & Diplomacy",Lame duck,"outgoing, weakened officeholder",प्रभावहीन निवर्तमान नेता,C1
181,"Politics, Elections & Diplomacy",Manifesto,public policy statement of a party,घोषणापत्र,B2
182,"Politics, Elections & Diplomacy",Mediate,help settle a dispute,मध्यस्थता करना,B2
183,"Politics, Elections & Diplomacy",Multilateral,involving several countries,बहुपक्षीय,B2
184,"Politics, Elections & Diplomacy",Nomination,formal proposal of a candidate,नामांकन,B1
185,"Politics, Elections & Diplomacy",Partisan,strongly biased toward a party,पक्षपातपूर्ण,C1
186,"Politics, Elections & Diplomacy",Plebiscite,direct popular vote on an issue,जनमत संग्रह,C1
187,"Politics, Elections & Diplomacy",Polarisation,sharp division into opposing camps,ध्रुवीकरण,C1
188,"Politics, Elections & Diplomacy",Populism,appealing to ordinary people vs. elites,लोकलुभावनवाद,C1
189,"Politics, Elections & Diplomacy",Protocol,official diplomatic procedure,प्रोटोकॉल / शिष्टाचार नियम,B2
190,"Politics, Elections & Diplomacy",Rapprochement,restoring cordial relations,मेल-मिलाप / संबंध सुधार,C1
191,"Politics, Elections & Diplomacy",Referendum,public vote on a specific proposal,जनमत संग्रह,B2
192,"Politics, Elections & Diplomacy",Regime,governing system or administration,शासन व्यवस्था,B2
193,"Politics, Elections & Diplomacy",Rhetoric,persuasive (often empty) speech,बयानबाजी / वाक्पटुता,C1
194,"Politics, Elections & Diplomacy",Sovereignty,supreme independent authority,संप्रभुता,B2
195,"Politics, Elections & Diplomacy",Stalemate,situation with no winner,गतिरोध,B2
196,"Politics, Elections & Diplomacy",Summit,high-level leaders' meeting,शिखर सम्मेलन,B1
197,"Politics, Elections & Diplomacy",Treaty,formal international agreement,संधि,B2
198,"Politics, Elections & Diplomacy",Turnout,percentage of voters participating,मतदान प्रतिशत / उपस्थिति,B2
199,"Politics, Elections & Diplomacy",Unilateral,done by one side alone,एकतरफा,B2
200,"Politics, Elections & Diplomacy",Veto,power to reject a decision,वीटो / निषेधाधिकार,B2
201,Editorial Verbs & Action Words,Abate,become less intense,कम होना / शांत होना,C1
202,Editorial Verbs & Action Words,Accelerate,speed up,तेज़ी लाना,B2
203,Editorial Verbs & Action Words,Acknowledge,admit or recognise,स्वीकार करना,B2
204,Editorial Verbs & Action Words,Advocate,publicly support,समर्थन करना / वकालत करना,B2
205,Editorial Verbs & Action Words,Aggravate,make worse,और बिगाड़ना / बढ़ाना,C1
206,Editorial Verbs & Action Words,Alleviate,lessen pain or burden,कम करना / राहत देना,C1
207,Editorial Verbs & Action Words,Amplify,make louder or stronger,बढ़ाना / विस्तार देना,B2
208,Editorial Verbs & Action Words,Articulate,express clearly,स्पष्ट रूप से व्यक्त करना,C1
209,Editorial Verbs & Action Words,Assert,state firmly,दृढ़ता से कहना,B2
210,Editorial Verbs & Action Words,Augment,add to or increase,वृद्धि करना / बढ़ाना,C1
211,Editorial Verbs & Action Words,Bolster,strengthen or support,मजबूत करना / सहारा देना,C1
212,Editorial Verbs & Action Words,Circumvent,find a way around,दरकिनार करना / बचना,C1
213,Editorial Verbs & Action Words,Cite,quote as evidence,हवाला देना / उद्धृत करना,B2
214,Editorial Verbs & Action Words,Coerce,force someone to act,मजबूर करना / बाध्य करना,C1
215,Editorial Verbs & Action Words,Commend,praise formally,सराहना करना,B2
216,Editorial Verbs & Action Words,Concede,admit something is true,मान लेना / स्वीकार करना,B2
217,Editorial Verbs & Action Words,Condemn,express strong disapproval,निंदा करना,B2
218,Editorial Verbs & Action Words,Consolidate,make stronger or more solid,मजबूत करना / एकजुट करना,B2
219,Editorial Verbs & Action Words,Curb,restrain or limit,अंकुश लगाना / रोकना,B2
220,Editorial Verbs & Action Words,Curtail,reduce or impose restrictions on,कटौती करना / घटाना,C1
221,Editorial Verbs & Action Words,Deploy,put into effective action,तैनात करना / लगाना,B2
222,Editorial Verbs & Action Words,Deter,discourage from acting,रोकना / हतोत्साहित करना,B2
223,Editorial Verbs & Action Words,Dispel,make doubt or fear disappear,दूर करना (संदेह/डर),C1
224,Editorial Verbs & Action Words,Disseminate,spread widely,प्रसारित करना / फैलाना,C1
225,Editorial Verbs & Action Words,Dwindle,gradually diminish,धीरे-धीरे घट जाना,C1
226,Editorial Verbs & Action Words,Endorse,publicly declare support,समर्थन करना / मुहर लगाना,B2
227,Editorial Verbs & Action Words,Ensure,make certain,सुनिश्चित करना,B1
228,Editorial Verbs & Action Words,Escalate,increase rapidly,तेज़ी से बढ़ना / बढ़ाना,B2
229,Editorial Verbs & Action Words,Espouse,adopt or support a cause,अपनाना / समर्थन करना,C1
230,Editorial Verbs & Action Words,Expedite,speed up a process,शीघ्रता करना / तेज़ी लाना,C1
231,Editorial Verbs & Action Words,Facilitate,make easier,सुगम बनाना / सुविधा देना,B2
232,Editorial Verbs & Action Words,Flout,openly disregard a rule,धज्जियाँ उड़ाना / खुलेआम उल्लंघन करना,C1
233,Editorial Verbs & Action Words,Foil,prevent from succeeding,विफल करना / नाकाम करना,B2
234,Editorial Verbs & Action Words,Garner,gather or collect,जुटाना / अर्जित करना,C1
235,Editorial Verbs & Action Words,Hinder,create difficulties for,बाधा डालना,B2
236,Editorial Verbs & Action Words,Impede,delay or obstruct,बाधित करना / रोकना,C1
237,Editorial Verbs & Action Words,Incur,become subject to something unwelcome,उठाना / झेलना (नुकसान/खर्च),B2
238,Editorial Verbs & Action Words,Invoke,call upon a law or authority,हवाला देना / लागू करना,C1
239,Editorial Verbs & Action Words,Mitigate,make less severe,कम करना / घटाना,C1
240,Editorial Verbs & Action Words,Mobilise,organise for action,जुटाना / संगठित करना,B2
241,Editorial Verbs & Action Words,Operationalise,put into operation,कार्यान्वित करना / चालू करना,C1
242,Editorial Verbs & Action Words,Override,use authority to reject,निरस्त करना / दरकिनार करना,B2
243,Editorial Verbs & Action Words,Revamp,renovate or improve,सुधारना / नया रूप देना,B2
244,Editorial Verbs & Action Words,Scrutinise,examine closely,बारीकी से जाँच करना,C1
245,Editorial Verbs & Action Words,Spur,encourage or stimulate,प्रेरित करना / बढ़ावा देना,B2
246,Editorial Verbs & Action Words,Stifle,suppress or restrain,दबाना / कुचलना,C1
247,Editorial Verbs & Action Words,Subvert,undermine authority,तख्ता पलटना / कमजोर करना,C1
248,Editorial Verbs & Action Words,Trigger,cause to happen,शुरू करना / भड़काना,B2
249,Editorial Verbs & Action Words,Undermine,weaken gradually,कमजोर करना,B2
250,Editorial Verbs & Action Words,Underscore,emphasise strongly,रेखांकित करना / ज़ोर देना,C1
251,Editorial Adjectives & Tone Words,Acute,severe or intense,तीव्र / गंभीर,B2
252,Editorial Adjectives & Tone Words,Ambiguous,open to multiple meanings,अस्पष्ट / द्व्यर्थी,C1
253,Editorial Adjectives & Tone Words,Apparent,clearly visible or seeming,स्पष्ट / प्रतीत होने वाला,B2
254,Editorial Adjectives & Tone Words,Apt,appropriate or suitable,उपयुक्त / सटीक,B2
255,Editorial Adjectives & Tone Words,Arduous,difficult and tiring,कठिन / श्रमसाध्य,C1
256,Editorial Adjectives & Tone Words,Bleak,not hopeful,निराशाजनक,B2
257,Editorial Adjectives & Tone Words,Blatant,done openly and shamelessly,खुलेआम / बेशर्म,C1
258,Editorial Adjectives & Tone Words,Buoyant,cheerful or rising (markets),उत्साहपूर्ण / उछाल वाला,C1
259,Editorial Adjectives & Tone Words,Chronic,persisting for a long time,दीर्घकालिक / पुराना,B2
260,Editorial Adjectives & Tone Words,Coherent,logical and consistent,सुसंगत / तार्किक,C1
261,Editorial Adjectives & Tone Words,Comprehensive,complete and thorough,व्यापक / विस्तृत,B2
262,Editorial Adjectives & Tone Words,Conducive,making a certain outcome likely,अनुकूल,C1
263,Editorial Adjectives & Tone Words,Contentious,causing likely disagreement,विवादास्पद,C1
264,Editorial Adjectives & Tone Words,Conventional,traditional or standard,पारंपरिक / प्रचलित,B2
265,Editorial Adjectives & Tone Words,Crucial,extremely important,अत्यंत महत्वपूर्ण,B1
266,Editorial Adjectives & Tone Words,Cumulative,increasing by successive additions,संचयी / क्रमिक रूप से बढ़ता हुआ,C1
267,Editorial Adjectives & Tone Words,Daunting,intimidatingly difficult,चुनौतीपूर्ण / कठिन,C1
268,Editorial Adjectives & Tone Words,Deliberate,done consciously and intentionally,जानबूझकर किया गया,B2
269,Editorial Adjectives & Tone Words,Disproportionate,too large or small in comparison,असमानुपातिक / असंतुलित,C1
270,Editorial Adjectives & Tone Words,Distinct,recognisably different,स्पष्ट / अलग,B2
271,Editorial Adjectives & Tone Words,Drastic,likely to have a strong effect,कठोर / बड़ा,B2
272,Editorial Adjectives & Tone Words,Dubious,doubtful or suspicious,संदिग्ध,C1
273,Editorial Adjectives & Tone Words,Eminent,respected and distinguished,प्रतिष्ठित / प्रख्यात,C1
274,Editorial Adjectives & Tone Words,Erratic,unpredictable or irregular,अनियमित / अस्थिर,C1
275,Editorial Adjectives & Tone Words,Explicit,stated clearly and directly,स्पष्ट / प्रत्यक्ष,B2
276,Editorial Adjectives & Tone Words,Feasible,possible to do practically,व्यावहारिक / संभव,B2
277,Editorial Adjectives & Tone Words,Flagrant,conspicuously offensive,घोर / खुलेआम,C1
278,Editorial Adjectives & Tone Words,Fragile,easily broken or damaged,नाज़ुक / कमजोर,B2
279,Editorial Adjectives & Tone Words,Grim,very serious or gloomy,गंभीर / भयावह,B2
280,Editorial Adjectives & Tone Words,Imminent,about to happen,आसन्न / शीघ्र होने वाला,C1
281,Editorial Adjectives & Tone Words,Imperative,of vital importance,अनिवार्य / अत्यावश्यक,C1
282,Editorial Adjectives & Tone Words,Implicit,suggested though not directly stated,निहित / अप्रत्यक्ष,C1
283,Editorial Adjectives & Tone Words,Inadequate,insufficient,अपर्याप्त,B2
284,Editorial Adjectives & Tone Words,Indispensable,absolutely necessary,अपरिहार्य / अति आवश्यक,C1
285,Editorial Adjectives & Tone Words,Inevitable,certain to happen,अपरिहार्य / अटल,B2
286,Editorial Adjectives & Tone Words,Intense,of extreme degree,तीव्र / गहन,B1
287,Editorial Adjectives & Tone Words,Lucrative,producing good profit,लाभदायक,C1
288,Editorial Adjectives & Tone Words,Marginal,minor or slight,मामूली / सीमांत,B2
289,Editorial Adjectives & Tone Words,Noteworthy,worthy of attention,उल्लेखनीय,B2
290,Editorial Adjectives & Tone Words,Obsolete,no longer in use,अप्रचलित / पुराना,C1
291,Editorial Adjectives & Tone Words,Palpable,able to be felt or noticed,स्पष्ट / महसूस होने वाला,C1
292,Editorial Adjectives & Tone Words,Paramount,more important than anything else,सर्वोपरि,C1
293,Editorial Adjectives & Tone Words,Pervasive,spreading widely throughout,व्यापक / सर्वव्यापी,C1
294,Editorial Adjectives & Tone Words,Plausible,seeming reasonable,संभावित / तर्कसंगत,C1
295,Editorial Adjectives & Tone Words,Pragmatic,practical and realistic,व्यावहारिक / यथार्थवादी,C1
296,Editorial Adjectives & Tone Words,Prevalent,widespread,प्रचलित / व्यापक,C1
297,Editorial Adjectives & Tone Words,Robust,strong and healthy,मजबूत / सुदृढ़,B2
298,Editorial Adjectives & Tone Words,Stringent,strict and precise,कठोर / सख्त,C1
299,Editorial Adjectives & Tone Words,Sustained,continuing steadily,निरंतर / सतत,B2
300,Editorial Adjectives & Tone Words,Unprecedented,never done or known before,अभूतपूर्व,C1
301,"Society, Rights & Infrastructure",Accessibility,ease of reaching or using,सुलभता / पहुँच,B2
302,"Society, Rights & Infrastructure",Affordable,reasonably priced,किफायती,B1
303,"Society, Rights & Infrastructure",Alienation,feeling isolated,अलगाव,C1
304,"Society, Rights & Infrastructure",Amenities,useful facilities,सुविधाएँ,B2
305,"Society, Rights & Infrastructure",Backlash,strong negative reaction,तीखी प्रतिक्रिया / विरोध,B2
306,"Society, Rights & Infrastructure",Bottleneck,point of congestion,अड़चन / रुकावट,B2
307,"Society, Rights & Infrastructure",Commute,regular travel to work,आवागमन / रोज़ का सफ़र,B1
308,"Society, Rights & Infrastructure",Congestion,"overcrowding (e.g., traffic)",भीड़भाड़ / जाम,B2
309,"Society, Rights & Infrastructure",Demographic,relating to population structure,जनसांख्यिकीय,B2
310,"Society, Rights & Infrastructure",Deprivation,lack of basic necessities,वंचन / अभाव,C1
311,"Society, Rights & Infrastructure",Dignity,state of being worthy of respect,गरिमा / सम्मान,B2
312,"Society, Rights & Infrastructure",Discrimination,unjust treatment of groups,भेदभाव,B2
313,"Society, Rights & Infrastructure",Disparity,great difference or inequality,असमानता / विषमता,C1
314,"Society, Rights & Infrastructure",Displacement,forced moving of people,विस्थापन,B2
315,"Society, Rights & Infrastructure",Empowerment,gaining authority or confidence,सशक्तिकरण,B2
316,"Society, Rights & Infrastructure",Encroachment,unlawful intrusion on property/land,अतिक्रमण,B2
317,"Society, Rights & Infrastructure",Equity,fairness and impartiality,निष्पक्षता / समता,B2
318,"Society, Rights & Infrastructure",Exclusion,being left out,बहिष्कार / वंचित होना,B2
319,"Society, Rights & Infrastructure",Exodus,mass departure of people,पलायन,C1
320,"Society, Rights & Infrastructure",Exploitation,unfair use for benefit,शोषण,B2
321,"Society, Rights & Infrastructure",Feasibility,practicality of a project,व्यवहार्यता / संभावना,C1
322,"Society, Rights & Infrastructure",Gender parity,equality between genders,लैंगिक समानता,B2
323,"Society, Rights & Infrastructure",Grassroots,ordinary people at local level,ज़मीनी स्तर,B2
324,"Society, Rights & Infrastructure",Harassment,aggressive pressure or intimidation,उत्पीड़न / प्रताड़ना,B2
325,"Society, Rights & Infrastructure",Inclusivity,including all groups,समावेशिता,B2
326,"Society, Rights & Infrastructure",Inequality,uneven distribution of opportunities,असमानता,B1
327,"Society, Rights & Infrastructure",Infrastructure,basic physical systems/facilities,बुनियादी ढाँचा / अवसंरचना,B1
328,"Society, Rights & Infrastructure",Integration,combining into a whole,एकीकरण,B2
329,"Society, Rights & Infrastructure",Intervention,action taken to improve a situation,हस्तक्षेप,B2
330,"Society, Rights & Infrastructure",Livelihood,means of securing necessities,आजीविका,B2
331,"Society, Rights & Infrastructure",Logistics,coordination of complex operations,रसद / परिवहन व्यवस्था,B2
332,"Society, Rights & Infrastructure",Mainstream,"dominant, accepted trend",मुख्यधारा,B2
333,"Society, Rights & Infrastructure",Malnutrition,lack of proper nutrition,कुपोषण,B2
334,"Society, Rights & Infrastructure",Marginalised,pushed to society's edges,हाशिये पर धकेला गया / वंचित,C1
335,"Society, Rights & Infrastructure",Migration,movement of people to a new place,प्रवासन / पलायन,B1
336,"Society, Rights & Infrastructure",Modernisation,adapting to modern needs,आधुनिकीकरण,B1
337,"Society, Rights & Infrastructure",Mortality,rate of death,मृत्यु दर,B2
338,"Society, Rights & Infrastructure",Outreach,extending services to communities,पहुँच / जनसंपर्क,B2
339,"Society, Rights & Infrastructure",Palliative,relieving without curing,अस्थायी राहत देने वाला / उपशामक,C1
340,"Society, Rights & Infrastructure",Penetration,"extent of reach (e.g., internet)",पहुँच / पैठ,B2
341,"Society, Rights & Infrastructure",Philanthropy,charitable desire to help,परोपकार,C1
342,"Society, Rights & Infrastructure",Poverty line,minimum income threshold,गरीबी रेखा,B1
343,"Society, Rights & Infrastructure",Rehabilitation,restoring to normal life,पुनर्वास,B2
344,"Society, Rights & Infrastructure",Resettlement,moving people to live elsewhere,पुनर्स्थापन,B2
345,"Society, Rights & Infrastructure",Sanitation,conditions relating to public hygiene,स्वच्छता,B1
346,"Society, Rights & Infrastructure",Segregation,setting apart from others,अलगाव / पृथक्करण,C1
347,"Society, Rights & Infrastructure",Slum,overcrowded poor urban area,झुग्गी-झोपड़ी / मलिन बस्ती,B1
348,"Society, Rights & Infrastructure",Stigma,mark of disgrace,कलंक / सामाजिक लांछन,C1
349,"Society, Rights & Infrastructure",Urbanisation,shift to city living,शहरीकरण / नगरीकरण,B2
350,"Society, Rights & Infrastructure",Vulnerability,openness to harm,संवेदनशीलता / असुरक्षा,C1
351,"Environment, Climate & Agriculture",Afforestation,planting trees on bare land,वनरोपण,B2
352,"Environment, Climate & Agriculture",Agrarian,relating to farming,कृषि-संबंधी,C1
353,"Environment, Climate & Agriculture",Aquifer,underground water-bearing layer,जलभृत / भूजल स्तर,C1
354,"Environment, Climate & Agriculture",Biodiversity,variety of life in an ecosystem,जैव विविधता,B2
355,"Environment, Climate & Agriculture",Carbon footprint,total greenhouse gas emissions,कार्बन उत्सर्जन पदचिह्न,B2
356,"Environment, Climate & Agriculture",Climate resilience,ability to withstand climate stress,जलवायु अनुकूलन क्षमता,C1
357,"Environment, Climate & Agriculture",Conservation,protection of natural resources,संरक्षण,B2
358,"Environment, Climate & Agriculture",Contamination,making impure or polluted,संदूषण / मिलावट,B2
359,"Environment, Climate & Agriculture",Crop diversification,growing varied crops,फसल विविधीकरण,B2
360,"Environment, Climate & Agriculture",Cyclone,rotating tropical storm,चक्रवात,B1
361,"Environment, Climate & Agriculture",Decarbonisation,reducing carbon emissions,कार्बन में कमी,C1
362,"Environment, Climate & Agriculture",Deforestation,clearing of forests,वनों की कटाई,B1
363,"Environment, Climate & Agriculture",Depletion,reduction in quantity,कमी / क्षरण,B2
364,"Environment, Climate & Agriculture",Desertification,fertile land becoming desert,मरुस्थलीकरण,C1
365,"Environment, Climate & Agriculture",Drought,prolonged lack of rain,सूखा,B1
366,"Environment, Climate & Agriculture",Ecosystem,community of interacting organisms,पारिस्थितिकी तंत्र,B2
367,"Environment, Climate & Agriculture",Effluent,liquid waste discharged,प्रदूषित तरल अपशिष्ट,C1
368,"Environment, Climate & Agriculture",Emission,discharge of gas or radiation,उत्सर्जन,B2
369,"Environment, Climate & Agriculture",Encroachment,intruding on forest/wetland,अतिक्रमण,B2
370,"Environment, Climate & Agriculture",Erosion,wearing away of soil/land,कटाव / अपरदन,B2
371,"Environment, Climate & Agriculture",Floodplain,flat land prone to flooding,बाढ़ क्षेत्र,B2
372,"Environment, Climate & Agriculture",Fossil fuel,"coal, oil, or natural gas",जीवाश्म ईंधन,B2
373,"Environment, Climate & Agriculture",Glacier,slow-moving mass of ice,हिमनद / ग्लेशियर,B1
374,"Environment, Climate & Agriculture",Groundwater,water beneath the surface,भूजल,B1
375,"Environment, Climate & Agriculture",Habitat,natural home of an organism,प्राकृतिक आवास,B2
376,"Environment, Climate & Agriculture",Heatwave,prolonged period of extreme heat,लू / भीषण गर्मी,B1
377,"Environment, Climate & Agriculture",Irrigation,artificial water supply for crops,सिंचाई,B1
378,"Environment, Climate & Agriculture",Kharif,monsoon sowing crop season,खरीफ (मानसून की फसल),B1
379,"Environment, Climate & Agriculture",Landslide,collapse of earth/rock down a slope,भूस्खलन,B1
380,"Environment, Climate & Agriculture",Monsoon,seasonal wind bringing heavy rain,मानसून,A2
381,"Environment, Climate & Agriculture",Net zero,balancing emitted and removed carbon,शून्य शुद्ध कार्बन उत्सर्जन,B2
382,"Environment, Climate & Agriculture",Organic,produced without synthetic chemicals,जैविक,B1
383,"Environment, Climate & Agriculture",Ozone,protective atmospheric gas layer,ओजोन,B1
384,"Environment, Climate & Agriculture",Particulate,"tiny airborne particles (e.g., PM2.5)",कण / धूलकण,C1
385,"Environment, Climate & Agriculture",Pesticide,chemical used to kill pests,कीटनाशक,B1
386,"Environment, Climate & Agriculture",Rabi,winter sowing crop season,रबी (सर्दियों की फसल),B1
387,"Environment, Climate & Agriculture",Recharge,replenishing groundwater,पुनर्भरण / पुनः भरना,B2
388,"Environment, Climate & Agriculture",Renewable,naturally replenished energy source,नवीकरणीय,B2
389,"Environment, Climate & Agriculture",Reservoir,large water storage lake,जलाशय,B2
390,"Environment, Climate & Agriculture",Runoff,surface water draining away,अपवाह / बहता हुआ पानी,B2
391,"Environment, Climate & Agriculture",Scarcity,state of being in short supply,कमी / अभाव,B2
392,"Environment, Climate & Agriculture",Seismic,relating to earthquakes,भूकंपीय,C1
393,"Environment, Climate & Agriculture",Smog,fog mixed with smoke/pollutants,धुंध / स्मॉग,B1
394,"Environment, Climate & Agriculture",Stubble,crop residue left after harvest,पराली,B2
395,"Environment, Climate & Agriculture",Sustainability,meeting needs without depletion,स्थिरता / सतत विकास,B2
396,"Environment, Climate & Agriculture",Tributary,river flowing into a larger river,सहायक नदी,B2
397,"Environment, Climate & Agriculture",Watershed,area draining into a river system,जलसंभर क्षेत्र,C1
398,"Environment, Climate & Agriculture",Wetland,land saturated with water,आर्द्रभूमि,B2
399,"Environment, Climate & Agriculture",Yield,agricultural output per area,उपज / पैदावार,B2
400,"Environment, Climate & Agriculture",Zone,designated geographic area,क्षेत्र / ज़ोन,B1
401,"Science, Tech, Health & Education",Algorithm,step-by-step computational rule,कलन विधि / एल्गोरिथ्म,B2
402,"Science, Tech, Health & Education",Artificial intelligence,machine-simulated intelligence,कृत्रिम बुद्धिमत्ता,B1
403,"Science, Tech, Health & Education",Automation,using machines to reduce manual work,स्वचालन,B2
404,"Science, Tech, Health & Education",Bandwidth,data transmission capacity,बैंडविड्थ / डेटा क्षमता,B2
405,"Science, Tech, Health & Education",Biotechnology,technology using biological systems,जैव प्रौद्योगिकी,B2
406,"Science, Tech, Health & Education",Breakthrough,sudden important discovery,बड़ी सफलता / महत्वपूर्ण खोज,B2
407,"Science, Tech, Health & Education",Clinical trial,medical test on human volunteers,नैदानिक परीक्षण,B2
408,"Science, Tech, Health & Education",Cognitive,relating to mental processes,संज्ञानात्मक / मानसिक,C1
409,"Science, Tech, Health & Education",Curriculum,subjects in a course of study,पाठ्यक्रम,B1
410,"Science, Tech, Health & Education",Cybersecurity,protection of digital systems,साइबर सुरक्षा,B1
411,"Science, Tech, Health & Education",Diagnostics,identifying a disease or fault,निदान / जाँच,B2
412,"Science, Tech, Health & Education",Digital divide,gap in tech access,डिजिटल खाई / तकनीकी अंतर,B2
413,"Science, Tech, Health & Education",Digitisation,converting info to digital form,डिजिटलीकरण,B2
414,"Science, Tech, Health & Education",Efficacy,ability to produce intended result,प्रभावकारिता / असर,C1
415,"Science, Tech, Health & Education",Encryption,encoding data for security,डेटा एन्क्रिप्शन / कूटलेखन,B2
416,"Science, Tech, Health & Education",Endemic,regularly found in a region,स्थानिक / क्षेत्र विशेष में पाया जाने वाला,C1
417,"Science, Tech, Health & Education",Epidemic,rapid local spread of disease,महामारी (क्षेत्रीय),B2
418,"Science, Tech, Health & Education",Genomics,study of complete DNA sets,जीनोमिक्स / आनुवंशिकी अध्ययन,C1
419,"Science, Tech, Health & Education",Herd immunity,widespread indirect disease protection,सामूहिक रोग प्रतिरोधक क्षमता,B2
420,"Science, Tech, Health & Education",Immunisation,making immune via vaccines,टीकाकरण / प्रतिरक्षण,B2
421,"Science, Tech, Health & Education",Innovation,"new method, idea, or product",नवाचार,B1
422,"Science, Tech, Health & Education",Interoperability,ability of systems to work together,अंतर-संचालनीयता,C1
423,"Science, Tech, Health & Education",Launch,send a rocket or product out,प्रक्षेपण / शुरुआत,B1
424,"Science, Tech, Health & Education",Literacy,ability to read and write,साक्षरता,B1
425,"Science, Tech, Health & Education",Malware,malicious software,हानिकारक सॉफ्टवेयर,B2
426,"Science, Tech, Health & Education",Misinformation,false or inaccurate info,भ्रामक जानकारी,B2
427,"Science, Tech, Health & Education",Mutation,genetic change in a virus/cell,उत्परिवर्तन / बदलाव,B2
428,"Science, Tech, Health & Education",Outbreak,sudden start of a disease,प्रकोप,B2
429,"Science, Tech, Health & Education",Pandemic,worldwide disease spread,वैश्विक महामारी,B1
430,"Science, Tech, Health & Education",Pathogen,disease-causing microorganism,रोगजनक / रोगाणु,C1
431,"Science, Tech, Health & Education",Pedagogy,method and practice of teaching,शिक्षण शास्त्र,C1
432,"Science, Tech, Health & Education",Phishing,fraudulent digital info theft,ऑनलाइन ठगी / फ़िशिंग,B2
433,"Science, Tech, Health & Education",Placebo,inactive control treatment,दिखावटी दवा / प्लेसीबो,C1
434,"Science, Tech, Health & Education",Platform,digital service or framework,मंच / प्लेटफॉर्म,B1
435,"Science, Tech, Health & Education",Prevalence,how common a condition is,प्रसार / व्यापकता,C1
436,"Science, Tech, Health & Education",Privacy,freedom from unauthorised intrusion,गोपनीयता / निजता,B1
437,"Science, Tech, Health & Education",Prototype,first working model,प्रारूप / प्रोटोटाइप,B2
438,"Science, Tech, Health & Education",Quarantine,isolation to prevent disease spread,पृथकवास / क्वारंटाइन,B1
439,"Science, Tech, Health & Education",Regulator,body supervising an industry,नियामक,B2
440,"Science, Tech, Health & Education",Repository,central place for storing data,संग्रह / भंडार,C1
441,"Science, Tech, Health & Education",Research,systematic investigation,शोध / अनुसंधान,B1
442,"Science, Tech, Health & Education",Resilience,capacity to recover quickly,सहनशीलता / लचीलापन,B2
443,"Science, Tech, Health & Education",Rollout,official launch of a service,शुरुआत / लागू करना,B2
444,"Science, Tech, Health & Education",Screening,testing for a condition,जाँच / स्क्रीनिंग,B1
445,"Science, Tech, Health & Education",Spectrum,range of radio frequencies,स्पेक्ट्रम / तरंग दायरा,B2
446,"Science, Tech, Health & Education",Surveillance,close monitoring,निगरानी,B2
447,"Science, Tech, Health & Education",Telemedicine,remote medical care,टेलीमेडिसिन / दूरस्थ चिकित्सा,B2
448,"Science, Tech, Health & Education",Transmission,passing of disease or signals,प्रसार / संचरण,B2
449,"Science, Tech, Health & Education",Vaccination,giving a vaccine,टीकाकरण,B1
450,"Science, Tech, Health & Education",Vocational,relating to job-specific skills,व्यावसायिक / कौशल-आधारित,B2
451,High-Frequency Analytical Nouns & Transitions,Aftermath,consequences after an event,दुष्परिणाम / घटना के बाद की स्थिति,B2
452,High-Frequency Analytical Nouns & Transitions,Ambiguity,uncertainty of meaning,अस्पष्टता,C1
453,High-Frequency Analytical Nouns & Transitions,Backdrop,setting or context of an event,पृष्ठभूमि,B2
454,High-Frequency Analytical Nouns & Transitions,Boon,helpful benefit or blessing,वरदान,B2
455,High-Frequency Analytical Nouns & Transitions,Catalyst,something triggering change,उत्प्रेरक / बदलाव लाने वाला,C1
456,High-Frequency Analytical Nouns & Transitions,Constraint,limitation or restriction,बाध्यता / सीमा,B2
457,High-Frequency Analytical Nouns & Transitions,Context,circumstances forming the setting,संदर्भ,B1
458,High-Frequency Analytical Nouns & Transitions,Conundrum,"confusing, difficult problem",पहेली / जटिल समस्या,C1
459,High-Frequency Analytical Nouns & Transitions,Corollary,direct consequence or result,परिणाम / स्वाभाविक नतीजा,C1
460,High-Frequency Analytical Nouns & Transitions,Credibility,quality of being trusted,विश्वसनीयता,B2
461,High-Frequency Analytical Nouns & Transitions,Debacle,"sudden, complete failure",पराजय / भारी विफलता,C1
462,High-Frequency Analytical Nouns & Transitions,Dilemma,choice between two tough options,दुविधा / असमंजस,B2
463,High-Frequency Analytical Nouns & Transitions,Discrepancy,lack of consistency between facts,विसंगति / अंतर,C1
464,High-Frequency Analytical Nouns & Transitions,Distinction,difference or contrast,अंतर / विशिष्टता,B2
465,High-Frequency Analytical Nouns & Transitions,Doctrine,set of principles or policy,सिद्धांत / नीति,C1
466,High-Frequency Analytical Nouns & Transitions,Emphasis,special importance given,ज़ोर / महत्व,B1
467,High-Frequency Analytical Nouns & Transitions,Endeavour,serious effort,प्रयास / प्रयत्न,B2
468,High-Frequency Analytical Nouns & Transitions,Erosion,gradual destruction,क्षरण / गिरावट,B2
469,High-Frequency Analytical Nouns & Transitions,Fallacy,mistaken belief,भ्रम / मिथ्या धारणा,C1
470,High-Frequency Analytical Nouns & Transitions,Fallout,adverse side effects,दुष्परिणाम / प्रतिकूल असर,C1
471,High-Frequency Analytical Nouns & Transitions,Framework,basic supporting structure,ढाँचा / रूपरेखा,B2
472,High-Frequency Analytical Nouns & Transitions,Hurdle,obstacle to overcome,बाधा / अड़चन,B1
473,High-Frequency Analytical Nouns & Transitions,Implication,likely consequence,निहितार्थ / परिणाम,B2
474,High-Frequency Analytical Nouns & Transitions,Inertia,resistance to change,जड़ता / निष्क्रियता,C1
475,High-Frequency Analytical Nouns & Transitions,Insight,deep understanding,अंतर्दृष्टि / गहरी समझ,B2
476,High-Frequency Analytical Nouns & Transitions,Integrity,honesty and strong principles,अखंडता / ईमानदारी,B2
477,High-Frequency Analytical Nouns & Transitions,Irony,"unexpected, contradictory outcome",विडंबना,B2
478,High-Frequency Analytical Nouns & Transitions,Lapse,temporary failure or mistake,चूक / लापरवाही,B2
479,High-Frequency Analytical Nouns & Transitions,Legacy,lasting impact from the past,विरासत,B2
480,High-Frequency Analytical Nouns & Transitions,Magnitude,great size or extent,परिमाण / विशालता,B2
481,High-Frequency Analytical Nouns & Transitions,Milestone,significant stage or event,मील का पत्थर / महत्वपूर्ण पड़ाव,B1
482,High-Frequency Analytical Nouns & Transitions,Narrative,particular way of framing events,कथा / दृष्टिकोण,B2
483,High-Frequency Analytical Nouns & Transitions,Notion,conception or belief,धारणा / विचार,B2
484,High-Frequency Analytical Nouns & Transitions,Nuance,subtle shade of meaning,बारीकी / सूक्ष्म अंतर,C1
485,High-Frequency Analytical Nouns & Transitions,Outcome,final result,परिणाम / नतीजा,B1
486,High-Frequency Analytical Nouns & Transitions,Paradigm,typical pattern or model,प्रतिमान / मॉडल,C1
487,High-Frequency Analytical Nouns & Transitions,Paradox,seemingly self-contradictory statement,विरोधाभास,C1
488,High-Frequency Analytical Nouns & Transitions,Perception,way something is viewed,धारणा / समझ,B2
489,High-Frequency Analytical Nouns & Transitions,Perspective,particular attitude or viewpoint,दृष्टिकोण / नज़रिया,B2
490,High-Frequency Analytical Nouns & Transitions,Phenomenon,observable fact or event,घटना / परिघटना,B2
491,High-Frequency Analytical Nouns & Transitions,Plight,difficult or unfortunate situation,दुर्दशा / दयनीय स्थिति,C1
492,High-Frequency Analytical Nouns & Transitions,Predicament,embarrassing or tough situation,कठिन स्थिति / दुविधा,C1
493,High-Frequency Analytical Nouns & Transitions,Premise,underlying assumption,आधार / पूर्वधारणा,C1
494,High-Frequency Analytical Nouns & Transitions,Reckoning,time of facing consequences,हिसाब-किताब / परिणाम का समय,C1
495,High-Frequency Analytical Nouns & Transitions,Repercussion,unintended consequence,प्रतिकूल प्रभाव / परिणाम,C1
496,High-Frequency Analytical Nouns & Transitions,Respite,short period of relief,राहत / विराम,C1
497,High-Frequency Analytical Nouns & Transitions,Scrutiny,critical observation,सूक्ष्म जाँच / छानबीन,C1
498,High-Frequency Analytical Nouns & Transitions,Status quo,existing state of affairs,यथास्थिति,C1
499,High-Frequency Analytical Nouns & Transitions,Trajectory,path of development,विकास पथ / दिशा,C1
500,High-Frequency Analytical Nouns & Transitions,Turning point,moment of decisive change,महत्वपूर्ण मोड़,B1`;

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

export const NEWSPAPER_VOCAB_500: NewspaperCsvWord[] = RAW_CSV.split(/\r?\n/)
  .filter((line) => line.trim().length > 0)
  .map((line) => {
    const [id, category, word, englishMeaning, hindiMeaning, cefrLevel] =
      parseCsvLine(line);
    return {
      id: `nw500-${id}`,
      category,
      word,
      englishMeaning,
      hindiMeaning,
      cefrLevel: (cefrLevel as NewspaperCsvWord['cefrLevel']) || 'B2',
    };
  });

export const NEWSPAPER_CATEGORIES: string[] = Array.from(
  new Set(NEWSPAPER_VOCAB_500.map((w) => w.category))
);
