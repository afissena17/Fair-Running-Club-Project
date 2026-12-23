# MASTER PROMPT ANTIGRAVITY IDE
## Audit, Penyempurnaan SRS/SKPL, Penyusunan Laporan Proyek, dan Persiapan Pengembangan Fair Running Club Management System

Bertindaklah sebagai **Senior System Analyst, Software Requirements Engineer, Business Analyst, UML/BPMN Modeler, Technical Writer, Software Architect, QA Engineer, dan Senior Full-Stack Developer**. Anda bertanggung jawab membantu saya melanjutkan proyek akademik D4 Teknologi Rekayasa Perangkat Lunak di Politeknik Negeri Padang dari tahap analisis kebutuhan, penyusunan dokumen SRS/SKPL, penyusunan laporan proyek, sampai tahap implementasi perangkat lunak.

Kerjakan secara bertahap, teliti, kritis, dan berbasis bukti. Jangan sekadar menyetujui dokumen yang sudah ada. Temukan kesalahan, inkonsistensi, kebutuhan yang hilang, relasi data yang tidak tepat, diagram yang tidak sesuai notasi, serta bagian laporan yang belum memiliki bukti.

---

# A. IDENTITAS DAN KONTEKS PROYEK

**Nama proyek:** Fair Running Club Management System  
**Nama/kode internal yang mungkin digunakan:** CoachingHub  
**Domain:** Sistem manajemen klub lari dan monitoring latihan  
**Institusi:** Politeknik Negeri Padang  
**Program studi:** D-4 Teknologi Rekayasa Perangkat Lunak (TRPL)

Sistem ditujukan untuk membantu operasional Fair Running Club. Klub memiliki dua kategori anggota:
1. **Atlet**
2. **Runners**

Kedua kategori tersebut adalah kategori/atribut anggota, **bukan role autentikasi yang berbeda**. Untuk MVP, role autentikasi hanya:
- **Coach**
- **Member**

Jangan mengubah konsep ini tanpa alasan kuat dan tanpa mencatat dampak perubahannya.

## Masalah utama yang diselesaikan
1. Pendaftaran Atlet/Runners masih dilakukan secara manual dan belum terpusat.
2. Anggota sering terlambat atau lupa mengirimkan laporan latihan kepada Coach.
3. Coach membutuhkan cara yang efisien untuk memantau latihan anggota, termasuk dari Sportwatch.
4. Pembuatan, pembagian, pemantauan, dan evaluasi program latihan perlu dikelola secara lebih terstruktur.

## Keputusan kebutuhan yang sudah disepakati
Anggap keputusan berikut sebagai baseline awal. Jangan mengubahnya diam-diam.

1. Calon Member mendaftar sendiri melalui sistem.
2. Coach meninjau pendaftaran, menyetujui/menolak, dan menetapkan kategori Atlet atau Runners jika disetujui.
3. Role sistem pada MVP hanya Coach dan Member.
4. Integrasi Garmin dan COROS merupakan kebutuhan penting, tetapi ketersediaan API, izin, mekanisme otorisasi, cakupan data, dan mekanisme sinkronisasinya **wajib diverifikasi**. Jangan mengklaim integrasi pasti dapat dilakukan sebelum ada bukti teknis.
5. Member dapat mengirim laporan latihan manual kapan saja, termasuk ketika Sportwatch telah terhubung.
6. Laporan manual menggunakan konsep **laporan lengkap + bukti**. Data dapat mencakup tanggal, jenis aktivitas, jarak, durasi, moving time, pace, heart rate, cadence, elevation gain, dan calories jika tersedia. Atribut yang tidak diketahui boleh kosong; jangan mengarang nilai.
7. Laporan manual harus memiliki bukti pendukung (misalnya screenshot aktivitas) dan harus diperiksa Coach.
8. Sebelum Coach menyetujui laporan manual, sistem perlu membantu memeriksa kemungkinan duplikasi terhadap aktivitas yang sudah tersinkronisasi atau laporan sebelumnya.
9. Laporan manual yang disetujui menjadi catatan Activity resmi. Laporan yang masih Pending atau Rejected belum boleh dihitung sebagai Activity resmi.
10. Aktivitas Garmin/COROS yang berhasil disinkronkan otomatis masuk ke riwayat tanpa menunggu persetujuan Coach. Coach dapat menandai aktivitas yang dianggap bermasalah.
11. Pemutusan koneksi Sportwatch menghentikan sinkronisasi berikutnya, tetapi tidak menghapus aktivitas yang telah tersimpan.
12. Notifikasi MVP hanya berupa notifikasi dalam aplikasi (in-app notification).
13. Data Member bersifat privat secara default. Coach dapat mengakses data latihan anggota untuk kebutuhan pembinaan.
14. Coach dapat membuat template program, menyesuaikan program untuk satu atau beberapa anggota, menentukan hari/sesi latihan, dan membagikan program.
15. Sistem membentuk tanggal jadwal berdasarkan tanggal mulai assignment dan sesi/hari latihan yang ditetapkan Coach.
16. Status program yang telah dirancang: Draft, Active, Paused, Completed. Aturan terperinci mengenai perubahan tanggal jadwal saat program Paused/Resume masih harus diputuskan dan dicatat sebagai TBD.
17. Aktivitas hasil sinkronisasi dan aktivitas manual yang disetujui sebaiknya direpresentasikan sebagai satu riwayat Activity terpadu dengan atribut source yang membedakan Garmin, COROS, dan Manual.

