// esport.js — Page Équipe eSport
//  - Affiche le contenu enregistré par les admins (Firestore : esport_page/content)
//  - Mode édition pour les admins : textes modifiables directement sur la page,
//    blocs à dupliquer / déplacer / supprimer, couleurs, colonnes de points
//  - Totaux des championnats calculés automatiquement
//  Le contenu écrit dans esport.html ne sert plus que de version d'origine.
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, deleteDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDJ7uhvc31nyRB4bh9bVtkagaUksXG1fOo",
  authDomain: "estacupbymeka.firebaseapp.com",
  projectId: "estacupbymeka",
  storageBucket: "estacupbymeka.appspot.com",
  messagingSenderId: "1065406380441",
  appId: "1:1065406380441:web:55005f7d29290040c13b08"
};
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const CONTENT_REF = doc(db, "esport_page", "content");

// Blocs qu'on peut dupliquer / déplacer / supprimer en mode édition
const ITEM_SELECTOR = [
  "tbody > tr:not(.total-row):not(.details-row)",
  "th.pts-col",
  ".pilot-card", ".entry-card", ".round-card", ".championship-card"
].join(",");

const sections = () => [...document.querySelectorAll("[data-edit-section]")];
const toast = (msg, type) => (window.showToast ? window.showToast(msg, type) : alert(msg));
const confirmBox = (msg) => (window.showConfirm ? window.showConfirm(msg) : Promise.resolve(confirm(msg)));

let isAdmin = false;
let editing = false;
let dirty = false;
let currentItem = null;

