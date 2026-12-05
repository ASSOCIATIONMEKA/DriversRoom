// mrating.js — M-Rating façon iRating (iRacing)
// ---------------------------------------------------------------------------
// Principe (comme l'iRating) :
//  - Avant chaque course, on calcule pour chaque pilote combien d'adversaires
//    il "devrait" battre d'après les notes de tout le plateau.
//  - Après la course, on compare au nombre d'adversaires réellement battus.
//  - Battre plus de pilotes que prévu fait monter la note, moins fait baisser.
//    Battre un pilote bien mieux noté rapporte beaucoup, perdre contre un pilote
//    moins bien noté coûte cher. Plus le plateau est grand, plus ça bouge.
//
// Le calcul est REJOUÉ de zéro sur toutes les courses S10 publiées, dans l'ordre
// chronologique, à partir de la note de chaque pilote au début de la saison
// (stockée dans config/mrating_s10). Corriger, publier, masquer ou supprimer une
// course puis relancer le calcul donne donc toujours un résultat juste.
// ---------------------------------------------------------------------------
import {
  collection, getDocs, doc, getDoc, writeBatch
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const MRATING_DEFAULT = 1000;      // note de départ d'un nouveau pilote
export const MRATING_MIN = 100;           // plancher (la formule exige une note > 0)
export const MRATING_SPRINT_WEIGHT = 0.5; // une sprint compte pour moitié
export const MRATING_CONFIG_DOC = ["config", "mrating_s10"];
const S10_START = new Date("2026-08-01T00:00:00");
const BR1 = 1600 / Math.LN2; // constante de l'iRating

const toDate = (v) => {
  if (!v) return null;
  if (typeof v.toDate === "function") return v.toDate();
  if (typeof v.seconds === "number") return new Date(v.seconds * 1000);
  const d = new Date(v);
  return isNaN(d) ? null : d;
};

// Probabilité que le pilote noté a batte le pilote noté b (formule iRating)
function chance(a, b) {
  const ea = Math.exp(-a / BR1), eb = Math.exp(-b / BR1);
  return ((1 - ea) * eb) / ((1 - eb) * ea + (1 - ea) * eb);
}

/**
 * Variation de note pour une course.
 * @param {{uid:string, position:number, rating:number}[]} field pilotes classés
 * @param {number} weight 1 pour une course principale, MRATING_SPRINT_WEIGHT pour une sprint
 * @returns {Map<string, number>} uid -> variation (arrondie)
 */
export function computeRaceChanges(field, weight = 1) {
  const out = new Map();
  const N = field.length;
  if (N < 2) { field.forEach(p => out.set(p.uid, 0)); return out; }
  for (const p of field) {
    let expected = 0; // nombre d'adversaires qu'il devrait battre
    for (const q of field) if (q !== p) expected += chance(p.rating, q.rating);
    const beaten = field.filter(q => q !== p && q.position > p.position).length
                 + 0.5 * field.filter(q => q !== p && q.position === p.position).length;
    const fudge = (N / 2 - p.position) / 100; // petit correctif de l'iRating
    const change = (beaten - expected - fudge) * 200 / N * weight;
    out.set(p.uid, Math.round(change));
  }
  return out;
}

function isS10Course(c) {
  const d = toDate(c.date);
  return c.isPublished !== false && c.estacup !== false && d && d >= S10_START;
}

/**
 * Recalcule le M-Rating de toute la saison 10 et l'enregistre.
 * À lancer par un admin (les règles Firestore l'exigent).
 * @returns {{courses:number, pilots:number, changed:number, firstRun:boolean}}
 */
export async function recomputeS10MRating(db) {
  const [usersSnap, coursesSnap, cfgSnap] = await Promise.all([
    getDocs(collection(db, "users")),
    getDocs(collection(db, "courses")),
    getDoc(doc(db, ...MRATING_CONFIG_DOC))
  ]);

  const users = new Map();
  usersSnap.forEach(d => users.set(d.id, d.data()));

  // Note de début de saison. Au tout premier calcul, on fige la note actuelle
  // de chaque compte (= note de fin S9, puisque rien ne l'a modifiée depuis).
  const firstRun = !cfgSnap.exists() || !cfgSnap.data().base;
  const base = firstRun ? {} : { ...cfgSnap.data().base };
  if (firstRun) users.forEach((u, uid) => { base[uid] = Number(u.eloRating ?? MRATING_DEFAULT) || MRATING_DEFAULT; });

  const ratings = new Map();
  const ratingOf = (uid) => {
    if (!ratings.has(uid)) ratings.set(uid, Number(base[uid] ?? MRATING_DEFAULT));
    return ratings.get(uid);
  };
  users.forEach((_, uid) => ratingOf(uid));

  const courses = [];
  coursesSnap.forEach(d => { const c = { id: d.id, ...d.data() }; if (isS10Course(c)) courses.push(c); });
  courses.sort((a, b) => (toDate(a.date) - toDate(b.date)) || String(a.id).localeCompare(String(b.id)));

  const courseChanges = [];  // [{id, changes:{uid:{before,after,delta}}}]
  const historyWrites = [];  // [{uid, raceId, before, after, delta}]

  for (const c of courses) {
    const seen = new Set();
    const field = [];
    (c.participants || []).forEach((p, i) => {
      if (!p?.uid || seen.has(p.uid) || (p.status && p.status !== "OK")) return;
      seen.add(p.uid);
      field.push({ uid: p.uid, position: Number(p.position) || i + 1, rating: ratingOf(p.uid) });
    });
    const deltas = computeRaceChanges(field, c.isSprint ? MRATING_SPRINT_WEIGHT : 1);
    const changes = {};
    for (const p of field) {
      const before = p.rating;
      const after = Math.max(MRATING_MIN, before + (deltas.get(p.uid) || 0));
      ratings.set(p.uid, after);
      changes[p.uid] = { before, after, delta: after - before };
      if (users.has(p.uid)) historyWrites.push({ uid: p.uid, raceId: c.id, before, after, delta: after - before });
    }
    courseChanges.push({ id: c.id, changes });
  }

  // ---- Écriture (lots de 400 opérations max) ----
  const ops = [];
  ops.push(b => b.set(doc(db, ...MRATING_CONFIG_DOC), {
    base, lastRun: new Date(), coursesCount: courses.length,
    sprintWeight: MRATING_SPRINT_WEIGHT, formula: "iRating"
  }, { merge: true }));
  for (const cc of courseChanges) {
    ops.push(b => b.update(doc(db, "courses", cc.id), { ratingChanges: cc.changes }));
  }
  for (const h of historyWrites) {
    ops.push(b => b.set(doc(db, "users", h.uid, "raceHistory_s10", h.raceId),
      { ratingBefore: h.before, ratingAfter: h.after, ratingDelta: h.delta }, { merge: true }));
  }
  let changed = 0;
  users.forEach((u, uid) => {
    const r = ratings.get(uid);
    if (Number(u.eloRating) !== r) {
      changed++;
      ops.push(b => b.update(doc(db, "users", uid), { eloRating: r }));
    }
  });

  for (let i = 0; i < ops.length; i += 400) {
    const batch = writeBatch(db);
    ops.slice(i, i + 400).forEach(fn => fn(batch));
    await batch.commit();
  }

  return { courses: courses.length, pilots: historyWrites.length ? new Set(historyWrites.map(h => h.uid)).size : 0, changed, firstRun };
}

/**
 * Quand un admin change à la main la note d'un pilote, on décale aussi sa note
 * de début de saison : le prochain recalcul gardera la correction.
 */
export async function shiftMRatingBase(db, uid, oldValue, newValue) {
  const ref = doc(db, ...MRATING_CONFIG_DOC);
  const snap = await getDoc(ref);
  if (!snap.exists() || !snap.data().base) return; // pas encore de calcul : rien à décaler
  const base = snap.data().base;
  const cur = Number(base[uid] ?? oldValue ?? MRATING_DEFAULT);
  const batch = writeBatch(db);
  batch.set(ref, { base: { [uid]: cur + (Number(newValue) - Number(oldValue)) } }, { merge: true });
  await batch.commit();
}
