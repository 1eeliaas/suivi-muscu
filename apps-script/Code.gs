/**
 * API du Google Sheet "Suivi muscu - données".
 * À coller dans le Sheet : Extensions > Apps Script, puis Déployer > Application Web.
 * Remplace TOKEN par une longue phrase secrète (la même que SHEET_TOKEN sur Vercel).
 */
const TOKEN = 'REMPLACE_MOI';

const WRITABLE = { Repas: 5, Steps: 3, Poids: 2, 'Séances': 7 };

function doGet(e) {
  if (!e || !e.parameter || e.parameter.token !== TOKEN) return out_({ ok: false, error: 'Accès refusé' });
  return out_({ ok: true, data: getData_() });
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return out_({ ok: false, error: 'JSON invalide' });
  }
  if (body.token !== TOKEN) return out_({ ok: false, error: 'Accès refusé' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    act_(body);
    SpreadsheetApp.flush();
    return out_({ ok: true, data: getData_() });
  } catch (err) {
    return out_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    lock.releaseLock();
  }
}

function act_(b) {
  switch (b.action) {
    case 'addMeal':
      append_('Repas', [toDate_(b.date), "'" + String(b.heure || ''), String(b.nom || 'Repas'), String(b.desc || ''), num_(b.kcal, 'kcal')]);
      return;
    case 'setSteps': // date optional: the iPhone Shortcut only sends the number of steps
      upsert_('Steps', b.date || today_(), [Math.round(num_(b.steps, 'steps')), String(b.source || 'Santé')]);
      return;
    case 'setWeight':
      upsert_('Poids', b.date, [num_(b.kg, 'poids')]);
      return;
    case 'addSet':
      append_('Séances', [toDate_(b.date), String(b.seance || ''), String(b.groupe || ''), String(b.exercice || ''),
        num_(b.serie, 'série'), num_(b.charge, 'charge'), num_(b.reps, 'reps')]);
      return;
    case 'deleteRow':
      deleteRow_(b.sheet, Number(b.row), b.date);
      return;
    case 'setProfil': {
      const s = sheet_('Profil');
      s.getRange('B2:B5').setValues([[b.sexe === 'F' ? 'F' : 'H'], [opt_(b.age)], [opt_(b.taille)], [opt_(b.bf)]]);
      if (b.objKcal != null && b.objKcal !== '') s.getRange('B8').setValue(Number(b.objKcal));
      if (b.objSteps != null && b.objSteps !== '') s.getRange('B9').setValue(Number(b.objSteps));
      return;
    }
    case 'addExercise':
      if (!b.exercice) throw new Error('Nom d\'exercice manquant');
      append_('Exercices', [String(b.groupe || ''), String(b.exercice)]);
      return;
    default:
      throw new Error('Action inconnue : ' + b.action);
  }
}

function getData_() {
  const p = sheet_('Profil').getRange('B2:B12').getValues().map(function (r) { return r[0]; });
  return {
    profil: {
      sexe: p[0] === 'F' ? 'F' : (p[0] === 'H' ? 'H' : ''),
      age: optNum_(p[1]), taille: optNum_(p[2]), bf: optNum_(p[3]),
      poids: optNum_(p[4]), bmr: optNum_(p[5]),
      objKcal: optNum_(p[6]), objSteps: optNum_(p[7]),
      kcalParPas: optNum_(p[8]), digestion: optNum_(p[9]), kcalSeance: optNum_(p[10])
    },
    repas: rows_('Repas', 5).map(function (x) {
      return { row: x.row, date: day_(x.r[0]), heure: time_(x.r[1]), nom: String(x.r[2]), desc: String(x.r[3]), kcal: Number(x.r[4]) || 0 };
    }),
    steps: rows_('Steps', 3).map(function (x) {
      return { row: x.row, date: day_(x.r[0]), steps: Number(x.r[1]) || 0, source: String(x.r[2]) };
    }),
    poids: rows_('Poids', 2).map(function (x) {
      return { row: x.row, date: day_(x.r[0]), kg: Number(x.r[1]) || 0 };
    }),
    series: rows_('Séances', 7).map(function (x) {
      return { row: x.row, date: day_(x.r[0]), seance: String(x.r[1]), groupe: String(x.r[2]), exercice: String(x.r[3]),
        serie: Number(x.r[4]) || 0, charge: Number(x.r[5]) || 0, reps: Number(x.r[6]) || 0 };
    }),
    exercices: rows_('Exercices', 2).map(function (x) {
      return { groupe: String(x.r[0]), exercice: String(x.r[1]) };
    })
  };
}

/* ---------- helpers ---------- */

function sheet_(name) {
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!s) throw new Error('Onglet introuvable : ' + name);
  return s;
}

function rows_(name, ncol) {
  const s = sheet_(name);
  const last = s.getLastRow();
  if (last < 2) return [];
  return s.getRange(2, 1, last - 1, ncol).getValues()
    .map(function (r, i) { return { r: r, row: i + 2 }; })
    .filter(function (x) { return x.r[0] !== '' && x.r[0] !== null; });
}

// Écrit à la première ligne dont la colonne A est vide (sans toucher aux formules des colonnes suivantes).
function append_(name, values) {
  const s = sheet_(name);
  const last = Math.max(s.getLastRow(), 1);
  const colA = last >= 2 ? s.getRange(2, 1, last - 1, 1).getValues() : [];
  let row = last + 1;
  for (let i = 0; i < colA.length; i++) {
    if (colA[i][0] === '' || colA[i][0] === null) { row = i + 2; break; }
  }
  s.getRange(row, 1, 1, values.length).setValues([values]);
}

function upsert_(name, date, rest) {
  const s = sheet_(name);
  const found = rows_(name, 1).filter(function (x) { return day_(x.r[0]) === date; })[0];
  if (found) s.getRange(found.row, 2, 1, rest.length).setValues([rest]);
  else append_(name, [toDate_(date)].concat(rest));
}

// Vide la ligne (au lieu de la supprimer) pour ne jamais casser les formules du Sheet.
function deleteRow_(name, row, date) {
  if (!WRITABLE[name]) throw new Error('Onglet non modifiable : ' + name);
  if (!(row >= 2)) throw new Error('Ligne invalide');
  const s = sheet_(name);
  if (day_(s.getRange(row, 1).getValue()) !== date) throw new Error('La ligne a changé, recharge l\'app');
  s.getRange(row, 1, 1, WRITABLE[name]).clearContent();
}

// La date est écrite en texte ISO : le Sheet la convertit lui-même en vraie date (à minuit, dans son fuseau).
function toDate_(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ''))) throw new Error('Date invalide : ' + s);
  return String(s);
}

function day_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), 'yyyy-MM-dd');
  return String(v || '');
}

function time_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), 'HH:mm');
  return String(v || '');
}

function today_() {
  return Utilities.formatDate(new Date(), SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), 'yyyy-MM-dd');
}

function num_(v, label) {
  const n = Number(String(v).replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'));
  if (v === '' || v === null || v === undefined || !isFinite(n)) throw new Error('Valeur invalide pour ' + label);
  return n;
}

function opt_(v) {
  if (v === '' || v === null || v === undefined) return '';
  const n = Number(String(v).replace(',', '.'));
  return isFinite(n) ? n : '';
}

function optNum_(v) {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);
  return isFinite(n) ? n : null;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
