import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, where, writeBatch, deleteField } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { shiftMRatingBase } from "./mrating.js";

// 🔧 Config Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDJ7uhvc31nyRB4bh9bVtkagaUksXG1fOo",
  authDomain: "estacupbymeka.firebaseapp.com",
  projectId: "estacupbymeka",
  storageBucket: "estacupbymeka.firebasestorage.app",
  messagingSenderId: "1065406380441",
  appId: "1:1065406380441:web:55005f7d29290040c13b08"
};

// 🛡️ Sécurité de double initialisation
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

const $ = (id) => document.getElementById(id);
let currentUser = null;

// Neutralise le HTML dans les textes saisis par les membres (noms, emails...) avant affichage
const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function showMsg(text, type = "success") {
  const box = $("msgBox");
  box.textContent = text;
  box.className = `msg-box msg-${type}`;
  box.classList.remove("hidden");
  
  setTimeout(() => {
    box.classList.add("hidden");
  }, 4000);
}

// 🎨 Fonction pour générer le style du menu déroulant selon la licence
function getLicenseStyle(license) {
  if (license === "Pro") {
    return "background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid #ef4444; font-weight: 600;";
  } else if (license === "Challenger") {
    return "background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid #f59e0b; font-weight: 600;";
  } else {
    return "background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid #10b981; font-weight: 600;";
  }
}

// 🔐 SÉCURITÉ
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  try {
    const userDoc = await getDoc(doc(db, "users", user.uid));
    const userData = userDoc.exists() ? userDoc.data() : null;

    if (!userData || userData.admin !== true) {
      console.warn("Accès refusé : vous n'êtes pas administrateur.");
      window.location.href = "index.html";
      return;
    }
    currentUser = user;
    await loadAllUsers();
  } catch (err) {
    console.error("Erreur de vérification des droits :", err);
    window.location.href = "index.html";
  }
});

// 🔒 Migration (automatique, une fois) : déplace email et date de naissance
// des profils publics (users) vers les documents privés (users_private)
const PRIVATE_KEYS = ["email", "dob", "birthDate", "birthday", "dateNaissance", "naissance"];
let migrationDone = false;

async function migratePrivateData(usersSnap) {
  if (migrationDone) return;
  migrationDone = true;
  const todo = usersSnap.docs.filter(d => PRIVATE_KEYS.some(k => d.data()[k] !== undefined));
  if (!todo.length) return;

  for (let i = 0; i < todo.length; i += 200) { // 2 écritures par membre, max 500 par batch
    const batch = writeBatch(db);
    todo.slice(i, i + 200).forEach(d => {
      const data = d.data();
      const priv = {};
      if (data.email) priv.email = data.email;
      const dob = data.dob || data.birthDate || data.birthday || data.dateNaissance || data.naissance;
      if (dob) priv.dob = dob;
      if (Object.keys(priv).length) batch.set(doc(db, "users_private", d.id), priv, { merge: true });

      const cleanup = {};
      PRIVATE_KEYS.forEach(k => { if (data[k] !== undefined) cleanup[k] = deleteField(); });
      batch.update(doc(db, "users", d.id), cleanup);
    });
    await batch.commit();
  }
  showMsg(`🔒 Données privées sécurisées pour ${todo.length} membre(s).`);
}