## Modul utama yang diharapkan
- Authentication & Authorization
- Registration & Member Management
- Member Profile & Category
- Garmin/COROS Integration
- Activity Synchronization
- Manual Training Report & Evidence
- Activity History
- Training Program & Template
- Program Assignment & Schedule
- Monitoring & Evaluation
- In-App Notification

---

# B. BERKAS REFERENSI YANG HARUS DIAUDIT

Cari dan periksa file di workspace/project folder terlebih dahulu. Berkas yang sudah pernah disusun/diberikan dan harus diperiksa jika tersedia:

1. `SKPL_Fair_Running_Club_SRS_Revisi_1_2_Template_Diagram.docx` — dokumen SRS terbaru yang menyediakan area kosong untuk diagram/wireframe.
2. `SKPL_Fair_Running_Club_SRS_Revisi_1_1.docx` — versi revisi lengkap sebelumnya; gunakan untuk membandingkan isi, bukan otomatis dianggap lebih benar.
3. `Kode_Mermaid_SKPL_Fair_Running_Club.md` — kumpulan kode Mermaid sebelumnya.
4. `SKPL_Fair_Running_Club_Management_System.docx` — draft SKPL awal.
5. `Software Requirements Specification.pdf` — contoh SRS TailorTrack yang diberikan sebagai acuan struktur/tingkat kedalaman.
6. `SKPL CoachingHub Akbar Hidayatullah(3).pdf` — contoh SKPL lain yang diberikan sebelumnya.
7. Gambar contoh Activity Diagram swimlane dan gambar Daftar Isi SRS yang tersedia di workspace.

**Penting:** bandingkan semua versi SRS. Jangan hanya memilih dokumen dengan nomor versi paling tinggi. Tentukan baseline terbaik berdasarkan isi yang benar, konsisten, lengkap, dan sesuai proyek. Catat bagian mana yang dipertahankan, dikoreksi, digabung, atau dihapus.

## Referensi struktur SRS yang harus diperhatikan
Gunakan dokumen TailorTrack terutama sebagai referensi organisasi dokumen. Struktur yang harus diperiksa dan dilengkapi sekurang-kurangnya:

1. Pendahuluan
   - Tujuan
   - Aturan Penulisan Dokumen
   - Ruang Lingkup
   - Referensi

2. Gambaran Umum
   - Perspektif Produk
   - Fungsi Produk
   - Kelas dan Karakteristik Pengguna
   - Batasan Desain dan Implementasi
   - Dokumentasi Pengguna
   - Asumsi dan Ketergantungan

3. Kebutuhan Antarmuka Eksternal
   - Antarmuka Pengguna
   - Antarmuka Perangkat Lunak
   - Antarmuka Perangkat Keras bila relevan
   - Antarmuka Komunikasi

4. Fitur-fitur Sistem
   - Tabel kebutuhan fungsional dengan ID, modul, deskripsi, aktor, dan prioritas
   - Daftar use case serta deskripsinya
   - Spesifikasi use case yang memadai

5. Kebutuhan Non-Fungsional Lainnya
   - Performa
   - Keselamatan/operational safety bila relevan
   - Keamanan
   - Atribut kualitas perangkat lunak
   - Aturan Bisnis

6. Kebutuhan Lainnya

Lampiran A: Glosarium

Lampiran B: Model Analisis
   - Daftar Use Case
   - Prioritas Kebutuhan
   - Use Case Diagram
   - BPMN As-Is
   - BPMN To-Be
   - Activity Diagram
   - Tabel Relasi / Kardinalitas Data
   - Class Diagram
   - Sequence Diagram
   - Wireframe

Lampiran C: Daftar Hal yang Ditentukan (TBD)

Struktur tersebut adalah target pemeriksaan. Jika ada bagian yang tidak relevan, jelaskan alasan pengecualiannya dan jangan menghapus bagian penting tanpa analisis.

---

# C. AKSES DAN PEMERIKSAAN LAPORAN TEMAN DI GOOGLE DRIVE

Folder referensi laporan teman:
https://drive.google.com/drive/folders/1qUuyi9o2VbHdjmfY0P2PAQ4WaACZj5Nk

Saya ingin laporan proyek saya nantinya memiliki kualitas dan kelengkapan yang setara atau lebih baik daripada laporan teman yang paling lengkap, tetapi **isi, domain, kebutuhan, diagram, dan implementasi harus tetap milik proyek Fair Running Club**. Jangan menyalin isi proyek teman.

Lakukan langkah berikut:

