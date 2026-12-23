# B.4–B.8 — Activity Diagrams (`AD-01` s.d. `AD-05`, `B.6` pada SRS v1.3)

Seluruh Activity Diagram menggunakan pola **swimlane vertikal** (`flowchart TB` dengan lajur `subgraph` sejajar kiri-kanan) agar tanggung jawab aktor dan sistem terpisah jelas.

---

## B.4 (`AD-01`) — Registrasi 3 Jalur, Pembayaran Midtrans, dan Seleksi Atlet
- **Tujuan:** Memodelkan alur registrasi mandiri `Private Runners`/`Casis` (bayar via Midtrans → aktif otomatis) dan `Atlet` (seleksi terima/tolak oleh `Coach`).
- **FR / UC Terkait:** `FR-01`, `FR-04`, `FR-05`, `FR-37`, `FR-43`–`FR-46`; `UC-01`, `UC-03`, `UC-18`.

```mermaid
flowchart TB
  subgraph CM["Calon Member"]
    direction TB
    A((Start)) --> B[Pilih jalur: Private Runners / Casis / Atlet]
    D[Isi data diri & pilih paket jika PR/Casis]
    P1[Selesaikan pembayaran di Midtrans Snap]
    Z1((End))
  end

  subgraph SYS["Sistem Fair Running Club"]
    direction TB
    E[Validasi input, paket, & unik email]
    F{Jalur berbayar?}
    I1[Buat User/Registration Pending + Snap Order]
    I2[Simpan User/Registration Pending Atlet]
    W[Verifikasi webhook SHA-512 & jumlah bayar]
    ACT[Aktifkan User, set Approved, & kirim notifikasi]
    N[Simpan keputusan Atlet & kirim notifikasi]
  end

  subgraph MT["Midtrans Gateway"]
    direction TB
    M1[Proses pembayaran & kirim webhook]
  end

  subgraph CO["Coach"]
    direction TB
    K[Tinjau antrean Seleksi Atlet]
    L{Diterima?}
    O[Masukkan alasan penolakan]
  end

  B --> D --> E --> F
  F -- "PR / Casis" --> I1 --> P1 --> M1 --> W --> ACT --> Z1
  F -- "Atlet" --> I2 --> K --> L
  L -- Ya --> N --> Z1
  L -- Tidak --> O --> N --> Z1
```

---

## B.5 (`AD-02`) — Koneksi, Sinkronisasi, dan Pemutusan Sportwatch
- **Tujuan:** Memodelkan alur penghubungan akun Garmin/COROS, sinkronisasi otomatis dengan pemeriksaan duplikasi, serta pemutusan koneksi tanpa menghapus aktivitas tersimpan.
- **Perbaikan dari v1.2 (`INK-10`):** Menambahkan cabang pemutusan koneksi (`UC-07`).
- **FR / UC Terkait:** `FR-07`–`FR-13`, `FR-36`, `FR-40`; `UC-05`, `UC-06`, `UC-07`.

```mermaid
flowchart TB
  subgraph MEM["Member"]
    direction TB
    A((Start)) --> B{Aksi Sportwatch}
    B1[Pilih Garmin / COROS & Connect]
    B2[Pilih Putuskan Koneksi]
    Z((End))
  end

  subgraph SYS["Sistem Fair Running Club"]
    direction TB
    C[Mulai alur otorisasi resmi provider]
    F[Simpan metadata & token terenkripsi Connected]
    I[Normalisasi data aktivitas ke skema Activity]
    J[Cek external_activity_id & indikasi duplikasi]
    K{Duplikat?}
    L[Simpan Activity baru]
    M[Lewati data duplikat]
    N[Perbarui last_sync_at & status]
    X[Catat log error, set Error, & kirim notifikasi]
    P[Cabut token, set Disconnected, hentikan sync baru; data lama utuh]
  end

  subgraph EXT["Garmin / COROS (Eksternal*)"]
    direction TB
    D[Tampilkan layar izin & verifikasi akses]
    E{Otorisasi berhasil?}
    G[Kirim / sediakan data aktivitas]
  end

  B -- Hubungkan --> B1 --> C --> D --> E
  E -- Tidak --> X --> Z
  E -- Ya --> F --> G --> I --> J --> K
  K -- Tidak --> L --> N --> Z
  K -- Ya --> M --> N --> Z

  B -- Putuskan --> B2 --> P --> Z
```

---

