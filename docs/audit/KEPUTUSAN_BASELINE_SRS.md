# Keputusan Pemilihan Baseline SRS/SKPL — Fair Running Club Management System

**Tanggal Audit:** 21 Desember 2026  
**Dokumen yang Dibandingkan:**
1. **SKPL Versi 1.0 (Draft):** [SKPL_Fair_Running_Club_Management_System.docx](file:///E:/1SENA/KULIAH/SEMESTER%205/Proyek/Fair-Running-Club-Project/LAPORAN/UTS/SKPL_Fair_Running_Club_Management_System.docx) & ekspor PDF [SKPL_Fair_Running_Club_Management_System.pdf](file:///E:/1SENA/KULIAH/SEMESTER%205/Proyek/Fair-Running-Club-Project/LAPORAN/UTS/SKPL_Fair_Running_Club_Management_System.pdf) (tertanggal 23 November 2026)
2. **SRS Revisi 1.2 (Draft Revisi):** [SKPL_Fair_Running_Club_SRS_Revisi_1_2_Template_Diagram.docx](file:///E:/1SENA/KULIAH/SEMESTER%205/Proyek/Fair-Running-Club-Project/SKPL_Fair_Running_Club_SRS_Revisi_1_2_Template_Diagram.docx) + [Kode_Mermaid_SKPL_Fair_Running_Club.md](file:///E:/1SENA/KULIAH/SEMESTER%205/Proyek/Fair-Running-Club-Project/Kode_Mermaid_SKPL_Fair_Running_Club.md) (tertanggal 1 Desember 2026)

*(Catatan: `SKPL_Fair_Running_Club_SRS_Revisi_1_1.docx` tidak ditemukan di workspace. Salinan `SRS v1.2` di `LAPORAN\UTS\` terbukti identik byte-for-byte melalui SHA-256 `E383DBFD42AEA31EC1510204A6449700484E0A03DC906737D0A4CFE123328ACE`. Berkas `LAPORAN\UTS\draft.pdf` dikecualikan secara tegas karena memuat dokumen medis pribadi non-proyek pada halaman 19.)*

---

## 1. Perbandingan Kuantitatif & Struktural (`SKPL v1.0` vs `SRS v1.2`)

| Aspek Penilaian | `SKPL v1.0` (`LAPORAN\UTS\...docx/.pdf`) | `SRS v1.2` (Root `.docx` + `Kode_Mermaid...md`) | Penilaian Kritis |
|---|---|---|---|
| **Volume & Objek XML** | 25 halaman, 191 paragraf, 30 tabel, 6 gambar media | 57 halaman, 361 paragraf, 62 tabel, 28 area kosong (`word/media/*` 28 berkas) | `v1.2` jauh lebih lengkap secara struktur analisis & pemetaan antarmuka. |
| **Struktur Bab (Target TailorTrack / Bagian B)** | 4 Bab (Pendahuluan, Deskripsi Umum, Kebutuhan Spesifik, NFR) + Lampiran A–B | 6 Bab (Pendahuluan, Gambaran Umum, Antarmuka Eksternal, Fitur Sistem, NFR Lainnya, Kebutuhan Lainnya) + Lampiran A (Glosarium), B (Model Analisis), C (TBD) | `v1.2` selaras dengan struktur target SRS Bagian B Master Prompt. |
| **Identifikasi Masalah & Tujuan Pengembangan** | **Ada** (Bab 1.3 Permasalahan & Bab 1.4 Tujuan Pengembangan) | **Tidak eksplisit terpisah** (melebur singkat dalam narasi 1.1 & 1.3) | `v1.0` lebih baik untuk ketertelusuran *masalah → tujuan → FR* (dan selaras `Jobsheet` Bab 1). |
| **Identitas Penyusun di Sampul** | `M. AFIS SENA / 2211082039` (di teks sampul, meski tabel kendali masih `[Nama Mahasiswa]`) | `[NAMA MAHASISWA] / [NIM]` | Perlu konfirmasi identitas resmi (individu/kelompok). |
| **Kebutuhan Fungsional (FR)** | 42 FR (`FR-01`–`FR-42`), hanya kolom `ID | Nama | Deskripsi` | 42 FR (`FR-01`–`FR-42`), lengkap dengan `Kode FR | Modul | Deskripsi | Aktor | Prioritas MoSCoW` | `v1.2` jauh unggul (memenuhi audit prioritas & aktor), walau beberapa FR masih perlu diuji ketepatannya pada Tahap 1. |
| **Kebutuhan Non-Fungsional (NFR)** | 12 NFR (`NFR-01`–`NFR-12`) kualitatif umum tanpa target uji terukur | 18 NFR (`NFR-01`–`NFR-18`) terkelompok (Performa, Keselamatan, Keamanan, Atribut Kualitas) dengan target awal uji (residu teks `NFR-XX` muncul di Bab 1.2) | `v1.2` lebih terstruktur & terukur (mendekati ISO/IEC 25010:2023). |
| **Aturan Bisnis (BR)** | 17 BR (`BR-01`–`BR-17`) | 17 BR (`BR-01`–`BR-17`) | Setara, tetapi perlu ID *traceability* ke FR & UC. |
| **Tabel Status & Transisi Objek** | **Ada** (Bab 3.4 Tabel 8: Registrasi, Laporan Manual, Sportwatch, Program) | **Hilang** (status hanya tersebar di narasi & BR) | Elemen penting dari `v1.0` wajib digabungkan kembali dan diperkaya dengan state transition lengkap. |
| **Use Case & Spesifikasi Detail** | `UC-01`–`UC-17` (ringkas + tabel detail 8 baris) | `UC-01`–`UC-17` (ringkas + tabel detail 8 baris) | Setara secara jumlah; keduanya belum memuat *Acceptance Criteria (Given-When-Then)* sesuai `Jobsheet` Bab 2. |
| **Diagram & Wireframe** | 6 gambar tersemat di hlm. 20–24, **cacat notasi & tampilan**: UC terpotong bawah & tanpa Garmin/COROS; hlm. 21 kosong; Activity tanpa swimlane & melompati node *Pending*; Sequence berbentuk bubble horizontal bukan lifeline UML; ERD buram/tumpuk; Class hanya 3 kotak kelas; **tanpa BPMN & tanpa Wireframe**. | 28 area kosong berlabel rapi: 15 diagram (`B.1`–`B.15`) + 13 wireframe (`WF-01`–`WF-13`) dengan kode Mermaid terpisah untuk diagram. | `v1.2` jauh lebih bersih dan sesuai permintaan placeholder, namun kode Mermaid BPMN bukan BPMN 2.0 formal & diagram belum dirender/divalidasi. |
| **Daftar Entitas & Tabel Relasi** | 14 entitas konseptual + narasi relasi poin bullet | 14 entitas konseptual + Tabel Relasi 18 relasi ber-kardinalitas + daftar Class Control (7) & Entity (14) | `v1.2` jauh lebih sistematis, meski ditemukan beberapa gap (mis. sesi template & level status program). |
| **Daftar TBD** | 9 poin bullet tanpa kolom target/ID (Lampiran B.2) | Tabel C.1 berisi 15 item TBD beserta target penyelesaian (belum diberi kode `TBD-01`–`TBD-15`) | `v1.2` lebih terkelola; perlu penomoran `TBD-XX`. |
| **Tabel Risiko & Mitigasi Awal** | **Ada** (Lampiran B.1 Tabel 30, 5 risiko utama) | **Hilang** | Elemen penting dari `v1.0` wajib digabungkan dan diselaraskan dengan *Risk Register* `Jobsheet` Bab 6. |
| **Rekomendasi Teknologi Awal** | Ada tabel 6 lapisan (Bab 2.6: Next.js/React, FastAPI/Node.js, PostgreSQL, REST API, Token-based, Object storage) | Dihilangkan dari Bab 2 (dipindahkan sebagai TBD teknologi final) | Pendekatan `v1.2` lebih netral secara SRS, sedangkan usulan stack awal tetap dicatat sebagai opsi/TBD untuk Tahap 5. |
| **Kualitas Format Word (OOXML)** | Font `Arial`, tanpa TOC otomatis (`Has Word Automatic TOC field: False`), alignment rata tengah berlebih (340 elemen) | Font `Times New Roman`, **tanpa TOC otomatis** (`False`), **Heading2 `B.2`–`B.10` rusak karena tersisip angka halaman TOC** (mis. `B.2 Prioritas Kebutuhan27`), mayoritas spasi baris masih `1.0` (`1.121` elemen `w:line="240"` vs `143` elemen `1.5`), dan terdapat **891 elemen teks berukuran `6.5 pt`–`7.5 pt`** (di bawah batas keterbacaan `8 pt`). | Format Word `v1.2` **wajib diperbaiki total** pada revisi Tahap 2 agar memenuhi standar akademik. |

---

## 2. Keputusan Baseline Resmi

> **Baseline Utama Ditetapkan:**  
> **`SKPL_Fair_Running_Club_SRS_Revisi_1_2_Template_Diagram.docx`** (di root workspace) bersama **`Kode_Mermaid_SKPL_Fair_Running_Club.md`**, dengan **penggabungan (merge) terarah 3 komponen bernilai tinggi dari `SKPL_Fair_Running_Club_Management_System.docx` (v1.0)** dan **pengayaan substansi wajib dari `Jobsheet_Proyek_RPL3501_Revisi_2026.pdf`**.

**Alasan Pemilihan:**
1. Struktur 6 Bab + Lampiran A–C pada `v1.2` paling sesuai dengan acuan struktur SRS target (Master Prompt Bagian B).
2. `v1.2` telah melengkapi FR dengan kolom Modul, Aktor, dan Prioritas MoSCoW, memperluas NFR menjadi 18 butir terukur awal, menambahkan tabel relasi kardinalitas, pemisahan Class Control/Entity, daftar 15 item TBD, serta 28 area kosong diagram/wireframe yang selaras dengan strategi *placeholder* pada Master Prompt.
3. Diagram tersemat pada `v1.0` (hlm. 20–24) tidak layak dijadikan acuan karena banyak kesalahan notasi UML, teks terpotong, dan satu halaman kosong.

---

## 3. Rincian Tindakan: Dipertahankan, Digabung, Dikoreksi, dan Dikecualikan

| Keputusan | Sumber | Elemen / Bagian | Alasan & Tindak Lanjut (Tahap 1–2) |
|---|---|---|---|
| **Dipertahankan** | `SRS v1.2` | Struktur 6 Bab + Lampiran A–C; ID `FR-01`–`FR-42`; `BR-01`–`BR-17`; `UC-01`–`UC-17`; `AD-01`–`AD-05`; `SQ-01`–`SQ-05`; `WF-01`–`WF-13`; kerangka 14 entitas utama; 18 NFR awal; konsep area kosong diagram. | Menjaga stabilitas ID dan kesinambungan baseline sesuai aturan Master Prompt Bagian F poin 7. |
| **Digabung (Merge)** | `SKPL v1.0` → Baseline `v1.2` | 1. **Bab 1.3 Permasalahan & Bab 1.4 Tujuan Pengembangan** (`v1.0`)<br>2. **Bab 3.4 Tabel Status dan Transisi Objek** (`v1.0` Tabel 8)<br>3. **Lampiran B.1 Risiko dan Mitigasi Awal** (`v1.0` Tabel 30) | Menutup celah traceability *masalah → tujuan → FR*, memperjelas state transition objek inti, dan memenuhi kewajiban *Risk Register* awal pada `Jobsheet` Bab 1 & Bab 6. |
| **Diperkaya (Enrichment)** | `Jobsheet RPL3501` → Baseline `v1.2` | *Problem-to-Value framing*, *Stakeholder table*, *Acceptance Criteria (Given-When-Then)*, *Success Metrics*, *RTM (FR↔UC↔Diagram↔Entitas↔TC)*, pemetaan NFR ke ISO/IEC 25010:2023, catatan *Technology Spike* Garmin/COROS & *ADR* awal. | Memastikan keselarasan dengan rubrik penilaian MK Proyek `RPL3501` (lihat `MAPPING_BAHAN_AJAR_KE_PROYEK.md`). |
| **Dikoreksi** | `SRS v1.2` & `Kode_Mermaid` | 1. Heading2 `B.2`–`B.10` yang kemasukan angka halaman TOC.<br>2. Daftar Isi manual → ubah menjadi Word TOC Field otomatis.<br>3. Ukuran font `6.5–7.5 pt` (891 elemen) → minimal `8 pt` pada tabel dan `12 pt` Times New Roman spasi `1.5` pada isi.<br>4. Residu teks `NFR-XX` di Bab 1.2 & penomoran `TBD-01`–`TBD-15` di Lampiran C.<br>5. Aktor `Calon Member` vs `Member` & status `Program` vs `Assignment`.<br>6. Notasi BPMN As-Is/To-Be (bukan BPMN 2.0 formal di Mermaid) & kelengkapan detail `ACTIVITY_DIAGRAM` / `CLASS_DIAGRAM` (Boundary-Control-Entity). | Dikerjakan tuntas pada Tahap 1 (audit gap & inkonsistensi) dan Tahap 2 (revisi SRS v1.3/v2.0). |
| **Dihapus / Dikecualikan** | `LAPORAN\UTS\draft.pdf` | Seluruh berkas (terutama karena sisipan dokumen medis pribadi hlm. 19). | Risiko privasi & tidak mengandung konten baru dibanding `SKPL v1.0 PDF`. |
| **Dihapus / Dikecualikan** | `SKPL v1.0 PDF` hlm. 20–24 & `BPMN AS IS.png` (tema gelap) | 6 gambar diagram cacat notasi di `v1.0` dan render tema gelap `BPMN AS IS.png`. | Tidak memenuhi standar notasi UML/BPMN formal maupun standar visual dokumen akademik cetak. |
| **Dihindari Duplikasi** | `LAPORAN\UTS\SKPL...1_2_Template_Diagram.docx` | Salinan duplikat identik `SRS v1.2` (tidak dihapus, hanya ditetapkan agar referensi kerja selalu mengacu ke berkas root). | Menghindari edit pada dua salinan berbeda. |