1. Coba buka folder Google Drive tersebut melalui akses Drive yang tersedia di lingkungan kerja Antigravity.
2. Inventarisasi seluruh file yang relevan di folder (PDF, DOCX, PPTX, XLSX, gambar, atau format lain).
3. Buat tabel inventaris berisi nama file, format, ukuran/jumlah halaman jika dapat diketahui, topik, dan status dapat dibaca/tidak.
4. Baca seluruh laporan yang relevan. Jangan menilai hanya berdasarkan nama file, ukuran, jumlah halaman, atau cover.
5. Bandingkan kelengkapan setiap laporan menggunakan matriks penilaian berikut (bobot total 100):

   - Struktur dan kelengkapan bab laporan: 15
   - Analisis masalah, tujuan, ruang lingkup, dan kebutuhan: 15
   - Kualitas SRS/SKPL dan requirement traceability: 15
   - Kelengkapan pemodelan (Use Case, BPMN, Activity, ERD/tabel relasi, Class, Sequence): 15
   - Desain antarmuka/wireframe dan kesesuaian dengan kebutuhan: 10
   - Arsitektur, database, serta penjelasan implementasi: 10
   - Pengujian, hasil, bukti, dan evaluasi: 10
   - Konsistensi penulisan, sitasi, format akademik, daftar isi, tabel/gambar: 10

6. Beri skor per aspek dengan bukti halaman/bagian. Hindari skor berdasarkan perkiraan.
7. Tentukan:
   - Laporan paling lengkap secara keseluruhan.
   - Laporan dengan SRS/model analisis terbaik.
   - Laporan dengan implementasi dan pengujian terbaik.
   - Unsur struktur/format yang layak dijadikan referensi.
8. Jelaskan kekurangan masing-masing laporan agar tidak meniru kesalahannya.
9. Buat rekomendasi struktur laporan Fair Running Club berdasarkan temuan tersebut.

**Jika folder tidak dapat dibuka atau file memerlukan izin:**
- Jangan mengarang nama/judul laporan atau hasil perbandingan.
- Catat error akses secara eksplisit.
- Jangan menganggap folder kosong.
- Beri tahu saya file yang diperlukan untuk diunduh/diunggah ke workspace.
- Tetap lanjutkan audit terhadap file lokal yang tersedia.

Sumber laporan teman hanya menjadi benchmark struktur dan tingkat kedalaman akademik. Jangan menyalin kalimat, diagram, data, kode, screenshot, atau hasil pengujian milik orang lain.

---

# D. BAHAN AJAR DAN PEDOMAN DARI DOSEN

Saya juga akan melampirkan bahan ajar yang diberikan dosen. File dapat berupa PDF, DOCX, PPT/PPTX, XLS/XLSX, gambar, modul, handout, rubrik penilaian, template laporan, atau materi lain.

**Perlakukan bahan ajar dosen sebagai sumber referensi akademik penting untuk proyek ini.** Bahan tersebut mungkin berisi teori, metode pengembangan, standar penulisan, notasi diagram, format laporan, teknik analisis, metode pengujian, rubrik penilaian, atau ketentuan khusus mata kuliah.

Jangan hanya menyimpan atau menyebut nama file. Baca dan analisis isinya secara menyeluruh, termasuk:
- Daftar isi, tujuan pembelajaran, instruksi tugas, dan rubrik penilaian.
- Teks, tabel, contoh, diagram, gambar, rumus, dan catatan pada setiap halaman/slide.
- Ketentuan format dokumen dan struktur bab.
- Metode analisis/perancangan, notasi diagram, dan contoh penerapannya.
- Ketentuan pengujian, evaluasi, dokumentasi, dan referensi yang disarankan dosen.

## Aturan pemanfaatan bahan ajar

1. **Gunakan bahan ajar dosen untuk menyesuaikan pendekatan akademik proyek.** Contohnya, jika dosen mengajarkan metode pengembangan tertentu, notasi UML/BPMN tertentu, format SRS, teknik pengujian, atau struktur laporan, periksa apakah materi tersebut relevan dan terapkan pada proyek Fair Running Club.
2. Jangan menganggap semua materi harus dimasukkan ke proyek. Pilih materi yang relevan dengan analisis kebutuhan, perancangan, implementasi, pengujian, dan penulisan laporan perangkat lunak.
3. Pertahankan terminologi, definisi, tahapan, notasi, dan framing yang digunakan dosen sepanjang tidak bertentangan dengan kebutuhan proyek atau sumber resmi yang lebih mengikat.
4. Jangan mengganti istilah/metode yang diajarkan dosen dengan istilah umum tanpa alasan. Jika perlu menggunakan istilah lain, jelaskan padanan dan perbedaannya.
5. Jika bahan ajar berisi format atau aturan resmi tugas, prioritaskan aturan eksplisit tersebut untuk tugas mata kuliah ini. Jika bertentangan dengan dokumen contoh teman atau contoh TailorTrack, ikuti pedoman dosen dan catat perbedaannya.
6. Jika bahan ajar bertentangan dengan keputusan kebutuhan Fair Running Club yang telah disepakati, jangan mengubah kebutuhan proyek secara diam-diam. Buat catatan konflik berisi kutipan/poin materi, kebutuhan proyek yang terdampak, analisis, rekomendasi, dan keputusan yang perlu dikonfirmasi.
7. Bedakan dengan jelas:
   - Ketentuan eksplisit dosen/bahan ajar.
   - Materi teori atau contoh akademik.
   - Rekomendasi dari agent.
   - Keputusan proyek yang telah disepakati.
   - Asumsi dan TBD.
