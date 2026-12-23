# Checklist Quality Assurance (QA) Dokumen SRS — Fair Running Club v1.3

**Tanggal QA:** 22 Desember 2026  
**Dokumen yang Diperiksa:**
- `docs/SRS/SRS_Fair_Running_Club_v1.3.docx` (114.814 byte)
- `docs/SRS/SRS_Fair_Running_Club_v1.3.pdf` (793.910 byte, **58 halaman**)
- `docs/diagrams/mermaid/*.md` (7 berkas, **15 blok diagram Mermaid**)
- `docs/audit/TRACEABILITY_MATRIX.csv` (**60 baris**: 42 FR + 18 NFR)

**Metode QA:** Inspeksi visual halaman PDF kunci (hlm. 1–7, 15–16, 29–30, 39–41, 56–58), ekstraksi teks penuh 58/58 halaman, audit XML OOXML, serta pemeriksaan struktur sintaks 15 blok Mermaid.

---

## 1. Pemeriksaan Ekspor & Tampilan Visual PDF (58 Halaman)

| No | Kriteria Pemeriksaan | Status | Bukti / Catatan |
|---:|---|---|---|
| 1.1 | Ekspor DOCX → PDF berhasil dan dapat dibuka | **LULUS** | 58 halaman utuh via Microsoft Word (`793.910` byte). |
| 1.2 | Tidak ada halaman kosong tidak sengaja | **LULUS** | Seluruh halaman 1–58 memuat teks/tabel/kotak placeholder. |
| 1.3 | Sampul bersih tanpa header/footer/nomor halaman | **LULUS** | Terverifikasi visual pada hlm. 1 (`M. AFIS SENA / NIM: 2211082039`, Mode A — Individu, `Versi 1.3 — Draft Revisi`). |
| 1.4 | Header & footer nomor halaman konsisten | **LULUS** | Hlm. 2–58 menampilkan header revisi dan footer `Halaman X dari 58`. |
| 1.5 | Tabel lintas halaman rapi (header ulang, baris tidak pecah) | **LULUS** | Terverifikasi visual pada hlm. 15–16 (`Tabel 4.1`) dan hlm. 57–58 (`Tabel C.1`). |
| 1.6 | Caption tidak terpisah dari kotak placeholder/gambar | **LULUS (Diperbaiki — `QA-01`)** | Ukuran kotak `B.3`/`B.4` dirapikan pada penutupan Gate 1 sehingga caption `Gambar B.4` menyatu dengan kotaknya. |
| 1.7 | Status dokumen jujur (bukan `approved`) | **LULUS** | Tercantum tegas `Draft Revisi (BELUM APPROVED)` di sampul dan Lembar Kendali. |

---

## 2. Daftar Isi, Heading Styles, Caption, & Referensi

| No | Kriteria Pemeriksaan | Status | Bukti / Catatan |
|---:|---|---|---|
| 2.1 | Word Automatic Table of Contents Field aktif | **LULUS** | `Has Word Automatic TOC field: True`; hlm. 3–6 memuat *dot leaders* otomatis. |
| 2.2 | Kesesuaian nomor halaman Daftar Isi vs halaman aktual | **LULUS** | Terverifikasi: `1. Pendahuluan` (7), `2. Gambaran Umum` (10), `3. Antarmuka` (13), `4. Fitur Sistem` (15), `5. NFR` (30), `6. Kebutuhan Lainnya` (34), `Lampiran A` (36), `Lampiran B` (37), `Lampiran C` (57) — cocok 100%. |
| 2.3 | Heading Styles murni tanpa angka halaman statis | **LULUS** | `INK-13` tuntas: `B.2`–`B.10` bersih dari angka halaman statis. |
| 2.4 | Penomoran caption tabel & label final | **LULUS (Diperbaiki — `QA-02`)** | Caption `Tabel B.5` & `Tabel B.6` ditambahkan di `B.8.1`/`B.8.2` dan tag `[BARU]` dibersihkan saat penutupan Gate 1. |
| 2.5 | Bahasa Indonesia formal akademik konsisten | **LULUS** | Tidak ada salah ketik fatal seperti pada benchmark `TailorTrack` (`karateristik`, `Peforma`, `Model Analis`). |

