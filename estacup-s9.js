// estacup-s9.js — Archives Saison 9 : résultats et classements FIGÉS.
// Plus aucune lecture Firestore : tout vient de estacup-s9-data.js (instantané définitif).
import { S9 } from "./estacup-s9-data.js";

const $ = (id) => document.getElementById(id);

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}
const teamLabel = (t) => (String(t || "").trim() || "—");
const podiumClass = (rank) => (rank <= 3 ? `podium-${rank}` : "");

/* ======================== Résultats des manches ======================== */
function raceTableHtml(rows) {
  let html = `<strong>Classement final</strong><br><br><div style="overflow:auto"><table class="race-table"><thead><tr><th>Nom</th><th>Prénom</th><th>Voiture</th><th>Best lap</th><th>Gap leader</th><th>Points</th></tr></thead><tbody>`;
  rows.forEach(([last, first, car, best, fastest, gap, pts], i) => {
    html += `<tr class="${podiumClass(i + 1)}"><td>${escapeHtml(last)}</td><td>${escapeHtml(first)}</td><td>${escapeHtml(car)}</td><td class="${fastest ? "bestlap-global" : ""}">${escapeHtml(best)}</td><td>${escapeHtml(gap)}</td><td>${pts}</td></tr>`;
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
      <h4 style="margin:0;font-size:1.25rem;color:var(--accent-light,#9A9BFF);text-transform:uppercase;letter-spacing:1px;">🏁 ${escapeHtml(group.label)}</h4>
      <span style="color:var(--text-secondary,#A9ACCF);font-weight:600;font-size:0.9rem;">${escapeHtml(group.date)}</span>`;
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
        ? `<a class="btn-yt" href="${escapeHtml(group.replay)}" target="_blank" rel="noopener">📺 Voir la rediffusion</a>`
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
  let html = `<table class="table-standings"><thead><tr><th>#</th><th>Pilote</th><th>Équipe</th><th>Points (Joker inclus)</th><th>Victoires</th><th>Podiums</th><th>Départs</th></tr></thead><tbody>`;
  S9.pilots.forEach(([name, team, pts, wins, podiums, starts], i) => {
    const rank = i + 1;
    html += `<tr class="${podiumClass(rank)}"><td><span class="rank-badge">${rank}</span></td><td class="pilot-name-cell">${escapeHtml(name)}</td><td>${escapeHtml(teamLabel(team))}</td><td><strong>${pts}</strong></td><td>${wins}</td><td>${podiums}</td><td>${starts}</td></tr>`;
  });
  host.innerHTML = html + "</tbody></table>";
}

function renderTeamStandings() {
  const host = $("estacupTeamStandings");
  if (!host) return;
  let html = `<table class="table-standings"><thead><tr><th>#</th><th>Équipe</th><th>Points (Joker inclus)</th><th>Victoires (S1)</th><th>Podiums (S1)</th></tr></thead><tbody>`;
  S9.teams.forEach(([team, pts, wins, podiums], i) => {
    const rank = i + 1;
    html += `<tr class="${podiumClass(rank)}"><td><span class="rank-badge">${rank}</span></td><td><strong>${escapeHtml(team)}</strong></td><td><strong>${pts}</strong></td><td>${wins}</td><td>${podiums}</td></tr>`;
  });
  host.innerHTML = html + "</tbody></table>";
}

/* ======================== Navigation ======================== */
function setupNavigationArchive() {
  document.querySelectorAll('.menu button[data-section]').forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll('.section').forEach(s => s.classList.add("hidden"));
      const target = $(`section-${btn.dataset.section}`);
      if (target) target.classList.remove("hidden");
    });
  });
}

function init() {
  setupNavigationArchive();
  renderRounds();
  renderPilotStandings();
  renderTeamStandings();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
