/* Civil Procedure: recall/app questions and their keyed audit data. */
(() => {
const {Q: makeQ, frcp, fre, usc, ucc, ny, scotus, CONST, BOR, AMEND, MBE} = window.DDQuestionCore;
const rules = [];
const Q = (...args) => makeQ(rules, ...args);
Q('cp-1332', 'civpro', 'Jurisdiction', 'A diversity plaintiff claims exactly $75,000. Is the amount in controversy met?',
  'No. It must exceed $75,000', 'Yes. $75,000 or more is enough', 'Yes, once interest and costs are added',
  'Diversity jurisdiction needs a matter in controversy that "exceeds the sum or value of $75,000, exclusive of interest and costs."', usc('1332(a)'));
Q('cp-12h', 'civpro', 'Motions', 'A pre-answer motion argues only failure to state a claim. Which defense has the defendant now waived?',
  'Lack of personal jurisdiction', 'Lack of subject-matter jurisdiction', 'None. Both can still go in the answer',
  'Rule 12(b)(2) to (5) defenses are waived if left out of a Rule 12 motion. Subject-matter jurisdiction can be raised "at any time."', frcp('12(h)'));
Q('cp-4m', 'civpro', 'Pretrial procedures', 'How long does a plaintiff have to serve the defendant after filing the complaint in federal court?',
  '90 days', '120 days', '60 days',
  'If a defendant "is not served within 90 days after the complaint is filed," the court must dismiss without prejudice or set a deadline. Good cause earns an extension.', frcp('4(m)'));
Q('cp-12a', 'civpro', 'Pretrial procedures', 'A defendant is served with the summons and complaint. The answer is due within:',
  '21 days after service', '30 days after service', '14 days after service',
  'A defendant must answer "within 21 days after being served with the summons and complaint," unless a federal statute sets another time.', frcp('12(a)'));
Q('cp-1446', 'civpro', 'Jurisdiction', 'After formal service of the summons and complaint in an action removable on its face, the notice of removal is due within:',
  '30 days after service', '21 days after service', '90 days after filing the complaint',
  'The notice "shall be filed within 30 days" after the removal clock is triggered. Under Murphy Bros., a courtesy copy alone does not start the clock; formal service of the summons and complaint, or receipt of the complaint after service of the summons, does.', scotus('Murphy Bros. v. Michetti Pipe Stringing, Inc., 526 U.S. 344 (1999)', '526/344'));
Q('cp-1441', 'civpro', 'Jurisdiction', 'A New York plaintiff sues a New Jersey defendant in New Jersey state court on a $200,000 state-law claim. Can the defendant remove?',
  'No. A forum-state defendant cannot remove on diversity', 'Yes. The parties are completely diverse', 'Yes, if removal is filed within 30 days',
  'A diversity-only case "may not be removed if any of the parties in interest properly joined and served as defendants is a citizen of the State in which such action is brought."', usc('1441(b)'));
Q('cp-38', 'civpro', 'Jury trials', 'A written jury demand must be served no later than:',
  '14 days after the last pleading on the issue', '28 days after the last pleading on the issue', '21 days after the complaint is filed',
  'The demand must be served "no later than 14 days after the last pleading directed to the issue is served."', frcp('38(b)'));
Q('cp-50', 'civpro', 'Motions', 'A renewed motion for judgment as a matter of law must be filed no later than:',
  '28 days after entry of judgment', '14 days after entry of judgment', '30 days after the verdict',
  'Rule 50(b) sets the limit at "28 days after the entry of judgment." A new trial motion under Rule 59(b) has the same 28 days.', frcp('50(b)'));
Q('cp-56', 'civpro', 'Motions', 'A court grants summary judgment when the movant shows:',
  'No genuine dispute of material fact, and entitlement to judgment as a matter of law', 'The complaint is not plausible on its face', 'Its evidence is stronger than the other side\'s',
  'Rule 56(a): "no genuine dispute as to any material fact and the movant is entitled to judgment as a matter of law."', frcp('56(a)'));
Q('cp-11', 'civpro', 'Pretrial procedures', 'Before filing a Rule 11 sanctions motion, the movant must serve it and wait:',
  '21 days for the paper to be withdrawn or corrected', '14 days for the paper to be withdrawn or corrected', 'Nothing. It can be filed at once',
  'The motion "must not be filed" if the challenged paper is "withdrawn or appropriately corrected within 21 days after service."', frcp('11(c)'));
Q('cp-65', 'civpro', 'Pretrial procedures', 'A temporary restraining order issued without notice expires within:',
  '14 days, unless extended', '10 days, unless extended', '28 days, unless extended',
  'A no-notice TRO expires at the time the court sets, "not to exceed 14 days," unless extended for good cause or the adverse party consents.', frcp('65(b)'));
Q('cp-13', 'civpro', 'Pretrial procedures', 'Under Rule 13(a), absent its stated exceptions, a counterclaim is compulsory when it:',
  'Arises from the same transaction or occurrence and requires no party the court cannot acquire jurisdiction over', 'Is any claim the pleader has against the opposing party', 'Seeks more than $75,000',
  'A pleading must state a counterclaim that "arises out of the transaction or occurrence that is the subject matter of the opposing party\'s claim" and needs no party beyond the court\'s jurisdiction.', frcp('13(a)'));
const apps = [
 {
  "id": "cpa-1",
  "t": "civpro",
  "topic": "Jurisdiction and venue",
  "q": "Pat, an Ohio citizen, sues Dell, a Michigan citizen, in federal court for $200,000 in negligence, based only on diversity. Dell impleads Tran, an Ohio citizen, under Rule 14. Pat then adds a $200,000 state-law negligence claim against Tran arising from the same accident. Tran moves to dismiss that claim for lack of subject-matter jurisdiction. Should the court grant the motion?",
  "a": "Yes, because it is a plaintiff's claim against a non-diverse party joined under Rule 14",
  "d": [
   "No, because the claim arises from the same accident as the original claim",
   "No, because Dell's impleader made Tran a proper party to the action",
   "Yes, because a plaintiff may never assert a claim against a third-party defendant"
  ],
  "why": "Pat and Tran are both Ohio citizens, so the claim needs supplemental jurisdiction. In a diversity-only case, courts \"shall not have supplemental jurisdiction\" over \"claims by plaintiffs against persons made parties under Rule 14\" when that would be inconsistent with section 1332.",
  "x": [
   "A common nucleus of facts is not enough here; section 1367(b) withdraws supplemental jurisdiction for this claim in a diversity-only case.",
   "Proper joinder under Rule 14 does not supply subject-matter jurisdiction over a plaintiff's claim against a non-diverse party.",
   "A plaintiff may sue a third-party defendant when the claim has its own jurisdictional basis, such as complete diversity."
  ],
  "src": "28 U.S.C. § 1367(b)",
  "url": "https://www.law.cornell.edu/uscode/text/28/1367",
  "app": true
 },
 {
  "id": "cpa-2",
  "t": "civpro",
  "topic": "Jurisdiction and venue",
  "q": "Paula, who lives in Oregon, sues two individual drivers in the federal District of Oregon over a three-car crash that happened entirely in Utah. One defendant is domiciled in Nevada and the other in Idaho. Neither has any other connection to Oregon. Both timely move to dismiss for improper venue. Is venue proper in the District of Oregon?",
  "a": "No, because no defendant resides in Oregon and none of the events occurred there",
  "d": [
   "Yes, because the plaintiff resides in the District of Oregon",
   "Yes, because the defendants reside in different states, so any district is proper",
   "No, because venue is proper only in a district where every defendant resides"
  ],
  "why": "Venue lies where \"any defendant resides, if all defendants are residents of the State\", or where \"a substantial part of the events or omissions giving rise to the claim occurred\". Oregon is neither. The plaintiff's home is not a basis, and Utah is available, so the fallback clause does not apply.",
  "x": [
   "The general venue statute lists defendants' residence and the place of the events, not the plaintiff's residence.",
   "Defendants living in different states does not open every district; the Utah district where the crash occurred is still available.",
   "Venue is also proper where a substantial part of the events occurred, so Utah works although no defendant lives there."
  ],
  "src": "28 U.S.C. § 1391(b)",
  "url": "https://www.law.cornell.edu/uscode/text/28/1391",
  "app": true
 },
 {
  "id": "cpa-3",
  "t": "civpro",
  "topic": "Law applied by federal courts",
  "q": "A Texas buyer sues a Delaware seller in federal court in Delaware, based on diversity, for breach of a contract signed and performed in New York. The parties dispute whether New York or Delaware contract law governs. Whose choice-of-law rules must the federal court use to decide which state's contract law applies?",
  "a": "Delaware's, because a federal court in diversity uses the forum state's conflict rules",
  "d": [
   "Federal common law choice-of-law rules, because the case is in federal court",
   "New York's, because the contract was signed and performed there",
   "Texas's, because the plaintiff is a Texas citizen"
  ],
  "why": "A federal court sitting in diversity applies the choice-of-law rules of the state where it sits. In Klaxon, the Court held that the conflict of laws rules applied by the federal court in Delaware \"must conform to those prevailing in Delaware's state courts.\"",
  "x": [
   "Klaxon extends Erie to conflict of laws, so the federal court may not make its own independent choice-of-law rules.",
   "New York law may end up governing the contract, but only if Delaware's conflict rules point to it.",
   "The plaintiff's citizenship does not select the conflict rules; the forum state's rules do."
  ],
  "src": "Klaxon Co. v. Stentor Elec. Mfg. Co., 313 U.S. 487 (1941)",
  "url": "https://www.law.cornell.edu/supremecourt/text/313/487",
  "app": true
 },
 {
  "id": "cpa-4",
  "t": "civpro",
  "topic": "Pretrial procedures",
  "q": "On May 1, 2023, a driver hit Lee's car. Lee timely sued the driver in federal court for personal injuries from the crash. After the limitations period for all claims from the crash expired, the court allowed Lee to amend the complaint to add a claim against the driver for damage to her car in the same crash. The driver moves to dismiss the new claim as time-barred. Should the court grant the motion?",
  "a": "No, because the new claim arose out of the same occurrence set out in the original complaint",
  "d": [
   "Yes, because the amendment was filed after the limitations period expired",
   "Yes, because relation back applies only to amendments that change a party",
   "No, because a statute of limitations never applies to an amended pleading"
  ],
  "why": "An amendment \"relates back to the date of the original pleading\" when it asserts a claim that \"arose out of the conduct, transaction, or occurrence set out\" in the original pleading. The car-damage claim comes from the same crash, so it is treated as filed on the original, timely date.",
  "x": [
   "The late filing date does not matter because the amendment is treated as filed on the date of the timely original complaint.",
   "Rule 15(c)(1)(B) covers new claims from the same occurrence; party changes are a separate ground with extra requirements.",
   "Limitations do apply to amended pleadings; a new claim from a different occurrence would not relate back."
  ],
  "src": "Fed. R. Civ. P. 15(c)(1)(B)",
  "url": "https://www.law.cornell.edu/rules/frcp/rule_15",
  "app": true
 },
 {
  "id": "cpa-5",
  "t": "civpro",
  "topic": "Jury trials",
  "q": "A federal civil trial began with six jurors. During trial the court excused one juror for illness. The parties made no stipulation about jury size or unanimity. The five remaining jurors unanimously returned a verdict for the plaintiff, and the defendant promptly objected. Is the verdict valid?",
  "a": "No, because without a stipulation a verdict must be returned by at least six jurors",
  "d": [
   "Yes, because the five remaining jurors were unanimous",
   "Yes, because the jury began the trial with six members",
   "No, because a federal civil jury must have twelve members"
  ],
  "why": "Rule 48(b) says: \"Unless the parties stipulate otherwise, the verdict must be unanimous and must be returned by a jury of at least 6 members.\" The parties did not stipulate, and only five jurors returned the verdict, so it cannot stand.",
  "x": [
   "Unanimity is only one requirement; absent a stipulation, at least six jurors must also return the verdict.",
   "Starting with six satisfies Rule 48(a), but Rule 48(b) separately requires six jurors at the verdict.",
   "A federal civil jury may have as few as six members; twelve is the maximum, not the minimum."
  ],
  "src": "Fed. R. Civ. P. 48",
  "url": "https://www.law.cornell.edu/rules/frcp/rule_48",
  "app": true
 },
 {
  "id": "cpa-6",
  "t": "civpro",
  "topic": "Motions",
  "q": "In a federal jury trial, the defendant made no motion for judgment as a matter of law at any time before the case went to the jury. The jury found for the plaintiff. Ten days after judgment was entered, the defendant filed a \"renewed\" motion for judgment as a matter of law, arguing the evidence was legally insufficient. The plaintiff objects that no earlier motion was made. Should the court grant the motion?",
  "a": "No, because the defendant made no motion for judgment as a matter of law before the verdict",
  "d": [
   "Yes, because the motion was filed within 28 days after entry of judgment",
   "Yes, because sufficiency of the evidence may be first raised after the verdict",
   "No, because judgment as a matter of law is never available after a jury verdict"
  ],
  "why": "Rule 50(b) allows only a renewal of a Rule 50(a) motion made before the case went to the jury. The committee note says the 50(b) motion \"is only a renewal of the preverdict motion\" and \"can be granted only on grounds advanced in the preverdict motion.\" Here there was no preverdict motion to renew.",
  "x": [
   "Timeliness is necessary but not enough; with no Rule 50(a) motion before submission, there is nothing to renew.",
   "A post-verdict motion can be granted only on grounds advanced in a preverdict motion, and none was made.",
   "Rule 50(b) does allow judgment as a matter of law after a verdict when a proper preverdict motion was made."
  ],
  "src": "Fed. R. Civ. P. 50(b) and advisory committee note",
  "url": "https://www.law.cornell.edu/rules/frcp/rule_50",
  "app": true
 },
 {
  "id": "cpa-7",
  "t": "civpro",
  "topic": "Verdicts and judgments",
  "q": "A complaint in federal court demands $100,000 in damages for breach of contract. The defendant, properly served, never responds, and the clerk enters default. At the damages hearing, the plaintiff proves losses of $150,000 and asks for a default judgment in that amount. The complaint was never amended. May the court enter a default judgment for $150,000?",
  "a": "No, because a default judgment may not exceed the amount demanded in the pleadings",
  "d": [
   "Yes, because the plaintiff proved $150,000 in losses at the hearing",
   "Yes, because a judgment should grant all relief to which a party is entitled",
   "No, because damages after a default may be set only by a jury"
  ],
  "why": "Rule 54(c) provides that a default judgment \"must not differ in kind from, or exceed in amount, what is demanded in the pleadings.\" The complaint demanded $100,000 and was never amended, so the default judgment is capped at $100,000 even though the proof showed more.",
  "x": [
   "Proof at the hearing cannot lift a default judgment above the amount the complaint demanded.",
   "That broader rule covers other final judgments; default judgments are expressly limited to the demand.",
   "The bar here is the pleading cap, not who decides; the court may hold a hearing to set default damages."
  ],
  "src": "Fed. R. Civ. P. 54(c)",
  "url": "https://www.law.cornell.edu/rules/frcp/rule_54",
  "app": true
 },
 {
  "id": "cpa-8",
  "t": "civpro",
  "topic": "Appealability and review",
  "q": "A company sues a former employee in federal court and moves for a preliminary injunction barring him from working for a competitor while the case is pending. The district court denies the motion, and the case remains set for trial. The company immediately files a notice of appeal from the denial. The employee moves to dismiss the appeal because no final judgment has been entered. Should the court of appeals dismiss the appeal?",
  "a": "No, because interlocutory orders refusing injunctions are immediately appealable",
  "d": [
   "Yes, because only final judgments of district courts may be appealed",
   "Yes, because the district court did not certify the order for appeal",
   "No, because any pretrial order may be appealed as of right"
  ],
  "why": "Section 1292(a)(1) gives the courts of appeals jurisdiction over \"Interlocutory orders of the district courts\" that are \"granting, continuing, modifying, refusing or dissolving injunctions\". An order denying a preliminary injunction refuses an injunction, so no final judgment is needed.",
  "x": [
   "The final judgment rule has statutory exceptions, and orders refusing injunctions are one of them.",
   "Certification is needed under section 1292(b) for other orders, not for injunction orders covered by section 1292(a)(1).",
   "Most pretrial orders are not appealable as of right; this one is because it refuses an injunction."
  ],
  "src": "28 U.S.C. § 1292(a)(1)",
  "url": "https://www.law.cornell.edu/uscode/text/28/1292",
  "app": true
 }
];
const levelById = {
 "cp-1332": 1, "cp-12h": 2, "cp-4m": 1, "cp-12a": 1,
 "cp-1446": 3, "cp-1441": 3, "cp-38": 1, "cp-50": 1,
 "cp-56": 1, "cp-11": 2, "cp-65": 3, "cp-13": 2,
 "cpa-1": 3, "cpa-2": 2, "cpa-3": 2, "cpa-4": 2,
 "cpa-5": 2, "cpa-6": 3, "cpa-7": 2, "cpa-8": 2
};
const mnemonicById = {
 "cp-1332": "Diversity amount: more than $75,000, not equal to it.",
 "cp-12h": "Rule 12: defenses (2)–(5) are waived if omitted; (1), (6), and (7) survive.",
 "cpa-6": "A renewed Rule 50(b) motion must renew a timely Rule 50(a) motion."
};
for (const q of rules.concat(apps)) {
  q.lvl = levelById[q.id];
  if (mnemonicById[q.id]) q.mnemonic = mnemonicById[q.id];
}
const d3 = {
 "cp-1332": "No. It must exceed $100,000",
 "cp-12h": "Failure to join a required party",
 "cp-4m": "30 days",
 "cp-12a": "28 days after service",
 "cp-1446": "14 days after service",
 "cp-1441": "No. The amount in controversy is too low",
 "cp-38": "30 days before trial",
 "cp-50": "10 days after entry of judgment",
 "cp-56": "The nonmovant's witnesses are not credible",
 "cp-11": "30 days for the paper to be withdrawn or corrected",
 "cp-65": "21 days, unless extended",
 "cp-13": "Is brought against a co-party"
};
const fix = {
 "cp-12h": {
  "q": "A pre-answer motion argues only failure to state a claim. Which then-available defense has the defendant now waived?",
  "d1": "None. Any defense can still go in the answer",
  "why": "Rule 12(b)(2) to (5) defenses are waived if left out of a Rule 12 motion. Failure to join a required party can still be raised in a pleading, by Rule 12(c) motion or at trial, and the court must dismiss if it finds \"at any time\" that it lacks subject-matter jurisdiction."
 },
 "cp-4m": {
  "q": "How long does a plaintiff have to serve a defendant located in the United States after filing the complaint in federal court?"
 },
 "cp-1446": {
  "q": "After formal service of the summons and complaint in an action removable on its face, the notice of removal is due within:",
  "why": "Section 1446(b) provides a 30-day removal period. Murphy Bros. holds that the clock starts with formal service of the summons and complaint, or receipt of the complaint after service of the summons, and not with an informal courtesy copy."
 },
 "cp-1441": {
  "q": "A New York citizen sues a New Jersey citizen in New Jersey state court on a $200,000 state-law claim. After being served, can the defendant remove?"
 },
 "cp-11": {
  "q": "Unless the court sets another time, a served Rule 11 sanctions motion may be filed only after:",
  "why": "The motion \"must not be filed\" if the challenged paper is \"withdrawn or appropriately corrected within 21 days after service or within another time the court sets.\""
 }
};
const whyNot = {
 "cp-1332": [
  "The statute says the amount must exceed $75,000, so exactly $75,000 falls one cent short.",
  "The $75,000 threshold is measured exclusive of interest and costs, so they cannot be added to reach it.",
  "The statute sets the threshold at more than $75,000; it names no $100,000 figure for ordinary diversity cases."
 ],
 "cp-12h": [
  "Subject-matter jurisdiction is never waived; the court must dismiss if it finds at any time that it is lacking.",
  "Rule 12(h)(1) waives the Rule 12(b)(2) to (5) defenses when they are left out of an earlier Rule 12 motion.",
  "Rule 12(h)(2) preserves this defense; it may be raised in a pleading, by Rule 12(c) motion, or at trial."
 ],
 "cp-4m": [
  "120 days was the limit before the 2015 amendment reduced it to 90 days.",
  "60 days is the time to answer after waiving service, counted from when the waiver request was sent.",
  "30 days is the minimum time a defendant in the United States must be given to return a waiver of service."
 ],
 "cp-12a": [
  "30 days is the deadline to file a notice of removal, not the time to answer.",
  "14 days is the time to answer after the court denies a Rule 12 motion, not after service of the complaint.",
  "28 days is the deadline for Rule 50(b) and Rule 59 motions after judgment, not the time to answer."
 ],
 "cp-1446": [
  "21 days is the time to answer a complaint under Rule 12(a), not the time to remove.",
  "90 days after filing is the Rule 4(m) limit for serving the defendant, not the removal deadline.",
  "Section 1446(b) sets a 30-day period after the removal clock is triggered; no 14-day deadline applies."
 ],
 "cp-1441": [
  "Complete diversity is not enough here, because a properly joined and served defendant is a citizen of the forum state.",
  "Timely filing does not help; the forum-defendant bar applies no matter how quickly the notice is filed.",
  "$200,000 exceeds the $75,000 threshold, so the amount is not the problem."
 ],
 "cp-38": [
  "The rule says 14 days; 28 days is the deadline for Rule 50(b) and Rule 59 motions after judgment.",
  "The clock runs from service of the last pleading directed to the issue, not from the filing of the complaint, and it is 14 days.",
  "The deadline is tied to the last pleading on the issue, not to the trial date."
 ],
 "cp-50": [
  "The rule says 28 days after entry of judgment; no 14-day period applies to this motion.",
  "Time runs from entry of judgment, not the verdict; a 30-day period was proposed in 2007 but shortened to 28.",
  "10 days was the limit before the 2009 amendment expanded it to 28 days."
 ],
 "cp-56": [
  "Facial plausibility is the test for surviving a motion to dismiss for failure to state a claim, not for summary judgment.",
  "The test is whether any genuine dispute of material fact exists, not which side has the stronger evidence.",
  "If a material fact turns on judging witness credibility, summary judgment is not appropriate."
 ],
 "cp-11": [
  "The rule gives 21 days after service to withdraw or correct the paper, not 14.",
  "The motion must be served first and must not be filed if the paper is withdrawn or corrected within 21 days.",
  "The rule gives 21 days after service to withdraw or correct the paper, not 30."
 ],
 "cp-65": [
  "10 days was the limit before the 2009 amendment revised it to 14 days.",
  "The rule caps the order at 14 days before any extension; no 28-day period appears in Rule 65(b).",
  "The rule caps the order at 14 days; no 21-day period appears in Rule 65(b)."
 ],
 "cp-13": [
  "That is too broad; a claim unrelated to the opposing party's claim is a permissive counterclaim under Rule 13(b).",
  "Rule 13(a) has no dollar threshold; $75,000 is the diversity jurisdiction amount.",
  "A claim against a co-party is a crossclaim under Rule 13(g), which a party may bring but need not."
 ]
};
window.DDQuestionModules.civpro = {rules, apps, d3, fix, whyNot};
})();