// 👥 Chargement de tous les utilisateurs
async function loadAllUsers() {
  try {
    let querySnapshot = await getDocs(collection(db, "users"));
    if (!migrationDone) {
      try {
        await migratePrivateData(querySnapshot);
        querySnapshot = await getDocs(collection(db, "users"));
      } catch (migErr) {
        console.error("Migration des données privées impossible :", migErr);
      }
    }

    // Données privées (email) : lisibles uniquement par les admins
    const privById = new Map();
    try {
      const privSnap = await getDocs(collection(db, "users_private"));
      privSnap.forEach(d => privById.set(d.id, d.data() || {}));
    } catch (e) { console.warn("users_private indisponible :", e); }

    await loadClaimRequests(querySnapshot);

    const tbody = $("usersTableBody");
    tbody.innerHTML = "";

    const usersList = [];
    querySnapshot.forEach((d) => {
      usersList.push({ ...d.data(), ...(privById.get(d.id) || {}), uid: d.id });
    });
    usersList.sort((a, b) => (a.lastName || "").localeCompare(b.lastName || ""));

    // Resynchronise le compteur public affiché sur l'accueil (stats/public)
    setDoc(doc(db, "stats", "public"), { usersCount: usersList.length, updatedAt: new Date() }, { merge: true })
      .catch(err => console.warn("Compteur public non mis à jour :", err));

    usersList.forEach((data) => {
      const uid = data.uid;
      
      // Valeurs échappées : elles sont insérées telles quelles dans le HTML du tableau
      const firstName = escapeHtml(data.firstName || "Inconnu");
      const lastName = escapeHtml(data.lastName || "");
      const email = escapeHtml(data.email || "Non renseigné");
      const isAdmin = data.admin === true;
      const role = data.role || "Pilote"; // Récupération du rôle
      const license = data.licenseClass || data.licenceClass || data.licence || "Rookie";
      const licenseStyle = getLicenseStyle(license);

      // 🟢 Récupération du M-Rating et M-Safety (Valeurs par défaut si inexistant)
      const eloRating = data.eloRating ?? 1000;
      const licensePoints = data.licensePoints ?? 8;

      const tr = document.createElement("tr");
      tr.style.borderBottom = "1px solid var(--border-primary)";

      const isSelf = (uid === currentUser.uid);
      const disabledAttribute = isSelf ? "disabled" : "";
      
      const buttonText = isAdmin ? "Retirer Admin" : "Rendre Admin";
      const buttonStyle = isAdmin 
        ? "background: linear-gradient(135deg, var(--accent-danger), #dc2626); font-size: 0.8rem; padding: 0.5rem 1rem;" 
        : "background: linear-gradient(135deg, var(--accent-success), #16a34a); font-size: 0.8rem; padding: 0.5rem 1rem;";

      const deleteButtonHtml = isSelf ? '' : `
        <button class="btn-delete-user" data-uid="${uid}" data-name="${firstName} ${lastName}" data-email="${escapeHtml(data.email || "")}" style="background: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444; border-radius: 6px; cursor: pointer; padding: 0.4rem 0.6rem; transition: 0.2s; font-size: 1.1rem; display: inline-flex; align-items: center; justify-content: center; height: 35px;" title="Supprimer le compte">
          🗑️
        </button>
      `;

      tr.innerHTML = `
        <td style="padding: 1rem 1rem 1rem 0;">
          <div style="display: flex; align-items: center; height: 100%; font-weight: 600;">
            ${firstName} ${lastName} 
            ${isAdmin ? '<span title="Administrateur" style="margin-left: 6px; font-size: 1.1rem;">👑</span>' : ''}
            ${isSelf ? '<span style="color:var(--accent-primary); font-size:0.8rem; margin-left: 8px;">(Vous)</span>' : ''}
          </div>
        </td>
        <td style="padding: 1rem;">
          <div style="display: flex; align-items: center; height: 100%; color: var(--text-secondary); font-size: 0.9rem; overflow: hidden; text-overflow: ellipsis;">
            ${email}
          </div>
        </td>
        <td style="padding: 1rem;">
          <div style="display: flex; align-items: center; height: 100%;">
            <select class="role-select" data-uid="${uid}" style="padding: 0.4rem; border-radius: 6px; background: #0f172a; color: var(--text-secondary); border: 1px solid var(--border-primary); cursor: pointer; outline: none; margin: 0; width: 100%;">
              <option value="Pilote" ${role === 'Pilote' ? 'selected' : ''}>🏎️ Pilote</option>
              <option value="Ingénieur / Stratège" ${role === 'Ingénieur / Stratège' ? 'selected' : ''}>💻 Ingénieur</option>
              <option value="Spectateur / Fan" ${role === 'Spectateur / Fan' ? 'selected' : ''}>🏁 Spectateur</option>
              <option value="Streamer / Commentateur" ${role === 'Streamer / Commentateur' ? 'selected' : ''}>🎙️ Streamer</option>
              <option value="Staff / Orga" ${role === 'Staff / Orga' ? 'selected' : ''}>🛠️ Staff</option>
              <option value="Autre" ${role === 'Autre' ? 'selected' : ''}>Autre</option>
            </select>
          </div>
        </td>
        <td style="padding: 1rem;">
          <div style="display: flex; align-items: center; height: 100%;">
            <select class="license-select" data-uid="${uid}" style="padding: 0.4rem; border-radius: 6px; cursor: pointer; outline: none; margin: 0; width: 140px; ${licenseStyle}">
              <option value="Rookie" style="background: #0f172a; color: #34d399;" ${license === 'Rookie' ? 'selected' : ''}>Rookie</option>
              <option value="Challenger" style="background: #0f172a; color: #fbbf24;" ${license === 'Challenger' ? 'selected' : ''}>Challenger</option>
              <option value="Pro" style="background: #0f172a; color: #f87171;" ${license === 'Pro' ? 'selected' : ''}>Pro</option>
            </select>
          </div>
        </td>
        
        <!-- 🟢 NOUVELLES COLONNES MODIFIABLES (M-RATING & M-SAFETY) -->
        <td style="padding: 1rem; text-align: center;">
          <input type="number" class="admin-elo-input" data-uid="${uid}" value="${eloRating}" 
                 style="width: 70px; padding: 0.4rem; text-align: center; color: #38bdf8; font-weight: bold; background: rgba(15,23,42,0.8); border: 1px solid var(--border-primary); border-radius: 6px; margin: 0; display: inline-block;">
        </td>
        <td style="padding: 1rem; text-align: center;">
          <input type="number" step="0.1" class="admin-safety-input" data-uid="${uid}" value="${licensePoints}" 
                 style="width: 70px; padding: 0.4rem; text-align: center; color: #34d399; font-weight: bold; background: rgba(15,23,42,0.8); border: 1px solid var(--border-primary); border-radius: 6px; margin: 0; display: inline-block;">
        </td>
        <!-- ======================================================== -->

        <td style="padding: 1rem 0 1rem 1rem; text-align: right;">
          <div style="display: flex; gap: 10px; justify-content: flex-end; align-items: center; height: 100%;">
            <button class="btn-toggle-admin" data-uid="${uid}" data-status="${isAdmin}" ${disabledAttribute} style="${buttonStyle}; margin: 0; height: 35px; display: flex; align-items: center;">
              ${buttonText}
            </button>
            ${deleteButtonHtml}
          </div>
        </td>
      `;

      tbody.appendChild(tr);
    });

    // 1️⃣ Écouteurs pour le bouton "Rendre Admin"
    document.querySelectorAll(".btn-toggle-admin").forEach(btn => {
      btn.addEventListener("click", async (e) => {
        const targetUid = e.target.getAttribute("data-uid");
        const currentStatus = e.target.getAttribute("data-status") === "true";
        await toggleAdminStatus(targetUid, currentStatus);
      });
    });

    // 2️⃣ Écouteurs pour la modification du Rôle
    document.querySelectorAll(".role-select").forEach(select => {
      select.addEventListener("change", async (e) => {
        const targetUid = e.target.getAttribute("data-uid");
        const newRole = e.target.value;
        await updateRole(targetUid, newRole);
      });
    });

    // 3️⃣ Écouteurs pour la modification de la licence
    document.querySelectorAll(".license-select").forEach(select => {
      select.addEventListener("change", async (e) => {
        const targetUid = e.target.getAttribute("data-uid");
        const newLicense = e.target.value;
        
        e.target.style.cssText = `padding: 0.4rem; border-radius: 6px; cursor: pointer; outline: none; margin: 0; width: 140px; ${getLicenseStyle(newLicense)}`;
        
        await updateLicense(targetUid, newLicense);
      });
    });

    // 4️⃣ Écouteurs pour le bouton de suppression (Poubelle)
    document.querySelectorAll(".btn-delete-user").forEach(btn => {
      btn.addEventListener("click", async (e) => {
        const targetUid = e.currentTarget.getAttribute("data-uid");
        const pilotName = e.currentTarget.getAttribute("data-name");
        const pilotEmail = e.currentTarget.getAttribute("data-email");

        const confirmation = await showConfirm(`⚠️ ATTENTION ⚠️<br><br>Êtes-vous sûr de vouloir supprimer DÉFINITIVEMENT le profil de <strong>${escapeHtml(pilotName)}</strong> ?<br><br>Cette action est irréversible.`);
        if (confirmation) {
          await deleteUserAccount(targetUid, pilotName, pilotEmail);
        }
      });
    });

    // 🟢 5️⃣ Écouteurs pour la modification du M-RATING
    document.querySelectorAll('.admin-elo-input').forEach(input => {
      input.addEventListener('change', async (e) => {
        const uid = e.target.getAttribute('data-uid');
        const newElo = Number(e.target.value);
        const oldElo = Number(e.target.dataset.prev ?? e.target.defaultValue);
        try {
          e.target.style.borderColor = '#38bdf8'; // Feedback visuel (Bleu)
          await updateDoc(doc(db, "users", uid), { eloRating: newElo });
          // Garde la correction lors des prochains recalculs automatiques du M-Rating
          await shiftMRatingBase(db, uid, oldElo, newElo);
          e.target.dataset.prev = String(newElo);
          showMsg("M-Rating mis à jour !");
          setTimeout(() => e.target.style.borderColor = 'var(--border-primary)', 1000);
        } catch (err) {
          console.error("Erreur màj M-Rating", err);
          showMsg("Erreur lors de la mise à jour du M-Rating.", "error");
        }
      });
    });

    // 🟢 6️⃣ Écouteurs pour la modification du M-SAFETY
    document.querySelectorAll('.admin-safety-input').forEach(input => {
      input.addEventListener('change', async (e) => {
        const uid = e.target.getAttribute('data-uid');
        const newSafety = Number(e.target.value);
        try {
          e.target.style.borderColor = '#34d399'; // Feedback visuel (Vert)
          await updateDoc(doc(db, "users", uid), { licensePoints: newSafety });
          showMsg("M-Safety mis à jour !");
          setTimeout(() => e.target.style.borderColor = 'var(--border-primary)', 1000);
        } catch (err) {
          console.error("Erreur màj M-Safety", err);
          showMsg("Erreur lors de la mise à jour du M-Safety.", "error");
        }
      });
    });

    $("loading").classList.add("hidden");
    $("usersSection").classList.remove("hidden");

  } catch (err) {
    console.error("Erreur au chargement des utilisateurs :", err);
    showMsg("Impossible de charger la liste des utilisateurs.", "error");
  }
}

