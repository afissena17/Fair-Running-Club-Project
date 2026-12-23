# Arsitektur Teknis — Fair Running Club Management System

**Versi:** 1.5 (Implementasi Aktual Terverifikasi)  
**Tanggal:** 23 Desember 2026  
**Penyusun:** M. Afis Sena (`2211082039`, `TRPL 3C`) — Mode A (Individu)  
**Baseline Acuan:** `LAPORAN/UTS/SRS_Fair_Running_Club_v1.5.docx` (`FR-01`–`FR-52`, `UC-01`–`UC-22`, 19 entitas)

---

## 1. Status Implementasi & Lingkungan Terverifikasi

| Komponen | Status Aktual (23 Des 2026) |
|---|---|
| Aplikasi Next.js 15 (`src/`) | **Selesai & terbuild (`57/57` route, `59` API route handler)** |
| Basis Data PostgreSQL + Prisma 6.6 | **19 model/tabel relasional, 4 migrasi terkelola, seed 5 paket resmi** |
| Type Check (`tsc --noEmit`) | **0 error** |
| Pengujian Otomatis (Vitest 3.1) | **11/11 berkas uji, `45/45` kasus uji PASS** |
| Pembayaran Midtrans Snap | **Resmi (zero mock), SHA-512 webhook, server-authoritative** |
| Integrasi Sportwatch | **Nyata (zero mock): Intervals.icu (live `i861840`), Strava OAuth 2.0, `.TCX`/`.GPX` parser** |
| Desain UI High-Fidelity | **8 layar FigCraft `0.21.0` MCP (`LAPORAN/Desain UI/`)** |
| CI & Git Lokal | **`.github/workflows/ci.yml` aktif, branch `main` (tanpa melacak `.env`)** |
| UAT Lapangan & Staging HTTPS | **Terbuka** (checklist UAT siap di `Minggu 16`; dicatat pada `TD-01`–`TD-03`) |

---

## 2. Architecture Decision Records (ADR)

- **`ADR-01` — Modular Monolith Next.js 15 (App Router) + TypeScript:** Boundary berada di `src/app/**` & `src/app/api/v1/**`, Control berada di `src/modules/<modul>/`, dan Entity berada di `prisma/schema.prisma`.
- **`ADR-02` — PostgreSQL + Prisma ORM (19 Tabel, 4 Migrasi):** Migrasi berurutan: `20261222005600_init`, `20261223012000_membership_packages_midtrans`, `20261223060000_real_sportwatch_providers`, `20261223080000_six_features_upgrade`.
- **`ADR-03` — Keamanan Berlapis (OWASP):** Password `bcryptjs`, cookie sesi `HttpOnly`, RBAC + anti-IDOR backend, enkripsi token Sportwatch `AES-256-GCM`, verifikasi webhook Midtrans `SHA-512`, token reset password 32 byte di-hash `SHA-256` (TTL 30 menit, sekali pakai), dan penyimpanan bukti privat di `storage/private/` (di luar `public/`).
- **`ADR-04` — Midtrans Snap Resmi & Invoice PDF 1.4:** `src/modules/payments/` menentukan nominal langsung dari `membership_packages`, memproses checkout & perpanjangan bulanan (+30 hari), memverifikasi webhook `SHA-512`, dan menerbitkan PDF 1.4 murni TypeScript (`src/lib/pdf-invoice.ts`) dengan format nomor `INV/FRC/YYYYMM/NNNNN`.
- **`ADR-05` — Sportwatch Nyata (Zero Mock) & Cron Scheduler:** `mock.adapter.ts` dihapus. Konektor nyata meliputi `intervals.adapter.ts`, `strava.adapter.ts`, dan `file-parser.ts` (`.TCX`/`.GPX` + deduplikasi deterministik SHA-256). Sinkronisasi otomatis terjadwal dijalankan oleh `src/modules/sportwatch/scheduler.ts` melalui Next.js `src/instrumentation.ts` (`SPORTWATCH_CRON_INTERVAL_MIN`, default 60 menit) serta endpoint `POST /api/v1/cron/sportwatch-sync`.
- **`ADR-06` — Notifikasi Eksternal Lintas Kanal:** `src/modules/notifications/outbound.ts` mengirim email (Resend) dan WhatsApp (Fonnte/Webhook) untuk pembayaran lunas, hasil seleksi Atlet, reset password (token dimask di log), dan pengingat masa aktif H-3, lalu mencatat setiap percobaan di tabel `external_notification_logs`.

