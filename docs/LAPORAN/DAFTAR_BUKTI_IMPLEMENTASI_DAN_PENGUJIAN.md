# Daftar Bukti Implementasi, Pengujian, dan Dokumentasi yang Wajib Dikumpulkan (Tahap 5–7)

**Proyek:** Fair Running Club Management System (`M. Afis Sena / 2211082039` — Mode A Individu)  
**Tujuan:** Menjadi daftar periksa bukti autentik sebelum **BAB IV** dan **BAB V** laporan akhir ditulis. **Tidak ada hasil uji, tangkapan layar, atau angka performa yang boleh direkayasa.**

---

## 1. Bukti Pra-Implementasi & *Technology Spike* (Tahap 5)

| No | Bukti yang Dibutuhkan | Sumber / Lokasi Target | Status |
|---:|---|---|---|
| 1 | Pembersihan berkas sensitif `LAPORAN\UTS\draft.pdf` (hlm. 19) sebelum `git init` | Workspace lokal (`OI-05`) | Belum dilakukan |
| 2 | Diagram **BPMN 2.0 formal** As-Is & To-Be (digambar di diagrams.net/Bizagi) | `docs/diagrams/exported/` + ditempel ke `SRS v1.3` | Belum dilakukan |
| 3 | Render grafis 13 diagram UML/ERD (`B.1`, `B.4`–`B.15`) resolusi tinggi | `docs/diagrams/exported/` + ditempel ke `SRS v1.3` | Belum dilakukan |
| 4 | Rancangan visual 14 Wireframe (`WF-01`–`WF-14`, desktop & mobile) | `docs/diagrams/wireframes/` + ditempel ke `SRS v1.3` | Belum dilakukan |
| 5 | Laporan **Technology Spike** akses resmi API **Garmin** & **COROS** (bukti URL/portal developer, ketentuan izin, *rate limit*, cakupan data, keputusan *live vs mock adapter*) | `docs/spikes/SPIKE_SPORTWATCH_API.md` | Belum dilakukan |
| 6 | *Architecture Decision Record (ADR)* stack final (`TBD-14`), struktur repo, `.env.example` (tanpa secret) | `docs/ARCHITECTURE.md`, `docs/API_SPECIFICATION.md` | Belum dilakukan |
| 7 | Rencana uji (`TC-FR-01`–`42`, `TC-NFR-01`–`18`) & dataset uji anonim | `docs/TEST_PLAN.md` | Belum dilakukan |

---

## 2. Bukti Implementasi Aplikasi Nyata (Tahap 6)

| No | Bukti | Keterangan Wajib |
|---:|---|---|
| 1 | Riwayat Git & Branching | Commit deskriptif per modul (`feat:`, `fix:`, `test:`, `docs:`) tanpa file `.env`/secret/bukti sensitif. |
| 2 | Migrasi Database & ERD Aktual | 15 tabel aktual (`users` s.d. `notifications`), PK/FK/UK (`source_report_id`, `template_sessions`), bukti eksekusi migrasi & seed. |
| 3 | Screenshot Aplikasi Nyata — **Akses & Registrasi** | Form registrasi, status Pending, login Coach & Member, validasi error (`WF-01`). |
| 4 | Screenshot Aplikasi Nyata — **Coach: Pendaftaran & Anggota** | Antrean Pending, dialog Approve + pilih kategori `Atlet`/`Runners`, Reject + alasan, ubah profil/status akun (`WF-04`, `WF-14`). |
| 5 | Screenshot Aplikasi Nyata — **Sportwatch Integration** | Kartu Garmin/COROS, status `Connected`/`Disconnected`/`Error`, `last_sync_at`, **label eksplisit** jika mode simulasi/adapter (`WF-05`). |
| 6 | Screenshot Aplikasi Nyata — **Laporan Manual & Validasi** | Form input + upload bukti (`WF-06`), antrean Pending Coach + pratinjau *signed URL* + indikator duplikasi (`WF-08`), bukti hanya `Approved` masuk riwayat (`WF-07`). |
| 7 | Screenshot Aplikasi Nyata — **Program, Template, Assignment, & Jadwal** | Form template & program (`WF-09`), pembagian ke Member & pratinjau jadwal + kontrol `Active`/`Paused`/`Completed` (`WF-10`), tampilan jadwal Member (`WF-11`). |
| 8 | Screenshot Aplikasi Nyata — **Dashboard, Monitoring, Evaluasi, & Notifikasi** | Dashboard Member (`WF-02`), Dashboard Coach (`WF-03`), Monitoring + tombol *Flag* + catatan evaluasi (`WF-12`), Pusat Notifikasi in-app (`WF-13`). |
| 9 | Screenshot Responsivitas Mobile | Minimal 3 layar inti pada viewport `360–390 px` tanpa scroll horizontal berlebih (`NFR-14`). |

