import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  calculerCoutVariableUnitaire,
  calculerPrixVenteNet,
  calculerMargeVariableUnitaire,
  calculerSeuilRentabilite,
  validerParametres,
  simuler,
  SCENARIOS_FICTIFS,
} from "../simulateur-rentabilite/calc.js";

const arrondi = (v, d = 4) => Math.round(v * 10 ** d) / 10 ** d;

test("coût variable unitaire : achat + fret + assurance + douane sur valeur en douane", () => {
  const d = calculerCoutVariableUnitaire({
    achatUnitaire: 6.5,
    fretUnitaire: 0.9,
    assurancePct: 0.5,
    douanePct: 5,
  });
  assert.equal(arrondi(d.assurance), 0.0325);
  assert.equal(arrondi(d.valeurEnDouane), 7.4325);
  assert.equal(arrondi(d.douane), 0.3716);
  assert.equal(arrondi(d.total), 7.8041);
});

test("prix de vente net après remise", () => {
  assert.equal(calculerPrixVenteNet({ prixVenteUnitaire: 10, remisePct: 5 }), 9.5);
  assert.equal(calculerPrixVenteNet({ prixVenteUnitaire: 10, remisePct: 0 }), 10);
  assert.equal(calculerPrixVenteNet({ prixVenteUnitaire: 10, remisePct: 100 }), 0);
});

test("marge variable unitaire", () => {
  assert.equal(arrondi(calculerMargeVariableUnitaire(7.8041, 9.5)), 1.6959);
  assert.equal(arrondi(calculerMargeVariableUnitaire(9.3269, 8.55)), -0.7769);
});

test("seuil de rentabilité : null si marge unitaire négative", () => {
  assert.equal(calculerSeuilRentabilite(700, 0), null);
  assert.equal(calculerSeuilRentabilite(700, -1), null);
  assert.equal(arrondi(calculerSeuilRentabilite(700, 1.6959)), arrondi(700 / 1.6959));
});

test("validation : champ non numérique et valeurs hors bornes", () => {
  assert.ok(validerParametres({ ...SCENARIOS_FICTIFS.reference, quantite: "mille" }).length > 0);
  assert.ok(validerParametres({ ...SCENARIOS_FICTIFS.reference, douanePct: 150 }).length > 0);
  assert.ok(validerParametres({ ...SCENARIOS_FICTIFS.reference, quantite: 0 }).length > 0);
  assert.ok(validerParametres({ ...SCENARIOS_FICTIFS.reference, remisePct: -5 }).length > 0);
  assert.deepEqual(validerParametres(SCENARIOS_FICTIFS.reference), []);
});

test("scénario de référence (données fictives) : résultat positif et seuil atteint", () => {
  const r = simuler(SCENARIOS_FICTIFS.reference);
  assert.equal(r.valide, true);
  assert.equal(arrondi(r.cvu), 7.8041);
  assert.equal(r.pvNet, 9.5);
  assert.equal(arrondi(r.mvu), 1.6959);
  assert.equal(r.fraisFixes, 700);
  assert.equal(arrondi(r.caTotal), 9500);
  assert.equal(arrondi(r.coutTotal), 8504.125);
  assert.equal(arrondi(r.resultat), 995.875);
  assert.equal(arrondi(r.seuilRentabiliteUnites), 412.7663);
  assert.equal(r.seuilAtteint, true);
});

test("scénario pessimiste (données fictives) : perte et seuil inatteignable", () => {
  const r = simuler(SCENARIOS_FICTIFS.pessimiste);
  assert.equal(r.valide, true);
  assert.equal(arrondi(r.resultat), -1160.752);
  assert.equal(r.seuilRentabiliteUnites, null);
  assert.equal(r.seuilAtteint, false);
});

test("scénario optimiste (données fictives) : résultat positif", () => {
  const r = simuler(SCENARIOS_FICTIFS.optimiste);
  assert.equal(r.valide, true);
  assert.equal(arrondi(r.resultat), 6148.56);
  assert.equal(arrondi(r.seuilRentabiliteUnites), 172.3994);
  assert.equal(r.seuilAtteint, true);
});

test("cohérence interne : CA − coût total = résultat", () => {
  for (const s of Object.values(SCENARIOS_FICTIFS)) {
    const r = simuler(s);
    assert.equal(arrondi(r.caTotal - r.coutTotal), arrondi(r.resultat));
  }
});

test("données fictives du CRM : schéma valide", () => {
  const brut = readFileSync(new URL("../crm-prospects/data/contacts-fictifs.json", import.meta.url), "utf8");
  const contacts = JSON.parse(brut);
  assert.ok(Array.isArray(contacts) && contacts.length >= 5);
  const types = new Set(["prospect", "partenaire", "fournisseur", "client"]);
  const statuts = new Set(["nouveau", "contacte", "negociation", "gagne", "perdu"]);
  for (const c of contacts) {
    assert.ok(c.societe && c.societe.includes("FICTIF"), `société fictive attendue : ${c.societe}`);
    assert.ok(types.has(c.type), `type inconnu : ${c.type}`);
    assert.ok(statuts.has(c.statut), `statut inconnu : ${c.statut}`);
    assert.match(c.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  }
});
