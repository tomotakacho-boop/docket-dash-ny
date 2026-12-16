/* Docket exam packs registry (owner: Claude). Pure logic, no DOM. Exposed as window.DDPacks and module.exports.
   Pack files (game/packs/<id>/pack.js) call DDPacks.register({...}). See docs/17-exam-packs.md. */
(function (root) {
  'use strict';
  const DEFAULT_ID = 'bar-ny', LS_KEY = 'docketdash.pack';
  const KINDS = ['law', 'grad', 'med', 'business', 'other'], STATUSES = ['ready', 'beta', 'soon'];
  const DISCLAIMER = 'Unofficial practice. Not affiliated with or endorsed by the test makers.';
  const DEFAULT_TERMS = { docket: 'Docket', brief: 'Brief', court: 'Courtroom' };
  const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/, HEX = /^#[0-9a-fA-F]{6}$/;
  const packs = Object.create(null), order = [], listeners = [];
  let activeId = DEFAULT_ID;

  const str = v => typeof v === 'string' && v.trim().length > 0;

  function validate(p) {
    const e = [];
    if (!p || typeof p !== 'object') return ['pack must be an object'];
    if (!str(p.id) || !KEBAB.test(p.id)) e.push('id must be kebab-case');
    if (!str(p.name)) e.push('name required');
    if (!KINDS.includes(p.kind)) e.push('kind must be one of ' + KINDS.join('|'));
    if (!STATUSES.includes(p.status)) e.push('status must be one of ' + STATUSES.join('|'));
    if (!str(p.accent) || !HEX.test(p.accent)) e.push('accent must be a #rrggbb hex');
    if (!Array.isArray(p.subjects) || !p.subjects.length) e.push('subjects must be a non-empty array');
    else {
      const seen = Object.create(null);
      p.subjects.forEach((s, i) => {
        if (!s || !str(s.id) || !KEBAB.test(s.id) || !str(s.label) || !str(s.short)) e.push('subjects[' + i + '] needs kebab id, label, short');
        else if (seen[s.id]) e.push('duplicate subject id ' + s.id); else seen[s.id] = 1;
      });
    }
    if (!Array.isArray(p.questionFiles) || p.questionFiles.some(f => !str(f))) e.push('questionFiles must be an array of strings');
    if (p.terms !== undefined && (!p.terms || typeof p.terms !== 'object' || Object.keys(p.terms).some(k => !str(p.terms[k])))) e.push('terms must be an object of non-empty strings');
    if (p.short !== undefined && !str(p.short)) e.push('short must be a non-empty string');
    if (p.blurb !== undefined && typeof p.blurb !== 'string') e.push('blurb must be a string');
    if (p.jurisdiction !== undefined && typeof p.jurisdiction !== 'string') e.push('jurisdiction must be a string');
    return e;
  }

  function clone(p) {
    return {
      id: p.id, name: p.name, short: str(p.short) ? p.short : p.name, kind: p.kind, blurb: p.blurb || '',
      subjects: p.subjects.map(s => ({ id: s.id, label: s.label, short: s.short })),
      terms: Object.assign({}, DEFAULT_TERMS, p.terms || {}),
      accent: p.accent, questionFiles: p.questionFiles.slice(), status: p.status,
      jurisdiction: p.jurisdiction || ''
    };
  }

  /* Returns the stored pack, or null if invalid (never throws; see DDPacks.validate for the reasons). */
  function register(p) {
    try {
      if (validate(p).length) return null;
      const c = clone(p);
      if (!packs[c.id]) order.push(c.id);
      packs[c.id] = c;
      if (c.id === activeId) fire();
      return c;
    } catch (err) { return null; }
  }

  const list = () => order.map(id => clone(packs[id]));
  const get = id => (typeof id === 'string' && packs[id]) ? clone(packs[id]) : null;
  const playable = id => !!packs[id] && packs[id].status !== 'soon';

  function readStored() { try { return root.localStorage ? root.localStorage.getItem(LS_KEY) : null; } catch (e) { return null; } }
  function writeStored(id) { try { if (root.localStorage) root.localStorage.setItem(LS_KEY, id); } catch (e) { /* ignore */ } }

  /* Stored choice if it is a playable registered pack, else the default. */
  function active() {
    const s = readStored();
    const id = (s && playable(s)) ? s : (playable(activeId) ? activeId : DEFAULT_ID);
    activeId = id;
    return get(id) || get(DEFAULT_ID);
  }
  function fire() { const a = active(); listeners.slice().forEach(fn => { try { fn(a); } catch (e) { /* ignore */ } }); }

  /* Unknown or 'soon' ids fall back to the default pack. Returns the id that is now active. */
  function setActive(id) {
    const next = (typeof id === 'string' && playable(id)) ? id : DEFAULT_ID;
    const was = activeId;
    activeId = next; writeStored(next);
    if (next !== was) fire();
    return next;
  }
  function onChange(fn) {
    if (typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function () { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };
  }
  const subjectsOf = id => { const p = get(id); return p ? p.subjects : []; };
  /* bar-ny keeps the original 'docketdash.<name>' keys (no migration); other packs get 'docketdash.<id>.<name>'. */
  const storageKey = (id, name) => (id === DEFAULT_ID || !str(id)) ? 'docketdash.' + name : 'docketdash.' + id + '.' + name;

  /* Placeholder roadmap packs (status 'soon': greyed out in the picker, not playable). */
  [
    { id: 'lsat', name: 'LSAT', short: 'LSAT', kind: 'law', accent: '#7c5cff', blurb: 'Logical reasoning and reading skills with original passages. Coming soon.',
      subjects: [{ id: 'lr', label: 'Logical Reasoning', short: 'LR' }, { id: 'rc', label: 'Reading Comprehension', short: 'RC' }] },
    { id: 'gre', name: 'GRE', short: 'GRE', kind: 'grad', accent: '#2f9e8f', blurb: 'Vocabulary in context, quant, and short reading. Coming soon.',
      subjects: [{ id: 'verbal', label: 'Verbal', short: 'Verbal' }, { id: 'quant', label: 'Quant', short: 'Quant' }, { id: 'reading', label: 'Reading', short: 'Reading' }] },
    { id: 'mcat', name: 'MCAT', short: 'MCAT', kind: 'med', accent: '#e0525e', terms: { docket: 'Rounds', brief: 'Chart', court: 'Ward' },
      blurb: 'Science and reasoning sets built on open textbooks. Coming soon.',
      subjects: [{ id: 'bio-biochem', label: 'Biological and Biochemical Foundations', short: 'Bio/Biochem' }, { id: 'chem-phys', label: 'Chemical and Physical Foundations', short: 'Chem/Phys' },
        { id: 'psych-soc', label: 'Psychological, Social, and Biological Foundations', short: 'Psych/Soc' }, { id: 'critical-analysis', label: 'Critical Analysis and Reasoning Skills', short: 'Critical Analysis' }] },
    { id: 'bar-ca', name: 'California Bar', short: 'CA Bar', kind: 'law', accent: '#d4a017', jurisdiction: 'CA', blurb: 'California bar subjects, California rules first. Coming soon.',
      subjects: [{ id: 'business-associations', label: 'Business Associations', short: 'Bus. Assoc.' }, { id: 'civpro', label: 'Civil Procedure', short: 'Civ Pro' },
        { id: 'community-property', label: 'Community Property', short: 'Comm. Prop.' }, { id: 'conlaw', label: 'Constitutional Law', short: 'Con Law' },
        { id: 'contracts', label: 'Contracts', short: 'Contracts' }, { id: 'crim', label: 'Criminal Law and Procedure', short: 'Crim' },
        { id: 'evidence', label: 'Evidence', short: 'Evidence' }, { id: 'professional-responsibility', label: 'Professional Responsibility', short: 'Prof. Resp.' },
        { id: 'property', label: 'Real Property', short: 'Property' }, { id: 'remedies', label: 'Remedies', short: 'Remedies' },
        { id: 'torts', label: 'Torts', short: 'Torts' }, { id: 'trusts', label: 'Trusts', short: 'Trusts' }, { id: 'wills', label: 'Wills and Succession', short: 'Wills' }] }
  ].forEach(p => register(Object.assign({ questionFiles: [], status: 'soon' }, p)));

  const api = { DISCLAIMER, DEFAULT_ID, DEFAULT_TERMS, validate, register, list, get, active, setActive, subjectsOf, storageKey, onChange };
  root.DDPacks = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
