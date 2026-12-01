/* =========================================================
   BersihKita — Halaman Dashboard Nasabah
   ========================================================= */

// Pastikan hanya pengguna dengan role "nasabah" yang bisa mengakses halaman ini
guard("nasabah");

// Ambil data sesi nasabah yang sedang login dan tampilkan namanya di UI
const session = getSession();
document.getElementById("userName").textContent = session.name;
document.getElementById("greetName").textContent = session.name;

/**
 * Membuat efek animasi angka naik secara bertahap (ease-out) pada kartu statistik.
 */
function animateNumber(el, target, formatter, duration = 650) {
  const startTime = performance.now();

  function update(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(target * eased);
    el.textContent = formatter(current);

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = formatter(target);
    }
  }

  requestAnimationFrame(update);
}

/**
 * Mengambil data saldo, total berat sampah, dan riwayat setoran khusus milik nasabah aktif,
 * lalu menampilkannya ke kartu ringkasan dan tabel riwayat.
 */
function renderNasabahPage() {
  const users = DB.users();
  const me = users.find((u) => u.id === session.id);

  // Filter transaksi milik nasabah ini dan urutkan dari yang terbaru
  const myTx = DB.transactions()
    .filter((t) => t.user_id === session.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const cats = DB.categories();

  // Hitung total berat sampah (kg) yang sudah disetor nasabah
  const totalSampah = myTx.reduce((s, t) => s + Number(t.weight_kg), 0);

  // Tampilkan 3 angka statistik dengan animasi
  animateNumber(
    document.getElementById("mySaldo"),
    me ? Number(me.balance) : 0,
    formatRp
  );
  animateNumber(
    document.getElementById("mySampah"),
    totalSampah,
    (v) => v + " kg"
  );
  animateNumber(
    document.getElementById("myTransaksi"),
    myTx.length,
    (v) => v
  );

  // Isi tabel riwayat setoran nasabah
  const tbody = document.getElementById("myTransaksiBody");
  tbody.innerHTML = "";

  if (!myTx.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="muted">Belum ada transaksi.</td></tr>`;
    return;
  }

  myTx.forEach((t) => {
    const c = cats.find((x) => x.id === t.waste_category_id);
    const badge =
      t.status === "Selesai"
        ? "badge-done"
        : t.status === "Pending"
          ? "badge-pending"
          : "badge-rejected";

    tbody.innerHTML += `
      <tr>
        <td>${formatDate(t.created_at)}</td>
        <td>${c ? c.name : "-"}</td>
        <td>${t.weight_kg} kg</td>
        <td>${formatRp(t.total_price)}</td>
        <td><span class="badge ${badge}">${t.status}</span></td>
      </tr>`;
  });
}

// Render halaman nasabah saat pertama kali dibuka
renderNasabahPage();