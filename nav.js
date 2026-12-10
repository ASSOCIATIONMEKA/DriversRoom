// nav.js
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// 🔧 Configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDJ7uhvc31nyRB4bh9bVtkagaUksXG1fOo",
  authDomain: "estacupbymeka.firebaseapp.com",
  projectId: "estacupbymeka",
  storageBucket: "estacupbymeka.appspot.com",
  messagingSenderId: "1065406380441",
  appId: "1:1065406380441:web:55005f7d29290040c13b08"
};

// 🛡️ Sécurité : On initialise Firebase SEULEMENT s'il n'existe pas déjà sur la page
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

// Neutralise le HTML dans les textes saisis par les membres (noms...) avant affichage
const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
window.escapeHtml = escapeHtml;

// Met en évidence, dans le menu, le lien de la page affichée (et "Nos compétitions" pour une saison)
function markActiveNavLink(root = document.getElementById("navLinks")) {
    if (!root) return;
    const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    root.querySelectorAll("a[href]").forEach(a => {
        const href = (a.getAttribute("href") || "").toLowerCase();
        if (href !== page) return;
        a.classList.add("is-active");
        a.setAttribute("aria-current", "page");
        a.closest(".dropdown")?.querySelector(".dropbtn")?.classList.add("is-active");
    });
}

