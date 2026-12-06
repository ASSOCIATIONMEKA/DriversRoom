// estacup-s8.js — Archives Saison 8 (2024-2025) : bilan, résultats, grille, classements et fiches pilotes.
// Aucune lecture Firestore : tout vient de estacup-s8-data.js (résultats figés).
// Les classements affichés sont les classements officiels de fin de saison (S8_STANDINGS / S8_TEAM_STANDINGS).
// Règles officielles : les 2 plus mauvaises manches de chaque pilote sont retirées (absence = 0) ;
// écuries = 2 meilleurs pilotes par course, avec la composition de fin de saison.
import { S8, S8_ENTRIES, S8_UIDS, S8_STANDINGS, S8_TEAM_STANDINGS, s8Points } from "./estacup-s8-data.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const teamLabel = (t) => (String(t || "").trim() || "—");
const podiumClass = (rank) => (rank <= 3 ? `podium-${rank}` : "");
const capWord = (w) => w.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const joinNames = (list) => list.length <= 1 ? list.join("") : `${list.slice(0, -1).join(", ")} et ${list[list.length - 1]}`;
const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;

// Couleurs des séries du graphique (ordre fixe, palette validée sur le fond du site).
const SERIES = ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b"];

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const monthYear = (ddmmyyyy) => { const [, mm, yy] = String(ddmmyyyy).split("/"); return `${MONTHS[Number(mm) - 1]} ${yy}`; };

/* ======================== Modèle ======================== */
const ENTRY = new Map(S8_ENTRIES.map(([l, f, num, team]) => [`${l}|${f}`, { num, team }]));

const ROUNDS = S8.rounds.map(r => ({
  ...r,
  races: r.races.map(race => ({
    split: race.split,
    rows: race.rows.map(([last, first, team, pen, fastest, pole], i) => {
      const pos = i + 1;
      return { key: `${last}|${first}`, last, first, team, pen: !!pen, fastest: !!fastest, pole: !!pole, pos, pts: s8Points(race.split, pos, fastest, pole) };
    })
  }))
})).sort((a, b) => a.num - b.num);

const ALL_RACES = ROUNDS.flatMap(round => round.races.map(race => ({ round, race })));
const S1_RACES = ALL_RACES.filter(x => x.race.split === 1);
const splitLabel = (race, round) => (round.races.length > 1 ? `Split ${race.split}` : "Course");

const byKey = new Map();
for (const { round, race } of ALL_RACES) {
  for (const row of race.rows) {
    if (!byKey.has(row.key)) byKey.set(row.key, { key: row.key, last: row.last, first: row.first, results: [] });
    byKey.get(row.key).results.push({ round, race, ...row });
  }
}
// Écurie de fin de saison (classement officiel des écuries).
const FINAL_TEAM = new Map();
S8_TEAM_STANDINGS.forEach(([team, , , members]) => members.forEach(k => FINAL_TEAM.set(k, team)));
const OFFICIAL = new Map(S8_STANDINGS.map(([k, pts, wins], i) => [k, { pts, wins, order: i }]));
const DROPS = 2;

