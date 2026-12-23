# Daftar Konflik Pedoman, Inkonsistensi Sumber, dan Keputusan yang Perlu Dikonfirmasi

**Tanggal Audit:** 21 Desember 2026  
**Urutan Prioritas Sumber (Master Prompt Bagian D):**  
1. Instruksi tugas, rubrik penilaian, dan ketentuan eksplisit dosen (`Jobsheet_Proyek_RPL3501_Revisi_2026.pdf`).  
2. Pedoman resmi kampus/jurusan/prodi.  
3. Bahan ajar dosen yang relevan (`Jobsheet_Proyek_RPL3501_Revisi_2026.pdf`).  
4. Keputusan kebutuhan Fair Running Club yang telah disepakati (Master Prompt Bagian A).  
5. Contoh SRS/laporan teman & TailorTrack (benchmark struktur/kedalaman).  
6. Standar & praktik umum rekayasa perangkat lunak.

Tidak ada keputusan baseline yang diubah diam-diam. Setiap konflik dicatat beserta rekomendasi dan status konfirmasi.

---

## Ringkasan Konflik (`KONFLIK-01` s.d. `KONFLIK-06`)

### `KONFLIK-01` — Format Artefak Modular (`T1`–`T16`) vs Dokumen SRS/SKPL Monolitik & Laporan BAB I–V
- **Sumber A (Prioritas 1 & 3):** `Jobsheet_Proyek_RPL3501_Revisi_2026.pdf` (hlm. 5–6, 28–29) mengatur 16 paket portofolio modular (`T1`–`T16`) per tahap OBE-CDIO beserta Quality Gate dan refleksi individu tiap bab.
- **Sumber B (Prioritas 4 & 5):** Master Prompt Bagian B & E serta `SRS v1.2` menggunakan struktur SRS/SKPL 6 Bab + Lampiran A–C (acuan TailorTrack) dan Laporan Proyek BAB I–V.
- **Kebutuhan / Artefak Terdampak:** Struktur deliverable SRS, dokumentasi mingguan, dan laporan proyek.
- **Analisis:** *Jobsheet* (hlm. 5 & 59) berfokus pada *substansi bukti ketercapaian* (`S1.1`–`S5.4`, rubrik, Quality Gate) dan memberi fleksibilitas adaptasi pada proyek autentik yang disetujui. Tidak ada larangan menggabungkan substansi `T1`/`T2`/`T7`/`T8` ke dalam dokumen SRS formal.
- **Rekomendasi:** Pertahankan format **SRS/SKPL 6 Bab + Lampiran A–C** sebagai dokumen inti spesifikasi, tetapi **integrasikan seluruh elemen wajib** dari `T1` (Problem-to-Value & Stakeholder), `T2` (MoSCoW rationale, Acceptance Criteria, Success Metrics, RTM), `T6` (Risk Register awal), `T7` (ISO/IEC 25010:2023, ADR, Trust Boundary), dan `T8` (*Technology Spike* & Test Strategy). Sediakan pula indeks pemetaan `T1`–`T16` → berkas proyek.
- **Status:** Perlu konfirmasi ringan dari pengguna (apakah dosen juga meminta pengumpulan terpisah per folder `LAPORAN\Minggu 1`–`12`?).

---

### `KONFLIK-02` — Status Prioritas `Must*` Integrasi Garmin/COROS vs Definisi `Must Have` & *Technology Spike*
- **Sumber A (Prioritas 1 & 3):** `Jobsheet_Proyek_RPL3501_Revisi_2026.pdf` Bab 2 (hlm. 50–61) menuntut kebutuhan `Must Have` yang *feasible* dan dapat diverifikasi, serta Bab 8 (hlm. 119–129) mewajibkan **Technology Spike** untuk ketergantungan/risiko teknis tinggi sebelum dikomit ke desain final.
- **Sumber B (Prioritas 4):** Keputusan baseline #4 (Master Prompt Bagian A) menetapkan bahwa *"Integrasi Garmin dan COROS merupakan kebutuhan penting, tetapi ketersediaan API, izin, mekanisme otorisasi, cakupan data, dan mekanisme sinkronisasinya **wajib diverifikasi**."* `SRS v1.2` (hlm. 11 & 27) memberi label `Must*` pada `FR-07`, `FR-08`, dan `FR-09`.
- **Kebutuhan / Artefak Terdampak:** `FR-07`, `FR-08`, `FR-09`, `UC-05`, `UC-06`, arsitektur integrasi, serta ruang lingkup MVP & rencana pengujian.
- **Analisis:** Menjanjikan koneksi *live* Garmin/COROS sebagai `Must` mutlak tanpa bukti persetujuan API partner berisiko tinggi menggagalkan kriteria kelulusan Design Gate/Demo. Sebaliknya, menghapusnya diam-diam melanggar keputusan baseline #4.
- **Rekomendasi:** Pertahankan label **`Conditional Must (Must*)`** pada `FR-07`–`FR-09` dengan pemisahan tegas:
  1. **Arsitektur `Sportwatch Integration Adapter` + fallback `Manual Training Report`** = `Must` (pasti dibangun dan diuji).
  2. **Koneksi produksi *live* Garmin/COROS** = `Conditional Must (Must*)` bergantung hasil *Technology Spike Gate* (dokumen kelayakan akses resmi, sandbox, izin, dan rate limit). Apabila akses tidak tersedia, sistem tetap lulus demo dengan adapter/mock mode yang **diberi label eksplisit** bukan koneksi produksi.
