/* =========================================================
   BersihKita — Dashboard Admin (Manajemen Nasabah, Transaksi, Harga, Lokasi)
   ========================================================= */

// Pastikan hanya pengguna dengan role "admin" yang bisa membuka halaman ini
guard("admin");

// Ambil data sesi admin dan tampilkan namanya di sidebar
const session = getSession();
document.getElementById("adminName").textContent = session.name;

/* ---------- Helper Animasi Angka ---------- */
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

/* ---------- Navigasi Tab Sidebar ---------- */
const navItems = document.querySelectorAll(".nav-item[data-tab]");
const pageTitle = document.getElementById("pageTitle");

navItems.forEach((item) => {
  item.addEventListener("click", (e) => {
    e.preventDefault();
    const tab = item.dataset.tab;

    // Ubah status aktif menu sidebar
    navItems.forEach((n) => n.classList.remove("active"));
    item.classList.add("active");

    // Tampilkan panel konten tab yang dipilih dan perbarui judul topbar
    document
      .querySelectorAll(".tab-panel")
      .forEach((p) => p.classList.remove("active"));
    document.getElementById("tab-" + tab).classList.add("active");
    pageTitle.textContent = item.textContent.replace(/^[^\w]*\s*/, "");
  });
});

/* ---------- 1. Tab Dashboard: Ringkasan Statistik & Progress Kategori ---------- */
function renderDashboard() {
  const users = DB.users().filter((u) => u.role === "nasabah");
  const tx = DB.transactions();
  const cats = DB.categories();

  const totalSampah = tx.reduce((s, t) => s + Number(t.weight_kg), 0);
  const totalSaldo = users.reduce((s, u) => s + Number(u.balance), 0);

  // Tampilkan 4 kartu statistik utama dengan animasi
  animateNumber(document.getElementById("statNasabah"), users.length, (v) => v);
  animateNumber(document.getElementById("statSampah"), totalSampah, (v) =>
    v.toLocaleString("id-ID")
  );
  animateNumber(document.getElementById("statSaldo"), totalSaldo, formatRp);
  animateNumber(document.getElementById("statTransaksi"), tx.length, (v) => v);

  // Hitung total berat sampah terkumpul per kategori untuk grafik batang
  const perCat = cats.map((c) => {
    const total = tx
      .filter((t) => t.waste_category_id === c.id)
      .reduce((s, t) => s + Number(t.weight_kg), 0);
    return { name: c.name, total };
  });
  const max = Math.max(...perCat.map((p) => p.total), 1);

  const list = document.getElementById("progressList");
  list.innerHTML = "";

  perCat.forEach((p) => {
    const pct = (p.total / max) * 100;
    list.innerHTML += `
      <div class="progress-item">
        <div class="progress-head">
          <strong>${p.name}</strong>
          <span>${p.total} kg</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" data-width="${pct}%" style="width: 0%"></div>
        </div>
      </div>`;
  });

  // Jalankan animasi lebar progress bar setelah elemen dirender
  requestAnimationFrame(() => {
    list.querySelectorAll(".progress-fill").forEach((bar) => {
      bar.style.width = bar.dataset.width;
    });
  });
}

