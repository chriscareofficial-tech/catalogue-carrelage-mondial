const FIELDS = ["matiere", "couleur", "format", "finition", "usage", "marque"];
const state = { q: "", filters: { matiere: "", couleur: "", format: "", finition: "", usage: "", marque: "" } };
let tiles = [];

const $ = (id) => document.getElementById(id);
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

async function loadData() {
  const res = await fetch("data/tiles.json");
  if (!res.ok) throw new Error("Chargement impossible");
  tiles = await res.json();
}

function matches(tile) {
  for (const f of FIELDS) {
    if (state.filters[f] && norm(String(tile[f])) !== norm(state.filters[f])) return false;
  }
  const q = norm(state.q.trim());
  if (!q) return true;
  const haystack = norm([tile.ref, tile.marque, tile.gamme, tile.matiere, tile.couleur, tile.format, tile.finition].join(" "));
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

function card(tile) {
  const el = document.createElement("article");
  el.className = "card";
  el.setAttribute("role", "listitem");
  const swatch = document.createElement("span");
  swatch.className = "swatch swatch-" + norm(tile.couleur).split(/[\s/]+/)[0];
  el.appendChild(swatch);
  const body = document.createElement("div");
  body.className = "card-body";
  const ref = document.createElement("h2");
  ref.className = "card-ref";
  ref.textContent = tile.ref;
  const meta = document.createElement("p");
  meta.className = "card-meta";
  meta.textContent = `${tile.marque} · ${tile.gamme}`;
  const tags = document.createElement("div");
  tags.className = "tags";
  for (const t of [tile.matiere, tile.couleur, `${tile.format} cm`, tile.finition, tile.usage]) {
    const chip = document.createElement("span");
    chip.className = "tag";
    chip.textContent = t;
    tags.appendChild(chip);
  }
  const link = document.createElement("a");
  link.className = "card-link";
  link.href = tile.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = `Voir chez ${tile.marque}`;
  body.append(ref, meta, tags, link);
  el.appendChild(body);
  return el;
}

function render() {
  const results = tiles.filter(matches);
  const list = $("results");
  list.textContent = "";
  const frag = document.createDocumentFragment();
  for (const tile of results) frag.appendChild(card(tile));
  list.appendChild(frag);
  $("empty").hidden = results.length > 0;
  $("count").textContent = results.length === 1 ? "1 référence" : `${results.length} références`;
  const active = state.q.trim() || Object.values(state.filters).some(Boolean);
  $("resetBtn").hidden = !active;
  $("clearBtn").hidden = !state.q;
}

function populateFilters() {
  for (const f of FIELDS) {
    const select = $(`f-${f}`);
    const values = [...new Set(tiles.map((t) => t[f]))].sort((a, b) => a.localeCompare(b, "fr"));
    for (const v of values) {
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = v;
      select.appendChild(opt);
    }
    select.addEventListener("change", () => {
      state.filters[f] = select.value;
      render();
    });
  }
}

function resetAll() {
  state.q = "";
  $("q").value = "";
  for (const f of FIELDS) {
    state.filters[f] = "";
    $(`f-${f}`).value = "";
  }
  render();
}

let debounceTimer;
$("q").addEventListener("input", (e) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    state.q = e.target.value;
    render();
  }, 120);
});
$("clearBtn").addEventListener("click", () => {
  $("q").value = "";
  state.q = "";
  render();
  $("q").focus();
});
$("resetBtn").addEventListener("click", resetAll);
$("emptyReset").addEventListener("click", resetAll);

let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  $("installBtn").hidden = false;
});
$("installBtn").addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  $("installBtn").hidden = true;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js"));
}

loadData()
  .then(() => {
    populateFilters();
    render();
  })
  .catch(() => {
    $("count").textContent = "Erreur de chargement";
  });