// 🔄 Modifier le rôle administrateur
async function toggleAdminStatus(uid, currentStatus) {
  try {
    const userRef = doc(db, "users", uid);
    await setDoc(userRef, {
      admin: !currentStatus
    }, { merge: true });

    showMsg("Droits d'accès mis à jour avec succès !");
    await loadAllUsers();
  } catch (err) {
    console.error("Erreur lors de la modification des droits :", err);
    showMsg("Erreur lors de la mise à jour des droits.", "error");
  }
}

// 🔄 Modifier le Rôle (Pilote, Ingé, etc.)
async function updateRole(uid, newRole) {
  try {
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, {
      role: newRole
    });
    showMsg(`Rôle mis à jour avec succès : ${newRole}`);
  } catch (err) {
    console.error("Erreur lors de la modification du rôle :", err);
    showMsg("Erreur lors de la mise à jour du rôle.", "error");
  }
}

// 🔄 Modifier la licence du pilote
async function updateLicense(uid, newLicense) {
  try {
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, {
      licenseClass: newLicense
    });
    showMsg(`Licence mise à jour avec succès : ${newLicense}`);
  } catch (err) {
    console.error("Erreur lors de la modification de la licence :", err);
    showMsg("Erreur lors de la mise à jour de la licence.", "error");
  }
}

