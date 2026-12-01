/* =========================================================
   BersihKita — Peta Lokasi Titik Sampah & E-Waste Karawang
   ========================================================= */

// Daftar titik lokasi pengumpulan sampah, dropbox B3, dan vending machine daur ulang
const petaLocations = [
  {
    name: "DLHK Kabupaten Karawang (Dropbox E-Waste & B3)",
    type: "B3 & E-Waste",
    badgeClass: "badge-red",
    address: "Jl. Jenderal Ahmad Yani No. 1, Karawang Barat",
    query: "Dinas Lingkungan Hidup dan Kebersihan Kabupaten Karawang",
  },
  {
    name: "Bank Sampah Induk Karawang",
    type: "Bank Sampah",
    badgeClass: "badge-green",
    address: "Kecamatan Karawang Barat, Kabupaten Karawang",
    query: "Bank Sampah Karawang",
  },
  {
    name: "Resinda Park Mall — Titik Daur Ulang / RVM",
    type: "Vending Machine / Daur Ulang",
    badgeClass: "badge-blue",
    address: "Jl. Resinda Raya No. 2, Purwadana, Telukjambe Timur, Karawang",
    query: "Resinda Park Mall Karawang",
  },
  {
    name: "Karawang Central Plaza (KCP) — Area Galuh Mas",
    type: "Titik Drop-off",
    badgeClass: "badge-blue",
    address: "Jl. Galuh Mas Raya, Sukaharja, Telukjambe Timur, Karawang",
    query: "Karawang Central Plaza",
  },
];

/* ---------- Referensi Elemen DOM ---------- */
const petaList = document.getElementById("petaList");
const petaIframe = document.getElementById("petaIframe");
const petaSelectedName = document.getElementById("petaSelectedName");
const petaDirectionLink = document.getElementById("petaDirectionLink");

/**
 * Memperbarui tampilan embed Google Maps, judul lokasi terpilih,
 * link arah rute Google Maps, dan status aktif pada daftar kartu lokasi.
 */
function selectLocation(idx) {
  const loc = petaLocations[idx];
  if (!loc) return;

  const encoded = encodeURIComponent(loc.query);

  if (petaIframe) {
    petaIframe.src = `https://maps.google.com/maps?q=${encoded}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }
  if (petaSelectedName) {
    petaSelectedName.textContent = loc.name;
  }
  if (petaDirectionLink) {
    petaDirectionLink.href = `https://www.google.com/maps/search/?api=1&query=${encoded}`;
  }

  document.querySelectorAll(".peta-item").forEach((el, i) => {
    el.classList.toggle("active", i === idx);
  });
}

/* ---------- Render Daftar Lokasi & Event Listener ---------- */
if (petaList) {
  petaList.innerHTML = petaLocations
    .map(
      (loc, idx) => `
      <button type="button" class="peta-item ${idx === 0 ? "active" : ""}" data-idx="${idx}">
        <span class="edu-badge ${loc.badgeClass}">${loc.type}</span>
        <h3>${loc.name}</h3>
        <p>${loc.address}</p>
      </button>
    `
    )
    .join("");

  // Ganti titik lokasi peta saat kartu diklik
  petaList.addEventListener("click", (e) => {
    const item = e.target.closest(".peta-item");
    if (!item) return;
    selectLocation(Number(item.dataset.idx));
  });

  // Pilih lokasi pertama sebagai tampilan default
  selectLocation(0);
}