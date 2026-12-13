const CLE_STOCKAGE = "hc-crm-contacts-v1";

const LIBELLES_TYPE = {
  prospect: "Prospect",
  partenaire: "Partenaire",
  fournisseur: "Fournisseur",
  client: "Client",
};

const LIBELLES_STATUT = {
  nouveau: "Nouveau",
  contacte: "Contacté",
  negociation: "Négociation",
  gagne: "Gagné",
  perdu: "Perdu",
};

let contacts = [];
let champRecherche = "";
let filtreType = "";
let filtreStatut = "";

function charger() {
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE);
    contacts = brut ? JSON.parse(brut) : [];
  } catch {
    contacts = [];
  }
  if (!Array.isArray(contacts)) contacts = [];
}

function enregistrer() {
  localStorage.setItem(CLE_STOCKAGE, JSON.stringify(contacts));
}

function uid() {
  return "c-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

function echapper(texte) {
  const div = document.createElement("div");
  div.textContent = String(texte ?? "");
  return div.innerHTML;
}

function formaterDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR");
}

function afficherMessage(texte, type) {
  const el = document.getElementById("message");
  el.textContent = texte;
  el.className = "message " + type;
  el.hidden = false;
  clearTimeout(afficherMessage._t);
  afficherMessage._t = setTimeout(() => { el.hidden = true; }, 4000);
}

function majStats() {
  const total = contacts.length;
  const parType = {};
  const parStatut = {};
  for (const c of contacts) {
    parType[c.type] = (parType[c.type] || 0) + 1;
    parStatut[c.statut] = (parStatut[c.statut] || 0) + 1;
  }
  const stats = [
    { libelle: "Contacts total", valeur: total },
    { libelle: "Prospects", valeur: parType.prospect || 0 },
    { libelle: "Partenaires", valeur: parType.partenaire || 0 },
    { libelle: "Fournisseurs", valeur: parType.fournisseur || 0 },
    { libelle: "Clients", valeur: parType.client || 0 },
    { libelle: "Affaires gagnées", valeur: parStatut.gagne || 0 },
  ];
  document.getElementById("stats").innerHTML = stats
    .map((s) => `<div class="stat"><div class="valeur">${s.valeur}</div><div class="libelle">${s.libelle}</div></div>`)
    .join("");
}

function contactsFiltres() {
  const q = champRecherche.trim().toLowerCase();
  return contacts
    .filter((c) => (filtreType ? c.type === filtreType : true))
    .filter((c) => (filtreStatut ? c.statut === filtreStatut : true))
    .filter((c) => {
      if (!q) return true;
      return [c.societe, c.contact, c.pays, c.produit, c.email, c.telephone]
        .some((v) => String(v || "").toLowerCase().includes(q));
    })
    .sort((a, b) => String(b.majLe || "").localeCompare(String(a.majLe || "")));
}

function majTable() {
  const liste = contactsFiltres();
  const tbody = document.getElementById("tbody");
  if (liste.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;color:var(--texte-muted)">Aucun contact à afficher.</td></tr>`;
    return;
  }
  tbody.innerHTML = liste
    .map(
      (c) => `<tr>
        <td><strong>${echapper(c.societe)}</strong></td>
        <td><span class="tag tag-or">${LIBELLES_TYPE[c.type] || echapper(c.type)}</span></td>
        <td><span class="tag">${LIBELLES_STATUT[c.statut] || echapper(c.statut)}</span></td>
        <td>${echapper(c.contact) || "—"}</td>
        <td>${echapper(c.pays) || "—"}</td>
        <td>${echapper(c.produit) || "—"}</td>
        <td>${echapper(c.email) || "—"}<br>${echapper(c.telephone) || ""}</td>
        <td>${formaterDate(c.majLe)}</td>
        <td class="actions-cell">
          <button data-action="modifier" data-id="${c.id}">Modifier</button>
          <button data-action="supprimer" data-id="${c.id}" class="suppr">Supprimer</button>
        </td>
      </tr>`
    )
    .join("");
}

function rafraichir() {
  majStats();
  majTable();
}

function viderFormulaire() {
  document.getElementById("form-contact").reset();
  document.getElementById("f-id").value = "";
  document.getElementById("form-titre").textContent = "Nouveau contact";
  document.getElementById("btn-annuler").hidden = true;
}

function lireFormulaire() {
  return {
    type: document.getElementById("f-type").value,
    statut: document.getElementById("f-statut").value,
    societe: document.getElementById("f-societe").value.trim(),
    contact: document.getElementById("f-contact").value.trim(),
    pays: document.getElementById("f-pays").value.trim(),
    produit: document.getElementById("f-produit").value.trim(),
    email: document.getElementById("f-email").value.trim(),
    telephone: document.getElementById("f-telephone").value.trim(),
    notes: document.getElementById("f-notes").value.trim(),
  };
}

function remplirFormulaire(c) {
  document.getElementById("f-id").value = c.id;
  document.getElementById("f-type").value = c.type;
  document.getElementById("f-statut").value = c.statut;
  document.getElementById("f-societe").value = c.societe || "";
  document.getElementById("f-contact").value = c.contact || "";
  document.getElementById("f-pays").value = c.pays || "";
  document.getElementById("f-produit").value = c.produit || "";
  document.getElementById("f-email").value = c.email || "";
  document.getElementById("f-telephone").value = c.telephone || "";
  document.getElementById("f-notes").value = c.notes || "";
  document.getElementById("form-titre").textContent = "Modifier : " + c.societe;
  document.getElementById("btn-annuler").hidden = false;
  document.getElementById("f-societe").focus();
}