// 🗑️ Supprimer un membre
// Le site supprime le profil Firestore + ses liens authMap. Le compte de connexion
// (Firebase Auth) ne peut pas être supprimé depuis le navigateur sur le plan Spark :
// l'admin doit le supprimer dans la console (Authentication > Utilisateurs).
// En attendant, ce compte ne peut plus se connecter au site (login.js le déconnecte).
async function deleteUserAccount(uid, name = "", email = "") {
  try {
    // Liens authMap : le compte Auth lui-même, ou ceux qui pointent vers ce profil
    const mapSnap = await getDocs(query(collection(db, "authMap"), where("pilotUid", "==", uid)));
    const mapIds = new Set(mapSnap.docs.map(d => d.id));
    mapIds.add(uid);
    await Promise.all([...mapIds].map(id => deleteDoc(doc(db, "authMap", id))));

    // Données privées et éventuelle demande de rattachement en attente
    await Promise.all([
      deleteDoc(doc(db, "users_private", uid)),
      deleteDoc(doc(db, "estacup_s10_signups_private", uid)),
      ...[...mapIds].map(id => deleteDoc(doc(db, "claimRequests", id)))
    ]);

    await deleteDoc(doc(db, "users", uid));
    await loadAllUsers();

    const authUids = [...mapIds].join(", ");
    await showConfirm(
      `✅ Profil de <strong>${escapeHtml(name)}</strong> supprimé du site.<br><br>` +
      `Dernière étape : supprime aussi son compte de connexion dans la ` +
      `<a href="https://console.firebase.google.com/project/estacupbymeka/authentication/users" target="_blank" rel="noopener">console Firebase → Authentication</a>` +
      `${email ? `<br>(email : <strong>${escapeHtml(email)}</strong>)` : `<br>(UID : ${escapeHtml(authUids)})`}.<br><br>` +
      `En attendant, ce compte ne peut plus se connecter au site.`
    );
  } catch (err) {
    console.error("Erreur lors de la suppression :", err);
    showMsg("Erreur lors de la suppression du compte.", "error");
  }
}