---

## 3. Struktur Direktori Aktual

```text
src/
├── instrumentation.ts                # Registrasi Cron Auto-Sync Sportwatch
├── app/
│   ├── page.tsx                      # Landing Page publik (profil, prestasi, jadwal GOR/UNP, 5 paket)
│   ├── (auth)/                       # /login, /register, /forgot-password, /reset-password
│   ├── (member)/member/              # dashboard, billing, activities, profile, reports/new, schedule, sportwatch
│   ├── (coach)/coach/                # dashboard, registrations, members, payments, reports, programs, assignments, monitoring
│   ├── account/security/             # Ubah password (Coach & Member)
│   ├── notifications/                # Pusat notifikasi in-app
│   ├── payment/checkout/[orderId]/   # Checkout resmi Midtrans Snap + unduh invoice PDF
│   └── api/v1/                       # 59 REST API route handler
├── components/
│   ├── ProgressTrendChart.tsx        # Grafik SVG tren jarak & pace 8 minggu
│   └── ChangePasswordCard.tsx        # Kartu ubah password terautentikasi
├── lib/
│   ├── db.ts, auth.ts, crypto.ts, file-storage.ts, pdf-invoice.ts, errors.ts
└── modules/
    ├── auth/, members/, payments/, sportwatch/, activities/, programs/, monitoring/, notifications/
```

---

## 4. Daftar 19 Model Basis Data (`prisma/schema.prisma`)

1. `MembershipPackage` — Katalog 5 paket resmi Private Runners & Casis.
2. `User` — Akun pengguna (`Coach` | `Member`, `accountStatus`).
3. `MemberProfile` — Kategori (`Atlet` | `PrivateRunners` | `Casis`), `packageId`, `packageExpiresAt`, biodata.
4. `Registration` — Pengajuan pendaftaran & keputusan seleksi Atlet.
5. `PaymentTransaction` — Transaksi Midtrans Snap, `orderId`, `invoiceNumber`, `isRenewal`, `status`.
6. `SportwatchConnection` — Koneksi Intervals.icu/Strava dengan kredensial terenkripsi `AES-256-GCM`.
7. `Activity` — Satu sumber kebenaran aktivitas resmi (sportwatch, impor `.TCX`/`.GPX`, manual approved).
8. `ManualTrainingReport` — Laporan manual + penanda deteksi duplikasi.
9. `ActivityEvidence` — Metadata file bukti privat di `storage/private/`.
10. `ProgramTemplate` — Template program latihan Coach.
11. `TemplateSession` — Sesi pada template program.
12. `TrainingProgram` — Program master (`Draft` | `Active` | `Archived`).
13. `TrainingSession` — Sesi target jarak/durasi/pace (`dayNumber`).
14. `ProgramAssignment` — Assignment per-Member (`Active` | `Paused` | `Completed` | `Cancelled`).
15. `TrainingSchedule` — Jadwal otomatis hasil assignment.
16. `ProgramEvaluation` — Evaluasi periodik Coach.
17. `Notification` — Notifikasi in-app.
18. `PasswordResetToken` — Hash `SHA-256` token reset password (TTL 30 menit, sekali pakai).
19. `ExternalNotificationLog` — Log pengiriman Email (Resend) & WhatsApp (Fonnte/Webhook).

---

## 5. Trust Boundary & Kontrol Keamanan
- **Publik → Aplikasi:** Validasi Zod di server, anti-enumerasi pada reset password, rate/format check pada registrasi.
- **Browser → API Privat:** `requireAuth()`, `requireRole('Coach')`, dan `assertOwnership()` pada setiap handler.
- **Midtrans → Webhook:** Verifikasi signature `SHA-512` dan kesesuaian `gross_amount` sebelum aktivasi atomik `$transaction`.
- **Aplikasi → Bukti Privat:** File disimpan di luar `public/` dan disajikan hanya lewat `GET /api/v1/evidence/:id/view` dengan `X-Content-Type-Options: nosniff`.
- **Aplikasi → Sportwatch:** Kredensial/token terenkripsi `AES-256-GCM` di DB, tidak pernah dikembalikan ke UI atau log.
