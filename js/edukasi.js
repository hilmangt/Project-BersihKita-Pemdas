/* =========================================================
   BersihKita — Halaman Edukasi Video YouTube (Pop-up Modal)
   ========================================================= */

/**
 * Daftar data video edukasi.
 * Mendukung format link youtube.com/watch?v=..., youtu.be/..., atau YouTube Shorts.
 */
const eduVideos = [
  {
    youtubeUrl: "https://www.youtube.com/watch?v=OasbYWF4_S8",
    title: "Mengenal Prinsip 3R: Reduce, Reuse, Recycle",
    category: "3r",
    categoryLabel: "Prinsip 3R",
    badgeClass: "badge-green",
    desc: "Penjelasan sederhana cara mengurangi sampah harian, menggunakan kembali barang layak pakai, dan mendaur ulang untuk menjaga bumi.",
  },
  {
    youtubeUrl: "https://www.youtube.com/watch?v=6jQ7y_qQYUA",
    title: "Cara Memilah & Mendaur Ulang Sampah dengan Benar",
    category: "pemilahan",
    categoryLabel: "Pemilahan Sampah",
    badgeClass: "badge-blue",
    desc: "Panduan memilah sampah rumah tangga berdasarkan jenis material agar mudah diproses ulang dan tidak mencemari lingkungan.",
  },
  {
    youtubeUrl: "https://www.youtube.com/watch?v=_6xlNyWPpB8",
    title: "Ke Mana Perginya Botol Plastik yang Kita Buang?",
    category: "plastik",
    categoryLabel: "Daur Ulang Plastik",
    badgeClass: "badge-red",
    desc: "Animasi edukasi tentang perjalanan sampah plastik jika dibuang sembarangan dibanding jika dipilah dan didaur ulang.",
  },
  {
    youtubeUrl: "https://www.youtube.com/watch?v=HQTUWK7CM-Y",
    title: "Menjaga Lingkungan & Laut dari Sampah Plastik",
    category: "plastik",
    categoryLabel: "Daur Ulang Plastik",
    badgeClass: "badge-blue",
    desc: "Langkah nyata yang bisa dimulai dari rumah untuk mencegah sampah plastik mencemari sungai dan lautan.",
  },
];

/**
 * Mengambil ID unik (11 karakter) dari berbagai jenis URL YouTube.
 */
function extractYouTubeId(url) {
  if (!url) return "";
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : url.trim();
}

/* ---------- Referensi Elemen DOM ---------- */
const eduGrid = document.getElementById("eduGrid");
const eduFilterBar = document.getElementById("eduFilterBar");

// Elemen Pop-up Modal Pemutar Video
const videoModal = document.getElementById("videoModal");
const videoModalIframe = document.getElementById("videoModalIframe");
const videoModalTitle = document.getElementById("videoModalTitle");
const videoModalDesc = document.getElementById("videoModalDesc");
const videoModalBadge = document.getElementById("videoModalBadge");
const videoModalYtLink = document.getElementById("videoModalYtLink");
const videoModalClose = document.getElementById("videoModalClose");

/**
 * Membuka pop-up modal dan langsung memutar video YouTube yang dipilih.
 */
function openVideoModal(video) {
  if (!videoModal || !video) return;
  const videoId = extractYouTubeId(video.youtubeUrl);

  videoModalTitle.textContent = video.title;
  videoModalDesc.textContent = video.desc;
  videoModalBadge.textContent = video.categoryLabel;
  videoModalBadge.className = `edu-badge ${video.badgeClass}`;
  videoModalYtLink.href = `https://www.youtube.com/watch?v=${videoId}`;

  // Gunakan domain youtube-nocookie dengan autoplay saat pop-up dibuka
  videoModalIframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;

  videoModal.hidden = false;
  requestAnimationFrame(() => videoModal.classList.add("open"));
  document.body.style.overflow = "hidden"; // Kunci scroll halaman di belakang modal
}

/**
 * Menutup pop-up modal dan menghentikan video yang sedang diputar.
 */
function closeVideoModal() {
  if (!videoModal) return;
  videoModal.classList.remove("open");
  videoModalIframe.src = ""; // Kosongkan src agar suara/video langsung berhenti
  document.body.style.overflow = "";
  setTimeout(() => {
    videoModal.hidden = true;
  }, 200);
}

/**
 * Menampilkan kartu-kartu video ke dalam grid berdasarkan filter kategori yang dipilih.
 */
function renderEduVideos(filter = "semua") {
  if (!eduGrid) return;
  const filtered =
    filter === "semua"
      ? eduVideos
      : eduVideos.filter((v) => v.category === filter);

  eduGrid.innerHTML = filtered
    .map((video, idx) => {
      const videoId = extractYouTubeId(video.youtubeUrl);
      const thumbUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

      return `
        <button
          type="button"
          class="edu-card edu-card-btn"
          data-index="${eduVideos.indexOf(video)}"
          aria-label="Putar video ${video.title}"
        >
          <div class="edu-thumb-wrap">
            <img
              src="${thumbUrl}"
              alt="${video.title}"
              loading="lazy"
              onerror="this.style.display='none'"
            />
            <div class="edu-play-overlay">
              <span class="edu-play-circle">▶</span>
            </div>
            <span class="edu-yt-pill">YouTube</span>
          </div>
          <div class="edu-card-body">
            <span class="edu-badge ${video.badgeClass}">${video.categoryLabel}</span>
            <h3>${video.title}</h3>
            <p>${video.desc}</p>
            <span class="edu-yt-btn">▶ Putar Video Edukasi</span>
          </div>
        </button>
      `;
    })
    .join("");
}

/* ---------- Event Listeners ---------- */
// Render awal semua video & pasang listener klik kartu video
if (eduGrid) {
  renderEduVideos("semua");

  eduGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".edu-card-btn");
    if (!card) return;
    const video = eduVideos[Number(card.dataset.index)];
    openVideoModal(video);
  });
}

// Filter kategori saat tombol filter diklik
if (eduFilterBar) {
  eduFilterBar.addEventListener("click", (e) => {
    const btn = e.target.closest(".edu-filter-btn");
    if (!btn) return;
    eduFilterBar
      .querySelectorAll(".edu-filter-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderEduVideos(btn.dataset.category);
  });
}

// Tutup modal lewat tombol X
if (videoModalClose) {
  videoModalClose.addEventListener("click", closeVideoModal);
}

// Tutup modal saat area gelap (overlay) di luar kotak video diklik
if (videoModal) {
  videoModal.addEventListener("click", (e) => {
    if (e.target === videoModal) closeVideoModal();
  });
}

// Tutup modal saat tombol Escape (ESC) ditekan di keyboard
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && videoModal && !videoModal.hidden) {
    closeVideoModal();
  }
});