// estacup-s9.js — Archives Saison 9 : résultats, classements, bilan, grille, voitures et fiches pilotes.
// Plus aucune lecture Firestore : tout vient de estacup-s9-data.js (instantané définitif).
// Les statistiques sont déduites de cet instantané : elles sont donc figées elles aussi.
import { S9 } from "./estacup-s9-data.js";

const $ = (id) => document.getElementById(id);

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}
const esc = escapeHtml;
const teamLabel = (t) => (String(t || "").trim() || "—");
const podiumClass = (rank) => (rank <= 3 ? `podium-${rank}` : "");
const fr = (n, d = 1) => Number(n).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const capWord = (w) => w.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

// Couleurs des séries du graphique (ordre fixe, une couleur par pilote du top 5).
const SERIES = ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b"];

/* ======================== Modèle (déduit de l'instantané) ======================== */
function parseTime(s) {
  const t = String(s || "").replace(/^\+/, "").trim();
  if (!/^\d+(:\d+){1,2}\.\d+$/.test(t)) return null;
  return t.split(":").map(Number).reduce((acc, p) => acc * 60 + p, 0);
}
function fmtSeconds(sec) {
  if (sec < 60) return `${fr(sec, 3)} s`;
  const m = Math.floor(sec / 60);
  return `${m} min ${fr(sec - m * 60, 3)} s`;
}
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const monthYear = (ddmmyyyy) => {
  const [, mm, yy] = String(ddmmyyyy).split("/");
  return `${MONTHS[Number(mm) - 1]} ${yy}`;
};

const ROUNDS = S9.rounds.map(r => {
  const m = /Round\s*(\d+)\s*-\s*(.+)/i.exec(r.label);
  return {
    num: m ? Number(m[1]) : 0,
    circuit: m ? m[2].trim() : r.label,
    label: r.label,
    date: r.date,
    races: r.races.map(x => {
      const kind = /sprint/i.test(x.type) ? "sprint" : "main";
      const split = /\bS2\b/.test(x.type) ? 2 : 1;
      return {
        type: x.type, kind, split,
        kindLabel: kind === "sprint" ? "Sprint" : "Course principale",
        rows: x.rows.map((a, i) => ({
          key: `${a[0]} ${a[1]}`, last: a[0], first: a[1], car: a[2],
          best: a[3], bestSec: parseTime(a[3]), fastest: !!a[4], gap: a[5], pts: a[6], pos: i + 1
        }))
      };
    })
  };
}).sort((a, b) => a.num - b.num);

const ALL_RACES = ROUNDS.flatMap(r => r.races.map(race => ({ round: r, race })));
const S1_RACES = ALL_RACES.filter(x => x.race.split === 1);

