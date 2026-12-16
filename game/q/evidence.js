/* Evidence: recall/app questions and their keyed audit data. */
(() => {
const {Q: makeQ, frcp, fre, usc, ucc, ny, scotus, CONST, BOR, AMEND, MBE} = window.DDQuestionCore;
const rules = [];
const Q = (...args) => makeQ(rules, ...args);
Q('ev-407', 'evidence', 'Relevancy', 'After a customer falls, the store repairs the step. The customer offers the repair to prove negligence. Admissible?',
  'No. A later repair cannot prove negligence', 'Yes. It is the store\'s own conduct', 'Yes, if the repair was made within a year',
  'Subsequent measures are "not admissible to prove negligence; culpable conduct; a defect in a product or its design; or a need for a warning or instruction."', fre('407'));
Q('ev-407b', 'evidence', 'Relevancy', 'For which purpose may a court admit a subsequent remedial measure?',
  'Impeachment, or disputed ownership or control', 'Proving a defect in the product\'s design', 'Proving the need for a warning',
  'The court may admit it "for another purpose, such as impeachment or, if disputed, proving ownership, control, or the feasibility of precautionary measures."', fre('407'));
Q('ev-801', 'evidence', 'Hearsay', 'The plaintiff offers the defendant\'s own out-of-court statement against the defendant. Under the Federal Rules it is:',
  'Not hearsay', 'Hearsay that fits an exception', 'Admissible only if against interest when made',
  'Rule 801(d)(2) lists an opposing party\'s statement, offered against that party, among statements that are "not hearsay."', fre('801(d)(2)'));
Q('ev-803-2', 'evidence', 'Hearsay', 'Which statement is an excited utterance?',
  'One about a startling event, made under the stress it caused', 'One describing an event, made while perceiving it', 'One made while believing death was imminent',
  'Rule 803(2): "A statement relating to a startling event or condition, made while the declarant was under the stress of excitement that it caused."', fre('803(2)'));
Q('ev-804', 'evidence', 'Hearsay', 'The dying declaration exception applies in which proceedings?',
  'Homicide prosecutions and civil cases', 'Any criminal prosecution', 'Only cases where the declarant in fact died',
  'Rule 804(b)(2) applies "in a prosecution for homicide or in a civil case." The declarant must be unavailable but need not have died.', fre('804(b)(2)'));
Q('ev-609', 'evidence', 'Presentation of evidence', 'A witness has a three-year-old misdemeanor conviction for an offense whose elements require proof that the witness knowingly made a false statement. Offered to impeach, the court:',
  'Must admit it', 'May admit it after Rule 403 balancing', 'Must exclude it because it is not a felony',
  'For any crime "regardless of the punishment," the evidence "must be admitted" if the court can readily determine that an element was a dishonest act or false statement.', fre('609(a)(2)'));
Q('ev-409', 'evidence', 'Relevancy', '"I\'ll pay your hospital bill. I ran the red light." Offered to prove liability, what does Rule 409 keep out?',
  'Only the offer to pay the bill', 'Both sentences', 'Neither sentence',
  'Rule 409 bars offers to pay medical expenses to prove liability. Its note says the rule "does not extend to conduct or statements not a part of the act" of offering to pay.', fre('409'));
Q('ev-411', 'evidence', 'Relevancy', 'Evidence that a party carried liability insurance may be admitted to prove:',
  'A witness\'s bias or prejudice', 'That the party acted negligently', 'That the party acted wrongfully',
  'Insurance is not admissible to prove negligent or wrongful conduct, but may come in "for another purpose, such as proving a witness\'s bias or prejudice or proving agency, ownership, or control."', fre('411'));
Q('ev-702', 'evidence', 'Presentation of evidence', 'Who bears the burden on the Rule 702 requirements for expert testimony, and by what standard?',
  'The proponent, more likely than not', 'The opponent, more likely than not', 'The proponent, by clear and convincing evidence',
  'Since December 1, 2023 the rule requires that "the proponent demonstrates to the court that it is more likely than not" that each requirement is met.', fre('702'));
Q('ev-803-18', 'evidence', 'Hearsay', 'A statement in a learned treatise is admitted under Rule 803(18). How does the jury get it?',
  'Read into evidence, not received as an exhibit', 'Received as an exhibit for the jury room', 'Summarized by the judge only',
  'Rule 803(18): "If admitted, the statement may be read into evidence but not received as an exhibit."', fre('803(18)'));
Q('ev-1002', 'evidence', 'Writings, recordings, photographs', 'To prove the content of a writing, Rule 1002 requires what, unless a rule or statute says otherwise?',
  'The original', 'Testimony from anyone who read it', 'A sworn summary',
  'Rule 1002: "An original writing, recording, or photograph is required in order to prove its content unless these rules or a federal statute provides otherwise."', fre('1002'));
Q('ev-606', 'evidence', 'Presentation of evidence', 'In an inquiry into a verdict\'s validity, a juror may testify that:',
  'Extraneous prejudicial information was improperly brought to the jury\'s attention', 'A juror misunderstood the instructions', 'Jurors pressured each other while deliberating',
  'Rule 606(b) bars testimony about deliberations and mental processes, but permits testimony about whether extraneous prejudicial information was improperly brought to the jury\'s attention, an outside influence was improperly brought to bear, or a mistake was made entering the verdict form.', fre('606(b)'));
Q('ev-601', 'evidence', 'Presentation of evidence', 'In a federal diversity case on a state-law claim, which law governs a witness\'s competency?',
  'State law', 'Federal common law', 'The trial judge\'s discretion',
  'Rule 601: "in a civil case, state law governs the witness\'s competency regarding a claim or defense for which state law supplies the rule of decision."', fre('601'));
const apps = [
 {
  "id": "eva-1",
  "t": "evidence",
  "topic": "Relevancy",
  "q": "Dan is on trial for robbing a bank in 2025. He does not testify. The prosecutor offers evidence that Dan robbed two convenience stores in 2019, and tells the court the only purpose is to show that Dan is the kind of person who commits robberies and so likely robbed the bank. Dan objects. Is the evidence admissible for that purpose?",
  "a": "No, because other crimes may not be used to prove character and conduct in line with it",
  "d": [
   "Yes, because prior robberies make it more likely that Dan committed this robbery",
   "Yes, because a criminal defendant's character is always in issue",
   "No, because evidence of other crimes is inadmissible for every purpose"
  ],
  "why": "Rule 404(b)(1): evidence of any other crime \"is not admissible to prove a person’s character in order to show that on a particular occasion the person acted in accordance with the character.\" The prosecutor's only stated purpose is exactly that forbidden propensity use.",
  "x": [
   "Relevance through propensity is the very inference Rule 404(b)(1) forbids.",
   "A defendant's character is not automatically in issue; Rule 404(b)(1) bars using other crimes to prove it here.",
   "Other crimes may be admissible for another purpose, such as motive, intent, or identity; none was offered here."
  ],
  "src": "Fed. R. Evid. 404(b)",
  "url": "https://www.law.cornell.edu/rules/fre/rule_404",
  "app": true
 },
 {
  "id": "eva-2",
  "t": "evidence",
  "topic": "Hearsay",
  "q": "A delivery driver employed by Speedy Co. hit a pedestrian while on a delivery. Speedy fired the driver the next week. Two months later, the driver told a neighbor, \"I was texting when I hit her.\" The pedestrian sues only Speedy and calls the neighbor to repeat the statement, arguing it is an employee's statement under Rule 801(d)(2)(D). The employment dates are undisputed. Is it admissible on that ground?",
  "a": "No, because the driver made it after his employment with Speedy had ended",
  "d": [
   "Yes, because it concerns a matter within the scope of the driver's job",
   "Yes, because a statement by anyone involved in the accident counts as a party's statement",
   "No, because an employee's statement can never be used against the employer"
  ],
  "why": "An employee's statement is the employer's own only if it \"was made by the party’s agent or employee on a matter within the scope of that relationship and while it existed\". The driver spoke two months after Speedy fired him, so the relationship no longer existed.",
  "x": [
   "Scope alone is not enough; the statement must also be made while the employment relationship existed.",
   "Rule 801(d)(2) covers specific declarants, such as the party, its agents, and coconspirators; mere involvement in the accident is not enough.",
   "An employee's statement made during the employment on a matter within its scope is admissible against the employer."
  ],
  "src": "Fed. R. Evid. 801(d)(2)(D)",
  "url": "https://www.law.cornell.edu/rules/fre/rule_801",
  "app": true
 },
 {
  "id": "eva-3",
  "t": "evidence",
  "topic": "Hearsay",
  "q": "After a fall, a tenant went to the emergency room and told the treating doctor, \"My lower back has hurt badly since I fell on the stairs this morning.\" In the tenant's suit against the landlord, the tenant calls the doctor to repeat the statement to prove when and how the back pain began. The landlord objects that it is hearsay, noting the tenant is in court and can testify. Should the court admit the statement?",
  "a": "Yes, because it was made for medical treatment and describes symptoms and their cause",
  "d": [
   "No, because the tenant is available to testify in person",
   "No, because the exception covers present symptoms but not their cause",
   "Yes, because any statement made to a doctor is admissible"
  ],
  "why": "Rule 803(4) covers a statement made for medical diagnosis or treatment that \"describes medical history; past or present symptoms or sensations; their inception; or their general cause.\" Rule 803 exceptions apply \"regardless of whether the declarant is available as a witness\".",
  "x": [
   "Rule 803 exceptions apply whether or not the declarant is available to testify.",
   "The rule expressly reaches the inception and general cause of symptoms, such as a fall on stairs.",
   "The statement must be made for, and reasonably pertinent to, diagnosis or treatment; not everything said to a doctor qualifies."
  ],
  "src": "Fed. R. Evid. 803(4)",
  "url": "https://www.law.cornell.edu/rules/fre/rule_803",
  "app": true
 },
 {
  "id": "eva-4",
  "t": "evidence",
  "topic": "Hearsay",
  "q": "In a negligence trial, an eyewitness testified under oath for the plaintiff and was fully cross-examined by the defendant's lawyer. The court later ordered a new trial. Before the retrial of the same claim between the same parties, the eyewitness died. The plaintiff offers the transcript of her earlier testimony, and the defendant objects that it is hearsay. Should the court admit the transcript?",
  "a": "Yes, because she is unavailable and the defendant had the chance and a similar motive to cross",
  "d": [
   "No, because the defendant cannot cross-examine her at the retrial",
   "No, because former testimony is admissible only in criminal cases",
   "Yes, because any statement made under oath is exempt from the hearsay rule"
  ],
  "why": "Death makes the witness unavailable. Her testimony \"was given as a witness at a trial\" and is offered against a party who had \"an opportunity and similar motive to develop it by direct, cross-, or redirect examination.\" The defendant cross-examined her on the same claim, so Rule 804(b)(1) applies.",
  "x": [
   "The rule requires a past opportunity and similar motive to cross-examine, not cross-examination at the current trial.",
   "The former testimony exception applies in civil and criminal cases alike.",
   "An oath alone is not enough; the declarant must be unavailable and the opponent must have had a chance to examine."
  ],
  "src": "Fed. R. Evid. 804(a)(4), (b)(1)",
  "url": "https://www.law.cornell.edu/rules/fre/rule_804",
  "app": true
 },
 {
  "id": "eva-5",
  "t": "evidence",
  "topic": "Presentation of evidence",
  "q": "In a civil trial, defense counsel asks the plaintiff's witness on cross-examination whether she falsely claimed a college degree on a 2022 job application. She denies it. Defense counsel then offers the application and testimony from the employer's records clerk, solely to show the witness has an untruthful character. The witness has no criminal convictions. Is this evidence admissible?",
  "a": "No, because extrinsic evidence may not prove specific acts to attack truthfulness",
  "d": [
   "Yes, because the witness opened the door by denying the act",
   "Yes, because lying on a job application is probative of untruthfulness",
   "No, because such acts may not even be asked about on cross-examination"
  ],
  "why": "Rule 608(b): apart from convictions, \"extrinsic evidence is not admissible to prove specific instances of a witness’s conduct in order to attack or support the witness’s character for truthfulness.\" Counsel could ask about the application on cross but cannot prove it with a document or another witness.",
  "x": [
   "A denial does not open the door; the cross-examiner is limited to the question and may not offer extrinsic proof.",
   "Probative value allows the question on cross-examination, but the rule still bars extrinsic evidence of the act.",
   "The court may allow inquiry on cross-examination into acts probative of untruthfulness; only extrinsic proof is barred."
  ],
  "src": "Fed. R. Evid. 608(b)",
  "url": "https://www.law.cornell.edu/rules/fre/rule_608",
  "app": true
 },
 {
  "id": "eva-6",
  "t": "evidence",
  "topic": "Presentation of evidence",
  "q": "In a civil trial, a witness cannot recall the details of a meeting. The plaintiff's lawyer hands her her own notes; she reads them silently on the stand, says her memory is refreshed, and testifies from memory. Defense counsel asks to see the notes. The plaintiff objects that they were never offered in evidence. Nobody claims they are privileged or contain unrelated matter. Must the court let the defense inspect the notes?",
  "a": "Yes, because an adverse party may inspect a writing used to refresh memory while testifying",
  "d": [
   "No, because the notes were not offered or admitted into evidence",
   "No, because only the witness's testimony, not the notes, is evidence",
   "Yes, but the defense may not question the witness about the notes"
  ],
  "why": "When a witness uses a writing to refresh memory while testifying, the adverse party \"is entitled to have the writing produced at the hearing, to inspect it, to cross-examine the witness about it, and to introduce in evidence any portion that relates to the witness’s testimony.\"",
  "x": [
   "The right to inspect comes from the witness's use of the writing, not from its being offered in evidence.",
   "True that the testimony is the evidence, but Rule 612 still entitles the adverse party to see the writing.",
   "The adverse party may also cross-examine the witness about the writing and introduce the related portions."
  ],
  "src": "Fed. R. Evid. 612",
  "url": "https://www.law.cornell.edu/rules/fre/rule_612",
  "app": true
 },
 {
  "id": "eva-7",
  "t": "evidence",
  "topic": "Privileges",
  "q": "A State A citizen sues a State B company in federal court in State A, based on diversity, for breach of contract under State A law. The defendant seeks the plaintiff's confidential communications with her accountant. State A law recognizes an accountant-client privilege that covers them; federal common law recognizes no such privilege. No federal claim or defense is in the case. Are the communications privileged?",
  "a": "Yes, because state privilege law governs a claim decided under state law in a civil case",
  "d": [
   "No, because federal common law governs privilege in all federal court cases",
   "No, because privileges apply only in criminal cases",
   "Yes, because federal courts apply every state rule of evidence in diversity cases"
  ],
  "why": "Rule 501 makes federal common law the default, \"But in a civil case, state law governs privilege regarding a claim or defense for which state law supplies the rule of decision.\" State A contract law decides this claim, so State A's accountant-client privilege applies.",
  "x": [
   "Federal common law is only the default; Rule 501 carves out civil claims governed by state law.",
   "Privileges apply in civil cases too, and Rule 501 expressly addresses civil cases.",
   "The Federal Rules of Evidence generally apply in diversity cases; Rule 501 defers to state law only for privilege."
  ],
  "src": "Fed. R. Evid. 501",
  "url": "https://www.law.cornell.edu/rules/fre/rule_501",
  "app": true
 },
 {
  "id": "eva-8",
  "t": "evidence",
  "topic": "Writings and recordings",
  "q": "In a breach of contract trial, the plaintiff offers a photocopy of the signed contract to prove its terms. The original is in the plaintiff's office safe. The defendant admits that the original is authentic and that the photocopy is accurate, and points to no unfairness, but objects that the best evidence rule requires the original. Should the court admit the photocopy?",
  "a": "Yes, because a duplicate is admissible when authenticity and fairness are not questioned",
  "d": [
   "No, because the original exists and is available to the plaintiff",
   "No, because a duplicate is admissible only if the original is lost or destroyed",
   "Yes, because the best evidence rule does not apply to contracts"
  ],
  "why": "Rule 1003: \"A duplicate is admissible to the same extent as the original unless a genuine question is raised about the original’s authenticity or the circumstances make it unfair to admit the duplicate.\" The defendant concedes authenticity and accuracy and shows no unfairness.",
  "x": [
   "Availability of the original does not bar a duplicate when authenticity is conceded and no unfairness is shown.",
   "Loss or destruction matters for other secondary evidence under Rule 1004; duplicates need no such showing.",
   "The rule does apply when a contract's terms are being proved; the photocopy comes in because it is a duplicate."
  ],
  "src": "Fed. R. Evid. 1003",
  "url": "https://www.law.cornell.edu/rules/fre/rule_1003",
  "app": true
 }
];
const d3 = {
 "ev-407": "Yes, unless the store objects under Rule 403",
 "ev-407b": "Proving culpable conduct",
 "ev-801": "Inadmissible hearsay",
 "ev-803-2": "One made for medical diagnosis or treatment",
 "ev-804": "Civil cases only",
 "ev-609": "May admit it only against a criminal defendant",
 "ev-409": "Only the admission about the red light",
 "ev-411": "That the party was at fault, if the policy was in force that day",
 "ev-702": "The opponent, by clear and convincing evidence",
 "ev-803-18": "Not at all. The expert may only paraphrase it",
 "ev-1002": "The author's live testimony",
 "ev-606": "What a juror was thinking when voting",
 "ev-601": "The Federal Rules alone, in every case"
};
const fix = {
 "ev-407b": {
  "why": "The court may admit it \"for another purpose, such as impeachment\" or, if disputed, \"proving ownership, control, or the feasibility of precautionary measures.\""
 },
 "ev-606": {
  "d2": "A juror voted on a hunch, not the evidence"
 }
};
const whyNot = {
 "ev-407": [
  "Rule 407 bars a later repair as proof of negligence even though it is the party's own conduct.",
  "Rule 407 has no time limit; a later repair is barred as proof of negligence whenever it was made.",
  "Rule 407 itself excludes the repair for this purpose; admission does not turn on a Rule 403 objection."
 ],
 "ev-407b": [
  "A defect in a product or its design is one of the four purposes Rule 407 expressly bars.",
  "A need for a warning or instruction is one of the four purposes Rule 407 expressly bars.",
  "Culpable conduct is one of the four purposes Rule 407 expressly bars."
 ],
 "ev-801": [
  "Rule 801(d) defines an opposing party's statement as not hearsay at all, rather than as an exception to the hearsay rule.",
  "No against-interest showing is needed; that requirement belongs to the separate Rule 804(b)(3) exception.",
  "Rule 801(d)(2) takes an opposing party's own statement outside the hearsay definition, so the hearsay rule does not exclude it."
 ],
 "ev-803-2": [
  "That is a present sense impression under Rule 803(1), which needs no startling event or stress.",
  "That is a statement under belief of imminent death, the Rule 804(b)(2) exception.",
  "That is the separate Rule 803(4) exception for statements made for medical diagnosis or treatment."
 ],
 "ev-804": [
  "Among criminal cases, the rule covers only homicide prosecutions; Congress rejected extending it to all criminal cases.",
  "The declarant must be unavailable, but unavailability is not limited to death.",
  "The rule also applies in a prosecution for homicide, not only in civil cases."
 ],
 "ev-609": [
  "Rule 403 balancing applies to felony convictions under Rule 609(a)(1); a false statement crime must be admitted.",
  "A false statement crime comes in regardless of the punishment, so it need not be a felony.",
  "Rule 609(a)(2) applies to any witness; it is not limited to criminal defendants."
 ],
 "ev-409": [
  "The rule does not reach statements that are not part of the offer to pay, so the red light admission stays in.",
  "The offer to pay the hospital bill is exactly what Rule 409 keeps out when offered to prove liability.",
  "This is backwards; the rule covers the offer to pay, not the separate admission of fault."
 ],
 "ev-411": [
  "Proving that a person acted negligently is the very use Rule 411 forbids.",
  "Proving that a person acted wrongfully is a use Rule 411 forbids.",
  "Rule 411 bars insurance as proof of fault and has no exception for a policy in force that day."
 ],
 "ev-702": [
  "The standard is right, but the rule puts the burden on the proponent of the expert, not the opponent.",
  "The party is right, but the rule says more likely than not, which is the preponderance standard.",
  "Both parts are wrong; the rule puts the burden on the proponent and sets it at more likely than not."
 ],
 "ev-803-18": [
  "The rule says the statement may be read into evidence but not received as an exhibit.",
  "The rule lets the statement itself be read into evidence; it does not call for a judge's summary.",
  "The statement itself may be read into evidence, so the jury is not limited to an expert's paraphrase."
 ],
 "ev-1002": [
  "Other evidence of content is allowed only when Rule 1004 excuses the original, such as when all originals are lost or destroyed.",
  "Summaries are for voluminous writings that cannot be conveniently examined in court under Rule 1006, not a general substitute.",
  "Rule 1002 requires the original writing itself; it does not ask for the author to testify."
 ],
 "ev-606": [
  "Whether a juror misunderstood an instruction goes to the juror's mental processes, which Rule 606(b) bars.",
  "That is testimony about statements or incidents during deliberations, which Rule 606(b) bars; only outside influence is excepted.",
  "Why a juror voted as they did is that juror's mental process, which Rule 606(b) bars."
 ],
 "ev-601": [
  "Common law as read by federal courts is the Rule 501 default for privilege, not the competency rule for a state-law claim.",
  "Rule 601 names the governing law; it does not leave competency on a state-law claim to the judge's discretion.",
  "The Federal Rules govern competency in general, but Rule 601 carves out civil claims where state law supplies the rule of decision."
 ]
};
const studyTags = {
 "ev-407": {lvl:1},
 "ev-407b": {lvl:2},
 "ev-801": {lvl:1, mnemonic:"A party's own statement, offered against that party, is nonhearsay."},
 "ev-803-2": {lvl:1, mnemonic:"Excited utterance: statement about the startling event while stress still dominates."},
 "ev-804": {lvl:2},
 "ev-609": {lvl:3},
 "ev-409": {lvl:2},
 "ev-411": {lvl:2},
 "ev-702": {lvl:2},
 "ev-803-18": {lvl:1},
 "ev-1002": {lvl:1},
 "ev-606": {lvl:3, mnemonic:"606(b): outside info, outside influence, or verdict-form error; not juror reasoning."},
 "ev-601": {lvl:2, mnemonic:"State-law claim in civil court: state privilege law."},
 "eva-1": {lvl:2},
 "eva-2": {lvl:3, mnemonic:"Agent statement: scope plus while the relationship exists."},
 "eva-3": {lvl:2},
 "eva-4": {lvl:3},
 "eva-5": {lvl:2},
 "eva-6": {lvl:2},
 "eva-7": {lvl:3, mnemonic:"Rule 501: federal default; state-law claim means state privilege law."},
 "eva-8": {lvl:2}
};
for (const q of [...rules, ...apps]) {
 const tag = studyTags[q.id];
 if (!tag) throw new Error('missing study tags for ' + q.id);
 q.lvl = tag.lvl;
 if (tag.mnemonic) q.mnemonic = tag.mnemonic;
}
window.DDQuestionModules.evidence = {rules, apps, d3, fix, whyNot};
})();
