# Inventaris Bahan Ajar dan Pedoman Dosen — Fair Running Club Management System

**Tanggal Audit:** 21 Desember 2026  
**Sumber Bahan Ajar yang Ditemukan:** 1 berkas (`Jobsheet_Proyek_RPL3501_Revisi_2026.pdf`)  
**Status Pemeriksaan:** **Lengkap** — seluruh **225 halaman** diperiksa teks, serta inspeksi visual sampul dan lembar pengesahan (hlm. 1–2).

---

## 1. Tabel Inventaris Wajib (Sesuai Master Prompt Bagian D)

| Nama file | Format | Mata kuliah/topik | Bagian relevan | Pokok materi | Artefak proyek yang terpengaruh | Status pemeriksaan |
|---|---|---|---|---|---|---|
| `Jobsheet_Proyek_RPL3501_Revisi_2026.pdf` | PDF (225 hlm., 9.009.798 byte) | **RPL3501 — Proyek / Proyek 2** (Semester 5, 3 SKS Praktik, D-4 TRPL Politeknik Negeri Padang). Berbasis **OBE-CDIO** (Conceive–Design–Implement–Operate). | Hlm. 1–6 (Pengesahan & Petunjuk), Hlm. 28–29 (Peta OBE-CDIO), Bab 1–4 (hlm. 30–83, *Conceive*), Bab 5–8 (hlm. 84–129, *Design*), Bab 9–12 (hlm. 130–178, *Implement*), Bab 13–16 (hlm. 179–225, *Operate*). | *Problem Framing*, Stakeholder Mapping, Value Proposition; Elisitasi Kebutuhan, MoSCoW, *Acceptance Criteria* (*Given-When-Then*), Scope, Success Metrics, RTM; Governance/RACI/Etika/Privasi/Log Kontribusi; Tailoring Metode & Project Charter; Backlog/WBS; Integrated Management Plan & Risk Register; Arsitektur, ISO/IEC 25010:2023, Data Integrity, API Contract, Trust Boundary, ADR; Prototyping, *Technology Spike*, Test Strategy, DoR/DoD, Design Gate/UTS; CI/Vertical Slice; Unit/Integration Testing & Defect Mgmt; Change Request & Re-baseline; System/Security/Perf Testing & Staging; UAT & Usability; Dokumentasi/Project Dossier/Runbook; Demo & Claim-to-Evidence Matrix; Project Closure, Technical Debt & CQI. | **SRS/SKPL**, **RTM**, **BPMN/UML/ERD/Wireframe**, **Dokumen Arsitektur & API**, **Test Plan & Bukti Uji**, **Laporan Proyek**, **Rencana & Implementasi**, **Tata Kelola Proyek & Etika Data**. | **Lengkap** (225/225 hlm. diperiksa) |

---

## 2. Identitas Akademik Resmi Bahan Ajar

- **Judul:** *Jobsheet Praktikum Proyek — Berbasis OBE-CDIO*
- **Kode Mata Kuliah:** `RPL3501` (Semester 5, 3 SKS Praktik)
- **Institusi:** Program Studi D-4 Teknologi Rekayasa Perangkat Lunak, Jurusan Teknologi Informasi, Politeknik Negeri Padang
- **Pengesahan:** Padang, 05 Agustus 2026 (hlm. 2)
- **Tim Penulis / Dosen:** Dwiny Meidelfi, Rahmi Putri Kurnia, Ulya Ilhami Arsyah (hlm. 1–2)
- **Pejabat Pengesah:** Koorprodi D-4 TRPL (Indri Rahmayuni) & Ketua Jurusan TI (Yuhefizar) (hlm. 2)
- **Model Pembelajaran (hlm. 3, 5):** *Dual-mode Project-Based Learning* dipadukan dengan *Case Method*:
  - **Mode A — Individual Project:** mahasiswa sebagai *Project Executor/Developer*, wajib menyertakan *Activity & Evidence Log*.
  - **Mode B — Group Project:** tim pengembang dengan pembagian peran terdokumentasi, wajib menyertakan *Team Charter*, RACI internal, *Contribution Log*, dan *Peer Assessment*.
  - Peran Dosen: *Project Manager/supervisor*; Peran Mitra: *implementation partner/user*.
- **Alur Keterlacakan OBE (hlm. 5–6, 28–29):**  
  `CPL (CPL-01 s.d. CPL-05) → IK-CPL → CPMK (CPMK-1 s.d. CPMK-5) → Sub-CPMK (S1.1 s.d. S5.4) → TPK (1 s.d. 65) → Artefak Portofolio (T1 s.d. T16), Rubrik Penilaian (Tabel 1.1 s.d. 16.1), & Quality Gate` pada jenjang **KKNI Level 6**.