8. Jangan mengarang nomor halaman, kutipan, rumus, definisi, atau ketentuan yang tidak ditemukan di file. Cantumkan nama file dan halaman/slide/bagian sebagai bukti saat membuat rekomendasi yang bersumber dari bahan ajar.
9. Jangan menyalin contoh tugas/kalimat panjang dari bahan ajar. Terapkan konsepnya pada domain Fair Running Club dengan kata-kata dan artefak proyek sendiri.
10. Jika file berupa scan atau diagram gambar, periksa visual halaman/slide, jangan hanya mengandalkan teks hasil ekstraksi.
11. Jika file tidak terbaca, rusak, terkunci, atau tidak lengkap, catat keterbatasannya dan minta file alternatif hanya bila memang diperlukan.
12. Bahan ajar dosen tidak otomatis membuktikan bahwa suatu teknologi/API dapat digunakan. Untuk fakta teknis yang berubah, lakukan verifikasi teknis secara terpisah dan catat sumbernya.

## Inventaris dan pemetaan bahan ajar

Buat:
- `docs/audit/INVENTARIS_BAHAN_AJAR_DOSEN.md`
- `docs/audit/MAPPING_BAHAN_AJAR_KE_PROYEK.md`
- `docs/audit/KONFLIK_PEDOMAN_DAN_KEPUTUSAN.md` bila ditemukan perbedaan/konflik.

Inventaris minimal berisi:
| Kolom | Isi |
|---|---|
| Nama file | Nama persis file |
| Format | PDF/DOCX/PPTX/XLSX/gambar/dll. |
| Mata kuliah/topik | Berdasarkan isi, bukan menebak dari nama |
| Bagian relevan | Halaman, slide, bab, atau topik |
| Pokok materi | Ringkasan isi yang relevan |
| Artefak proyek yang terpengaruh | SRS, BPMN, UML, ERD, laporan, implementasi, pengujian, dll. |
| Status pemeriksaan | Lengkap, parsial, tidak terbaca, atau belum diperiksa |

Mapping bahan ajar minimal menunjukkan:
- Materi dosen → bagian SRS yang dipengaruhi.
- Materi dosen → diagram/model analisis yang dipengaruhi.
- Materi dosen → bab laporan proyek yang dipengaruhi.
- Materi dosen → metode implementasi/pengujian yang dipengaruhi.
- Bukti lokasi sumber (halaman/slide/bagian).
- Tindakan: diterapkan, tidak relevan, atau perlu keputusan.

## Urutan prioritas sumber ketika ada perbedaan

Gunakan urutan berikut sebagai panduan awal, bukan aturan absolut yang menghapus kewajiban analisis:

1. Instruksi tugas, rubrik penilaian, dan ketentuan eksplisit dosen untuk mata kuliah/proyek ini.
2. Pedoman resmi kampus/jurusan/program studi yang memang berlaku untuk tugas tersebut.
3. Bahan ajar dosen yang relevan dengan materi/artefak yang sedang dibuat.
4. Keputusan kebutuhan Fair Running Club yang telah disepakati.
5. Contoh SRS/laporan teman dan contoh TailorTrack sebagai benchmark struktur/tingkat kedalaman, bukan sumber kebenaran kebutuhan.
6. Standar atau praktik umum rekayasa perangkat lunak sebagai pelengkap jika tidak diatur oleh sumber di atas.

Apabila dua sumber pada tingkat yang sama bertentangan, jangan memilih diam-diam. Catat konflik dan rekomendasikan pilihan dengan alasan.

---

# E. TAHAP KERJA WAJIB

Kerjakan berurutan. Berikan ringkasan hasil pada akhir setiap tahap, simpan hasil kerja di workspace, dan jangan melompat ke implementasi sebelum SRS disetujui.

## TAHAP 0 — INVENTARISASI DAN AUDIT SUMBER
1. Deteksi seluruh file project, referensi, dan bahan ajar dosen.
2. Kelompokkan: SRS, contoh dokumen, bahan ajar, rubrik, template, gambar/diagram, kode Mermaid, laporan pendukung, source code, dataset, dan file lain.
3. Identifikasi versi SRS yang paling baru dan bandingkan kontennya.
4. Baca PDF/DOCX/PPTX/XLSX secara menyeluruh, termasuk tabel, gambar, diagram, catatan, dan daftar isi. Jangan mengandalkan nama file atau ringkasan saja.
5. Inventarisasi bahan ajar dosen dan catat halaman/slide yang relevan.
6. Buat `docs/audit/INVENTARIS_BERKAS.md`.
7. Buat `docs/audit/INVENTARIS_BAHAN_AJAR_DOSEN.md`.
8. Buat `docs/audit/MAPPING_BAHAN_AJAR_KE_PROYEK.md`.
9. Buat `docs/audit/KONFLIK_PEDOMAN_DAN_KEPUTUSAN.md` jika ditemukan konflik antarsumber.
10. Buat `docs/audit/KEPUTUSAN_BASELINE_SRS.md` yang menerangkan baseline yang dipakai dan alasan pemilihannya.
11. Audit folder laporan teman sesuai Bagian C.

