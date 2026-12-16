/* Real Property: recall/app questions and their keyed audit data. */
(() => {
const {Q: makeQ, frcp, fre, usc, ucc, ny, scotus, CONST, BOR, AMEND, MBE} = window.DDQuestionCore;
const rules = [];
const Q = (...args) => makeQ(rules, ...args);
Q('rp-rap', 'property', 'Ownership', 'Under the common-law Rule Against Perpetuities, an interest must vest, if at all, no later than:',
  '21 years after some life in being at its creation', '30 years after its creation', 'The end of the grantor\'s own life',
  'Gray\'s statement, quoted by the New York Court of Appeals: "No interest is good unless it must vest, if at all, not later than twenty-one years after some life in being at the creation of the interest."', ['Symphony Space v. Pergola Props., 88 N.Y.2d 466 (1996)', 'https://static.case.law/ny-2d/88/cases/0466-01.json']);
Q('rp-jt', 'property', 'Ownership', 'The four unities of a joint tenancy are:',
  'Time, title, interest, possession', 'Time, title, intent, delivery', 'Title, possession, marriage, survivorship',
  '"Four unities are essential to an estate in joint tenancy: unity of interest, unity of time, unity of title, and unity of possession."', ['Tenhet v. Boswell, 18 Cal. 3d 150 (1976)', 'https://scocal.stanford.edu/opinion/tenhet-v-boswell-30377']);
Q('rp-sever', 'property', 'Ownership', 'One of two joint tenants conveys her interest to a stranger. The stranger and the other owner now hold as:',
  'Tenants in common', 'Joint tenants with survivorship', 'Nothing changes. The deed is void',
  'A joint tenant "may unilaterally terminate the joint tenancy by conveying his interest to a third person." A tenancy in common results and survivorship ends.', ['Tenhet v. Boswell, 18 Cal. 3d 150 (1976)', 'https://scocal.stanford.edu/opinion/tenhet-v-boswell-30377']);
Q('rp-race', 'property', 'Titles', 'Under a pure race recording statute, who wins between two purchasers of the same land?',
  'The first to record, even with notice of the other', 'The one who bought first', 'The one who took possession first',
  'Under a pure race statute "the first purchaser to record his deed wins ... even if he has actual notice of the conveyance to the other purchaser."', ['Hill v. Pinelawn Mem. Park, 304 N.C. 159 (1981)', 'https://static.case.law/nc/304/cases/0159-01.json']);
Q('rp-racenotice', 'property', 'Titles', 'Under a race-notice statute, a later purchaser beats an earlier unrecorded deed only if she:',
  'Buys in good faith for value and records first', 'Records first, whatever she knew', 'Buys without notice, recorded or not',
  'Washington\'s statute is the pattern: an unrecorded conveyance is void against a later purchaser "in good faith and for a valuable consideration ... whose conveyance is first duly recorded."', ['Wash. Rev. Code § 65.08.070', 'https://app.leg.wa.gov/RCW/default.aspx?cite=65.08.070']);
Q('rp-ap', 'property', 'Titles', 'Adverse possession needs possession that is actual, open and notorious, exclusive, continuous for the statutory period, and:',
  'Hostile', 'Permissive', 'Recorded',
  'Possession must be "(1) open and notorious, (2) actual and uninterrupted, (3) exclusive, and (4) hostile" for the statutory period. The period varies by state.', ['ITT Rayonier v. Bell, 112 Wash. 2d 754 (1989)', 'https://static.case.law/wash-2d/112/cases/0754-01.json']);
Q('rp-javins', 'property', 'Rights in real property', 'In Javins, breach of the implied warranty of habitability in a residential lease gives the tenant:',
  'The usual remedies for breach of contract', 'No remedy while the tenant stays', 'Only a claim in tort for injuries',
  'A warranty of habitability "is implied by operation of law into leases of urban dwelling units" and its breach "gives rise to the usual remedies for breach of contract."', ['Javins v. First Nat\'l Realty, 428 F.2d 1071 (D.C. Cir. 1970)', 'https://static.case.law/f2d/428/cases/1071-01.json']);
const apps = [
 {
  "id": "rpa-1",
  "t": "property",
  "topic": "Titles",
  "q": "A statute says an unrecorded conveyance is void against a later good-faith purchaser for value \"whose conveyance is first duly recorded.\" Owen sold a lot to Ann, who did not record. Owen then sold the lot to Ben, who paid value and had no notice of Ann's deed. Ann recorded on Monday, and Ben recorded on Friday. Who owns the lot?",
  "a": "Ann, because Ben did not record his deed before Ann recorded hers",
  "d": [
   "Ben, because he paid value without notice of Ann's deed",
   "Ben, because Ann's deed was unrecorded on the day he bought",
   "Ann, because Ben had constructive notice of her deed when he bought"
  ],
  "why": "This is a race-notice statute. The earlier deed is void only against a later good-faith purchaser \"whose conveyance is first duly recorded.\" Ben bought in good faith but recorded after Ann, so he does not qualify and Ann's earlier deed controls.",
  "x": [
   "Good faith and value are not enough under this statute; Ben also had to record first.",
   "The statute asks who recorded first, not whether the earlier deed was recorded at the time of the later sale.",
   "Ann's deed was unrecorded when Ben bought, so the record gave him no notice."
  ],
  "src": "Wash. Rev. Code § 65.08.070",
  "url": "https://app.leg.wa.gov/RCW/default.aspx?cite=65.08.070",
  "app": true
 },
 {
  "id": "rpa-2",
  "t": "property",
  "topic": "Titles",
  "q": "New York's recording statute makes an earlier unrecorded deed void against a later purchaser in good faith for value \"whose conveyance ... is first duly recorded.\" Owen sold a farm to Ann for value, but she did not record. Owen later sold it to Ben for value; Ben had no actual or constructive notice of Ann's deed, and no facts gave him reason to inquire. Ben recorded before Ann. Who has priority?",
  "a": "Ben, because he bought in good faith for value and recorded before Ann",
  "d": [
   "Ann, because the first deed delivered always prevails",
   "Ann, because New York uses a pure notice statute and recording order does not matter",
   "Neither, because both purchasers must record before either deed can be effective"
  ],
  "why": "New York is a race-notice jurisdiction. Real Property Law § 291 makes an earlier unrecorded conveyance void against a subsequent purchaser who acquires in good faith for valuable consideration and whose own conveyance is first duly recorded. Ben meets both requirements, so he has priority over Ann's earlier deed.",
  "x": [
   "Section 291 allows a qualifying later purchaser who records first to take priority over the earlier deed.",
   "Section 291 requires the later purchaser to record first as well as acquire in good faith for value.",
   "A later deed alone is not enough; good faith, valuable consideration, and first recording are required."
  ],
  "src": "N.Y. Real Property Law § 291",
  "url": "https://www.nysenate.gov/legislation/laws/RPP/291",
  "app": true
 },
 {
  "id": "rpa-3",
  "t": "property",
  "topic": "Titles",
  "q": "A state has a pure race recording statute. Owen sold a tract to Ann for value; Ann did not record. Ben, who had watched the sale and knew of Ann's deed, then bought the same tract from Owen for value and recorded his deed the same day. Ann recorded a week later; no lawsuit was pending at any time before then. Who owns the tract?",
  "a": "Ben, because he recorded first, and his knowledge of Ann's deed is irrelevant",
  "d": [
   "Ann, because Ben had actual notice of her earlier deed",
   "Ann, because her deed was delivered before Ben's deed",
   "Ben, because a later deed always supersedes an earlier one"
  ],
  "why": "Under a pure race statute the first purchaser to record wins the race to the registry and defeats the other's claim \"even if he has actual notice of the conveyance to the other purchaser.\" Ben paid value and recorded first, so he prevails over Ann.",
  "x": [
   "Actual notice does not matter under a pure race statute; only the order of recording does.",
   "Priority of delivery gives way to priority of recording under a race statute.",
   "Ben wins because he recorded first for value, not because his deed is later."
  ],
  "src": "Hill v. Pinelawn Mem. Park, 304 N.C. 159 (1981)",
  "url": "https://static.case.law/nc/304/cases/0159-01.json",
  "app": true
 },
 {
  "id": "rpa-4",
  "t": "property",
  "topic": "Ownership of real property",
  "q": "Ann and Bob owned a house as joint tenants with right of survivorship. Without telling Bob, Ann signed and delivered a valid deed of her interest to Cal. Bob later died, leaving a valid will that gave all his property to Dee. Who owns the house?",
  "a": "Cal and Dee, each with a one-half interest as tenants in common",
  "d": [
   "Cal alone, because he took Ann's right of survivorship and outlived Bob",
   "Dee alone, because a deed made without Bob's knowledge could not sever",
   "Ann and Dee, because a joint tenant cannot convey without the other's consent"
  ],
  "why": "A joint tenant \"may unilaterally terminate the joint tenancy by conveying his interest to a third person,\" and \"a tenancy in common results.\" Ann's deed severed the tenancy and ended survivorship, so Cal holds one half and Bob's half passed by his will to Dee.",
  "x": [
   "Severance extinguished the right of survivorship, so Cal took only Ann's one-half share.",
   "A joint tenant may sever unilaterally; no notice to or consent from the other is needed.",
   "Ann could convey her own interest without consent, and after the deed she owned nothing."
  ],
  "src": "Tenhet v. Boswell, 18 Cal. 3d 150 (1976)",
  "url": "https://scocal.stanford.edu/opinion/tenhet-v-boswell-30377",
  "app": true
 },
 {
  "id": "rpa-5",
  "t": "property",
  "topic": "Ownership of real property",
  "q": "Olga owns a three-unit building, lives in one unit, and rents out the other two herself without a broker. To fill a vacancy she posts an online listing that says \"Christian tenants only.\" A Jewish applicant who saw the listing sues, claiming the listing itself violates the federal Fair Housing Act. Is the applicant correct?",
  "a": "Yes, because the owner-occupant exemption does not cover discriminatory advertising",
  "d": [
   "No, because an owner living in a building of four or fewer units is fully exempt",
   "No, because the Act prohibits only racial discrimination in housing",
   "No, because the Act reaches only landlords who use a real estate broker"
  ],
  "why": "The exemption for small owner-occupied buildings applies to section 3604 \"(other than subsection (c)).\" Subsection (c) bars any advertisement for a rental \"that indicates any preference, limitation, or discrimination based on\" religion. The listing is not exempt.",
  "x": [
   "The owner-occupant exemption expressly carves out subsection (c), the advertising ban.",
   "Section 3604(c) lists religion along with race, color, sex, handicap, familial status, and national origin.",
   "Subsection (c) covers any person who makes or publishes such a notice; no broker is required."
  ],
  "src": "Fair Housing Act, 42 U.S.C. §§ 3603(b), 3604(c)",
  "url": "https://uscode.house.gov/us/usc/t42/chapter45.html",
  "app": true
 },
 {
  "id": "rpa-6",
  "t": "property",
  "topic": "Rights in real property",
  "q": "Every lot in a 1940 subdivision is bound by a recorded covenant barring sale to anyone who is not white. A lot owner contracts to sell to a Black buyer. A neighbor, relying only on the covenant, sues in state court for an injunction blocking the sale. Should the court grant the injunction?",
  "a": "No, because court enforcement of the covenant would be state action denying equal protection",
  "d": [
   "Yes, because a recorded covenant runs with the land and binds successors",
   "Yes, because the Fourteenth Amendment does not reach private agreements",
   "No, because a court may never enforce any covenant by injunction"
  ],
  "why": "The Supreme Court held that \"in granting judicial enforcement of the restrictive agreements\" the states \"have denied petitioners the equal protection of the laws.\" The private covenant alone is not state action, but a state court injunction enforcing it is.",
  "x": [
   "Recording and running with the land cannot make judicial enforcement of a racial covenant constitutional.",
   "The agreement alone is private, but a court order enforcing it is action by the state.",
   "Courts routinely enjoin breaches of valid covenants; this one fails because of equal protection."
  ],
  "src": "Shelley v. Kraemer, 334 U.S. 1 (1948)",
  "url": "https://www.law.cornell.edu/supremecourt/text/334/1",
  "app": true
 },
 {
  "id": "rpa-7",
  "t": "property",
  "topic": "Ownership of real property",
  "q": "A tenant rents an apartment in a jurisdiction that recognizes the implied warranty of habitability. After move-in the heat fails and sewage leaks into the unit, both housing code violations the tenant did not cause. The landlord, though notified, makes no repairs. The tenant stays but stops paying rent, and the landlord sues for possession for nonpayment. May the tenant defend by proving the violations?",
  "a": "Yes, because the duty to pay rent depends on the landlord keeping the unit habitable",
  "d": [
   "No, because lease covenants are independent, so rent is owed despite the defects",
   "No, because a tenant who stays in possession gives up any habitability claim",
   "Yes, but only if the lease expressly promises that the landlord will make repairs"
  ],
  "why": "Javins held that \"the tenant's obligation to pay rent is dependent upon the landlord's performance of his obligations, including his warranty to maintain the premises in habitable condition.\" The tenant may prove the violations to show that some or all rent is not owed.",
  "x": [
   "Javins rejects independent covenants here; rent depends on the landlord's performance of the warranty.",
   "The warranty is a defense in the landlord's possession suit, so the tenant need not move out.",
   "The warranty is implied by law into the lease; no express repair clause is needed."
  ],
  "src": "Javins v. First Nat'l Realty Corp., 428 F.2d 1071 (D.C. Cir. 1970)",
  "url": "https://static.case.law/f2d/428/cases/1071-01.json",
  "app": true
 },
 {
  "id": "rpa-8",
  "t": "property",
  "topic": "Titles",
  "q": "The statutory period for adverse possession is 10 years. For 12 years Bo used a vacant riverbank lot owned by an absent corporation, keeping a woodshed there. Throughout those years two neighboring families used the lot as freely and as often as Bo did, and Bo never tried to keep them off. Bo sues to quiet title in himself by adverse possession. Will Bo prevail?",
  "a": "No, because he shared the lot with others, so his possession was not exclusive",
  "d": [
   "Yes, because he used the lot openly for longer than the statutory period",
   "Yes, because the owner never objected to his use during the 12 years",
   "No, because an adverse possessor must hold a deed describing the land"
  ],
  "why": "Adverse possession requires possession that is \"(1) open and notorious, (2) actual and uninterrupted, (3) exclusive, and (4) hostile.\" Bo's use was shared equally with two other families for the whole period, so the exclusivity element fails.",
  "x": [
   "Open use for the full period is not enough; every element, including exclusivity, must be met.",
   "The owner's silence does not supply exclusivity, which Bo lacked.",
   "The listed elements do not include a deed; Bo loses on exclusivity instead."
  ],
  "src": "ITT Rayonier, Inc. v. Bell, 112 Wash. 2d 754 (1989)",
  "url": "https://static.case.law/wash-2d/112/cases/0754-01.json",
  "app": true
 },
 {
  "id": "rpa-9",
  "t": "property",
  "topic": "Real estate contracts",
  "q": "A state has enacted the Uniform Vendor and Purchaser Risk Act. Seller contracted to sell a house to Buyer for $300,000, and Buyer paid $30,000 down; the contract said nothing about risk of loss. Before closing, while Seller still held title and possession, lightning burned the house to the ground. Seller sues for the balance of the price; Buyer counterclaims for the $30,000. Who prevails?",
  "a": "Buyer, because neither title nor possession had passed when the house was destroyed",
  "d": [
   "Seller, because the risk of loss passed to Buyer when the contract was signed",
   "Seller, because the fire was not caused by any fault of Seller",
   "Buyer, but only if Seller had insured the house against fire"
  ],
  "why": "Under the Act, if \"neither the legal title nor the possession\" has been transferred and a material part is destroyed without the purchaser's fault, \"the vendor cannot enforce the contract, and the purchaser is entitled to recover any portion of the price that he has paid.\"",
  "x": [
   "The Act replaces equitable conversion; risk stays with the vendor until title or possession passes.",
   "Before transfer the question is the purchaser's fault, not the vendor's; Buyer was not at fault.",
   "The Act's rule does not depend on whether the vendor carried insurance."
  ],
  "src": "S.D. Codified Laws § 43-26-6 (Uniform Vendor and Purchaser Risk Act)",
  "url": "https://sdlegislature.gov/Statutes/43-26-6",
  "app": true
 },
 {
  "id": "rpa-10",
  "t": "property",
  "topic": "Mortgages",
  "q": "Hal's bank loan is secured by a mortgage on his single-family home. The mortgage has a due-on-sale clause letting the bank call the loan if the home is transferred without its consent. Hal dies, and his will leaves the home to his daughter, who moves in and keeps making every payment. Relying only on the clause, the bank declares the full balance due. May the bank do so?",
  "a": "No, because federal law bars using the clause on a transfer to a relative at death",
  "d": [
   "Yes, because federal law makes due-on-sale clauses enforceable without exception",
   "Yes, because a devisee may take mortgaged land only with the lender's consent",
   "No, because due-on-sale clauses are void as restraints on alienation"
  ],
  "why": "Federal law makes due-on-sale clauses enforceable, but for a home with fewer than five units \"a lender may not exercise its option pursuant to a due-on-sale clause upon\" \"a transfer to a relative resulting from the death of a borrower.\" The devise to Hal's daughter is exempt.",
  "x": [
   "The statute lists exempt transfers for small residential property, including this one.",
   "The statute protects this transfer from acceleration; lender consent is not required.",
   "Federal law lets lenders enforce these clauses in general; only listed transfers are exempt."
  ],
  "src": "Garn-St Germain Act, 12 U.S.C. § 1701j-3(d)(5)",
  "url": "https://www.law.cornell.edu/uscode/text/12/1701j-3",
  "app": true
 },
 {
  "id": "rpa-11",
  "t": "property",
  "topic": "Mortgages",
  "q": "Sam owned land subject to a mortgage securing his $100,000 note to a bank. Sam deeded the land to Bea by a deed that said the land was conveyed \"subject to\" the mortgage, and Bea made no promise to anyone to pay the debt. The note went unpaid, and a proper foreclosure sale left a $20,000 deficiency. The bank sues Bea personally for the deficiency. Will the bank prevail?",
  "a": "No, because a grantee who takes only subject to a mortgage is not personally liable",
  "d": [
   "Yes, because accepting the deed made Bea the principal debtor on the note",
   "Yes, because the mortgage was recorded before Bea took title",
   "No, because the conveyance to Bea extinguished the bank's mortgage lien"
  ],
  "why": "The Supreme Court adopted the rule that \"an agreement merely to take land, subject to a specified incumbrance, is not an agreement to assume and pay the incumbrance.\" Bea never assumed the debt, so the land was liable but she is not personally liable.",
  "x": [
   "Taking subject to a mortgage is not an assumption; without a promise to pay, Bea owes nothing personally.",
   "Recording keeps the lien on the land; it does not make the grantee personally liable on the note.",
   "The lien survived the transfer, which is why the bank could foreclose on the land."
  ],
  "src": "Shepherd v. May, 115 U.S. 505 (1885)",
  "url": "https://www.law.cornell.edu/supremecourt/text/115/505",
  "app": true
 },
 {
  "id": "rpa-12",
  "t": "property",
  "topic": "Mortgages",
  "q": "To secure a $50,000 loan from Len, Deb gave Len a deed to her land that was absolute in form, and at the same time signed a paper giving up any right to redeem. Len admits the deed was only security for the loan. A month after the due date, before any foreclosure, Deb tenders the full debt with interest. Len refuses, claiming he owns the land, and Deb sues to redeem. Will Deb prevail?",
  "a": "Yes, because a deed given as security is a mortgage and redemption cannot be waived up front",
  "d": [
   "No, because the deed was absolute on its face and named Len as owner",
   "No, because Deb waived her right to redeem in writing when the loan was made",
   "Yes, because a lender may never acquire title to a borrower's land"
  ],
  "why": "Equity \"will treat a deed, absolute in form, as a mortgage, when it is executed as security for a loan of money.\" The borrower's right to redeem \"cannot be waived or abandoned by any stipulation of the parties made at the time.\" Deb may redeem by paying the debt.",
  "x": [
   "Equity looks past the form of the deed to the real transaction, which was a loan.",
   "A waiver of redemption signed when the loan is made is ineffective.",
   "A lender may take a later, fair release of the right to redeem; Deb wins because none occurred."
  ],
  "src": "Peugh v. Davis, 96 U.S. 332 (1877)",
  "url": "https://www.law.cornell.edu/supremecourt/text/96/332",
  "app": true
 }
];
const levelById = {
 "rp-rap": 1, "rp-jt": 1, "rp-sever": 2, "rp-race": 1,
 "rp-racenotice": 2, "rp-ap": 2, "rp-javins": 1,
 "rpa-1": 2, "rpa-2": 3, "rpa-3": 2, "rpa-4": 3,
 "rpa-5": 3, "rpa-6": 3, "rpa-7": 2, "rpa-8": 2,
 "rpa-9": 3, "rpa-10": 3, "rpa-11": 2, "rpa-12": 3
};
const mnemonicById = {
 "rp-jt": "TTIP: time, title, interest, possession.",
 "rp-ap": "OCEAN + H: open, continuous, exclusive, actual, notorious, hostile."
};
for (const q of rules.concat(apps)) {
  q.lvl = levelById[q.id];
  if (mnemonicById[q.id]) q.mnemonic = mnemonicById[q.id];
}
const d3 = {
 "rp-rap": "21 years after its creation",
 "rp-jt": "Time, title, interest, consideration",
 "rp-sever": "Tenants by the entirety",
 "rp-race": "The one who paid the higher price",
 "rp-racenotice": "Takes possession before the first buyer does",
 "rp-ap": "Secret",
 "rp-javins": "Only the right to move out"
};
const fix = {};
const whyNot = {
 "rp-rap": [
  "The period is a life in being plus 21 years, not a flat 30 years from creation.",
  "The measuring life can be any life in being at creation, and 21 more years are allowed after it ends.",
  "The 21 years run from the end of a life in being, not from the creation of the interest."
 ],
 "rp-jt": [
  "Intent and delivery are not unities. The missing two are interest and possession.",
  "Survivorship is the main feature of a joint tenancy, not one of its unities, and marriage is not on the list.",
  "Consideration is not a unity. The fourth unity is possession."
 ],
 "rp-sever": [
  "The conveyance severs the joint tenancy, and severance ends the right of survivorship.",
  "A joint tenant may convey her own interest to a third person without the other owner's consent.",
  "A tenancy by the entirety is a form of ownership for a married couple, which these two are not."
 ],
 "rp-race": [
  "Under a pure race statute the order of recording decides, not the order of purchase.",
  "Possession does not decide a pure race contest. The first deed recorded wins.",
  "Price is irrelevant. The first purchaser to record wins the race."
 ],
 "rp-racenotice": [
  "Recording first whatever she knew is the pure race rule. A race-notice statute also requires good faith and value.",
  "The statute protects only a good-faith purchaser whose own conveyance is first duly recorded.",
  "The statute turns on good faith, value and recording first, not on who takes possession first."
 ],
 "rp-ap": [
  "Permission from the true owner negates the hostility element.",
  "Recording is not an element. The claim depends on how the possessor treats the land.",
  "Possession must be open and notorious, which is the opposite of secret."
 ],
 "rp-javins": [
  "The Javins tenants stayed in their apartments and could still raise the breach against the landlord's claim for rent and possession.",
  "The court treated the lease as a contract and gave contract remedies, not only a tort claim.",
  "The tenant gets the usual contract remedies and is not limited to leaving."
 ]
};
window.DDQuestionModules.property = {rules, apps, d3, fix, whyNot};
})();
