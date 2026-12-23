# Kerangka Laporan Proyek — Fair Running Club Management System

**Penyusun:** M. Afis Sena (`2211082039`) — **Mode A (Individu)**  
**Mata Kuliah / Institusi:** `RPL3501` — Proyek (Semester 5), D-4 Teknologi Rekayasa Perangkat Lunak, Jurusan Teknologi Informasi, Politeknik Negeri Padang  
**Tanggal Penyusunan Kerangka:** 22 Desember 2026  
**Baseline Acuan:** `docs/SRS/SRS_Fair_Running_Club_v1.3.docx` (**Baseline Disetujui Gate 1**, `29 Must`, `3 Must*`, `10 Should`)

> **Prinsip Kejujuran Tahap (Wajib):** Proyek saat ini berada pada **akhir fase Analisis & Perancangan (Gate 1 selesai)**. Belum ada source code aplikasi yang dibangun maupun pengujian aplikasi yang dijalankan. Oleh karena itu, seluruh kalimat implementasi dan pengujian pada kerangka ini menggunakan bentuk rencana (**"dirancang"**, **"diusulkan"**, **"akan diuji"**), **bukan** klaim selesai (*"telah berhasil diterapkan"* / *"lulus uji"*).

---

## 1. Sintesis Benchmark Laporan Teman & Penyelarasan Pedoman Dosen

### 1.1 Acuan Benchmark (dari `docs/audit/AUDIT_LAPORAN_TEMAN_DRIVE.md`)
- **Laporan Paling Lengkap *End-to-End*:** **Siti Rifa Zahra — `Zora Musik` (86/100)** — satu-satunya portofolio yang sudah mencakup SRS, *Manual Book* (28 hlm.), Laporan Mingguan UI/UX, dan **Laporan Testing Black-Box & White-Box aktual** (6 hlm.).
- **SRS & Model Analisis Terbaik:** **Zikra Revanzha — `SI-KKPRIS v3.0` (88/100)** — struktur IEEE 830/ISO 29148 lengkap, Riwayat Revisi, NFR FURPS+ terukur, **RTM Bab 7**, BPMN, Activity swimlane, PDM, Class, Sequence, Wireframe, dan TBD.
- **Ketertelusuran Bisnis → Teknis Terbaik:** **Yelsa Pagansa Putri — `Kalyana.coo` (79/100)** — RTM dimulai dari *Permasalahan Mitra → UC → FR → DB → NFR* serta kolom *Implementasi Teknis* pada aturan bisnis.

### 1.2 Penyelarasan dengan Pedoman Resmi Dosen (`Jobsheet_Proyek_RPL3501_Revisi_2026.pdf`)
Sesuai urutan prioritas sumber (Master Prompt Bagian D), **`Jobsheet RPL3501` adalah acuan tertinggi**. Struktur BAB I–V di bawah diadaptasi agar sekaligus memenuhi:
1. **Mode A (Individu):** menyertakan **Activity & Evidence Log** individu (`Jobsheet` Bab 3), bukan *Team Charter* / *Peer Assessment* kelompok.
2. **Alur OBE-CDIO (`T1`–`T16`):** menampung substansi *Problem Framing* (`T1`), *MoSCoW + Acceptance Criteria + RTM* (`T2`), *Risk Register* (`T6`), *ISO 25010:2023 + ADR + Trust Boundary* (`T7`), *Technology Spike Garmin/COROS* (`T8`), *Vertical Slice & Testing* (`T9`–`T12`), *UAT & Project Dossier* (`T13`–`T14`), *Claim-to-Evidence Matrix* (`T15`), serta *Technical Debt & CQI Roadmap* (`T16`).
3. **Standar Akademik:** menghindari kesalahan rekan kelas (klaim `approved` prematur, residu Markdown, salah ketik TOC, duplikasi nomor gambar, memisahkan diagram dari dokumen).

---

## 2. Kerangka Lengkap Laporan Proyek & Status Bukti

### Bagian Awal (Halaman Pendahuluan)
| Komponen | Isi Utama | Status Kesiapan Bukti |
|---|---|---|
| Halaman Sampul | Judul, logo PNP, nama/NIM (`M. Afis Sena / 2211082039`), Prodi D-4 TRPL, 2026. | Siap disusun |
| Lembar Pengesahan | Placeholder tanda tangan pembimbing/penguji *(sesuai template resmi prodi bila tersedia)*. | Menunggu template resmi prodi |
| Pernyataan Orisinalitas | Pernyataan integritas akademik & etika data. | Siap disusun |
| Kata Pengantar & Abstrak | Ringkasan masalah, pendekatan, ruang lingkup *(diperbarui hasil aktual setelah Tahap 6–7)*. | Draft awal bisa disusun |
| Daftar Isi, Tabel, Gambar, & Lampiran | Field otomatis Microsoft Word (`Heading Styles` murni). | Direncanakan saat penyusunan DOCX laporan |