- **Status:** **Perlu keputusan pengguna** sebelum finalisasi Tahap 1/Tahap 2.

---

### `KONFLIK-03` — Ketiadaan *Acceptance Criteria (Given–When–Then)* dan *Success Metrics* pada SRS
- **Sumber A (Prioritas 1 & 3):** `Jobsheet_Proyek_RPL3501_Revisi_2026.pdf` Bab 2 (hlm. 50–60) mewajibkan *Acceptance Criteria*, *Success Metrics*, dan *RTM* yang dapat diuji pada portofolio `T2`.
- **Sumber B (Prioritas 4):** Baik `SKPL v1.0` maupun `SRS v1.2` belum memuat *Acceptance Criteria (Given–When–Then)* pada Use Case/FR, maupun *Success Metrics* proyek yang terukur.
- **Kebutuhan / Artefak Terdampak:** Bab 1 (Tujuan/Success Metrics), Bab 4 (42 FR & 17 UC), dan `TRACEABILITY_MATRIX`.
- **Analisis:** Menambahkan kriteria penerimaan tidak mengubah ruang lingkup atau ID FR baseline, justru meningkatkan ketajaman uji (`testability`) sesuai rubrik Bab 2 (hlm. 60: bobot 30% + 25%).
- **Rekomendasi:** Tambahkan *Acceptance Criteria* ringkas berformat `Given–When–Then` minimal untuk seluruh Use Case/FR prioritas `Must`, serta definisikan *Success Metrics* operasional proyek (tanpa mengarang hasil pengukuran sebelum sistem dibangun).
- **Status:** Disarankan diterapkan pada Tahap 1–2 (tidak mengubah keputusan baseline).

---

### `KONFLIK-04` — Inkonsistensi Aktor `Calon Member` vs Role Autentikasi MVP (`Coach` & `Member`)
- **Sumber A (Prioritas 4):** Keputusan baseline #3 (`BR-04`: *"Role autentikasi sistem MVP hanya Coach dan Member"*). Diagram `Use Case B.3` (`Kode_Mermaid_SKPL_Fair_Running_Club.md`) hanya menampilkan aktor `Member` dan `Coach`.
- **Sumber B (Internal `SRS v1.2`):** `FR-01`, `UC-01`, `B.1 Daftar Use Case`, dan `AD-01` menggunakan istilah aktor **`Calon Member`**, sedangkan `SKPL v1.0` `UC-01` memakai **`Member`**.
- **Kebutuhan / Artefak Terdampak:** `FR-01`, `UC-01`, `BR-04`, `BR-05`, `Use Case Diagram B.3`, `AD-01`, `SQ-01`, dan desain authorization endpoint registrasi.
- **Analisis:** Secara teknis UML dan keamanan, pengguna yang belum mendaftar / berstatus `Pending` belum memiliki sesi/role `Member` aktif, sehingga `Calon Member` bukan *role autentikasi*, melainkan **aktor publik/pra-persetujuan**.
- **Rekomendasi:** Tetapkan secara konsisten bahwa **role autentikasi** tetap hanya `Coach` dan `Member`, sementara **`Calon Member`** didefinisikan eksplisit sebagai *aktor publik/status pra-persetujuan* pada `UC-01` (dan `AD-01`), lalu perbarui `Use Case Diagram B.3` agar konsisten dengan tabel `B.1` dan `FR-01`.
- **Status:** Disarankan diterapkan pada Tahap 1–2.

---

