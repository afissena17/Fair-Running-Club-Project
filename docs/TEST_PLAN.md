# Rencana dan Hasil Pengujian (Test Plan) — Fair Running Club v1.5

**Baseline:** `SRS v1.5` (`FR-01`–`FR-52`, `UC-01`–`UC-22`, `NFR-01`–`NFR-18`)  
**Pembaruan Terakhir:** 23 Desember 2026

---

## 1. Ringkasan Hasil Pengujian Terverifikasi (23 Des 2026)

| Lapisan Uji | Perintah / Perangkat | Hasil Aktual | Status |
|---|---|---|---|
| **Static Type Check** | `npx.cmd tsc --noEmit` | **0 error** di seluruh repositori | **PASS** |
| **Unit & Logic Tests** | `npm.cmd test` (Vitest 3.1) | **11/11 berkas uji, `45/45` kasus uji lulus** | **PASS** |
| **Production Build** | `npm.cmd run build` (Next.js 15) | **57/57 route terkompilasi bersih** (`exit 0`) | **PASS** |
| **Live Midtrans Snap** | Midtrans Sandbox API & `snap.js` | Popup resmi terbuka, webhook `SHA-512` terverifikasi (zero mock) | **PASS** |
| **Live Intervals.icu** | Akun Garmin Connect `i861840` | API Key terenkripsi `AES-256-GCM`, Cron sync menarik aktivitas nyata | **PASS** |
| **Invoice PDF 1.4** | `GET /api/v1/payments/[orderId]/invoice` | Mengembalikan `%PDF-1.4` valid (`3.616 bytes`) | **PASS** |
| **Audit UI Headless (v1.5)** | Puppeteer Edge (`1280x800`, 1.5×) | **7/7 screenshot segar (`>50 KB`), 0 console error, 0 page error** | **PASS** |
| **UAT Lapangan Mitra** | Checklist `LAPORAN/Minggu 16/` | Belum dilaksanakan bersama Coach & perwakilan Member | **TERBUKA** |
| **Uji Beban `p95` & HTTPS** | Staging deployment (k6/Autocannon) | Menunggu deployment staging/production HTTPS | **TERBUKA** |

---

## 2. Daftar 11 Berkas Uji Otomatis (`tests/unit/`)

1. `activities.test.ts` — deduplikasi, filter riwayat, validasi laporan manual
2. `auth-schema.test.ts` — skema registrasi 3 jalur, login, reset/change password
3. `crypto.test.ts` — enkripsi/dekripsi `AES-256-GCM` & token hashing `SHA-256`
4. `features.test.ts` — invoice PDF 1.4, ekspor CSV UTF-8 BOM, expiry +30 hari, grafik tren 8 minggu, notifikasi eksternal
5. `file-storage.test.ts` — validasi MIME/magic bytes, batas ukuran, kunci penyimpanan privat
6. `members-schema.test.ts` — validasi profil & kategori `Atlet` / `PrivateRunners` / `Casis`
7. `monitoring.test.ts` — kalkulasi kepatuhan jadwal & metrik progres dari `Activity` resmi
8. `password.test.ts` — hashing & verifikasi `bcryptjs`
9. `payments.test.ts` — kalkulasi nominal paket server-authoritative & verifikasi signature `SHA-512` Midtrans
10. `programs.test.ts` — kalkulasi `scheduled_date` (`day_number`), `Pause/Resume` shift jadwal
11. `sportwatch.test.ts` — normalisasi payload Intervals.icu/Strava & parser XML `.TCX`/`.GPX` (SHA-256 dedupe)

---

## 3. Catatan Kejujuran Uji Lapangan (`TD-01`–`TD-03`)
- Seluruh pengujian otomatis, keamanan unit/API, dan integrasi eksternal Sandbox/Intervals.icu **telah lulus** di lingkungan lokal.
- Pengukuran performa `p95` pada beban konkuren nyata, deployment HTTPS publik, dan tanda tangan **UAT lapangan** bersama Coach & Member **belum dijalankan** dan dicatat terbuka pada `docs/audit/OPEN_ISSUES.md` (`OI-09`) serta Laporan Akhir UAS (`TD-01`–`TD-03`).