function injectNavbar() {
    // Évite les doublons d'injection si la fonction est appelée deux fois
    if (document.querySelector(".top-navbar")) return;

    const fastCheckLoggedIn = localStorage.getItem("isLoggedIn") === "true";

    const navbarHTML = `
    <nav class="top-navbar">
        <a href="index.html">
          <img src="meka.svg" alt="Logo MEKA" class="nav-logo" />
        </a>
        
        <!-- Bouton Burger (Visible uniquement sur Mobile) -->
        <div class="mobile-menu-btn" id="mobileMenuBtn">
            <svg viewBox="0 0 24 24" width="32" height="32" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </div>

        <!-- Overlay sombre (Fond cliquable) -->
        <div class="nav-overlay" id="navOverlay"></div>

        <!-- Liens de navigation (Menu latéral sur mobile) -->
        <div class="nav-links" id="navLinks">
          
          <!-- En-tête du menu mobile -->
          <div class="mobile-menu-header">
             <img src="meka.svg" alt="Logo MEKA" class="nav-logo" style="height: 25px;" />
             <span class="close-menu-btn" id="closeMenuBtn">✕</span>
          </div>

          <a href="index.html">ACCUEIL</a>
          <a href="https://www.helloasso.com/associations/meka" target="_blank" rel="noopener noreferrer" title="Ouvre la page de l'association sur HelloAsso (autre site)">L'ASSOCIATION <svg class="ico nav-ext" aria-label="site externe"><use href="#i-external"></use></svg></a>
          
          <div class="dropdown">
            <a href="#" class="dropbtn" onclick="return false;">NOS COMPÉTITIONS ▾</a>
            <div class="dropdown-content">
              <a href="estacup-s10.html">🟢 EstaCup S10</a>
            </div>
          </div>

          <div class="dropdown">
            <a href="#" class="dropbtn" onclick="return false;">ARCHIVES ▾</a>
            <div class="dropdown-content">
              <a href="estacup-s9.html">⚪ EstaCup S9</a>
              <a href="estacup-s8.html">⚪ EstaCup S8</a>
              <a href="estacup-s7.html">⚪ EstaCup S7</a>
            </div>
          </div>
          
          <a href="esport.html">ÉQUIPE ESPORT</a>
          <a href="partenaires.html">NOS PARTENAIRES</a>
          <a href="contact.html">NOUS CONTACTER</a>
          
          <!-- 🔴 RÉSEAUX SOCIAUX -->
          <div class="nav-socials">
              <a href="https://discord.gg/jB6yDhQFyw" target="_blank" title="Discord" class="nav-social-link">
                <img src="logos/discord-logo.png" alt="Discord" />
              </a>
              <a href="https://twitch.tv/asso_meka" target="_blank" title="Twitch" class="nav-social-link">
                <img src="logos/twitch-logo.png" alt="Twitch" />
              </a>
              <a href="https://www.youtube.com/@asso_meka" target="_blank" title="YouTube" class="nav-social-link">
                <img src="logos/youtube-logo.png" alt="YouTube" />
              </a>
          </div>
          
          <!-- 🔴 ZONE DE CONNEXION -->
          <div id="nav-auth-zone" class="nav-auth-zone">
             ${fastCheckLoggedIn 
               ? `<span style="color: #10B981; font-weight: 600; font-size: 0.9rem;">⏳ CHARGEMENT...</span>` 
               : `<a href="login.html" class="nav-btn-login">CONNEXION</a>`}
          </div>
        </div>
    </nav>`;

    // Ciblage intelligent de l'élément de réception ou repli sur le haut du body
    const targetDiv = document.getElementById("global-navbar");
    if (targetDiv) {
        targetDiv.outerHTML = navbarHTML;
    } else {
        document.body.insertAdjacentHTML('afterbegin', navbarHTML);
    }

    markActiveNavLink();

    // === NOUVEAU : Logique d'ouverture/fermeture du Menu Burger ===
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const closeBtn = document.getElementById("closeMenuBtn");
    const navLinks = document.getElementById("navLinks");
    const overlay = document.getElementById("navOverlay");

    function toggleMenu() {
        navLinks.classList.toggle("open");
        overlay.classList.toggle("open");
        document.body.style.overflow = navLinks.classList.contains("open") ? "hidden" : "";
    }

    if (mobileBtn && closeBtn && overlay) {
        mobileBtn.addEventListener("click", toggleMenu);
        closeBtn.addEventListener("click", toggleMenu);
        overlay.addEventListener("click", toggleMenu);
    }

    const authZone = document.getElementById("nav-auth-zone");

    // Écouteur de session Firebase
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            localStorage.setItem("isLoggedIn", "true");
            try {
                const userDoc = await getDoc(doc(db, "users", user.uid));
                const userData = userDoc.data();
                
                const firstName = String(userData?.firstName || "Pilote");
                const lastName = String(userData?.lastName || "");
                const isAdmin = userData && userData.admin === true;

                authZone.innerHTML = `
                  <div class="dropdown">
                    <a href="#" class="dropbtn" style="color: #10B981; font-weight: 700;">👤 ${escapeHtml(firstName.toUpperCase())} ▾</a>
                    <div class="dropdown-content" style="min-width: 180px;">
                      
                      <div class="dropdown-user-name" style="padding: 12px 16px; font-weight: 700; color: var(--accent-primary); border-bottom: 1px solid var(--border-primary); font-size: 0.85rem; cursor: default; user-select: none; background: rgba(255, 255, 255, 0.02);">
                        ${escapeHtml(firstName.toUpperCase())} ${escapeHtml(lastName.toUpperCase())}
                      </div>
                      
                      <a href="profile.html">Mon Profil</a>
                      
                      ${isAdmin ? '<a href="admin-s10.html" style="color: var(--accent-success); font-weight: 600;">⚙️ Panel Admin S10</a>' : ''}
                      ${isAdmin ? '<a href="admin-users.html" style="color: var(--accent-tertiary); font-weight: 600; border-top: 1px dashed var(--border-primary);">🛠️ Gestion Droits</a>' : ''}
                      
                      <a href="#" id="nav-logout-btn" style="color: #EF4444;">✖ Déconnexion</a>
                    </div>
                  </div>
                `;
                markActiveNavLink(authZone);

                document.getElementById("nav-logout-btn").addEventListener("click", (e) => {
                    e.preventDefault();
                    localStorage.removeItem("isLoggedIn");
                    signOut(auth).then(() => {
                        window.location.href = "index.html";
                    });
                });

            } catch (error) {
                console.error("Erreur navbar:", error);
            }
        } else {
            localStorage.removeItem("isLoggedIn");
            authZone.innerHTML = `<a href="login.html" class="nav-btn-login">CONNEXION</a>`;
            markActiveNavLink(authZone);
        }
    });
}