- **Catatan Penerapan Domain (hlm. 59):** Contoh kasus bawaan *Jobsheet* adalah *Sistem Pelaporan Kerusakan Fasilitas Kampus (SPKFK)*, tetapi dosen secara eksplisit memperbolehkan penerapan pada **proyek autentik yang telah disetujui** (dalam hal ini *Fair Running Club Management System*).

---

## 3. Rincian 16 Bab Bahan Ajar Dosen (`Jobsheet_Proyek_RPL3501_Revisi_2026.pdf`)

### Bagian Awal (Halaman 1–29)
- **Hlm. 1–2:** Sampul & Lembar Pengesahan
- **Hlm. 3–4:** Kata Pengantar
- **Hlm. 5–6:** Petunjuk Penggunaan & Ketentuan Mode A/B
- **Hlm. 7–23:** Daftar Isi, Daftar Tabel, Daftar Gambar, & Lampiran
- **Hlm. 24–27:** Glosarium
- **Hlm. 28–29:** Peta Kompetensi / Kurikulum OBE-CDIO

### Tahap CONCEIVE (Bab 1–4, Halaman 30–83)
| Bab | Rentang Hlm. | Topik Utama | Pemetaan OBE & Tugas | Rubrik / Quality Gate |
|---|---|---|---|---|
| **Bab 1** | 30–48 | *Problem Framing, Stakeholder Mapping, dan Value Proposition* | `CPMK-1`, `S1.1`, `IK-2.1`, `IK-3.1` — **T1:** *Problem Definition Package* | Tabel 1.1 (hlm. 47) & QG (hlm. 47–48) |
| **Bab 2** | 50–61 | *Elisitasi Kebutuhan, Acceptance Criteria, Scope, dan Traceability* | `CPMK-1`, `S1.2`, `IK-3.1`, `IK-2.2` — **T2:** *Kebutuhan MoSCoW, User Story/Use Case, Acceptance Criteria (Given-When-Then), Scope, Success Metrics, & RTM* | Tabel 2.1 (hlm. 60) & QG (hlm. 60) |
| **Bab 3** | 62–73 | *Project Governance, RACI, Etika, dan Akuntabilitas Proyek* | `CPMK-2`, `S2.1`, `IK-1.1`, `IK-1.2`, `IK-2.3` — **T3:** *Charter, RACI, Working Agreement, Etika/Privasi/Lisensi, & Log Aktivitas/Kontribusi* | Tabel 3.1 (hlm. 72) |
| **Bab 4** | 74–83 | *Pendekatan Pengembangan dan Project Charter* | `CPMK-2`, `S2.2` — **T4:** Tailoring Waterfall/Scrum/Kanban/Hibrida & *Project Charter* | Tabel 4.1 (hlm. 82) |

### Tahap DESIGN (Bab 5–8, Halaman 84–129)
| Bab | Rentang Hlm. | Topik Utama | Pemetaan OBE & Tugas | Rubrik / Quality Gate |
|---|---|---|---|---|
| **Bab 5** | 84–94 | *Product Backlog, WBS, Prioritas, dan Estimasi* | `CPMK-2`, `S2.3` — **T5:** Backlog, WBS, prioritas, & estimasi | Tabel 5.1 (hlm. 93) |
| **Bab 6** | 95–106 | *Integrated Project Management Plan* | `CPMK-2`, `S2.4` — **T6:** Release/Sprint Plan, *Risk Register*, Quality Plan, Configuration & Baseline Management | Tabel 6.1 (hlm. 105) |
| **Bab 7** | 107–118 | *Arsitektur Solusi, Data, UI/API, dan Traceability Desain* | `CPMK-3`, `S3.1` — **T7:** Quality Attributes **ISO/IEC 25010:2023**, Integritas Data, UI Flow, API Contract, Trust Boundary, **Architecture Decision Record (ADR)**, & Design Traceability | Tabel 7.1 (hlm. 117) |
| **Bab 8** | 119–129 | *Prototyping, Technology Spike, Test Strategy, dan Quality Gate* | `CPMK-3`, `S3.2` — **T8:** Prototyping, **Technology Spike** (risiko teknis tinggi), Test Strategy berbasis risiko, DoR/DoD, & **Paket Bukti Design Gate/UTS** | Tabel 8.1 (hlm. 128) |

### Tahap IMPLEMENT (Bab 9–12, Halaman 130–178)
| Bab | Rentang Hlm. | Topik Utama | Pemetaan OBE & Tugas | Rubrik / Quality Gate |
|---|---|---|---|---|
| **Bab 9** | 130–141 | *Repository, Branching, CI Awal, dan Increment Fungsional Pertama* | `CPMK-4`, `S4.1` — **T9:** Vertical Slice 1 | Tabel 9.1 (hlm. 140) |
| **Bab 10** | 142–153 | *Code Review, Unit/Integration Testing, Defect Management, dan Sprint Review* | `CPMK-4`, `S4.2` — **T10:** Bukti review, test, defect log, & sprint review | Tabel 10.1 (hlm. 152) |
| **Bab 11** | 154–165 | *Change Request, Impact Analysis, Re-baseline, dan Increment Kedua* | `CPMK-4`, `S4.3` — **T11:** Change request, analisis dampak, & re-baseline | Tabel 11.1 (hlm. 164) |
| **Bab 12** | 166–178 | *System, Security, Performance Testing dan Staging Deployment* | `CPMK-4`, `S4.4` — **T12:** Hasil uji sistem, keamanan, performa, & staging | Tabel 12.1 (hlm. 177) |