---

## 3. Bukti Pengujian Aktual (Tahap 6 — Mengacu Pola `Zora Musik` & `Jobsheet` Bab 10–12)

| Kategori Pengujian | Bukti Konkret yang Harus Disimpan |
|---|---|
| **Black-Box Fungsional (`TC-FR-01`–`42`)** | Tabel hasil: ID, Skenario, Data Uji, *Expected Result*, *Actual Result*, Status (`PASS`/`FAIL`/`BLOCKED` — jujur), Tautan Screenshot. |
| **Unit & Integration Testing** | Log terminal aktual (output *test runner*, jumlah test, *assertions*, waktu eksekusi) minimal untuk: hashing password, RBAC/anti-IDOR, deduplikasi sinkronisasi idempotent, transaksi atomik Approve→Activity, kalkulasi `scheduled_date` + geser tanggal `Paused/Resume`. |
| **Static Analysis / Linting / Build** | Output terminal `lint`, `type-check`, dan `build` bersih (atau catatan defect yang ditemukan & diperbaiki). |
| **Security Testing (`NFR-05`–`NFR-10`, `NFR-17`)** | Bukti HTTP `403` saat Member mengakses data Member lain / endpoint Coach; bukti HTTP `401/403` saat mengakses file bukti tanpa sesi; bukti penolakan file spoofing MIME / > 10 MB; inspeksi DB memastikan password ter-hash & token tidak plaintext. |
| **Performance & Compatibility (`NFR-01`, `NFR-02`, `NFR-15`)** | Screenshot/log hasil ukur aktual (DevTools/Lighthouse/k6/timing script) pada dataset uji yang didefinisikan + checklist Chrome & Edge. |

---

## 4. Bukti UAT, Dokumentasi Pengguna, & Penutupan Proyek (Tahap 7)

| No | Bukti | Acuan |
|---:|---|---|
| 1 | **Catatan / Berita Acara UAT & Feedback Pengguna** (bersama Coach Fair Running Club atau responden uji riil bila ada) | `Jobsheet` Bab 13 (`T13`) |
| 2 | ***Manual Book* Coach & Member** (berbasis layar nyata aplikasi, peta rute, status, FAQ, troubleshooting) | `Jobsheet` Bab 14 (`T14`) & benchmark `Zora Musik` |
| 3 | ***README.md* & Runbook Instalasi/Backup** (teruji dari clone bersih) | `Jobsheet` Bab 14 (`T14`) |
| 4 | ***Activity & Evidence Log* Individu** (kronologi keputusan, commit, dokumen, review, dan uji oleh M. Afis Sena) | `Jobsheet` Bab 3 (`Mode A`) |
| 5 | ***Claim-to-Evidence Matrix*** (memastikan tiap klaim pada sidang/laporan terhubung ke bukti nyata) | `Jobsheet` Bab 15 (`T15`) |
| 6 | ***Technical Debt Register* & *CQI Roadmap*** (jujur mencatat fitur tertunda & keterbatasan API eksternal) | `Jobsheet` Bab 16 (`T16`) |
