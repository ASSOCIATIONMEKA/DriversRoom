// points.js — Calcul UNIQUE des points ESTACUP S10
// ---------------------------------------------------------------------------
// Utilisé partout (résultats, classement pilotes, classement équipes,
// panneau équipe, admin) pour que tous les affichages donnent le même total.
//
// Points d'un pilote sur une course =
//     barème selon la position finale (après pénalités)
//   + 1 pour le meilleur tour de la course
//   + 2 pour la pole (course principale uniquement, cochée à l'import)
// Exception : si un admin a saisi les points à la main (pointsManual: true),
// c'est cette valeur qui compte, telle quelle.
// ---------------------------------------------------------------------------
export const PTS_SPRINT = [20, 17, 15, 13, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1, 1, 1, 1, 1];
export const PTS_MAIN   = [35, 30, 27, 24, 22, 20, 18, 16, 14, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
export const BONUS_BEST_LAP = 1;
export const BONUS_POLE = 2;
const SAFETY_CAR = "mercedes amg gt black series sc";

export function basePoints(isSprint, position) {
  const pos = Number(position);
  if (!Number.isFinite(pos) || pos < 1) return 0;
  if (isSprint) return pos <= 20 ? PTS_SPRINT[pos - 1] : 0; // 0 pt au-delà de la 20e place
  return pos <= 20 ? PTS_MAIN[pos - 1] : 1;                 // 1 pt au-delà de la 20e place
}

export function courseIsSprint(course) {
  const name = String(course?.name || "").toLowerCase();
  if (name.includes("principale") || name.includes("main")) return false;
  return course?.isSprint === true || name.includes("sprint");
}

// Un pilote par uid (meilleure position gardée), voiture de sécurité exclue
export function cleanParticipants(participants) {
  const unique = new Map();
  (participants || []).forEach(p => {
    if (!p?.uid) return;
    if (String(p.car || "").toLowerCase().includes(SAFETY_CAR)) return;
    const prev = unique.get(p.uid);
    if (!prev || (Number(p.position) || 999) < (Number(prev.position) || 999)) unique.set(p.uid, p);
  });
  return [...unique.values()].sort((a, b) => (Number(a.position) || 999) - (Number(b.position) || 999));
}

/**
 * @returns {Map<string, {base:number, bestLap:boolean, pole:boolean, total:number, manual:boolean, participant:object}>}
 */
export function computeCoursePoints(course) {
  const isSprint = courseIsSprint(course);
  const list = cleanParticipants(course?.participants);
  let bestLapValue = Infinity;
  list.forEach(p => { const v = Number(p.bestLapMs); if (v > 0 && v < bestLapValue) bestLapValue = v; });

  const out = new Map();
  list.forEach(p => {
    const base = basePoints(isSprint, p.position);
    const bestLap = bestLapValue !== Infinity && Number(p.bestLapMs) === bestLapValue;
    const pole = !isSprint && p.hasPole === true;
    const auto = base + (bestLap ? BONUS_BEST_LAP : 0) + (pole ? BONUS_POLE : 0);
    const manual = p.pointsManual === true && Number.isFinite(Number(p.points));
    out.set(p.uid, { base, bestLap, pole, total: manual ? Number(p.points) : auto, auto, manual, participant: p });
  });
  return out;
}
