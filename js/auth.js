/* =========================================================
   BersihKita — Auth (Simulasi Login & Manajemen Sesi)
   ========================================================= */

/**
 * Mengambil data sesi pengguna yang sedang login dari localStorage.
 * Jika data rusak/tidak valid, sesi otomatis dihapus.
 */
function getSession() {
  try {
    const s = localStorage.getItem(DB_KEYS.session);
    return s ? JSON.parse(s) : null;
  } catch {
    localStorage.removeItem(DB_KEYS.session);
    return null;
  }
}

/**
 * Menyimpan data sesi pengguna (id, nama, email, role) ke localStorage saat berhasil login.
 */
function setSession(user) {
  localStorage.setItem(
    DB_KEYS.session,
    JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    })
  );
}

/**
 * Menghapus data sesi dari localStorage (digunakan saat logout atau akses ditolak).
 */
function clearSession() {
  localStorage.removeItem(DB_KEYS.session);
}

/**
 * Proteksi halaman (Route Guard):
 * Memastikan hanya role yang sesuai (misal: "admin" atau "nasabah") yang bisa membuka halaman.
 * Jika tidak sesuai, pengguna diarahkan kembali ke halaman login.
 */
function guard(requiredRole, redirectTo = "login.html") {
  const s = getSession();
  if (!s || s.role !== requiredRole) {
    clearSession();
    window.location.href = redirectTo;
  }
}

/* ---------- Pengecekan Data Awal Pengguna ---------- */
// Jika data users di localStorage kosong, isi ulang dengan data bawaan dari seedData()
if (typeof DB !== "undefined" && DB.users().length === 0) {
  localStorage.removeItem(DB_KEYS.users);
  if (typeof seedData === "function") seedData();
}

/* ---------- Logika Halaman Login (login.html) ---------- */
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  // Jika pengguna sudah login sebelumnya, langsung arahkan ke dashboard masing-masing
  const existing = getSession();
  if (existing && (existing.role === "admin" || existing.role === "nasabah")) {
    window.location.href =
      existing.role === "admin" ? "admin.html" : "nasabah.html";
  }

  const errEl = document.getElementById("loginError");
  const authCard = document.querySelector(".auth-card");

  // Memicu animasi getar (shake) pada kartu login ketika terjadi kesalahan input
  function triggerShake() {
    if (!authCard) return;
    authCard.classList.remove("shake-error");
    void authCard.offsetWidth; // Trigger reflow agar animasi bisa diputar ulang
    authCard.classList.add("shake-error");
  }

  // Menangani pengiriman form login
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    // Pastikan file data.js sudah dimuat sebelum memproses login
    if (typeof DB === "undefined") {
      errEl.textContent = "Error: file js/data.js tidak ditemukan.";
      triggerShake();
      return;
    }

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value.trim();

    // Mencari kecocokan email dan password di daftar users
    const user = DB.users().find(
      (u) => u.email.toLowerCase() === email && u.password === password
    );

    if (!user) {
      errEl.textContent = "Email atau password salah.";
      triggerShake();
      return;
    }

    // Validasi role yang memiliki halaman dashboard
    if (user.role !== "admin" && user.role !== "nasabah") {
      errEl.textContent = "Halaman untuk role ini belum tersedia.";
      triggerShake();
      return;
    }

    // Simpan sesi dan arahkan pengguna sesuai rolenya
    errEl.textContent = "";
    setSession(user);
    window.location.href =
      user.role === "admin" ? "admin.html" : "nasabah.html";
  });
}

/* ---------- Tombol Keluar (Logout) ---------- */
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    clearSession();
    window.location.href = "login.html";
  });
}