---

## 3. Tipografi, Margin, & Keterbacaan

| No | Kriteria Pemeriksaan | Status | Bukti / Catatan |
|---:|---|---|---|
| 3.1 | Font isi utama `Times New Roman 12 pt`, spasi `1,5`, *justify* | **LULUS** | Diterapkan melalui style default & fungsi paragraf di seluruh dokumen. |
| 3.2 | Margin akademik konsisten | **LULUS** | A4, Atas 3 cm, Bawah 3 cm, Kiri 4 cm, Kanan 3 cm; tidak ada teks keluar margin. |
| 3.3 | Tidak ada font terlalu kecil (`< 8 pt`) | **LULUS** | Audit XML: **`0` run `< 8 pt`** (seluruh teks tabel `8,5–10 pt`). *Perbaikan total dari 891 run `< 8 pt` di `v1.2`.* |

---

## 4. Kelengkapan Placeholder Diagram & Wireframe

| No | Kriteria Pemeriksaan | Status | Bukti / Catatan |
|---:|---|---|---|
| 4.1 | Semua diagram analisis memiliki area kosong berlabel | **LULUS** | **15/15** area kosong (`B.1`–`B.15`) lengkap dengan instruksi, tujuan, komponen/aktor, FR/UC, dan rujukan berkas Mermaid. |
| 4.2 | Semua wireframe memiliki area kosong berlabel | **LULUS** | **14/14** area kosong (`WF-01`–`WF-14`, termasuk `WF-14` baru) memetakan seluruh kebutuhan layar MVP. |
| 4.3 | Gambar diagram & wireframe aktual sudah terpasang | **LULUS (22 Des 2026)** | Seluruh **15/15 diagram** (`B.1`–`B.15`, termasuk BPMN 2.0 formal `B.2` & `B.3`) dan **14/14 wireframe** (`WF-01`–`WF-14`) telah dirender ke PNG hitam-putih resolusi tinggi, disalin ke `LAPORAN/UTS/`, dan disisipkan langsung ke `SRS_Fair_Running_Club_v1.3.docx`/`.pdf` serta `Minggu 4`–`6` (`OI-04` ditutup). |

---

## 5. Validasi Sintaks & Status Render Mermaid (7 Berkas, 15 Blok)

