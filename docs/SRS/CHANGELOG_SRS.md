# Changelog Revisi Dokumen SRS/SKPL — Fair Running Club Management System

Seluruh perubahan dicatat secara transparan tanpa menghapus atau menomori ulang ID kebutuhan fungsional sebelumnya (**`FR-01`–`FR-52`**, **`UC-01`–`UC-22`**).

---

## Versi 1.5 — Rilis Final Live Midtrans, Sportwatch Nyata, & 6 Fitur Lanjutan (23 Desember 2026)

**Berkas Resmi:** `LAPORAN/UTS/SRS_Fair_Running_Club_v1.5.docx` & `docs/SRS/SRS_Fair_Running_Club_v1.5.{docx,pdf}`  
**Penyusun:** M. Afis Sena (`2211082039`, `TRPL 3C`) — Mode A (Individu)  
**Status:** **Baseline Final Implementasi (57 Route Next.js, 59 API Handler, 19 Tabel Prisma, 45/45 Vitest PASS).** *UAT lapangan bertanda tangan bersama mitra & deploy staging HTTPS masih terbuka.*

### Perubahan Utama (`CR-05` s.d. `CR-07`)
- **`CR-05` — Sportwatch Nyata (Tanpa Mock):** Menghapus `mock.adapter.ts` sepenuhnya dan mengganti dengan 3 konektor nyata: **Intervals.icu API** (jembatan gratis Garmin Connect/COROS — terverifikasi live dengan akun `i861840`), **Strava API v3 OAuth 2.0** (dengan auto refresh token), serta **parser XML `.TCX`/`.GPX`** mandiri (`FR-52`).
- **`CR-06` — Enam Fitur Lanjutan Operasional:**
  1. Masa aktif (`package_expires_at` +30 hari), perpanjangan bulanan via Midtrans Snap, & pengingat H-3 (`FR-47`).
  2. Grafik tren jarak & pace 8 minggu (SVG murni) dan ekspor rekap CSV UTF-8 BOM (`FR-49`).
  3. Invoice PDF 1.4 resmi dengan penomoran unik `INV/FRC/YYYYMM/NNNNN` (`FR-48`).
  4. Lupa/reset password (token 32 byte di-hash SHA-256, TTL 30 menit, sekali pakai) & ubah password terautentikasi (`FR-50`).
  5. Notifikasi eksternal Email (Resend) & WhatsApp (Fonnte/Webhook) + tabel `external_notification_logs` (`FR-51`).
  6. Sinkronisasi otomatis terjadwal (`src/instrumentation.ts` Cron) ke Intervals.icu/Strava (`FR-52`).
- **`CR-07` — Desain UI High-Fidelity FigCraft & Konsolidasi Dokumen:** 8 layar high-fidelity di `LAPORAN/Desain UI/`, ERD diperbarui ke **19 entitas** (`B.9_ERD_19_Entitas.png`), Use Case `UC-01`–`UC-22` (`B.1_Use_Case_Diagram.png`), penambahan **Laporan Akhir Proyek (`LAPORAN/UAS/`)**, dan sinkronisasi penuh seluruh berkas `docs/` serta `.github/workflows/ci.yml`.

---

## Versi 1.4 — 3 Jalur Keanggotaan & Pembayaran Resmi Midtrans Snap (23 Desember 2026)

### Perubahan Utama (`CR-01` s.d. `CR-04`)
- **`CR-01` — Landing Page Publik:** Rute `/` memuat profil Fair Running Club, prestasi anggota, jadwal rutin (Senin–Jumat GOR 06.00 WIB, Sabtu UNP 06.00 WIB, sore fleksibel GOR/UNP 16.00 WIB), dan katalog paket.
- **`CR-02` — Penyegaran Visual Sporty:** Penerapan palet `DESIGN.md` (`#111315` / `#F6F5F1` / `#C83812`) dan pembersihan em dash dari UI `src/`.
- **`CR-03` — Perombakan 3 Jalur Keanggotaan (`FR-43`):**
  - **Private Runners** (4–6x/minggu): `PR_ONLINE` (Rp 500.000/bln), `PR_DASAR` (Rp 800.000/bln), `PR_LENGKAP` (Rp 1.200.000/bln).
  - **Casis / Calon Siswa** (fokus Samapta A & B non-renang): `CASIS_BULANAN` (Rp 850.000/bln), `CASIS_SAMPAI_TEST` (Rp 3.000.000).
  - **Atlet** (tanpa biaya paket, wajib seleksi Approve/Reject Coach dengan alasan).
- **`CR-04` — Midtrans Snap Resmi Tanpa Simulasi (`FR-44`–`FR-46`):** Checkout popup `snap.js` resmi, `gross_amount` server-authoritative dari `membership_packages`, verifikasi webhook `SHA-512`, dan aktivasi akun atomik saat `Paid`.

---

## Versi 1.3 — Baseline Disetujui Gate 1 (22 Desember 2026)

- **Identitas & Tata Kelola:** `M. Afis Sena` / `2211082039` (Mode A — Individu), `TBD-01`–`TBD-15`, `M1`–`M4`, `T1`–`T5`, Risk Register, dan RTM 60 baris (`FR-01`–`FR-42`, `NFR-01`–`NFR-18`).
- **Penutupan Gate 1:** Pemisahan status program master vs assignment (`TBD-09`), kebijakan jeda/geser jadwal `Paused/Resume` (`TBD-08`), kenaikan `FR-28`, `FR-37`, `FR-38` ke **`Must`** (`29 Must`, `3 Must*`, `10 Should`), serta perbaikan model data (`TEMPLATE_SESSIONS`, `source_report_id`, lapisan `<<boundary>>`).
- **Arsip Lama:** `SRS_Fair_Running_Club_v1.3.{docx,pdf}` telah digantikan oleh `v1.5` di `LAPORAN/UTS/` dan `docs/SRS/`.

---

## Riwayat Versi Awal
- **Versi 1.2 (1 Desember 2026):** Template diagram & placeholder wireframe.
- **Versi 1.1 (1 Desember 2026):** Penyesuaian struktur dokumen SRS.
- **Versi 1.0 (23 November 2026):** Draft SKPL awal 4 Bab + Lampiran A–B.
- **Versi 0.1 (23 November 2026):** Analisis kebutuhan awal & pemodelan konsep.
