/* Original California bar practice pack. State-specific material is a beta study aid. */
(function (root) {
  'use strict';
  var reg = typeof module !== 'undefined' && module.exports && typeof require === 'function' ? require('../../packs.js') : root.DDPacks;
  if (!reg || typeof reg.register !== 'function') return;
  reg.register({
    id: 'bar-ca', name: 'California Bar Exam', short: 'CA Bar', kind: 'law', jurisdiction: 'CA', status: 'beta', accent: '#d4a017',
    blurb: 'Original practice across California bar subjects, with primary-law references.',
    terms: { docket: 'Docket', brief: 'Brief', court: 'Courtroom' },
    subjects: [
      { id: 'business-associations', label: 'Business Associations', short: 'Bus. Assoc.' },
      { id: 'civpro', label: 'Civil Procedure', short: 'Civ Pro' },
      { id: 'community-property', label: 'Community Property', short: 'Comm. Prop.' },
      { id: 'conlaw', label: 'Constitutional Law', short: 'Con Law' },
      { id: 'contracts', label: 'Contracts', short: 'Contracts' },
      { id: 'crim', label: 'Criminal Law and Procedure', short: 'Crim' },
      { id: 'evidence', label: 'Evidence', short: 'Evidence' },
      { id: 'professional-responsibility', label: 'Professional Responsibility', short: 'Prof. Resp.' },
      { id: 'property', label: 'Real Property', short: 'Property' },
      { id: 'remedies', label: 'Remedies', short: 'Remedies' },
      { id: 'torts', label: 'Torts', short: 'Torts' },
      { id: 'trusts', label: 'Trusts', short: 'Trusts' },
      { id: 'wills', label: 'Wills and Succession', short: 'Wills' }
    ],
    questionFiles: ['q-bar-ca-core.js', 'q-bar-ca-state.js', 'q-bar-ca-specialty.js', 'q-bar-ca-business.js']
  });
})(typeof window !== 'undefined' ? window : globalThis);