const PILOTS = [...byKey.values()].map(p => {
  const s1 = p.results.filter(r => r.race.split === 1);
  const teams = [...new Set(p.results.map(r => r.team).filter(Boolean))];
  const bestS1 = s1.length ? Math.min(...s1.map(r => r.pos)) : null;
  const s2 = p.results.filter(r => r.race.split === 2).map(r => r.pos);
  const roundPts = {};
  p.results.forEach(r => { roundPts[r.round.num] = (roundPts[r.round.num] || 0) + r.pts; });
  const raw = p.results.reduce((s, r) => s + r.pts, 0);
  // Les 2 plus mauvaises manches (une absence compte 0) sont retirées.
  const dropped = ROUNDS.map(r => ({ round: r, v: roundPts[r.num] || 0, absent: roundPts[r.num] == null }))
    .sort((a, b) => a.v - b.v || (b.absent - a.absent) || b.round.num - a.round.num).slice(0, DROPS);
  const ruleTotal = raw - dropped.reduce((s, d) => s + d.v, 0);
  const off = OFFICIAL.get(p.key);
  const pts = off ? off.pts : ruleTotal;
  return {
    ...p,
    display: `${p.first} ${capWord(p.last)}`,
    short: capWord(p.last),
    num: ENTRY.get(p.key)?.num ?? null,
    uid: S8_UIDS[p.key] || null,
    teams,
    team: FINAL_TEAM.get(p.key) || "",
    raw, dropped, ruleTotal, adjust: pts - ruleTotal,
    order: off ? off.order : 999,
    pts,
    wins: s1.filter(r => r.pos === 1).length,
    podiums: s1.filter(r => r.pos <= 3).length,
    poles: p.results.filter(r => r.pole && r.race.split === 1).length,
    fastestLaps: p.results.filter(r => r.fastest && r.race.split === 1).length,
    penalties: p.results.filter(r => r.pen).length,
    starts: p.results.length,
    s1Starts: s1.length,
    roundPts,
    bestResult: bestS1 != null ? `P${bestS1}` : (s2.length ? `P${Math.min(...s2)} (split 2)` : "—"),
    bestResultCount: bestS1 != null ? s1.filter(r => r.pos === bestS1).length : 0
  };
}).sort((a, b) => a.order - b.order || b.pts - a.pts || a.display.localeCompare(b.display));
PILOTS.forEach((p, i) => { p.rank = i + 1; });
const byName = new Map(PILOTS.map(p => [p.key, p]));

// Écuries : classement officiel ; victoires et podiums recomptés depuis les résultats (split 1) de leurs pilotes.
const TEAMS = S8_TEAM_STANDINGS.map(([team, pts, , members]) => {
  const mem = members.map(k => byName.get(k)).filter(Boolean);
  return {
    team, pts, members: new Set(members),
    wins: mem.reduce((s, p) => s + p.wins, 0),
    podiums: mem.reduce((s, p) => s + p.podiums, 0)
  };
});

const pilotLink = (p, label) => p
  ? `<button type="button" class="s9-link" data-pilot="${esc(p.key)}">${esc(label ?? p.display)}</button>`
  : esc(label ?? "");
const linkByKey = (key, label) => pilotLink(byName.get(key), label);
const teamMembers = (t) => PILOTS.filter(p => t.members.has(p.key));

/* ======================== Tooltip ======================== */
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

/* ======================== Bilan ======================== */
function topBy(list, val) {
  const max = Math.max(...list.map(val));
  return { max, who: list.filter(x => val(x) === max) };
}

