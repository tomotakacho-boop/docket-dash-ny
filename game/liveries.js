/* Docket Dash New York - car liveries (lead-owned). Contract: window.DDLiveries = [{id,name,body,accent,stripe}].
   Law-themed driver names carry over as liveries (D-005). Extra API: DDLiveries.byId(id), DDLiveries.defaultId. */
(function () {
  'use strict';
  var L = [
    { id: 'obiter-owl',         name: 'Obiter Owl',         body: '#f6c433', accent: '#1b1d24', stripe: '#fff6e0' },
    { id: 'res-ipsa-rita',      name: 'Res Ipsa Rita',      body: '#e2532d', accent: '#fff6e0', stripe: '#1b1d24' },
    { id: 'stare-decisis-stan', name: 'Stare Decisis Stan', body: '#3d8bfd', accent: '#10131c', stripe: '#ffffff' },
    { id: 'voir-dire-vera',     name: 'Voir Dire Vera',     body: '#b56bff', accent: '#14101f', stripe: '#f6c433' },
    { id: 'habeas-hal',         name: 'Habeas Hal',         body: '#19b3a6', accent: '#0d1a1a', stripe: '#fff6e0' },
    { id: 'estoppel-elle',      name: 'Estoppel Elle',      body: '#ff7ab0', accent: '#2a0f1c', stripe: '#ffffff' },
    { id: 'night-court',        name: 'Night Court',        body: '#1c2233', accent: '#ffd166', stripe: '#ff3b4e' },
    { id: 'bar-card',           name: 'Bar Card',           body: '#f3efe2', accent: '#17191e', stripe: '#e2323d' }
  ];
  L.defaultId = 'obiter-owl';
  L.byId = function (id) {
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return L[0];
  };
  window.DDLiveries = L;
})();