### BAB I — PENDAHULUAN
| Subbab | Isi yang Direncanakan | Bukti yang Tersedia Saat Ini | Status |
|---|---|---|---|
| **1.1 Latar Belakang** | Konteks operasional Fair Running Club (`Atlet` & `Runners`), masalah pencatatan manual, keterlambatan laporan, dan kebutuhan pemantauan berbasis Sportwatch/program. | `SRS v1.3` Bab 1.1 & 1.3; `M1`–`M4` | **Sudah Dikerjakan** (Analisis) |
| **1.2 Identifikasi & Rumusan Masalah** | 4 permasalahan utama (`M1`–`M4`) beserta rumusan masalah terarah. | `SRS v1.3` Tabel 1.1 | **Sudah Dikerjakan** (Analisis) |
| **1.3 Batasan Masalah / Ruang Lingkup** | Tabel *In-Scope* vs *Out-of-Scope* MVP (2 role `Coach`/`Member`, notifikasi in-app, ketergantungan API resmi Garmin/COROS). | `SRS v1.3` Tabel 1.2 & Bab 6.4 | **Sudah Dikerjakan** (Analisis) |
| **1.4 Tujuan & *Success Metrics*** | `T1`–`T5` beserta indikator keberhasilan uji awal *(label: target uji — belum diukur)*. | `SRS v1.3` Tabel 1.1 | **Sudah Dikerjakan** (Analisis) |
| **1.5 Manfaat Proyek** | Manfaat bagi Coach, Member (`Atlet`/`Runners`), dan akademik D-4 TRPL. | Dapat dirumuskan langsung | **Sudah Dikerjakan** (Analisis) |
| **1.6 Sistematika Penulisan** | Ringkasan isi BAB I–V. | Direncanakan | Siap disusun |

### BAB II — LANDASAN TEORI
| Subbab | Isi yang Direncanakan | Status |
|---|---|---|
| **2.1 Rekayasa Perangkat Lunak & Kerangka OBE-CDIO** | Konsep SDLC hibrida/iteratif, *Requirements Engineering* (IEEE 29148:2018 / SWEBOK v4.0). | Siap disusun |
| **2.2 Spesifikasi Kebutuhan & Model Kualitas** | SRS/SKPL, MoSCoW, *Acceptance Criteria (`Given–When–Then`)*, **RTM**, dan **ISO/IEC 25010:2023**. | Siap disusun |
| **2.3 Pemodelan Proses Bisnis & UML** | BPMN 2.0, Use Case, Activity Diagram swimlane, ERD/Relasional, Class Diagram BCE, Sequence Diagram. | Siap disusun |
| **2.4 Konsep Domain & Integrasi Eksternal** | Manajemen program lari, deduplikasi idempotent, *Integration Adapter Pattern*, OAuth/API pihak ketiga, keamanan web (OWASP, Argon2id/bcrypt, RBAC/anti-IDOR, *signed URL*). | Siap disusun |
| **2.5 Arsitektur, Basis Data, & Teknologi Implementasi** | *Hanya membahas framework/stack yang **benar-benar dipilih** pada Tahap 5 (`TBD-14`)* — jangan memasukkan teknologi spekulatif sebelum ditetapkan. | **Menunggu Tahap 5 (`TBD-14`)** |
| **2.6 Pengujian Perangkat Lunak** | Black-Box, White-Box/Unit Test, Integration Test, Static Analysis, Security/Performance Test, & UAT. | Siap disusun |

