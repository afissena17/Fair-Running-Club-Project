# Analisis Gap SRS/SKPL — Fair Running Club Management System

**Tanggal Audit:** 22 Desember 2026  
**Baseline yang Diaudit:** `SKPL_Fair_Running_Club_SRS_Revisi_1_2_Template_Diagram.docx` + `Kode_Mermaid_SKPL_Fair_Running_Club.md` (dengan referensi pembanding `SKPL v1.0`, `Jobsheet_Proyek_RPL3501_Revisi_2026.pdf`, dan benchmark Google Drive `SI-KKPRIS v3.0`, `Kalyana.coo`, `Zora Musik`)  
**Penyusun Proyek (Terkonfirmasi):** Mode A — Individu, **M. Afis Sena** (`2211082039`)  
**Prinsip Audit:** Tidak menambah requirement hanya agar dokumen panjang; setiap temuan memiliki alasan bisnis, teknis, atau akademik yang dapat ditelusuri. ID baseline (`FR-01`–`FR-42`, `NFR-01`–`NFR-18`, `BR-01`–`BR-17`, `UC-01`–`UC-17`) dipertahankan stabil.

---

## Ringkasan Evaluasi 12 Pertanyaan Wajib Tahap 1

| No | Aspek Pemeriksaan (Tahap 1) | Status Saat Ini | Ringkasan Bukti & Gap Utama |
|---:|---|---|---|
| 1 | Pemenuhan 4 masalah bisnis utama | **Sebagian** | Seluruh 4 masalah (`M1`–`M4`) sudah memiliki FR/UC terkait, namun `SRS v1.2` menghilangkan subbab eksplisit *Permasalahan & Tujuan Pengembangan* dari `SKPL v1.0` sehingga rantai *Problem → Goal → FR* terputus. |
| 2 | Konsistensi aktor, role, kategori, hak akses, & alur bisnis | **Sebagian** | Konsep `Coach`/`Member` sebagai role autentikasi dan `Atlet`/`Runners` sebagai kategori sudah konsisten, tetapi aktor **`Calon Member`** tidak sinkron antara tabel FR/UC/AD vs `Use Case B.3`/`SQ-01`. |
| 3 | Keterujian & non-ambigu FR (`FR-01`–`FR-42`) | **Perlu Perbaikan** | Ditemukan 3 pasangan FR tumpang tindih (`FR-10` vs `FR-36`, `FR-18` vs `FR-35`, `FR-29` vs `FR-42`) serta beberapa FR yang belum cukup spesifik untuk diuji (`FR-06`, `FR-14`, `FR-23`). |
| 4 | Kelengkapan aktor & prioritas FR | **Sebagian** | Semua 42 FR memiliki Aktor & Prioritas (`29 Must` termasuk `3 Must*`, `13 Should`), namun ditemukan ketidakseimbangan prioritas pada `FR-28`, `FR-37`, dan `FR-38`, serta `FR-07`–`FR-09` memerlukan *Technology Spike Gate*. |
| 5 | Indikator pengujian NFR (`NFR-01`–`NFR-18`) | **Perlu Perbaikan** | `NFR-01`, `NFR-02`, `NFR-13`, `NFR-18` sudah punya arah target tetapi belum menetapkan metode/alat ukur uji konkret; belum dipetakan eksplisit ke **ISO/IEC 25010:2023**; residu teks `NFR-XX` masih ada di Bab 1.2. |
| 6 | Kelengkapan spesifikasi 17 Use Case (`UC-01`–`UC-17`) | **Perlu Perbaikan** | Semua 17 UC punya 7 elemen dasar, tetapi belum punya kolom `FR/BR Terkait`, belum punya **Acceptance Criteria (`Given–When–Then`)**, dan *Alur Alternatif/Pengecualian* terlalu singkat (57–105 karakter). |
| 7 | Konsistensi Aturan Bisnis (`BR-01`–`BR-17`) | **Sebagian** | Seluruh 17 BR selaras dengan baseline, namun belum memiliki kolom *Penegakan Teknis* dan `BR-17` belum memisahkan status `TRAINING_PROGRAMS` master vs `PROGRAM_ASSIGNMENTS`. |
| 8 | Konsistensi ERD, Tabel Relasi, & Class Diagram | **Kritis** | `PROGRAM_TEMPLATES` tidak punya entitas sesi template; FK `MANUAL_TRAINING_REPORTS ↔ ACTIVITIES` hilang di Tabel `B.7.1`; domain `status` rancu di 3 tabel; kelas **Boundary** tidak ada di `B.8`. |
| 9 | Kebenaran alur Sequence, Activity, & BPMN | **Perlu Perbaikan** | BPMN As-Is/To-Be bukan BPMN 2.0 formal; `AD-04` membalik urutan langkah `J → I`; `SQ-01` & `SQ-03` belum menampilkan alur penolakan/kegagalan validasi secara lengkap. |
| 10 | Pemetaan Wireframe (`WF-01`–`WF-13`) terhadap FR | **Perlu Perbaikan** | **6 FR belum terpetakan ke wireframe mana pun**: `FR-06` (`Must`), `FR-27` (`Must`), `FR-19` (`Should`), `FR-41` (`Should`), serta `FR-09` & `FR-11`. |
| 11 | Perlindungan data pribadi, bukti laporan, token provider, & hak akses | **Sebagian** | Kebijakan dasar sudah ada (`NFR-05`–`NFR-10`, `NFR-17`), tetapi belum menegaskan mekanisme *signed URL / proxy otorisasi* berkas bukti, mitigasi IDOR endpoint Member, dan revokasi/rotasi token saat *disconnect*. |
| 12 | Kelengkapan ID & traceability end-to-end | **Kritis** | Belum ada **RTM** di `SRS v1.2`, belum ada kode `TBD-01`–`TBD-15`, belum ada *Success Metrics*, serta terdapat cacat format OOXML (`TOC` statis, Heading `B.2`–`B.10` rusak, 891 run `< 8 pt`, spasi `1.0`). |