/* ---------- 2. Tab Nasabah: Tabel & Hapus Data Nasabah ---------- */
function renderNasabah() {
  const tbody = document.getElementById("nasabahTableBody");
  const users = DB.users().filter((u) => u.role === "nasabah");
  tbody.innerHTML = "";

  if (!users.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="muted">Belum ada nasabah.</td></tr>`;
    return;
  }

  users.forEach((u) => {
    tbody.innerHTML += `
      <tr>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.phone}</td>
        <td>${formatRp(u.balance)}</td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-primary btn-sm" onclick="editNasabah(${u.id})">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="hapusNasabah(${u.id})">Hapus</button>
          </div>
        </td>
      </tr>`;
  });
}

// Menghapus data nasabah berdasarkan ID
window.hapusNasabah = (id) => {
  if (!confirm("Hapus nasabah ini?")) return;
  const users = DB.users().filter((u) => u.id !== id);
  DB.saveUsers(users);
  renderNasabah();
  renderDashboard();
};

/* ---------- 3. Tab Transaksi: Tabel & Persetujuan Setoran ---------- */
function renderTransaksi() {
  const tbody = document.getElementById("transaksiTableBody");
  const tx = DB.transactions()
    .slice()
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const users = DB.users();
  const cats = DB.categories();

  tbody.innerHTML = "";

  if (!tx.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="muted">Belum ada transaksi.</td></tr>`;
    return;
  }

  tx.forEach((t) => {
    const u = users.find((x) => x.id === t.user_id);
    const c = cats.find((x) => x.id === t.waste_category_id);
    const badge =
      t.status === "Selesai"
        ? "badge-done"
        : t.status === "Pending"
          ? "badge-pending"
          : "badge-rejected";

    // Tampilkan tombol "Setujui" jika transaksi masih berstatus Pending
    let actionBtn = "-";
    if (t.status === "Pending") {
      actionBtn = `<button class="btn btn-primary btn-sm" onclick="selesaikanTransaksi(${t.id})">Setujui</button>`;
    }

    tbody.innerHTML += `
      <tr>
        <td>${formatDate(t.created_at)}</td>
        <td>${u ? u.name : "-"}</td>
        <td>${c ? c.name : "-"}</td>
        <td>${t.weight_kg} kg</td>
        <td>${formatRp(t.total_price)}</td>
        <td><span class="badge ${badge}">${t.status}</span></td>
        <td><div class="action-buttons">${actionBtn}</div></td>
      </tr>`;
  });
}

// Mengubah status transaksi Pending menjadi Selesai dan otomatis menambah saldo nasabah
window.selesaikanTransaksi = (id) => {
  if (!confirm("Ubah status menjadi Selesai dan tambahkan saldo ke nasabah?"))
    return;

  const tx = DB.transactions();
  const transaksi = tx.find((t) => t.id === id);
  if (!transaksi || transaksi.status === "Selesai") return;

  transaksi.status = "Selesai";
  DB.saveTransactions(tx);

  const users = DB.users();
  const u = users.find((x) => x.id === transaksi.user_id);
  if (u) {
    u.balance = Number(u.balance) + Number(transaksi.total_price);
    DB.saveUsers(users);
  }

  renderTransaksi();
  renderDashboard();
  renderNasabah();
};

/* ---------- 4. Tab Harga Sampah: Tabel Daftar Kategori ---------- */
function renderHarga() {
  const tbody = document.getElementById("hargaTableBody");
  tbody.innerHTML = "";

  DB.categories().forEach((c) => {
    tbody.innerHTML += `
      <tr>
        <td>${c.name}</td>
        <td>${formatRp(c.price_per_kg)}</td>
        <td>${c.unit}</td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-primary btn-sm" onclick="editHarga(${c.id})">Edit</button>
          </div>
        </td>
      </tr>`;
  });
}

/* ---------- 5. Tab Lokasi: Tabel Daftar Titik Drop-off ---------- */
function renderLokasi() {
  const tbody = document.getElementById("lokasiTableBody");
  tbody.innerHTML = "";

  DB.locations().forEach((l) => {
    tbody.innerHTML += `
      <tr>
        <td>${l.name}</td>
        <td>${l.address}</td>
        <td>${l.hours}</td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-primary btn-sm" onclick="editLokasi(${l.id})">Edit</button>
          </div>
        </td>
      </tr>`;
  });
}

/* ---------- Modal 1: Tambah / Edit Nasabah ---------- */
const modalNasabah = document.getElementById("modalNasabah");

