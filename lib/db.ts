import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'travel.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

/*
 * Pengaturan SQLite yang dulu TIDAK eksplisit.
 *
 * - busy_timeout: sebelumnya hanya mengandalkan nilai bawaan better-sqlite3
 *   (5000 ms). Menyetelnya sendiri membuat perilaku tidak berubah diam-diam
 *   saat library di-upgrade; penulis menunggu, bukan langsung SQLITE_BUSY.
 * - synchronous NORMAL: aman terhadap korupsi (WAL), tetapi transaksi terakhir
 *   bisa hilang bila listrik mati. Untuk data keuangan dipakai FULL.
 */
db.pragma('busy_timeout = 5000');
db.pragma('synchronous = FULL');

function ensureColumn(table: string, column: string, ddl: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as any[];
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
  }
}

function ensureIndex(name: string, sql: string) {
  const exists = db.prepare(`SELECT name FROM sqlite_master WHERE type='index' AND name = ?`).get(name);
  if (!exists) db.exec(sql);
}

export function initDB() {
  try {
    ensureColumn('company_profile', 'google_maps_api_key', 'google_maps_api_key TEXT');
    ensureColumn('company_profile', 'google_place_id', 'google_place_id TEXT');
  } catch {}
  try {
    const cols = db.prepare('PRAGMA table_info(agents)').all() as { name: string }[];
    if (cols.length > 0) {
      if (!cols.some(c => c.name === 'pin')) db.exec("ALTER TABLE agents ADD COLUMN pin TEXT DEFAULT \x271234\x27");
      if (!cols.some(c => c.name === 'repeat_policy')) db.exec("ALTER TABLE agents ADD COLUMN repeat_policy TEXT DEFAULT \x27ALWAYS\x27");
    }
  } catch {}

  db.exec(`
    
    CREATE TABLE IF NOT EXISTS cached_google_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      place_id TEXT,
      rating REAL DEFAULT 5.0,
      total_reviews INTEGER DEFAULT 0,
      reviews_json TEXT,
      fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS company_profile (
      id INTEGER PRIMARY KEY DEFAULT 1,
      company_name TEXT NOT NULL DEFAULT 'Al-Barakah Tour & Travel',
      legal_name TEXT DEFAULT 'PT. Al-Barakah Mandiri Utama',
      ppiu_number TEXT DEFAULT 'Izin Kemenag No. 123/PPIU/2024',
      address TEXT DEFAULT 'Jl. Jenderal Sudirman No. 45, Jakarta Selatan',
      phone TEXT DEFAULT '0812-3456-7890',
      email TEXT DEFAULT 'info@albarakah.co.id',
      website TEXT DEFAULT 'travel.idigivice.com',
      director_name TEXT DEFAULT 'H. Fachrul Kurniawan',
      city TEXT DEFAULT 'Jakarta Selatan',
      tagline TEXT DEFAULT 'Melayani Ibadah Umroh & Haji Penuh Amanah',
      google_maps_api_key TEXT,
      google_place_id TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS agent_withdrawals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      agent_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      bank_name TEXT,
      bank_account_no TEXT,
      bank_holder_name TEXT,
      status TEXT DEFAULT 'PENDING',
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bank_accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bank_name TEXT NOT NULL,
      account_number TEXT NOT NULL,
      account_holder TEXT NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'ADMIN',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS master_jamaah (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nik TEXT UNIQUE NOT NULL,
      no_kk TEXT,
      full_name TEXT NOT NULL,
      gender TEXT NOT NULL DEFAULT 'L',
      birth_place TEXT,
      birth_date TEXT,
      phone TEXT,
      email TEXT,
      address TEXT,
      passport_number TEXT,
      passport_expiry TEXT,
      passport_status TEXT NOT NULL DEFAULT 'BELUM',
      marriage_doc_status TEXT NOT NULL DEFAULT 'BELUM',
      visa_status TEXT NOT NULL DEFAULT 'BELUM',
      ktp_image_url TEXT,
      kk_image_url TEXT,
      group_code TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Umroh Reguler',
      description TEXT,
      duration_days INTEGER NOT NULL DEFAULT 9,
      price INTEGER NOT NULL,
      hotel_makkah TEXT,
      hotel_madinah TEXT,
      airline TEXT,
      departure_city TEXT DEFAULT 'Jakarta (CGK)',
      image_url TEXT,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      package_id INTEGER NOT NULL,
      batch_name TEXT NOT NULL,
      departure_date TEXT NOT NULL,
      return_date TEXT NOT NULL,
      quota INTEGER NOT NULL DEFAULT 45,
      status TEXT NOT NULL DEFAULT 'OPEN',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_code TEXT UNIQUE NOT NULL,
      jamaah_id INTEGER NOT NULL,
      batch_id INTEGER NOT NULL,
      total_amount INTEGER NOT NULL,
      paid_amount INTEGER NOT NULL DEFAULT 0,
      remaining_amount INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      total_pilgrims INTEGER NOT NULL DEFAULT 1,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (jamaah_id) REFERENCES master_jamaah(id) ON DELETE RESTRICT,
      FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS payment_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_id INTEGER NOT NULL,
      receipt_number TEXT UNIQUE NOT NULL,
      amount INTEGER NOT NULL,
      payment_type TEXT NOT NULL DEFAULT 'CASH',
      payment_phase TEXT NOT NULL DEFAULT 'DP',
      bank_name TEXT,
      account_name TEXT,
      proof_image TEXT,
      status TEXT NOT NULL DEFAULT 'APPROVED',
      notes TEXT,
      created_by TEXT DEFAULT 'Admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS inventory_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Perlengkapan',
      stock_total INTEGER NOT NULL DEFAULT 0,
      unit TEXT NOT NULL DEFAULT 'Pcs',
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS inventory_handover (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_id INTEGER NOT NULL,
      item_id INTEGER NOT NULL,
      qty INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'DISERAHKAN',
      handed_over_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      notes TEXT,
      FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
      FOREIGN KEY (item_id) REFERENCES inventory_items(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS checklist_master (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      item_code TEXT NOT NULL UNIQUE,
      item_name TEXT NOT NULL,
      is_inventory_linked INTEGER DEFAULT 0,
      inventory_item_id INTEGER,
      is_mandatory INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS jamaah_checklist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      jamaah_id INTEGER NOT NULL,
      checklist_master_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'BELUM',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      notes TEXT,
      FOREIGN KEY (jamaah_id) REFERENCES master_jamaah(id) ON DELETE CASCADE,
      FOREIGN KEY (checklist_master_id) REFERENCES checklist_master(id) ON DELETE CASCADE,
      UNIQUE(jamaah_id, checklist_master_id)
    );

    CREATE TABLE IF NOT EXISTS chart_of_accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      coa_code TEXT NOT NULL UNIQUE,
      coa_name TEXT NOT NULL,
      coa_type TEXT NOT NULL,
      coa_group TEXT NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      coa_account_id INTEGER NOT NULL,
      expense_date TEXT NOT NULL,
      amount INTEGER NOT NULL,
      description TEXT,
      payment_method TEXT DEFAULT 'TRANSFER',
      reference TEXT,
      notes TEXT,
      created_by TEXT DEFAULT 'Admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (coa_account_id) REFERENCES chart_of_accounts(id)
    );

    CREATE TABLE IF NOT EXISTS ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      coa_account_id INTEGER NOT NULL,
      transaction_id INTEGER,
      expense_id INTEGER,
      entry_type TEXT NOT NULL,
      amount INTEGER NOT NULL,
      description TEXT,
      entry_date TEXT NOT NULL,
      reference TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (coa_account_id) REFERENCES chart_of_accounts(id),
      FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
      FOREIGN KEY (expense_id) REFERENCES expenses(id) ON DELETE CASCADE
    );

  `

);

  // ── RBAC: tabel role/izin + sinkronisasi (idempoten, aman tiap boot) ──
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { sinkronRBAC } = require('@/lib/rbac-sync');
    sinkronRBAC(db);
  } catch (e) {
    console.error('[initDB] sinkronRBAC gagal:', (e as Error).message);
  }

  /*
   * ── users.role_id -> FK ke roles(id) ───────────────────────────────────
   *
   * Sebelumnya users.role hanya TEXT tanpa FK: role yang dihapus meninggalkan
   * user dengan role hantu, dan salah ketik tidak pernah ditolak database.
   *
   * users.role TETAP dipertahankan sebagai kolom denormalisasi karena SQLite
   * tidak mendukung ALTER COLUMN / drop FK pada tabel yang sudah ada, dan
   * seluruh kode (auth, RBAC, UI) membaca kode role — bukan id.
   *
   * Agar keduanya tidak pernah berbeda, dibuat TRIGGER dua arah:
   *   - isi role_id dari role yang cocok saat role diubah
   *   - isi role dari kode role saat role_id diubah
   * Jadi penulisan lewat jalur lama (UPDATE users SET role=?) tetap konsisten.
   */
  try {
    ensureColumn('users', 'role_id', 'role_id INTEGER REFERENCES roles(id)');

    // Backfill: isi role_id untuk user yang belum punya (dijalankan setelah roles terisi).
    db.exec(`
      UPDATE users
         SET role_id = (SELECT id FROM roles WHERE code = UPPER(TRIM(users.role)))
       WHERE role_id IS NULL;
    `);

    db.exec(`
      CREATE TRIGGER IF NOT EXISTS trg_users_role_to_id_ins
      AFTER INSERT ON users
      FOR EACH ROW WHEN NEW.role_id IS NULL
      BEGIN
        UPDATE users SET role_id = (SELECT id FROM roles WHERE code = UPPER(TRIM(NEW.role)))
        WHERE id = NEW.id AND role_id IS NULL;
      END;

      CREATE TRIGGER IF NOT EXISTS trg_users_role_to_id_upd
      AFTER UPDATE OF role ON users
      FOR EACH ROW WHEN NEW.role IS NOT OLD.role
      BEGIN
        UPDATE users SET role_id = (SELECT id FROM roles WHERE code = UPPER(TRIM(NEW.role)))
        WHERE id = NEW.id;
      END;

      CREATE TRIGGER IF NOT EXISTS trg_users_id_to_role_upd
      AFTER UPDATE OF role_id ON users
      FOR EACH ROW WHEN NEW.role_id IS NOT OLD.role_id AND NEW.role_id IS NOT NULL
      BEGIN
        UPDATE users SET role = (SELECT code FROM roles WHERE id = NEW.role_id)
        WHERE id = NEW.id AND NEW.role_id IS NOT NULL;
      END;
    `);
  } catch (e) {
    console.error('[initDB] migrasi users.role_id gagal:', (e as Error).message);
  }

  /*
   * ── INDEKS UNTUK QUERY LAPORAN ────────────────────────────────────────────
   *
   * Sebelumnya empat kolom yang dipakai di hampir semua laporan tidak punya
   * indeks. Dengan data kecil tidak terasa, tetapi setelah ribuan transaksi:
   *   - laporan laba rugi/neraca memindai SELURUH tabel ledger
   *   - daftar transaksi & hitung kuota batch memindai seluruh transactions
   * Hasilnya laporan makin lambat dan CPU naik tepat saat produksi berjalan.
   *
   * IF NOT EXISTS: aman dijalankan berulang setiap boot.
   */
  try {
    const indeks = [
      'CREATE INDEX IF NOT EXISTS idx_ledger_coa       ON ledger(coa_account_id)',
      'CREATE INDEX IF NOT EXISTS idx_ledger_handover  ON ledger(handover_id)',
      'CREATE INDEX IF NOT EXISTS idx_tx_batch         ON transactions(batch_id)',
      'CREATE INDEX IF NOT EXISTS idx_tx_jamaah        ON transactions(jamaah_id)',
      'CREATE INDEX IF NOT EXISTS idx_tx_status        ON transactions(status)',
      'CREATE INDEX IF NOT EXISTS idx_pay_tx           ON payment_history(transaction_id)',
      'CREATE INDEX IF NOT EXISTS idx_bj_transaction   ON booking_jamaah(transaction_id)',
      'CREATE INDEX IF NOT EXISTS idx_handover_item    ON inventory_handover(item_id)',
    ];
    for (const sql of indeks) db.exec(sql);
  } catch (e) {
    console.error('[initDB] gagal membuat indeks:', (e as Error).message);
  }

  /*
   * ── MIGRASI BERSVERSI ─────────────────────────────────────────────────────
   *
   * Dijalankan SEBELUM blok ensureColumn lama. Hasilnya: PRAGMA user_version
   * naik dan setiap perubahan tercatat di tabel schema_migrations, sehingga
   * versi skema database produksi bisa diketahui kapan saja.
   *
   * Blok ensureColumn di bawah DIPERTAHANKAN sementara sebagai jaring pengaman
   * untuk database yang dibuat sebelum mekanisme ini ada; perubahan baru WAJIB
   * ditulis sebagai entri di lib/migrasi.ts, bukan sebagai ensureColumn baru.
   */
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { jalankanMigrasi, versiSkema } = require('@/lib/migrasi');
    const hasil = jalankanMigrasi(db);
    if (hasil.dijalankan.length) {
      console.log(`[initDB] migrasi ${hasil.dari} -> ${hasil.ke}: ${hasil.dijalankan.join(', ')}`);
    } else {
      console.log(`[initDB] skema versi ${versiSkema(db)} (tidak ada migrasi tertunda)`);
    }
  } catch (e) {
    console.error('[initDB] migrasi gagal:', (e as Error).message);
  }

  // Migrasi kolom untuk database yang sudah berjalan (aman diulang).
  ensureColumn('master_jamaah', 'group_code', 'group_code TEXT');
  ensureColumn('transactions', 'total_pilgrims', 'total_pilgrims INTEGER NOT NULL DEFAULT 1');
  ensureIndex('idx_jamaah_group', 'CREATE INDEX IF NOT EXISTS idx_jamaah_group ON master_jamaah(group_code)');
  ensureIndex('idx_tx_booking', 'CREATE INDEX IF NOT EXISTS idx_tx_booking ON transactions(booking_code)');

  // ── Relasi booking <-> jamaah lewat id (bukan group_code) ──
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { pastikanBookingJamaah } = require('@/lib/booking-jamaah');
    pastikanBookingJamaah(db);
  } catch (e) {
    console.error('[initDB] pastikanBookingJamaah gagal:', (e as Error).message);
  }

  // Kolom tautan ledger -> dokumen sumber. Tanpa ini setiap baris buku besar
  // tidak bisa ditelusuri, dan ON DELETE CASCADE tidak pernah berfungsi.
  ensureColumn('ledger', 'journal_id', 'journal_id INTEGER');
  ensureColumn('ledger', 'payment_id', 'payment_id INTEGER');
  ensureColumn('payment_history', 'ledger_id', 'ledger_id INTEGER');
  // Barang bisa diserahkan ke orang tertentu, bukan hanya ke booking.
  ensureColumn('inventory_handover', 'jamaah_id', 'jamaah_id INTEGER');

  /*
   * Penanda "password masih bawaan / wajib diganti".
   *
   * Akun bawaan (owner@travel.com, admin@travel.com) memakai password default
   * yang tertulis di dokumentasi. Selama belum diganti, akun itu adalah pintu
   * masuk terbuka bagi siapa pun yang pernah membaca repo/dokumen.
   * Nilai 1 = wajib ganti sebelum boleh memakai aplikasi.
   */
  ensureColumn('users', 'must_change_password', 'must_change_password INTEGER NOT NULL DEFAULT 0');

  // HPP perlengkapan ditautkan ke baris penyerahan agar bisa ditelusuri/dibatalkan.
  ensureColumn('ledger', 'handover_id', 'handover_id INTEGER REFERENCES inventory_handover(id) ON DELETE CASCADE');

  // Menu yang boleh dibuka per role TANPA izin dasarnya (pengecualian pemilik).
  // Contoh: role FINANCE tetap diberi akses menu Kasir walau bukan admin kasir.
  db.exec(`
    CREATE TABLE IF NOT EXISTS role_menus (
      role_id INTEGER NOT NULL,
      menu_code TEXT NOT NULL,
      PRIMARY KEY (role_id, menu_code),
      FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
    );
  `);
  ensureIndex('idx_handover_jamaah', 'CREATE INDEX IF NOT EXISTS idx_handover_jamaah ON inventory_handover(jamaah_id)');
  ensureColumn('payment_history', 'verified_by', 'verified_by TEXT');
  ensureIndex('idx_ledger_journal', 'CREATE INDEX IF NOT EXISTS idx_ledger_journal ON ledger(journal_id)');
  ensureIndex('idx_ledger_payment', 'CREATE INDEX IF NOT EXISTS idx_ledger_payment ON ledger(payment_id)');
  ensureIndex('idx_pay_status', 'CREATE INDEX IF NOT EXISTS idx_pay_status ON payment_history(status)');

  // Migrate older registrations to new schema if table exists
  try {
    const checkOldRegs = db.prepare(`SELECT count(*) as c FROM sqlite_master WHERE type='table' AND name='registrations'`).get() as any;
    if (checkOldRegs && checkOldRegs.c > 0) {
      const oldRegs = db.prepare(`SELECT * FROM registrations`).all() as any[];
      for (const reg of oldRegs) {
        const pilgrim = db.prepare(`SELECT * FROM pilgrims WHERE registration_id = ?`).get(reg.id) as any;
        if (pilgrim) {
          let jId: number;
          const existJ = db.prepare('SELECT id FROM master_jamaah WHERE nik = ?').get(pilgrim.nik) as any;
          if (existJ) {
            jId = existJ.id;
          } else {
            const insJ = db.prepare(`
              INSERT INTO master_jamaah (nik, no_kk, full_name, gender, birth_place, birth_date, phone, email, address, passport_number, ktp_image_url)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(pilgrim.nik, pilgrim.no_kk || '', pilgrim.full_name, pilgrim.gender || 'L', pilgrim.birth_place || '', pilgrim.birth_date || '', pilgrim.phone || reg.applicant_phone, reg.applicant_email || '', pilgrim.address || '', pilgrim.passport_number || '', pilgrim.ktp_image_url || '');
            jId = Number(insJ.lastInsertRowid);
          }

          const existTx = db.prepare('SELECT id FROM transactions WHERE booking_code = ?').get(reg.booking_code);
          if (!existTx) {
            const insTx = db.prepare(`
              INSERT INTO transactions (booking_code, jamaah_id, batch_id, total_amount, paid_amount, remaining_amount, status, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `).run(reg.booking_code, jId, reg.batch_id, reg.total_amount, reg.paid_amount, reg.remaining_amount, reg.payment_status, reg.created_at);
            const txId = Number(insTx.lastInsertRowid);

            const oldPays = db.prepare(`SELECT * FROM payments WHERE registration_id = ?`).all(reg.id) as any[];
            for (const p of oldPays) {
              db.prepare(`
                INSERT INTO payment_history (transaction_id, receipt_number, amount, payment_type, payment_phase, bank_name, account_name, proof_image, status, notes, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              `).run(txId, p.payment_number, p.amount, p.payment_type || 'CASH', p.payment_phase || 'DP', p.bank_name || '', p.account_name || '', p.proof_image || '', p.status || 'APPROVED', p.notes || '', p.created_at);
            }
          }
        }
      }
    }
  } catch (err) {
    console.log('Migration note:', err);
  }


  // Seed company profile
  const checkProfile = db.prepare('SELECT COUNT(*) as count FROM company_profile').get() as { count: number };
  if (checkProfile.count === 0) {
    db.prepare(`
      INSERT INTO company_profile (id, company_name, legal_name, ppiu_number, address, phone, email, website, director_name, city, tagline)
      VALUES (1, 'Al-Barakah Tour & Travel', 'PT. Al-Barakah Mandiri Utama', 'Izin Kemenag No. 123/PPIU/2024', 'Jl. Jenderal Sudirman No. 45, Jakarta Selatan', '0812-3456-7890', 'info@albarakah.co.id', 'travel.idigivice.com', 'H. Fachrul Kurniawan', 'Jakarta Selatan', 'Melayani Ibadah Umroh & Haji Penuh Amanah')
    `).run();
  }


  // Seed default approved testimonials if empty
  try {
    const checkTestimonials = db.prepare('SELECT COUNT(*) as count FROM testimonials').get() as { count: number };
    if (checkTestimonials.count === 0) {
      db.prepare(`
        INSERT INTO testimonials (booking_code, pilgrim_name, city, package_name, rating, comment, status)
        VALUES 
          ('TRV-2026-001', 'H. Ahmad Zulkarnain', 'Jakarta Selatan', 'Paket Umroh Reguler 9 Hari', 5, 'Alhamdulillah perjalanan umroh sangat berkesan dan terorganisir dengan sangat baik.', 'APPROVED'),
          ('TRV-2026-002', 'Ibu Siti Aminah', 'Bandung', 'Paket Umroh VIP Plus', 5, 'Fasilitas hotel sangat dekat dengan Masjidil Haram dan Nabawi. Pembimbing ibadahnya amanah.', 'APPROVED')
      `).run();
    }
  } catch {}


  // Seed default bank accounts
  const checkBank = db.prepare('SELECT COUNT(*) as count FROM bank_accounts').get() as { count: number };
  if (checkBank.count === 0) {
    db.prepare(`
      INSERT INTO bank_accounts (bank_name, account_number, account_holder)
      VALUES 
        ('Bank Syariah Indonesia (BSI)', '7123456789', 'PT AL BARAKAH MANDIRI'),
        ('Bank Mandiri', '1230009876543', 'PT AL BARAKAH MANDIRI')
    `).run();
  }

  // Admin & Owner user seed.
  //
  // Dicek berdasarkan EMAIL, bukan jumlah user ber-role OWNER. Sebelumnya cek
  // memakai role='OWNER': kalau tidak ada user ber-role OWNER tetapi email
  // owner@travel.com sudah dipakai, INSERT melanggar UNIQUE(users.email) dan
  // MEMBLOKIR seluruh initDB() — termasuk sinkronRBAC() dan migrasi berikutnya.
  const checkOwner = db.prepare(`SELECT COUNT(*) as count FROM users WHERE email = 'owner@travel.com'`).get() as { count: number };
  if (checkOwner.count === 0) {
    try {
      db.prepare(`
        INSERT INTO users (name, email, password, role, must_change_password)
        VALUES (?, ?, ?, ?, 1)
      `).run('Owner / Direktur Travel', 'owner@travel.com', 'owner123', 'OWNER');
    } catch (e) {
      console.error('[initDB] seed owner dilewati:', (e as Error).message);
    }
  }

  const checkAdmin = db.prepare(`SELECT COUNT(*) as count FROM users WHERE email = 'admin@travel.com'`).get() as { count: number };
  if (checkAdmin.count === 0) {
    db.prepare(`
      INSERT INTO users (name, email, password, role, must_change_password)
      VALUES (?, ?, ?, ?, 1)
    `).run('Staff Admin Operasional', 'admin@travel.com', 'admin123', 'ADMIN');
  } else {
    db.prepare(`UPDATE users SET role = 'ADMIN' WHERE email = 'admin@travel.com' AND role = 'SUPERADMIN'`).run();
  }

  /*
   * Perbaikan mapping checklist logistik yang sudah terlanjur salah pada
   * database berjalan (dijalankan sekali, aman diulang). Dipetakan ulang
   * berdasarkan KODE barang supaya tidak bergantung pada id numerik.
   */
  try {
    const petaBenar: Record<string, string> = {
      LOG_SERAGAM: 'BTK-01',
      LOG_KOPER: 'KPR-01',
      LOG_BUKU: 'BUK-01',
      LOG_IHRAM: 'IHR-01',
      LOG_MUKENA: 'MKN-01',
      LOG_TAS: 'TAS-01',
    };
    const ambilId = db.prepare('SELECT id FROM inventory_items WHERE code = ?');
    const ambilCm = db.prepare('SELECT id, inventory_item_id FROM checklist_master WHERE item_code = ?');
    const perbarui = db.prepare('UPDATE checklist_master SET inventory_item_id = ?, is_inventory_linked = 1 WHERE id = ?');
    const rapikan = db.transaction(() => {
      for (const [kodeCm, kodeBarang] of Object.entries(petaBenar)) {
        const barang = ambilId.get(kodeBarang) as { id: number } | undefined;
        const cm = ambilCm.get(kodeCm) as { id: number; inventory_item_id: number | null } | undefined;
        if (!barang || !cm) continue;
        if (cm.inventory_item_id !== barang.id) perbarui.run(barang.id, cm.id);
      }
      // Barang yang belum punya baris checklist-nya tetap ditambahkan.
      const ada = db.prepare('SELECT 1 FROM checklist_master WHERE item_code = ?');
      if (!ada.get('LOG_IHRAM')) {
        const b = ambilId.get('IHR-01') as { id: number } | undefined;
        if (b) db.prepare(`INSERT INTO checklist_master (category, item_code, item_name, is_inventory_linked, inventory_item_id, is_mandatory)
                           VALUES ('Logistik','LOG_IHRAM','Kain Ihram',1,?,1)`).run(b.id);
      }
      if (!ada.get('LOG_MUKENA')) {
        const b = ambilId.get('MKN-01') as { id: number } | undefined;
        if (b) db.prepare(`INSERT INTO checklist_master (category, item_code, item_name, is_inventory_linked, inventory_item_id, is_mandatory)
                           VALUES ('Logistik','LOG_MUKENA','Mukena',1,?,0)`).run(b.id);
      }
      if (!ada.get('LOG_TAS')) {
        const b = ambilId.get('TAS-01') as { id: number } | undefined;
        if (b) db.prepare(`INSERT INTO checklist_master (category, item_code, item_name, is_inventory_linked, inventory_item_id, is_mandatory)
                           VALUES ('Logistik','LOG_TAS','Tas Paspor & Selempang',1,?,1)`).run(b.id);
      }
    });
    rapikan();
  } catch (e) {
    console.error('[initDB] perbaikan mapping checklist gagal:', (e as Error).message);
  }

  // Seed default packages if empty
  const checkPackages = db.prepare('SELECT COUNT(*) as count FROM packages').get() as { count: number };
  if (checkPackages.count === 0) {
    const insertPackage = db.prepare(`
      INSERT INTO packages (name, category, description, duration_days, price, hotel_makkah, hotel_madinah, airline, departure_city)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const p1 = insertPackage.run(
      'Paket Umroh Reguler Berkah 9 Hari',
      'Umroh Reguler',
      'Paket ibadah umroh standar bintang 4 dengan fasilitas lengkap dan bimbingan muthawif bersertifikat.',
      9,
      29500000,
      'Pullman Zamzam Makkah (★4)',
      'Movenpick Madinah (★4)',
      'Saudia Airlines Direct',
      'Jakarta (CGK)'
    );

    const p2 = insertPackage.run(
      'Paket Umroh VIP Bintang 5 Plus Kereta Cepat 12 Hari',
      'Umroh VIP',
      'Kenyamanan ibadah maksimal dengan akomodasi hotel bintang 5 depan Masjidil Haram dan Kereta Cepat Haramain.',
      12,
      38500000,
      'Fairmont Clock Royal Tower (★5)',
      'Dar Al Taqwa Madinah (★5)',
      'Garuda Indonesia Direct',
      'Jakarta (CGK)'
    );

    const insertBatch = db.prepare(`
      INSERT INTO batches (package_id, batch_name, departure_date, return_date, quota, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertBatch.run(p1.lastInsertRowid, 'Batch 1 - Awal Musim 2026', '2026-10-15', '2026-10-24', 45, 'OPEN');
    insertBatch.run(p1.lastInsertRowid, 'Batch 2 - Akhir Syawal 2026', '2026-11-10', '2026-11-19', 45, 'OPEN');
    insertBatch.run(p2.lastInsertRowid, 'Batch VIP - Musim Liburan', '2026-12-20', '2027-01-01', 35, 'OPEN');
  }

  // Seed default inventory items if empty
  const checkInventory = db.prepare('SELECT COUNT(*) as count FROM inventory_items').get() as { count: number };
  if (checkInventory.count === 0) {
    const insertInv = db.prepare(`
      INSERT INTO inventory_items (code, name, category, stock_total, unit, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertInv.run('KPR-01', 'Koper Kabin & Bagasi 24"', 'Koper', 100, 'Pcs', 'Koper Fiber Set Al-Barakah');
    insertInv.run('IHR-01', 'Kain Ihram Pria', 'Pakaian', 80, 'Pcs', 'Kain Ihram Handuk Premium');
    insertInv.run('MKN-01', 'Mukena Atasan & Bawahan', 'Pakaian', 80, 'Set', 'Mukena Katun Bordir Travel');
    insertInv.run('BTK-01', 'Batik Seragam Jamaah', 'Pakaian', 150, 'Meter', 'Kain Batik Resmi Travel');
    insertInv.run('TAS-01', 'Tas Paspor & Selempang', 'Aksesoris', 120, 'Pcs', 'Tas kecil tempat dokumen paspor');
    insertInv.run('BUK-01', 'Buku Panduan Doa & Zikir', 'Buku', 200, 'Pcs', 'Buku panduan manasik umroh');
  }

  // Seed Chart of Accounts
  const checkCOA = db.prepare('SELECT COUNT(*) as count FROM chart_of_accounts').get() as { count: number };
  if (checkCOA.count === 0) {
    const coa = db.prepare(`
      INSERT INTO chart_of_accounts (coa_code, coa_name, coa_type, coa_group)
      VALUES (?, ?, ?, ?)
    `);
    // 1. ASET (1000-1999)
    coa.run('1-101', 'Kas & Bank', 'Aset Lancar', 'Aset');
    coa.run('1-102', 'Piutang Jamaah', 'Aset Lancar', 'Aset');
    coa.run('1-103', 'Persediaan / Inventory', 'Aset Lancar', 'Aset');
    coa.run('1-104', 'Peralatan Kantor', 'Aset Tetap', 'Aset');
    // 2. LIABILITAS (2000-2999)
    coa.run('2-101', 'Utang Vendor', 'Liabilitas Jangka Pendek', 'Liabilitas');
    // 3. EKUITAS (3000-3999)
    coa.run('3-101', 'Modal Pemilik', 'Ekuitas', 'Ekuitas');
    coa.run('3-102', 'Laba Ditahan', 'Ekuitas', 'Ekuitas');
    // 4. PENDAPATAN (4000-4999)
    coa.run('4-101', 'Pendapatan Paket Umroh', 'Pendapatan Operasional', 'Pendapatan');
    coa.run('4-102', 'Pendapatan Jasa Tambahan', 'Pendapatan Operasional', 'Pendapatan');
    // 5. BEBAN OPERASIONAL (5000-5999)
    coa.run('5-101', 'Beban Hotel & Akomodasi', 'Beban Operasional', 'Beban');
    coa.run('5-102', 'Beban Tiket Pesawat', 'Beban Operasional', 'Beban');
    coa.run('5-103', 'Beban Muthawif & Pemandu', 'Beban Operasional', 'Beban');
    coa.run('5-104', 'Beban Visa & Pengurusan', 'Beban Operasional', 'Beban');
    coa.run('5-105', 'Beban Transport Lokal', 'Beban Operasional', 'Beban');
    coa.run('5-106', 'Beban Marketing & Administrasi', 'Beban Operasional', 'Beban');
    coa.run('5-107', 'Beban Lain-Lain', 'Beban Operasional', 'Beban');
  }
}

initDB();

  // Akun beban perlengkapan jamaah (dipakai HPP persediaan saat barang diserahkan).
  try {
    const adaBeban = db.prepare("SELECT 1 FROM chart_of_accounts WHERE coa_code = '5-109'").get();
    if (!adaBeban) {
      db.prepare(`INSERT INTO chart_of_accounts (coa_code, coa_name, coa_type, coa_group, is_active)
                  VALUES ('5-109','Beban Perlengkapan Jamaah','OPERATIONAL','Beban',1)`).run();
    }
  } catch (e) {
    console.error('[initDB] akun 5-109 gagal dibuat:', (e as Error).message);
  }

  // Seed Checklist Master
  const checkCM = db.prepare('SELECT COUNT(*) as count FROM checklist_master').get() as { count: number };
  if (checkCM.count === 0) {
    const cm = db.prepare(`
      INSERT INTO checklist_master (category, item_code, item_name, is_inventory_linked, inventory_item_id, is_mandatory)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    cm.run('Dokumen', 'DOC_PASPOR', 'Paspor Asli (Valid > 6 Bulan)', 0, null, 1);
    cm.run('Dokumen', 'DOC_VISA', 'Visa Umroh Approved', 0, null, 1);
    cm.run('Dokumen', 'DOC_VAKSIN', 'Sertifikat Vaksin Meningitis / Polio', 0, null, 1);
    cm.run('Dokumen', 'DOC_SEHAT', 'Surat Keterangan Sehat', 0, null, 0);
    cm.run('Dokumen', 'DOC_FOTO', 'Pas Foto Latar Putih 4x6 (4 lbr)', 0, null, 1);
    cm.run('Finansial', 'FIN_DP', 'Pembayaran Uang Muka (DP)', 0, null, 1);
    cm.run('Finansial', 'FIN_LUNAS', 'Pelunasan Biaya Paket', 0, null, 1);
    cm.run('Finansial', 'FIN_KONTRAK', 'Surat Perjanjian Umroh (E-Sign)', 0, null, 1);
    /*
     * Ditautkan lewat KODE barang, bukan id numerik.
     *
     * Sebelumnya memakai id 1/2/3 secara hardcode, sehingga ketika urutan
     * inventory_items berubah (id 1 = Koper, 2 = Ihram, 3 = Mukena) tautannya
     * jadi salah: "Seragam Batik" menunjuk Koper, "Koper" menunjuk Kain Ihram,
     * "Buku Panduan" menunjuk Mukena. Stok yang dipotong saat barang diserahkan
     * ke jamaah pun salah barang.
     */
    const idBarang = (kode: string) =>
      (db.prepare('SELECT id FROM inventory_items WHERE code = ?').get(kode) as { id: number } | undefined)?.id ?? null;
    cm.run('Logistik', 'LOG_SERAGAM', 'Seragam Batik Resmi Travel', 1, idBarang('BTK-01'), 1);
    cm.run('Logistik', 'LOG_KOPER', 'Koper Utama & Kabin Set', 1, idBarang('KPR-01'), 1);
    cm.run('Logistik', 'LOG_BUKU', 'Buku Panduan Doa & Zikir', 1, idBarang('BUK-01'), 1);
    cm.run('Logistik', 'LOG_IHRAM', 'Kain Ihram', 1, idBarang('IHR-01'), 1);
    cm.run('Logistik', 'LOG_MUKENA', 'Mukena', 1, idBarang('MKN-01'), 0);
    cm.run('Logistik', 'LOG_TAS', 'Tas Paspor & Selempang', 1, idBarang('TAS-01'), 1);
    cm.run('Logistik', 'LOG_SYAL', 'Syal / Atribut Identitas', 0, null, 0);
    cm.run('Manasik', 'MAN_HADIR', 'Kehadiran Manasik Umroh', 0, null, 1);
  
  /*
   * S6: PRAGMA optimize — memberi tahu SQLite agar menganalisis indeks yang
   * dipakai secara berkala. Tanpa ini statistik query tidak pernah diperbarui,
   * sehingga rencana eksekusi memburuk seiring data bertambah (laporan melambat
   * tanpa gejala). Dijalankan sekali saat boot; sangat ringan.
   */
  /*
   * Checkpoint WAL saat boot.
   *
   * File -wal pernah mencapai 5,2 MB sementara database hanya 476 KB: WAL tidak
   * pernah ditutup penuh karena koneksi aplikasi selalu hidup. Tanpa checkpoint
   * berkala, -wal tumbuh terus, pembacaan melambat, dan pemulihan setelah crash
   * butuh waktu lebih lama. TRUNCATE memangkas file ke nol setelah disalin ke DB.
   */
  try {
    db.pragma('wal_checkpoint(TRUNCATE)');
  } catch (e) {
    console.error('[initDB] wal_checkpoint gagal:', (e as Error).message);
  }

  try {
    db.pragma('optimize');
  } catch (e) {
    console.error('[initDB] PRAGMA optimize gagal:', (e as Error).message);
  }
}


export default db;
