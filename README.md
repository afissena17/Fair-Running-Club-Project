# Fair Running Club Management System

Aplikasi web manajemen klub lari dan pemantauan latihan untuk **Fair Running Club** (Program Studi D-4 Teknologi Rekayasa Perangkat Lunak, Jurusan Teknologi Informasi, Politeknik Negeri Padang — MK Proyek `RPL3501`, Mode A Individu oleh **M. Afis Sena / `2211082039` / `TRPL 3C`**).

> **Status Proyek (23 Desember 2026 — Versi 1.5):**  
> **Implementasi Aplikasi, Desain UI FigCraft, Pengujian Otomatis (`45/45` Vitest), & Dokumentasi v1.5 Selesai.**  
> Pemeriksaan statis `tsc --noEmit`: **0 error**, Vitest: **11/11 berkas (`45/45` tes PASS)**, Next.js build: **57/57 route PASS**.  
> *Sesi UAT lapangan bertanda tangan bersama mitra & deployment staging HTTPS dicatat jujur sebagai tindak lanjut terbuka.*

---

## Fitur Utama (Versi 1.5)
- **Landing Page Publik (`/`):** Profil Fair Running Club, prestasi anggota, jadwal rutin (**Senin–Jumat GOR 06.00 WIB**, **Sabtu UNP 06.00 WIB**, **Sesi Sore Fleksibel GOR/UNP 16.00 WIB**), dan katalog 5 paket resmi.
- **3 Jalur Keanggotaan (`Atlet`, `Private Runners`, `Casis`):**
  - **Private Runners** (4–6×/minggu, aktif otomatis setelah lunas Midtrans): `PR_ONLINE` (Rp 500.000/bln), `PR_DASAR` (Rp 800.000/bln), `PR_LENGKAP` (Rp 1.200.000/bln).
  - **Casis / Calon Siswa** (tes kedinasan/TNI/Polri, Samapta A & B non-renang): `CASIS_BULANAN` (Rp 850.000/bln), `CASIS_SAMPAI_TEST` (Rp 3.000.000).
  - **Atlet** (tanpa biaya paket, wajib seleksi Approve/Reject Coach dengan alasan).
- **Pembayaran Resmi Midtrans Snap (Zero Mock):** Popup resmi `snap.js`, nominal server-authoritative dari database, verifikasi webhook `SHA-512`, perpanjangan paket bulanan (+30 hari) & pengingat H-3, serta **Invoice PDF 1.4 resmi** (`INV/FRC/YYYYMM/NNNNN`).
- **Integrasi Sportwatch Nyata (Zero Mock):**
  - **Intervals.icu Bridge** (gratis untuk Garmin Connect & COROS — terverifikasi live dengan akun `i861840`).
  - **Strava API v3 OAuth 2.0** dengan auto refresh token.
  - **Impor langsung file `.TCX` / `.GPX`** (parser XML TypeScript murni + deduplikasi SHA-256).
  - **Cron Auto-Sync terjadwal** via Next.js `instrumentation.ts`.
- **Laporan Manual, Program, & Jadwal:** Unggah bukti privat di luar `public/`, deteksi duplikasi, validasi Coach, template & kustomisasi program, assignment & jadwal otomatis (dengan `Pause/Resume`).
- **Monitoring, Grafik Tren 8 Minggu, & Ekspor CSV:** Grafik SVG tren jarak/pace 8 minggu, evaluasi Coach, dan ekspor CSV UTF-8 BOM (pembayaran & monitoring).
- **Keamanan & Notifikasi:** Hash `bcryptjs`, RBAC & anti-IDOR backend, enkripsi token `AES-256-GCM`, **ubah & lupa/reset password** (token SHA-256, TTL 30 menit, sekali pakai), notifikasi in-app, serta notifikasi eksternal **Email (Resend)** dan **WhatsApp (Fonnte/Webhook)** berlog.

---

## Stack Teknologi
- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript 5.8 + Tailwind CSS 4
- **Database & ORM:** PostgreSQL + Prisma ORM 6.6 (**19 tabel relasional**, **4 migrasi**)
- **Validasi & Pengujian:** Zod 3.24, Vitest 3.1 (`11` berkas, `45/45` tes), `tsc --noEmit`, GitHub Actions CI (`.github/workflows/ci.yml`)
- **Desain UI:** FigCraft `0.21.0` MCP (**8 layar high-fidelity**, `DESIGN.md` sporty palette)