function renderBilan() {
  const host = $("s9Bilan"); if (!host) return;
  const [p1, p2, p3] = PILOTS;
  const [t1, t2, t3] = TEAMS;
  const winners = new Set(S1_RACES.map(x => x.race.rows[0].key));
  const first = ROUNDS[0], last = ROUNDS[ROUNDS.length - 1];
  const splitRounds = ROUNDS.filter(r => r.races.length > 1).length;

  const intro = `D'${esc(first.circuit)} à ${esc(last.circuit)}, entre ${monthYear(first.date)} et ${monthYear(last.date)}, la Saison 8 de l'ESTACUP s'est courue en Porsche 911 GT3 Cup (992) sur
    ${ROUNDS.length} manches (après un prologue au Paul Ricard), dont ${splitRounds} disputées en deux splits tant les inscrits étaient nombreux. Elle a réuni <strong>${PILOTS.length} pilotes</strong> et <strong>${TEAMS.length} écuries</strong>.
    ${pilotLink(p1)} remporte le titre avec ${p1.pts} points et ${plural(p1.wins, "victoire", "victoires")}, devant ${pilotLink(p2)} et ${pilotLink(p3)}.
    Chez les écuries, <strong>${esc(t1.team)}</strong> s'impose devant ${esc(t2.team)}. ${winners.size} pilotes différents ont gagné en split 1.`;

  const step = (cls, rank, nameHtml, pts) => `
    <div class="s9-step ${cls}"><div class="s9-step-name">${nameHtml}</div><div class="s9-step-pts">${pts} pts</div><div class="s9-step-block">${rank}</div></div>`;

  host.innerHTML = `
    <p class="s9-lead">${intro}</p>
    <div class="s9-champs">
      <article class="s9-champ">
        <p class="s9-champ-kicker">🏆 Champion pilotes</p>
        <p class="s9-champ-name">${pilotLink(p1)}</p>
        <p class="s9-champ-sub">${p1.num != null ? `#${p1.num} · ` : ""}${esc(teamLabel(p1.team))}</p>
        <div class="s9-champ-stats">
          <div><b>${p1.pts}</b><span>Points</span></div>
          <div><b>${p1.wins}</b><span>Victoires</span></div>
          <div><b>${p1.podiums}</b><span>Podiums</span></div>
          <div><b>${p1.poles}</b><span>Poles</span></div>
          <div><b>${p1.starts}</b><span>Départs</span></div>
        </div>
      </article>
      <article class="s9-champ">
        <p class="s9-champ-kicker">🏆 Champion écuries</p>
        <p class="s9-champ-name">${esc(t1.team)}</p>
        <p class="s9-champ-sub">${joinNames(teamMembers(t1).map(p => pilotLink(p)))}</p>
        <div class="s9-champ-stats">
          <div><b>${t1.pts}</b><span>Points</span></div>
          <div><b>${t1.wins}</b><span>Victoires</span></div>
          <div><b>${t1.podiums}</b><span>Podiums</span></div>
        </div>
      </article>
    </div>
    <div class="s9-podiums">
      <div class="s9-podium"><h4>Podium final pilotes</h4><div class="s9-steps">
        ${step("p2", 2, pilotLink(p2), p2.pts)}${step("p1", 1, pilotLink(p1), p1.pts)}${step("p3", 3, pilotLink(p3), p3.pts)}
      </div></div>
      <div class="s9-podium"><h4>Podium final écuries</h4><div class="s9-steps">
        ${step("p2", 2, esc(t2.team), t2.pts)}${step("p1", 1, esc(t1.team), t1.pts)}${step("p3", 3, esc(t3.team), t3.pts)}
      </div></div>
    </div>
    <div class="s9-tiles">
      <div class="s9-tile"><b>${ROUNDS.length}</b><span>Manches</span></div>
      <div class="s9-tile"><b>${ALL_RACES.length}</b><span>Courses (splits)</span></div>
      <div class="s9-tile"><b>${PILOTS.length}</b><span>Pilotes</span></div>
      <div class="s9-tile"><b>${TEAMS.length}</b><span>Écuries</span></div>
      <div class="s9-tile"><b>${winners.size}</b><span>Vainqueurs différents</span></div>
      <div class="s9-tile"><b>${Math.max(...ALL_RACES.map(x => x.race.rows.length))}</b><span>Record de partants</span></div>
    </div>

    <h3 class="s9-h">Règlement et format</h3>
    <div class="s9-records">${formatHtml()}</div>

    <h3 class="s9-h">Records et faits marquants</h3>
    <div class="s9-records">${recordsHtml()}</div>

    <h3 class="s9-h">Palmarès des manches</h3>
    ${palmaresHtml()}

    <h3 class="s9-h">Évolution du championnat <small>Top 5 · points cumulés manche par manche</small></h3>
    <div class="s9-chart-card">
      <ul class="s9-legend" id="s9ChartLegend"></ul>
      <div class="s9-chart" id="s9Chart"></div>
      <p class="s9-chart-note">Points bruts cumulés, bonus de pole et de meilleur tour compris, avant le retrait des 2 plus mauvaises manches (d'où l'écart avec le total final). Survolez le graphique pour le détail de chaque manche.</p>
      <details class="s9-table-toggle"><summary>Voir les données en tableau</summary><div id="s9ChartTable" style="overflow:auto;margin-top:.6rem"></div></details>
    </div>`;
  renderChart();
}

// Règlement : annonces Discord de début de saison et du changement de format (avant le Round 3).
function formatHtml() {
  const card = (label, value, text) => `
    <article class="s9-record"><p class="s9-record-label">${label}</p><p class="s9-record-value" style="font-size:1.25rem">${value}</p>
    <p class="s9-record-note">${text}</p></article>`;
  return [
    card("Voiture", "Porsche 911 GT3 Cup (992)", "Monotype pour toute la saison. Prologue le 24/09/2024 au Paul Ricard, hors championnat, puis 8 manches le mardi soir."),
    card("Format de course", "Qualifs 15 min · course 30 min + 1 tour", "Une seule course par manche."),
    card("Splits (dès le Round 3)", "2 splits", "Préqualifications les samedi, dimanche et lundi précédents : les 25 meilleurs en split 1 (21h30), les autres en split 2 (20h30). Un seul et même championnat."),
    card("Barème", "Split 1 : 46 → 1 pt · Split 2 : 10 → 1 pt", "Bonus : +2 pour la pole, +1 pour le meilleur tour. Les Rounds 1 et 2 ont été recalculés avec le barème du split 1."),
    card("Classement pilotes", "2 manches retirées", "Au classement final, les 2 plus mauvaises manches de chaque pilote sont retirées (une absence compte 0)."),
    card("Classement écuries", "3 pilotes · 2 qui comptent", "Écuries de 3 pilotes : à chaque course, seuls les 2 meilleurs résultats comptent pour l'écurie.")
  ].join("");
}

function recordsHtml() {
  const card = (label, value, whoHtml, note = "") => `
    <article class="s9-record"><p class="s9-record-label">${label}</p><p class="s9-record-value">${value}</p>
    <p class="s9-record-who">${whoHtml}</p>${note ? `<p class="s9-record-note">${note}</p>` : ""}</article>`;
  const names = (arr) => joinNames(arr.map(p => pilotLink(p)));
  const w = topBy(PILOTS, p => p.wins);
  const pod = topBy(PILOTS, p => p.podiums);
  const pol = topBy(PILOTS, p => p.poles);
  const fl = topBy(PILOTS, p => p.fastestLaps);

  // Grand chelem : pole + victoire + meilleur tour dans la même course (split 1).
  const slams = S1_RACES.filter(x => { const w0 = x.race.rows[0]; return w0.pole && w0.fastest; })
    .map(x => ({ key: x.race.rows[0].key, round: x.round }));
  const slamCount = new Map();
  slams.forEach(s => slamCount.set(s.key, (slamCount.get(s.key) || 0) + 1));
  const slamHtml = slams.length
    ? joinNames([...slamCount.entries()].map(([k, n]) => `${linkByKey(k)}${n > 1 ? ` (×${n})` : ""}`))
    : "Aucun";
  const slamNote = slams.map(s => `R${s.round.num} ${esc(s.round.circuit)}`).join(" · ");

  // Régularité : dans les points à chaque départ, avec le plus de départs.
  const always = PILOTS.filter(p => p.results.every(r => r.pts > 0));
  const regMax = Math.max(...always.map(p => p.starts));
  const reg = always.filter(p => p.starts === regMax);
  const clean = ALL_RACES.filter(x => x.race.rows.every(r => !r.pen));

  return [
    card("Le plus de victoires", plural(w.max, "victoire", "victoires"), names(w.who), "Courses du split 1."),
    card("Le plus de podiums", plural(pod.max, "podium", "podiums"), names(pod.who)),
    card("Le plus de poles", plural(pol.max, "pole", "poles"), names(pol.who)),
    card("Le plus de meilleurs tours", plural(fl.max, "meilleur tour", "meilleurs tours"), names(fl.who)),
    card("Grand chelem", plural(slams.length, "fois", "fois"), slamHtml, `Pole, victoire et meilleur tour dans la même course : ${slamNote || "—"}.`),
    card("Le plus régulier", `${regMax}/${regMax}<span style="font-size:1rem"> courses dans les points</span>`, names(reg),
      `${always.length} pilotes ont marqué à chaque départ.${clean.length ? ` Course la plus propre : ${clean.map(x => `${esc(x.round.circuit)}`).join(", ")}, sans aucune pénalité.` : ""}`)
  ].join("");
}

function palmaresHtml() {
  let html = `<div style="overflow:auto"><table class="s9-table"><thead><tr><th>Manche</th><th>Circuit</th><th>Date</th><th>Vainqueur</th><th>Pole</th><th>Meilleur tour</th><th>Vainqueur split 2</th></tr></thead><tbody>`;
  for (const r of ROUNDS) {
    const s1 = r.races.find(x => x.split === 1), s2 = r.races.find(x => x.split === 2);
    const pole = s1.rows.find(x => x.pole), fl = s1.rows.find(x => x.fastest);
    html += `<tr><td>Round ${r.num}</td><td><strong>${esc(r.circuit)}</strong> <span class="muted-note">${esc(r.country)}</span></td><td>${esc(r.date)}</td>
      <td>🏆 ${linkByKey(s1.rows[0].key)}</td><td>${pole ? linkByKey(pole.key) : "—"}</td><td>${fl ? linkByKey(fl.key) : "—"}</td>
      <td>${s2 ? linkByKey(s2.rows[0].key) : '<span class="muted-note">—</span>'}</td></tr>`;
  }
  return html + `</tbody></table></div>`;
}

/* ======================== Graphique d'évolution ======================== */
function renderChart() {
  const host = $("s9Chart"); if (!host) return;
  const series = PILOTS.slice(0, 5).map((p, i) => {
    let c = 0;
    return { p, color: SERIES[i], vals: ROUNDS.map(r => (c += p.roundPts[r.num] || 0)) };
  });
  $("s9ChartLegend").innerHTML = series.map(s => `<li><i style="background:${s.color}"></i>${pilotLink(s.p)}</li>`).join("");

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
    s.vals.forEach((v, i) => { svg += `<circle class="s9-dot" data-i="${i}" data-s="${si}" cx="${x(i)}" cy="${y(v)}" r="4" fill="${s.color}" stroke="#12142E" stroke-width="2"/>`; });
  });
  if (!narrow) {
    const ends = series.map(s => ({ s, v: s.vals[n - 1], yy: y(s.vals[n - 1]) })).sort((a, b) => a.yy - b.yy);
    for (let i = 1; i < ends.length; i++) if (ends[i].yy - ends[i - 1].yy < 16) ends[i].yy = ends[i - 1].yy + 16;
    ends.forEach(e => {
      svg += `<line x1="${x(n - 1) + 6}" x2="${x(n - 1) + 14}" y1="${y(e.v)}" y2="${e.yy}" stroke="${e.s.color}" stroke-width="2"/>`;
      svg += `<text x="${x(n - 1) + 18}" y="${e.yy + 4}" font-size="12" fill="#F4F4FB">${esc(e.s.p.short)} <tspan fill="#A9ACCF">${e.v}</tspan></text>`;
    });
  }
  svg += `<rect id="s9Hit" x="${m.l - 10}" y="${m.t}" width="${iw + 20}" height="${ih}" fill="transparent" style="cursor:crosshair"/></svg>`;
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

  const tbl = $("s9ChartTable");
  if (tbl) {
    tbl.innerHTML = `<table class="s9-table"><thead><tr><th>Pilote</th>${ROUNDS.map(r => `<th class="num">R${r.num}</th>`).join("")}</tr></thead><tbody>` +
      series.map(s => `<tr><td>${pilotLink(s.p)}</td>${s.vals.map(v => `<td class="num">${v}</td>`).join("")}</tr>`).join("") + `</tbody></table>`;
  }
}

/* ======================== Grille des résultats ======================== */
function cellClass(res) {
  if (!res) return "c-none";
  const cls = [];
  if (res.race.split === 1 && res.pos <= 3) cls.push(`c-p${res.pos}`);
  else cls.push(res.pts > 0 ? "c-pts" : "c-zero");
  if (res.race.split === 2) cls.push("c-s2");
  if (res.fastest) cls.push("c-fl");
  return cls.join(" ");
}
const resultOf = (p, round) => p.results.find(r => r.round.num === round.num);

function renderGrid() {
  const host = $("s9Grid"); if (!host) return;
  const key = `
    <ul class="s9-grid-key">
      <li><span class="s9-cell c-p1">1</span>Victoire</li>
      <li><span class="s9-cell c-p2">2</span>2e</li>
      <li><span class="s9-cell c-p3">3</span>3e</li>
      <li><span class="s9-cell c-pts">7</span>Dans les points</li>
      <li><span class="s9-cell c-zero">27</span>Hors points</li>
      <li><span class="s9-cell c-pts c-s2">4</span>Split 2</li>
      <li><span class="s9-cell c-pts c-fl">5</span>Meilleur tour</li>
      <li><span class="s9-cell c-none">·</span>Absent</li>
    </ul>`;
  let html = `<div class="s9-grid-wrap"><table class="s9-grid"><thead><tr><th></th><th class="s9-grid-name">Pilote</th>`;
  ROUNDS.forEach(r => { html += `<th title="${esc(r.date)}">R${r.num}<br><span style="font-weight:400;text-transform:none">${esc(r.circuit)}</span></th>`; });
  html += `<th>Pts</th></tr></thead><tbody>`;
  for (const p of PILOTS) {
    html += `<tr><td class="s9-grid-rank">${p.rank}</td><td class="s9-grid-name">${pilotLink(p, `${p.last} ${p.first}`)}</td>`;
    ROUNDS.forEach((r, ri) => {
      const res = resultOf(p, r);
      html += `<td class="s9-cell ${cellClass(res)}" data-p="${esc(p.key)}" data-r="${ri}">${res ? res.pos : "·"}</td>`;
    });
    html += `<td class="s9-grid-total">${p.pts}</td></tr>`;
  }
  host.innerHTML = key + html + `</tbody></table></div>`;

  const table = host.querySelector(".s9-grid");
  table.addEventListener("mouseover", (ev) => {
    const td = ev.target.closest("td.s9-cell");
    if (!td) { hideTip(); return; }
    const p = byName.get(td.dataset.p); const r = ROUNDS[Number(td.dataset.r)];
    const res = resultOf(p, r);
    const extras = res ? [res.pole ? "pole (+2)" : "", res.fastest ? "meilleur tour (+1)" : "", res.pen ? "⚠️ pénalité" : ""].filter(Boolean).join(" · ") : "";
    const body = res
      ? `<div style="margin-top:.3rem"><strong>P${res.pos}</strong>${r.races.length > 1 ? ` · split ${res.race.split}` : ""} · ${res.pts} pts</div>${extras ? `<div style="color:#A9ACCF">${extras}</div>` : ""}`
      : `<div style="margin-top:.3rem;color:#A9ACCF">Absent</div>`;
    const rect = td.getBoundingClientRect();
    showTip(`<div class="tt-title">${esc(p.display)}</div><div>Round ${r.num} · ${esc(r.circuit)}</div>` + body, rect.right, rect.bottom);
  });
  table.addEventListener("mouseleave", hideTip);
}

/* ======================== Résultats des manches ======================== */
function bonusHtml(row) {
  const b = [];
  if (row.pole) b.push('<span title="Pole position (+2)" style="color:#FFB020;font-weight:700">POLE</span>');
  if (row.fastest) b.push('<span title="Meilleur tour (+1)" style="color:#B266FF">● MT</span>');
  return b.join(" ");
}
function raceTableHtml(race) {
  let html = `<div style="overflow:auto"><table class="race-table"><thead><tr><th>Pos.</th><th>Pilote</th><th>Écurie</th><th>Bonus</th><th>Pénalité</th><th>Points</th></tr></thead><tbody>`;
  race.rows.forEach(row => {
    html += `<tr class="${race.split === 1 ? podiumClass(row.pos) : ""}"><td>${row.pos}</td><td>${linkByKey(row.key, `${row.last} ${row.first}`)}</td><td>${esc(teamLabel(row.team))}</td>
      <td>${bonusHtml(row)}</td><td>${row.pen ? '<span title="Pénalité">⚠️</span>' : ""}</td><td><strong>${row.pts}</strong></td></tr>`;
  });
  return html + `</tbody></table></div>`;
}

function renderRounds() {
  const ul = $("raceHistory"); if (!ul) return;
  ul.innerHTML = ""; ul.style.listStyle = "none"; ul.style.padding = "0";
  [...ROUNDS].reverse().forEach(round => {
    const card = document.createElement("li");
    card.className = "course-box";
    card.style.cssText = "margin-bottom:1.5rem;padding:1.5rem;";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(148,163,184,0.2);padding-bottom:0.75rem;margin-bottom:1rem;">
        <h4 style="margin:0;font-size:1.25rem;color:var(--accent-light,#9A9BFF);text-transform:uppercase;letter-spacing:1px;">🏁 Round ${round.num} - ${esc(round.circuit)}</h4>
        <span style="color:var(--text-secondary,#A9ACCF);font-weight:600;font-size:0.9rem;">${esc(round.date)}</span>
      </div>`;
    const btnGroup = document.createElement("div");
    btnGroup.style.cssText = "display:flex;gap:0.5rem;flex-wrap:wrap;";
    const details = document.createElement("div");
    details.style.marginTop = "1rem";
    round.races.forEach(race => {
      const btn = document.createElement("button");
      btn.className = "race-btn";
      btn.style.cssText = "flex:1;text-align:center;font-weight:600;";
      btn.textContent = `${splitLabel(race, round)} · ${race.rows.length} pilotes`;
      const box = document.createElement("div");
      box.className = "race-classification";
      box.style.cssText = "display:none;margin-top:1rem;";
      box.innerHTML = raceTableHtml(race);
      details.appendChild(box);
      btn.addEventListener("click", () => {
        const opening = box.style.display === "none";
        details.querySelectorAll(".race-classification").forEach(d => (d.style.display = "none"));
        btnGroup.querySelectorAll(".race-btn").forEach(b => (b.style.borderColor = ""));
        if (opening) { box.style.display = "block"; btn.style.borderColor = "var(--accent-primary,#5B5CF0)"; }
      });
      btnGroup.appendChild(btn);
    });
    card.appendChild(btnGroup);
    card.appendChild(details);
    ul.appendChild(card);
  });
}