// ====== ICÔNES (remplacent les émojis) ======
// Utilisation dans une page :  <svg class="ico"><use href="#i-calendar"></use></svg>
// Noms disponibles : les clés de ICONS ci-dessous (ex : i-trophy, i-flag, i-clock...)
const ICONS = {
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  "map-pin": '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  flag: '<path d="M4 22V3"/><path d="M4 3h15l-3 5 3 5H4"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  steering: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2"/><path d="M12 14v8M10 12H2M14 12h8"/>',
  car: '<path d="M3 17v-4l2.2-5.2A2 2 0 0 1 7 6.5h10a2 2 0 0 1 1.8 1.3L21 13v4"/><path d="M3 13h18M9.5 17h5"/><circle cx="6.5" cy="17" r="2"/><circle cx="17.5" cy="17" r="2"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
  chart: '<path d="M3 3v18h18"/><path d="M8 17v-5M13 17V8M18 17v-9"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  scale: '<path d="M12 3v18M5 21h14M3 7h18"/><path d="M6 7l-3 7a3 3 0 0 0 6 0L6 7zM18 7l-3 7a3 3 0 0 0 6 0l-3-7z"/>',
  "arrow-right": '<path d="M5 12h14M13 6l6 6-6 6"/>',
  external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  "check-circle": '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  "x-circle": '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  trash: '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  hourglass: '<path d="M5 22h14M5 2h14M17 22v-4.17a2 2 0 0 0-.59-1.41L12 12l-4.41 4.42A2 2 0 0 0 7 17.83V22M7 2v4.17a2 2 0 0 0 .59 1.41L12 12l4.41-4.42A2 2 0 0 0 17 6.17V2"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  "eye-off": '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24M1 1l22 22"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  trending: '<path d="m23 6-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
  palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C21.97 6.01 17.46 2 12 2z"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  tv: '<rect x="2" y="7" width="20" height="15" rx="2"/><path d="m17 2-5 5-5-5"/>',
  radio: '<circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49M7.76 16.24a6 6 0 0 1 0-8.49M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14"/>',
  video: '<path d="m22 8-6 4 6 4V8z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  stop: '<path d="M7.86 2h8.28L22 7.86v8.28L16.14 22H7.86L2 16.14V7.86z"/><path d="M15 9l-6 6M9 9l6 6"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  map: '<path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z"/><path d="M8 2v16M16 6v16"/>',
  vote: '<path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  crown: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zM5 20h14"/>',
  pointer: '<path d="m3 3 7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  play: '<path d="m6 3 14 9-14 9V3z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  medal: '<circle cx="12" cy="15" r="6"/><path d="M8.2 9.8 5 2h4l3 6M15.8 9.8 19 2h-4l-3 6"/>',
};

// ====== ÉMOJIS -> ICÔNES (automatique, sur toutes les pages) ======
// Chaque émoji de la liste est remplacé à l'affichage par une icône (même dans le contenu
// généré par les scripts : classements, messages, fenêtres...). Les listes déroulantes,
// infobulles, champs de saisie et messages Discord gardent l'émoji (une icône n'y passe pas).
// Les émojis absents de la liste (🍾 🐺 🎉 🔥, drapeaux...) restent tels quels.
// Pour garder un émoji à un endroit précis : ajouter data-keep-emoji sur l'élément.
const EMOJI_ICONS = {
  "✅": "check-circle green", "✔": "check green", "❌": "x-circle red", "✖": "x", "✕": "x",
  "⚠": "alert amber", "🚧": "alert amber", "🛑": "stop red", "🚫": "ban red", "❓": "help",
  "💾": "save", "✏": "pencil", "📝": "pencil", "🗑": "trash", "➕": "plus", "🔄": "refresh",
  "🔒": "lock", "🔐": "lock", "🔑": "key", "🛡": "shield", "⚙": "settings", "🛠": "wrench", "🔧": "wrench",
  "👤": "user", "👥": "users", "👑": "crown amber", "👁": "eye", "🙈": "eye-off",
  "🏁": "flag", "🚩": "flag red", "🏎": "car", "🚗": "car", "🏆": "trophy amber",
  "🥇": "medal gold", "🥈": "medal silver", "🥉": "medal bronze", "⭐": "star amber", "🌟": "star amber",
  "📍": "map-pin", "🗺": "map", "🌍": "globe", "📅": "calendar", "🕒": "clock", "⏳": "hourglass",
  "📊": "chart", "📈": "trending", "⚖": "scale", "🗳": "vote", "📋": "clipboard", "📁": "folder",
  "🔗": "link", "🎨": "palette", "🖼": "image", "🎙": "mic", "💻": "monitor", "🖱": "pointer",
  "📺": "tv", "📡": "radio", "🎥": "video", "🎬": "video", "📢": "megaphone", "🔔": "bell",
  "📨": "send", "🗨": "message", "📥": "download", "🔍": "search", "💡": "bulb amber",
  "✂": "scissors", "🔽": "chevron-down", "▶": "play", "🚀": "rocket", "👉": "arrow-right",
  "🟢": "dot green", "🔴": "dot red", "⚪": "dot muted", "🟨": "dot amber", "🟦": "dot blue",
};
const EMOJI_PATTERN = `(?:${Object.keys(EMOJI_ICONS).join("|")})\\uFE0F*`;
const EMOJI_TEST = new RegExp(EMOJI_PATTERN, "u");
const EMOJI_SKIP = 'script,style,textarea,option,optgroup,select,title,noscript,svg,[contenteditable="true"],[data-keep-emoji]';