// =====================================================================
// 🔗 DEMANDES DE RATTACHEMENT À UN ANCIEN PROFIL PILOTE
// À l'inscription, si un ancien profil porte le même nom, le nouveau membre
// crée une demande (claimRequests/{uidDuCompte}). Un admin l'accepte ou la refuse.
// =====================================================================
async function loadClaimRequests(usersSnap) {
  const box = $("claimsSection");
  if (!box) return;

  const usersById = new Map(usersSnap.docs.map(d => [d.id, d.data() || {}]));
  let requests = [];
  try {
    const snap = await getDocs(collection(db, "claimRequests"));
    requests = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn("Demandes de rattachement indisponibles :", e);
  }

  if (!requests.length) { box.classList.add("hidden"); box.innerHTML = ""; return; }

  // Profils déjà rattachés à un compte (pour avertir l'admin)
  const linkedPilots = new Set();
  try {
    const mapSnap = await getDocs(collection(db, "authMap"));
    mapSnap.forEach(d => linkedPilots.add(d.data().pilotUid));
  } catch (e) { /* lecture admin : ne devrait pas échouer */ }

  box.classList.remove("hidden");
  box.innerHTML = `
    <h3 style="margin: 0 0 0.5rem; color: #f59e0b; font-size: 1.3rem;">🔗 Demandes de rattachement (${requests.length})</h3>
    <p style="margin: 0 0 1rem; color: var(--text-muted); font-size: 0.95rem;">
      Ces nouveaux comptes portent le même nom qu'un ancien profil pilote. Accepter leur donne l'historique, les points et la licence de l'ancien profil :
      vérifie que c'est bien la même personne (Discord, email...).
    </p>
    ${requests.map(r => {
      const legacy = usersById.get(r.pilotUid);
      const newProfile = usersById.get(r.id);
      const legacyName = legacy ? `${legacy.firstName || ""} ${legacy.lastName || ""}`.trim() : "Profil introuvable";
      const legacyInfo = legacy ? `Licence ${legacy.licenseClass || "Rookie"} • M-Rating ${legacy.eloRating ?? 1000} • M-Safety ${legacy.licensePoints ?? 8}` : "";
      const warn = !legacy
        ? `<div style="color:#f87171; font-size:0.85rem; margin-top:4px;">⚠️ L'ancien profil n'existe plus : refuse la demande.</div>`
        : linkedPilots.has(r.pilotUid)
          ? `<div style="color:#f87171; font-size:0.85rem; margin-top:4px;">⚠️ Cet ancien profil est déjà rattaché à un autre compte.</div>`
          : "";
      return `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap; background: rgba(2,6,23,0.6); border:1px solid rgba(245,158,11,0.3); border-radius:8px; padding:0.9rem 1rem; margin-bottom:0.6rem;">
          <div>
            <div style="color:#fff; font-weight:600;">${escapeHtml(`${r.firstName || ""} ${r.lastName || ""}`.trim())}
              <span style="color:var(--text-muted); font-weight:400; font-size:0.85rem;">(nouveau compte${newProfile ? "" : " — profil supprimé"})</span></div>
            <div style="color:var(--text-secondary); font-size:0.9rem;">➜ ancien profil : <strong>${escapeHtml(legacyName)}</strong> ${legacyInfo ? `<span style="color:var(--text-muted);">(${escapeHtml(legacyInfo)})</span>` : ""}</div>
            ${warn}
          </div>
          <div style="display:flex; gap:8px;">
            <button class="btn-claim-accept" data-id="${escapeHtml(r.id)}" ${legacy ? "" : "disabled"} style="background: linear-gradient(135deg, var(--accent-success), #16a34a); font-size:0.8rem; padding:0.5rem 1rem; margin:0;">✅ Accepter</button>
            <button class="btn-claim-refuse" data-id="${escapeHtml(r.id)}" style="background: linear-gradient(135deg, var(--accent-danger), #dc2626); font-size:0.8rem; padding:0.5rem 1rem; margin:0;">✖ Refuser</button>
          </div>
        </div>`;
    }).join("")}
  `;

  box.querySelectorAll(".btn-claim-accept").forEach(btn => {
    btn.addEventListener("click", async () => {
      const req = requests.find(r => r.id === btn.dataset.id);
      if (!req) return;
      const ok = await showConfirm(`Rattacher le compte de <strong>${escapeHtml(`${req.firstName} ${req.lastName}`)}</strong> à l'ancien profil ?<br><br>Son profil créé à l'inscription sera remplacé par l'ancien (historique, points, licence).`);
      if (ok) await acceptClaim(req);
    });
  });
  box.querySelectorAll(".btn-claim-refuse").forEach(btn => {
    btn.addEventListener("click", async () => {
      const ok = await showConfirm("Refuser cette demande ? Le membre garde son nouveau profil, sans l'historique de l'ancien.");
      if (!ok) return;
      try {
        await deleteDoc(doc(db, "claimRequests", btn.dataset.id));
        showMsg("Demande refusée.");
        await loadAllUsers();
      } catch (err) {
        console.error("Erreur refus rattachement :", err);
        showMsg("Erreur lors du refus de la demande.", "error");
      }
    });
  });
}