const PILOTS = S9.pilots.map(([name, team, pts, wins, podiums, starts], i) => ({
  name, team: String(team || "").trim(), pts, wins, podiums, starts, rank: i + 1, results: []
}));
const byName = new Map(PILOTS.map(p => [p.name, p]));
for (const { round, race } of ALL_RACES) {
  for (const row of race.rows) {
    const p = byName.get(row.key);
    if (p) p.results.push({ round, race, ...row });
  }
}
for (const p of PILOTS) {
  const first = p.results[0];
  p.display = first ? `${first.first} ${capWord(first.last)}` : p.name;
  p.short = first ? capWord(first.last) : p.name;
  const cars = new Map();
  p.results.forEach(r => cars.set(r.car, (cars.get(r.car) || 0) + 1));
  p.cars = [...cars.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
  p.car = p.cars[0] || "—";
  p.roundPts = {};
  p.results.forEach(r => { p.roundPts[r.round.num] = (p.roundPts[r.round.num] || 0) + r.pts; });
  p.rawPts = p.results.reduce((s, r) => s + r.pts, 0);
  const s1 = p.results.filter(r => r.race.split === 1);
  p.s1Starts = s1.length;
  p.avgPos = s1.length ? s1.reduce((s, r) => s + r.pos, 0) / s1.length : null;
  p.fastestLaps = s1.filter(r => r.fastest).length;
  const bestS1 = s1.length ? Math.min(...s1.map(r => r.pos)) : null;
  const bestS2 = p.results.filter(r => r.race.split === 2).map(r => r.pos);
  p.bestResult = bestS1 != null ? `P${bestS1}` : (bestS2.length ? `P${Math.min(...bestS2)} (split 2)` : "—");
  p.bestResultCount = bestS1 != null ? s1.filter(r => r.pos === bestS1).length : 0;
}

const pilotLink = (p, label) => p
  ? `<button type="button" class="s9-link" data-pilot="${esc(p.name)}">${esc(label ?? p.display)}</button>`
  : esc(label ?? "");
const linkByKey = (key, label) => pilotLink(byName.get(key), label);
const joinNames = (list) => list.length <= 1 ? list.join("") : `${list.slice(0, -1).join(", ")} et ${list[list.length - 1]}`;

/* ======================== Tooltip partagé ======================== */
const tip = () => $("s9Tooltip");
function showTip(html, clientX, clientY) {
  const t = tip(); if (!t) return;
  t.innerHTML = html; t.hidden = false;
  const pad = 14, r = t.getBoundingClientRect();
  let x = clientX + pad, y = clientY + pad;
  if (x + r.width > window.innerWidth - 8) x = clientX - r.width - pad;
  if (y + r.height > window.innerHeight - 8) y = clientY - r.height - pad;
  t.style.left = `${Math.max(8, x)}px`; t.style.top = `${Math.max(8, y)}px`;
}
function hideTip() { const t = tip(); if (t) t.hidden = true; }

/* ======================== 1. Bilan de la saison ======================== */
function renderBilan() {
  const host = $("s9Bilan"); if (!host) return;
  const [p1, p2, p3] = PILOTS;
  const [t1, t2, t3] = S9.teams;
  const winners = new Set(S1_RACES.map(x => x.race.rows[0].key));
  const first = ROUNDS[0], last = ROUNDS[ROUNDS.length - 1];

  const intro = `De ${esc(first.circuit)} à ${esc(last.circuit)}, entre ${monthYear(first.date)} et ${monthYear(last.date)}, la Saison 9 de l'ESTACUP a réuni
    <strong>${PILOTS.length} pilotes</strong> et <strong>${S9.teams.length} équipes</strong> sur ${ROUNDS.length} manches et ${ALL_RACES.length} courses.
    ${pilotLink(p1)} (${esc(teamLabel(p1.team))}) remporte le titre avec ${p1.wins} victoires et ${p1.pts} points, devant ${pilotLink(p2)} et ${pilotLink(p3)}.
    Chez les équipes, <strong>${esc(t1[0])}</strong> s'impose devant ${esc(t2[0])}, au terme d'une saison qui a vu ${winners.size} vainqueurs différents.`;

  const step = (cls, rank, nameHtml, pts) => `
    <div class="s9-step ${cls}"><div class="s9-step-name">${nameHtml}</div><div class="s9-step-pts">${pts} pts</div><div class="s9-step-block">${rank}</div></div>`;

  host.innerHTML = `
    <p class="s9-lead">${intro}</p>

    <div class="s9-champs">
      <article class="s9-champ">
        <p class="s9-champ-kicker">🏆 Champion pilotes</p>
        <p class="s9-champ-name">${pilotLink(p1)}</p>
        <p class="s9-champ-sub">${esc(teamLabel(p1.team))} · ${esc(p1.car)}</p>
        <div class="s9-champ-stats">
          <div><b>${p1.pts}</b><span>Points</span></div>
          <div><b>${p1.wins}</b><span>Victoires</span></div>
          <div><b>${p1.podiums}</b><span>Podiums</span></div>
          <div><b>${p1.starts}</b><span>Départs</span></div>
        </div>
      </article>
      <article class="s9-champ">
        <p class="s9-champ-kicker">🏆 Champion équipes</p>
        <p class="s9-champ-name">${esc(t1[0])}</p>
        <p class="s9-champ-sub">${esc(joinNames(PILOTS.filter(p => p.team === t1[0]).map(p => p.display)))}</p>
        <div class="s9-champ-stats">
          <div><b>${t1[1]}</b><span>Points</span></div>
          <div><b>${t1[2]}</b><span>Victoires</span></div>
          <div><b>${t1[3]}</b><span>Podiums</span></div>
        </div>
      </article>
    </div>

    <div class="s9-podiums">
      <div class="s9-podium"><h4>Podium final pilotes</h4><div class="s9-steps">
        ${step("p2", 2, pilotLink(p2), p2.pts)}${step("p1", 1, pilotLink(p1), p1.pts)}${step("p3", 3, pilotLink(p3), p3.pts)}
      </div></div>
      <div class="s9-podium"><h4>Podium final équipes</h4><div class="s9-steps">
        ${step("p2", 2, esc(t2[0]), t2[1])}${step("p1", 1, esc(t1[0]), t1[1])}${step("p3", 3, esc(t3[0]), t3[1])}
      </div></div>
    </div>

    <div class="s9-tiles">
      <div class="s9-tile"><b>${ROUNDS.length}</b><span>Manches</span></div>
      <div class="s9-tile"><b>${ALL_RACES.length}</b><span>Courses</span></div>
      <div class="s9-tile"><b>${PILOTS.length}</b><span>Pilotes</span></div>
      <div class="s9-tile"><b>${S9.teams.length}</b><span>Équipes</span></div>
      <div class="s9-tile"><b>${winners.size}</b><span>Vainqueurs différents</span></div>
      <div class="s9-tile"><b>${new Set(ALL_RACES.flatMap(x => x.race.rows.map(r => brandOf(r.car)))).size}</b><span>Marques engagées</span></div>
    </div>

    <h3 class="s9-h">Règlement et format</h3>
    <div class="s9-records">${formatHtml()}</div>

    <h3 class="s9-h">Records et faits marquants</h3>
    <div class="s9-records">${recordsHtml()}</div>

    <h3 class="s9-h">Meilleur tour par circuit</h3>
    ${bestLapsHtml()}

    <h3 class="s9-h">Évolution du championnat <small>Top 5 · points cumulés manche par manche</small></h3>
    <div class="s9-chart-card">
      <ul class="s9-legend" id="s9ChartLegend"></ul>
      <div class="s9-chart" id="s9Chart"></div>
      <p class="s9-chart-note">Points bruts, avant le retrait du joker (la plus mauvaise manche) : le total final du classement peut donc être plus bas. Survolez le graphique pour le détail de chaque manche.</p>
      <details class="s9-table-toggle"><summary>Voir les données en tableau</summary><div id="s9ChartTable" style="overflow:auto;margin-top:.6rem"></div></details>
    </div>`;
  renderChart();
}

function topBy(list, val) {
  const max = Math.max(...list.map(val));
  return { max, who: list.filter(x => val(x) === max) };
}

// Règlement : résumé du règlement officiel ESTACUP Saison 9 (2025/2026).
function formatHtml() {
  const card = (label, value, text) => `
    <article class="s9-record"><p class="s9-record-label">${label}</p><p class="s9-record-value" style="font-size:1.25rem">${value}</p>
    <p class="s9-record-note">${text}</p></article>`;
  return [
    card("Voitures", "10 GT3 · BoP 100 % équitable", "Acura, Audi, BMW, Ferrari, Ford, Lamborghini, Lexus, McLaren, Mercedes et Porsche : même physique pour toutes, seuls le modèle 3D, le son et l'empattement changent."),
    card("Calendrier", "Prologue + 6 manches", "Prologue au Mugello le 09/09/2025, hors championnat. Circuits des manches 3 et 5 choisis par le vote des pilotes à l'inscription."),
    card("Format d'un meeting", "Qualif · Sprint · Principale", "Course Sprint de 20 min, grille inversée pour le top 10, sans arrêt. Course Principale de 40 min + 1 tour, arrêt obligatoire avec changement de pneus entre la 15e et la 25e minute. Formats raccourcis en cas de 2 splits."),
    card("Splits", "2 splits dès 32 inscrits", "Préqualifications du jeudi au dimanche, seul en piste : la moyenne des 3 meilleurs tours répartit les pilotes entre split 1 et split 2."),
    card("Barème", "Sprint 25 → 1 · Principale 50 → 1", "Split 2 : 6 → 1 en Sprint, 12 → 1 en Principale. Aucun bonus (ni pole, ni meilleur tour) et aucun point en cas d'abandon."),
    card("Classement pilotes", "Pire manche retirée", "En fin de saison, le pire résultat (ou une absence) de chaque pilote est supprimé."),
    card("Classement équipes", "3 pilotes · 2 qui comptent", "Sur chaque meeting, les 2 pilotes de l'équipe avec le meilleur résultat (Sprint + Principale) marquent."),
    card("Licences", "Rookie · Challenger · Pro", "Licence affichée sur la plaque et le pare-soleil, avec 8 points M-Safety retirés selon les incidents. Pneu unique, carburant x3, dégâts à 25 %.")
  ].join("");
}

function recordsHtml() {
  const card = (label, value, whoHtml, note = "") => `
    <article class="s9-record"><p class="s9-record-label">${label}</p><p class="s9-record-value">${value}</p>
    <p class="s9-record-who">${whoHtml}</p>${note ? `<p class="s9-record-note">${note}</p>` : ""}</article>`;
  const names = (arr) => joinNames(arr.map(p => pilotLink(p)));

  const w = topBy(PILOTS, p => p.wins);
  const pod = topBy(PILOTS, p => p.podiums);
  const fl = topBy(PILOTS, p => p.fastestLaps);

  // Écart entre le vainqueur et le 2e, sur les courses du split 1 où il est connu en temps.
  const margins = S1_RACES
    .map(x => ({ ...x, sec: parseTime(x.race.rows[1]?.gap) }))
    .filter(x => x.sec != null && x.sec > 0);
  const closest = margins.reduce((a, b) => (b.sec < a.sec ? b : a));
  const widest = margins.reduce((a, b) => (b.sec > a.sec ? b : a));
  const raceName = (x) => `${esc(x.race.kindLabel)} · Round ${x.round.num} ${esc(x.round.circuit)}`;
  const duel = (x) => `${linkByKey(x.race.rows[0].key)} devant ${linkByKey(x.race.rows[1].key)}`;

  // Régularité : dans les points à chaque départ, avec le plus de départs.
  const always = PILOTS.filter(p => p.results.length && p.results.every(r => r.pts > 0));
  const regMax = Math.max(...always.map(p => p.results.length));
  const reg = always.filter(p => p.results.length === regMax);
  const avgBest = PILOTS.filter(p => p.s1Starts >= 8).reduce((a, b) => (b.avgPos < a.avgPos ? b : a));

  return [
    card("Le plus de victoires", `${w.max} victoires`, names(w.who)),
    card("Le plus de podiums", `${pod.max} podiums`, names(pod.who)),
    card("Le plus de meilleurs tours", `${fl.max} meilleurs tours`, names(fl.who), "Meilleur tour en course, split 1."),
    card("L'arrivée la plus serrée", fmtSeconds(closest.sec), duel(closest), raceName(closest)),
    card("La victoire la plus large", fmtSeconds(widest.sec), duel(widest), raceName(widest)),
    card("Le plus régulier", `${regMax}/${regMax}<span style="font-size:1rem"> courses dans les points</span>`, names(reg),
      `${always.length} pilotes ont marqué à chaque départ. Meilleure position moyenne : ${pilotLink(avgBest)} (${fr(avgBest.avgPos)}).`)
  ].join("");
}

function bestLapsHtml() {
  let html = `<div style="overflow:auto"><table class="s9-table"><thead><tr><th>Manche</th><th>Circuit</th><th class="num">Meilleur tour</th><th>Pilote</th><th>Voiture</th><th>Course</th></tr></thead><tbody>`;
  for (const r of ROUNDS) {
    let best = null;
    for (const race of r.races) for (const row of race.rows) {
      if (row.bestSec != null && (!best || row.bestSec < best.row.bestSec)) best = { row, race };
    }
    html += best
      ? `<tr><td>Round ${r.num}</td><td><strong>${esc(r.circuit)}</strong></td><td class="num"><strong>${esc(best.row.best)}</strong></td><td>${linkByKey(best.row.key)}</td><td>${esc(best.row.car)}</td><td>${esc(best.race.type)}</td></tr>`
      : `<tr><td>Round ${r.num}</td><td><strong>${esc(r.circuit)}</strong></td><td class="num">—</td><td colspan="3" class="muted-note">Non disponible</td></tr>`;
  }
  return html + `</tbody></table></div>`;
}

/* ======================== 3. Graphique d'évolution ======================== */
function renderChart() {
  const host = $("s9Chart"); if (!host) return;
  const top = PILOTS.slice(0, 5);
  const series = top.map((p, i) => {
    let c = 0;
    return { p, color: SERIES[i], vals: ROUNDS.map(r => (c += p.roundPts[r.num] || 0)) };
  });

  $("s9ChartLegend").innerHTML = series.map(s =>
    `<li><i style="background:${s.color}"></i>${pilotLink(s.p)}</li>`).join("");

  const W = Math.max(320, Math.round(host.clientWidth || 900));
  const narrow = W < 640;
  const H = narrow ? 260 : Math.round(Math.min(420, Math.max(320, W * 0.32)));
  const m = { l: 40, r: narrow ? 14 : 130, t: 14, b: 34 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const maxV = Math.max(...series.flatMap(s => s.vals));
  const stepV = maxV > 300 ? 100 : 50;
  const yMax = Math.ceil(maxV / stepV) * stepV;
  const n = ROUNDS.length;
  const x = (i) => m.l + (n === 1 ? iw / 2 : (i * iw) / (n - 1));
  const y = (v) => m.t + ih - (v / yMax) * ih;

  let svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Points cumulés du top 5 du championnat, manche par manche">`;
  for (let v = 0; v <= yMax; v += stepV) {
    svg += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#2A2D5A" stroke-width="1" ${v ? 'stroke-dasharray="2 4"' : ""}/>`;
    svg += `<text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#A9ACCF">${v}</text>`;
  }
  ROUNDS.forEach((r, i) => {
    const lbl = narrow ? `R${r.num}` : `R${r.num} · ${r.circuit}`;
    svg += `<text x="${x(i)}" y="${H - 10}" text-anchor="${i === 0 ? "start" : i === n - 1 ? "end" : "middle"}" font-size="11" fill="#A9ACCF">${esc(lbl)}</text>`;
  });
  svg += `<line id="s9Cross" x1="0" x2="0" y1="${m.t}" y2="${m.t + ih}" stroke="#A9ACCF" stroke-width="1" opacity="0"/>`;
  series.forEach((s, si) => {
    const d = s.vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
    svg += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    s.vals.forEach((v, i) => {
      svg += `<circle class="s9-dot" data-i="${i}" data-s="${si}" cx="${x(i)}" cy="${y(v)}" r="4" fill="${s.color}" stroke="#12142E" stroke-width="2"/>`;
    });
  });
  if (!narrow) {
    // Étiquettes directes en fin de ligne, espacées pour éviter les chevauchements.
    const ends = series.map(s => ({ s, v: s.vals[n - 1], yy: y(s.vals[n - 1]) })).sort((a, b) => a.yy - b.yy);
    for (let i = 1; i < ends.length; i++) if (ends[i].yy - ends[i - 1].yy < 16) ends[i].yy = ends[i - 1].yy + 16;
    ends.forEach(e => {
      svg += `<line x1="${x(n - 1) + 6}" x2="${x(n - 1) + 14}" y1="${y(e.v)}" y2="${e.yy}" stroke="${e.s.color}" stroke-width="2"/>`;
      svg += `<text x="${x(n - 1) + 18}" y="${e.yy + 4}" font-size="12" fill="#F4F4FB">${esc(e.s.p.short)} <tspan fill="#A9ACCF">${e.v}</tspan></text>`;
    });
  }
  svg += `<rect id="s9Hit" x="${m.l - 10}" y="${m.t}" width="${iw + 20}" height="${ih}" fill="transparent" style="cursor:crosshair"/>`;
  svg += `</svg>`;
  host.innerHTML = svg;

  const svgEl = host.querySelector("svg");
  const cross = svgEl.querySelector("#s9Cross");
  const hit = svgEl.querySelector("#s9Hit");
  const dots = [...svgEl.querySelectorAll(".s9-dot")];
  const setActive = (idx) => {
    dots.forEach(d => d.setAttribute("r", Number(d.dataset.i) === idx ? "6" : "4"));
    if (idx == null) { cross.setAttribute("opacity", "0"); return; }
    cross.setAttribute("x1", x(idx)); cross.setAttribute("x2", x(idx)); cross.setAttribute("opacity", "0.5");
  };
  hit.addEventListener("mousemove", (ev) => {
    const pt = svgEl.getBoundingClientRect();
    const px = ((ev.clientX - pt.left) / pt.width) * W;
    let idx = 0, bestD = Infinity;
    for (let i = 0; i < n; i++) { const d = Math.abs(px - x(i)); if (d < bestD) { bestD = d; idx = i; } }
    setActive(idx);
    const r = ROUNDS[idx];
    const rows = series.map(s => ({ s, v: s.vals[idx], g: s.p.roundPts[r.num] || 0 })).sort((a, b) => b.v - a.v);
    showTip(`<div class="tt-title">Round ${r.num} · ${esc(r.circuit)}</div>` + rows.map(o =>
      `<div class="tt-row"><span><i style="background:${o.s.color}"></i>${esc(o.s.p.short)}</span><span><strong>${o.v}</strong> <span style="color:#A9ACCF">(+${o.g})</span></span></div>`).join(""),
      ev.clientX, ev.clientY);
  });
  hit.addEventListener("mouseleave", () => { setActive(null); hideTip(); });

  // Vue tableau (accessibilité)
  const tbl = $("s9ChartTable");
  if (tbl) {
    tbl.innerHTML = `<table class="s9-table"><thead><tr><th>Pilote</th>${ROUNDS.map(r => `<th class="num">R${r.num}</th>`).join("")}</tr></thead><tbody>` +
      series.map(s => `<tr><td>${pilotLink(s.p)}</td>${s.vals.map(v => `<td class="num">${v}</td>`).join("")}</tr>`).join("") +
      `</tbody></table>`;
  }
}

/* ======================== 4. Grille des résultats ======================== */
const COLS = ROUNDS.flatMap(r => ["sprint", "main"].map(kind => ({ round: r, kind })));

function cellClass(res) {
  if (!res) return "c-none";
  const cls = [];
  if (res.race.split === 1 && res.pos <= 3) cls.push(`c-p${res.pos}`);
  else cls.push(res.pts > 0 ? "c-pts" : "c-zero");
  if (res.race.split === 2) cls.push("c-s2");
  if (res.fastest) cls.push("c-fl");
  return cls.join(" ");
}

function renderGrid() {
  const host = $("s9Grid"); if (!host) return;
  const key = `
    <ul class="s9-grid-key">
      <li><span class="s9-cell c-p1">1</span>Victoire</li>
      <li><span class="s9-cell c-p2">2</span>2e</li>
      <li><span class="s9-cell c-p3">3</span>3e</li>
      <li><span class="s9-cell c-pts">7</span>Dans les points</li>
      <li><span class="s9-cell c-zero">21</span>Hors points</li>
      <li><span class="s9-cell c-pts c-s2">4</span>Split 2</li>
      <li><span class="s9-cell c-pts c-fl">5</span>Meilleur tour</li>
      <li><span class="s9-cell c-none">·</span>Absent</li>
    </ul>`;
  let html = `<div class="s9-grid-wrap"><table class="s9-grid"><thead><tr><th class="s9-grid-name" colspan="2"></th>`;
  ROUNDS.forEach(r => { html += `<th colspan="2" title="${esc(r.date)}">R${r.num} · ${esc(r.circuit)}</th>`; });
  html += `<th></th></tr><tr><th></th><th class="s9-grid-name">Pilote</th>`;
  COLS.forEach(c => { html += `<th>${c.kind === "sprint" ? "Sprint" : "Course"}</th>`; });
  html += `<th>Pts</th></tr></thead><tbody>`;
  for (const p of PILOTS) {
    html += `<tr><td class="s9-grid-rank">${p.rank}</td><td class="s9-grid-name">${pilotLink(p, p.name)}</td>`;
    COLS.forEach((c, ci) => {
      const res = p.results.find(r => r.round.num === c.round.num && r.race.kind === c.kind);
      html += `<td class="s9-cell ${cellClass(res)}" data-p="${esc(p.name)}" data-c="${ci}">${res ? res.pos : "·"}</td>`;
    });
    html += `<td class="s9-grid-total">${p.pts}</td></tr>`;
  }
  host.innerHTML = key + html + `</tbody></table></div>`;

  const table = host.querySelector(".s9-grid");
  table.addEventListener("mouseover", (ev) => {
    const td = ev.target.closest("td.s9-cell");
    if (!td) { hideTip(); return; }
    const p = byName.get(td.dataset.p); const c = COLS[Number(td.dataset.c)];
    const res = p.results.find(r => r.round.num === c.round.num && r.race.kind === c.kind);
    const head = `<div class="tt-title">${esc(p.display)}</div><div>Round ${c.round.num} · ${esc(c.round.circuit)} · ${c.kind === "sprint" ? "Sprint" : "Course principale"}</div>`;
    const body = res
      ? `<div style="margin-top:.3rem"><strong>P${res.pos}</strong>${res.race.split === 2 ? " (split 2)" : ""} · ${res.pts} pts</div><div style="color:#A9ACCF">${esc(res.car)} · meilleur tour ${esc(res.best)}${res.fastest ? " (le plus rapide)" : ""} · ${esc(res.gap)}</div>`
      : `<div style="margin-top:.3rem;color:#A9ACCF">Absent</div>`;
    const rect = td.getBoundingClientRect();
    showTip(head + body, rect.right, rect.bottom);
  });
  table.addEventListener("mouseleave", hideTip);
}

/* ======================== 6. Statistiques par voiture ======================== */
function brandOf(car) { return String(car || "").trim() || "—"; }

function renderCars() {
  const host = $("s9Cars"); if (!host) return;
  const brands = new Map();
  const get = (b) => {
    if (!brands.has(b)) brands.set(b, { brand: b, pilots: new Set(), starts: 0, wins: 0, podiums: 0, fastest: 0, pts: 0 });
    return brands.get(b);
  };
  PILOTS.forEach(p => get(brandOf(p.car)).pilots.add(p.name));
  for (const { race } of ALL_RACES) {
    for (const row of race.rows) {
      const b = get(brandOf(row.car));
      b.starts += 1; b.pts += row.pts;
      if (race.split === 1) {
        if (row.pos === 1) b.wins += 1;
        if (row.pos <= 3) b.podiums += 1;
        if (row.fastest) b.fastest += 1;
      }
    }
  }
  const rows = [...brands.values()].sort((a, b) => b.wins - a.wins || b.podiums - a.podiums || b.pilots.size - a.pilots.size || b.pts - a.pts);
  const maxPilots = Math.max(...rows.map(r => r.pilots.size));
  let html = `<div style="overflow:auto"><table class="s9-table"><thead><tr><th>Voiture</th><th>Pilotes</th><th class="num">Départs</th><th class="num">Victoires</th><th class="num">Podiums</th><th class="num">Meilleurs tours</th><th class="num">Points marqués</th></tr></thead><tbody>`;
  rows.forEach(r => {
    const who = [...r.pilots].map(n => byName.get(n).short).join(", ");
    html += `<tr><td><strong>${esc(r.brand)}</strong></td>
      <td><div class="s9-bar" title="${esc(who)}"><i style="width:${Math.round((r.pilots.size / maxPilots) * 120)}px"></i><span>${r.pilots.size}</span></div></td>
      <td class="num">${r.starts}</td><td class="num">${r.wins}</td><td class="num">${r.podiums}</td><td class="num">${r.fastest}</td><td class="num">${r.pts}</td></tr>`;
  });
  host.innerHTML = html + `</tbody></table></div>
    <p class="muted-note" style="margin-top:.75rem">Chaque pilote est compté pour la voiture qu'il a le plus utilisée. Survolez une barre pour voir les noms.</p>`;
}

/* ======================== 5. Fiche pilote ======================== */
function posBadge(res) {
  const bg = res.race.split === 1 && res.pos <= 3 ? ["#FFB020", "#C9CCE0", "#CD8A55"][res.pos - 1] : null;
  return bg
    ? `<span class="s9-pos" style="background:${bg};color:#0A0B1E">P${res.pos}</span>`
    : `<span class="s9-pos" style="background:#1C1E45">P${res.pos}</span>`;
}

function openPilot(name) {
  const p = byName.get(name); if (!p) return;
  const dlg = $("pilotDialog"); const body = $("pilotDialogBody");
  const joker = p.rawPts - p.pts;
  const maxRound = Math.max(1, ...ROUNDS.map(r => p.roundPts[r.num] || 0));

  const roundsHtml = ROUNDS.map(r => {
    const v = p.roundPts[r.num];
    return `<tr><td>Round ${r.num}</td><td>${esc(r.circuit)}</td>
      <td style="width:45%"><div class="s9-bar">${v != null ? `<i style="width:${Math.round((v / maxRound) * 100)}%;max-width:220px"></i><span>${v}</span>` : `<span class="muted-note">absent</span>`}</div></td></tr>`;
  }).join("");

  const raceRows = p.results.map(res => `
    <tr><td>R${res.round.num} · ${esc(res.round.circuit)}</td><td>${esc(res.race.kindLabel)}${res.race.split === 2 ? " (split 2)" : ""}</td>
    <td>${posBadge(res)}</td><td>${esc(res.gap)}</td><td class="num">${esc(res.best)}${res.fastest ? ' <span title="Meilleur tour de la course" style="color:#B266FF">●</span>' : ""}</td><td class="num">${res.pts}</td></tr>`).join("");

  body.innerHTML = `
    <div class="s9-fiche">
      <div class="s9-fiche-head">
        <div class="s9-fiche-rank">P${p.rank}</div>
        <div><h3 id="pilotDialogTitle">${esc(p.display)}</h3>
        <p>${esc(teamLabel(p.team))} · ${esc(p.cars.join(", "))}</p></div>
      </div>
      <div class="s9-fiche-tiles">
        <div class="s9-tile"><b>${p.pts}</b><span>Points</span></div>
        <div class="s9-tile"><b>${p.wins}</b><span>Victoires</span></div>
        <div class="s9-tile"><b>${p.podiums}</b><span>Podiums</span></div>
        <div class="s9-tile"><b>${p.starts}</b><span>Départs</span></div>
        <div class="s9-tile"><b>${esc(p.bestResult)}</b><span>Meilleur résultat${p.bestResultCount > 1 ? ` (×${p.bestResultCount})` : ""}</span></div>
        <div class="s9-tile"><b>${p.fastestLaps}</b><span>Meilleurs tours</span></div>
      </div>
      <h4>Points par manche</h4>
      <table class="s9-table"><tbody>${roundsHtml}</tbody></table>
      <p class="muted-note" style="margin-top:.5rem">Total brut ${p.rawPts} pts${joker > 0 ? ` · joker retiré : −${joker} pts (plus mauvaise manche) → ${p.pts} pts au classement` : ""}.</p>
      <h4>Course par course</h4>
      <div style="overflow:auto"><table class="s9-table"><thead><tr><th>Manche</th><th>Course</th><th>Pos.</th><th>Écart</th><th class="num">Meilleur tour</th><th class="num">Pts</th></tr></thead><tbody>${raceRows}</tbody></table></div>
    </div>`;
  hideTip();
  if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
  dlg.scrollTop = 0;
}

function setupPilotDialog() {
  const dlg = $("pilotDialog"); if (!dlg) return;
  dlg.querySelector(".s9-dialog-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (ev) => { if (ev.target === dlg) dlg.close(); });
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-pilot]");
    if (btn) { ev.preventDefault(); openPilot(btn.dataset.pilot); }
  });
}

