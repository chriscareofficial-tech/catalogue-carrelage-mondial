import { simuler, SCENARIOS_FICTIFS } from "./calc.js";

const CLE_HISTORIQUE = "hc-simulateur-historique-v1";
const CHAMPS = [
  "quantite",
  "achatUnitaire",
  "fretUnitaire",
  "assurancePct",
  "douanePct",
  "fraisDedouanement",
  "transportInterieur",
  "autresFraisFixes",
  "prixVenteUnitaire",
  "remisePct",
];

let historique = [];
let derniereSimulation = null;

function eur(v) {
  return Number(v).toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
}

function nombre(v, dec = 2) {
  return Number(v).toLocaleString("fr-FR", { maximumFractionDigits: dec });
}

function lireParametres() {
  const p = {};
  for (const champ of CHAMPS) {
    p[champ] = parseFloat(document.getElementById("p-" + champ).value.replace(",", "."));
  }
  return p;
}

function appliquerParametres(p) {
  for (const champ of CHAMPS) {
    document.getElementById("p-" + champ).value = p[champ];
  }
}

function afficherMessage(texte, type) {
  const el = document.getElementById("message");
  el.textContent = texte;
  el.className = "message " + type;
  el.hidden = false;
  clearTimeout(afficherMessage._t);
  afficherMessage._t = setTimeout(() => { el.hidden = true; }, 4000);
}

function ligneResultat(libelle, valeur, options = {}) {
  const classe = options.signe ? (valeur >= 0 ? "valeur positif" : "valeur negatif") : "valeur";
  return `<div class="resultat-ligne${options.total ? " total" : ""}"><span>${libelle}</span><span class="${classe}">${valeur}</span></div>`;
}

function afficherResultats(r) {
  document.getElementById("section-resultats").hidden = false;
  document.getElementById("section-detail").hidden = false;

  const classeResultat = r.resultat >= 0 ? "positif" : "negatif";
  document.getElementById("stats-resultats").innerHTML = `
    <div class="stat"><div class="valeur">${eur(r.caTotal)}</div><div class="libelle">Chiffre d'affaires net</div></div>
    <div class="stat"><div class="valeur">${eur(r.coutTotal)}</div><div class="libelle">Coût total de l'opération</div></div>
    <div class="stat"><div class="valeur ${classeResultat}">${eur(r.resultat)}</div><div class="libelle">Résultat (marge totale)</div></div>
    <div class="stat"><div class="valeur ${classeResultat}">${r.tauxDeMarge === null ? "—" : nombre(r.tauxDeMarge, 1) + " %"}</div><div class="libelle">Taux de marge (résultat / coûts)</div></div>
    <div class="stat"><div class="valeur ${classeResultat}">${r.tauxDeMarque === null ? "—" : nombre(r.tauxDeMarque, 1) + " %"}</div><div class="libelle">Taux de marque (résultat / CA)</div></div>
    <div class="stat"><div class="valeur">${r.seuilRentabiliteUnites === null ? "—" : nombre(Math.ceil(r.seuilRentabiliteUnites), 0) + " u"}</div><div class="libelle">Seuil de rentabilité (unités)</div></div>`;

  const d = r.cvuDetail;
  document.getElementById("detail-cvu").innerHTML = [
    ligneResultat("Achat unitaire", eur(d.achat)),
    ligneResultat("Fret unitaire", eur(d.fret)),
    ligneResultat(`Assurance (${r.entrees.assurancePct} % de l'achat)`, eur(d.assurance)),
    ligneResultat("Valeur en douane unitaire", eur(d.valeurEnDouane)),
    ligneResultat(`Droits de douane (${r.entrees.douanePct} %)`, eur(d.douane)),
    ligneResultat("Coût de revient unitaire", eur(r.cvu), { total: true }),
    ligneResultat("Prix de vente net (après remise)", eur(r.pvNet)),
    ligneResultat("Marge variable unitaire", eur(r.mvu), { signe: true }),
  ].join("");

  document.getElementById("detail-resultat").innerHTML = [
    ligneResultat("Quantité", nombre(r.entrees.quantite, 0) + " u"),
    ligneResultat("Frais fixes (dédouanement + transport + autres)", eur(r.fraisFixes)),
    ligneResultat("Chiffre d'affaires net", eur(r.caTotal)),
    ligneResultat("Coût total (variable + fixes)", eur(r.coutTotal)),
    ligneResultat("Résultat de l'opération", eur(r.resultat), { signe: true, total: true }),
    ligneResultat("Seuil de rentabilité", r.seuilRentabiliteUnites === null ? "Inatteignable (marge unitaire négative)" : nombre(Math.ceil(r.seuilRentabiliteUnites), 0) + " u (" + eur(Math.ceil(r.seuilRentabiliteUnites) * r.pvNet) + " de CA)"),
    ligneResultat("Position vs seuil", r.seuilRentabiliteUnites === null ? "—" : (r.seuilAtteint ? "Rentable à cette quantité" : "Sous le seuil : " + nombre(Math.ceil(r.seuilRentabiliteUnites) - r.entrees.quantite, 0) + " u manquantes"), { signe: r.seuilAtteint }),
  ].join("");
}