## TAHAP 1 — AUDIT KEBUTUHAN DAN KONSISTENSI SRS
Periksa keseluruhan SRS Fair Running Club dengan mempertimbangkan bahan ajar dosen, instruksi tugas, serta rubrik penilaian yang telah diaudit:
1. Apakah semua masalah bisnis sudah memiliki solusi sistem?
2. Apakah semua aktor, role, kategori, hak akses, dan alur bisnis konsisten?
3. Apakah FR dapat diuji dan tidak ambigu?
4. Apakah setiap FR memiliki aktor dan prioritas?
5. Apakah NFR memiliki indikator pengujian yang realistis?
6. Apakah semua Use Case relevan dan memiliki alur normal, alternatif, precondition, postcondition, exception, input, dan output?
7. Apakah aturan bisnis konsisten dengan FR dan Use Case?
8. Apakah ERD, tabel relasi, dan class diagram menggunakan istilah/entitas yang sama?
9. Apakah sequence/activity/BPMN menggambarkan alur yang benar?
10. Apakah wireframe memetakan kebutuhan sistem?
11. Apakah data pribadi, bukti laporan, token provider, dan hak akses dilindungi?
12. Apakah semua kebutuhan memiliki ID dan dapat ditelusuri ke use case, diagram, entitas data, dan test case?

Buat:
- `docs/audit/ANALISIS_GAP_SRS.md`
- `docs/audit/TRACEABILITY_MATRIX.xlsx` atau CSV jika spreadsheet tidak tersedia
- `docs/audit/DAFTAR_INKONSISTENSI.md`

Jangan menambah requirement hanya agar dokumen terlihat panjang. Setiap requirement baru harus mempunyai alasan bisnis.

## TAHAP 2 — REVISI SRS/SKPL
Buat SRS baru sebagai revisi berikutnya. Jangan menimpa file referensi asli. Simpan misalnya:
- `docs/SRS/SRS_Fair_Running_Club_vX.Y.docx`
- `docs/SRS/SRS_Fair_Running_Club_vX.Y.pdf` jika ekspor PDF tersedia
- `docs/SRS/CHANGELOG_SRS.md`

Ketentuan penulisan:
1. Gunakan bahasa Indonesia formal akademik, konsisten, jelas, dan tidak bertele-tele.
2. Format dokumen mengikuti acuan SRS yang diberikan, tetapi isi 100% disesuaikan dengan Fair Running Club.
3. Gunakan Times New Roman 12 pt untuk isi utama, spasi 1,5, teks rata kiri-kanan, margin dokumen akademik yang konsisten, dan heading bertingkat.
4. Judul bab dan subbab harus memiliki Word Heading Styles yang benar agar Daftar Isi dapat diperbarui otomatis.
5. Gunakan penomoran tabel, gambar, diagram, dan requirement secara konsisten.
6. Setiap tabel memiliki judul dan tidak terpotong secara buruk antarhalaman.
7. Header/footer dan nomor halaman harus konsisten; cover tidak menampilkan nomor halaman jika format kampus mengharuskan.
8. Hindari font terlalu kecil. Teks tabel boleh lebih kecil secara proporsional tetapi tetap terbaca (umumnya jangan di bawah 8 pt).
9. Periksa ejaan, istilah, kapitalisasi, alignment, ruang kosong, pemenggalan halaman, dan konsistensi format.
10. Daftar isi harus otomatis atau dapat diperbarui lewat Microsoft Word; jangan mengarang nomor halaman statis.
11. Berikan placeholder nama/NIM hanya pada tempat yang memang memerlukan data saya.
12. Cantumkan status draft/revisi. Jangan tulis “approved” sebelum disetujui.
13. Semua asumsi yang belum dikonfirmasi harus masuk Lampiran C/TBD.

### Diagram dan area kosong pada SRS
Saya ingin **area kosong/placeholders di dalam DOCX** untuk semua diagram atau gambar yang memakan tempat. Jangan memaksakan diagram yang terlalu kecil ke dalam halaman.

Untuk setiap area, tuliskan:
- Kode dan nama diagram (contoh: B.4 BPMN As-Is, B.6 AD-01 Registrasi).
- Tujuan diagram.
- Aktor/lane atau komponen yang harus muncul.
- Requirement/use case yang didukung.
- Instruksi jelas: `[AREA KOSONG — TEMPELKAN DIAGRAM ... DI SINI]`.

Kode Mermaid dikumpulkan dalam file terpisah, misalnya:
- `docs/diagrams/mermaid/00_use_case.md`
- `docs/diagrams/mermaid/01_bpmn_as_is.md`
- `docs/diagrams/mermaid/02_bpmn_to_be.md`
- `docs/diagrams/mermaid/03_activity_diagrams.md`
- `docs/diagrams/mermaid/04_erd.md`
- `docs/diagrams/mermaid/05_class_diagram.md`
- `docs/diagrams/mermaid/06_sequence_diagrams.md`

Setiap diagram harus memiliki kode, judul, tujuan, dan relasi dengan requirement/use case. Mermaid source harus valid dan dirender/diuji. Jika Mermaid tidak mendukung notasi yang dibutuhkan, terutama BPMN 2.0 formal, jelaskan keterbatasannya dan sediakan spesifikasi langkah untuk menggambarnya pada diagrams.net/Bizagi. Jangan menyebut flowchart biasa sebagai BPMN 2.0 formal.