---

## Analisis Rinci per Aspek

### 1. Pemenuhan 4 Masalah Bisnis Utama
| Kode | Masalah Bisnis (Baseline Bagian A) | Tujuan (`SKPL v1.0` Bab 1.4) | Cakupan FR & UC di `SRS v1.2` | Gap yang Ditemukan |
|---|---|---|---|---|
| **M1** | Pendaftaran Atlet/Runners masih manual dan belum terpusat | **T1** — Memusatkan pendaftaran, persetujuan, & data anggota | `FR-01`–`FR-06`, `FR-37`, `FR-41`; `UC-01`–`UC-04` | Tidak ada subbab *Permasalahan & Tujuan* eksplisit di `SRS v1.2`; *Success Metrics* (`Jobsheet` Bab 2) belum didefinisikan. |
| **M2** | Anggota sering terlambat atau lupa mengirim laporan latihan ke Coach | **T2/T3** — Mengurangi ketergantungan manual & menyediakan laporan manual berbukti | `FR-14`–`FR-18`, `FR-39`; `UC-08`–`UC-10` | Mekanisme pengingat proaktif tidak ada di MVP (hanya in-app pasca-event); dicatat sebagai ruang pengembangan lanjutan (`6.3`), bukan kesalahan MVP — perlu dinyatakan eksplisit agar ekspektasi jelas. |
| **M3** | Coach butuh cara efisien memantau latihan anggota termasuk dari Sportwatch | **T2/T5** — Sinkronisasi Sportwatch (jika tersedia) & monitoring | `FR-07`–`FR-13`, `FR-19`, `FR-28`, `FR-29`, `FR-32`, `FR-35`, `FR-36`, `FR-40`, `FR-42`; `UC-05`–`UC-07`, `UC-10`, `UC-15` | Realisasi API Garmin/COROS belum diverifikasi teknis; perlu pernyataan eksplisit fallback *Manual Training Report* + *Technology Spike Gate* (`KONFLIK-02`). |
| **M4** | Pembuatan, pembagian, pemantauan, & evaluasi program perlu lebih terstruktur | **T4** — Memudahkan Coach mengelola program, jadwal, & evaluasi | `FR-20`–`FR-27`, `FR-30`–`FR-34`, `FR-38`; `UC-11`–`UC-16` | Aturan *pause/resume* pergeseran tanggal jadwal & cakupan status `Completed` masih terbuka (`TBD`). |