document.getElementById("addNasabahBtn").addEventListener("click", () => {
  document.getElementById("formNasabah").reset();
  document.getElementById("nId").value = "";
  document.getElementById("modalNasabahTitle").textContent = "Tambah Nasabah";
  modalNasabah.classList.add("show");
});

window.editNasabah = (id) => {
  const u = DB.users().find((x) => x.id === id);
  if (!u) return;
  document.getElementById("nId").value = u.id;
  document.getElementById("nName").value = u.name;
  document.getElementById("nEmail").value = u.email;
  document.getElementById("nPhone").value = u.phone;
  document.getElementById("modalNasabahTitle").textContent = "Edit Nasabah";
  modalNasabah.classList.add("show");
};

modalNasabah
  .querySelector("[data-close]")
  .addEventListener("click", () => modalNasabah.classList.remove("show"));

document.getElementById("formNasabah").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("nId").value;
  const name = document.getElementById("nName").value.trim();
  const email = document.getElementById("nEmail").value.trim().toLowerCase();
  const phone = document.getElementById("nPhone").value.trim();
  const users = DB.users();

  // Cegah duplikasi email antar pengguna
  const duplicate = users.find(
    (u) => u.email.toLowerCase() === email && u.id !== Number(id)
  );
  if (duplicate) {
    alert("Email sudah terdaftar!");
    return;
  }

  if (id) {
    // Update data nasabah yang sudah ada
    const user = users.find((u) => u.id === Number(id));
    user.name = name;
    user.email = email;
    user.phone = phone;
  } else {
    // Tambah nasabah baru dengan password default "nasabah123"
    users.push({
      id: DB.nextId(users),
      name,
      email,
      password: "nasabah123",
      role: "nasabah",
      phone,
      balance: 0,
    });
  }

  DB.saveUsers(users);
  modalNasabah.classList.remove("show");
  renderNasabah();
  renderDashboard();
  populateTransaksiSelects();
});

/* ---------- Modal 2: Input Transaksi Setoran Sampah ---------- */
const modalTransaksi = document.getElementById("modalTransaksi");

// Mengisi opsi dropdown Nasabah dan Kategori Sampah pada modal transaksi
function populateTransaksiSelects() {
  const nasabahSel = document.getElementById("tNasabah");
  nasabahSel.innerHTML = DB.users()
    .filter((u) => u.role === "nasabah")
    .map((u) => `<option value="${u.id}">${u.name}</option>`)
    .join("");

  const katSel = document.getElementById("tKategori");
  katSel.innerHTML = DB.categories()
    .map(
      (c) =>
        `<option value="${c.id}">${c.name} — ${formatRp(c.price_per_kg)}/kg</option>`
    )
    .join("");
}

document.getElementById("addTransaksiBtn").addEventListener("click", () => {
  document.getElementById("formTransaksi").reset();
  populateTransaksiSelects();
  document.getElementById("tTanggal").valueAsDate = new Date(); // Default tanggal hari ini
  modalTransaksi.classList.add("show");
});

modalTransaksi
  .querySelector("[data-close]")
  .addEventListener("click", () => modalTransaksi.classList.remove("show"));

document.getElementById("formTransaksi").addEventListener("submit", (e) => {
  e.preventDefault();
  const userId = Number(document.getElementById("tNasabah").value);
  const catId = Number(document.getElementById("tKategori").value);
  const berat = Number(document.getElementById("tBerat").value);
  const tgl = document.getElementById("tTanggal").value;
  const status = document.getElementById("tStatus").value;

  const cat = DB.categories().find((c) => c.id === catId);
  const total = berat * cat.price_per_kg;

  const tx = DB.transactions();
  tx.push({
    id: DB.nextId(tx),
    user_id: userId,
    admin_id: session.id,
    waste_category_id: catId,
    weight_kg: berat,
    total_price: total,
    status,
    created_at: new Date(tgl).toISOString(),
  });
  DB.saveTransactions(tx);

  // Jika status langsung "Selesai", otomatis tambahkan total nilai ke saldo nasabah
  if (status === "Selesai") {
    const users = DB.users();
    const u = users.find((x) => x.id === userId);
    if (u) u.balance = Number(u.balance) + total;
    DB.saveUsers(users);
  }

  modalTransaksi.classList.remove("show");
  renderTransaksi();
  renderDashboard();
  renderNasabah();
});