### Tahap OPERATE (Bab 13–16, Halaman 179–225)
| Bab | Rentang Hlm. | Topik Utama | Pemetaan OBE & Tugas | Rubrik / Quality Gate |
|---|---|---|---|---|
| **Bab 13** | 179–189 | *UAT, Usability Testing, dan Evidence-Based Improvement* | `CPMK-5`, `S5.1` — **T13:** UAT, usability, & perbaikan berbasis bukti | Tabel 13.1 (hlm. 188) |
| **Bab 14** | 190–202 | *Finalisasi Produk, Production Deployment, dan Dokumentasi* | `CPMK-5`, `S5.2` — **T14:** README, Technical/User/Test Docs, Runbook, **Project Dossier & Traceability Akhir** | Tabel 14.1 (hlm. 201) |
| **Bab 15** | 203–213 | *Professional Demo, Presentasi, dan Mock Defense* | `CPMK-5`, `S5.3` — **T15:** *Claim-to-Evidence Matrix* & Demo Fallback | Tabel 15.1 (hlm. 212–213) |
| **Bab 16** | 214–225 | *Project Closure, Handover, Retrospective, dan Continuous Improvement* | `CPMK-5`, `S5.4` — **T16:** Closure Checklist, *Technical Debt Register*, & CQI Roadmap | Tabel 16.1 (hlm. 224–225) |

---

## 4. Ketentuan Eksplisit Dosen yang Mengikat Artefak Proyek

### 4.1 Enam Persyaratan Wajib Setiap Artefak (contoh bukti: Bab 2, hlm. 59)
1. Mencantumkan **identitas proyek, versi, tanggal, anggota/owner, dan status review**.
2. Memiliki **hubungan yang dapat ditelusuri** ke artefak prasyarat dan requirement/decision/risk yang relevan.
3. Membedakan secara tegas **fakta/evidence, asumsi, keputusan, serta item yang masih terbuka**.
4. Menyertakan **bukti review/verification dan daftar perubahan (changelog)** setelah feedback.
5. Menyertakan **Activity & Evidence Log** (mode individu) atau **Contribution Log** per anggota (mode kelompok) yang merujuk issue, commit/PR, dokumen, review, test, meeting, atau feedback mitra.
6. Menjaga **privasi, keamanan, lisensi, atribusi, dan integritas akademik** (tidak memuat informasi sensitif pada repository/dokumen publik).

### 4.2 Bobot Rubrik Penilaian Standar Dosen (contoh bukti: Tabel 2.1, hlm. 60)
- **Ketepatan analisis/keputusan berbasis bukti:** 30% (30–35% lintas bab)
- **Kualitas artefak dan konsistensi:** 30%
- **Traceability, verification, dan evidence:** 25%
- **Kolaborasi, akuntabilitas, dan etika:** 15%

*(Catatan bobot mata kuliah pada Tabel 2.1 hlm. 60: tiap pertemuan bernilai 2,5% terhadap nilai akhir — 2% TBP dan 0,5% Case Method/partisipasi — dengan skor rubrik internal 0–100 sebelum konversi.)*

### 4.3 Standar Referensi Akademik yang Dianjurkan Dosen
Acuan utama yang dirujuk dalam bahan ajar *Jobsheet* untuk memperkuat landasan teori dan standar mutu proyek:
- **ISO/IEC 25010:2023** (model kualitas perangkat lunak)
- **SWEBOK v4.0 (2024)**
- **PMBOK 7th Edition (2021)** & **PMI Business Analysis (2024)**
- **NIST SP 800-218 SSDF (2022)** & **ISO/IEC 27001:2022**
- **Permendiktisaintek No. 39 Tahun 2025** & **Perpres No. 8 Tahun 2012** (KKNI Level 6)

---

## 5. Keterbatasan / Bahan Ajar yang Belum Tersedia di Workspace

- Template `.docx` resmi untuk **Laporan Akhir Proyek** (format halaman awal, pengesahan, margin, aturan sitasi kampus) belum dilampirkan secara terpisah.
- Contoh **SRS TailorTrack**, **SKPL CoachingHub**, dan **gambar contoh swimlane** yang dirujuk pada Master Prompt Bagian B belum tersedia secara lokal.
- *Jobsheet* tidak memvalidasi ketersediaan teknis API Garmin maupun COROS; verifikasi teknis wajib dilakukan terpisah melalui *Technology Spike* (Tahap 5).
