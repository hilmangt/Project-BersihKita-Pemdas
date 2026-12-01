/* =========================================================
   BersihKita — Data Layer (Penyimpanan localStorage)
   ========================================================= */

// Daftar kunci (key) yang digunakan untuk menyimpan data di localStorage browser
const DB_KEYS = {
  users: "ecosync_users",
  categories: "ecosync_categories",
  transactions: "ecosync_transactions",
  locations: "ecosync_locations",
  session: "ecosync_session",
};

/**
 * Mengisi data awal (dummy/default) ke localStorage jika belum pernah dibuat.
 * Mencakup akun pengguna, kategori & harga sampah, riwayat transaksi, dan lokasi drop-off.
 */
function seedData() {
  // 1. Data Pengguna Awal (Admin, Nasabah, Pengepul)
  if (!localStorage.getItem(DB_KEYS.users)) {
    const users = [
      {
        id: 1,
        name: "Admin EcoSync",
        email: "admin@ecosync.id",
        password: "admin123",
        role: "admin",
        phone: "081200000001",
        balance: 0,
      },
      {
        id: 2,
        name: "Budi Santoso",
        email: "budi@warga.id",
        password: "nasabah123",
        role: "nasabah",
        phone: "081200000002",
        balance: 39500,
      },
      {
        id: 3,
        name: "Siti Aminah",
        email: "siti@warga.id",
        password: "nasabah123",
        role: "nasabah",
        phone: "081200000003",
        balance: 16000,
      },
      {
        id: 4,
        name: "Pengepul Jaya",
        email: "pengepul@ecosync.id",
        password: "pengepul123",
        role: "pengepul",
        phone: "081200000004",
        balance: 0,
      },
    ];
    localStorage.setItem(DB_KEYS.users, JSON.stringify(users));
  }

  // 2. Data Kategori & Harga Sampah per kg
  if (!localStorage.getItem(DB_KEYS.categories)) {
    const categories = [
      { id: 1, name: "Plastik Botol", price_per_kg: 4000, unit: "kg" },
      { id: 2, name: "Kardus", price_per_kg: 2500, unit: "kg" },
      { id: 3, name: "Logam / Kaleng", price_per_kg: 8000, unit: "kg" },
      { id: 4, name: "Kertas / HVS", price_per_kg: 2000, unit: "kg" },
      { id: 5, name: "Organik", price_per_kg: 1000, unit: "kg" },
    ];
    localStorage.setItem(DB_KEYS.categories, JSON.stringify(categories));
  }

  // 3. Data Riwayat Transaksi Setoran Sampah
  if (!localStorage.getItem(DB_KEYS.transactions)) {
    const transactions = [
      {
        id: 1,
        user_id: 2,
        admin_id: 1,
        waste_category_id: 1,
        weight_kg: 5,
        total_price: 20000,
        status: "Selesai",
        created_at: "2025-01-05T09:00:00",
      },
      {
        id: 2,
        user_id: 2,
        admin_id: 1,
        waste_category_id: 2,
        weight_kg: 3,
        total_price: 7500,
        status: "Selesai",
        created_at: "2025-01-07T10:30:00",
      },
      {
        id: 3,
        user_id: 3,
        admin_id: 1,
        waste_category_id: 3,
        weight_kg: 2,
        total_price: 16000,
        status: "Selesai",
        created_at: "2025-01-08T14:00:00",
      },
      {
        id: 4,
        user_id: 3,
        admin_id: 1,
        waste_category_id: 1,
        weight_kg: 4,
        total_price: 16000,
        status: "Pending",
        created_at: "2025-01-10T08:15:00",
      },
      {
        id: 5,
        user_id: 2,
        admin_id: 1,
        waste_category_id: 4,
        weight_kg: 6,
        total_price: 12000,
        status: "Selesai",
        created_at: "2025-01-12T11:00:00",
      },
    ];
    localStorage.setItem(DB_KEYS.transactions, JSON.stringify(transactions));
  }

  // 4. Data Lokasi Bank Sampah
  if (!localStorage.getItem(DB_KEYS.locations)) {
    const locations = [
      {
        id: 1,
        name: "Bank Sampah Melati",
        address: "Jl. Kebon Jeruk No. 12, Jakarta Barat",
        hours: "Senin–Sabtu, 08.00–16.00",
      },
      {
        id: 2,
        name: "Bank Sampah Mawar",
        address: "Jl. Cempaka Putih No. 5, Jakarta Pusat",
        hours: "Senin–Jumat, 09.00–15.00",
      },
      {
        id: 3,
        name: "Bank Sampah Anggrek",
        address: "Jl. Pahlawan No. 88, Bandung",
        hours: "Setiap Hari, 07.00–17.00",
      },
    ];
    localStorage.setItem(DB_KEYS.locations, JSON.stringify(locations));
  }
}

/* ---------- Helper CRUD Database (localStorage) ---------- */
const DB = {
  // Membaca & mengubah data JSON dari localStorage menjadi array/objek
  get(key) {
    return JSON.parse(localStorage.getItem(key) || "[]");
  },
  // Menyimpan array/objek ke localStorage dalam format JSON string
  set(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  },

  // Getter untuk mengambil masing-masing tabel data
  users() {
    return this.get(DB_KEYS.users);
  },
  categories() {
    return this.get(DB_KEYS.categories);
  },
  transactions() {
    return this.get(DB_KEYS.transactions);
  },
  locations() {
    return this.get(DB_KEYS.locations);
  },

  // Setter untuk menyimpan perubahan pada masing-masing tabel data
  saveUsers(v) {
    this.set(DB_KEYS.users, v);
  },
  saveCategories(v) {
    this.set(DB_KEYS.categories, v);
  },
  saveTransactions(v) {
    this.set(DB_KEYS.transactions, v);
  },
  saveLocations(v) {
    this.set(DB_KEYS.locations, v);
  },

  // Menghasilkan ID baru secara otomatis (auto-increment)
  nextId(list) {
    return list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1;
  },
};

/* ---------- Helper Format Tampilan ---------- */
// Mengubah angka menjadi format mata uang Rupiah (contoh: Rp 20.000)
function formatRp(num) {
  return "Rp " + Number(num).toLocaleString("id-ID");
}

// Mengubah string tanggal ISO menjadi format tanggal Indonesia (contoh: 05 Jan 2025)
function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Jalankan inisialisasi data saat file pertama kali dimuat
seedData();