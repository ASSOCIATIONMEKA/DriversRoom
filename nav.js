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
          <a href="https://www.helloasso.com/associations/meka" target="_blank" rel="noopener noreferrer">L'ASSOCIATION</a>
          
          <div class="dropdown">
            <a href="#" class="dropbtn" onclick="return false;">NOS COMPÉTITIONS ▾</a>
            <div class="dropdown-content">
              <a href="estacup-s10.html">🟢 EstaCup S10</a>
              <a href="estacup-s9.html">⚪ EstaCup S9</a>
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
};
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

// Lancement de l'injection
function initPage() {
    injectIconSprite();
    initBackgroundSlideshow();
    injectNavbar();
    initScrollingBanner();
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