/* ======================== Classements ======================== */
function renderPilotStandings() {
  const host = $("estacupPilotStandings"); if (!host) return;
  let html = `<p class="muted-note" style="margin-top:0">Classement officiel : les 2 plus mauvaises manches de chaque pilote sont retirées (une absence compte 0). Cliquez sur un pilote pour ouvrir sa fiche et voir le détail. Victoires, podiums et poles comptés en split 1.</p>
    <div style="overflow:auto"><table class="table-standings"><thead><tr><th>#</th><th>Pilote</th><th>N°</th><th>Écurie</th><th>Points</th><th>Victoires</th><th>Podiums</th><th>Poles</th><th>Départs</th></tr></thead><tbody>`;
  PILOTS.forEach(p => {
    html += `<tr class="${podiumClass(p.rank)}"><td><span class="rank-badge">${p.rank}</span></td><td class="pilot-name-cell">${pilotLink(p, `${p.last} ${p.first}`)}</td>
      <td>${p.num != null ? p.num : "—"}</td><td>${esc(teamLabel(p.team))}</td><td><strong>${p.pts}</strong></td><td>${p.wins}</td><td>${p.podiums}</td><td>${p.poles}</td><td>${p.starts}</td></tr>`;
  });
  host.innerHTML = html + "</tbody></table></div>";
}