function makeEmojiIcon(emoji) {
  const [name, color] = EMOJI_ICONS[emoji.replace(/️/g, "")].split(" ");
  if (name === "dot") {
    const dot = document.createElement("span");
    dot.className = `ico-dot ico-${color}`;
    dot.setAttribute("aria-hidden", "true");
    return dot;
  }
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", `ico ico-emoji${color ? ` ico-${color}` : ""}`);
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(NS, "use");
  use.setAttribute("href", `#i-${name}`);
  svg.appendChild(use);
  return svg;
}

function replaceEmojisInTextNode(node) {
  const text = node.nodeValue;
  if (!text || !EMOJI_TEST.test(text)) return;
  const parent = node.parentElement;
  if (!parent || parent.closest(EMOJI_SKIP)) return;
  const frag = document.createDocumentFragment();
  const re = new RegExp(EMOJI_PATTERN, "gu");
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
    frag.appendChild(makeEmojiIcon(m[0]));
    last = m.index + m[0].length;
  }
  if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
  node.replaceWith(frag);
}

function convertEmojis(root) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) { replaceEmojisInTextNode(root); return; }
  if (root.nodeType !== Node.ELEMENT_NODE || root.closest(EMOJI_SKIP)) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (EMOJI_TEST.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(replaceEmojisInTextNode);
}

// ====== LEXIQUE : petite icône ⓘ à côté du jargon, avec une explication ======
// Ajoutée automatiquement aux titres, en-têtes de tableau et textes en gras qui contiennent un de ces mots.
// On peut aussi la forcer sur n'importe quel élément : <span data-term="split">split unique</span>
// Pour modifier une explication, changer le texte "text" ci-dessous.
const GLOSSARY = [
  { key: "mrating", label: "M-Rating", re: /\bM-Rating\b|\bElo\b/i,
    text: "Note de niveau calculée comme l'iRating d'iRacing. Tout le monde démarre à 1000. Avant chaque course, on estime combien d'adversaires vous devriez battre ; si vous en battez plus, la note monte, sinon elle baisse. Battre des pilotes mieux notés rapporte plus. Mise à jour après chaque course officielle (une sprint compte pour moitié)." },
  { key: "msafety", label: "M-Safety", re: /\bM-Safety\b|points? de licence/i,
    text: "Note de propreté en piste (vos points de licence). Tout le monde démarre à 8. Elle baisse à chaque pénalité ou comportement antisportif et remonte en roulant proprement. 8 ou plus : exemplaire · 5 à 7 : sous surveillance · moins de 5 : critique." },
  { key: "licenceid", label: "Licence ID", re: /\bLicen[cs]e ID\b/i,
    text: "Votre numéro de pilote MEKA, unique, créé automatiquement avec votre compte." },
  { key: "licence", label: "Licence", re: /classe de licence|\blicen[cs]e\b|\bRookie\b|\bChallenger\b/i,
    text: "Votre catégorie de pilote, attribuée par les organisateurs : Rookie (débutant), Challenger (intermédiaire) ou Pro (confirmé). Chaque catégorie a son propre classement." },
  { key: "joker", label: "Course joker", re: /\bjoker\b/i,
    text: "Votre plus mauvais résultat de la saison est retiré du total de points. Cochez la case pour voir le classement calculé ainsi." },
  { key: "split", label: "Split", re: /\bsplit\b/i,
    text: "Groupe de course. Quand il y a trop de pilotes pour un seul serveur, la grille est divisée en plusieurs courses (splits). « Split unique » : tout le monde court ensemble." },
  { key: "steam", label: "Steam ID", re: /\bSteam ID\b/i,
    text: "Votre identifiant Steam à 17 chiffres (il commence par 7656119…). Il sert à vous inscrire sur le serveur de course. Vous le trouvez dans Steam, menu Compte > Détails du compte." }
];
const TERM_AUTO = "h2,h3,h4,h5,th,strong,dt";
const TERM_SKIP = "nav,footer,button,a,select,option,textarea,input,[contenteditable],[data-edit-section],.term-tip,.no-glossary";

function findTerm(text) { return GLOSSARY.find(t => t.re.test(text)); }

