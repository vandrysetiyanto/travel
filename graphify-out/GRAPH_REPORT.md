# Graph Report - travel-app  (2026-11-19)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 946 nodes · 1764 edges · 64 communities (54 shown, 10 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `351bd19a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- galatServer
- financial/route.ts
- dashboard/page.tsx
- react
- ocr/route.ts
- package.json
- uji-batal.mjs
- dependencies
- uji-kloter.mjs
- uji-laporan.mjs
- qa-uang.mjs
- uji-riwayat.mjs
- uji-s1.mjs
- compilerOptions
- uji-komisi.mjs
- uji-t3.mjs
- login/route.ts
- uji-reschedule.mjs
- uji-unitcost.mjs
- pecah-dashboard-2.mjs
- sprintD-test.mjs
- audit-db.mjs
- make-fixtures.py
- rbac-verify.mjs
- uji-c.mjs
- verif-kritikal.mjs
- role-menus.ts
- menu-role-test.mjs
- bukti-hpp.mjs
- uji-manifest.mjs
- uji-roleid.mjs
- pecah-dashboard-ast.mjs
- run-ocr-test.mjs
- perbaikan-ledger.mjs
- qa-race.mjs
- reset-data.mjs
- uji-migrasi.mjs
- uji-t2.mjs
- middleware.ts
- bcryptjs
- rbac-matrix.mjs
- uji-b.mjs
- uji-itinerary.mjs
- ref_node_fs
- backfill-sprintD.mjs
- cleanup-dummy.mjs
- checkpoint-wal.mjs
- isi-harga.mjs
- track/route.ts
- scripts
- better-sqlite3
- layout.tsx
- extends
- allowScripts
- uji-beban-tulis.mjs
- uji-beban-tulis2.mjs
- next.config.js
- uji-beban.mjs
- uji-csp.mjs