### BAB III — ANALISIS DAN PERANCANGAN
| Subbab | Isi yang Direncanakan | Bukti Sumber | Status |
|---|---|---|---|
| **3.1 Metode Pengembangan & Tata Kelola Proyek** | Adaptasi OBE-CDIO + Gate 1 & Gate 2; tata kelola **Mode A Individu** + *Risk Register* awal (`R-01`–`R-06`). | `MAPPING_BAHAN_AJAR_KE_PROYEK.md`, `SRS v1.3` Bab 2.7 | **Sudah Dikerjakan** |
| **3.2 Analisis Proses Bisnis (As-Is & To-Be)** | Deskripsi proses manual awal *(label: model awal/asumsi)* vs proses usulan + BPMN 2.0 formal. | `01_bpmn_as_is.md`, `02_bpmn_to_be.md` *(gambar BPMN 2.0 masih perlu digambar di draw.io/Bizagi)* | **Sebagian** (`OI-04`) |
| **3.3 Analisis Kebutuhan & Aturan Bisnis** | Ringkasan `FR-01`–`FR-42` (`29 Must`, `3 Must*`, `10 Should`), `NFR-01`–`NFR-18`, `BR-01`–`BR-17` (+ penegakan teknis), `TBD` tersisa, & **RTM**. | `SRS v1.3` Bab 4–6 & `TRACEABILITY_MATRIX.csv` | **Sudah Dikerjakan** |
| **3.4 Pemodelan Sistem (UML)** | Use Case Diagram & 17 UC (*Given–When–Then*), 5 Activity Diagram swimlane, Class Diagram BCE (4/7/15), 5 Sequence Diagram, & Tabel Status/Transisi (8 objek). | `SRS v1.3` Lampiran B & `docs/diagrams/mermaid/` *(perlu render gambar final)* | **Sebagian** (`OI-04`) |
| **3.5 Perancangan Basis Data** | ERD 15 entitas (`TEMPLATE_SESSIONS`, `source_report_id`, pemisahan status program/assignment), kamus data/tipe kolom fisik final. | `SRS v1.3` `B.7`, `04_erd.md` *(skema fisik final pada Tahap 5)* | **Konseptual Selesai** |
| **3.6 Perancangan Arsitektur, API Contract, & *Technology Spike*** | Modular monolith, *Trust Boundary*, **ADR**, kontrak REST API, & dokumen hasil *Technology Spike* Garmin/COROS (`TBD-01`–`TBD-03`). | Direncanakan Tahap 5 (`ARCHITECTURE.md`, `API_SPECIFICATION.md`) | **Belum Dikerjakan (Tahap 5)** |
| **3.7 Perancangan Antarmuka (Wireframe)** | `WF-01`–`WF-14` (desktop & mobile responsif) beserta pemetaan ke FR. | `SRS v1.3` `B.10` *(gambar wireframe belum dibuat)* | **Belum Digambar (`OI-04`)** |
| **3.8 Rencana & Strategi Pengujian** | Skenario uji berbasis risiko (`TC-FR-01`–`42`, `TC-NFR-01`–`18`), DoR/DoD, & kriteria penerimaan UAT. | Direncanakan Tahap 5 (`TEST_PLAN.md`) | **Belum Dikerjakan (Tahap 5)** |