/* ======================== Résultats des manches ======================== */
function raceTableHtml(rows) {
  let html = `<strong>Classement final</strong><br><br><div style="overflow:auto"><table class="race-table"><thead><tr><th>Nom</th><th>Prénom</th><th>Voiture</th><th>Best lap</th><th>Gap leader</th><th>Points</th></tr></thead><tbody>`;
  rows.forEach(([last, first, car, best, fastest, gap, pts], i) => {
    html += `<tr class="${podiumClass(i + 1)}"><td>${linkByKey(`${last} ${first}`, last)}</td><td>${esc(first)}</td><td>${esc(car)}</td><td class="${fastest ? "bestlap-global" : ""}">${esc(best)}</td><td>${esc(gap)}</td><td>${pts}</td></tr>`;
  });
  return html + `</tbody></table></div>`;
}

function renderRounds() {
  const ul = $("raceHistory");
  if (!ul) return;
  ul.innerHTML = "";
  ul.style.listStyle = "none";
  ul.style.padding = "0";

  S9.rounds.forEach(group => {
    const card = document.createElement("li");
    card.className = "course-box";
    card.style.marginBottom = "1.5rem";
    card.style.padding = "1.5rem";

    const header = document.createElement("div");
    header.style.cssText = "display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(148,163,184,0.2);padding-bottom:0.75rem;margin-bottom:1rem;";
    header.innerHTML = `
      <h4 style="margin:0;font-size:1.25rem;color:var(--accent-light,#9A9BFF);text-transform:uppercase;letter-spacing:1px;">🏁 ${esc(group.label)}</h4>
      <span style="color:var(--text-secondary,#A9ACCF);font-weight:600;font-size:0.9rem;">${esc(group.date)}</span>`;
    card.appendChild(header);

    const btnGroup = document.createElement("div");
    btnGroup.style.cssText = "display:flex;gap:0.5rem;flex-wrap:wrap;";
    const details = document.createElement("div");
    details.style.marginTop = "1rem";

    group.races.forEach(race => {
      const btn = document.createElement("button");
      btn.className = "race-btn";
      btn.style.cssText = "flex:1;text-align:center;font-weight:600;";
      btn.textContent = race.type;

      const box = document.createElement("div");
      box.className = "race-classification";
      box.style.cssText = "display:none;margin-top:1rem;";
      box.innerHTML = raceTableHtml(race.rows);
      details.appendChild(box);

      btn.addEventListener("click", () => {
        const opening = box.style.display === "none";
        details.querySelectorAll(".race-classification").forEach(d => (d.style.display = "none"));
        btnGroup.querySelectorAll(".race-btn").forEach(b => (b.style.borderColor = ""));
        if (opening) {
          box.style.display = "block";
          btn.style.borderColor = "var(--accent-primary,#5B5CF0)";
        }
      });
      btnGroup.appendChild(btn);
    });

    card.appendChild(btnGroup);
    card.appendChild(details);

    if (group.replay !== undefined) {
      const replay = document.createElement("div");
      replay.className = "replay-container";
      replay.style.cssText = "margin-top:20px;padding-top:15px;border-top:1px solid rgba(148,163,184,0.2);display:flex;justify-content:center;";
      replay.innerHTML = group.replay
        ? `<a class="btn-yt" href="${esc(group.replay)}" target="_blank" rel="noopener">📺 Voir la rediffusion</a>`
        : `<span class="muted-note" style="font-style:italic;">ℹ️ Rediffusion non disponible</span>`;
      card.appendChild(replay);
    }

    ul.appendChild(card);
  });
}

