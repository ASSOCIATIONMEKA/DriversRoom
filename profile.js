// profile.js — Gestion du profil et des statistiques cumulées S8 + S9 + S10
import { S8, S8_UIDS } from "./estacup-s8-data.js";
import { S7_UIDS, s7RaceStats } from "./estacup-s7.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// 🔧 Config Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDJ7uhvc31nyRB4bh9bVtkagaUksXG1fOo",
  authDomain: "estacupbymeka.firebaseapp.com",
  projectId: "estacupbymeka",
  storageBucket: "estacupbymeka.firebasestorage.app",
  messagingSenderId: "1065406380441",
  appId: "1:1065406380441:web:55005f7d29290040c13b08"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = (id) => document.getElementById(id);
let currentUser = null;
let profileUid = null;   // id du doc users (uid Auth, ou ancien profil via authMap)
let currentRole = "Pilote";

// Rôles qu'un membre peut se donner lui-même (Staff / Streamer = attribués par un admin)
const SELF_ROLES = ["Pilote", "Ingénieur / Stratège", "Spectateur / Fan", "Autre"];

async function resolveProfileUid(user) {
  const own = await getDoc(doc(db, "users", user.uid));
  if (own.exists()) return user.uid;
  const map = await getDoc(doc(db, "authMap", user.uid));
  if (map.exists() && map.data().pilotUid) return map.data().pilotUid;
  return user.uid;
}

function showMsg(text, type = "success") {
  const box = $("msgBox");
  if (!box) return;
  box.textContent = text;
  box.className = `msg-box msg-${type}`;
  box.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(() => box.classList.add("hidden"), 4000);
}

// Outil de calcul de l'âge
function computeAge(dateString) {
  if (!dateString) return "";
  const d = new Date(dateString);
  if (isNaN(d)) return "";
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return `(${age} ans)`;
}

onAuthStateChanged(auth, async (user) => {
  if (!user) { window.location.href = "login.html"; return; }
  currentUser = user;
  profileUid = await resolveProfileUid(user);
  if ($("profEmail")) $("profEmail").value = user.email;
  await loadUserProfile();
  await calculatePilotStats();
});

async function loadUserProfile() {
  try {
    const snap = await getDoc(doc(db, "users", profileUid));
    if (snap.exists()) {
      const data = snap.data();
      if ($("profFirstName")) $("profFirstName").value = data.firstName || "";
      if ($("profLastName")) $("profLastName").value = data.lastName || "";
      if ($("profSteamId")) $("profSteamId").value = data.steamId || data.steamID64 || "";
      
      // Chargement du Rôle
      if ($("profRole")) {
        const userRole = data.role || "Pilote"; // "Pilote" par défaut si vide
        currentRole = userRole;
        
        // Si le joueur possède déjà un rôle restreint (Staff/Streamer), on débloque l'option 
        // pour qu'il puisse la conserver lors de la sauvegarde.
        const roleOption = Array.from($("profRole").options).find(opt => opt.value === userRole);
        if (roleOption) {
            roleOption.disabled = false;
        }
        
        $("profRole").value = userRole;
      }

      // Gestion de la Date de Naissance (document privé users_private, ancien champ en secours)
      let dob = data.dob || data.birthDate || "";
      try {
        const privSnap = await getDoc(doc(db, "users_private", profileUid));
        if (privSnap.exists() && privSnap.data().dob) dob = privSnap.data().dob;
      } catch (e) { console.warn("Données privées indisponibles :", e); }
      if ($("profDob")) {
        $("profDob").value = dob;
        if ($("profAge")) $("profAge").textContent = computeAge(dob);
        
        // Mettre à jour l'âge dynamiquement quand l'utilisateur change la date
        $("profDob").addEventListener("change", (e) => {
           if ($("profAge")) $("profAge").textContent = computeAge(e.target.value);
        });
      }

      // Gestion de la Licence
      const licence = data.licenseClass || data.licenceClass || data.license || data.licence || "Rookie";
      
      if ($("profLicence")) {
        $("profLicence").textContent = licence;
        $("profLicence").className = `badge-license licence-${licence.toLowerCase()}`;
      }
    }
  } catch (err) { console.error("Erreur profil:", err); }
}