### BAB IV — IMPLEMENTASI DAN PENGUJIAN *(Hanya Ditulis Setelah Tahap 6 Benar-Benar Dijalankan)*
| Subbab | Isi yang Direncanakan | Status |
|---|---|---|
| **4.1 Lingkungan & Arsitektur Aktual** | Spesifikasi lingkungan dev/staging, struktur folder kode nyata, migrasi DB 15 tabel, seed data. | **Belum Dibuat (Tahap 6)** |
| **4.2 Implementasi Fitur Utama & Screenshot Nyata** | Hasil implementasi Auth, Registrasi/Persetujuan, Profil, Sportwatch Adapter *(label jujur live vs mock/simulasi)*, Laporan Manual + Bukti Privat, Riwayat Terpadu, Program/Template/Jadwal (+ *Pause/Resume*), Monitoring/Evaluasi, & Notifikasi In-App. | **Belum Dibuat (Tahap 6)** |
| **4.3 Pengujian Black-Box, White-Box, Keamanan, & Performa** | Tabel skenario, data uji, *expected*, *actual*, status Pass/Fail, bukti terminal unit/integration/lint/static analysis, uji anti-IDOR/MIME/*signed URL*, serta hasil ukur performa aktual. | **Belum Dijalankan (Tahap 6)** |
| **4.4 UAT & Evaluasi Usability** | Hasil uji penerimaan bersama Coach/pengguna nyata + perbaikan berbasis bukti. | **Belum Dijalankan (Tahap 6–7)** |
| **4.5 Perbedaan Rancangan Awal vs Implementasi Final** | Catatan perubahan terkelola (*change request* / `CHANGELOG`). | **Belum Tersedia (Tahap 7)** |

### BAB V — PENUTUP *(Diselesaikan Setelah Tahap 6–7)*
- **5.1 Kesimpulan:** Menjawab langsung tujuan `T1`–`T5` berdasarkan bukti aktual implementasi & pengujian (tanpa klaim berlebihan).
- **5.2 Keterbatasan & Saran (`Technical Debt Register` & *CQI Roadmap*):** Mencatat fitur yang belum selesai, status integrasi API Garmin/COROS, utang teknis, dan arah pengembangan pasca-MVP (`Could Have`, `SRS v1.3` Bab 6.3).

### Daftar Pustaka & Lampiran
- **Daftar Pustaka:** Mengutamakan referensi terbaru (ISO/IEC 25010:2023, ISO/IEC/IEEE 29148:2018, SWEBOK v4.0 2024, NIST SP 800-218, *Jobsheet RPL3501* 2026, serta dokumentasi resmi teknologi yang nanti dipakai).
- **Lampiran:** Dokumen SRS `v1.3` final (dengan 29 gambar terpasang), **RTM Lengkap** (`TRACEABILITY_MATRIX.csv`), **Activity & Evidence Log Individu** (`Jobsheet` Bab 3), **Claim-to-Evidence Matrix** (`Jobsheet` Bab 15), dan *Manual Book* Coach & Member (terinspirasi struktur `Zora Musik`).

---

## 3. Pemetaan SRS `v1.3` → Bab Laporan Proyek

| Bagian `SRS v1.3` | Dipetakan ke Bab Laporan | Perlakuan (Hindari Pengulangan Berlebih) |
|---|---|---|
| Bab 1 (`1.1`–`1.4`) | BAB I (`1.1`–`1.5`) | Narasi akademik lebih mengalir; tabel *Success Metrics* & *Scope* diringkas. |
| Bab 1.5 (Referensi) | Daftar Pustaka & BAB II | Diperluas dengan kutipan teori formal. |
| Bab 2 (`2.1`–`2.7`) | BAB III (`3.1`, `3.3`) | Fokus pada perspektif sistem, aktor, batasan, & risiko awal. |
| Bab 3 (Antarmuka) | BAB III (`3.6`, `3.7`) | Dihubungkan ke kontrak API & wireframe final. |
| Bab 4 (`FR`, `UC`, `Status`) | BAB III (`3.3`, `3.4`) + Lampiran | Di BAB III tampilkan ringkasan & tabel utama; 17 spesifikasi UC lengkap dirujuk ke Lampiran SRS. |
| Bab 5 (`NFR`, `BR`) | BAB III (`3.3`) & BAB IV (`4.3`) | BAB III memuat target; BAB IV memuat hasil uji aktual. |
| Bab 6.5 (`RTM`) | BAB III (`3.3`) + Lampiran | Lampiran memuat CSV lengkap 60 baris yang diperbarui status uji aktualnya. |
| Lampiran B & C | BAB III (`3.2`, `3.4`, `3.5`, `3.7`) | Diagram final ditempel rapi; `TBD` yang masih tersisa dijelaskan sebagai keterbatasan. |

---

## 4. Indeks Pemetaan Portofolio `Jobsheet RPL3501` (`T1`–`T16`)

| Tugas `Jobsheet` | Artefak Fair Running Club | Status |
|---|---|---|
| `T1` (Problem Definition) | `SRS v1.3` Bab 1.3 + `ANALISIS_GAP_SRS.md` + `01_bpmn_as_is.md` | Tersedia (Draft) |
| `T2` (Requirements, AC, RTM) | `SRS v1.3` Bab 4–5 + `TRACEABILITY_MATRIX.csv` | **Selesai (Gate 1)** |
| `T3` (Governance, Etika, Log) | Mode Individu (`KONFLIK-05`), sanitasi `draft.pdf` (`OI-05`), *Activity Log* | Sebagian (`OI-05` terbuka) |
| `T4` (Approach & Charter) | Ringkasan metode iteratif/CDIO pada BAB III (`3.1`) | Direncanakan |
| `T5`–`T6` (Backlog, WBS, Risk) | `SRS v1.3` Tabel 2.2 + `IMPLEMENTATION_PLAN.md` | Tahap 5 |
| `T7` (Arsitektur, ADR, ISO 25010) | `SRS v1.3` Bab 5/`B.7`/`B.8` + `ARCHITECTURE.md` + `API_SPECIFICATION.md` | Tahap 5 |
| `T8` (Prototype, Spike, Test Strategy) | Wireframe `WF-01`–`WF-14`, *Spike* Garmin/COROS, `TEST_PLAN.md` | Tahap 5 |
| `T9`–`T12` (Implement & Testing) | Kode sumber, CI, Unit/Int/Sec/Perf Test + BAB IV | Tahap 6 |
| `T13`–`T16` (UAT, Dossier, Demo, Closure) | *Manual Book*, UAT, *Claim-to-Evidence Matrix*, *Tech Debt*, BAB V | Tahap 7 |