/* ======================== Classements finaux ======================== */
function renderPilotStandings() {
  const host = $("estacupPilotStandings");
  if (!host) return;
  let html = `<p class="muted-note" style="margin-top:0">Cliquez sur un pilote pour ouvrir sa fiche.</p><table class="table-standings"><thead><tr><th>#</th><th>Pilote</th><th>Équipe</th><th>Points (Joker inclus)</th><th>Victoires</th><th>Podiums</th><th>Départs</th></tr></thead><tbody>`;
  PILOTS.forEach(p => {
    html += `<tr class="${podiumClass(p.rank)}"><td><span class="rank-badge">${p.rank}</span></td><td class="pilot-name-cell">${pilotLink(p, p.name)}</td><td>${esc(teamLabel(p.team))}</td><td><strong>${p.pts}</strong></td><td>${p.wins}</td><td>${p.podiums}</td><td>${p.starts}</td></tr>`;
  });
  host.innerHTML = html + "</tbody></table>";
}

function renderTeamStandings() {
  const host = $("estacupTeamStandings");
  if (!host) return;
  let html = `<table class="table-standings"><thead><tr><th>#</th><th>Équipe</th><th>Pilotes</th><th>Points (Joker inclus)</th><th>Victoires (S1)</th><th>Podiums (S1)</th></tr></thead><tbody>`;
  S9.teams.forEach(([team, pts, wins, podiums], i) => {
    const rank = i + 1;
    const members = PILOTS.filter(p => p.team === team).map(p => pilotLink(p, p.short));
    html += `<tr class="${podiumClass(rank)}"><td><span class="rank-badge">${rank}</span></td><td><strong>${esc(team)}</strong></td><td>${members.join(", ")}</td><td><strong>${pts}</strong></td><td>${wins}</td><td>${podiums}</td></tr>`;
  });
  host.innerHTML = html + "</tbody></table>";
}

/* ======================== Navigation ======================== */
function setupNavigationArchive() {
  const buttons = document.querySelectorAll('.menu button[data-section]');
  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      buttons.forEach(b => b.classList.toggle("active", b === btn));
      document.querySelectorAll('.section').forEach(s => s.classList.add("hidden"));
      const target = $(`section-${btn.dataset.section}`);
      if (target) target.classList.remove("hidden");
      hideTip();
      if (btn.dataset.section === "bilan") renderChart();
    });
  });
}

function init() {
  setupNavigationArchive();
  setupPilotDialog();
  renderBilan();
  renderGrid();
  renderCars();
  renderRounds();
  renderPilotStandings();
  renderTeamStandings();
  let t;
  window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(renderChart, 150); });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
