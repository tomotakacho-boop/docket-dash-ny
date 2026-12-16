/* Constitutional Law: recall/app questions and their keyed audit data. */
(() => {
const {Q: makeQ, frcp, fre, usc, ucc, ny, scotus, CONST, BOR, AMEND, MBE} = window.DDQuestionCore;
const rules = [];
const Q = (...args) => makeQ(rules, ...args);
Q('cl-veto', 'conlaw', 'Separation of powers', 'Congress overrides a presidential veto with:',
  'Two thirds of each House', 'Two thirds of the Senate alone', 'Three fifths of each House',
  'Article I, § 7: the bill becomes law if "two thirds of that House shall agree to pass the Bill" and it is "approved by two thirds" of the other House.', ['U.S. Const. art. I, § 7', CONST]);
Q('cl-treaty', 'conlaw', 'Separation of powers', 'The President makes a treaty with the consent of:',
  'Two thirds of the Senators present', 'A majority of both Houses', 'Two thirds of each House',
  'Article II, § 2: the President may make treaties "provided two thirds of the Senators present concur."', ['U.S. Const. art. II, § 2', CONST]);
Q('cl-contracts', 'conlaw', 'Individual rights', 'By its text, the Contracts Clause of Article I, § 10 restricts:',
  'The states', 'Congress', 'Both Congress and the states',
  'Section 10 says "No State shall" pass any "Law impairing the Obligation of Contracts." Section 9, which limits Congress, has no such language.', ['U.S. Const. art. I, § 10', CONST]);
Q('cl-13', 'conlaw', 'Individual rights', 'Which amendment\'s text is not limited to action by a state?',
  'The Thirteenth', 'The Fourteenth, § 1', 'Neither. Both say "No State shall"',
  'The Thirteenth says slavery shall not "exist within the United States." Section 1 of the Fourteenth begins "No State shall."', ['U.S. Const. amends. XIII, XIV', AMEND]);
Q('cl-orig', 'conlaw', 'Judicial review', 'The Supreme Court has original jurisdiction over:',
  'Cases in which a State is a party', 'All federal question cases', 'Suits between citizens of different states',
  'Article III, § 2: original jurisdiction covers cases "affecting Ambassadors, other public Ministers and Consuls, and those in which a State shall be Party."', ['U.S. Const. art. III, § 2', CONST]);
Q('cl-lopez', 'conlaw', 'Nation and states', 'Under Lopez, Congress may regulate the channels and instrumentalities of interstate commerce, and:',
  'Activities that substantially affect interstate commerce', 'Any activity with some effect on commerce', 'Any activity Congress finds harmful',
  'Lopez names three categories: channels, instrumentalities and persons or things in interstate commerce, and "activities that substantially affect interstate commerce."', scotus('United States v. Lopez, 514 U.S. 549 (1995)', '514/549'));
Q('cl-lujan', 'conlaw', 'Judicial review', 'The constitutional minimum for standing is:',
  'Injury in fact, causation, redressability', 'Injury in fact, ripeness, finality', 'A federal question and a real dispute',
  'Lujan: "the irreducible constitutional minimum of standing contains three elements," an injury in fact, a causal connection, and likely redress by a favorable decision.', scotus('Lujan v. Defenders of Wildlife, 504 U.S. 555 (1992)', '504/555'));
Q('cl-brand', 'conlaw', 'Individual rights', 'A state may punish advocacy of force or lawbreaking only when the advocacy is:',
  'Directed to, and likely to produce, imminent lawless action', 'A clear and present danger to public order', 'Likely to cause unrest at some future time',
  'Brandenburg: only advocacy "directed to inciting or producing imminent lawless action and ... likely to incite or produce such action."', scotus('Brandenburg v. Ohio, 395 U.S. 444 (1969)', '395/444'));
Q('cl-11', 'conlaw', 'Nation and states', 'By its text, the Eleventh Amendment bars federal suits against a state brought by:',
  'Citizens of another state or of a foreign state', 'The United States', 'Another state',
  'The text covers suits "against one of the United States by Citizens of another State, or by Citizens or Subjects of any Foreign State."', ['U.S. Const. amend. XI', AMEND]);
Q('cl-young', 'conlaw', 'Separation of powers', 'In Justice Jackson\'s Youngstown framework, presidential power is "at its lowest ebb" when the President acts:',
  'Against the expressed or implied will of Congress', 'Where Congress has said nothing', 'Without first asking a court',
  'Jackson\'s third category: "measures incompatible with the expressed or implied will of Congress." Silence is the "zone of twilight."', scotus('Youngstown Sheet & Tube Co. v. Sawyer, 343 U.S. 579 (1952)', '343/579'));
Q('cl-rucho', 'conlaw', 'Judicial review', 'Under Rucho v. Common Cause, a federal constitutional challenge to partisan gerrymandering is generally:',
  'Nonjusticiable in federal court', 'Justiciable whenever plaintiffs show partisan intent', 'Justiciable whenever a map gives one party a durable advantage',
  'Rucho held that claims challenging partisan gerrymandering present political questions beyond the reach of the federal courts; the Court distinguished other redistricting claims.', scotus('Rucho v. Common Cause, 588 U.S. 684 (2019)', '18-422'));
Q('cl-race', 'conlaw', 'Individual rights', 'A governmental racial classification is reviewed under:',
  'Strict scrutiny, regardless of the government level or the race burdened', 'Intermediate scrutiny if the classification is remedial', 'Rational-basis review unless the classification burdens a minority group',
  'Adarand states that all racial classifications imposed by any federal, state, or local governmental actor are subject to strict scrutiny.', scotus('Adarand Constructors, Inc. v. Peña, 515 U.S. 200 (1995)', '515/200'));
Q('cl-sex', 'conlaw', 'Individual rights', 'Under United States v. Virginia, a sex-based classification must be supported by:',
  'An exceedingly persuasive justification, with means substantially related to important objectives', 'A rational relationship to a legitimate objective', 'A compelling interest and the least restrictive means',
  'Virginia applied intermediate scrutiny: the State must provide an exceedingly persuasive justification, and the classification must serve important objectives through substantially related means.', scotus('United States v. Virginia, 518 U.S. 515 (1996)', '518/515'));
Q('cl-content', 'conlaw', 'Individual rights', 'A law that restricts speech based on its topic or message is ordinarily subject to:',
  'Strict scrutiny', 'Intermediate scrutiny whenever it is content neutral in purpose', 'Rational-basis review if the government says its purpose is benign',
  'Reed holds that a facially content-based restriction is subject to strict scrutiny, even if the government claims a benign motive.', scotus('Reed v. Town of Gilbert, 576 U.S. 155 (2015)', '13-502'));
Q('cl-exempt', 'conlaw', 'Individual rights', 'A government rule burdens religious exercise and gives officials discretion to grant individualized exemptions. Under Fulton, the rule must satisfy:',
  'Strict scrutiny', 'Rational-basis review because exemptions are discretionary', 'Intermediate scrutiny only if the rule targets a named religion',
  'Fulton held that a rule is not generally applicable when it permits individualized exemptions; burdening religious exercise in that setting triggers strict scrutiny.', scotus('Fulton v. City of Philadelphia, 593 U.S. 522 (2021)', '19-123'));
Q('cl-preempt', 'conlaw', 'Nation and states', 'When federal law occupies the field of alien registration, a state may:',
  'Not impose its own registration penalties, even if they are complementary to federal law', 'Add matching penalties if they do not conflict with federal penalties', 'Regulate registration unless Congress expressly forbids state penalties',
  'Arizona held that federal alien-registration law occupies the field and preempts state penalties, including provisions that add to or complement the federal scheme.', scotus('Arizona v. United States, 567 U.S. 387 (2012)', '11-182'));
Q('cl-np', 'conlaw', 'Nation and states', 'Under McCulloch v. Maryland, Congress may choose means that are:',
  'Appropriate and plainly adapted to a legitimate constitutional end, not prohibited, and consistent with the Constitution', 'Absolutely necessary in the sense that no other means could work', 'Convenient to a legitimate end even if another constitutional provision prohibits them',
  'McCulloch permits means appropriate and plainly adapted to an enumerated legitimate end, provided they are not prohibited and are consistent with the Constitution.', scotus('McCulloch v. Maryland, 17 U.S. 316 (1819)', '17/316'));
Q('cl-priv', 'conlaw', 'Separation of powers', 'A President asserts a generalized confidentiality privilege against a specific evidentiary subpoena in a criminal trial. Under United States v. Nixon, the claim:',
  'Must yield to a demonstrated, specific need for evidence in the pending criminal trial', 'Is absolute whenever the President asserts confidentiality', 'Can be overcome only by proof that the President personally committed a crime',
  'Nixon rejected an absolute, generalized privilege against the demonstrated specific need for relevant evidence in a criminal trial and required in-camera review of the materials.', scotus('United States v. Nixon, 418 U.S. 683 (1974)', '418/683'));
const apps = [
 {
  "id": "cla-1",
  "t": "conlaw",
  "topic": "The nature of judicial review",
  "q": "A federal agency funds a dam abroad that threatens the habitat of an endangered crocodile. A researcher who visited the site once, years ago, sues in federal court to stop the funding. Her affidavit says only that she intends to return \"some day\"; she has no travel plans and names no date. Does she have standing?",
  "a": "No, because a \"some day\" intent with no concrete plans shows no actual or imminent injury.",
  "d": [
   "Yes, because any citizen may sue to make the federal government obey the law.",
   "Yes, because she personally saw the species at the site on her past visit.",
   "No, because federal courts may never review how an agency spends federal funds."
  ],
  "why": "Lujan held that \"some day\" intentions, \"without any description of concrete plans,\" \"do not support a finding of the 'actual or imminent' injury that our cases require.\" Her vague wish to return is not an injury in fact.",
  "x": [
   "A general interest in lawful government is not a concrete, personal injury.",
   "A past visit alone shows no actual or imminent injury from the new project.",
   "Courts can review agency action; her suit fails for lack of an injury in fact."
  ],
  "src": "Lujan v. Defenders of Wildlife, 504 U.S. 555 (1992)",
  "url": "https://www.law.cornell.edu/supremecourt/text/504/555",
  "app": true
 },
 {
  "id": "cla-2",
  "t": "conlaw",
  "topic": "The separation of powers",
  "q": "A federal statute lets the Attorney General suspend the deportation of certain aliens, but says either House of Congress may cancel a suspension by resolution. The Attorney General suspends Dev's deportation. The House alone passes a resolution canceling it; the resolution is never sent to the Senate or the President. Is the resolution valid?",
  "a": "No, because legislative action must pass both Houses and be presented to the President.",
  "d": [
   "Yes, because Congress may keep a veto over any power it delegates by statute.",
   "Yes, because Congress has full power over immigration and naturalization.",
   "No, because only the Senate may overturn a decision of the Attorney General."
  ],
  "why": "In Chadha the one-House veto was \"essentially legislative in purpose and effect,\" and \"Amendment and repeal of statutes, no less than enactment, must conform with Art. I.\" Without passage by both Houses and presentment, the resolution is invalid.",
  "x": [
   "Delegating a power does not let one House undo its use without following Article I.",
   "Power over the subject does not excuse Congress from bicameralism and presentment.",
   "The Senate acting alone would have the same defect as the House acting alone."
  ],
  "src": "INS v. Chadha, 462 U.S. 919 (1983)",
  "url": "https://www.law.cornell.edu/supremecourt/text/462/919",
  "app": true
 },
 {
  "id": "cla-3",
  "t": "conlaw",
  "topic": "Nation and states",
  "q": "A federal statute orders every county sheriff to run background checks on local handgun buyers as part of a federal regulatory program. The duty is temporary and leaves the sheriffs no policy choices. A county sheriff sues to block the mandate. Is the mandate constitutional?",
  "a": "No, because Congress may not command state or local officers to run a federal program.",
  "d": [
   "Yes, because the duty is temporary and involves no policymaking by the sheriff.",
   "Yes, because the Supremacy Clause lets Congress direct the work of state officers.",
   "No, but only if the sheriff proves the checks burden his office more than they help."
  ],
  "why": "Printz: the Federal Government may not \"command the States' officers, or those of their political subdivisions, to administer or enforce a federal regulatory program.\" \"It matters not whether policymaking is involved.\"",
  "x": [
   "Printz says it does not matter whether policymaking is involved.",
   "Federal law is supreme, but Congress cannot conscript state officers to enforce it.",
   "Printz says no case-by-case weighing of burdens or benefits is necessary."
  ],
  "src": "Printz v. United States, 521 U.S. 898 (1997)",
  "url": "https://www.law.cornell.edu/supremecourt/text/521/898",
  "app": true
 },
 {
  "id": "cla-4",
  "t": "conlaw",
  "topic": "Nation and states",
  "q": "To save landfill space, State A bans bringing in solid waste that originated outside the state, while in-state waste may still go to the same landfills. Out-of-state waste is no more harmful than in-state waste. Congress has not legislated on the subject. An out-of-state hauler challenges the ban. Is the ban constitutional?",
  "a": "No, because it discriminates against out-of-state articles based only on their origin.",
  "d": [
   "Yes, because solid waste has no value and so is not an article of commerce.",
   "Yes, because saving landfill space is a legitimate state purpose.",
   "No, because a state may never regulate waste disposal inside its borders."
  ],
  "why": "Philadelphia v. New Jersey: \"whatever New Jersey's ultimate purpose, it may not be accomplished by discriminating against articles of commerce coming from outside the State unless there is some reason, apart from their origin, to treat them differently.\" No such reason exists here.",
  "x": [
   "The Court held that all objects of interstate trade merit Commerce Clause protection.",
   "A legitimate purpose cannot be pursued by discriminating on origin alone.",
   "A state may slow the flow of all waste; it may not single out outside waste."
  ],
  "src": "City of Philadelphia v. New Jersey, 437 U.S. 617 (1978)",
  "url": "https://www.law.cornell.edu/supremecourt/text/437/617",
  "app": true
 },
 {
  "id": "cla-5",
  "t": "conlaw",
  "topic": "Individual rights",
  "q": "At a political rally outside city hall, a protester burns an American flag that he owns to protest government policy. No one is hurt and there is no disturbance, but several onlookers are seriously offended. He is convicted under a state law making it a crime to desecrate a flag in a way the actor knows will seriously offend onlookers. Is the conviction constitutional?",
  "a": "No, because a state may not ban expression of an idea just because society finds it offensive.",
  "d": [
   "Yes, because burning a flag is conduct, not speech, so the First Amendment does not apply.",
   "Yes, because the state's interest in the flag as a national symbol justifies it.",
   "Yes, because the onlookers at the rally were in fact seriously offended."
  ],
  "why": "Texas v. Johnson: \"the government may not prohibit the expression of an idea simply because society finds the idea itself offensive or disagreeable.\" The state's interest in the flag as a symbol does not \"justify his criminal conviction for engaging in political expression.\"",
  "x": [
   "The Court treated the flag burning as expressive conduct protected by the First Amendment.",
   "The Court held that the symbol interest did not justify the conviction.",
   "Offense to the audience is exactly the ground the Court said cannot support a ban."
  ],
  "src": "Texas v. Johnson, 491 U.S. 397 (1989)",
  "url": "https://www.law.cornell.edu/supremecourt/text/491/397",
  "app": true
 },
 {
  "id": "cla-6",
  "t": "conlaw",
  "topic": "The separation of powers",
  "q": "During Senate floor debate on a defense spending bill, a Senator says in her speech that a named contractor committed fraud. The contractor sues the Senator for defamation in state court. The suit is based only on the words of the floor speech. May the court hold the Senator liable for the speech?",
  "a": "No, because a Senator may not be questioned elsewhere for a speech or debate in the Senate.",
  "d": [
   "Yes, because the clause protects members of Congress only from arrest.",
   "Yes, because false statements of fact get no First Amendment protection.",
   "No, because the Eleventh Amendment bars all suits against federal officials."
  ],
  "why": "Article I, § 6 says of Senators and Representatives: \"for any Speech or Debate in either House, they shall not be questioned in any other Place.\" A state court defamation suit over a floor speech questions the Senator in another place.",
  "x": [
   "The clause has a separate guarantee for speech or debate, beyond the arrest privilege.",
   "The bar comes from Article I, § 6, whatever the First Amendment protects.",
   "The Eleventh Amendment concerns suits against a state, not against a Senator."
  ],
  "src": "U.S. Const. art. I, § 6",
  "url": "https://www.archives.gov/founding-docs/constitution-transcript",
  "app": true
 }
];
const d3 = {
 "cl-veto": "A majority of each House",
 "cl-treaty": "A majority of the Senators present",
 "cl-contracts": "Neither. It binds only private parties",
 "cl-13": "Both. Each reaches private conduct",
 "cl-orig": "Admiralty and maritime cases",
 "cl-lopez": "Only goods that actually cross a state line",
 "cl-lujan": "Injury in fact, exhaustion, mootness",
 "cl-brand": "Deeply offensive to those who hear it",
 "cl-11": "The state's own citizens",
 "cl-young": "With express authorization from Congress",
 "cl-rucho": "Justiciable whenever challengers invoke the Constitution",
 "cl-race": "Rational-basis review if the classification is imposed by a state",
 "cl-sex": "A substantial relation to any legitimate governmental interest",
 "cl-content": "Rational-basis review if the same law covers every speaker",
 "cl-exempt": "Strict scrutiny only when a rule expressly names religious conduct",
 "cl-preempt": "Regulate registration if state penalties are less severe than federal penalties",
 "cl-np": "Expressly enumerated as a separate congressional power",
 "cl-priv": "Is unreviewable by courts because it concerns the executive branch"
};
const fix = {
 "cl-13": {
  "q": "Which is not limited by its text to action by a state: the Thirteenth Amendment or the Equal Protection Clause?",
  "a": "The Thirteenth Amendment",
  "d": [
   "The Equal Protection Clause",
   "Neither. Both say \"No State shall\"",
   "Both. Each reaches private conduct"
  ],
  "why": "The Thirteenth says slavery shall not \"exist within the United States.\" The Equal Protection Clause sits in the sentence of the Fourteenth, § 1 that begins \"No State shall.\""
 }
};
const whyNot = {
 "cl-veto": [
  "Both chambers must vote. Two thirds of the Senate alone is the vote for treaties and impeachment convictions.",
  "Article I, § 7 sets the override vote at two thirds of each House, not three fifths.",
  "A majority is not enough to override. Article I, § 7 requires two thirds of each House."
 ],
 "cl-treaty": [
  "The House has no role. Article II, § 2 requires only the Senate to concur.",
  "Two thirds of each House is the vote to override a veto. Treaties need only the Senate.",
  "A majority of Senators is not enough. Article II, § 2 requires two thirds of those present."
 ],
 "cl-contracts": [
  "The clause sits in Section 10, which begins \"No State shall.\" It does not mention Congress.",
  "Only the states are named. Section 9, the list of limits on Congress, has no contracts language.",
  "The clause limits government, not private parties. It bars a state from passing a law impairing contracts."
 ],
 "cl-13": [
  "The Equal Protection Clause is in the sentence that begins \"No State shall,\" so its text is limited to states.",
  "Only the Fourteenth says \"No State shall.\" The Thirteenth says slavery shall not exist within the United States.",
  "The Equal Protection Clause's text reaches only states: \"No State shall ... deny to any person\" equal protection."
 ],
 "cl-orig": [
  "Federal question cases are within the federal judicial power, but the Supreme Court hears them on appeal, not as an original matter.",
  "Suits between citizens of different states fall under the Court's appellate jurisdiction, not its original jurisdiction.",
  "Admiralty cases are within the judicial power, but Article III gives the Supreme Court only appellate jurisdiction over them."
 ],
 "cl-lopez": [
  "Lopez chose \"substantially affects\" over merely \"affects.\" Some effect on commerce is not enough.",
  "Harm is not the test. Lopez refused to turn the commerce power into a general police power.",
  "Too narrow. Lopez lets Congress reach activities, not just goods, when they substantially affect interstate commerce."
 ],
 "cl-lujan": [
  "Ripeness and finality are not among Lujan's three elements. The other two are causation and redressability.",
  "Lujan lists three elements: injury in fact, a causal connection, and redressability. A federal question is not one of them.",
  "Exhaustion and mootness are not among Lujan's three elements. The other two are causation and redressability."
 ],
 "cl-brand": [
  "That is the older test from Schenck. Brandenburg requires advocacy aimed at, and likely to produce, imminent lawless action.",
  "Brandenburg requires imminent lawless action. Possible unrest at some future time is not enough.",
  "Offense to listeners is not the test. Brandenburg asks whether the speech incites imminent lawless action."
 ],
 "cl-11": [
  "The text names only suits by citizens. It does not mention suits by the United States.",
  "The text names only citizens of another state or a foreign state, not another state itself.",
  "The text speaks of citizens of \"another State.\" It does not mention a state's own citizens."
 ],
 "cl-young": [
  "Congressional silence is Jackson's middle category, the \"zone of twilight,\" not the lowest ebb.",
  "Jackson's categories turn on what Congress has done, not on whether the President asked a court first.",
  "That is the opposite end. With congressional authorization the President's authority is \"at its maximum.\""
 ],
 "cl-rucho": [
  "Partisan intent alone does not supply a judicially manageable standard; Rucho held these claims nonjusticiable in federal court.",
  "A durable partisan advantage is not itself a federal judicial standard for resolving the claim.",
  "Rucho did not make all redistricting disputes nonjusticiable; it addressed partisan-gerrymandering claims."
 ],
 "cl-race": [
  "Strict scrutiny applies to racial classifications even when the government describes them as remedial.",
  "Adarand rejects intermediate scrutiny for governmental racial classifications.",
  "Strict scrutiny applies to all governmental racial classifications, not only those burdening minority groups."
 ],
 "cl-sex": [
  "Virginia requires more than rational-basis review: important objectives and substantially related means.",
  "The standard is intermediate scrutiny, not strict scrutiny's compelling-interest and least-restrictive-means test.",
  "An exceedingly persuasive justification is required even when the State asserts a benign purpose."
 ],
 "cl-content": [
  "A facially content-based rule triggers strict scrutiny even if the government offers a benign purpose.",
  "A restriction based on topic or message is not content neutral merely because the purpose is benign.",
  "A benign purpose does not reduce scrutiny of a facially content-based speech restriction."
 ],
 "cl-exempt": [
  "Individualized exemptions defeat general applicability; under Fulton, strict scrutiny applies.",
  "Fulton did not require targeting a named religion; discretionary exemptions are enough to trigger scrutiny.",
  "The exemption structure matters even if the rule does not name or target a religion."
 ],
 "cl-preempt": [
  "Arizona found a federal field; a state cannot add penalties even when they complement federal rules.",
  "Complementary state penalties remain preempted when Congress has occupied the field.",
  "Arizona found field preemption without requiring an express congressional prohibition of every state penalty."
 ],
 "cl-np": [
  "McCulloch rejected a reading that limits Congress to means absolutely indispensable to its ends.",
  "The means must be appropriate and plainly adapted, but need not be the only possible means.",
  "The Necessary and Proper Clause does not authorize a means prohibited by the Constitution."
 ],
 "cl-priv": [
  "Nixon rejected an absolute privilege against the specific evidentiary need shown in a criminal trial.",
  "A generalized confidentiality claim does not require proof that the President committed a crime before evidence can be reviewed.",
  "Nixon recognized a presumptive privilege but held that specific need can overcome it, with in-camera review."
 ]
};
const levels = {
  'cl-veto': 1, 'cl-treaty': 1, 'cl-contracts': 1, 'cl-13': 2, 'cl-orig': 1,
  'cl-lopez': 2, 'cl-lujan': 2, 'cl-brand': 3, 'cl-11': 1, 'cl-young': 3,
  'cl-rucho': 2, 'cl-race': 2, 'cl-sex': 2, 'cl-content': 2, 'cl-exempt': 3,
  'cl-preempt': 3, 'cl-np': 2, 'cl-priv': 3,
  'cla-1': 3, 'cla-2': 3, 'cla-3': 3, 'cla-4': 3, 'cla-5': 2, 'cla-6': 3
};
const mnemonics = {
  'cl-veto': 'Override: two thirds of each House.',
  'cl-treaty': 'Treaty vote: two thirds of Senators present; the House does not vote.',
  'cl-lujan': 'Standing: Injury, Causation, Redressability (ICR).',
  'cl-brand': 'Brandenburg: directed at imminent lawbreaking and likely to produce it.',
  'cl-young': 'Youngstown: against Congress is lowest ebb; with Congress is highest.',
  'cl-exempt': 'Fulton: individualized exemptions break general applicability.',
  'cl-priv': 'Nixon: a presumptive privilege can yield to a specific need in a criminal trial.'
};
for (const q of [...rules, ...apps]) {
  q.lvl = levels[q.id];
  if (mnemonics[q.id]) q.mnemonic = mnemonics[q.id];
}
window.DDQuestionModules.conlaw = {rules, apps, d3, fix, whyNot};
})();