### 2. Aktor, Role, Kategori, Hak Akses, & Alur Bisnis
- **Konsisten:** Role autentikasi MVP hanya **`Coach`** dan **`Member`**; **`Atlet`** dan **`Runners`** adalah atribut `category` pada `MEMBER_PROFILES` (`BR-03`, `BR-04`).
- **Gap:** Istilah **`Calon Member`** dipakai di `FR-01`, `UC-01`, `B.1`, dan `AD-01`, tetapi **tidak muncul** pada `Use Case Diagram B.3` maupun `SQ-01` (yang memakai `Member`). Perlu definisi eksplisit bahwa *Calon Member* adalah aktor publik/pra-persetujuan (bukan role login), dan seluruh diagram diselaraskan.
- **Gap Hak Akses:** `BR-05` menyatakan Member yang belum disetujui tidak dapat mengakses fitur Member aktif, tetapi belum tertulis tegas apakah akun `Pending`/`Rejected` ditolak saat login (`FR-02`) atau boleh login hanya ke layar status pendaftaran.

### 3. Keterujian & Non-Ambiguitas FR (`FR-01`–`FR-42`)
- **Pasangan FR Tumpang Tindih (tetap pertahankan ID, perjelas batas tanggung jawab):**
  - `FR-10` (*Status Sinkronisasi* — `Member`, `Should`: detail provider, waktu sinkronisasi terakhir, status gagal) vs `FR-36` (*Status Integrasi Pribadi* — `Member`, `Should`: ringkasan status koneksi di dashboard/profil).
  - `FR-18` (*Riwayat Aktivitas* — `Coach, Member`, `Must`: tampilan terpadu untuk Coach melihat riwayat anggota & filter sumber) vs `FR-35` (*Riwayat Aktivitas Pribadi* — `Member`, `Must`: isolasi data milik Member sendiri).
  - `FR-29` (*Monitoring Anggota* — `Coach`, `Must`: pemantauan kepatuhan jadwal & progres) vs `FR-42` (*Pengelolaan Data Latihan Member* — `Coach`, `Must`: akses data mentah/riwayat latihan untuk pembinaan & audit).