### `KONFLIK-05` — Mode Pelaksanaan Proyek (Individu vs Kelompok) & Identitas Penyusun
- **Sumber A (Prioritas 1 & 3):** `Jobsheet_Proyek_RPL3501_Revisi_2026.pdf` (hlm. 5, 59, 62–72) membedakan kewajiban artefak **Mode A (Individu: *Activity & Evidence Log*)** dan **Mode B (Kelompok: *Team Charter, RACI internal, Contribution Log, Peer Assessment*)**.
- **Sumber B (Berkas Lokal):** Sampul `SKPL v1.0` mencantumkan **`M. AFIS SENA / 2211082039`** (tabel kendali masih `[Nama Mahasiswa]`), sedangkan `SRS v1.2` mencantumkan **`[NAMA MAHASISWA] / [NIM]`**.
- **Kebutuhan / Artefak Terdampak:** Lembar Kendali Dokumen SRS, Sampul Laporan, dan dokumen tata kelola proyek (`T3`/Lampiran).
- **Keputusan Pengguna (22 Desember 2026):** Proyek dilaksanakan dalam **Mode A — Individu** atas nama **M. Afis Sena** / NIM **2211082039**.
- **Tindak Lanjut:** Gunakan identitas tersebut pada sampul & lembar kendali `SRS v1.3` (Tahap 2) dan sertakan *Activity & Evidence Log* individu sesuai `Jobsheet` Bab 3 (bukan *Team Charter* / *Peer Assessment* kelompok).
- **Status:** **TERSELESAIKAN (22 Desember 2026).**

---

### `KONFLIK-06` — Ambiguitas Level Status Program (`Draft, Active, Paused, Completed`) & Entitas Template
- **Sumber A (Prioritas 4):** Keputusan baseline #16 & `BR-17` mendefinisikan status program `Draft`, `Active`, `Paused`, `Completed` dengan aturan pergeseran tanggal saat `Paused/Resume` masih TBD.
- **Sumber B (Internal `SRS v1.2` Tabel `B.7.1` & `Kode_Mermaid` ERD):** Kolom `status` diletakkan sekaligus di `TRAINING_PROGRAMS`, `PROGRAM_ASSIGNMENTS`, dan `TRAINING_SCHEDULES` tanpa definisi pemisahan domain status. Selain itu, `PROGRAM_TEMPLATES` tidak memiliki entitas anak (`TEMPLATE_SESSIONS`), padahal `TRAINING_SESSIONS` hanya terhubung ke `TRAINING_PROGRAMS` (`program_id`), sehingga belum jelas bagaimana template menyimpan daftar sesi sebelum dibuat menjadi program.
- **Kebutuhan / Artefak Terdampak:** `FR-20`–`FR-27`, `BR-17`, `ERD (B.7)`, `Class Diagram (B.8)`, `SQ-04`, dan `TBD` #8–#9 Lampiran C.
- **Analisis:** Apabila satu program master digunakan untuk banyak Member dengan tanggal mulai dan jeda berbeda, menggabungkan status `Paused`/`Completed` hanya di program master akan memengaruhi seluruh Member lain secara keliru. Begitu juga template tanpa sesi tidak dapat menyimpan struktur hari/target latihan.
- **Rekomendasi:**
  1. Pisahkan domain status: **`TRAINING_PROGRAMS`** menyimpan status definisi program (`Draft`, `Published/Active`, `Archived`), sedangkan **`PROGRAM_ASSIGNMENTS`** menyimpan siklus hidup per-Member (`Active`, `Paused`, `Completed`, dan `Cancelled` bila diperlukan), serta **`TRAINING_SCHEDULES`** menyimpan status pelaksanaan sesi (`Scheduled`, `Completed`, `Missed`, `Skipped`).
  2. Tambahkan **`TEMPLATE_SESSIONS`** (atau tetapkan `TRAINING_PROGRAMS.is_template = boolean` sebagai alternatif desain yang dijelaskan eksplisit) agar penyimpanan sesi template konsisten di ERD & Class Diagram.
- **Status:** **Perlu keputusan pengguna** karena menyentuh relasi inti & item TBD #9 pada Lampiran C.

---

## Catatan Tambahan Non-Konflik (Isu Kepatuhan Privasi)
- Berkas `LAPORAN\UTS\draft.pdf` halaman 19 tersisip dokumen medis pribadi non-proyek (*Surat Keterangan Sakit*). Berdasarkan ketentuan privasi & etika `Jobsheet` (hlm. 59 & 67), berkas ini **dikeluarkan dari seluruh proses analisis/baseline** dan direkomendasikan agar dibersihkan oleh pengguna sebelum repositori Git dibuat.