// =====================================================================
//  SÉCURITÉ : le HTML enregistré est nettoyé avant d'être affiché
//  (pas de scripts, pas d'attributs on..., pas de liens javascript:)
// =====================================================================
function sanitize(html) {
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  tpl.content.querySelectorAll("script,iframe,object,embed,style,link,meta,base,form,input,textarea,select,button")
    .forEach(n => n.remove());
  tpl.content.querySelectorAll("*").forEach(el => {
    [...el.attributes].forEach(a => {
      const name = a.name.toLowerCase();
      const compact = a.value.replace(/\s/g, "").toLowerCase();
      if (name.startsWith("on") || name === "contenteditable" || name === "srcdoc") {
        el.removeAttribute(a.name);
      } else if (["href", "src", "xlink:href", "action", "formaction"].includes(name)
                 && /^(javascript|data|vbscript):/.test(compact)) {
        el.removeAttribute(a.name);
      } else if (name === "style" && /url\(|expression\(|javascript:/.test(compact)) {
        el.removeAttribute(a.name);
      }
    });
    if (el.tagName === "A" && el.getAttribute("target") === "_blank") el.setAttribute("rel", "noopener noreferrer");
  });
  return tpl.innerHTML;
}

// =====================================================================
//  OUTILS TABLEAUX (gestion du colspan de la ligne "TOTAL")
// =====================================================================
function logicalIndex(cell) {
  let i = 0;
  for (const c of cell.parentElement.cells) { if (c === cell) return i; i += c.colSpan; }
  return -1;
}
function cellAt(row, idx) {
  let i = 0;
  for (const c of row.cells) { if (idx >= i && idx < i + c.colSpan) return c; i += c.colSpan; }
  return null;
}
const isNumber = (txt) => /^\s*-?\d+([.,]\d+)?\s*$/.test(txt);

// =====================================================================
//  MISES À JOUR AUTOMATIQUES (totaux, couleurs des résultats, badges)
// =====================================================================
function refreshDerived() {
  // Points : un nombre s'affiche normalement, le reste ("À venir", "DNS") en grisé
  document.querySelectorAll("td.pts-col:not(.total-val)").forEach(td => {
    td.classList.toggle("is-pending", !isNumber(td.textContent));
  });

  // Totaux des tableaux de points
  document.querySelectorAll("table.points-table").forEach(table => {
    const totalRow = table.querySelector("tr.total-row");
    if (!totalRow) return;
    const rows = [...table.tBodies].flatMap(b => [...b.rows]).filter(r => !r.classList.contains("total-row"));
    table.querySelectorAll("thead th.pts-col").forEach(th => {
      const idx = logicalIndex(th);
      let sum = 0;
      rows.forEach(r => {
        const c = cellAt(r, idx);
        if (c && isNumber(c.textContent)) sum += parseFloat(c.textContent.replace(",", "."));
      });
      const totalCell = cellAt(totalRow, idx);
      if (totalCell) {
        totalCell.textContent = String(Math.round(sum * 100) / 100);
        totalCell.contentEditable = "false";
      }
    });
  });

  // Numéro de course : gris tant qu'il n'y a pas de numéro (TBD)
  document.querySelectorAll(".entry-number").forEach(n => n.classList.toggle("is-tbd", !/\d/.test(n.textContent)));

  // Badges Course / Championnat / Solo : la couleur suit le texte
  document.querySelectorAll(".badge-type").forEach(b => {
    const t = b.textContent.toLowerCase();
    b.classList.remove("is-race", "is-champ", "is-solo");
    b.classList.add(t.includes("solo") ? "is-solo" : t.includes("course") ? "is-race" : "is-champ");
  });

  // Résultats : P1 or, P2 argent, P3 bronze, DNF rouge
  document.querySelectorAll(".pos-p1,.pos-p2,.pos-p3,.pos-top,.pos-other,.pos-dnf").forEach(el => {
    const t = el.textContent.trim().toUpperCase();
    const wasSpecial = ["pos-p1", "pos-p2", "pos-p3", "pos-dnf"].some(c => el.classList.contains(c));
    let cls = null;
    if (/^P1\b/.test(t)) cls = "pos-p1";
    else if (/^P2\b/.test(t)) cls = "pos-p2";
    else if (/^P3\b/.test(t)) cls = "pos-p3";
    else if (/^DNF/.test(t)) cls = "pos-dnf";
    else if (wasSpecial) cls = "pos-top";
    if (cls) {
      el.classList.remove("pos-p1", "pos-p2", "pos-p3", "pos-top", "pos-other", "pos-dnf");
      el.classList.add(cls);
    }
  });
}

// =====================================================================
//  CHARGEMENT DU CONTENU ENREGISTRÉ
// =====================================================================
async function loadContent() {
  try {
    const snap = await getDoc(CONTENT_REF);
    if (snap.exists()) {
      const saved = snap.data().sections || {};
      sections().forEach(s => {
        const html = saved[s.dataset.editSection];
        if (typeof html === "string" && html.trim()) s.innerHTML = sanitize(html);
      });
    }
  } catch (err) {
    console.error("Chargement du contenu eSport :", err);
  } finally {
    refreshDerived();
    document.body.classList.remove("esport-loading");
  }
}
// Sécurité : on n'attend jamais plus de 3 s avant d'afficher la page
setTimeout(() => document.body.classList.remove("esport-loading"), 3000);

// =====================================================================
//  DÉPLIAGE DES CHAMPIONNATS (clic sur une ligne du palmarès)
// =====================================================================
document.addEventListener("click", (e) => {
  if (editing) return;
  const row = e.target.closest(".clickable-row");
  if (!row) return;
  const details = row.nextElementSibling;
  if (!details || !details.classList.contains("details-row")) return;
  const open = details.classList.toggle("is-open");
  row.querySelector(".arrow-icon")?.classList.toggle("open", open);
});

// =====================================================================
//  ADMIN : DÉTECTION + BARRE D'OUTILS
// =====================================================================
onAuthStateChanged(auth, async (user) => {
  isAdmin = false;
  if (user) {
    try {
      let profile = await getDoc(doc(db, "users", user.uid));
      if (!profile.exists()) {
        const map = await getDoc(doc(db, "authMap", user.uid));
        if (map.exists()) profile = await getDoc(doc(db, "users", map.data().pilotUid));
      }
      isAdmin = profile.exists() && profile.data().admin === true;
    } catch (err) {
      console.error("Vérification admin :", err);
    }
  }
  if (!isAdmin && editing) exitEdit();
  renderAdminBar();
});

const adminBar = document.createElement("div");
adminBar.id = "esport-admin-bar";
adminBar.contentEditable = "false";

function renderAdminBar() {
  if (!isAdmin) { adminBar.remove(); return; }
  if (!adminBar.isConnected) document.body.appendChild(adminBar);
  adminBar.innerHTML = editing
    ? `<span class="eab-hint">✏️ Cliquez sur un texte pour le modifier. Survolez un bloc pour le dupliquer, le déplacer ou le supprimer.</span>
       <button type="button" class="eab-save">💾 Enregistrer</button>
       <button type="button" class="eab-cancel">✖ Annuler</button>
       <button type="button" class="eab-reset" title="Supprimer les modifications enregistrées et revenir au contenu du fichier esport.html">↺ Version d'origine</button>`
    : `<button type="button" class="eab-edit">✏️ Modifier la page</button>`;
  adminBar.querySelector(".eab-edit")?.addEventListener("click", enterEdit);
  adminBar.querySelector(".eab-save")?.addEventListener("click", save);
  adminBar.querySelector(".eab-cancel")?.addEventListener("click", cancel);
  adminBar.querySelector(".eab-reset")?.addEventListener("click", resetToOriginal);
}

// =====================================================================
//  MODE ÉDITION
// =====================================================================
function enterEdit() {
  editing = true;
  dirty = false;
  document.body.classList.add("esport-editing");
  sections().forEach(s => { s.contentEditable = "true"; s.spellcheck = false; });
  refreshDerived();
  renderAdminBar();
}

function exitEdit() {
  editing = false;
  document.body.classList.remove("esport-editing");
  sections().forEach(s => s.removeAttribute("contenteditable"));
  document.querySelectorAll("[contenteditable]").forEach(n => {
    if (n !== adminBar && n !== tools) n.removeAttribute("contenteditable");
  });
  hideTools();
  renderAdminBar();
}

async function cancel() {
  if (dirty && !(await confirmBox("Abandonner les modifications non enregistrées ?"))) return;
  dirty = false;
  location.reload();
}

async function save() {
  const user = auth.currentUser;
  if (!user || !isAdmin) return;
  refreshDerived();
  const data = {};
  sections().forEach(s => {
    const clone = s.cloneNode(true);
    clone.querySelectorAll("[contenteditable]").forEach(n => n.removeAttribute("contenteditable"));
    clone.querySelectorAll(".details-row.is-open").forEach(n => n.classList.remove("is-open"));
    clone.querySelectorAll(".arrow-icon.open").forEach(n => n.classList.remove("open"));
    clone.querySelectorAll(".is-hovered").forEach(n => n.classList.remove("is-hovered"));
    data[s.dataset.editSection] = sanitize(clone.innerHTML);
  });
  const btn = adminBar.querySelector(".eab-save");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Enregistrement..."; }
  try {
    await setDoc(CONTENT_REF, { sections: data, updatedAt: serverTimestamp(), updatedBy: user.uid });
    dirty = false;
    exitEdit();
    toast("✅ Page eSport enregistrée.", "success");
  } catch (err) {
    console.error("Enregistrement eSport :", err);
    toast("❌ Enregistrement impossible : " + (err.code || err.message), "error");
    if (btn) { btn.disabled = false; btn.textContent = "💾 Enregistrer"; }
  }
}

async function resetToOriginal() {
  const ok = await confirmBox("Revenir au contenu d'origine du fichier esport.html ?\nToutes les modifications faites sur la page seront définitivement perdues.");
  if (!ok) return;
  try {
    await deleteDoc(CONTENT_REF);
    dirty = false;
    location.reload();
  } catch (err) {
    toast("❌ Impossible : " + (err.code || err.message), "error");
  }
}

// Suivi des modifications
document.addEventListener("input", (e) => {
  if (!editing || !e.target.closest?.("[data-edit-section]")) return;
  dirty = true;
  refreshDerived(); // totaux recalculés pendant la saisie
});
window.addEventListener("beforeunload", (e) => {
  if (editing && dirty) { e.preventDefault(); e.returnValue = ""; }
});

// Pas de mise en forme collée depuis un autre site, pas de retour à la ligne
document.addEventListener("paste", (e) => {
  if (!editing || !e.target.closest?.("[data-edit-section]")) return;
  e.preventDefault();
  const text = (e.clipboardData || window.clipboardData).getData("text/plain").replace(/\s*\n\s*/g, " ");
  document.execCommand("insertText", false, text);
});
document.addEventListener("keydown", (e) => {
  if (editing && e.key === "Enter" && e.target.closest?.("[data-edit-section]")) e.preventDefault();
});
// En mode édition, les liens ne s'ouvrent pas (on modifie leur texte)
document.addEventListener("click", (e) => {
  if (editing && e.target.closest("[data-edit-section] a")) e.preventDefault();
}, true);

// =====================================================================
//  BARRE D'OUTILS DES BLOCS (dupliquer, déplacer, supprimer, couleur...)
// =====================================================================
const tools = document.createElement("div");
tools.id = "esport-item-tools";
tools.contentEditable = "false";
tools.hidden = true;
document.body.appendChild(tools);

const colorInput = document.createElement("input");
colorInput.type = "color";
colorInput.className = "eit-color-input";
document.body.appendChild(colorInput);

function kindOf(el) {
  if (el.matches("th.pts-col")) return "col";
  if (el.matches("tr")) return "row";
  if (el.matches(".championship-card")) return "champ";
  if (el.matches(".round-card")) return "round";
  return "card"; // fiche pilote / équipe
}

// Une ligne de championnat et ses détails dépliables forment un seul bloc
function unitOf(el) {
  const u = [el];
  if (el.matches(".clickable-row") && el.nextElementSibling?.matches(".details-row")) u.push(el.nextElementSibling);
  return u;
}
function prevUnit(el) {
  let p = el.previousElementSibling;
  if (p?.matches(".details-row")) p = p.previousElementSibling;
  return p && p.matches(ITEM_SELECTOR) ? p : null;
}
function nextUnit(el) {
  const u = unitOf(el);
  const n = u[u.length - 1].nextElementSibling;
  return n && n.matches(ITEM_SELECTOR) ? n : null;
}

const ACTIONS = {
  up:   { label: "↑", title: "Monter", run: (el) => { const p = prevUnit(el); if (p) p.before(...unitOf(el)); } },
  down: { label: "↓", title: "Descendre", run: (el) => { const n = nextUnit(el); if (n) { const nu = unitOf(n); nu[nu.length - 1].after(...unitOf(el)); } } },
  dup:  { label: "⧉", title: "Dupliquer", run: (el) => { const u = unitOf(el); u[u.length - 1].after(...u.map(x => x.cloneNode(true))); } },
  del:  { label: "🗑", title: "Supprimer", danger: true, run: (el) => { unitOf(el).forEach(x => x.remove()); hideTools(); } },
  color:{ label: "🎨", title: "Couleur", run: (el) => pickColor(el) },
  joker:{ label: "🃏", title: "Joker (manche retirée) oui / non", run: (el) => el.classList.toggle("joker") },
  link: { label: "🔗", title: "Lien du site du championnat", run: (el) => editLink(el) },
  logo: { label: "🖼", title: "Logo du championnat (ex : logos/tfr-logo.png)", run: (el) => editLogo(el) },
  colDup: { label: "⧉ colonne", title: "Ajouter une colonne de points (copie de celle-ci)", run: (th) => columnCells(th).forEach(c => c.after(c.cloneNode(true))) },
  colDel: { label: "🗑 colonne", title: "Supprimer cette colonne de points", danger: true, run: (th) => { columnCells(th).forEach(c => c.remove()); hideTools(); } },
};
const ACTIONS_BY_KIND = {
  row:   ["up", "down", "dup", "del"],
  card:  ["up", "down", "dup", "color", "del"],
  round: ["up", "down", "dup", "joker", "del"],
  champ: ["up", "down", "dup", "link", "logo", "del"],
  col:   ["color", "colDup", "colDel"],
};

function columnCells(th) {
  const idx = logicalIndex(th);
  return [...th.closest("table").rows].map(r => cellAt(r, idx)).filter(Boolean);
}

function pickColor(el) {
  const current = getComputedStyle(el).getPropertyValue("--c").trim();
  colorInput.value = /^#[0-9a-f]{6}$/i.test(current) ? current : "#38bdf8";
  colorInput.oninput = () => {
    el.style.setProperty("--c", colorInput.value);
    if (el.matches("th.pts-col")) {
      const total = cellAt(el.closest("table").querySelector("tr.total-row") || el.parentElement, logicalIndex(el));
      if (total && total !== el) total.style.setProperty("--c", colorInput.value);
    }
    dirty = true;
  };
  colorInput.click();
}

function editLink(card) {
  const a = card.querySelector(".champ-link");
  if (!a) return;
  const url = prompt("Adresse du site du championnat :", a.getAttribute("href") || "https://");
  if (url === null) return;
  if (!/^https?:\/\//i.test(url.trim())) { toast("L'adresse doit commencer par https://", "error"); return; }
  a.setAttribute("href", url.trim());
  a.setAttribute("target", "_blank");
  a.setAttribute("rel", "noopener noreferrer");
}

function editLogo(card) {
  const img = card.querySelector(".champ-identity img");
  if (!img) return;
  const src = prompt("Logo : chemin d'un fichier du site (ex : logos/tfr-logo.png) ou adresse https://", img.getAttribute("src") || "logos/");
  if (src === null) return;
  const v = src.trim();
  if (!/^(https:\/\/|logos\/)[^\s"'<>]+$/i.test(v)) { toast("Chemin invalide : utilisez logos/... ou https://...", "error"); return; }
  img.setAttribute("src", v);
}

function showTools(item) {
  if (currentItem) currentItem.classList.remove("is-hovered");
  currentItem = item;
  item.classList.add("is-hovered");
  tools.innerHTML = "";
  ACTIONS_BY_KIND[kindOf(item)].forEach(key => {
    const a = ACTIONS[key];
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = a.label;
    b.title = a.title;
    if (a.danger) b.className = "is-danger";
    b.addEventListener("mousedown", (e) => e.preventDefault()); // garde le curseur de saisie
    b.addEventListener("click", () => {
      const target = currentItem;
      if (!target) return;
      a.run(target);
      dirty = true;
      refreshDerived();
      if (target.isConnected) positionTools(target); else hideTools();
    });
    tools.appendChild(b);
  });
  tools.hidden = false;
  positionTools(item);
}

function positionTools(item) {
  const r = item.getBoundingClientRect();
  const w = tools.offsetWidth, h = tools.offsetHeight;
  const left = Math.min(Math.max(8, r.right + scrollX - w), scrollX + document.documentElement.clientWidth - w - 8);
  const top = Math.max(scrollY + 60, r.top + scrollY - h + 4);
  tools.style.left = `${left}px`;
  tools.style.top = `${top}px`;
}

function hideTools() {
  tools.hidden = true;
  if (currentItem) currentItem.classList.remove("is-hovered");
  currentItem = null;
}

document.addEventListener("pointerover", (e) => {
  if (!editing || tools.contains(e.target)) return;
  const item = e.target.closest(ITEM_SELECTOR);
  if (item && item.closest("[data-edit-section]") && item !== currentItem) showTools(item);
});
window.addEventListener("resize", () => { if (currentItem) positionTools(currentItem); });

// =====================================================================
loadContent();