function addTermInfo(el, term) {
  if (!term || el.querySelector(":scope > .term-info")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "term-info";
  btn.dataset.termKey = term.key;
  btn.setAttribute("aria-label", `Explication : ${term.label}`);
  btn.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-info"></use></svg>';
  el.appendChild(btn);
}

function annotateTerms(root) {
  if (!root || root.nodeType !== Node.ELEMENT_NODE || root.closest(TERM_SKIP)) return;
  const candidates = [];
  if (root.matches(`${TERM_AUTO},[data-term]`)) candidates.push(root);
  root.querySelectorAll(`${TERM_AUTO},[data-term]`).forEach(el => candidates.push(el));
  candidates.forEach(el => {
    if (el.closest(TERM_SKIP)) return;
    if (el.dataset.term) { addTermInfo(el, GLOSSARY.find(t => t.key === el.dataset.term)); return; }
    const text = (el.textContent || "").trim();
    if (!text || text.length > 45) return;                 // seulement les libellés courts
    if (el.querySelector(TERM_AUTO + ",[data-term]")) return; // l'enfant portera l'icône
    addTermInfo(el, findTerm(text));
  });
}

function initGlossaryTips() {
  const tip = document.createElement("div");
  tip.className = "term-tip";
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  document.body.appendChild(tip);
  let current = null;

  const show = (btn) => {
    const term = GLOSSARY.find(t => t.key === btn.dataset.termKey);
    if (!term) return;
    current = btn;
    tip.innerHTML = `<strong>${escapeHtml(term.label)}</strong><span>${escapeHtml(term.text)}</span>`;
    tip.hidden = false;
    const r = btn.getBoundingClientRect();
    const w = Math.min(320, window.innerWidth - 24);
    tip.style.width = `${w}px`;
    const left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 12));
    tip.style.left = `${left}px`;
    const below = r.bottom + 10 + tip.offsetHeight < window.innerHeight;
    tip.style.top = `${below ? r.bottom + 8 : r.top - tip.offsetHeight - 8}px`;
    btn.setAttribute("aria-expanded", "true");
  };
  const hide = () => {
    if (current) current.setAttribute("aria-expanded", "false");
    current = null;
    tip.hidden = true;
  };

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".term-info");
    if (btn) {
      e.preventDefault(); e.stopPropagation();
      current === btn ? hide() : show(btn);
    } else if (current && !e.target.closest(".term-tip")) hide();
  }, true);
  document.addEventListener("pointerover", (e) => {
    const btn = e.target.closest?.(".term-info");
    if (btn && e.pointerType === "mouse") show(btn);
  });
  document.addEventListener("pointerout", (e) => {
    if (e.pointerType === "mouse" && e.target.closest?.(".term-info") && !e.relatedTarget?.closest?.(".term-info")) hide();
  });
  document.addEventListener("focusin", (e) => { if (e.target.matches?.(".term-info")) show(e.target); });
  document.addEventListener("focusout", (e) => { if (e.target.matches?.(".term-info")) hide(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
  window.addEventListener("scroll", hide, { passive: true });
  window.addEventListener("resize", hide);
}

function initEmojiIcons() {
  convertEmojis(document.body);
  annotateTerms(document.body);
  initGlossaryTips();
  new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "characterData") {
        convertEmojis(m.target);
        annotateTerms(m.target.parentElement);
      } else {
        m.addedNodes.forEach(convertEmojis);
        m.addedNodes.forEach(n => annotateTerms(n.nodeType === Node.ELEMENT_NODE ? n : n.parentElement));
      }
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
function injectIconSprite() {
  if (document.getElementById("icon-sprite")) return;
  const symbols = Object.entries(ICONS)
    .map(([name, paths]) => `<symbol id="i-${name}" viewBox="0 0 24 24">${paths}</symbol>`).join("");
  document.body.insertAdjacentHTML("afterbegin",
    `<svg id="icon-sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">${symbols}</svg>`);
}

// ====== DIAPORAMA D'ARRIÈRE-PLAN (fondu enchaîné) ======
// Images WebP compressées (dossier bg/). Pour en ajouter/retirer une : modifier cette liste.
const BG_IMAGES = [
    "bg_ec_1", "bg_ec_2", "bg_ec_3", "bg_ec_4", "bg_ec_6", "bg_ec_7",
    "bg_es_1", "bg_es_2", "bg_es_3", "bg_es_4", "bg_es_5"
].map(n => `bg/${n}.webp`);
const BG_DURATION = 6000; // temps d'affichage de chaque image (ms)

function initBackgroundSlideshow() {
    if (document.getElementById("bg-slideshow")) return;
    const box = document.createElement("div");
    box.id = "bg-slideshow";
    box.setAttribute("aria-hidden", "true");
    const layers = [document.createElement("div"), document.createElement("div")];
    layers.forEach(l => { l.className = "bg-layer"; box.appendChild(l); });
    document.body.prepend(box);

    // L'image suivante n'est affichée qu'une fois entièrement téléchargée
    const load = (src) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = src;
    });

    let index = Math.floor(Math.random() * BG_IMAGES.length);
    let front = 0;

    const show = async (i) => {
        if (!(await load(BG_IMAGES[i]))) return;
        const next = layers[1 - front];
        next.style.backgroundImage = `url('${BG_IMAGES[i]}')`;
        next.classList.add("is-visible");
        layers[front].classList.remove("is-visible");
        front = 1 - front;
    };

    show(index);

    // Pas d'animation si l'utilisateur a demandé à réduire les mouvements
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setInterval(() => {
        if (document.hidden) return; // en pause quand l'onglet n'est pas visible
        index = (index + 1) % BG_IMAGES.length;
        show(index);
    }, BG_DURATION);
}

