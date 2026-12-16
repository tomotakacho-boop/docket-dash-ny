/* Torts: recall/app questions and their keyed audit data. */
(() => {
const {Q: makeQ, frcp, fre, usc, ucc, ny, scotus, CONST, BOR, AMEND, MBE} = window.DDQuestionCore;
const rules = [];
const Q = (...args) => makeQ(rules, ...args);
Q('t-mbe', 'torts', 'Negligence', 'Unless an MBE Torts question says otherwise, which rules do you assume?',
  'Pure comparative fault; joint and several liability', 'Contributory negligence; several liability', 'Modified comparative fault; several liability',
  'NCBE\'s outline: "Joint and several liability and pure comparative fault are the relevant rules unless otherwise indicated." Survival and wrongful death claims are also assumed available.', ['NCBE MBE Subject Matter Outline', MBE]);
Q('t-battery', 'torts', 'Intentional torts', 'Under the Restatement (Second), battery requires intent to cause:',
  'A harmful or offensive contact, or apprehension of one', 'The specific injury that resulted', 'Nothing. Any contact is enough',
  'Section 13: the actor "acts intending to cause a harmful or offensive contact with the person of the other or a third person, or an imminent apprehension of such a contact."', ['Restatement (Second) of Torts § 13, quoted in Wagner v. State (Utah 2005)', 'https://static.case.law/p3d/122/cases/0599-01.json']);
Q('t-rsl', 'torts', 'Negligence', 'Res ipsa loquitur lets a jury infer negligence when, without fault by the injured person, the thing was in the defendant\'s exclusive control and the injury:',
  'Does not ordinarily occur if proper care is used', 'Violated a safety statute', 'Came from an abnormally dangerous activity',
  'The injury must be one that "in the ordinary course of things, does not occur if the one having such control uses proper care."', scotus('San Juan Light & Transit Co. v. Requena, 224 U.S. 89 (1912)', '224/89'));
Q('t-perse', 'torts', 'Negligence', 'Violating a statute establishes the standard of care only when the statute was meant to protect:',
  'People like the plaintiff from that type of injury', 'The public at large from any harm', 'The defendant from criminal liability',
  'At common law, violation of a statutory duty creates liability only when the statute was intended to protect people in the plaintiff\'s position from the type of injury incurred. Kernan describes that common-law limit but rejects it for FELA cases.', scotus('Kernan v. American Dredging Co., 355 U.S. 426 (1958)', '355/426'));
Q('t-519', 'torts', 'Strict liability', 'One who carries on an abnormally dangerous activity is liable for resulting harm:',
  'Even after using the utmost care', 'Only if negligent', 'Only if the harm was intended',
  'Section 519: liability attaches "although he has exercised the utmost care to prevent such harm."', ['Restatement (Second) of Torts § 519, quoted in Langan v. Valicopters (Wash. 1977)', 'https://static.case.law/wash-2d/88/cases/0855-01.json']);
Q('t-519b', 'torts', 'Strict liability', 'Strict liability for an abnormally dangerous activity is limited to:',
  'The kind of harm that makes the activity dangerous', 'Any harm the activity in fact causes', 'Physical injury to people only',
  'Section 519(2): "Such strict liability is limited to the kind of harm, the risk of which makes the activity abnormally dangerous."', ['Restatement (Second) of Torts § 519, quoted in Langan v. Valicopters (Wash. 1977)', 'https://static.case.law/wash-2d/88/cases/0855-01.json']);
Q('t-palsgraf', 'torts', 'Negligence', 'In Palsgraf, Chief Judge Cardozo held that a defendant owes a duty of care to:',
  'Those within the range of reasonably perceived risk', 'Anyone its carelessness in fact injures', 'Only those it has a contract with',
  '"The risk reasonably to be perceived defines the duty to be obeyed, and risk imports relation; it is risk to another or to others within the range of apprehension."', ['Palsgraf v. Long Island R.R., 248 N.Y. 339 (1928)', 'https://static.case.law/ny/248/cases/0339-01.json']);
Q('t-sullivan', 'torts', 'Other torts', 'A public official suing over a defamatory falsehood about official conduct must prove the speaker:',
  'Knew it was false or recklessly disregarded the truth', 'Was careless about the truth', 'Bore the official ill will',
  'The official must prove "actual malice," meaning the statement was made "with knowledge that it was false or with reckless disregard of whether it was false or not."', scotus('New York Times Co. v. Sullivan, 376 U.S. 254 (1964)', '376/254'));
const apps = [
 {
  "id": "ta-1",
  "t": "torts",
  "topic": "Other torts",
  "q": "A newspaper reported that the mayor took a bribe to award a paving contract. The story was false. The reporter relied on a source who had always been accurate and had no doubt the story was true, though a routine check of city records would have shown the error. The mayor sues the newspaper for defamation. Will the mayor prevail?",
  "a": "No, because the paper neither knew the story was false nor recklessly disregarded its truth",
  "d": [
   "Yes, because the paper was negligent in failing to check the city records",
   "Yes, because a false charge of crime is libel per se, so fault need not be shown",
   "No, because a public official may never recover damages for defamation"
  ],
  "why": "A public official cannot recover for a falsehood about official conduct \"unless he proves that the statement was made with 'actual malice'\", meaning knowledge of falsity or reckless disregard. Failing to check records, with no doubt about the story, is at most negligence.",
  "x": [
   "Negligence is not enough; a public official must prove knowledge of falsity or reckless disregard.",
   "The constitutional rule requires proof of actual malice whatever the common-law category of libel.",
   "A public official can recover by proving actual malice; the bar is not absolute."
  ],
  "src": "New York Times Co. v. Sullivan, 376 U.S. 254 (1964)",
  "url": "https://www.law.cornell.edu/supremecourt/text/376/254",
  "app": true
 },
 {
  "id": "ta-2",
  "t": "torts",
  "topic": "Other torts",
  "q": "A magazine article on a matter of public concern falsely called Lee, a private citizen, a convicted criminal. In Lee's defamation suit the jury found that the magazine was negligent but did not know the statement was false and was not reckless about its truth. Lee proved no actual injury and asks for presumed and punitive damages. May Lee recover those damages?",
  "a": "No, because presumed and punitive damages require knowing or reckless falsity",
  "d": [
   "Yes, because negligence is enough fault to support any damages state law allows",
   "Yes, because damages are always presumed when a private person is libeled",
   "No, because a private person can never recover from the press for defamation"
  ],
  "why": "Gertz lets states set the fault standard for private plaintiffs, but \"the States may not permit recovery of presumed or punitive damages, at least when liability is not based on a showing of knowledge of falsity or reckless disregard for the truth.\" Lee showed only negligence.",
  "x": [
   "Negligence supports compensation for actual injury only, not presumed or punitive damages.",
   "Gertz bars presumed damages here unless knowing or reckless falsity is shown.",
   "A private person can recover actual-injury damages on a showing of fault such as negligence."
  ],
  "src": "Gertz v. Robert Welch, Inc., 418 U.S. 323 (1974)",
  "url": "https://www.law.cornell.edu/supremecourt/text/418/323",
  "app": true
 },
 {
  "id": "ta-3",
  "t": "torts",
  "topic": "Other torts",
  "q": "A humor magazine ran a fake advertisement portraying a nationally famous senator as a drunken fool. It was labeled as parody, and no reasonable reader would take it as describing real events. The senator sues for intentional infliction of emotional distress and proves the magazine meant to upset him and that he suffered severe distress. Will the senator prevail?",
  "a": "No, because the parody contained no false statement of fact made with actual malice",
  "d": [
   "Yes, because the magazine intended to cause him severe emotional distress",
   "Yes, because a jury could find the parody outrageous",
   "No, because a public figure may never sue for emotional distress"
  ],
  "why": "Public figures \"may not recover for the tort of intentional infliction of emotional distress by reason of publications such as the one here at issue without showing in addition that the publication contains a false statement of fact\" made with actual malice. An obvious parody states no fact.",
  "x": [
   "Intent to cause distress is not enough when a public figure sues over a publication.",
   "Outrageousness does not replace the required false statement of fact made with actual malice.",
   "A public figure can recover if the publication has a false statement of fact made with actual malice."
  ],
  "src": "Hustler Magazine, Inc. v. Falwell, 485 U.S. 46 (1988)",
  "url": "https://www.law.cornell.edu/supremecourt/text/485/46",
  "app": true
 },
 {
  "id": "ta-4",
  "t": "torts",
  "topic": "Negligence",
  "q": "A store clerk carelessly knocked a small plain box out of a customer's hands. Nothing about the box suggested danger, but it held fireworks, which exploded. The blast toppled a heavy sign 40 feet away onto Pat, a bystander. Pat sues the store for negligence in a jurisdiction that follows the majority opinion in Palsgraf. Will Pat prevail?",
  "a": "No, because the clerk's carelessness created no foreseeable risk to a person where Pat stood",
  "d": [
   "Yes, because the clerk's carelessness was a cause in fact of Pat's injury",
   "Yes, because a careless actor owes a duty to everyone who is in fact harmed",
   "No, because an employer is never liable for an employee's carelessness on the job"
  ],
  "why": "Under Palsgraf, \"the risk reasonably to be perceived defines the duty to be obeyed.\" \"Nothing in the situation gave notice that the falling package had in it the potency of peril to persons thus removed.\" Jostling a plain box threatened no one 40 feet away.",
  "x": [
   "Cause in fact is not enough; the clerk's conduct must be a wrong in relation to Pat.",
   "That is the view Palsgraf rejected; duty runs only to those within the range of apprehension.",
   "Employers do answer for employees' job negligence; Pat loses because no duty ran to Pat."
  ],
  "src": "Palsgraf v. Long Island R.R., 248 N.Y. 339 (1928)",
  "url": "https://static.case.law/ny/248/cases/0339-01.json",
  "app": true
 },
 {
  "id": "ta-5",
  "t": "torts",
  "topic": "Negligence",
  "q": "Two hunters, acting independently, each negligently fired a shotgun toward Paul at the same moment. A single pellet struck Paul's eye, and it is impossible to tell which gun it came from. Paul sues both hunters. Each hunter moves for a directed verdict because Paul cannot prove whose shot hit him. Should the motions be granted?",
  "a": "No, because the burden shifts to each negligent hunter to show he did not cause the harm",
  "d": [
   "Yes, because Paul must prove which hunter's shot more likely than not hit him",
   "Yes, because independent actors cannot both be liable for a single injury",
   "No, because hunting is an abnormally dangerous activity that carries strict liability"
  ],
  "why": "Where two negligent actors create a situation in which one of them injured the plaintiff, \"it should rest with them each to absolve himself if he can.\" The burden of proof on causation is shifted to the hunters, so neither gets a directed verdict.",
  "x": [
   "Summers shifts the causation burden to the two negligent defendants in this situation.",
   "Summers held independent negligent actors both answerable unless each absolves himself.",
   "Liability here rests on each hunter's negligence and the shifted burden, not strict liability."
  ],
  "src": "Summers v. Tice, 33 Cal. 2d 80 (1948)",
  "url": "https://static.case.law/cal-2d/33/cases/0080-01.json",
  "app": true
 },
 {
  "id": "ta-6",
  "t": "torts",
  "topic": "Negligence",
  "q": "A statute, enacted to protect other travelers, requires every vehicle on a highway after dark to show lights. Dan drove his wagon at night without lights and with no excuse. Vic, driving carefully, could not see the wagon and hit it. The jury finds the missing lights caused the crash, and the jurisdiction follows the majority rule on statutory violations. In Vic's negligence suit, what is the effect of Dan's violation?",
  "a": "It establishes that Dan was negligent, because Vic is a traveler the statute protects",
  "d": [
   "It is only some evidence of negligence, which the jury is free to disregard",
   "It has no effect, because a criminal statute cannot set a civil standard of care",
   "It would make Dan liable even if the missing lights had not caused the crash"
  ],
  "why": "Cardozo wrote that \"the unexcused omission of the statutory signals is more than some evidence of negligence. It is negligence in itself.\" The statute protects other travelers like Vic, the violation was unexcused, and causation was found.",
  "x": [
   "Martin v. Herzog held that treating the violation as mere evidence was error.",
   "The statute supplied the standard of care owed to other highway travelers.",
   "A violator pays only if the absence of lights is the cause of the disaster."
  ],
  "src": "Martin v. Herzog, 228 N.Y. 164 (1920)",
  "url": "https://static.case.law/ny/228/cases/0164-01.json",
  "app": true
 },
 {
  "id": "ta-7",
  "t": "torts",
  "topic": "Negligence",
  "q": "Pam ran across a street against the light and was hit by Dev, who was speeding. Pam sues Dev, the only defendant, in a pure comparative negligence jurisdiction. The jury finds Pam's damages are $100,000 and that Pam was 70% at fault and Dev 30% at fault. What judgment should be entered for Pam?",
  "a": "$30,000, because her damages are reduced in proportion to her own fault",
  "d": [
   "Nothing, because her fault was greater than Dev's",
   "$100,000, because her fault is irrelevant once Dev is found negligent",
   "$70,000, because damages are reduced by the defendant's share of fault"
  ],
  "why": "Under pure comparative negligence the plaintiff's fault \"shall not bar recovery, but the damages awarded shall be diminished in proportion to the amount of negligence attributable to the person recovering.\" $100,000 less Pam's 70% leaves $30,000.",
  "x": [
   "The pure form applies even when the plaintiff is more at fault than the defendant.",
   "Her damages must be diminished in proportion to her own negligence.",
   "The reduction is the plaintiff's 70% share, not the defendant's 30% share."
  ],
  "src": "Li v. Yellow Cab Co., 13 Cal. 3d 804 (1975)",
  "url": "https://static.case.law/cal-3d/13/cases/0804-01.json",
  "app": true
 },
 {
  "id": "ta-8",
  "t": "torts",
  "topic": "Strict and products liability",
  "q": "A crop duster sprayed pesticide from an aircraft, an activity the jurisdiction treats as abnormally dangerous. The pilot followed every regulation and used the utmost care, but the spray drifted onto a neighbor's organic farm and ruined the crop. The neighbor sues the crop duster in strict liability. Will the neighbor prevail?",
  "a": "Yes, because strict liability applies even though the crop duster used the utmost care",
  "d": [
   "No, because the crop duster obeyed every regulation and was not negligent",
   "No, because strict liability applies only to sellers of defective products",
   "Yes, but only if the neighbor proves the crop duster intended the drift"
  ],
  "why": "One who carries on an abnormally dangerous activity is liable for resulting harm \"although he has exercised the utmost care to prevent such harm.\" Drift onto nearby crops is the kind of harm that makes aerial spraying abnormally dangerous, so care is no defense.",
  "x": [
   "Due care is no defense to strict liability for an abnormally dangerous activity.",
   "Section 519 imposes strict liability for abnormally dangerous activities, apart from product sales.",
   "Strict liability requires neither intent nor negligence."
  ],
  "src": "Restatement (Second) of Torts § 519, quoted in Langan v. Valicopters, 88 Wash. 2d 855 (1977)",
  "url": "https://static.case.law/wash-2d/88/cases/0855-01.json",
  "app": true
 },
 {
  "id": "ta-9",
  "t": "torts",
  "topic": "Strict and products liability",
  "q": "Gil's wife bought him a power lathe from a retailer, still in the sealed box in which Maker, its manufacturer, had shipped it. While Gil used it as directed, a defect in its set screws let a block of wood fly out and strike his head. Gil never dealt with Maker and gave Maker no notice of any breach of warranty. Gil sues Maker in strict liability in tort. Will Gil prevail?",
  "a": "Yes, because a maker is strictly liable when its defective product injures a user",
  "d": [
   "Yes, but only if Maker made an express warranty directly to Gil",
   "No, because Gil gave Maker no timely notice of breach of warranty",
   "No, because Gil has not shown that Maker was negligent"
  ],
  "why": "\"A manufacturer is strictly liable in tort when an article he places on the market, knowing that it is to be used without inspection for defects, proves to have a defect that causes injury to a human being.\" An express warranty, warranty notice, and negligence are not required.",
  "x": [
   "Greenman held it was not necessary for the plaintiff to establish an express warranty.",
   "Greenman held the warranty notice rule does not apply to injured consumers suing remote makers.",
   "Strict liability turns on the defect and the injury, not on the maker's lack of care."
  ],
  "src": "Greenman v. Yuba Power Products, Inc., 59 Cal. 2d 57 (1963)",
  "url": "https://scocal.stanford.edu/opinion/greenman-v-yuba-power-products-inc-27186",
  "app": true
 },
 {
  "id": "ta-10",
  "t": "torts",
  "topic": "Intentional torts",
  "q": "As a prank, Ben pulled a lawn chair away just as his aunt began to sit down. Ben did not want to hurt her, but he knew she was virtually certain to try to sit where the chair had been and to hit the ground. She fell and broke her hip. The aunt sues Ben for battery. Did Ben have the intent required for battery?",
  "a": "Yes, because he knew with substantial certainty that she would hit the ground",
  "d": [
   "No, because he did not desire to injure her",
   "No, because he never touched her himself",
   "Yes, because anyone who causes another to fall is liable for battery whatever his intent"
  ],
  "why": "Garratt held that \"a battery would be established if\" it was proved that, when the boy moved the chair, \"he knew with substantial certainty that the plaintiff would attempt to sit down where the chair had been.\" Ben knew that, so a wish to injure is not needed.",
  "x": [
   "Knowledge to a substantial certainty satisfies intent without any desire to injure.",
   "Causing her to strike the ground is a contact; he need not touch her directly.",
   "Battery requires intent; without knowledge to a substantial certainty there would be no battery."
  ],
  "src": "Garratt v. Dailey, 46 Wash. 2d 197 (1955)",
  "url": "https://static.case.law/wash-2d/46/cases/0197-01.json",
  "app": true
 },
 {
  "id": "ta-11",
  "t": "torts",
  "topic": "Intentional torts",
  "q": "After several break-ins at his empty, boarded-up farmhouse, Owen rigged a shotgun to fire at anyone opening the bedroom door. Owen lived miles away, and no one stayed in the house. Tom broke in to steal old bottles, opened the door, and was shot, suffering serious leg injuries. Tom sues Owen for battery. Will Tom prevail?",
  "a": "Yes, because force likely to cause serious injury may not be used to protect property alone",
  "d": [
   "No, because Tom was committing a crime when he was shot",
   "Yes, because a trespasser may recover for any injury suffered on the land",
   "No, because Owen was not present and so did not act intentionally"
  ],
  "why": "Katko applied \"the accepted rule that there is no privilege to use any force calculated to cause death or serious bodily injury to repel the threat to land or chattels, unless there is also such a threat to the defendant's personal safety.\" The house was empty, so no one's safety was threatened.",
  "x": [
   "Katko: that the trespasser is violating the law does not change the rule.",
   "Trespassers have no blanket right to recover; Tom wins because Owen used unprivileged serious force.",
   "Setting the gun to shoot whoever opened the door was an intentional act."
  ],
  "src": "Katko v. Briney, 183 N.W.2d 657 (Iowa 1971)",
  "url": "https://static.case.law/nw2d/183/cases/0657-01.json",
  "app": true
 }
];
const levels = {
  't-mbe': 1, 't-battery': 1, 't-rsl': 2, 't-perse': 2, 't-519': 1, 't-519b': 2,
  't-palsgraf': 2, 't-sullivan': 1,
  'ta-1': 2, 'ta-2': 3, 'ta-3': 3, 'ta-4': 3, 'ta-5': 3, 'ta-6': 3,
  'ta-7': 2, 'ta-8': 2, 'ta-9': 3, 'ta-10': 2, 'ta-11': 3
};
const mnemonics = {
  't-battery': 'Battery intent targets the contact, not the resulting injury.',
  't-rsl': 'Res ipsa: no plaintiff fault, defendant control, and an accident that ordinarily needs negligence.',
  't-perse': 'Negligence per se: protected class, protected harm, and no excuse.',
  't-sullivan': 'Actual malice: knew it was false or recklessly disregarded the truth.',
  'ta-5': 'Alternative liability: negligent defendants must identify who caused the injury.',
  'ta-7': 'Pure comparative fault: subtract the plaintiff’s share; no majority-fault bar.',
  'ta-11': 'Property alone does not justify force likely to cause death or serious injury.'
};
for (const q of rules.concat(apps)) {
  q.lvl = levels[q.id];
  if (!q.lvl) throw new Error('missing difficulty level for ' + q.id);
  if (mnemonics[q.id]) q.mnemonic = mnemonics[q.id];
}
const d3 = {
 "t-mbe": "Pure comparative fault; several liability only",
 "t-battery": "Serious bodily harm",
 "t-rsl": "Was caused by the plaintiff's own conduct",
 "t-perse": "Government property only",
 "t-519": "Only if it lacked a license",
 "t-519b": "Harm to adjoining landowners only",
 "t-palsgraf": "Only passengers holding a ticket",
 "t-sullivan": "Refused to print a correction"
};
const fix = {
 "t-battery": {
  "a": "A harmful or offensive contact, or imminent apprehension of one"
 }
};
const whyNot = {
 "t-mbe": [
  "NCBE's defaults are pure comparative fault and joint and several liability, so both halves of this option are off.",
  "Modified comparative fault and several liability both depart from NCBE's stated defaults.",
  "The fault rule is right, but NCBE assumes joint and several liability, not several liability only."
 ],
 "t-battery": [
  "Section 13 asks for intent to cause a harmful or offensive contact, not the particular injury that followed.",
  "Battery is an intentional tort. Section 13 requires acting with intent to cause the contact or apprehension of it.",
  "Intent to cause a harmful or offensive contact is enough. Serious bodily harm need not be intended."
 ],
 "t-rsl": [
  "A statute violation is a different route to liability. Res ipsa turns on the kind of accident it was.",
  "Abnormally dangerous activities fall under strict liability in Restatement section 519, which applies even with the utmost care.",
  "The doctrine applies to an injury caused without fault of the injured person."
 ],
 "t-perse": [
  "The statute must target people in the plaintiff's position and the type of injury suffered, not harm in general.",
  "The test asks whom the statute protects from injury, not whether it shields the defendant.",
  "The rule looks to protection of people in the plaintiff's position, not government property."
 ],
 "t-519": [
  "Requiring negligence is the opposite of strict liability. Section 519 applies despite the utmost care.",
  "No intent is needed. Liability attaches even when the actor did everything possible to prevent the harm.",
  "Section 519 says nothing about a license. Liability follows from carrying on the activity."
 ],
 "t-519b": [
  "Section 519(2) cuts liability off at the kind of harm whose risk makes the activity abnormally dangerous.",
  "Section 519(1) covers harm to the person, land or chattels of another, not only injury to people.",
  "The limit is on the kind of harm, not on who the victim is."
 ],
 "t-palsgraf": [
  "That is Judge Andrews's dissenting view. Cardozo limited the duty to those within the range of reasonably perceived risk.",
  "Cardozo tied duty to the risk reasonably to be perceived, not to a contract.",
  "Mrs. Palsgraf had bought a ticket and still lost. Duty turned on perceivable risk, not passenger status."
 ],
 "t-sullivan": [
  "Carelessness is negligence, which the Court called constitutionally insufficient to show actual malice.",
  "Actual malice here means knowing or reckless falsehood, not hostility toward the official.",
  "The Court held the Times's failure to retract was not adequate evidence of actual malice."
 ]
};
window.DDQuestionModules.torts = {rules, apps, d3, fix, whyNot};
})();
