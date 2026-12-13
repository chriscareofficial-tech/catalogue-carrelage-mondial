export function calculerCoutVariableUnitaire(p) {
  const achat = p.achatUnitaire;
  const fret = p.fretUnitaire;
  const assurance = achat * (p.assurancePct / 100);
  const valeurEnDouane = achat + fret + assurance;
  const douane = valeurEnDouane * (p.douanePct / 100);
  return {
    achat,
    fret,
    assurance,
    valeurEnDouane,
    douane,
    total: achat + fret + assurance + douane,
  };
}

export function calculerPrixVenteNet(p) {
  return p.prixVenteUnitaire * (1 - p.remisePct / 100);
}

export function calculerMargeVariableUnitaire(cvu, pvNet) {
  return pvNet - cvu;
}

export function calculerSeuilRentabilite(fraisFixes, margeVariableUnitaire) {
  if (margeVariableUnitaire <= 0) return null;
  return fraisFixes / margeVariableUnitaire;
}

export function validerParametres(p) {
  const erreurs = [];
  const numeriques = [
    ["quantite", p.quantite],
    ["achatUnitaire", p.achatUnitaire],
    ["fretUnitaire", p.fretUnitaire],
    ["assurancePct", p.assurancePct],
    ["douanePct", p.douanePct],
    ["fraisDedouanement", p.fraisDedouanement],
    ["transportInterieur", p.transportInterieur],
    ["autresFraisFixes", p.autresFraisFixes],
    ["prixVenteUnitaire", p.prixVenteUnitaire],
    ["remisePct", p.remisePct],
  ];
  for (const [nom, valeur] of numeriques) {
    if (typeof valeur !== "number" || Number.isNaN(valeur)) {
      erreurs.push(`Le champ « ${nom} » doit être un nombre.`);
    }
  }
  if (erreurs.length > 0) return erreurs;
  if (p.quantite <= 0) erreurs.push("La quantité doit être strictement positive.");
  if (p.achatUnitaire < 0) erreurs.push("Le prix d'achat ne peut pas être négatif.");
  if (p.fretUnitaire < 0) erreurs.push("Le fret unitaire ne peut pas être négatif.");
  if (p.assurancePct < 0 || p.assurancePct > 100) erreurs.push("L'assurance doit être un pourcentage entre 0 et 100.");
  if (p.douanePct < 0 || p.douanePct > 100) erreurs.push("Les droits de douane doivent être un pourcentage entre 0 et 100.");
  if (p.fraisDedouanement < 0) erreurs.push("Les frais de dédouanement ne peuvent pas être négatifs.");
  if (p.transportInterieur < 0) erreurs.push("Le transport intérieur ne peut pas être négatif.");
  if (p.autresFraisFixes < 0) erreurs.push("Les autres frais fixes ne peuvent pas être négatifs.");
  if (p.prixVenteUnitaire < 0) erreurs.push("Le prix de vente ne peut pas être négatif.");
  if (p.remisePct < 0 || p.remisePct > 100) erreurs.push("La remise doit être un pourcentage entre 0 et 100.");
  return erreurs;
}

export function simuler(p) {
  const erreurs = validerParametres(p);
  if (erreurs.length > 0) return { valide: false, erreurs };

  const cvuDetail = calculerCoutVariableUnitaire(p);
  const cvu = cvuDetail.total;
  const pvNet = calculerPrixVenteNet(p);
  const mvu = calculerMargeVariableUnitaire(cvu, pvNet);
  const fraisFixes = p.fraisDedouanement + p.transportInterieur + p.autresFraisFixes;

  const caTotal = pvNet * p.quantite;
  const coutTotal = cvu * p.quantite + fraisFixes;
  const resultat = caTotal - coutTotal;
  const seuil = calculerSeuilRentabilite(fraisFixes, mvu);

  return {
    valide: true,
    erreurs: [],
    entrees: { ...p },
    cvuDetail,
    cvu,
    pvNet,
    mvu,
    fraisFixes,
    caTotal,
    coutTotal,
    resultat,
    tauxDeMarge: coutTotal > 0 ? (resultat / coutTotal) * 100 : null,
    tauxDeMarque: caTotal > 0 ? (resultat / caTotal) * 100 : null,
    seuilRentabiliteUnites: seuil,
    seuilAtteint: seuil !== null && p.quantite >= seuil,
  };
}

export const SCENARIOS_FICTIFS = {
  reference: {
    quantite: 1000,
    achatUnitaire: 6.5,
    fretUnitaire: 0.9,
    assurancePct: 0.5,
    douanePct: 5,
    fraisDedouanement: 350,
    transportInterieur: 250,
    autresFraisFixes: 100,
    prixVenteUnitaire: 10,
    remisePct: 5,
  },
  pessimiste: {
    quantite: 400,
    achatUnitaire: 7.2,
    fretUnitaire: 1.4,
    assurancePct: 0.5,
    douanePct: 8,
    fraisDedouanement: 400,
    transportInterieur: 300,
    autresFraisFixes: 150,
    prixVenteUnitaire: 9.5,
    remisePct: 10,
  },
  optimiste: {
    quantite: 2000,
    achatUnitaire: 6,
    fretUnitaire: 0.7,
    assurancePct: 0.4,
    douanePct: 3,
    fraisDedouanement: 300,
    transportInterieur: 200,
    autresFraisFixes: 80,
    prixVenteUnitaire: 10.5,
    remisePct: 2,
  },
};