## God Nodes (most connected - your core abstractions)
1. `galatServer()` - 55 edges
2. `requirePermission()` - 47 edges
3. `better-sqlite3` - 43 edges
4. `next` - 42 edges
5. `requireAdmin()` - 39 edges
6. `db` - 35 edges
7. `initDB()` - 31 edges
8. `AdminDashboard()` - 29 edges
9. `fmtRp()` - 26 edges
10. `catatAudit()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `requireAdmin()`  [EXTRACTED]
  app/api/admin/agents/route.ts → lib/auth.ts
- `POST()` --calls--> `requireAdmin()`  [EXTRACTED]
  app/api/admin/agents/route.ts → lib/auth.ts
- `POST()` --calls--> `hapusHppPenyerahan()`  [EXTRACTED]
  app/api/admin/checklist/route.ts → lib/persediaan.ts
- `GET()` --calls--> `requireAdmin()`  [EXTRACTED]
  app/api/admin/commissions/route.ts → lib/auth.ts
- `POST()` --calls--> `tulisLedger()`  [EXTRACTED]
  app/api/admin/commissions/route.ts → lib/ledger.ts

## Import Cycles
- 3-file cycle: `lib/db.ts -> lib/rbac-sync.ts -> lib/permissions.ts -> lib/db.ts`
- 4-file cycle: `lib/auth.ts -> lib/db.ts -> lib/rbac-sync.ts -> lib/permissions.ts -> lib/auth.ts`

## Communities (64 total, 10 thin omitted)

### Community 0 - "galatServer"
Cohesion: 0.06
Nodes (84): GET(), POST(), GET(), GET(), POST(), GET(), POST(), GET() (+76 more)

### Community 1 - "financial/route.ts"
Cohesion: 0.06
Nodes (51): GET(), POST(), POST(), POST(), POST(), BANK_ACCOUNTS, BentrokJadwal, cekBentrokJadwal() (+43 more)

### Community 2 - "dashboard/page.tsx"
Cohesion: 0.12
Nodes (46): AdminDashboard(), ArusKasTab(), DashboardTab(), ExpensesTab(), KelolaIzinRole(), KelolaStaf(), LabaRugiTab(), LogAktivitas() (+38 more)

### Community 3 - "react"
Cohesion: 0.12
Nodes (25): PackagesPage(), dynamic, HomePage(), RegisterPage(), TrackPage(), Footer(), Navbar(), DOC_META (+17 more)

### Community 4 - "ocr/route.ts"
Cohesion: 0.11
Nodes (38): AddrKind, AddrPart, cleanName(), collapse(), cutAtNextLabel(), deDecor(), detectDocType(), DocType (+30 more)

### Community 5 - "package.json"
Cohesion: 0.11
Nodes (24): devDependencies, autoprefixer@^10.6.1, eslint@^10.11.0, eslint-config-next@16.3.5, postcss@^8.5.28, tailwindcss@^3.4.14, @types/better-sqlite3@^9.6.0, @types/node@^26.6.2 (+16 more)

### Community 6 - "uji-batal.mjs"
Cohesion: 0.09
Nodes (19): aud, balik, batch, brg, cr, db, dr, gagal (+11 more)

### Community 7 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, better-sqlite3@^13.0.3, clsx@^2.1.1, jspdf@^4.2.1, jspdf-autotable@^5.0.8, lucide-react@^1.47.0, next@^14.2.15, react@^18.3.1 (+12 more)

### Community 8 - "uji-kloter.mjs"
Cohesion: 0.11
Nodes (15): akun, batch, db, expKloter, g, gagal, jm, k (+7 more)

### Community 9 - "uji-laporan.mjs"
Cohesion: 0.11
Nodes (16): akhir, akunBeban, akunHpp, api(), barang, batch, db, dr (+8 more)

### Community 10 - "qa-uang.mjs"
Cohesion: 0.11
Nodes (14): akun, batch, bebanNegatif, db, f2, gagal, jm, masihAda (+6 more)

### Community 11 - "uji-riwayat.mjs"
Cohesion: 0.11
Nodes (11): b1, b2, b3, db, gagal, jBelum, jBerulang, jSekali (+3 more)

### Community 12 - "uji-s1.mjs"
Cohesion: 0.11
Nodes (14): a, aCreate, akun, batch, brg, cm, db, gagal (+6 more)

### Community 13 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 14 - "uji-komisi.mjs"
Cohesion: 0.13
Nodes (14): HasilMigrasi, jalankanMigrasi(), Migrasi, MIGRATIONS, pastikanTabel(), versiSkema(), batch, coaBeban (+6 more)

### Community 15 - "uji-t3.mjs"
Cohesion: 0.12
Nodes (14): b1, b2, b3, db, gagal, id1, id2, id3 (+6 more)

### Community 16 - "login/route.ts"
Cohesion: 0.22
Nodes (13): POST(), createSessionToken(), SESSION_MAX_AGE, bersihkan(), catatGagal(), cekKunci(), cekPeta(), hapusKunci() (+5 more)

### Community 17 - "uji-reschedule.mjs"
Cohesion: 0.12
Nodes (13): aud, b, batchId, bSetelah, db, gagal, j1, j2 (+5 more)

### Community 18 - "uji-unitcost.mjs"
Cohesion: 0.12
Nodes (13): akunBeban, akunPersed, barangAwal, baris, db, debit, gagal, h2 (+5 more)

### Community 19 - "pecah-dashboard-2.mjs"
Cohesion: 0.13
Nodes (9): imporBaru, KELOMPOK, require, ringkasan, sumber, ts, encoder, jose (+1 more)

### Community 20 - "sprintD-test.mjs"
Cohesion: 0.13
Nodes (12): b1, b2, db, fk, gagal, j, jid, jidUji (+4 more)

### Community 21 - "audit-db.mjs"
Cohesion: 0.15
Nodes (12): catat(), cekOrphan(), db, fkErr, g, hasil, idxPerlu, jml (+4 more)

### Community 22 - "make-fixtures.py"
Cohesion: 0.24
Nodes (7): ft(), gradient(), kk_card(), ktp_card(), lab(), paspor_page(), put()

### Community 23 - "rbac-verify.mjs"
Cohesion: 0.14
Nodes (11): db, dikenal, izinFin, izinOpr, izinOwner, izinViewer, jejak, menyimpang (+3 more)

### Community 24 - "uji-c.mjs"
Cohesion: 0.14
Nodes (11): cmSeragam, db, gagal, insJ, jamaahId, petaHarapan, stokBalik, stokBatikAkhir (+3 more)

### Community 25 - "verif-kritikal.mjs"
Cohesion: 0.14
Nodes (12): batch, db, dbGate, dbGate2, dbw, gagal, hp, jm (+4 more)

### Community 26 - "role-menus.ts"
Cohesion: 0.26
Nodes (11): KODE_MENU, MENU_GROUPS, MENU_KATALOG, MENU_SENSITIF, MenuItem, menuUntukRole(), menuValid(), katalogUntukRole() (+3 more)

### Community 27 - "menu-role-test.mjs"
Cohesion: 0.18
Nodes (11): db, gagal, izinRole(), m0, m1, m2, MENU, menuEfektif() (+3 more)

### Community 28 - "bukti-hpp.mjs"
Cohesion: 0.17
Nodes (11): baris, batch, db, debit, ho, jamaahId, jm, kredit (+3 more)

### Community 29 - "uji-manifest.mjs"
Cohesion: 0.17
Nodes (9): barisA, barisB, batch, db, gagal, jA, jB, txA (+1 more)

### Community 30 - "uji-roleid.mjs"
Cohesion: 0.17
Nodes (10): beda, db, fk, gagal, idUjiFk, kolom, me, trg (+2 more)

### Community 31 - "pecah-dashboard-ast.mjs"
Cohesion: 0.18
Nodes (8): blok, pindah, require, sumber, ts, cariRoute(), routes, temuan

### Community 32 - "run-ocr-test.mjs"
Cohesion: 0.20
Nodes (6): EXPECTED, FIELDS, FIXTURES, HERE, parseArgs(), printHelp()

### Community 33 - "perbaikan-ledger.mjs"
Cohesion: 0.20
Nodes (8): db, DRY, KAS, pembayaran, PENDAPATAN, proses, rencana, tulis

### Community 34 - "qa-race.mjs"
Cohesion: 0.20
Nodes (8): b, batchId, db, ditolak, paket, sukses, tersimpan, txs

### Community 35 - "reset-data.mjs"
Cohesion: 0.20
Nodes (8): db, fk, hasil, integ, jalankan, stempel, URUT_MASTER, URUT_TRANSAKSI

### Community 36 - "uji-migrasi.mjs"
Cohesion: 0.22
Nodes (7): baris, db, gagal, h1, h2, kolomLedger, kolomTx

### Community 37 - "uji-t2.mjs"
Cohesion: 0.22
Nodes (7): akun, batas, db, dini, exp, gagal, led

### Community 38 - "middleware.ts"
Cohesion: 0.32
Nodes (7): config, hasValidSession(), middleware(), pasangHeaderKeamanan(), SECRET, jose@^6.2.12, jose

### Community 39 - "bcryptjs"
Cohesion: 0.25
Nodes (6): bcryptjs@^3.0.3, bcryptjs, db, db2, gagal, u

### Community 40 - "rbac-matrix.mjs"
Cohesion: 0.29
Nodes (6): db, izin(), jejak, MATRIKS, peta, ROLES

### Community 41 - "uji-b.mjs"
Cohesion: 0.25
Nodes (5): audit, db, gagal, izin, roleBaru

### Community 42 - "uji-itinerary.mjs"
Cohesion: 0.25
Nodes (5): baris, db, gagal, p, paket

### Community 43 - "ref_node_fs"
Cohesion: 0.29
Nodes (3): db, gagal, r

### Community 44 - "backfill-sprintD.mjs"
Cohesion: 0.29
Nodes (6): db, insBJ, r, setJ, setP, txs

### Community 45 - "cleanup-dummy.mjs"
Cohesion: 0.29
Nodes (6): db, dummyExp, dummyJ, pays, r, yatim

### Community 46 - "checkpoint-wal.mjs"
Cohesion: 0.29
Nodes (5): db, integ, sebelum, sesudah, stempel

### Community 47 - "isi-harga.mjs"
Cohesion: 0.33
Nodes (5): cek, daftar, HARGA, kosong, peta

### Community 48 - "track/route.ts"
Cohesion: 0.70
Nodes (4): GET(), samarkanHp(), samarkanKwitansi(), samarkanNama()

### Community 49 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 50 - "better-sqlite3"
Cohesion: 0.40
Nodes (4): better-sqlite3, akun, BUKA_GATE, db

### Community 52 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 53 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, better-sqlite3@13.0.3, core-js@3.50.0, tesseract.js@7.0.0

### Community 54 - "uji-beban-tulis.mjs"
Cohesion: 0.67
Nodes (3): hasil, post(), ujiTulis()

## Knowledge Gaps
- **2 isolated node(s):** `next/core-web-vitals`, `next/typescript`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 531 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `better-sqlite3` connect `better-sqlite3` to `galatServer`, `financial/route.ts`, `package.json`, `uji-batal.mjs`, `dependencies`, `uji-kloter.mjs`, `uji-laporan.mjs`, `qa-uang.mjs`, `uji-riwayat.mjs`, `uji-s1.mjs`, `uji-komisi.mjs`, `uji-t3.mjs`, `uji-reschedule.mjs`, `uji-unitcost.mjs`, `sprintD-test.mjs`, `audit-db.mjs`, `rbac-verify.mjs`, `uji-c.mjs`, `verif-kritikal.mjs`, `menu-role-test.mjs`, `bukti-hpp.mjs`, `uji-manifest.mjs`, `uji-roleid.mjs`, `perbaikan-ledger.mjs`, `qa-race.mjs`, `reset-data.mjs`, `uji-migrasi.mjs`, `uji-t2.mjs`, `bcryptjs`, `rbac-matrix.mjs`, `uji-b.mjs`, `uji-itinerary.mjs`, `ref_node_fs`, `backfill-sprintD.mjs`, `cleanup-dummy.mjs`, `checkpoint-wal.mjs`?**
  _High betweenness centrality (0.617) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `galatServer` be split into smaller, more focused modules?**
  _Cohesion score 0.05865016209843796 - nodes in this community are weakly interconnected._
- **Why does `next` connect `galatServer` to `financial/route.ts`, `react`, `ocr/route.ts`, `package.json`, `middleware.ts`, `dependencies`, `login/route.ts`, `track/route.ts`, `layout.tsx`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Should `financial/route.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.059076682316118935 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `dashboard/page.tsx`, `package.json`, `dependencies`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `dashboard/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._