function renderTeamStandings() {
  const host = $("estacupTeamStandings"); if (!host) return;
  let html = `<p class="muted-note" style="margin-top:0">Classement officiel : à chaque course, seuls les 2 meilleurs pilotes de l'écurie marquent des points pour elle (composition de fin de saison).</p>
    <div style="overflow:auto"><table class="table-standings"><thead><tr><th>#</th><th>Écurie</th><th>Pilotes</th><th>Points</th><th>Victoires (S1)</th><th>Podiums (S1)</th></tr></thead><tbody>`;
  TEAMS.forEach((t, i) => {
    const rank = i + 1;
    html += `<tr class="${podiumClass(rank)}"><td><span class="rank-badge">${rank}</span></td><td><strong>${esc(t.team)}</strong></td>
      <td>${teamMembers(t).map(p => pilotLink(p, p.short)).join(", ")}</td><td><strong>${t.pts}</strong></td><td>${t.wins}</td><td>${t.podiums}</td></tr>`;
  });
  host.innerHTML = html + "</tbody></table></div>";
}

/* ======================== Fiche pilote ======================== */
function posBadge(res) {
  const bg = res.race.split === 1 && res.pos <= 3 ? ["#FFB020", "#C9CCE0", "#CD8A55"][res.pos - 1] : null;
  return bg ? `<span class="s9-pos" style="background:${bg};color:#0A0B1E">P${res.pos}</span>` : `<span class="s9-pos" style="background:#1C1E45">P${res.pos}</span>`;
}

