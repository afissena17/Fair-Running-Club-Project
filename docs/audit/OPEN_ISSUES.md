# Daftar Isu Terbuka (Open Issues) — Versi 1.5

**Pembaruan Terakhir:** 23 Desember 2026  
**Status Proyek:** **Implementasi v1.5 Selesai (`tsc` 0 error, `45/45` Vitest PASS, `57/57` route build PASS).**

---

| ID | Prioritas | Kategori | Uraian Isu | Pemilik Keputusan | Status & Bukti |
|---|---|---|---|---|---|
| **OI-01** | ~~Kritis~~ | Integrasi Eksternal (`TBD-01`–`TBD-03`) | Akses API Garmin Business memerlukan badan hukum PT/CV. | M. Afis Sena | **SELESAI (v1.5):** `mock.adapter.ts` dihapus; diganti **Intervals.icu** (terverifikasi live akun Garmin `i861840`), **Strava OAuth 2.0**, & parser XML **`.TCX`/`.GPX`** (`FR-52`). |
| **OI-02** | ~~Tinggi~~ | Aturan Bisnis (`TBD-08`, `TBD-09`) | Pemisahan status program master vs assignment & aturan `Paused/Resume`. | Coach & M. Afis Sena | **DITUTUP (Gate 1):** Diimplementasikan pada `src/modules/programs/`. |
| **OI-03** | ~~Tinggi~~ | Prioritas MoSCoW (`INK-09`) | Kenaikan prioritas `FR-28`, `FR-37`, `FR-38` ke `Must`. | M. Afis Sena | **DITUTUP (Gate 1).** |
| **OI-04** | ~~Tinggi~~ | Artefak Visual & Desain UI | Render diagram, wireframe, & desain high-fidelity. | Agen & M. Afis Sena | **DITUTUP (v1.5):** 15 diagram UML/BPMN, 15 wireframe di `LAPORAN/UTS/`, & **8 layar Desain UI FigCraft** di `LAPORAN/Desain UI/`. |
| **OI-05** | ~~Tinggi~~ | Privasi & Etika Data | Sanitasi dokumen medis non-proyek dari `LAPORAN/UTS/` sebelum inisialisasi Git. | M. Afis Sena | **SELESAI:** `draft.pdf` sudah tidak ada di `LAPORAN/UTS/`; `.env` & `storage/private/` dikecualikan di `.gitignore`. |
| **OI-06** | ~~Sedang~~ | Keputusan Teknis | Penetapan stack teknologi, keamanan token, retensi bukti, dan palet UI. | M. Afis Sena | **SELESAI (v1.5):** Next.js 15 + TS + Prisma + PostgreSQL (19 tabel), AES-256-GCM, SHA-512 webhook, SHA-256 reset token, `DESIGN.md` sporty palette, `.github/workflows/ci.yml`. |
| **OI-07** | **Sedang** | Administrasi Google Drive Kelas | Folder Google Drive `31. M. Afis Sena` & baris 31 spreadsheet `Proyek` belum diunggah/diperbarui dengan berkas final v1.5 (`UTS`, `Minggu 1–17`, `UAS`, `Desain UI`). | M. Afis Sena | **TERBUKA** (menunggu instruksi unggah ke Google Drive dari pengguna). |
| **OI-08** | ~~Rendah~~ | Kosmetik QA (`QA-01`–`QA-03`) | Perapian caption & format ERD. | Agen | **DITUTUP (Gate 1).** |
| **OI-09** | **Tinggi** | Validasi Mitra & UAT (`Bab 13`) | Sesi UAT lapangan bertanda tangan bersama Coach & perwakilan Member Fair Running Club, serta deployment staging HTTPS & uji beban `p95`. | M. Afis Sena & Coach | **TERBUKA** (instrumen checklist UAT sudah siap di `LAPORAN/Minggu 16/`; dicatat jujur di `TD-01`–`TD-03` pada Laporan Akhir UAS). |
