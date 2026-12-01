/* =========================================================
   BersihKita — Interaksi Cek Sampah, Animasi Scroll & Menu Mobile
   ========================================================= */

// Kamus panduan pemilahan untuk fitur interaktif "Cek Sampah: Dibuang ke Mana?"
const wasteGuide = {
  baterai: {
    name: "Baterai Bekas",
    category: "Sampah B3",
    icon: "🔋",
    bg: "#fdf1ef",
    badgeColor: "#e5533d",
    tip: "Harus dibuang ke tempat sampah khusus B3 / e-waste. Jangan dicampur dengan sampah rumah tangga.",
  },
  "sayur-buah": {
    name: "Sampah Sayur & Buah",
    category: "Sampah Organik",
    icon: "🥬",
    bg: "#eef8ee",
    badgeColor: "#4caf50",
    tip: "Pisahkan dari plastik pembungkus, lalu masukkan ke tempat sampah organik atau olah menjadi kompos dan eco-enzyme.",
  },
  "botol-plastik": {
    name: "Botol Plastik",
    category: "Sampah Anorganik",
    icon: "🧴",
    bg: "#edf6fc",
    badgeColor: "#2b8fd9",
    tip: "Bilas bersih, remas agar hemat ruang, lalu setor ke Bank Sampah BersihKita.",
  },
  kardus: {
    name: "Kardus",
    category: "Sampah Anorganik",
    icon: "📦",
    bg: "#edf6fc",
    badgeColor: "#2b8fd9",
    tip: "Lipat rapi dan jaga tetap kering agar bernilai jual saat disetor ke Bank Sampah.",
  },
  "sisa-makanan": {
    name: "Sisa Makanan",
    category: "Sampah Organik",
    icon: "🍛",
    bg: "#eef8ee",
    badgeColor: "#4caf50",
    tip: "Tiriskan kuah atau minyak berlebih terlebih dahulu, lalu masukkan ke tempat sampah organik atau komposter rumah tangga.",
  },
  "lampu-neon": {
    name: "Lampu Neon",
    category: "Sampah B3",
    icon: "💡",
    bg: "#fdf1ef",
    badgeColor: "#e5533d",
    tip: "Jangan dipecahkan karena mengandung merkuri. Simpan hati-hati dan serahkan ke titik B3.",
  },
  kaleng: {
    name: "Kaleng Minuman",
    category: "Sampah Anorganik",
    icon: "🥫",
    bg: "#edf6fc",
    badgeColor: "#2b8fd9",
    tip: "Bilas bagian dalam hingga bersih lalu kumpulkan untuk disetor ke Bank Sampah.",
  },
  obat: {
    name: "Obat Kedaluwarsa",
    category: "Sampah B3",
    icon: "💊",
    bg: "#fdf1ef",
    badgeColor: "#e5533d",
    tip: "Pisahkan dari kemasan dan serahkan ke apotek atau fasilitas pengumpulan limbah B3.",
  },
};

/* ---------- Fitur Dropdown Cek Sampah ---------- */
const cekSelect = document.getElementById("cekSelect");
const cekResult = document.getElementById("cekResult");

function renderWasteResult(key) {
  const item = wasteGuide[key];
  if (!item || !cekResult) return;

  cekResult.classList.remove("cek-animate");
  void cekResult.offsetWidth;

  cekResult.style.borderColor = item.badgeColor + "55";
  cekResult.innerHTML = `
    <div class="cek-icon-box" style="background: ${item.bg}">
      ${item.icon}
    </div>
    <div class="cek-info">
      <h3>${item.name}</h3>
      <span class="cek-badge" style="background: ${item.badgeColor}">
        Kategori: ${item.category}
      </span>
      <p>${item.tip}</p>
    </div>
  `;
  cekResult.classList.add("cek-animate");
}

if (cekSelect) {
  renderWasteResult(cekSelect.value);
  cekSelect.addEventListener("change", (e) => {
    renderWasteResult(e.target.value);
  });
}

/* ---------- Animasi Muncul Saat Di-scroll (IntersectionObserver) ---------- */
const revealEls = document.querySelectorAll(".reveal-on-scroll");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

/* ---------- Bayangan Navbar & Penanda Menu Aktif (Scroll-Spy) ---------- */
const siteHeader = document.querySelector(".site-header");
const navLinks = document.querySelectorAll(".site-nav a[href^='#']");
const sections = document.querySelectorAll("section[id]");

window.addEventListener("scroll", () => {
  if (siteHeader) {
    siteHeader.classList.toggle("scrolled", window.scrollY > 20);
  }

  let currentId = "";
  sections.forEach((sec) => {
    const top = sec.offsetTop - 130;
    if (window.scrollY >= top) {
      currentId = sec.getAttribute("id");
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle(
      "active",
      link.getAttribute("href") === `#${currentId}`
    );
  });
});

/* ---------- Menu Hamburger Mobile ---------- */
const navToggle = document.getElementById("navToggle");
const siteNav = document.getElementById("siteNav");

if (navToggle && siteNav) {
  // Buka atau tutup menu saat tombol ☰ / ✕ diklik
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    navToggle.textContent = isOpen ? "✕" : "☰";
    navToggle.setAttribute("aria-expanded", isOpen);
  });

  // Tutup menu otomatis setelah pengguna memilih salah satu link
  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("open");
      navToggle.textContent = "☰";
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Tutup menu jika pengguna mengetuk area di luar navbar
  document.addEventListener("click", (e) => {
    if (
      siteHeader &&
      !siteHeader.contains(e.target) &&
      siteNav.classList.contains("open")
    ) {
      siteNav.classList.remove("open");
      navToggle.textContent = "☰";
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}