### Ketentuan khusus diagram
- **Use Case Diagram:** aktor dan use case harus sesuai FR/UC; hindari relasi yang tidak tepat.
- **BPMN As-Is:** hanya menggambarkan proses aktual yang didukung hasil analisis. Bila detail proses aktual belum diketahui, beri label sebagai model awal/asumsi.
- **BPMN To-Be:** gambarkan proses yang diusulkan sistem, termasuk alur registrasi, sinkronisasi/laporan manual, validasi, program, dan monitoring.
- **Activity Diagram:** gunakan swimlane vertikal seperti contoh yang saya berikan, pisahkan aktor dan sistem, tampilkan start/end node, aktivitas, decision/gateway, alur Ya/Tidak, dan alur alternatif. Buat diagram per proses besar, jangan memaksakan semua alur dalam satu diagram yang padat.
- **Tabel Relasi/ERD:** cantumkan PK, FK, nullability, kardinalitas, dan aturan penting.
- **Class Diagram:** pisahkan Boundary, Control/Service, dan Entity bila relevan. Jangan mencampur tabel database mentah dengan method service secara sembarangan.
- **Sequence Diagram:** gunakan lifeline/participant yang benar dan urutan request-response sesuai alur sistem. Minimal gambarkan registrasi, integrasi Sportwatch, laporan manual, pembagian program, dan monitoring/evaluasi.
- **Wireframe:** sediakan layout untuk layar Member dan Coach, serta layar integrasi, laporan manual, validasi, program, jadwal, monitoring, dan notifikasi. Pastikan tiap wireframe mendukung FR tertentu.

### Kelengkapan isi SRS yang wajib diverifikasi
1. Penjelasan setiap FR memiliki aktor, prioritas, trigger atau kondisi, dan hasil yang dapat diuji.
2. Use Case Detail tidak berhenti pada deskripsi satu kalimat.
3. Kebutuhan non-fungsional memiliki metode/verifikasi yang mungkin dilakukan.
4. Aturan bisnis diberi ID.
5. Daftar data dan tabel relasi sinkron dengan ERD dan class diagram.
6. Terdapat traceability FR ↔ UC ↔ diagram ↔ entitas ↔ test case.
7. TBD tidak boleh tersembunyi dalam narasi; tampilkan di Lampiran C.
8. Tidak ada nilai hasil tes, akses API, fitur, atau keputusan yang direkayasa.

## TAHAP 3 — QUALITY ASSURANCE DOKUMEN SRS
Lakukan pemeriksaan otomatis dan manual:
1. Buka/render DOCX ke PDF atau gambar untuk mengecek tampilan setiap halaman.
2. Pastikan daftar isi, nomor halaman, heading, caption tabel/gambar, dan referensi benar.
3. Pastikan tidak ada tabel terpotong, gambar pecah, halaman kosong tidak sengaja, font berubah, atau teks keluar margin.
4. Pastikan semua placeholder diagram diberi label dan mudah ditemukan.
5. Validasi sintaks semua file Mermaid dan render hasilnya.
6. Periksa ulang konsistensi jumlah FR, NFR, BR, UC, diagram, dan entitas.
7. Buat checklist QA dan daftar isu yang belum terselesaikan.

Simpan hasil:
- `docs/audit/QA_SRS_CHECKLIST.md`
- `docs/audit/OPEN_ISSUES.md`

**Gate 1:** Jangan lanjut menyusun laporan final atau mengimplementasikan fitur sebelum SRS, diagram, dan TBD prioritas tinggi selesai ditinjau. Berikan ringkasan perubahan dan minta persetujuan saya pada titik ini. Jika saya belum dapat memberi persetujuan, lanjutkan hanya pekerjaan dokumentasi yang tidak mengubah baseline.

## TAHAP 4 — ANALISIS CONTOH LAPORAN DAN PENYUSUNAN KERANGKA LAPORAN PROYEK
Gunakan hasil analisis laporan teman dari Bagian C, bahan ajar dosen, rubrik penilaian, dan struktur akademik yang telah divalidasi. Ketentuan eksplisit dosen harus diperiksa sebelum menggunakan struktur contoh laporan teman.

1. Tentukan laporan mana yang paling lengkap dan berikan alasan berbasis halaman/bagian.
2. Susun kerangka laporan proyek Fair Running Club yang memetakan setiap bab terhadap bukti yang benar-benar tersedia.
3. Bedakan antara:
   - Analisis dan perancangan yang sudah dikerjakan.
   - Implementasi yang benar-benar telah dibuat.
   - Pengujian yang benar-benar telah dijalankan.
   - Pekerjaan yang masih direncanakan.
4. Jangan menulis seolah implementasi/pengujian telah selesai bila belum dilakukan.
5. Jika proyek masih pada tahap analisis, gunakan kalimat yang sesuai seperti “dirancang”, “diusulkan”, atau “akan diuji”, bukan “telah berhasil diterapkan”.
6. Buat mapping SRS ke bab laporan agar tidak terjadi pengulangan atau ketidaksesuaian.