function chargerHistorique() {
  try {
    historique = JSON.parse(localStorage.getItem(CLE_HISTORIQUE) || "[]");
  } catch {
    historique = [];
  }
  if (!Array.isArray(historique)) historique = [];
}

function enregistrerHistorique() {
  localStorage.setItem(CLE_HISTORIQUE, JSON.stringify(historique));
}

function majHistorique() {
  const tbody = document.getElementById("tbody-historique");
  if (historique.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--texte-muted)">Aucune simulation archivée.</td></tr>`;
    return;
  }
  tbody.innerHTML = historique
    .map(
      (h, i) => `<tr>
        <td>${new Date(h.date).toLocaleString("fr-FR")}</td>
        <td><strong>${h.libelle}</strong></td>
        <td>${nombre(h.resultat.entrees.quantite, 0)}</td>
        <td>${eur(h.resultat.pvNet)}</td>
        <td>${eur(h.resultat.cvu)}</td>
        <td class="${h.resultat.resultat >= 0 ? "positif" : "negatif"}">${eur(h.resultat.resultat)}</td>
        <td>${h.resultat.seuilRentabiliteUnites === null ? "—" : nombre(Math.ceil(h.resultat.seuilRentabiliteUnites), 0)}</td>
        <td class="actions-cell">
          <button data-action="recharger" data-i="${i}">Recharger</button>
          <button data-action="supprimer" data-i="${i}" class="suppr">Supprimer</button>
        </td>
      </tr>`
    )
    .join("");
}

document.getElementById("btn-simuler").addEventListener("click", () => {
  const p = lireParametres();
  const r = simuler(p);
  if (!r.valide) {
    document.getElementById("section-resultats").hidden = true;
    document.getElementById("section-detail").hidden = true;
    afficherMessage("Hypothèses invalides : " + r.erreurs.join(" "), "erreur");
    return;
  }
  derniereSimulation = r;
  afficherResultats(r);
  afficherMessage("Simulation calculée avec succès.", "ok");
});

document.querySelectorAll("[data-scenario]").forEach((btn) => {
  btn.addEventListener("click", () => {
    appliquerParametres(SCENARIOS_FICTIFS[btn.dataset.scenario]);
    document.getElementById("btn-simuler").click();
  });
});

document.getElementById("btn-reset").addEventListener("click", () => {
  appliquerParametres(SCENARIOS_FICTIFS.reference);
  document.getElementById("section-resultats").hidden = true;
  document.getElementById("section-detail").hidden = true;
  derniereSimulation = null;
});

document.getElementById("btn-archiver").addEventListener("click", () => {
  if (!derniereSimulation) {
    afficherMessage("Lancez d'abord une simulation.", "erreur");
    return;
  }
  const libelle = document.getElementById("h-libelle").value.trim() || "Simulation sans nom";
  historique.unshift({ date: new Date().toISOString(), libelle, resultat: derniereSimulation });
  enregistrerHistorique();
  majHistorique();
  document.getElementById("h-libelle").value = "";
  afficherMessage("Simulation archivée localement.", "ok");
});

document.getElementById("tbody-historique").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const i = parseInt(btn.dataset.i, 10);
  const entree = historique[i];
  if (!entree) return;
  if (btn.dataset.action === "recharger") {
    appliquerParametres(entree.resultat.entrees);
    document.getElementById("btn-simuler").click();
  } else if (btn.dataset.action === "supprimer") {
    historique.splice(i, 1);
    enregistrerHistorique();
    majHistorique();
  }
});

document.getElementById("btn-vider-historique").addEventListener("click", () => {
  if (confirm("Vider tout l'historique des simulations ?")) {
    historique = [];
    enregistrerHistorique();
    majHistorique();
  }
});

chargerHistorique();
majHistorique();