// Calcul des stats via sous-collections personnelles
async function calculatePilotStats() {
  try {
    let racesCount = 0, winsCount = 0, podiumsCount = 0, polesCount = 0;
    let championships = new Set();

    const s9Ref = collection(db, "users", profileUid, "raceHistory");
    const s10Ref = collection(db, "users", profileUid, "raceHistory_s10");

    const [snapS9, snapS10] = await Promise.all([getDocs(s9Ref), getDocs(s10Ref)]);

    const processUserHistory = (snap, champName) => {
      if (!snap.empty) championships.add(champName);
      
      snap.forEach(docSnap => {
        racesCount++;
        const data = docSnap.data();
        
        const pos = Number(data.position) || 999;
        const grid = Number(data.grid) || Number(data.startPosition) || 999;

        if (pos === 1) winsCount++;
        if (pos >= 1 && pos <= 3) podiumsCount++;
        if (grid === 1) polesCount++;
      });
    };

    // Saison 7 : résultats figés (estacup-s7.js), reliés au compte par S7_UIDS.
    Object.keys(S7_UIDS).filter(k => S7_UIDS[k] === profileUid).forEach(k => {
      championships.add("EstaCup - Saison 7");
      const s7 = s7RaceStats(k);
      racesCount += s7.races; winsCount += s7.wins; podiumsCount += s7.podiums; polesCount += s7.poles;
    });

    // Saison 8 : résultats figés (estacup-s8-data.js), reliés au compte par S8_UIDS.
    const s8Keys = Object.keys(S8_UIDS).filter(k => S8_UIDS[k] === profileUid);
    if (s8Keys.length) {
      championships.add("EstaCup - Saison 8");
      S8.rounds.forEach(r => r.races.forEach(race => race.rows.forEach((row, i) => {
        if (!s8Keys.includes(`${row[0]}|${row[1]}`)) return;
        racesCount++;
        if (race.split === 1 && i === 0) winsCount++;
        if (race.split === 1 && i < 3) podiumsCount++;
        if (row[5]) polesCount++;
      })));
    }

    processUserHistory(snapS9, "EstaCup - Saison 9");
    processUserHistory(snapS10, "EstaCup - Saison 10");

    // Mise à jour UI
    if($("statRaces")) $("statRaces").textContent = racesCount;
    if($("statWins")) $("statWins").textContent = winsCount;
    if($("statPodiums")) $("statPodiums").textContent = podiumsCount;
    if($("statPoles")) $("statPoles").textContent = polesCount;
    
    const listEl = $("championshipList");
    if(listEl) {
      listEl.innerHTML = championships.size === 0 
        ? `<li style="color: var(--text-muted); font-style: italic; background: none; border: none; padding: 0;">Aucun historique de course trouvé.</li>` 
        : Array.from(championships).map(c => `<li>🏎️ <strong>${c}</strong></li>`).join("");
    }
  } catch (err) { console.error("Erreur stats:", err); }
}

$("profileForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("btnSaveProfile");
  if(btn) btn.textContent = "Sauvegarde...";
  
  try {
    // Uniquement les champs modifiables par le membre (admin, licence, ratings... restent protégés par les règles)
    const update = {
      firstName: $("profFirstName").value.trim(),
      lastName: $("profLastName").value.trim(),
      steamId: $("profSteamId").value.trim()
    };
    // Le rôle n'est envoyé que s'il change vers un rôle libre (Staff / Streamer = admin uniquement)
    const newRole = $("profRole").value;
    if (newRole !== currentRole) {
      if (!SELF_ROLES.includes(newRole)) throw new Error("Rôle non autorisé");
      update.role = newRole;
    }
    await updateDoc(doc(db, "users", profileUid), update);
    if (update.role) currentRole = update.role;

    // Date de naissance : uniquement dans le document privé
    await setDoc(doc(db, "users_private", profileUid), { dob: $("profDob").value }, { merge: true });
    
    await calculatePilotStats();
    showMsg("Profil mis à jour !");
  } catch(err) { 
    showMsg("Erreur de sauvegarde.", "error"); 
  }
  finally { 
    if(btn) btn.textContent = "Sauvegarder les modifications"; 
  }
});

$("btnProfileLogout")?.addEventListener("click", () => signOut(auth).then(() => window.location.href = "login.html"));