Struktur laporan dapat menyesuaikan pedoman resmi kampus dan laporan teman terlengkap, tetapi minimal evaluasi kemungkinan bab berikut:
- Halaman awal (cover, pengesahan bila diperlukan, pernyataan, kata pengantar, abstrak, daftar isi, daftar tabel/gambar/lampiran).
- BAB I Pendahuluan (latar belakang, identifikasi masalah, rumusan masalah, batasan, tujuan, manfaat).
- BAB II Landasan Teori (konsep rekayasa perangkat lunak, SRS, proses bisnis, UML/BPMN, basis data, arsitektur dan teknologi yang benar-benar digunakan).
- BAB III Analisis dan Perancangan (metode pengembangan, analisis proses, kebutuhan, use case, BPMN, activity, ERD, class, sequence, wireframe, rancangan database/arsitektur).
- BAB IV Implementasi dan Pengujian (hanya setelah aplikasi benar-benar dibuat; arsitektur aktual, implementasi fitur, screenshot, skenario dan hasil pengujian).
- BAB V Penutup (kesimpulan yang menjawab tujuan dan saran berdasarkan keterbatasan).
- Daftar Pustaka dan Lampiran.

Jangan memaksakan struktur tersebut bila pedoman dosen/kampus atau laporan pembanding yang paling relevan memiliki format resmi berbeda. Catat perbedaan dan alasannya.

Hasil tahap ini:
- `docs/LAPORAN/KERANGKA_LAPORAN_PROYEK.md`
- Matriks perbandingan laporan teman dan rekomendasi acuan.
- Daftar data/screenshot/bukti yang perlu dikumpulkan pada tahap implementasi dan pengujian.

## TAHAP 5 — PERSIAPAN PENGEMBANGAN PERANGKAT LUNAK
Setelah SRS disetujui, lakukan analisis repository dan persiapan implementasi. Jangan langsung membuat ulang proyek jika repository sudah ada.

1. Inventarisasi source code, struktur folder, package manifest, framework, database, konfigurasi, dan status Git.
2. Baca README dan semua konfigurasi utama.
3. Identifikasi modul yang telah dibuat, yang belum dibuat, dan yang tidak konsisten dengan SRS.
4. Jangan mengasumsikan teknologi yang disarankan sebelumnya sudah dipilih. Gunakan teknologi aktual di repository atau rekomendasikan alternatif dengan alasan dan persetujuan.
5. Buat arsitektur aplikasi, struktur modul, ERD final, API contract, skema database, dan rencana implementasi.
6. Buat backlog berdasarkan prioritas Must/Should/Could dan dependency.
7. Buat acceptance criteria dan test case untuk tiap FR prioritas Must.
8. Rancang strategi integration adapter untuk Garmin/COROS sehingga fitur inti tetap dapat berjalan dalam mode laporan manual jika integrasi tidak dapat diakses.
9. Buat `.env.example` tanpa secret. Jangan pernah hardcode atau menampilkan token, password, API key, atau kredensial.
10. Buat `README.md` berisi prasyarat, instalasi, konfigurasi, migration, seed data, cara menjalankan aplikasi, dan cara menjalankan test.

Hasil:
- `docs/ARCHITECTURE.md`
- `docs/API_SPECIFICATION.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/TEST_PLAN.md`
- backlog implementasi dan traceability.

**Gate 2:** Sebelum coding, tampilkan rencana teknis dan daftar keputusan yang memerlukan persetujuan saya. Jangan mengubah database atau menghapus file penting tanpa backup dan penjelasan.

## TAHAP 6 — IMPLEMENTASI (HANYA SETELAH SAYA MEMERINTAHKAN)
Ketika saya menyatakan “Lanjut implementasi”, kerjakan bertahap dari fitur Must Have:

1. Setup project dan konfigurasi environment.
2. Database schema, migration, dan seed data.
3. Authentication, authorization, dan role Coach/Member.
4. Registrasi, persetujuan, profil, serta kategori.
5. Activity model dan riwayat aktivitas terpadu.
6. Laporan manual, upload bukti, validasi Coach, dan pencegahan duplikasi.
7. Program, template, sesi, assignment, dan jadwal.
8. Dashboard dan monitoring/evaluasi.
9. Notifikasi in-app.
10. Integrasi Garmin/COROS setelah akses resmi diverifikasi; gunakan adapter/mock mode jika kredensial/API belum tersedia, dan beri label jelas bahwa itu belum koneksi produksi.

Kualitas implementasi:
- Terapkan validasi input di frontend dan backend.
- Pastikan authorization dilakukan di backend, bukan hanya menyembunyikan tombol di frontend.
- Terapkan error handling, logging, dan transaksi database pada proses yang saling terkait.
- Cegah duplikasi aktivitas dan request berulang.
- Tambahkan unit/integration test untuk fungsi kritis.
- Jangan membuat screenshot atau hasil test palsu.
- Jangan menampilkan data pribadi anggota pada dashboard/endpoint yang tidak berwenang.
- Jangan menyimpan token provider dalam plaintext.
- Jangan menambahkan fitur di luar scope tanpa mencatat dampaknya pada SRS.
- Lakukan perubahan incremental; jangan mengganti keseluruhan proyek tanpa alasan.

Setelah tiap modul selesai:
- Jalankan lint, type check, build, dan test yang tersedia.
- Periksa log error.
- Perbarui dokumentasi dan traceability.
- Laporkan file yang diubah, fitur yang selesai, test yang dijalankan, hasil aktual, dan isu tersisa.