- **FR Terlalu Umum / Kurang Kondisi Uji:**
  - `FR-06` (*Pengelolaan Profil*): belum membedakan atribut mana yang boleh diubah Member (mis. telepon, foto, tanggal lahir) vs atribut yang hanya boleh diubah Coach (`category`).
  - `FR-14` (*Pengiriman Laporan Manual*): belum menyebutkan daftar field wajib minimum vs opsional (saat ini masih merujuk TBD #5).
  - `FR-23` (*Kustomisasi Program*): belum menegaskan apakah kustomisasi untuk seorang Member memodifikasi program master atau membuat salinan/override agar program Member lain tidak ikut berubah.
  - `FR-26` (*Pembentukan Jadwal*): belum merinci konvensi `day_number` (1-indexed relatif terhadap `start_date`: apakah `day_number = 1` jatuh tepat pada `start_date`?).

### 4. Kelengkapan Aktor & Prioritas MoSCoW FR
- Seluruh 42 FR memiliki kolom Aktor dan Prioritas (`29 Must` — termasuk `FR-07`, `FR-08`, `FR-09` berlabel `Must*` — dan `13 Should`).
- **Kejanggalan Prioritas yang Perlu Ditinjau:**
  - `FR-28` (*Dashboard Coach*) berprioritas `Should`, sedangkan `FR-33` (*Dashboard Member*) berprioritas `Must` — padahal Coach adalah aktor operasional utama yang butuh antrean Pending & ringkasan laporan setiap hari.
  - `FR-37` (*Notifikasi Pendaftaran*) dan `FR-38` (*Notifikasi Program*) berprioritas `Should`, sementara `FR-39` (*Notifikasi Validasi*) `Must` — padahal `UC-03`, `UC-13`, `SQ-01`, dan `SQ-04` mengasumsikan notifikasi tersebut dikirim pada alur normal.
  - `FR-07`–`FR-09` (`Must*`): perlu ditegaskan sebagai **`Conditional Must (Must*)`** melalui *Technology Spike Gate* dengan arsitektur *Integration Adapter* + fallback laporan manual (`Must`).

### 5. Indikator Pengujian NFR (`NFR-01`–`NFR-18`)
- Pemetaan ke **ISO/IEC 25010:2023** (`Jobsheet` Bab 7) belum dicantumkan (mis. *Performance Efficiency*, *Security*, *Reliability*, *Interaction Capability*, *Compatibility*, *Maintainability*).
- **Indikator / Metode Uji yang Masih Kurang:**
  - `NFR-01` (waktu muat ≤ 3 dtk p95) & `NFR-02` (API ≤ 2 dtk p95): belum menyebut jumlah pengguna konkuren uji, volume dataset uji, dan alat ukur (mis. Lighthouse / k6 / DevTools).
  - `NFR-04` (batas file 10 MB, JPG/PNG): tertulis *"disarankan"*, perlu diuji pada skenario file korup, file > 10 MB, dan MIME spoofing.
  - `NFR-13` (availability ≥ 98%): belum menyebut cara pemantauan uptime selama uji operasional.
  - `NFR-18` (backup berkala): belum memiliki target frekuensi, RPO, maupun RTO awal untuk diuji restore.
- **Residu ID:** Bab 1.2 mencontohkan `NFR-XX`, konsisten dengan kode `NFR-01`–`NFR-18` (perlu diberi catatan pemetaan kategori kualitas, bukan ID ganda).

### 6. Kelengkapan Spesifikasi 17 Use Case (`UC-01`–`UC-17`)
- Pemeriksaan XML Tabel 7–23 di `SRS v1.2` memastikan seluruh 17 UC sudah memuat: `Aktor`, `Trigger`, `Precondition`, `Alur Normal` (177–397 karakter), `Postcondition`, `Alur Alternatif / Pengecualian` (57–105 karakter), dan `Ringkasan Input / Output`.
- **Gap Utama:**
  1. Tidak ada baris **`FR Terkait`** dan **`BR Terkait`** di dalam tabel spesifikasi setiap UC.
  2. Tidak ada **`Acceptance Criteria (Given–When–Then)`** sebagaimana diminta `Jobsheet` Bab 2 (hlm. 50–60).
  3. **Alur Alternatif / Pengecualian masih terlalu dangkal** untuk kasus kritis: mis. `UC-05`/`UC-06` belum menguraikan skenario *rate limit*, *token expired/revoked*, dan *partial payload*; `UC-08` belum menguraikan unggahan gagal/tipe tidak sah/indikasi duplikasi; `UC-09` belum menguraikan *double-submit* validasi bersamaan; `UC-10` belum menguraikan akses lintas-Member (403); `UC-16` belum menguraikan transisi tidak valid (mis. `Completed → Draft`).

### 7. Konsistensi Aturan Bisnis (`BR-01`–`BR-17`)
- Seluruh 17 BR selaras secara semantik dengan keputusan baseline Bagian A.
- **Gap:**
  - Belum memiliki kolom **`FR/UC Terkait`** dan **`Penegakan Teknis`** (lapisan validasi backend/constraint DB, mengadopsi benchmark `Kalyana.coo`).
  - `BR-10` belum merujuk eksplisit daftar metrik yang wajib vs opsional (saat ini bergantung pada TBD).
  - `BR-17` mencampur status *program* master dan *assignment* per-Member.

### 8. Konsistensi ERD, Tabel Relasi, & Class Diagram
- **Gap Kritis 1 — `PROGRAM_TEMPLATES` tanpa sesi:** `TRAINING_SESSIONS` hanya punya FK `program_id` ke `TRAINING_PROGRAMS`, tidak terhubung ke `PROGRAM_TEMPLATES`, sehingga template tidak punya entitas/tabel untuk menyimpan sesi bawaannya (`TEMPLATE_SESSIONS` atau alternatif `is_template` pada `TRAINING_PROGRAMS`).
- **Gap Kritis 2 — FK `MANUAL_TRAINING_REPORTS ↔ ACTIVITIES` hilang di Tabel `B.7.1`:** Relasi `0..1 : 0..1` dinyatakan di Tabel Relasi `B.7` dan Mermaid ERD, tetapi baik `MANUAL_TRAINING_REPORTS` maupun `ACTIVITIES` pada Tabel `B.7.1` & Class Diagram tidak mencantumkan kolom `source_report_id` / `resulting_activity_id` (FK unique nullable).
- **Gap Tinggi 3 — Domain `status` ambigu pada 3 tabel:** `TRAINING_PROGRAMS.status`, `PROGRAM_ASSIGNMENTS.status`, dan `TRAINING_SCHEDULES.status` perlu daftar nilai `ENUM` terpisah dan jelas.
- **Gap Tinggi 4 — Tidak ada kelas *Boundary* di `B.8 Class Diagram`:** Judul menyebut *"Layered — Boundary, Control, Entity"*, namun hanya ada 7 Control (`Service`) dan 14 Entity; belum ada satu pun kelas Boundary (mis. `AuthPage/API`, `MemberPortalUI`, `CoachDashboardUI`, `SportwatchWebhookEndpoint`).
- **Gap Tambahan ERD:** `REGISTRATIONS` & `MANUAL_TRAINING_REPORTS` memiliki `reviewed_by (FK Users)`, tetapi `MEMBER_PROFILES.category` belum mencatat siapa/kapan kategori ditetapkan/diubah; `ACTIVITIES.review_flag` belum memiliki atribut catatan flag (`flag_reason`, `flagged_by`, `flagged_at`).

### 9. Kebenaran Alur Sequence, Activity, & BPMN
- **BPMN As-Is (`B.4`) & BPMN To-Be (`B.5`):** Keduanya dibuat dengan sintaks `flowchart` Mermaid (dan PNG di `LAPORAN\UTS\`), **bukan BPMN 2.0 formal**:
  - Di `B.4`, aktivitas `D [Melakukan latihan]` tidak memiliki *Start Event* maupun jalur masuk, panah *sequence flow* langsung masuk ke simbol data store `N [(Chat / spreadsheet)]`, dan alur berakhir dari Coach tanpa *message flow* balik ke Member.
  - Di `B.5`, lane `L3` menggabungkan aktor internal `Coach` dengan sistem eksternal `Garmin / COROS` (seharusnya Pool terpisah untuk pihak eksternal dengan *message flow* putus-putus).
- **Activity Diagram (`B.6`):**
  - **`AD-04`** salah urutan kausalitas: `H [Aktifkan assignment & buat notifikasi] --> J [Buka program dan jadwal] --> I [Tampilkan program dan jadwal] --> K ((End))` — seharusnya Sistem menampilkan jadwal setelah Member membuka halaman (atau setelah navigasi dari notifikasi).
  - **`AD-02`** tidak memiliki cabang untuk **pemutusan koneksi** (`UC-07`) dan belum menggunakan swimlane vertikal sejajar standar UML (Mermaid `flowchart LR` menghasilkan lajur horizontal bertumpuk, bukan swimlane vertikal penuh seperti permintaan Master Prompt).
- **Sequence Diagram (`B.9`):**
  - `SQ-01` belum menampilkan cabang **gagal validasi registrasi** (`alt`) maupun alur login/logout (`UC-02`).
  - `SQ-03` belum menampilkan pemisahan skenario **berkas bukti tidak valid** atau **indikasi duplikasi terdeteksi**.
  - `SQ-05` berakhir dengan notifikasi evaluasi tanpa langkah Member membuka evaluasi (atau tanpa `opt` bila Coach hanya memantau tanpa menambah evaluasi baru).

### 10. Pemetaan Wireframe (`WF-01`–`WF-13`) terhadap FR
Hasil pencocokan seluruh keterangan *"Kebutuhan terkait"* pada `WF-01`–`WF-13` di `SRS v1.2` menunjukkan **6 FR belum terpetakan ke wireframe mana pun**:

| Kode FR | Nama Kebutuhan | Prioritas | Alasan Belum Terpetakan & Rekomendasi |
|---|---|---|---|
| **`FR-06`** | Pengelolaan Profil | **Must** | Belum ada layar Profil Member / Detail Profil Anggota Coach. **Rekomendasi:** tambah **`WF-14 — Profil & Manajemen Akun/Anggota`**. |
| **`FR-27`** | Status Program (`Draft/Active/Paused/Completed`) | **Must** | Tidak tercantum di `WF-09`/`WF-10`/`WF-11`. **Rekomendasi:** petakan kontrol ubah status & indikatornya ke **`WF-09`** & **`WF-10`**. |
| **`FR-19`** | Penandaan Aktivitas Bermasalah | Should | Tidak tercantum di `WF-07` atau `WF-12`. **Rekomendasi:** petakan tombol *Flag* & badge status bermasalah ke **`WF-12`** (sisi Coach) dan tampilan status baca ke **`WF-07`**. |
| **`FR-41`** | Manajemen Akun Member | Should | Belum ada layar aktifkan/nonaktifkan akun Member. **Rekomendasi:** gabungkan ke **`WF-14`** (sisi Coach). |
| `FR-09` | Sinkronisasi Aktivitas | Must* | Proses backend otomatis/provider; indikator & tombol trigger/statusnya perlu direferensikan ke **`WF-05`**. |
| `FR-11` | Pencegahan Duplikasi | Must | Proses backend; indikator *duplikat dilewati/terdeteksi* perlu direferensikan ke **`WF-05`** dan **`WF-08`**. |

### 11. Perlindungan Data Pribadi, Bukti Laporan, Token Provider, & Hak Akses
- Sudah tercakup di tingkat prinsip (`NFR-05`–`NFR-10`, `NFR-17`, `BR-05`–`BR-07`), tetapi **perlu penegasan operasional**:
  1. Berkas bukti laporan (`ACTIVITY_EVIDENCE`) wajib disajikan lewat **endpoint terautentikasi / *signed URL* berumur pendek**, bukan URL folder publik statis.
  2. Seluruh endpoint detail aktivitas/laporan/jadwal/evaluasi/notifikasi wajib memeriksa **ownership (`user_id == auth.user.id`)** di backend untuk mencegah **IDOR**.
  3. Token Sportwatch disimpan terenkripsi *at-rest* (`NFR-08`) dan wajib dicabut/dihapus secara aman dari koneksi aktif saat `UC-07` (*disconnect*) dijalankan.
  4. Sanitasi unggahan: validasi *magic bytes*/MIME sebenarnya, batas ukuran, rename file acak (UUID), serta larangan eksekusi script di direktori penyimpanan.

### 12. Kelengkapan ID & Traceability End-to-End
- **Belum ada `RTM`** di dalam `SRS v1.2` (kini disediakan versi audit awal di `docs/audit/TRACEABILITY_MATRIX.csv` mencakup 42 FR + 18 NFR).
- **Tabel C.1** berisi 15 item TBD tetapi belum memiliki kode unik (`TBD-01`–`TBD-15`).
- **Belum ada *Success Metrics*** proyek (`Jobsheet` Bab 2).
- **Cacat OOXML** (`TOC` statis, Heading2 `B.2`–`B.10` rusak, 891 run `< 8 pt`, spasi `1.0`) tercatat rinci di `DAFTAR_INKONSISTENSI.md` (`INK-13`–`INK-15`).

---

## Rekomendasi Perbaikan Ringkas untuk Tahap 2 (Tanpa Membengkakkan Scope)
1. **Jangan tambah FR baru di luar kebutuhan bisnis** — pertahankan `FR-01`–`FR-42`, perjelas batas 3 pasangan yang tumpang tindih & konfirmasi ulang prioritas `FR-28`, `FR-37`, `FR-38`.
2. **Gabung kembali 3 elemen `SKPL v1.0`**: *Permasalahan & Tujuan Pengembangan* (+ *Success Metrics*), *Tabel Status & Transisi Objek*, dan *Tabel Risiko & Mitigasi Awal*.
3. **Lengkapi setiap Use Case** dengan `FR/BR Terkait`, *Acceptance Criteria (`Given–When–Then`)*, dan skenario alternatif/negatif yang konkret.
4. **Perbaiki model data & diagram**: tambah `TEMPLATE_SESSIONS`, tambah FK `MANUAL_TRAINING_REPORTS ↔ ACTIVITIES`, pisahkan domain `status` program/assignment/schedule, tambah kelas *Boundary* di `B.8`, betulkan `AD-04`, pisahkan Pool eksternal & beri panduan BPMN 2.0 formal (draw.io/Bizagi), serta tambah `WF-14` (Profil & Manajemen Akun/Anggota).
5. **Sematkan RTM terpadu**, kode `TBD-01`–`TBD-15`, identitas **`M. Afis Sena / 2211082039`**, dan bangun ulang DOCX `SRS_Fair_Running_Club_v1.3.docx` dengan Word Styles & TOC otomatis serta ukuran teks ≥ `8 pt`.