/* ---------- Modal 3: Tambah / Edit Kategori & Harga Sampah ---------- */
const modalHarga = document.getElementById("modalHarga");

document.getElementById("addHargaBtn").addEventListener("click", () => {
  document.getElementById("formHarga").reset();
  document.getElementById("hId").value = "";
  document.getElementById("modalHargaTitle").textContent =
    "Tambah Kategori Sampah";
  modalHarga.classList.add("show");
});

window.editHarga = (id) => {
  const c = DB.categories().find((x) => x.id === id);
  if (!c) return;
  document.getElementById("hId").value = c.id;
  document.getElementById("hName").value = c.name;
  document.getElementById("hPrice").value = c.price_per_kg;
  document.getElementById("hUnit").value = c.unit;
  document.getElementById("modalHargaTitle").textContent =
    "Edit Kategori Sampah";
  modalHarga.classList.add("show");
};

modalHarga
  .querySelector("[data-close]")
  .addEventListener("click", () => modalHarga.classList.remove("show"));

document.getElementById("formHarga").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("hId").value;
  const name = document.getElementById("hName").value.trim();
  const price = Number(document.getElementById("hPrice").value);
  const unit = document.getElementById("hUnit").value.trim();
  const cats = DB.categories();

  if (id) {
    const cat = cats.find((c) => c.id === Number(id));
    cat.name = name;
    cat.price_per_kg = price;
    cat.unit = unit;
  } else {
    cats.push({ id: DB.nextId(cats), name, price_per_kg: price, unit });
  }

  DB.saveCategories(cats);
  modalHarga.classList.remove("show");
  renderHarga();
  renderDashboard();
  populateTransaksiSelects();
});

/* ---------- Modal 4: Tambah / Edit Titik Lokasi ---------- */
const modalLokasi = document.getElementById("modalLokasi");

document.getElementById("addLokasiBtn").addEventListener("click", () => {
  document.getElementById("formLokasi").reset();
  document.getElementById("lId").value = "";
  document.getElementById("modalLokasiTitle").textContent = "Tambah Lokasi";
  modalLokasi.classList.add("show");
});

window.editLokasi = (id) => {
  const l = DB.locations().find((x) => x.id === id);
  if (!l) return;
  document.getElementById("lId").value = l.id;
  document.getElementById("lName").value = l.name;
  document.getElementById("lAddress").value = l.address;
  document.getElementById("lHours").value = l.hours;
  document.getElementById("modalLokasiTitle").textContent = "Edit Lokasi";
  modalLokasi.classList.add("show");
};

modalLokasi
  .querySelector("[data-close]")
  .addEventListener("click", () => modalLokasi.classList.remove("show"));

document.getElementById("formLokasi").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("lId").value;
  const name = document.getElementById("lName").value.trim();
  const address = document.getElementById("lAddress").value.trim();
  const hours = document.getElementById("lHours").value.trim();
  const locs = DB.locations();

  if (id) {
    const loc = locs.find((l) => l.id === Number(id));
    loc.name = name;
    loc.address = address;
    loc.hours = hours;
  } else {
    locs.push({ id: DB.nextId(locs), name, address, hours });
  }

  DB.saveLocations(locs);
  modalLokasi.classList.remove("show");
  renderLokasi();
});

/* ---------- Inisialisasi Awal Semua Tampilan Admin ---------- */
renderDashboard();
renderNasabah();
renderTransaksi();
renderHarga();
renderLokasi();
populateTransaksiSelects();