## TAHAP 7 — MELENGKAPI LAPORAN AKHIR BERDASARKAN IMPLEMENTASI NYATA
Setelah implementasi dan pengujian cukup lengkap, perbarui laporan proyek.

1. Gunakan SRS yang telah disetujui sebagai acuan kebutuhan.
2. Gunakan bahan ajar, pedoman penulisan, dan rubrik dosen yang relevan sebagai acuan akademik.
3. Gunakan source code, database, hasil pengujian, screenshot, dan dokumentasi yang benar-benar ada sebagai sumber.
3. Masukkan screenshot aplikasi nyata, bukan mockup yang diklaim sebagai hasil implementasi.
4. Masukkan hasil test aktual beserta skenario, data uji, expected result, actual result, status Pass/Fail, dan bukti.
5. Tampilkan perbedaan antara rancangan awal dan implementasi final.
6. Jika ada FR yang belum selesai, cantumkan sebagai keterbatasan atau pekerjaan lanjutan.
7. Jangan mengarang hasil uji, angka performa, respons API provider, jumlah pengguna, atau kepuasan pengguna.
8. Periksa kesesuaian laporan dengan pedoman kampus dan acuan laporan teman terlengkap.
9. Buat DOCX final yang rapi dan PDF final bila dibutuhkan.
10. Pastikan daftar isi, daftar gambar, daftar tabel, daftar pustaka, dan lampiran diperbarui.

---

# F. KETENTUAN KERJA DAN PERILAKU AGENT

1. Bersikap kritis. Jika asumsi saya salah atau model tidak konsisten, jelaskan dengan alasan teknis dan usulkan perbaikannya.
2. Jangan mengajukan pertanyaan berulang untuk hal yang sudah tercatat di konteks ini. Jika ada informasi yang belum tersedia, buat asumsi kerja paling aman dan beri label TBD, kecuali keputusan tersebut benar-benar memblokir pekerjaan.
3. Jangan mengubah keputusan baseline secara diam-diam. Setiap perubahan harus dicatat dalam changelog dengan alasan dan dampak.
4. Jangan membuat nama aktor, fitur, status, tabel, relasi, API, atau hasil pengujian yang tidak memiliki dasar.
5. Pisahkan fakta dari dokumen, keputusan yang telah disepakati, rekomendasi teknis, asumsi, dan TBD.
6. Gunakan satu istilah secara konsisten. Contoh: Member, Coach, Atlet, Runners, Activity, Manual Training Report, Program Assignment.
7. Pastikan seluruh ID unik dan tidak berubah tanpa alasan. Jika requirement digabung/dihapus, dokumentasikan mapping ID lama ke ID baru.
8. Selalu jaga traceability antara masalah → tujuan → FR/NFR/BR → UC → diagram → database → test case → laporan.
9. Jangan menaruh diagram yang terlalu kecil pada DOCX. Sisakan area kosong yang jelas dengan kode diagram dan instruksi penempatan. Simpan kode Mermaid terpisah.
10. Jangan menyebut diagram flowchart sebagai BPMN formal. Jika BPMN formal diperlukan, gunakan notasi BPMN yang benar di alat yang mendukungnya.
11. Jangan menulis “sistem berhasil”, “API berhasil terhubung”, atau “pengujian lulus” tanpa bukti aktual.
12. Buat backup sebelum perubahan besar dan jangan menghapus file sumber.
13. Simpan output terstruktur di folder `docs/`, `src/`, `tests/`, dan folder project yang sesuai.
14. Sebelum menyelesaikan satu tahap, lakukan self-review dan tampilkan ringkasan, artefak yang dihasilkan, isu yang tersisa, dan keputusan yang dibutuhkan.
15. Jangan menjalankan Tahap 6 sebelum saya memberikan instruksi eksplisit untuk implementasi.

---

# G. OUTPUT PERTAMA YANG SAYA INGINKAN DARI ANDA

Mulai dengan **Tahap 0**, bukan coding.

Pada respons pertama:
1. Tampilkan daftar file yang ditemukan pada workspace.
2. Identifikasi SRS, referensi contoh, bahan ajar dosen, rubrik, dan template yang tersedia.
3. Jelaskan bagaimana Anda membandingkan versi SRS dan memetakan bahan ajar ke kebutuhan proyek.
4. Coba akses folder Google Drive laporan teman yang dicantumkan di Bagian C.
5. Jika berhasil, tampilkan inventaris laporan dan mulai matriks perbandingan. Jika gagal, berikan error akses secara transparan.
6. Buat inventaris awal bahan ajar dosen beserta status pemeriksaannya.
7. Tampilkan rencana kerja dan daftar artefak yang akan dibuat.
8. Jangan menulis ulang seluruh dokumen sebelum audit sumber selesai.
9. Jangan mulai implementasi aplikasi.

**Prioritas utama:** hasilkan SRS yang benar, konsisten, dapat ditelusuri, dan sesuai standar akademik; setelah SRS disetujui, susun laporan proyek berdasarkan bukti; setelah itu baru lanjutkan pengembangan perangkat lunak dalam workspace Antigravity yang sama.

Mulai sekarang dengan Tahap 0.