---

## Struktur Direktori Utama

```text
Fair-Running-Club-Project/
├── .github/workflows/ci.yml                      # CI otomatis (prisma generate, tsc, vitest, build)
├── prisma/
│   ├── schema.prisma                             # 19 model relasional PostgreSQL
│   ├── migrations/                               # 4 migrasi terkelola
│   └── seed.ts                                   # Seed 5 paket resmi + akun demo Coach/Atlet/Runner/Casis
├── src/
│   ├── app/                                      # 57 route terbuild & 59 API route handler (/api/v1/*)
│   ├── components/                               # Komponen UI reusable (incl. ProgressTrendChart, ChangePasswordCard)
│   ├── lib/                                      # db, auth, crypto, file-storage, pdf-invoice, errors
│   ├── modules/                                  # Domain modules (auth, members, payments, sportwatch, programs, monitoring, notifications)
│   └── instrumentation.ts                        # Cron auto-sync Sportwatch terjadwal
├── tests/unit/                                   # 11 berkas pengujian Vitest (45 kasus uji)
├── docs/
│   ├── SRS/                                      # SRS v1.5 (docx/pdf) & CHANGELOG_SRS.md
│   ├── ARCHITECTURE.md                           # Arsitektur aktual 19 tabel & Trust Boundary
│   ├── API_SPECIFICATION.md                      # Kontrak 59 REST API route handler
│   ├── TEST_PLAN.md                              # Rencana & hasil uji v1.5
│   ├── audit/                                    # TRACEABILITY_MATRIX.csv (FR-01–FR-52), OPEN_ISSUES.md, dll.
│   ├── design/                                   # Salinan sumber .figcraft
│   ├── evidence/screenshots/                     # Screenshot live aplikasi (termasuk fitur v1.5)
│   └── spikes/SPIKE_SPORTWATCH_API.md            # Hasil Technology Spike Sportwatch
└── LAPORAN/
    ├── UTS/                                      # SRS v1.5 final + 15 diagram + 15 wireframe
    ├── UAS/                                      # Laporan Akhir Proyek terpadu (BAB I–V, docx/pdf)
    ├── Desain UI/                                # File sumber .figcraft + 9 PNG resolusi 2x
    └── Minggu 1 .. Minggu 17/                    # Laporan mingguan & Manual Book (Minggu 16)
```

---

## Cara Menjalankan di Lokal

1. **Siapkan environment:**
   ```powershell
   Copy-Item .env.example .env
   # Isi DATABASE_URL, SESSION_SECRET, TOKEN_ENCRYPTION_KEY, MIDTRANS_SERVER_KEY, MIDTRANS_CLIENT_KEY
   ```
   *(Opsional: isi `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `RESEND_API_KEY`, `FONNTE_TOKEN`, `CRON_SECRET`, `SPORTWATCH_CRON_INTERVAL_MIN`.)*

2. **Instalasi, migrasi, & seed:**
   ```powershell
   npm.cmd install
   npx.cmd prisma migrate deploy
   npm.cmd run db:seed
   ```

3. **Menjalankan server & verifikasi:**
   ```powershell
   npm.cmd run dev        # Mode pengembangan (http://localhost:3000)
   npm.cmd run build      # Build produksi
   npm.cmd run start      # Jalankan hasil build produksi
   npm.cmd run lint       # Type check (tsc --noEmit)
   npm.cmd test           # Jalankan 45 tes Vitest
   ```

### Akun Seed Demo
- **Coach:** `coach@fairrunningclub.local` / `Coach1234!`
- **Atlet (Aktif):** `atlet@fairrunningclub.local` / `Member1234!`
- **Private Runners (Aktif, Paid `PR_DASAR`):** `runner@fairrunningclub.local` / `Member1234!`
- **Casis (Aktif, Paid `CASIS_BULANAN`):** `casis@fairrunningclub.local` / `Member1234!`
- **Calon Atlet (Pending):** `calon@fairrunningclub.local` / `Member1234!`
