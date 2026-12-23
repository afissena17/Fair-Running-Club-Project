# Rencana Implementasi & Backlog (Vertical Slice) — Fair Running Club

**Baseline:** `SRS v1.3` (`29 Must`, `3 Must*`, `10 Should`)  
**Stack Direkomendasikan (Menunggu Gate 2):** Next.js (App Router) + TypeScript + Tailwind CSS + Prisma ORM + PostgreSQL 16  
**Status Saat Ini:** **Belum Dimulai** — Implementasi baru berjalan setelah Gate 2 disetujui dan pengguna memberi perintah eksplisit **"Lanjut implementasi"**.

---

## 1. Urutan Fase & Dependensi (6 Vertical Slice)

| Fase | Fokus Modul | FR Tercakup | Wireframe | Dependensi | Prioritas Utama |
|---|---|---|---|---|---|
| **Fase 1** | Setup Project, DB 15 Tabel, Seed, & Autentikasi | `FR-01`, `FR-02`, `FR-03` | `WF-01` | Sanitasi `draft.pdf` (`OI-05`), penyediaan PostgreSQL, `git init` | **Must** |
| **Fase 2** | Registrasi, Persetujuan, Profil, Kategori, & Akun | `FR-04`, `FR-05`, `FR-06`, `FR-37`, `FR-41` | `WF-04`, `WF-14` | Fase 1 | **Must** (+ `FR-41` Should) |
| **Fase 3** | Laporan Manual, Bukti Privat, Validasi Coach, Deduplikasi, & Riwayat Activity Terpadu | `FR-14`–`FR-19`, `FR-35`, `FR-39`, `FR-42` | `WF-06`, `WF-07`, `WF-08` | Fase 2 | **Must** (+ `FR-19` Should) |
| **Fase 4** | Program, Template (`TEMPLATE_SESSIONS`), Assignment, Jadwal Otomatis, & Status `Pause/Resume` | `FR-20`–`FR-27`, `FR-31`, `FR-34`, `FR-38` | `WF-09`, `WF-10`, `WF-11` | Fase 2 | **Must** (+ `FR-21`, `FR-23`, `FR-31` Should) |
| **Fase 5** | Dashboard Coach/Member, Monitoring, Evaluasi, & Notifikasi In-App | `FR-28`–`FR-30`, `FR-32`, `FR-33`, `FR-40` | `WF-02`, `WF-03`, `WF-12`, `WF-13` | Fase 3 & Fase 4 | **Must** (+ `FR-32`, `FR-40` Should) |
| **Fase 6** | *Technology Spike* Garmin/COROS & Integration Adapter (`live` atau `mock` berlabel jelas) | `FR-07`–`FR-13`, `FR-36` | `WF-05` | Laporan Spike (`TBD-01`–`TBD-03`) & Fase 3 | **Must*** / Should |

---

## 2. Rincian Tugas Kritis per Fase

### Fase 1 — Fondasi & Auth
- Scaffold Next.js App Router + TypeScript + Tailwind + ESLint + Vitest.
- Tulis `prisma/schema.prisma` (15 tabel sesuai `docs/ARCHITECTURE.md`), jalankan migrasi awal & `prisma/seed.ts` (1 akun `Coach`, 2 akun `Member` aktif: 1 `Atlet`, 1 `Runners`).
- Bangun `src/lib/{db,auth,crypto,errors,file-storage}.ts` dan middleware RBAC + anti-IDOR.
- Implementasi endpoint & halaman `/register`, `/login`, logout, serta status `Pending`/`Rejected`/`Inactive`.

### Fase 2 — Keanggotaan & Profil
- Antrean pendaftar `Pending` Coach, transaksi Approve (+ pilih `Atlet`/`Runners`, buat `member_profiles`, kirim notifikasi) & Reject (+ alasan wajib).
- Halaman `WF-14`: ubah profil pribadi (Member) + kelola kategori & status akun `Active`/`Inactive` (Coach).

### Fase 3 — Laporan Manual & Activity Terpadu
- Validasi *magic bytes*/MIME + batas 10 MB + simpan ke `storage/private/evidence/` (UUID, masuk `.gitignore`).
- Endpoint streaming `GET /api/v1/evidence/:id/view` khusus `Owner`/`Coach`.
- Deteksi kandidat duplikasi manual (`TBD-04`, `TBD-07` menggunakan aturan kerja awal: tanggal sama + jarak selisih ≤ 5% atau durasi selisih ≤ 5%).
- Transaksi atomik `Approve` → 1 baris `activities` (`source='Manual'`, `source_report_id` UK).
- Halaman Riwayat Terpadu (`WF-07`) dengan isolasi `user_id` Member + tombol `Flag` Coach (`FR-19`).

### Fase 4 — Program & Jadwal
- CRUD `program_templates` + `template_sessions` & salin ke `training_programs` (`Draft`).
- Fitur kustomisasi salinan (`FR-23`) tanpa memodifikasi program aktif Member lain.
- `assign` ke satu/banyak Member `Active` dengan generate `training_schedules` (`start_date + (day_number - 1)` hari).
- Implementasi kebijakan Gate 1 (`TBD-08`/`TBD-09`): pemisahan status `training_programs` vs `program_assignments`, pembekuan sesi saat `Paused`, dan pergeseran otomatis tanggal saat `Resume` (dengan checkbox/opsi pertahankan tanggal awal).

### Fase 5 — Dashboard, Monitoring, Evaluasi, & Notifikasi
- Dashboard Coach (`WF-03`, `FR-28` — kini **`Must`**) & Dashboard Member (`WF-02`, `FR-33`).
- Monitoring progres & kepatuhan jadwal (`FR-29`, `FR-32`) dihitung **eksklusif** dari `Activity` resmi.
- Pencatatan `program_evaluations` (`FR-30`) + notifikasi in-app (`WF-13`).

### Fase 6 — *Technology Spike* & Adapter Sportwatch
- Lakukan riset terdokumentasi ke portal developer resmi Garmin & COROS (`docs/spikes/SPIKE_SPORTWATCH_API.md`).
- Implementasi interface `SportwatchProviderAdapter` dengan `MockSportwatchAdapter` (aktif default via `SPORTWATCH_MODE=mock`, banner kuning eksplisit *"Mode Simulasi — Bukan Koneksi Produksi"*).
- Uji idempotensi replay payload, normalisasi `NULL` untuk atribut kosong, penanganan error/timeout, dan pemutusan koneksi (`FR-12`) tanpa menghapus histori `Activity`.
- Bila kredensial API resmi diperoleh, aktifkan `GarminAdapter` / `CorosAdapter` pada mode `live`.

---

## 3. *Definition of Ready* (DoR) & *Definition of Done* (DoD)

- **DoR (Sebelum Mulai Modul):** FR/UC/AC jelas di `SRS v1.3`, kontrak endpoint tertulis di `API_SPECIFICATION.md`, dependensi skema DB siap.
- **DoD (Setelah Selesai Modul):**
  1. Validasi frontend & backend (Zod) + authorization backend (RBAC & anti-IDOR) aktif.
  2. `npm run lint`, `npx tsc --noEmit`, `npm run build`, dan `npm test` (unit/integration kritis) **lulus aktual** tanpa error.
  3. Tidak ada secret hardcoded, token plaintext, atau akses langsung ke file bukti privat.
  4. `TRACEABILITY_MATRIX.csv` dan `CHANGELOG` diperbarui sesuai status nyata.
  5. Tangkapan layar UI aktual disimpan sebagai bukti untuk BAB IV laporan.
