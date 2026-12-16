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
 "cr-4th": "A preponderance of the evidence, found by a jury"
};
const fix = {
 "cr-block": {
  "why": "Blockburger: \"the test ... is whether each provision requires proof of a fact which the other does not.\""
 },
 "cr-crawford": {
  "q": "An absent witness's testimonial statement is generally admissible for its truth against the accused only if:",
  "a": "The witness is unavailable and the accused could cross-examine before",
  "why": "Crawford: for testimonial evidence the Sixth Amendment demands \"unavailability and a prior opportunity for cross-examination.\" An opportunity is enough; reliability or a hearsay exception is not."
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
 ]
};
window.DDQuestionModules.crim = {rules, apps, d3, fix, whyNot};
})();