| Berkas Mermaid | Blok | Tipe | Keseimbangan Struktur (`subgraph`/`alt`/`opt`/`loop` ↔ `end`, `{/}`) | Catatan Validasi |
|---|---:|---|---|---|
| `00_use_case.md` | 1 | `flowchart LR` | `sub=1/end=1`, `braces=0/0` — **Seimbang** | Aktor `Calon Member` terpisah dari `Member`. |
| `01_bpmn_as_is.md` | 1 | `flowchart TB` | `sub=3/end=3`, `braces=1/1` — **Seimbang** | **Bukan BPMN 2.0 formal** — wajib digambar ulang di diagrams.net/Bizagi sesuai panduan Bagian 2 berkas. |
| `02_bpmn_to_be.md` | 1 | `flowchart TB` | `sub=5/end=5`, `braces=2/2` — **Seimbang** | Pool eksternal terpisah; wajib digambar ulang di diagrams.net/Bizagi untuk BPMN 2.0 formal. |
| `03_activity_diagrams.md` | 5 | `flowchart TB` | Semua 5 blok `sub=3/end=3`, `braces` seimbang (`2/2`, `3/3`, `2/2`, `0/0`, `2/2`) — **Seimbang** | Urutan `AD-04` diperbaiki; `AD-02` sudah mencakup *disconnect*. |
| `04_erd.md` | 1 | `erDiagram` | 15 blok entitas (`braces=35/15` karena 20 simbol kardinalitas crow's-foot `o{` / `|{`) | **Diperbaiki (`QA-03`):** `FK, UK` diubah menjadi `FK,UK` demi kompatibilitas lintas versi parser Mermaid. |
| `05_class_diagram.md` | 1 | `classDiagram` | `braces=29/29` — **Seimbang** | Memuat 3 lapisan nyata (`Boundary`, `Control`, `Entity`). |
| `06_sequence_diagrams.md` | 5 | `sequenceDiagram` | `alt/opt/loop` ↔ `end`: `2/2`, `4/4`, `2/2`, `0/0`, `1/1` — **Seimbang** | Mencakup blok `alt` gagal/validasi & `opt` evaluasi. |

> **Status Render Lokal (`22 Des 2026`):** Seluruh 13 blok Mermaid berhasil dirender otomatis ke PNG hitam-putih menggunakan `puppeteer-core` + `mermaid` offline via Microsoft Edge headless (0 error sintaks). Diagram `B.2` (As-Is) dan `B.3` (To-Be) dirender sebagai **SVG BPMN 2.0 formal** (PNG + SVG) dengan Pool, Lane, Start/End Event, Task, Exclusive Gateway (`X`), Message Flow, Data Store, dan Data Association. Seluruh 14 wireframe (`WF-01`–`WF-14`) dirender sebagai PNG low-fidelity hitam-putih.

---

## 6. Rekonsiliasi Jumlah Artefak & ID (Konsistensi Lintas Dokumen)

| Elemen | Jumlah di `SRS v1.3` | Jumlah di Artefak Pendamping | Status Rekonsiliasi |
|---|---:|---:|---|
| Kebutuhan Fungsional (`FR`) | **42** (`29 Must`, `3 Must*`, `10 Should`) | `TRACEABILITY_MATRIX.csv`: **42** | **KONSISTEN** |
| Kebutuhan Non-Fungsional (`NFR`) | **18** (`NFR-01`–`NFR-18`, ISO 25010:2023) | `TRACEABILITY_MATRIX.csv`: **18** | **KONSISTEN** |
| Aturan Bisnis (`BR`) | **17** (`BR-01`–`BR-17`) | Dirujuk di UC & RTM | **KONSISTEN** |
| Use Case (`UC`) | **17** (`UC-01`–`UC-17`, AC *Given–When–Then*) | `00_use_case.md`: **17** | **KONSISTEN** |
| Entitas Data | **15** (termasuk `TEMPLATE_SESSIONS`) | `04_erd.md` & `05_class_diagram.md`: **15** | **KONSISTEN** |
| Kelas Boundary / Control / Entity | **4 / 7 / 15** | `05_class_diagram.md`: **4 / 7 / 15** | **KONSISTEN** |
| Diagram (`B.1`–`B.15`) | **15** placeholder | `docs/diagrams/mermaid/`: **15** blok | **KONSISTEN** |
| Wireframe (`WF-01`–`WF-14`) | **14** placeholder | `Tabel 3.1`: **14** layar | **KONSISTEN** |
| Item TBD (`TBD-01`–`TBD-15`) | **15** item berkode unik | `Lampiran C`: **15** | **KONSISTEN** |

---

## 7. Kesimpulan Kesiapan Gate 1

Dokumen **`SRS_Fair_Running_Club_v1.3`** dinilai **LAYAK MASUK TINJAUAN GATE 1** (menunggu persetujuan pengguna, dosen, dan Coach). Tiga temuan minor kosmetik/kompatibilitas (`QA-01`, `QA-02`, `QA-03`) serta daftar keputusan terbuka dicatat di `docs/audit/OPEN_ISSUES.md` untuk diselesaikan sebelum dokumen dinaikkan statusnya menjadi *Baseline Final / Approved*.
