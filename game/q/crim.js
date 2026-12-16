/* Criminal Law and Procedure: recall/app questions and their keyed audit data. */
(() => {
const {Q: makeQ, frcp, fre, usc, ucc, ny, scotus, CONST, BOR, AMEND, MBE} = window.DDQuestionCore;
const rules = [];
const Q = (...args) => makeQ(rules, ...args);
Q('cr-miranda', 'crim', 'Constitutional protection', 'Miranda warnings are required before:',
  'Custodial interrogation', 'Every arrest', 'Any police questioning',
  'Miranda applies to "questioning initiated by law enforcement officers after a person has been taken into custody or otherwise deprived of his freedom of action in any significant way."', scotus('Miranda v. Arizona, 384 U.S. 436 (1966)', '384/436'));
Q('cr-ramos', 'crim', 'Constitutional protection', 'Can a state convict a defendant of a serious offense on a 10 to 2 jury verdict?',
  'No. The verdict must be unanimous', 'Yes. States may allow 10 to 2', 'Yes, if the state constitution allows it',
  'Ramos: "the Sixth Amendment\'s unanimity requirement applies to state and federal criminal trials equally."', scotus('Ramos v. Louisiana, 590 U.S. 83 (2020)', '18-5924'));
Q('cr-hurtado', 'crim', 'Constitutional protection', 'Does the federal Constitution require a state to charge felonies by grand jury indictment?',
  'No. A state may proceed by information', 'Yes, under the Fifth Amendment', 'Yes, but only for violent felonies',
  'Hurtado held that prosecution by information after a magistrate\'s examination satisfies Fourteenth Amendment due process.', scotus('Hurtado v. California, 110 U.S. 516 (1884)', '110/516'));
Q('cr-block', 'crim', 'Constitutional protection', 'For double jeopardy, two statutes define different offenses when:',
  'Each requires proof of a fact the other does not', 'They carry different penalties', 'They are charged in separate counts',
  'Blockburger: "the test ... is whether each provision requires proof of an additional fact which the other does not."', scotus('Blockburger v. United States, 284 U.S. 299 (1932)', '284/299'));
Q('cr-crawford', 'crim', 'Constitutional protection', 'An absent witness\'s testimonial statement may be used against the accused only if:',
  'The witness is unavailable and was cross-examined before', 'The judge finds the statement reliable', 'It fits a firmly rooted hearsay exception',
  'Crawford: for testimonial evidence the Sixth Amendment demands "unavailability and a prior opportunity for cross-examination."', scotus('Crawford v. Washington, 541 U.S. 36 (2004)', '541/36'));
Q('cr-riley', 'crim', 'Constitutional protection', 'Police arrest a driver and want to look through the data on his phone. They must generally:',
  'Get a warrant', 'Do nothing more. It is a search incident to arrest', 'Have reasonable suspicion',
  'Riley: "what police must do before searching a cell phone seized incident to an arrest is accordingly simple: get a warrant."', scotus('Riley v. California, 573 U.S. 373 (2014)', '13-132'));
Q('cr-carp', 'crim', 'Constitutional protection', 'To get seven days of a suspect\'s historical cell-site location records, the government generally needs:',
  'A warrant supported by probable cause', 'A subpoena to the carrier', 'Nothing. They are the carrier\'s business records',
  'Carpenter: the government "must generally obtain a warrant supported by probable cause before acquiring such records." The Court called its decision a narrow one.', scotus('Carpenter v. United States, 585 U.S. 296 (2018)', '16-402'));
Q('cr-terry', 'crim', 'Constitutional protection', 'During a lawful stop, an officer may pat down outer clothing when he reasonably concludes the person is:',
  'Armed and presently dangerous', 'Involved in any crime', 'Unwilling to answer questions',
  'Terry allows "a carefully limited search of the outer clothing" where the officer reasonably concludes the person "may be armed and presently dangerous."', scotus('Terry v. Ohio, 392 U.S. 1 (1968)', '392/1'));
Q('cr-batson', 'crim', 'Constitutional protection', 'The defense makes a prima facie showing that the prosecutor struck jurors because of race. What happens next?',
  'The prosecutor must give a neutral explanation', 'The struck jurors are seated automatically', 'A new jury pool is called',
  'Batson: after a prima facie showing "the burden shifts to the State to come forward with a neutral explanation."', scotus('Batson v. Kentucky, 476 U.S. 79 (1986)', '476/79'));
Q('cr-4th', 'crim', 'Constitutional protection', 'The Fourth Amendment says no warrant shall issue except on:',
  'Probable cause, supported by oath or affirmation', 'Reasonable suspicion, stated in writing', 'A prosecutor\'s certification of need',
  '"No Warrants shall issue, but upon probable cause, supported by Oath or affirmation, and particularly describing the place to be searched."', ['U.S. Const. amend. IV', BOR]);
Q('cr-gant', 'crim', 'Vehicle searches', 'Police arrest a driver for a suspended license, handcuff him, and secure him in a patrol car. They search his vehicle but have no reason to believe it contains evidence of the offense. Is the search valid as incident to arrest?',
  'No. He could not reach the vehicle, and the offense gave no reason to expect evidence there.', 'Yes. Any arrest of a recent vehicle occupant permits a search of the passenger compartment.', 'No. Police may never search a vehicle without a warrant.',
  'Gant permits a vehicle search incident to arrest only when the arrestee could access the passenger compartment at the time, or officers reasonably believe it contains evidence of the offense of arrest.', scotus('Arizona v. Gant, 556 U.S. 332 (2009)', '07-542'));
Q('cr-rodriguez', 'crim', 'Traffic stops', 'An officer finishes issuing a traffic warning, returns the driver’s documents, and then holds the driver for a dog sniff. There is no reasonable suspicion of other criminal activity. Is the added detention permitted?',
  'No. Once the traffic mission is complete, the officer may not prolong the stop for the sniff without reasonable suspicion.', 'Yes. A brief extension for a dog sniff is always permissible.', 'No. A dog sniff is prohibited during any traffic stop.',
  'Rodriguez holds that a stop becomes unlawful when prolonged beyond the traffic mission absent independent reasonable suspicion. There is no de minimis extension exception.', scotus('Rodriguez v. United States, 575 U.S. 348 (2015)', '13-9972'));
Q('cr-brigham', 'crim', 'Warrant exceptions', 'Through a home window, officers see one person strike another, who then spits blood into a sink. May officers enter without a warrant to address the situation?',
  'Yes, if the observed facts give them an objectively reasonable basis to believe someone is seriously injured or imminently threatened with injury.', 'No. A home may be entered without a warrant only to arrest a fleeing felon.', 'Yes. Any report of a loud argument permits warrantless entry.',
  'Brigham City permits entry when officers have an objectively reasonable basis to believe an occupant is seriously injured or imminently threatened with injury.', scotus('Brigham City v. Stuart, 547 U.S. 398 (2006)', '05-502'));
Q('cr-kyllo', 'crim', 'Home searches', 'Without entering a home, officers use uncommon thermal imaging to learn details about its interior that would otherwise require physical entry to discover. Is that a Fourth Amendment search?',
  'Yes. Using technology not in general public use to obtain that kind of information about a home is a search.', 'No. Observation from a public street can never be a search.', 'Yes, but only if the device physically touches the home.',
  'Kyllo treats as a search the use of technology not in general public use to obtain otherwise unknowable information about a home’s interior.', scotus('Kyllo v. United States, 533 U.S. 27 (2001)', '99-8508'));
Q('cr-quarles', 'crim', 'Miranda', 'An arrested suspect has not received Miranda warnings. Officers ask where he left a loaded gun in a crowded store, where a customer might find it. May the answer be admitted?',
  'Yes, if the question was reasonably prompted by an immediate public-safety concern.', 'No. Miranda warnings are required before every custodial question, without exception.', 'Yes. Police may omit warnings whenever they believe the suspect is guilty.',
  'Quarles recognizes a limited public-safety exception for questions reasonably prompted by an immediate safety concern; it does not turn on an officer’s motive to obtain evidence.', scotus('New York v. Quarles, 467 U.S. 649 (1984)', '467/649'));
Q('cr-schneckloth', 'crim', 'Consent searches', 'An officer asks a person who is not in custody for permission to search a car. The person agrees but says they did not know they could refuse. Is that fact alone enough to invalidate consent?',
  'No. Whether consent was voluntary depends on all the circumstances; knowledge of the right to refuse is a factor, not a prerequisite.', 'Yes. Consent is valid only if the person was expressly told they could refuse.', 'No. Consent can never justify a warrantless search.',
  'Schneckloth requires a totality-of-the-circumstances assessment. Knowledge of the right to refuse is a factor, but the government need not prove that knowledge as a prerequisite to valid consent.', scotus('Schneckloth v. Bustamonte, 412 U.S. 218 (1973)', '412/218'));
Q('cr-brady', 'crim', 'Disclosure', 'Before trial, prosecutors withhold evidence favorable to the accused that is material to guilt or punishment. The defense did not request it. Does suppression violate due process?',
  'Yes. Material favorable evidence must be disclosed even without a defense request.', 'No. Due process requires disclosure only when the defense specifically requests the evidence.', 'Yes, but only if the prosecutor acted in bad faith.',
  'Brady and Bagley make suppression of favorable, material evidence a due-process violation; the disclosure duty does not depend on a defense request or prosecutorial bad faith.', scotus('United States v. Bagley, 473 U.S. 667 (1985)', '473/667'));
Q('cr-garner', 'crim', 'Use of force', 'An apparently unarmed, nondangerous suspect flees. May an officer use deadly force solely to stop the escape?',
  'No. Deadly force requires necessity to prevent escape and probable cause to believe the suspect poses a significant threat of death or serious physical injury.', 'Yes. Deadly force is allowed whenever a fleeing suspect is suspected of a felony.', 'No. Deadly force is never allowed to stop a fleeing suspect.',
  'Garner bars deadly force against a fleeing suspect unless it is necessary to prevent escape and the officer has probable cause to believe the suspect poses a significant threat of death or serious physical injury.', scotus('Tennessee v. Garner, 471 U.S. 1 (1985)', '471/1'));
const apps = [
 {
  "id": "cra-1",
  "t": "crim",
  "topic": "Protection of accused persons",
  "q": "Police arrest Dell for robbery and read him the Miranda warnings. He says, \"I want a lawyer,\" and questioning stops. He stays in jail overnight and no lawyer is provided. The next morning detectives come to his cell on their own, read the warnings again, and question him. He says he understands and confesses. Is the confession admissible in the prosecution's case in chief?",
  "a": "No, because police started the questioning after he asked for counsel and before counsel came.",
  "d": [
   "Yes, because he got fresh warnings and then chose to answer the questions.",
   "Yes, because a night without questioning ends a request for counsel.",
   "No, because police may never question a suspect who is being held in a jail."
  ],
  "why": "Edwards: an accused who asks for counsel \"is not subject to further interrogation by the authorities until counsel has been made available to him, unless the accused himself initiates further communication.\" Answering after new warnings is not a valid waiver.",
  "x": [
   "Edwards says responding to police-initiated questioning after new warnings is not enough.",
   "He stayed in custody with no counsel, and the detectives, not Dell, restarted the talk.",
   "Jail questioning is allowed in general; the bar here comes from his request for counsel."
  ],
  "src": "Edwards v. Arizona, 451 U.S. 477 (1981)",
  "url": "https://www.law.cornell.edu/supremecourt/text/451/477",
  "app": true
 },
 {
  "id": "cra-2",
  "t": "crim",
  "topic": "Protection of accused persons",
  "q": "Police arrest Tom for a shooting and read him the Miranda warnings, which he says he understands. He never says he wants to stay silent or wants a lawyer. He sits almost silent through two and a half hours of questioning with no threats or promises. Then a detective asks, \"Did you shoot him?\" and Tom answers, \"Yes.\" Is the answer admissible?",
  "a": "Yes, because he understood the warnings, did not invoke them, and spoke without coercion.",
  "d": [
   "No, because his long silence invoked the right to remain silent.",
   "No, because a Miranda waiver must be stated expressly or signed in writing.",
   "Yes, because Miranda warnings are not required before questioning about a shooting."
  ],
  "why": "Berghuis: \"a suspect who has received and understood the Miranda warnings, and has not invoked his Miranda rights, waives the right to remain silent by making an uncoerced statement to the police.\" Silence is not an unambiguous invocation.",
  "x": [
   "An accused who wants to invoke the right to remain silent must do so unambiguously.",
   "An uncoerced statement after understood warnings establishes an implied waiver.",
   "Miranda applied to this custodial questioning; the answer comes in because he waived."
  ],
  "src": "Berghuis v. Thompkins, 560 U.S. 370 (2010)",
  "url": "https://www.law.cornell.edu/supct/html/08-1470.ZO.html",
  "app": true
 },
 {
  "id": "cra-3",
  "t": "crim",
  "topic": "Protection of accused persons",
  "q": "Officers with a valid arrest warrant, but no search warrant, arrest Dan for burglary in his living room and handcuff him. Without his consent they then search the whole house and find stolen coins in a closed dresser drawer in an upstairs bedroom. The prosecution argues only that this was a search incident to arrest. Was the search of the dresser valid on that ground?",
  "a": "No, because such a search covers only his person and the area within his immediate control.",
  "d": [
   "Yes, because a lawful arrest in a home permits a search of the entire home.",
   "Yes, because a valid arrest warrant also serves as a warrant to search the house.",
   "No, because police may never search anything without a warrant after an arrest."
  ],
  "why": "Chimel allows a search of \"the arrestee's person and the area 'within his immediate control'\" but finds \"no comparable justification\" for \"routinely searching any room other than that in which an arrest occurs.\" The upstairs dresser was outside that area.",
  "x": [
   "Chimel rejected routine searches of rooms other than the one where the arrest occurs.",
   "An arrest warrant authorizes the arrest; absent an exception, searching other rooms needs a search warrant.",
   "Chimel allows a warrantless search of the person and the area within immediate control."
  ],
  "src": "Chimel v. California, 395 U.S. 752 (1969)",
  "url": "https://www.law.cornell.edu/supremecourt/text/395/752",
  "app": true
 },
 {
  "id": "cra-4",
  "t": "crim",
  "topic": "Protection of accused persons",
  "q": "A state charges Earl with felony burglary. Earl cannot afford a lawyer and asks the trial judge to appoint one. The judge refuses because state law provides appointed counsel only in capital cases. Earl defends himself, is convicted, and is sentenced to five years in prison. Did the refusal to appoint counsel violate the Constitution?",
  "a": "Yes, because the Sixth Amendment right to counsel binds the states through the Fourteenth.",
  "d": [
   "No, because the Sixth Amendment right to counsel applies only in federal courts.",
   "No, because the Constitution requires appointed counsel only in capital cases.",
   "No, because Earl showed no special circumstances such as illiteracy."
  ],
  "why": "Gideon overruled Betts v. Brady and held the guarantee of counsel is a fundamental right \"made obligatory upon the States by the Fourteenth Amendment\": \"any person haled into court, who is too poor to hire a lawyer, cannot be assured a fair trial unless counsel is provided for him.\"",
  "x": [
   "Gideon held the guarantee of counsel is obligatory on the states.",
   "Gideon involved a noncapital felony and still required appointed counsel.",
   "That was the Betts v. Brady approach, which Gideon overruled."
  ],
  "src": "Gideon v. Wainwright, 372 U.S. 335 (1963)",
  "url": "https://www.law.cornell.edu/supremecourt/text/372/335",
  "app": true
 },
 {
  "id": "cra-5",
  "t": "crim",
  "topic": "Protection of accused persons",
  "q": "Dana is convicted of robbery on video, DNA, and her own confession. She claims ineffective assistance because her lawyer failed to call a character witness. The court finds the lawyer's performance deficient, but also finds no reasonable probability that the result would have been different with the witness. Does her claim succeed?",
  "a": "No, because she must show both deficient performance and prejudice to the defense.",
  "d": [
   "Yes, because deficient performance by itself violates the Sixth Amendment.",
   "Yes, because prejudice is presumed whenever defense counsel makes an error.",
   "No, because a convicted defendant may never challenge trial counsel's choices."
  ],
  "why": "Strickland requires deficient performance and prejudice: \"a reasonable probability that, but for counsel's unprofessional errors, the result of the proceeding would have been different.\" The court found none, and relief requires \"both showings.\"",
  "x": [
   "Strickland has two components, and failing either one defeats the claim.",
   "Strickland says the defendant must show prejudice; here the court found none.",
   "Strickland allows such claims; this one fails only for lack of prejudice."
  ],
  "src": "Strickland v. Washington, 466 U.S. 668 (1984)",
  "url": "https://www.law.cornell.edu/supremecourt/text/466/668",
  "app": true
 },
 {
  "id": "cra-6",
  "t": "crim",
  "topic": "General principles",
  "q": "A state statute lets a jury convict a defendant of theft if the prosecution proves each element of the crime by a preponderance of the evidence. At Pat's theft trial the judge instructs the jury under the statute, and the jury convicts. Pat appeals, arguing that the conviction violates due process. Is Pat correct?",
  "a": "Yes, because due process requires proof beyond a reasonable doubt of every fact of the crime.",
  "d": [
   "No, because each state is free to set the burden of proof in its own criminal courts.",
   "No, because the reasonable doubt standard binds only federal prosecutions.",
   "Yes, because due process requires proof of guilt to an absolute certainty."
  ],
  "why": "Winship: \"the Due Process Clause protects the accused against conviction except upon proof beyond a reasonable doubt of every fact necessary to constitute the crime with which he is charged.\" A preponderance standard for the elements of theft falls short.",
  "x": [
   "The Due Process Clause sets a floor that a state statute cannot lower.",
   "Winship was a state case and applied the standard through the Due Process Clause.",
   "The required standard is beyond a reasonable doubt, not absolute certainty."
  ],
  "src": "In re Winship, 397 U.S. 358 (1970)",
  "url": "https://www.law.cornell.edu/supremecourt/text/397/358",
  "app": true
 }
];
const d3 = {
 "cr-miranda": "Any routine traffic stop",
 "cr-ramos": "Yes, if the trial judge approves the split",
 "cr-hurtado": "Yes, under the Sixth Amendment",
 "cr-block": "They appear in different chapters of the code",
 "cr-crawford": "The statement was made under oath",
 "cr-riley": "Have the arrestee's lawyer present",
 "cr-carp": "The carrier's consent",
 "cr-terry": "Standing in a high-crime neighborhood",
 "cr-batson": "The judge must declare a mistrial",
 "cr-4th": "A preponderance of the evidence, found by a jury",
 "cr-gant": "The vehicle was parked on a public road",
 "cr-rodriguez": "A dog sniff is part of every traffic stop’s mission",
 "cr-brigham": "A loud argument was reported by a neighbor",
 "cr-kyllo": "The device was used from a public street",
 "cr-quarles": "The officer had probable cause to arrest",
 "cr-schneckloth": "The person signed a written consent form",
 "cr-brady": "The prosecutor acted in good faith",
 "cr-garner": "The suspect was fleeing after a suspected felony"
};
const fix = {
 "cr-block": {
  "why": "Blockburger: \"the test ... is whether each provision requires proof of a fact which the other does not.\""
 },
 "cr-crawford": {
  "q": "An absent witness's testimonial statement is generally admissible for its truth against the accused only if:",
  "a": "The witness is unavailable and the accused could cross-examine before",
  "why": "Crawford: for testimonial evidence the Sixth Amendment demands \"unavailability and a prior opportunity for cross-examination.\" An opportunity is enough; reliability or a hearsay exception is not."
 },
 "cr-gant": {
  "why": "Gant permits a vehicle search incident to arrest only when the arrestee could access the passenger compartment at the time, or officers reasonably believe it contains evidence of the offense of arrest."
 },
 "cr-rodriguez": {
  "why": "Rodriguez: once traffic tasks are complete, an officer may not extend the stop for a dog sniff absent reasonable suspicion; there is no de minimis exception."
 },
 "cr-brigham": {
  "why": "Brigham City permits warrantless home entry when officers have an objectively reasonable basis to believe an occupant is seriously injured or imminently threatened with injury."
 },
 "cr-kyllo": {
  "why": "Kyllo treats as a search technology not in general public use that reveals otherwise unknowable information about a home’s interior."
 },
 "cr-quarles": {
  "why": "Quarles recognizes an exception for custodial questions reasonably prompted by an immediate public-safety concern; officer motivation does not control."
 },
 "cr-schneckloth": {
  "why": "Schneckloth assesses consent under the totality of circumstances; knowledge of the right to refuse is relevant but not a prerequisite."
 },
 "cr-brady": {
  "why": "Brady and Bagley: suppression of favorable, material evidence violates due process regardless of prosecutorial good or bad faith, and no defense request is required."
 },
 "cr-garner": {
  "why": "Garner permits deadly force to prevent escape only when necessary and when the officer has probable cause to believe the suspect poses a significant threat of death or serious physical injury."
 }
};
const whyNot = {
 "cr-miranda": [
  "Arrest alone is not the trigger. Warnings are required when a person in custody is questioned.",
  "Questioning alone is not enough. Miranda left general on-the-scene questioning of people not in custody unaffected.",
  "A driver held in a routine traffic stop is not \"in custody\" for Miranda purposes."
 ],
 "cr-ramos": [
  "Ramos rejected exactly that. Louisiana's 10 to 2 conviction could not stand under the Sixth Amendment.",
  "State law cannot override it. The Sixth Amendment's unanimity rule binds the states through the Fourteenth Amendment.",
  "A judge's approval cannot cure it. The Sixth Amendment requires a unanimous verdict to convict."
 ],
 "cr-hurtado": [
  "The Fifth Amendment does have a grand jury clause, but Hurtado held it does not bind the states.",
  "Hurtado drew no line for violent felonies. It upheld a murder prosecution brought by information.",
  "The Sixth Amendment covers trial rights. The grand jury clause is in the Fifth Amendment."
 ],
 "cr-block": [
  "Blockburger compares what each statute requires the prosecution to prove, not the penalties.",
  "How the charges are split into counts is not the test. Blockburger compares the facts each statute requires.",
  "Where a statute sits in the code is not the test. Blockburger compares the facts each requires."
 ],
 "cr-crawford": [
  "That is the Ohio v. Roberts reliability approach, which Crawford rejected for testimonial statements.",
  "A firmly rooted hearsay exception was one way to meet the Roberts test, which Crawford rejected for testimonial statements.",
  "An oath does not replace cross-examination. Crawford requires unavailability and a prior chance to cross-examine."
 ],
 "cr-riley": [
  "Riley held that the search incident to arrest exception does not cover the data on a cell phone.",
  "Reasonable suspicion is not enough. Riley says officers must generally secure a warrant.",
  "Riley's answer is a warrant. It sets no rule about having the arrestee's lawyer present."
 ],
 "cr-carp": [
  "Carpenter rejected the view that compulsory process such as a subpoena is enough for these records.",
  "The Court declined to extend the third-party, business records doctrine of Smith and Miller to cell-site data.",
  "Carpenter requires a warrant. Records held by the carrier still get Fourth Amendment protection."
 ],
 "cr-terry": [
  "Suspected crime justifies the stop. The frisk also needs a reasonable belief that the person is armed and dangerous.",
  "Silence is not the test. Terry requires a reasonable belief that the person is armed and dangerous.",
  "Location alone is not the test. The officer must reasonably conclude this person is armed and dangerous."
 ],
 "cr-batson": [
  "Not yet. A prima facie showing only shifts the burden to the prosecutor to explain the strikes.",
  "That comes too early. The prosecutor first gets to offer a neutral explanation for the strikes.",
  "Batson requires no mistrial at this stage. The burden shifts to the State to explain."
 ],
 "cr-4th": [
  "The text requires probable cause, a higher standard, and support by oath or affirmation.",
  "The text asks for probable cause supported by oath or affirmation, not a prosecutor's certification.",
  "The text sets probable cause as the standard and gives a jury no role in issuing warrants."
 ],
 "cr-gant": [
  "Gant does not permit a categorical search after every recent occupant’s arrest.",
  "The search-incident-to-arrest exception is limited; it does not mean all warrantless vehicle searches are forbidden.",
  "The car’s location does not replace either Gant condition: possible access or evidence related to the arrest offense."
 ],
 "cr-rodriguez": [
  "The stop cannot be extended for an unrelated sniff without reasonable suspicion once its traffic mission is complete.",
  "A sniff that does not add time may occur during a stop, but it is not part of the traffic mission.",
  "Rodriguez does not ban all sniffs; it limits added detention after the traffic work is done."
 ],
 "cr-brigham": [
  "The emergency-aid rule turns on an objectively reasonable belief of serious or imminent injury, not whether injury has already occurred.",
  "Hot pursuit of a fleeing felon is a separate exception, not the only basis for emergency entry.",
  "A loud argument alone does not establish that an occupant is seriously injured or imminently threatened."
 ],
 "cr-kyllo": [
  "A public location does not defeat the rule when the technology reveals otherwise unknowable details of the home’s interior.",
  "Kyllo does not require physical contact; the technology-based search can occur without entering or touching the home.",
  "The rule concerns technology not in general public use that reveals otherwise unknowable interior information."
 ],
 "cr-quarles": [
  "Quarles creates a narrow exception for immediate public-safety questions.",
  "The exception is not a general guilt-based dispensation from Miranda.",
  "Probable cause to arrest does not itself excuse Miranda warnings."
 ],
 "cr-schneckloth": [
  "The Court rejected a rule requiring proof that the person knew of the right to refuse.",
  "A warrantless consent search is a recognized exception when consent is voluntary.",
  "A signed form may be evidence of consent, but voluntariness still depends on the totality of circumstances."
 ],
 "cr-brady": [
  "Bagley explains that the disclosure duty does not require a defense request.",
  "Bad faith is not required for a due-process violation under Brady.",
  "A prosecutor’s good faith does not excuse suppression of material favorable evidence."
 ],
 "cr-garner": [
  "Fleeing after a felony suspicion alone does not justify deadly force; the significant-threat requirement still applies.",
  "Garner permits deadly force in the narrow circumstances it identifies; it does not impose a categorical ban.",
  "Felony suspicion and flight alone do not establish the required significant threat."
 ]
};
const levelById = {
 "cr-miranda": 1, "cr-ramos": 1, "cr-hurtado": 2, "cr-block": 2,
 "cr-crawford": 2, "cr-riley": 1, "cr-carp": 3, "cr-terry": 2,
 "cr-batson": 3, "cr-4th": 1, "cr-gant": 3, "cr-rodriguez": 3,
 "cr-brigham": 2, "cr-kyllo": 3, "cr-quarles": 3, "cr-schneckloth": 2,
 "cr-brady": 2, "cr-garner": 3,
 "cra-1": 3, "cra-2": 3, "cra-3": 3, "cra-4": 1, "cra-5": 3, "cra-6": 1
};
const mnemonicById = {
 "cr-miranda": "Miranda: custody plus interrogation.",
 "cr-block": "Blockburger asks whether each offense needs an extra fact the other does not.",
 "cr-crawford": "Testimonial statement: unavailable witness plus a prior chance to cross-examine.",
 "cr-gant": "Gant: reach the car, or expect evidence of the arrest offense.",
 "cr-terry": "Terry frisk: armed and dangerous.",
 "cr-brady": "Brady: favorable plus material; bad faith and a defense request are not required.",
 "cra-5": "Strickland: deficient performance plus prejudice."
};
for (const q of rules.concat(apps)) {
  q.lvl = levelById[q.id];
  if (mnemonicById[q.id]) q.mnemonic = mnemonicById[q.id];
}
window.DDQuestionModules.crim = {rules, apps, d3, fix, whyNot};
})();
