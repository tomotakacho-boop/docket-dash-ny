/* Shared builders for the subject question modules. */
(() => {
const LII = 'https://www.law.cornell.edu';
const frcp = n => [`Fed. R. Civ. P. ${n}`, `${LII}/rules/frcp/rule_${String(n).split('(')[0]}`];
const fre = n => [`Fed. R. Evid. ${n}`, `${LII}/rules/fre/rule_${String(n).split('(')[0]}`];
const usc = n => [`28 U.S.C. § ${n}`, `${LII}/uscode/text/28/${String(n).split('(')[0]}`];
const ucc = n => [`UCC § ${n}`, `${LII}/ucc/2/${String(n).split('(')[0]}`];
const ny = (code, label, sec) => [label, `https://www.nysenate.gov/legislation/laws/${code}/${sec}`];
const scotus = (label, path) => [label, `${LII}/supremecourt/text/${path}`];
const CONST = 'https://www.archives.gov/founding-docs/constitution-transcript';
const BOR = 'https://www.archives.gov/founding-docs/bill-of-rights-transcript';
const AMEND = 'https://www.archives.gov/founding-docs/amendments-11-27';
const MBE = 'https://www.ncbex.org/sites/default/files/2023-01/MBE_Subject_Matter_Outline.pdf';

const Q = (target, id, t, topic, q, a, d1, d2, why, s) => target.push({id, t, topic, q, a, d: [d1, d2], why, src: s[0], url: s[1]});
window.DDQuestionModules = Object.create(null);
window.DDQuestionCore = {Q, frcp, fre, usc, ucc, ny, scotus, CONST, BOR, AMEND, MBE};

})();
