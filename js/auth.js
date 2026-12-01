/* =========================================================
   BersihKita — Auth (Simulasi Login & Manajemen Sesi)
   ========================================================= */

const SESSION_WINDOW_PREFIX = "BERSIHKITA_SESSION:";

/**
 * Mengambil data sesi pengguna yang sedang login.
 * Mendukung localStorage maupun fallback window.name agar tetap berjalan lancar
 * meskipun dibuka langsung dari folder lokal tanpa server (protokol file://).
 */
function getSession() {
  try {
    const s = localStorage.getItem(DB_KEYS.session);
    if (s) return JSON.parse(s);
  } catch {
    // Abaikan jika localStorage dibatasi browser
  }

  // Fallback: baca sesi dari window.name (mengatasi isolasi localStorage pada file://)
  try {
    if (window.name && window.name.startsWith(SESSION_WINDOW_PREFIX)) {
      const raw = window.name.slice(SESSION_WINDOW_PREFIX.length);
      const parsed = JSON.parse(raw);
      if (parsed && parsed.role) {
        localStorage.setItem(DB_KEYS.session, JSON.stringify(parsed));
        return parsed;
      }
    }
  } catch {
    window.name = "";
  }

  return null;
}

/**
 * Menyimpan data sesi pengguna ke localStorage dan window.name saat berhasil login.
 */
function setSession(user) {
  const sessionData = JSON.stringify({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  try {
    localStorage.setItem(DB_KEYS.session, sessionData);
  } catch {
    // Abaikan jika localStorage dibatasi
  }

  window.name = SESSION_WINDOW_PREFIX + sessionData;
}

/**
 * Menghapus data sesi dari localStorage dan window.name (saat logout atau akses ditolak).
 */
function clearSession() {
  try {
    localStorage.removeItem(DB_KEYS.session);
  } catch {
    // Abaikan jika localStorage dibatasi
  }

  if (window.name && window.name.startsWith(SESSION_WINDOW_PREFIX)) {
    window.name = "";
  }
}

/**
 * Proteksi halaman (Route Guard):
 * Memastikan hanya role yang sesuai ("admin" atau "nasabah") yang bisa mengakses halaman.
 * Jika tidak valid, pengguna diarahkan ke halaman login dengan penanda anti-loop.
 */
function guard(requiredRole, redirectTo = "login.html") {
  const s = getSession();
  if (!s || s.role !== requiredRole) {
    clearSession();
    const separator = redirectTo.includes("?") ? "&" : "?";
    window.location.replace(`${redirectTo}${separator}expired=1`);
  }
}

/* ---------- Pengecekan Data Awal Pengguna ---------- */
if (typeof DB !== "undefined" && DB.users().length === 0) {
  localStorage.removeItem(DB_KEYS.users);
  if (typeof seedData === "function") seedData();
}

/* ---------- Logika Halaman Login (login.html) ---------- */
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  const params = new URLSearchParams(window.location.search);
  const isExpiredRedirect = params.get("expired") === "1";

  // Jika pengguna sudah login sebelumnya (dan bukan hasil redirect gagal), arahkan ke dashboard
  const existing = getSession();
  if (
    !isExpiredRedirect &&
    existing &&
    (existing.role === "admin" || existing.role === "nasabah")
  ) {
    window.location.replace(
      existing.role === "admin" ? "admin.html" : "nasabah.html"
    );
  }

  const errEl = document.getElementById("loginError");
  const authCard = document.querySelector(".auth-card");

  // Memicu animasi getar (shake) pada kartu login ketika terjadi kesalahan input
  function triggerShake() {
    if (!authCard) return;
    authCard.classList.remove("shake-error");
    void authCard.offsetWidth;
    authCard.classList.add("shake-error");
  }

  // Menangani pengiriman form login
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (typeof DB === "undefined") {
      errEl.textContent = "Error: file js/data.js tidak ditemukan.";
      triggerShake();
      return;
    }

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value.trim();

    const user = DB.users().find(
      (u) => u.email.toLowerCase() === email && u.password === password
    );

    if (!user) {
      errEl.textContent = "Email atau password salah.";
      triggerShake();
      return;
    }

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