// ====== BANDEAU DÉFILANT DU BAS (accueil, contact) ======
// Recopie 3 fois la liste des logos pour que le défilement soit continu
function initScrollingBanner() {
    const track = document.getElementById("bannerTrack");
    const block = track?.querySelector(".banner-items");
    if (!block || track.dataset.ready) return;
    track.dataset.ready = "1";
    for (let i = 0; i < 3; i++) track.appendChild(block.cloneNode(true));
}

// ====== PIED DE PAGE COMMUN (ajouté automatiquement en bas de chaque page) ======
function injectFooter() {
    if (document.querySelector(".site-footer")) return;
    const year = Math.max(2026, new Date().getFullYear());
    const social = (href, img, label) =>
        `<a href="${href}" target="_blank" rel="noopener noreferrer" title="${label}" aria-label="${label}"><img src="logos/${img}" alt=""></a>`;
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="footer-inner">
        <div class="footer-brand">
          <a href="index.html"><img src="meka.svg" alt="MEKA SimRacing" class="footer-logo"></a>
          <p>Le simracing de l'association MEKA : championnat ESTACUP et équipe eSport, à l'ESTACA Laval.</p>
        </div>
        <nav class="footer-links" aria-label="Liens du pied de page">
          <a href="contact.html">Contact</a>
          <a href="partenaires.html">Partenaires</a>
          <a href="mentions-legales.html">Mentions légales</a>
          <a href="confidentialite.html">Confidentialité</a>
        </nav>
        <div class="footer-social">
          ${social("https://discord.gg/jB6yDhQFyw", "discord-logo.png", "Discord")}
          ${social("https://www.instagram.com/team_meka", "insta-logo.png", "Instagram")}
          ${social("https://www.youtube.com/@asso_meka", "youtube-logo.png", "YouTube")}
          ${social("https://twitch.tv/asso_meka", "twitch-logo.png", "Twitch")}
          ${social("https://www.tiktok.com/@team_meka", "tiktok-logo.png", "TikTok")}
        </div>
      </div>
      <p class="footer-copy">© ${year} MEKA SimRacing · Association MEKA · <a href="mailto:meka@estaca.eu">meka@estaca.eu</a></p>`;
    document.body.appendChild(footer);
}

// Lancement de l'injection
function initPage() {
    injectIconSprite();
    initBackgroundSlideshow();
    injectNavbar();
    initScrollingBanner();
    injectFooter();
    initEmojiIcons();
}
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPage);
} else {
    initPage();
}

// ====== SYSTÈME DE NOTIFICATIONS GLOBALES (TOASTS & CONFIRM) ======
window.showToast = function(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = message;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => toast.remove());
  }, 4000);
};

window.showConfirm = function(message) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = `
      <div class="confirm-box">
        <p>${message.replace(/\n/g, '<br>')}</p>
        <div class="confirm-actions">
          <button id="btnConfirmCancel" class="btn-cancel">Annuler</button>
          <button id="btnConfirmOk" class="btn-ok">Confirmer</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('btnConfirmCancel').onclick = () => {
      overlay.remove(); resolve(false);
    };
    document.getElementById('btnConfirmOk').onclick = () => {
      overlay.remove(); resolve(true);
    };
  });
};