## B.6 (`AD-03`) — Pengiriman dan Validasi Laporan Manual
- **Tujuan:** Memodelkan pengiriman laporan manual lengkap dengan bukti pendukung, pemeriksaan indikasi duplikasi, dan validasi oleh Coach sebelum membentuk `Activity` resmi.
- **FR / UC Terkait:** `FR-14`–`FR-17`, `FR-39`; `UC-08`, `UC-09`.

```mermaid
flowchart TB
  subgraph MEM["Member"]
    direction TB
    A((Start)) --> B[Isi data aktivitas & unggah minimal 1 bukti]
    E[Perbaiki data atau unggah ulang bukti]
    Z((End))
  end

  subgraph SYS["Sistem Fair Running Club"]
    direction TB
    C[Validasi kelengkapan, MIME, & ukuran berkas]
    D{Data & bukti valid?}
    F[Jalankan cek indikasi duplikasi terhadap Activity/laporan lain]
    G[Simpan laporan status Pending]
    J[Transaksi: set Approved & buat Activity source Manual]
    K[Set Rejected & simpan alasan penolakan]
    L[Kirim notifikasi hasil validasi]
  end

  subgraph CO["Coach"]
    direction TB
    H[Periksa metrik, bukti, & hasil cek duplikasi]
    I{Laporan disetujui?}
  end

  B --> C --> D
  D -- Tidak --> E --> C
  D -- Ya --> F --> G --> H --> I
  I -- Ya --> J --> L --> Z
  I -- Tidak --> K --> L --> Z
```

---

## B.7 (`AD-04`) — Pembuatan dan Pembagian Program Latihan
- **Tujuan:** Memodelkan penyusunan program/template, pengaturan sesi, pembagian ke Member, pembentukan jadwal otomatis, dan tampilan jadwal bagi Member.
- **Perbaikan dari v1.2 (`INK-10`):** Memperbaiki urutan kausalitas `J ↔ I` (Member membuka menu program terlebih dahulu → Sistem menampilkan program & jadwal → Member meninjau jadwal).
- **FR / UC Terkait:** `FR-20`–`FR-27`, `FR-34`, `FR-38`; `UC-11`, `UC-12`, `UC-13`, `UC-14`, `UC-16`.

```mermaid
flowchart TB
  subgraph CO["Coach"]
    direction TB
    A((Start)) --> B[Buat program baru atau pilih template]
    C[Atur sesi, hari/day_number, jenis, & target]
    E[Pilih Member aktif & tanggal mulai]
  end

  subgraph SYS["Sistem Fair Running Club"]
    direction TB
    D[Validasi & simpan program Draft]
    F[Buat ProgramAssignment status Active]
    G[Generate TrainingSchedule dari start_date & sesi]
    H[Kirim notifikasi program baru]
    I[Ambil & tampilkan program beserta jadwal Member]
  end

  subgraph MEM["Member"]
    direction TB
    J[Terima notifikasi & buka menu Program/Jadwal]
    L[Tinjau detail sesi & target latihan]
    K((End))
  end

  B --> C --> D --> E --> F --> G --> H --> J --> I --> L --> K
```

---

## B.8 (`AD-05`) — Monitoring dan Evaluasi Latihan
- **Tujuan:** Memodelkan pemantauan aktivitas resmi & kepatuhan jadwal Member oleh Coach, penandaan aktivitas bermasalah bila perlu (`FR-19`), dan penyimpanan catatan evaluasi.
- **FR / UC Terkait:** `FR-18`, `FR-19`, `FR-28`–`FR-32`; `UC-10`, `UC-15`.

```mermaid
flowchart TB
  subgraph CO["Coach"]
    direction TB
    A((Start)) --> B[Pilih Member & periode monitoring]
    E[Tinjau aktivitas, kepatuhan jadwal, & progres]
    E1{Ada aktivitas bermasalah?}
    E2[Tandai Flag & isi alasan]
    E3{Perlu catatan evaluasi?}
    F[Masukkan catatan evaluasi]
  end

  subgraph SYS["Sistem Fair Running Club"]
    direction TB
    C[Ambil Activity resmi, Assignment, & Schedule]
    D[Hitung ringkasan progres latihan]
    D1[Simpan review_flag & alasan]
    G[Simpan ProgramEvaluation]
    H[Kirim notifikasi evaluasi ke Member]
  end

  subgraph MEM["Member"]
    direction TB
    I[Buka & lihat hasil evaluasi serta progres]
    Z((End))
  end

  B --> C --> D --> E --> E1
  E1 -- Ya --> E2 --> D1 --> E3
  E1 -- Tidak --> E3
  E3 -- Ya --> F --> G --> H --> I --> Z
  E3 -- Tidak --> Z
```