function openPilot(key) {
  const p = byName.get(key); if (!p) return;
  const dlg = $("pilotDialog"); const body = $("pilotDialogBody");
  const maxRound = Math.max(1, ...ROUNDS.map(r => p.roundPts[r.num] || 0));
  const roundsHtml = ROUNDS.map(r => {
    const v = p.roundPts[r.num];
    return `<tr><td>Round ${r.num}</td><td>${esc(r.circuit)}</td>
      <td style="width:45%"><div class="s9-bar">${v != null ? `<i style="width:${Math.round((v / maxRound) * 100)}%;max-width:220px"></i><span>${v}</span>` : `<span class="muted-note">absent</span>`}</div></td></tr>`;
  }).join("");
  const raceRows = p.results.map(res => `
    <tr><td>R${res.round.num} · ${esc(res.round.circuit)}</td><td>${splitLabel(res.race, res.round)}</td><td>${posBadge(res)}</td>
    <td>${esc(teamLabel(res.team))}</td><td>${bonusHtml(res)} ${res.pen ? '<span title="Pénalité">⚠️</span>' : ""}</td><td class="num">${res.pts}</td></tr>`).join("");

  body.innerHTML = `
    <div class="s9-fiche">
      <div class="s9-fiche-head">
        <div class="s9-fiche-rank">P${p.rank}</div>
        <div><h3 id="pilotDialogTitle">${esc(p.display)}</h3>
        <p>${p.num != null ? `#${p.num} · ` : ""}${esc(p.team || p.teams.join(", ") || "Sans écurie")}${p.uid ? ' · <span style="color:var(--accent-light)">✓ Compte MEKA relié</span>' : ""}</p></div>
      </div>
      <div class="s9-fiche-tiles">
        <div class="s9-tile"><b>${p.pts}</b><span>Points</span></div>
        <div class="s9-tile"><b>${p.wins}</b><span>Victoires</span></div>
        <div class="s9-tile"><b>${p.podiums}</b><span>Podiums</span></div>
        <div class="s9-tile"><b>${p.poles}</b><span>Poles</span></div>
        <div class="s9-tile"><b>${p.fastestLaps}</b><span>Meilleurs tours</span></div>
        <div class="s9-tile"><b>${p.starts}</b><span>Départs</span></div>
        <div class="s9-tile"><b>${esc(p.bestResult)}</b><span>Meilleur résultat${p.bestResultCount > 1 ? ` (×${p.bestResultCount})` : ""}</span></div>
      </div>
      <h4>Points par manche</h4>
      <table class="s9-table"><tbody>${roundsHtml}</tbody></table>
      <p class="muted-note" style="margin:.5rem 0 0">Total brut <strong>${p.raw}</strong>
        − ${p.dropped.map(d => `${d.v} (R${d.round.num}${d.absent ? ", absent" : ""})`).join(" − ")} pour les 2 plus mauvaises manches
        = <strong>${p.ruleTotal}</strong>${p.adjust ? ` · ajustement officiel ${p.adjust > 0 ? "+" : ""}${p.adjust}` : ""}
        → <strong>${p.pts} pts</strong> au classement final.</p>
      <h4>Course par course</h4>
      <div style="overflow:auto"><table class="s9-table"><thead><tr><th>Manche</th><th>Course</th><th>Pos.</th><th>Écurie</th><th>Bonus</th><th class="num">Pts</th></tr></thead><tbody>${raceRows}</tbody></table></div>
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

/* ======================== Navigation ======================== */
function setupNavigation() {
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
  setupNavigation();
  setupPilotDialog();
  renderBilan();
  renderGrid();
  renderRounds();
  renderPilotStandings();
  renderTeamStandings();
  let t;
  window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(renderChart, 150); });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