function validerEmail(email) {
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function telecharger(nom, contenu, mime) {
  const blob = new Blob([contenu], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nom;
  a.click();
  URL.revokeObjectURL(url);
}

function versCsv(liste) {
  const colonnes = ["societe", "type", "statut", "contact", "pays", "produit", "email", "telephone", "notes", "creeLe", "majLe"];
  const echapperCsv = (v) => {
    const s = String(v ?? "");
    return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const lignes = [colonnes.join(";")];
  for (const c of liste) {
    lignes.push(colonnes.map((k) => echapperCsv(LIBELLES_TYPE[c[k]] || LIBELLES_STATUT[c[k]] || c[k])).join(";"));
  }
  return "\uFEFF" + lignes.join("\n");
}

async function chargerFictifs() {
  const rep = await fetch("data/contacts-fictifs.json");
  const fictifs = await rep.json();
  const existants = new Set(contacts.map((c) => c.societe.toLowerCase()));
  const ajouts = fictifs
    .filter((c) => !existants.has(c.societe.toLowerCase()))
    .map((c) => ({ ...c, id: uid(), creeLe: c.creeLe || new Date().toISOString(), majLe: new Date().toISOString() }));
  contacts = contacts.concat(ajouts);
  enregistrer();
  rafraichir();
  afficherMessage(`${ajouts.length} contact(s) fictif(s) chargé(s) (tests).`, "ok");
}

document.getElementById("form-contact").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = lireFormulaire();
  if (!data.societe) {
    afficherMessage("La société est obligatoire.", "erreur");
    return;
  }
  if (!validerEmail(data.email)) {
    afficherMessage("Adresse e-mail invalide.", "erreur");
    return;
  }
  const id = document.getElementById("f-id").value;
  if (id) {
    const c = contacts.find((x) => x.id === id);
    if (!c) {
      afficherMessage("Contact introuvable.", "erreur");
      return;
    }
    Object.assign(c, data, { majLe: new Date().toISOString() });
    afficherMessage("Contact mis à jour.", "ok");
  } else {
    const maintenant = new Date().toISOString();
    contacts.push({ id: uid(), ...data, creeLe: maintenant, majLe: maintenant });
    afficherMessage("Contact ajouté.", "ok");
  }
  enregistrer();
  viderFormulaire();
  rafraichir();
});

document.getElementById("btn-annuler").addEventListener("click", viderFormulaire);

document.getElementById("tbody").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const c = contacts.find((x) => x.id === btn.dataset.id);
  if (!c) return;
  if (btn.dataset.action === "modifier") {
    remplirFormulaire(c);
  } else if (btn.dataset.action === "supprimer") {
    if (confirm(`Supprimer le contact « ${c.societe} » ?`)) {
      contacts = contacts.filter((x) => x.id !== c.id);
      enregistrer();
      rafraichir();
      afficherMessage("Contact supprimé.", "ok");
    }
  }
});

document.getElementById("recherche").addEventListener("input", (e) => {
  champRecherche = e.target.value;
  majTable();
});

document.getElementById("filtre-type").addEventListener("change", (e) => {
  filtreType = e.target.value;
  majTable();
});

document.getElementById("filtre-statut").addEventListener("change", (e) => {
  filtreStatut = e.target.value;
  majTable();
});

document.getElementById("btn-export-json").addEventListener("click", () => {
  telecharger("hc-crm-export.json", JSON.stringify(contacts, null, 2), "application/json");
});

document.getElementById("btn-export-csv").addEventListener("click", () => {
  telecharger("hc-crm-export.csv", versCsv(contactsFiltres()), "text/csv;charset=utf-8");
});

document.getElementById("btn-import").addEventListener("click", () => {
  document.getElementById("import-json").click();
});

document.getElementById("import-json").addEventListener("change", async (e) => {
  const fichier = e.target.files[0];
  if (!fichier) return;
  try {
    const imported = JSON.parse(await fichier.text());
    if (!Array.isArray(imported)) throw new Error("Le fichier doit contenir un tableau JSON.");
    for (const c of imported) {
      if (!c.societe) throw new Error("Chaque contact doit avoir une société.");
      if (!validerEmail(c.email)) throw new Error(`E-mail invalide : ${c.email}`);
    }
    const existants = new Set(contacts.map((c) => c.societe.toLowerCase()));
    const ajouts = imported
      .filter((c) => !existants.has(c.societe.toLowerCase()))
      .map((c) => ({
        id: c.id || uid(),
        type: LIBELLES_TYPE[c.type] ? c.type : "prospect",
        statut: LIBELLES_STATUT[c.statut] ? c.statut : "nouveau",
        societe: String(c.societe),
        contact: String(c.contact || ""),
        pays: String(c.pays || ""),
        produit: String(c.produit || ""),
        email: String(c.email || ""),
        telephone: String(c.telephone || ""),
        notes: String(c.notes || ""),
        creeLe: c.creeLe || new Date().toISOString(),
        majLe: new Date().toISOString(),
      }));
    contacts = contacts.concat(ajouts);
    enregistrer();
    rafraichir();
    afficherMessage(`${ajouts.length} contact(s) importé(s) sur ${imported.length}.`, "ok");
  } catch (err) {
    afficherMessage("Import refusé : " + err.message, "erreur");
  } finally {
    e.target.value = "";
  }
});

document.getElementById("btn-charger-fictifs").addEventListener("click", chargerFictifs);

document.getElementById("btn-vider").addEventListener("click", () => {
  if (confirm("Supprimer TOUS les contacts enregistrés dans ce navigateur ?")) {
    contacts = [];
    enregistrer();
    rafraichir();
    afficherMessage("Répertoire vidé.", "ok");
  }
});

charger();
rafraichir();
