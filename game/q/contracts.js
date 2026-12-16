/* Contracts: recall/app questions and their keyed audit data. */
(() => {
const {Q: makeQ, frcp, fre, usc, ucc, ny, scotus, CONST, BOR, AMEND, MBE} = window.DDQuestionCore;
const rules = [];
const Q = (...args) => makeQ(rules, ...args);
Q('k-201', 'contracts', 'Defenses to enforceability', 'Under UCC Article 2, a contract for the sale of goods needs a signed writing when the price is:',
  '$500 or more', '$5,000 or more', 'More than $1,000',
  'A contract for the sale of goods "for the price of $500 or more is not enforceable" without a writing signed by the party to be charged.', ucc('2-201'));
Q('k-201m', 'contracts', 'Defenses to enforceability', 'Between merchants, a confirmation sufficient against the sender is received within a reasonable time, and the recipient has reason to know its contents. It satisfies the Statute of Frauds against the recipient unless the recipient objects in writing within:',
  '10 days after receiving it', '30 days after receiving it', 'A reasonable time',
  'The confirmation satisfies the statute against the recipient "unless written notice of objection to its contents is given within 10 days after it is received."', ucc('2-201'));
Q('k-205', 'contracts', 'Formation', 'A merchant\'s firm offer cannot stay irrevocable without consideration for longer than:',
  'Three months', 'Six months', 'One year',
  'The offer is irrevocable for the time stated or a reasonable time, "but in no event may such period of irrevocability exceed three months."', ucc('2-205'));
Q('k-205b', 'contracts', 'Formation', 'What makes an offer a UCC firm offer?',
  'An offer by a merchant to buy or sell goods in a signed writing that assures it will be held open', 'Consideration paid by the offeree', 'Any seller\'s oral promise to hold it open',
  'It is "an offer by a merchant to buy or sell goods in a signed writing which by its terms gives assurance that it will be held open." No consideration is needed.', ucc('2-205'));
Q('k-209', 'contracts', 'Formation', 'Buyer and seller agree to modify their goods contract. Under the UCC the modification:',
  'Is binding without consideration', 'Needs new consideration', 'Binds only if both are merchants',
  'Section 2-209(1): "An agreement modifying a contract within this Article needs no consideration to be binding."', ucc('2-209'));
Q('k-725', 'contracts', 'Remedies', 'The UCC limitations period for breach of a sales contract is:',
  'Four years; parties may shorten to one, never extend', 'Six years; parties may extend it', 'Three years; it cannot be changed',
  'Suit must start "within four years after the cause of action has accrued." The parties "may reduce the period of limitation to not less than one year but may not extend it."', ucc('2-725'));
Q('k-314', 'contracts', 'Contract content', 'The implied warranty of merchantability arises when:',
  'The seller is a merchant in goods of that kind', 'Anyone sells any goods', 'The buyer relies on the seller\'s skill to pick goods',
  'The warranty is implied "if the seller is a merchant with respect to goods of that kind." Reliance on the seller\'s skill is the separate fitness warranty in § 2-315.', ucc('2-314'));
Q('k-601', 'contracts', 'Performance and breach', 'In a single-delivery sale, the buyer may reject when the goods:',
  'Fail to conform in any respect', 'Are materially defective', 'Arrive more than 10 days late',
  'The perfect tender rule: "if the goods or the tender of delivery fail in any respect to conform to the contract, the buyer may reject the whole."', ucc('2-601'));
Q('k-206', 'contracts', 'Formation', 'A seller answers an order for prompt shipment by shipping nonconforming goods, with no notice. The shipment is:',
  'An acceptance', 'A counteroffer', 'A rejection of the order',
  'Shipping conforming or nonconforming goods accepts the offer, unless the seller "seasonably notifies the buyer that the shipment is offered only as an accommodation."', ucc('2-206'));
Q('k-207', 'contracts', 'Formation', 'Between merchants, an additional term in an acceptance becomes part of the contract unless it:',
  'Materially alters the contract', 'Was not separately signed', 'Favors the party who sent it',
  'Additional terms come in between merchants unless the offer limits acceptance to its terms, "they materially alter it," or the other side objects in a reasonable time.', ucc('2-207'));
Q('k-509', 'contracts', 'Performance and breach', 'No carrier is involved and the seller is a merchant. Risk of loss passes to the buyer:',
  'When the buyer receives the goods', 'When the seller tenders delivery', 'When the contract is signed',
  'In cases with no carrier or bailee, "the risk of loss passes to the buyer on his receipt of the goods if the seller is a merchant; otherwise ... on tender of delivery."', ucc('2-509'));
Q('k-302', 'contracts', 'Defenses to enforceability', 'Who decides whether a contract clause is unconscionable under the UCC?',
  'The court, as a matter of law', 'The jury, as a question of fact', 'The parties\' trade association',
  'Section 2-302: "If the court as a matter of law finds the contract or any clause of the contract to have been unconscionable at the time it was made," it may refuse to enforce it.', ucc('2-302'));
const apps = [
 {
  "id": "ka-1",
  "t": "contracts",
  "topic": "Formation of contracts",
  "q": "Buyer and Seller are merchants. Buyer's purchase order for 1,000 valves at $20 each states: \"Acceptance is limited to the terms of this order.\" Seller promptly sends an acknowledgment that accepts the order and adds a clause requiring arbitration of all disputes. Buyer never responds to the clause. Is the arbitration clause part of the contract?",
  "a": "No, because the offer expressly limited acceptance to the terms of the offer.",
  "d": [
   "Yes, because between merchants an additional term always becomes part of the contract.",
   "Yes, because Buyer did not object to the clause within a reasonable time.",
   "No, because an acceptance that adds any term is a counteroffer and forms no contract."
  ],
  "why": "Under § 2-207(2), additional terms are \"proposals for addition to the contract.\" Between merchants they become part of it unless \"the offer expressly limits acceptance to the terms of the offer.\" Buyer's order did that, so the clause stays out.",
  "x": [
   "Section 2-207(2) lists three exceptions, and the first one applies here.",
   "No objection was needed because the offer had already limited acceptance to its terms.",
   "Under § 2-207(1) the acknowledgment operates as an acceptance despite the added term."
  ],
  "src": "UCC § 2-207",
  "url": "https://www.law.cornell.edu/ucc/2/2-207",
  "app": true
 },
 {
  "id": "ka-2",
  "t": "contracts",
  "topic": "Defenses to enforceability",
  "q": "Seller orally agrees to sell Buyer 500 crates of apples at $20 a crate. Seller then signs and sends Buyer a note: \"Confirming our sale of 300 crates of apples to you.\" Seller delivers nothing and Buyer has paid nothing. Buyer sues for 500 crates. Seller pleads the statute of frauds and admits nothing in court. For what quantity is the contract enforceable?",
  "a": "300 crates, because the contract is not enforceable beyond the quantity in the writing.",
  "d": [
   "500 crates, because a writing is sufficient even if it misstates an agreed term.",
   "No crates, because a writing that misstates the quantity is insufficient.",
   "No crates, because Buyer, the party suing, did not sign the note."
  ],
  "why": "Section 2-201(1): a writing \"is not insufficient because it omits or incorrectly states a term agreed upon but the contract is not enforceable under this paragraph beyond the quantity of goods shown in such writing.\" Seller's signed note shows 300 crates.",
  "x": [
   "The writing is sufficient, but enforcement stops at the quantity it shows.",
   "A wrong term does not make the writing insufficient under § 2-201(1).",
   "Only the party against whom enforcement is sought, here Seller, must sign."
  ],
  "src": "UCC § 2-201",
  "url": "https://www.law.cornell.edu/ucc/2/2-201",
  "app": true
 },
 {
  "id": "ka-3",
  "t": "contracts",
  "topic": "Contract content and meaning",
  "q": "A dealer in used forklifts offers one to Buyer. Before they contract, the dealer demands that Buyer inspect the forklift, and Buyer refuses. The contract has no disclaimer. After delivery Buyer finds a large crack in plain view on the mast, which any inspection would have revealed, and sues for breach of the implied warranty of merchantability. Will Buyer prevail?",
  "a": "No, because Buyer refused to examine the goods and an examination would have shown the defect.",
  "d": [
   "Yes, because the warranty of merchantability can be excluded only by a conspicuous writing.",
   "Yes, because the dealer never used words such as \"as is\" or \"with all faults.\"",
   "No, because implied warranties arise only when the contract states them."
  ],
  "why": "Section 2-316(3)(b): when the buyer \"has refused to examine the goods there is no implied warranty with regard to defects which an examination ought in the circumstances to have revealed to him.\" The crack was in plain view.",
  "x": [
   "Section 2-316(3) applies notwithstanding the wording rules of subsection (2).",
   "Refusal to examine is a separate ground from \"as is\" language under § 2-316(3).",
   "Implied warranties arise by law; this one is lost only because Buyer refused to examine."
  ],
  "src": "UCC § 2-316",
  "url": "https://www.law.cornell.edu/ucc/2/2-316",
  "app": true
 },
 {
  "id": "ka-4",
  "t": "contracts",
  "topic": "Performance, breach, discharge",
  "q": "A contract calls for delivery of 200 blue chairs by June 30. On June 10 Seller delivers green chairs, and Buyer rejects them that day. On June 11 Seller notifies Buyer that it will cure, and on June 20 it tenders 200 conforming blue chairs. Buyer refuses them, saying the first delivery ended the deal. Was Buyer entitled to refuse the June 20 tender?",
  "a": "No, because Seller gave seasonable notice and cured within the contract time.",
  "d": [
   "Yes, because a nonconforming delivery lets the buyer end the contract at once.",
   "Yes, because a seller may cure a rejected delivery only if the buyer consents.",
   "No, because a buyer may never reject goods over a difference in color."
  ],
  "why": "Section 2-508(1): where a tender is rejected as non-conforming \"and the time for performance has not yet expired, the seller may seasonably notify the buyer of his intention to cure and may then within the contract time make a conforming delivery.\" June 20 was before June 30.",
  "x": [
   "Rejection does not end the deal while the contract time for performance is still running.",
   "Section 2-508(1) gives the seller this right on notice; buyer consent is not required.",
   "Buyer could reject the green chairs; the issue is the later conforming tender."
  ],
  "src": "UCC § 2-508",
  "url": "https://www.law.cornell.edu/ucc/2/2-508",
  "app": true
 },
 {
  "id": "ka-5",
  "t": "contracts",
  "topic": "Performance, breach, discharge",
  "q": "On May 1 a dealer contracts to sell Buyer a specific one-of-a-kind 1957 car on its lot for $40,000, with pickup on May 8. On May 3 a lightning fire destroys the car through no fault of either party, before the risk of loss has passed to Buyer. Buyer sues the dealer for damages for non-delivery. Will Buyer recover damages?",
  "a": "No, because the total loss of the identified car without fault avoids the contract.",
  "d": [
   "Yes, because the dealer still had the risk of loss when the car was destroyed.",
   "Yes, because the dealer must deliver a substitute car of equal value.",
   "No, because the risk of loss passed to Buyer when the contract was signed."
  ],
  "why": "Section 2-613: where the contract requires goods identified when it is made and they \"suffer casualty without fault of either party before the risk of loss passes to the buyer,\" then \"if the loss is total the contract is avoided.\" The dealer owes no damages.",
  "x": [
   "That the risk had not passed is the reason the contract is avoided, not a basis for damages.",
   "The contract required this identified car; avoidance ends the duty to deliver.",
   "The facts state that the risk of loss had not yet passed to Buyer."
  ],
  "src": "UCC § 2-613",
  "url": "https://www.law.cornell.edu/ucc/2/2-613",
  "app": true
 },
 {
  "id": "ka-6",
  "t": "contracts",
  "topic": "Remedies",
  "q": "Seller contracts to deliver 100 generators to Buyer for $10,000 and then fails to deliver. Within a week Buyer, acting reasonably and in good faith, buys 100 substitute generators for $12,500. Buyer has no incidental or consequential damages and saved no expenses. What may Buyer recover from Seller under the UCC cover remedy?",
  "a": "$2,500, the difference between the cost of cover and the contract price.",
  "d": [
   "$12,500, the full cost of the substitute generators.",
   "$10,000, the contract price of the generators Seller failed to deliver.",
   "Nothing, because a buyer who buys substitute goods has no remaining loss."
  ],
  "why": "Section 2-712(2): the buyer \"may recover from the seller as damages the difference between the cost of cover and the contract price\" plus incidental or consequential damages, less expenses saved. $12,500 minus $10,000 is $2,500.",
  "x": [
   "Cover damages are the difference over the contract price, not the whole cover cost.",
   "Buyer never paid the contract price; the measure is cover cost minus that price.",
   "Section 2-712 gives the covering buyer the extra cost of the substitute goods."
  ],
  "src": "UCC § 2-712",
  "url": "https://www.law.cornell.edu/ucc/2/2-712",
  "app": true
 },
 {
  "id": "ka-7",
  "t": "contracts",
  "topic": "Third-party rights",
  "q": "Seller contracts to sell Buyer 50 tons of standard gravel. The contract says nothing about delegation. Seller delegates the delivery to Quarry Co. and tells Buyer, who does not agree to release Seller. Quarry Co. never delivers. Buyer sues Seller for breach. Is Seller liable?",
  "a": "Yes, because delegating performance does not relieve the delegating party of liability.",
  "d": [
   "No, because a valid delegation shifts all liability to the delegate.",
   "No, because Buyer was told of the delegation and may sue only Quarry Co.",
   "Yes, because a duty under a contract for the sale of goods can never be delegated."
  ],
  "why": "Section 2-210(1): \"No delegation of performance relieves the party delegating of any duty to perform or any liability for breach.\" Buyer never released Seller, so Seller answers for the failure to deliver.",
  "x": [
   "A delegation may be valid and still leave the delegating party liable for breach.",
   "Notice to Buyer is not a release; Seller keeps its duty and liability.",
   "Section 2-210(1) lets a party perform through a delegate unless otherwise agreed."
  ],
  "src": "UCC § 2-210",
  "url": "https://www.law.cornell.edu/ucc/2/2-210",
  "app": true
 }
];
const d3 = {
 "k-201": "$250 or more",
 "k-201m": "21 days after receiving it",
 "k-205": "30 days",
 "k-205b": "Any signed offer between two consumers",
 "k-209": "Is void unless notarized",
 "k-725": "Four years; parties may extend to six",
 "k-314": "The seller promises it in writing",
 "k-601": "Are worth less than the price paid",
 "k-206": "An accommodation, by default",
 "k-207": "Was added in handwriting",
 "k-509": "When the buyer pays the price",
 "k-302": "An arbitrator, in every case"
};
const fix = {
 "k-601": {
  "q": "In a single-delivery sale, how serious must a nonconformity be before the buyer may reject the goods?",
  "a": "Any failure to conform is enough",
  "d": [
   "It must be a material breach",
   "It must substantially impair their value",
   "It must make the goods unmerchantable"
  ],
  "why": "The perfect tender rule: \"if the goods or the tender of delivery fail in any respect to conform to the contract, the buyer may ... reject the whole.\" Substantial impairment is the test for installment contracts (§ 2-612) and for revoking acceptance (§ 2-608)."
 },
 "k-509": {
  "q": "No carrier or bailee is involved and the seller is a merchant. Risk of loss passes to the buyer:"
 }
};
const whyNot = {
 "k-201": [
  "Far too high. Section 2-201 sets the threshold at a price of $500 or more.",
  "The threshold in § 2-201 is $500 or more, not $1,000.",
  "Too low. Section 2-201 applies only when the price is $500 or more."
 ],
 "k-201m": [
  "The recipient has only 10 days after receipt to object in writing, not 30.",
  "A reasonable time governs when the confirmation must be sent. The objection deadline is a fixed 10 days.",
  "Section 2-201(2) gives 10 days after receipt to object, not 21."
 ],
 "k-205": [
  "Section 2-205 caps irrevocability without consideration at three months, not six.",
  "One year is too long. Section 2-205 says the period may never exceed three months.",
  "Section 2-205 sets the outer limit at three months, not 30 days."
 ],
 "k-205b": [
  "A firm offer needs no consideration. Section 2-205 makes it irrevocable despite \"lack of consideration.\"",
  "Section 2-205 requires an offer by a merchant in a signed writing. An oral promise does not qualify.",
  "The offer must come from a merchant. A signed offer from a consumer is not a firm offer."
 ],
 "k-209": [
  "Section 2-209(1) says the opposite: a modification \"needs no consideration to be binding.\"",
  "Section 2-209(1) covers any contract within Article 2. It is not limited to merchants.",
  "Section 2-209 has no notary requirement. The agreement to modify is binding as made."
 ],
 "k-725": [
  "The period is four years, not six, and § 2-725 says the parties \"may not extend it.\"",
  "The period is four years, and the parties may shorten it to as little as one year.",
  "Four years is right, but the parties may only shorten the period. They \"may not extend it.\""
 ],
 "k-314": [
  "Not every seller. The warranty is implied only if the seller is a merchant in goods of that kind.",
  "That describes the separate warranty of fitness for a particular purpose in § 2-315.",
  "A written promise is not needed. The warranty is implied by law in a merchant's sale."
 ],
 "k-601": [
  "Section 2-601 does not require a material breach. Failure to conform \"in any respect\" allows rejection.",
  "Substantial impairment is the test for installment contracts and for revoking acceptance, not for a single delivery.",
  "The goods need not be unmerchantable. Any failure to conform to the contract allows rejection."
 ],
 "k-206": [
  "Under § 2-206, prompt shipment of nonconforming goods accepts the offer. It is not a counteroffer.",
  "Shipping the goods accepts the order under § 2-206, even though they do not conform.",
  "It is an accommodation only if the seller seasonably notifies the buyer. Without notice it is an acceptance."
 ],
 "k-207": [
  "Section 2-207(2) has no separate signature requirement for additional terms between merchants.",
  "Who the term favors is not the test. It drops out only if it materially alters the contract.",
  "Handwriting does not matter. Section 2-207(2) lists three exceptions and this is not one."
 ],
 "k-509": [
  "Tender of delivery is the rule when the seller is not a merchant. A merchant keeps the risk until receipt.",
  "Signing the contract does not move the risk. With a merchant seller it passes on the buyer's receipt.",
  "Payment does not move the risk. Section 2-509(3) ties it to the buyer's receipt of the goods."
 ],
 "k-302": [
  "Section 2-302 gives the question to the court \"as a matter of law,\" not to the jury.",
  "Section 2-302 names only the court as the decision maker. A trade association has no role.",
  "Section 2-302 puts the finding with the court. It does not send every case to an arbitrator."
 ]
};
const levels = {
  'k-201': 1, 'k-201m': 3, 'k-205': 1, 'k-205b': 2, 'k-209': 1, 'k-725': 2,
  'k-314': 1, 'k-601': 1, 'k-206': 2, 'k-207': 3, 'k-509': 2, 'k-302': 1,
  'ka-1': 2, 'ka-2': 3, 'ka-3': 3, 'ka-4': 3, 'ka-5': 3, 'ka-6': 2, 'ka-7': 2
};
const mnemonics = {
  'k-205b': 'Firm offer: MSA — merchant, signed writing, assurance.',
  'k-207': 'Merchant additions are blocked by an express limit, material alteration, or timely objection.'
};
for (const q of rules.concat(apps)) {
  q.lvl = levels[q.id];
  if (!q.lvl) throw new Error('missing difficulty level for ' + q.id);
  if (mnemonics[q.id]) q.mnemonic = mnemonics[q.id];
}
window.DDQuestionModules.contracts = {rules, apps, d3, fix, whyNot};
})();
