/* Assemble question modules in the original selection order. */
(() => {
const tracks = ['civpro','evidence','conlaw','contracts','crim','property','torts','ny'];
const modules = tracks.map(track => { const mod = window.DDQuestionModules[track]; if (!mod) throw new Error('missing question module ' + track); return mod; });
const mergeMap = key => { const out = Object.create(null); for (const mod of modules) for (const [id,value] of Object.entries(mod[key])) { if (Object.prototype.hasOwnProperty.call(out,id)) throw new Error('duplicate ' + key + ' entry ' + id); out[id] = value; } return out; };
const questions = modules.flatMap(mod => mod.rules);
/* ---------------- roadside billboards: official topic headings ---------------- */
const outline = {
  civpro: ['Jurisdiction and venue', 'Law applied by federal courts', 'Pretrial procedures', 'Jury trials', 'Motions', 'Verdicts and judgments', 'Appealability and review'],
  conlaw: ['The nature of judicial review', 'The separation of powers', 'Nation and states', 'Individual rights'],
  contracts: ['Formation of contracts', 'Defenses to enforceability', 'Contract content and meaning', 'Performance, breach, discharge', 'Remedies', 'Third-party rights'],
  crim: ['Homicide', 'Other crimes', 'Inchoate crimes; parties', 'General principles', 'Protection of accused persons'],
  evidence: ['Presentation of evidence', 'Relevancy', 'Privileges', 'Writings and recordings', 'Hearsay'],
  property: ['Ownership of real property', 'Rights in real property', 'Real estate contracts', 'Mortgages', 'Titles'],
  torts: ['Intentional torts', 'Negligence', 'Strict and products liability', 'Other torts'],
  ny: ['Administrative Law', 'Business Relationships', 'Civil Practice', 'Conflict of Laws', 'Contracts', 'Criminal Law', 'Evidence', 'Matrimonial and Family Law', 'Professional Responsibility', 'Real Property', 'Torts and Tort Damages', 'Trusts, Wills and Estates'],
  mixed: ['MBE: 200 questions', 'Seven subjects', 'UBE pass in New York: 266', 'NYLE: 30 of 50']
};

/* ---------------- exam facts shown on the start screen ---------------- */
const FAQ = 'https://www.nybarexam.org/UBE/NY_UBEFAQs.pdf';
const facts = [
  {k: 'The exam', v: 'New York uses the Uniform Bar Examination: MBE, MEE and MPT, given the last Tuesday and Wednesday of February and July.', src: 'NY BOLE', url: FAQ},
  {k: 'Passing', v: '266 on the 400-point UBE scale. The MBE counts 50%, the MEE 30%, the MPT 20%.', src: 'NY BOLE, NCBE', url: 'https://www.ncbex.org/exams/ube/ube-scores'},
  {k: 'MBE', v: '200 multiple-choice questions in two three-hour sessions; 175 scored, 25 from each of seven subjects.', src: 'NCBE', url: 'https://www.ncbex.org/exams/mbe/preparing-mbe'},
  {k: 'MEE and MPT', v: 'Six 30-minute essays and two 90-minute performance tasks.', src: 'NCBE', url: 'https://www.ncbex.org/exams/mee/about-mee'},
  {k: 'New York Law Exam', v: '50 questions, two hours, open book, online; pass with 30 correct. It follows the 17-hour New York Law Course.', src: 'NY BOLE', url: FAQ},
  {k: 'Is it different by state?', v: 'The UBE is the same in every UBE state. The New York part is the separate NYLC and NYLE, on 12 New York subjects.', src: 'NCBE', url: 'https://www.ncbex.org/exams/ube/about-ube'},
  {k: 'Also required', v: 'MPRE score of 85, 50 hours of pro bono work, a skills competency pathway, and character and fitness review.', src: 'NY BOLE', url: 'https://www.nybarexam.org/MPRE/MPRE.html'},
  {k: 'What changes in 2028', v: 'From the July 2028 exam, New York replaces the UBE with the NextGen bar exam.', src: 'NY BOLE', url: 'https://www.nybarexam.org/'}
];

/* third distractor per question (four options, as on the MBE) */
const D3 = mergeMap('d3');
questions.forEach(q => { if (!D3[q.id]) throw new Error('no third distractor for ' + q.id); q.d.push(D3[q.id]); });

/* Corrections from the independent source audit of 2026-12-14: tighter stems and options so that exactly one answer is right. */
const FIX = mergeMap('fix');
questions.forEach(q => { const f = FIX[q.id]; if (!f) return; if (f.q) q.q = f.q; if (f.a) q.a = f.a; if (f.d) q.d = f.d.slice(); for (let i = 0; i < 3; i++) if (f['d' + i]) q.d[i] = f['d' + i]; if (f.why) q.why = f.why; });
questions.forEach(q => { if (q.id === 'rp-jt') q.why = q.why.replace('"Four unities', '"[F]our unities'); if (q.d.length !== 3 || new Set([q.a].concat(q.d)).size !== 4) throw new Error('bad options for ' + q.id); });

/* Why each wrong option is wrong (shown after the race), and application-style questions. Written from the fetched sources and independently audited on 14 December 2026. */
const WHYNOT = mergeMap('whyNot');
questions.forEach(q => { if (!WHYNOT[q.id] || WHYNOT[q.id].length !== 3) throw new Error('no option notes for ' + q.id); q.x = WHYNOT[q.id]; });
const APP = modules.flatMap(mod => mod.apps);
APP.forEach(q => questions.push(q));
window.BAR_DATA = {questions, outline, facts, note: 'Prototype with ' + questions.length + ' questions: ' + (questions.length - APP.length) + ' quick rule-recall and ' + APP.length + ' fact-pattern. Original rules were checked on 14 December 2026; new questions were checked on 15 December 2026 against the primary opinion linked beside each one. Tracks 1 to 7 follow the MBE subjects and assume the federal rules and UCC text the MBE assumes; track 8 covers New York distinctions tested on the New York Law Exam. The fact patterns are shorter than real MBE questions, and this is a study aid, not legal advice. Progress is saved in this browser only.'};
})();
