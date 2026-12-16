/* New York distinctions (NYLE subjects): recall/app questions and their keyed audit data. */
(() => {
const {Q: makeQ, frcp, fre, usc, ucc, ny, scotus, CONST, BOR, AMEND, MBE} = window.DDQuestionCore;
const rules = [];
const Q = (...args) => makeQ(rules, ...args);
Q('ny-214', 'ny', 'Civil Practice', 'New York\'s limitations period for an ordinary personal injury action is:',
  'Three years', 'Two years', 'Six years',
  'CPLR 214(5) puts "an action to recover damages for a personal injury" in the three-year group.', ny('CVP', 'CPLR 214(5)', '214'));
Q('ny-214a', 'ny', 'Civil Practice', 'A New York medical malpractice action must be commenced within:',
  'Two years and six months', 'Three years', 'One year',
  'CPLR 214-a: "within two years and six months of the act, omission or failure complained of or last treatment where there is continuous treatment."', ny('CVP', 'CPLR 214-a', '214-A'));
Q('ny-215', 'ny', 'Civil Practice', 'In New York, an action for battery, false imprisonment, libel or slander must be commenced within:',
  'One year', 'Three years', 'Two years and six months',
  'CPLR 215(3) gives one year for "assault, battery, false imprisonment, malicious prosecution, libel, slander."', ny('CVP', 'CPLR 215(3)', '215'));
Q('ny-213', 'ny', 'Civil Practice', 'New York\'s limitations period for breach of a contract that is not a sale of goods is:',
  'Six years', 'Four years', 'Three years',
  'CPLR 213(2) gives six years for "an action upon a contractual obligation or liability, express or implied." Sales of goods fall under the four years of UCC 2-725.', ny('CVP', 'CPLR 213(2)', '213'));
Q('ny-304', 'ny', 'Civil Practice', 'In New York Supreme Court, an action is commenced by:',
  'Filing the summons and complaint, or summons with notice', 'Serving the summons on the defendant', 'Mailing the complaint to the defendant',
  'CPLR 304(a): "An action is commenced by filing a summons and complaint or summons with notice."', ny('CVP', 'CPLR 304', '304'));
Q('ny-306b', 'ny', 'Civil Practice', 'After commencing a New York action, the plaintiff generally must serve the defendant within:',
  '120 days', '90 days', '30 days',
  'CPLR 306-b: service "shall be made within one hundred twenty days after the commencement of the action." The federal period under Rule 4(m) is 90 days.', ny('CVP', 'CPLR 306-b', '306-B'));
Q('ny-jury', 'ny', 'Civil Practice', 'Under CPLR 4113(a), a New York civil jury may render a verdict when at least:',
  'Five sixths of the jurors agree', 'All jurors agree', 'A simple majority agrees',
  'CPLR 4113(a): a verdict may be rendered "by not less than five-sixths of the jurors constituting a jury."', ny('CVP', 'CPLR 4113(a)', '4113'));
Q('ny-3212', 'ny', 'Civil Practice', 'Unless the court sets another date, a New York summary judgment motion must be made no later than:',
  '120 days after the note of issue is filed', '30 days after issue is joined', 'The first day of trial',
  'CPLR 3212(a): "no later than one hundred twenty days after the filing of the note of issue, except with leave of court on good cause shown."', ny('CVP', 'CPLR 3212(a)', '3212'));
Q('ny-ap', 'ny', 'Real Property', 'The adverse possession period in New York is:',
  'Ten years', 'Twenty years', 'Seven years',
  'CPLR 212(a) requires possession "within ten years before the commencement of the action." RPAPL 501 also requires a claim of right.', ny('CVP', 'CPLR 212(a)', '212'));
Q('ny-5703', 'ny', 'Real Property', 'Which New York lease is void unless in writing and subscribed by the party to be charged?',
  'A lease for longer than one year', 'Every lease of real property', 'Only a lease for longer than three years',
  'GOL 5-703(2): "A contract for the leasing for a longer period than one year, or for the sale, of any real property ... is void unless" in a subscribed writing.', ny('GOB', 'Gen. Oblig. Law § 5-703', '5-703'));
Q('ny-51103', 'ny', 'Contracts', 'In New York, a signed written agreement to modify a contract, given without new consideration, is:',
  'Not invalid for lack of consideration', 'Void for lack of consideration', 'Valid only between merchants',
  'GOL 5-1103: a modification "shall not be invalid because of the absence of consideration, provided that" it is "in writing and signed by the party against whom it is sought to enforce."', ny('GOB', 'Gen. Oblig. Law § 5-1103', '5-1103'));
Q('ny-will', 'ny', 'Trusts, Wills and Estates', 'A New York will needs how many attesting witnesses, signing within what time?',
  'At least two, within one 30-day period', 'Three, all present together', 'One, plus a notary, on the same day',
  'EPTL 3-2.1(a)(4): "There shall be at least two attesting witnesses, who shall, within one thirty day period, both attest the testator\'s signature."', ny('EPT', 'EPTL 3-2.1', '3-2.1'));
Q('ny-elect', 'ny', 'Trusts, Wills and Estates', 'A New York surviving spouse\'s elective share is:',
  'The greater of $50,000 or one third of the net estate', 'One half of the net estate', '$50,000 plus one half of the net estate',
  'EPTL 5-1.1-A(a)(2): "the greater of (i) fifty thousand dollars ... or (ii) one third of the net estate."', ny('EPT', 'EPTL 5-1.1-A', '5-1.1-A'));
Q('ny-intest', 'ny', 'Trusts, Wills and Estates', 'A New Yorker dies without a will, survived by a spouse and children. The spouse takes:',
  '$50,000 plus one half of the residue', 'The whole estate', 'One third of the estate',
  'EPTL 4-1.1(a)(1): "fifty thousand dollars and one-half of the residue to the spouse, and the balance thereof to the issue by representation."', ny('EPT', 'EPTL 4-1.1', '4-1.1'));
Q('ny-170', 'ny', 'Matrimonial and Family Law', 'New York\'s no-fault divorce ground requires an irretrievable breakdown lasting at least:',
  'Six months, stated under oath by one party', 'One year of living apart', 'Six months, agreed to by both spouses',
  'DRL 170(7): the relationship "has broken down irretrievably for a period of at least six months, provided that one party has so stated under oath."', ny('DOM', 'Dom. Rel. Law § 170(7)', '170'));
Q('ny-retreat', 'ny', 'Criminal Law', 'In New York, must a person retreat before using deadly physical force if retreat is completely safe?',
  'Yes, unless at home and not the initial aggressor', 'No. New York imposes no duty to retreat', 'Yes, with no exceptions',
  'Penal Law 35.15(2)(a): no deadly force if the actor can retreat "with complete personal safety," except in "his or her dwelling and not the initial aggressor," or a police or peace officer.', ny('PEN', 'Penal Law § 35.15', '35.15'));
Q('ny-consp', 'ny', 'Criminal Law', 'To convict of conspiracy in New York, the People must allege and prove:',
  'An overt act by one of the conspirators', 'Only the agreement itself', 'An overt act by every conspirator',
  'Penal Law 105.20: no conviction "unless an overt act is alleged and proved to have been committed by one of the conspirators in furtherance of the conspiracy."', ny('PEN', 'Penal Law § 105.20', '105.20'));
Q('ny-accomp', 'ny', 'Criminal Procedure', 'In New York, a conviction resting on an accomplice\'s testimony also needs:',
  'Corroborative evidence connecting the defendant to the crime', 'Nothing further', 'A second accomplice\'s testimony',
  'CPL 60.22(1): no conviction "upon the testimony of an accomplice unsupported by corroborative evidence tending to connect the defendant with the commission of such offense."', ny('CPL', 'Crim. Proc. Law § 60.22', '60.22'));
Q('ny-3030', 'ny', 'Criminal Procedure', 'Under CPL 30.30, the People must be ready for trial on a felony within:',
  'Six months', '90 days', 'One year',
  'CPL 30.30(1)(a) sets "six months" for a felony. Misdemeanors carrying more than three months get 90 days; lesser misdemeanors 60; violations 30.', ny('CPL', 'Crim. Proc. Law § 30.30', '30.30'));
Q('ny-gj', 'ny', 'Criminal Procedure', 'A New York grand jury has 16 to 23 members. How many must concur to indict?',
  'At least 12', 'A majority of those present', 'All members present',
  'CPL 190.25(1): proceedings need at least sixteen members present, and an indictment "requires the concurrence of at least twelve members."', ny('CPL', 'Crim. Proc. Law § 190.25', '190.25'));
Q('ny-1601', 'ny', 'Torts and Tort Damages', 'A New York personal injury defendant found 50% or less at fault owes, for non-economic loss:',
  'No more than its own equitable share', 'The full amount, jointly and severally', 'Nothing at all',
  'CPLR 1601(1): that defendant\'s liability "for non-economic loss shall not exceed that defendant\'s equitable share." Exceptions are in CPLR 1602.', ny('CVP', 'CPLR 1601', '1601'));
const apps = [
 {
  "id": "nya-1",
  "t": "ny",
  "topic": "Civil Practice",
  "q": "Dana is sued in Supreme Court, Kings County, for breach of a commercial contract. Before answering, she moves to dismiss under CPLR 3211(a)(7) only, for failure to state a cause of action. The motion is denied. Her answer then asserts, for the first time, that the court lacks personal jurisdiction over her. Is that objection still available?",
  "a": "No, because she moved under CPLR 3211(a) without raising it, so it is waived",
  "d": [
   "Yes, because she raised it in her responsive pleading",
   "Yes, because lack of personal jurisdiction can be raised at any time",
   "No, because that objection may be raised only by motion, never in an answer"
  ],
  "why": "Personal jurisdiction is paragraph eight. CPLR 3211(e) says such an objection \"is waived if a party moves on any of the grounds set forth in subdivision (a) of this rule without raising such objection\". Dana moved on (a)(7) alone, so the later answer is too late.",
  "x": [
   "Raising it in the answer preserves it only if no earlier CPLR 3211(a) motion was made without it.",
   "Unlike subject matter jurisdiction, a paragraph eight objection is waived by an earlier motion that omits it.",
   "The rule lets a party raise it in the responsive pleading when no CPLR 3211(a) motion was made."
  ],
  "src": "CPLR 3211(e)",
  "url": "https://www.nysenate.gov/legislation/laws/CVP/3211",
  "app": true
 },
 {
  "id": "nya-2",
  "t": "ny",
  "topic": "Civil Practice",
  "q": "Paula timely commenced a negligence action in Supreme Court, Erie County, shortly before the three-year limitations period ran. In March 2026, after the period had expired, the court dismissed the action for failure to obtain personal jurisdiction over the defendant because service was defective. In May 2026 Paula commenced a new action on the same accident and served the defendant properly. Is the new action timely?",
  "a": "No, because CPLR 205(a) does not save an action dismissed for lack of personal jurisdiction",
  "d": [
   "Yes, because she commenced the new action within six months of the dismissal",
   "Yes, because the first action was timely commenced, which is all CPLR 205(a) requires",
   "No, because the six-month savings period applies only to contract actions"
  ],
  "why": "CPLR 205(a) gives six months to sue again only if the first action ended in a manner other than, among others, \"a failure to obtain personal jurisdiction over the defendant\". Paula's dismissal was on exactly that ground, so the new action is time-barred.",
  "x": [
   "Six months helps only when the first action ended in a manner the statute does not exclude.",
   "A timely first action is necessary but not enough; the manner of termination also matters.",
   "The statute is not limited to contract actions; it turns on how the first action ended."
  ],
  "src": "CPLR 205(a)",
  "url": "https://www.nysenate.gov/legislation/laws/CVP/205",
  "app": true
 },
 {
  "id": "nya-3",
  "t": "ny",
  "topic": "Torts and Tort Damages",
  "q": "Maya slips on a wet floor in a Buffalo grocery store and sues the store for negligence in Supreme Court. No motor vehicle is involved. The jury finds her damages are $200,000 and that Maya was 70% at fault for not watching where she walked and the store 30% at fault. How much may Maya recover from the store?",
  "a": "$60,000, because her damages are reduced by her 70% share of fault",
  "d": [
   "Nothing, because she was more than 50% at fault",
   "$200,000, because the store's negligence was a cause of her injury",
   "$140,000, because damages are reduced by the store's share of fault"
  ],
  "why": "Under CPLR 1411(a) a plaintiff's culpable conduct \"shall not bar recovery\"; damages \"shall be diminished in the proportion which the culpable conduct attributable to the claimant\" bears to all culpable conduct. $200,000 less 70% is $60,000. The bar in (b) covers only Insurance Law art. 51 actions.",
  "x": [
   "In this non-vehicle case New York applies pure comparative fault, so being mostly at fault does not bar recovery.",
   "Her own culpable conduct diminishes the damages; she does not recover in full.",
   "The reduction is by the claimant's share, 70%, not the defendant's 30%."
  ],
  "src": "CPLR 1411(a)",
  "url": "https://www.nysenate.gov/legislation/laws/CVP/1411",
  "app": true
 },
 {
  "id": "nya-4",
  "t": "ny",
  "topic": "Torts and Tort Damages",
  "q": "Pat is hurt when scaffolding collapses at a Manhattan site and sues Owner and Contractor. Before trial Pat settles with Owner for $50,000 and gives Owner a release that says nothing about the other defendant and stipulates no other amount. At trial the jury finds damages of $300,000, with Owner 40% at fault, Contractor 60% and Pat 0%. For how much is Contractor liable to Pat?",
  "a": "$180,000, because the claim is reduced by Owner's $120,000 equitable share",
  "d": [
   "$250,000, because the claim is reduced only by the $50,000 Owner paid",
   "$300,000, because a release of one tortfeasor does not affect the others",
   "Nothing, because releasing one joint tortfeasor releases all of them"
  ],
  "why": "GOL 15-108(a): the release \"does not discharge any of the other tortfeasors\" but reduces the claim by the amount stipulated, the consideration paid, or \"the released tortfeasor's equitable share of the damages\", \"whichever is the greatest\". 40% of $300,000 is $120,000, more than $50,000.",
  "x": [
   "The reduction is the greatest of the listed amounts, and Owner's $120,000 share exceeds the $50,000 paid.",
   "The others stay liable, but the statute does reduce the claim against them.",
   "The statute rejects the old rule; the release does not discharge the other tortfeasors."
  ],
  "src": "Gen. Oblig. Law § 15-108(a)",
  "url": "https://www.nysenate.gov/legislation/laws/GOB/15-108",
  "app": true
 },
 {
  "id": "nya-5",
  "t": "ny",
  "topic": "Trusts, Wills and Estates",
  "q": "In 2015 Tom, a New York domiciliary with two children, Ann and Ben, executed a valid will leaving his entire estate to his wife and nothing to his children. In 2019 his third child, Cara, was born. Tom died in 2026 without changing the will. The will does not mention Cara, and Tom made no settlement or other provision for her. Is Cara entitled to a share of Tom's estate?",
  "a": "No, because Tom had children when he signed the will and it made no provision for them",
  "d": [
   "Yes, her intestate share, because she was born after the will was executed",
   "Yes, one third of the estate, shared equally with Ann and Ben",
   "No, because a child born after a will is executed can never take against it"
  ],
  "why": "EPTL 5-3.2(a)(1)(A): where the testator had children living when the will was executed and \"No provision is made therein for any such child, an after-born child is not entitled to share in the testator's estate.\" Ann and Ben got nothing, so Cara takes nothing.",
  "x": [
   "The intestate share goes to an after-born child only when no child was living at execution.",
   "Ann and Ben take nothing under the will, so there is no children's share for Cara to join.",
   "Too broad: an after-born child does take if the testator had no child living at execution."
  ],
  "src": "EPTL 5-3.2(a)(1)(A)",
  "url": "https://www.nysenate.gov/legislation/laws/EPT/5-3.2",
  "app": true
 },
 {
  "id": "nya-6",
  "t": "ny",
  "topic": "Trusts, Wills and Estates",
  "q": "Hal, a New York domiciliary, died in 2026. His valid will leaves everything to a friend. Hal's wife, Wendy, never waived any rights, receives nothing from Hal by will or otherwise, and files a timely notice of election. The net estate, including all testamentary substitutes, is $900,000. What is Wendy's elective share?",
  "a": "$300,000, because one third of the net estate is greater than $50,000",
  "d": [
   "$50,000, because the elective share is capped at that amount",
   "$450,000, because a surviving spouse may elect one half of the net estate",
   "$475,000, because she takes $50,000 plus one half of the rest"
  ],
  "why": "EPTL 5-1.1-A(a)(2) sets the elective share at \"the greater of (i) fifty thousand dollars\" \"or (ii) one third of the net estate.\" One third of $900,000 is $300,000, which is greater than $50,000. Nothing passed to Wendy absolutely, so there is no reduction.",
  "x": [
   "$50,000 is the minimum alternative, not a cap; the spouse takes the greater amount.",
   "The statutory fraction is one third of the net estate, not one half.",
   "$50,000 plus half the residue is the intestate share with issue, not the elective share."
  ],
  "src": "EPTL 5-1.1-A(a)(2)",
  "url": "https://www.nysenate.gov/legislation/laws/EPT/5-1.1-A",
  "app": true
 },
 {
  "id": "nya-7",
  "t": "ny",
  "topic": "Criminal Law",
  "q": "Ray and Vic agree to rob a deli in Queens. Ray knows that Vic is carrying a loaded pistol. Ray, who is unarmed, stands lookout at the door. During the robbery Vic shoots and kills the clerk. Ray is charged with felony murder under Penal Law 125.25(3) and raises the statutory affirmative defense, proving he did not fire, aid the shooting or want anyone hurt. Does the defense succeed?",
  "a": "No, because Ray had reasonable ground to believe Vic was armed with a deadly weapon",
  "d": [
   "Yes, because Ray was unarmed and did not commit or aid the homicidal act",
   "Yes, because Ray did not intend that anyone be killed",
   "No, because New York recognizes no defense to felony murder for a participant"
  ],
  "why": "The Penal Law 125.25(3) defense needs every listed element, including that the defendant \"Had no reasonable ground to believe that any other participant was armed with such a weapon\". Ray knew Vic carried a loaded pistol, so the defense fails even though Ray was unarmed.",
  "x": [
   "Those facts meet only some elements; all are required, and he knew Vic was armed.",
   "Felony murder needs no intent to kill, and lack of intent is not the statutory defense.",
   "The statute does provide an affirmative defense; Ray just cannot prove all of its elements."
  ],
  "src": "Penal Law § 125.25(3)",
  "url": "https://www.nysenate.gov/legislation/laws/PEN/125.25",
  "app": true
 },
 {
  "id": "nya-8",
  "t": "ny",
  "topic": "Criminal Law",
  "q": "Sam, intending to steal from a closed jewelry store in Albany, begins prying open its back door with a crowbar. He stops and walks away only because he sees a police car turn into the alley. He is charged with attempted burglary and raises the affirmative defense of renunciation under Penal Law 40.10. Is the defense available on these facts?",
  "a": "No, because he quit out of a belief that detection or arrest had become more likely",
  "d": [
   "Yes, because he abandoned the effort before the burglary was completed",
   "Yes, because nothing was taken and no one was harmed",
   "No, because renunciation is never a defense to a charge of attempt"
  ],
  "why": "Penal Law 40.10(5): a renunciation is not \"voluntary and complete\" if \"motivated in whole or in part by (a) a belief that circumstances exist which increase the probability of detection or apprehension\". Sam stopped only because police arrived, so the defense fails.",
  "x": [
   "Abandonment counts only if voluntary and complete, and quitting for fear of arrest is neither.",
   "The absence of loss or harm does not make a police-prompted withdrawal voluntary.",
   "Subdivision 3 does allow renunciation as a defense to attempt when it is voluntary and complete."
  ],
  "src": "Penal Law § 40.10(3), (5)",
  "url": "https://www.nysenate.gov/legislation/laws/PEN/40.10",
  "app": true
 },
 {
  "id": "nya-9",
  "t": "ny",
  "topic": "Evidence",
  "q": "Lena sues the executor of Omar's estate in Supreme Court, Nassau County, for $40,000, claiming she lent Omar that sum under an oral agreement. At trial Lena offers her own testimony that Omar told her in person he would repay the loan. The executor objects. The executor has not testified about the loan, and no testimony of Omar has been offered. Should Lena's testimony be admitted?",
  "a": "No, because an interested party may not testify to a communication with the decedent",
  "d": [
   "Yes, because Omar's promise to repay was a statement against his interest",
   "Yes, because the executor's objection opens the door to the testimony",
   "No, because no witness may testify about anything a deceased person said"
  ],
  "why": "CPLR 4519: a party \"shall not be examined as a witness in his own behalf or interest\" against the executor of a deceased person \"concerning a personal transaction or communication between the witness and the deceased person\". No exception applies; the executor has not testified.",
  "x": [
   "A hearsay exception does not cure the witness's incompetency under the dead man's statute.",
   "The door opens only if the executor testifies or the decedent's testimony is put in evidence.",
   "Too broad: the statute disqualifies only parties and interested persons, so a disinterested witness could testify."
  ],
  "src": "CPLR 4519",
  "url": "https://www.nysenate.gov/legislation/laws/CVP/4519",
  "app": true
 },
 {
  "id": "nya-10",
  "t": "ny",
  "topic": "Contracts",
  "q": "On January 5, 2026, Kim orally agrees to employ Max as head chef at her Rochester restaurant for a fixed term of two years at $80,000 a year. Nothing is put in writing, and neither side has a right to end the contract early. Kim fires Max without cause after three months. Max sues for breach of the two-year term, and Kim pleads the statute of frauds. Is the two-year agreement enforceable?",
  "a": "No, because by its terms it cannot be performed within one year and is not in writing",
  "d": [
   "Yes, because employment agreements are outside the statute of frauds",
   "Yes, because the statute of frauds covers only contracts for the sale of land",
   "No, because every contract for more than $500 must be in writing"
  ],
  "why": "GOL 5-701(a)(1) makes an agreement void unless in a signed writing if it \"By its terms is not to be performed within one year from the making thereof\". A fixed two-year term with no early termination right cannot be performed within a year, so the oral contract is void.",
  "x": [
   "The one-year provision applies to any agreement, including employment for a fixed term over a year.",
   "Section 5-701 is not about land; it covers agreements not performable within one year.",
   "The $500 rule is for sales of goods; this service contract fails under the one-year provision."
  ],
  "src": "Gen. Oblig. Law § 5-701(a)(1)",
  "url": "https://www.nysenate.gov/legislation/laws/GOB/5-701",
  "app": true
 },
 {
  "id": "nya-11",
  "t": "ny",
  "topic": "Matrimonial and Family Law",
  "q": "Wanda and Hugo have lived in New York throughout their ten-year marriage and have two children, ages 8 and 5. In October 2026 Wanda sues for divorce, stating under oath that the marriage has been irretrievably broken for eight months. The spouses have not agreed on, and the court has not yet decided, equitable distribution, child support or custody. May the court grant a judgment of divorce now?",
  "a": "No, because the financial and custody issues must first be resolved or determined",
  "d": [
   "Yes, because one spouse's sworn statement of a six-month breakdown is all that is needed",
   "No, because both spouses must state the breakdown under oath",
   "No, because the breakdown must have lasted at least one year"
  ],
  "why": "DRL 170(7) allows no-fault divorce after six months of breakdown if \"one party has so stated under oath\", but no judgment issues until equitable distribution, support, fees and custody \"have been resolved by the parties, or determined by the court and incorporated into the judgment of divorce.\"",
  "x": [
   "The oath establishes the ground, but judgment must wait until the listed issues are settled or decided.",
   "The statute requires only that one party state the breakdown under oath.",
   "The required period is at least six months, and eight months satisfies it."
  ],
  "src": "Dom. Rel. Law § 170(7)",
  "url": "https://www.nysenate.gov/legislation/laws/DOM/170",
  "app": true
 },
 {
  "id": "nya-12",
  "t": "ny",
  "topic": "Business Relationships",
  "q": "Ana and Bo form a New York general partnership to run a cafe in Ithaca. Ana contributes $90,000 and Bo $10,000. Bo works at the cafe full time; Ana does not work there. They have no agreement of any kind about profit shares or salaries. In its first year the cafe earns a net profit of $60,000 after all liabilities. How is the profit divided?",
  "a": "$30,000 each, because partners share profits equally absent an agreement",
  "d": [
   "$54,000 to Ana and $6,000 to Bo, in proportion to their capital contributions",
   "Bo first receives a reasonable salary, and the remainder is split equally",
   "All $60,000 to Bo, because he alone worked in the business"
  ],
  "why": "Partnership Law 40(1): absent agreement, each partner shall \"share equally in the profits and surplus remaining after all liabilities\", whatever the capital put in. Under 40(6), \"No partner is entitled to remuneration for acting in the partnership business\". So $30,000 each.",
  "x": [
   "The default rule is equal shares of profit, not shares in proportion to capital.",
   "Without an agreement, a partner gets no pay for working in the partnership business.",
   "Working in the business does not change the equal default split of profits."
  ],
  "src": "Partnership Law § 40(1), (6)",
  "url": "https://www.nysenate.gov/legislation/laws/PTR/40",
  "app": true
 }
];
const d3 = {
 "ny-214": "One year",
 "ny-214a": "Two years",
 "ny-215": "Six years",
 "ny-213": "Two years",
 "ny-304": "Having a judge sign the summons",
 "ny-306b": "60 days",
 "ny-jury": "Two thirds of the jurors agree",
 "ny-3212": "120 days after the complaint is served",
 "ny-ap": "Fifteen years",
 "ny-5703": "Only a lease for longer than ten years",
 "ny-51103": "Valid only if notarized",
 "ny-will": "Two, who must sign on the same day",
 "ny-elect": "$50,000 and nothing more",
 "ny-intest": "One half of the estate",
 "ny-170": "Two years, proved by a third party",
 "ny-retreat": "No, if the other person struck first",
 "ny-consp": "Completion of the target crime",
 "ny-accomp": "The defendant's own confession",
 "ny-3030": "30 days",
 "ny-gj": "At least 16",
 "ny-1601": "One half of the total, whatever its share"
};
const fix = {
 "ny-214a": {
  "q": "The general rule: a New York medical malpractice action must be commenced within what time of the act or omission complained of?",
  "why": "CPLR 214-a: \"within two years and six months of the act, omission or failure complained of or last treatment where there is continuous treatment.\" Special discovery rules apply to foreign objects (one year from discovery or discovery of facts that reasonably lead to discovery, whichever is earlier) and negligent failure to diagnose cancer (two years and six months from discovery, subject to a seven-year cap)."
 },
 "ny-213": {
  "q": "New York's general limitations period for breach of an ordinary contract (not a sale of goods, consumer credit or medical debt) is:",
  "why": "CPLR 213(2) gives six years for \"an action upon a contractual obligation or liability, express or implied.\" Sales of goods fall under the four years of UCC 2-725; consumer credit suits against the debtor (CPLR 214-i) and medical debt (CPLR 213-d) get three years."
 },
 "ny-51103": {
  "why": "GOL 5-1103: a modification \"shall not be invalid because of the absence of consideration, provided that\" it is \"in writing and signed by the party against whom it is sought to enforce the change, modification or discharge, or by his agent.\""
 },
 "ny-retreat": {
  "q": "In New York, must a civilian who faces deadly force retreat before using deadly force, if he knows he can do so in complete safety?",
  "a": "Yes, unless in his dwelling and not the initial aggressor",
  "d": [
   "No. New York imposes no duty to retreat",
   "Yes, with no exceptions, even in his own dwelling",
   "No, as long as the other person struck first"
  ],
  "why": "Penal Law 35.15(2)(a): no deadly force if the actor knows he can retreat \"with complete personal safety, to oneself and others,\" except in \"his or her dwelling and not the initial aggressor,\" or a police or peace officer. No retreat is required when resisting a robbery, kidnapping, forcible rape or burglary (35.15(2)(b), (c))."
 },
 "ny-3030": {
  "q": "Under CPL 30.30, after excluding periods listed in subdivision four, a non-homicide felony charge must be dismissed on motion if the People are not ready for trial within:",
  "why": "CPL 30.30(1)(a) sets six months from commencement of a criminal action with at least one felony; subdivision four excludes specified periods from the computation. Misdemeanors carrying more than three months get 90 days; lesser misdemeanors 60; violations 30. Separately, a jailed felony defendant must be released after 90 days under subdivision two. Subdivision three excludes specified homicide offenses."
 },
 "ny-1601": {
  "q": "In a personal injury action involving two or more jointly liable tortfeasors (or a claim against the State), under CPLR 1601's general rule, a defendant found 50% or less at fault owes, for non-economic loss:",
  "why": "CPLR 1601(1): that defendant's liability \"for non-economic loss shall not exceed that defendant's equitable share.\" CPLR 1602 removes the limit in many cases, including motor vehicle, intentional and reckless conduct."
 }
};
const whyNot = {
 "ny-214": [
  "Two years is the wrongful death period under EPTL 5-4.1, measured from the death.",
  "Six years is the CPLR 213 period for contract actions and for actions with no other set period.",
  "One year is the CPLR 215 period for intentional torts such as assault and battery."
 ],
 "ny-214a": [
  "Three years covers malpractice other than medical, dental or podiatric, under CPLR 214(6).",
  "One year applies only to a foreign object left in the body, and it runs from discovery.",
  "Two years falls six months short of the CPLR 214-a period."
 ],
 "ny-215": [
  "Three years is the CPLR 214 period for ordinary personal injury, which expressly carves out section 215.",
  "Two years and six months is the medical malpractice period under CPLR 214-a.",
  "Six years is the CPLR 213 period for contract actions."
 ],
 "ny-213": [
  "Four years is the UCC 2-725 period for contracts for the sale of goods, which the question excludes.",
  "Three years is for consumer credit suits against the debtor (CPLR 214-i) and medical debt (CPLR 213-d).",
  "CPLR 213(2) gives six years for a contract action, not two."
 ],
 "ny-304": [
  "Service comes after commencement. CPLR 306-b gives 120 days to serve once the action has been commenced by filing.",
  "Mailing to the defendant is not filing. Filing means delivering the papers to the clerk of the court.",
  "A judge's signed order commences an action only where circumstances prevent immediate filing."
 ],
 "ny-306b": [
  "Ninety days is the federal period under FRCP 4(m), not New York's.",
  "CPLR 306-b allows 120 days, four times this.",
  "CPLR 306-b allows 120 days, twice this."
 ],
 "ny-jury": [
  "CPLR 4113(a) permits a verdict with five sixths; unanimity is not required.",
  "A simple majority is below the five-sixths threshold in CPLR 4113(a).",
  "Two thirds is also below the five-sixths threshold in CPLR 4113(a)."
 ],
 "ny-3212": [
  "Joinder of issue is when the motion first becomes available, not the deadline for making it.",
  "The default cutoff is tied to the note of issue. Later motions need leave of court on good cause.",
  "The 120 days run from the filing of the note of issue, not from service of the complaint."
 ],
 "ny-ap": [
  "CPLR 212(a) uses ten years, half of this.",
  "CPLR 212(a) sets ten years, not seven.",
  "Fifteen years in CPLR 212 is for trafficking victims' actions, not for recovering real property."
 ],
 "ny-5703": [
  "Leases for one year or less are outside the writing requirement.",
  "The cutoff is longer than one year, not three.",
  "The cutoff is longer than one year, not ten."
 ],
 "ny-51103": [
  "That is the result the statute rules out when the modification is in writing and signed.",
  "GOL 5-1103 has no merchant limit. It covers any contract, obligation or lease.",
  "The statute asks for a signed writing, not notarization."
 ],
 "ny-will": [
  "The minimum is two, and the testator may sign before or acknowledge to each witness separately.",
  "No notary is required. The statute calls for at least two attesting witnesses.",
  "Two is right, but the witnesses have a thirty day period, not a single day."
 ],
 "ny-elect": [
  "The fraction is one third of the net estate, not one half.",
  "That mirrors the intestate share with issue under EPTL 4-1.1. The elective share is the greater of two amounts, not a sum.",
  "$50,000 is only the floor. One third of the net estate applies when it is larger."
 ],
 "ny-intest": [
  "The spouse takes the whole estate only when there is no issue, under EPTL 4-1.1(a)(2).",
  "One third is the elective share fraction under EPTL 5-1.1-A, not the intestate share.",
  "The spouse gets the first $50,000 and then half of the residue, which is more than half."
 ],
 "ny-170": [
  "One year belongs to the abandonment ground in DRL 170(2). The no-fault ground needs six months of breakdown, not living apart.",
  "Only one party needs to state the breakdown under oath. The other spouse need not agree.",
  "The period is six months, and one party's own sworn statement is enough."
 ],
 "ny-retreat": [
  "Penal Law 35.15 bars deadly force when the actor knows he can retreat in complete safety.",
  "There is no duty to retreat in one's own dwelling if one is not the initial aggressor.",
  "Being struck first does not lift the duty. The retreat exceptions are the dwelling and police or peace officers."
 ],
 "ny-consp": [
  "The agreement alone is not enough. An overt act must be alleged and proved.",
  "An overt act by one of the conspirators is enough. Not every member must commit one.",
  "Only an overt act in furtherance is needed, not the finished crime."
 ],
 "ny-accomp": [
  "CPL 60.22 bars a conviction on accomplice testimony that stands alone.",
  "The statute asks for corroborative evidence connecting the defendant to the crime. It does not call for a second accomplice.",
  "Any corroborative evidence tending to connect the defendant will do. A confession is not required."
 ],
 "ny-3030": [
  "Ninety days is the readiness period for misdemeanors punishable by more than three months, and the release deadline for jailed felony defendants.",
  "The felony period is six months, half of this.",
  "Thirty days is the readiness period when the top charge is a violation."
 ],
 "ny-gj": [
  "The statute fixes the number at twelve, however many members are present.",
  "Unanimity is not required. Twelve concurring members are enough.",
  "Sixteen is the number that must be present, not the number that must concur."
 ],
 "ny-1601": [
  "Full joint and several liability for non-economic loss is exactly what CPLR 1601 removes for a defendant at 50% or less.",
  "The defendant still owes its own equitable share of the non-economic loss.",
  "The cap is the defendant's own equitable share, not a fixed half of the total."
 ]
};
const levels = {
 "ny-214": 1, "ny-214a": 2, "ny-215": 1, "ny-213": 2, "ny-304": 1,
 "ny-306b": 2, "ny-jury": 1, "ny-3212": 2, "ny-ap": 2, "ny-5703": 1,
 "ny-51103": 2, "ny-will": 2, "ny-elect": 1, "ny-intest": 2, "ny-170": 2,
 "ny-retreat": 3, "ny-consp": 1, "ny-accomp": 2, "ny-3030": 3, "ny-gj": 1,
 "ny-1601": 2, "nya-1": 3, "nya-2": 3, "nya-3": 2, "nya-4": 3,
 "nya-5": 3, "nya-6": 2, "nya-7": 3, "nya-8": 3, "nya-9": 3,
 "nya-10": 2, "nya-11": 3, "nya-12": 2
};
const mnemonics = {
 "ny-214a": "Medical malpractice: 2½ years; continuous treatment can shift the measuring point to last treatment.",
 "ny-306b": "New York service: 120 days after commencement; federal Rule 4(m): 90.",
 "ny-jury": "CPLR 4113: five-sixths agree (five of six).",
 "ny-will": "Two witnesses attest within one 30-day period.",
 "ny-intest": "Spouse plus issue: $50,000, then half the residue.",
 "ny-170": "No-fault ground: six months, stated under oath by one party.",
 "ny-retreat": "Deadly force: retreat if completely safe; home exception if not the initial aggressor.",
 "ny-consp": "New York conspiracy: agreement plus one overt act by any conspirator.",
 "ny-accomp": "Accomplice testimony needs corroboration tending to connect the defendant.",
 "ny-3030": "Readiness periods: felony six months; misdemeanors over three months, 90 days; lesser misdemeanors, 60; violations, 30.",
 "ny-5703": "A real-property lease longer than one year needs a signed writing.",
 "nya-8": "Renunciation must be voluntary and complete; fear of detection defeats it.",
 "nya-9": "Dead Man's statute: interested party versus estate + personal communication is barred absent an exception."
};
for (const q of rules.concat(apps)) {
  q.lvl = levels[q.id];
  if (!q.lvl) throw new Error('missing difficulty level for ' + q.id);
  if (mnemonics[q.id]) q.mnemonic = mnemonics[q.id];
}
window.DDQuestionModules.ny = {rules, apps, d3, fix, whyNot};
})();
