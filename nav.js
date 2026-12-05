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