async function acceptClaim(req) {
  const accountUid = req.id;       // compte de connexion du nouveau membre
  const pilotUid = req.pilotUid;   // ancien profil pilote
  try {
    const [newProfileSnap, newPrivSnap, legacySnap, newSignupSnap, legacySignupSnap, newSignupPrivSnap] = await Promise.all([
      getDoc(doc(db, "users", accountUid)),
      getDoc(doc(db, "users_private", accountUid)),
      getDoc(doc(db, "users", pilotUid)),
      getDoc(doc(db, "estacup_s10_signups", accountUid)),
      getDoc(doc(db, "estacup_s10_signups", pilotUid)),
      getDoc(doc(db, "estacup_s10_signups_private", accountUid))
    ]);
    if (!legacySnap.exists()) { showMsg("L'ancien profil n'existe plus.", "error"); return; }

    const newProfile = newProfileSnap.exists() ? newProfileSnap.data() : {};
    const newPriv = newPrivSnap.exists() ? newPrivSnap.data() : {};
    const legacy = legacySnap.data();

    const batch = writeBatch(db);
    // 1. Le compte de connexion pointe désormais vers l'ancien profil
    batch.set(doc(db, "authMap", accountUid), { pilotUid });
    // 2. Email / date de naissance du nouveau membre -> données privées de l'ancien profil
    const priv = {};
    if (newPriv.email) priv.email = newPriv.email;
    if (newPriv.dob) priv.dob = newPriv.dob;
    if (Object.keys(priv).length) batch.set(doc(db, "users_private", pilotUid), priv, { merge: true });
    // 3. On garde le rôle choisi si l'ancien profil n'en avait pas
    if (!legacy.role && newProfile.role) batch.update(doc(db, "users", pilotUid), { role: newProfile.role });
    // 4. Inscription ESTACUP S10 faite avant la validation : déplacée vers l'ancien profil
    if (newSignupSnap.exists() && !legacySignupSnap.exists()) {
      batch.set(doc(db, "estacup_s10_signups", pilotUid), { ...newSignupSnap.data(), uid: pilotUid });
      batch.delete(doc(db, "estacup_s10_signups", accountUid));
      // Partie privée de l'inscription (Steam ID, cotisation)
      if (newSignupPrivSnap.exists()) {
        batch.set(doc(db, "estacup_s10_signups_private", pilotUid), newSignupPrivSnap.data());
        batch.delete(doc(db, "estacup_s10_signups_private", accountUid));
      }
    }
    // 5. Suppression du profil temporaire créé à l'inscription + de la demande
    if (newProfileSnap.exists()) batch.delete(doc(db, "users", accountUid));
    if (newPrivSnap.exists()) batch.delete(doc(db, "users_private", accountUid));
    batch.delete(doc(db, "claimRequests", accountUid));
    await batch.commit();

    showMsg("✅ Compte rattaché à l'ancien profil.");
    await loadAllUsers();
  } catch (err) {
    console.error("Erreur rattachement :", err);
    showMsg("Erreur lors du rattachement.", "error");
  }
}
