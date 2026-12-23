# B.3 — Model Alur Proses Usulan / BPMN To-Be (`B.5` pada SRS v1.3)

- **Kode Diagram:** `B.3` (`B.5 BPMN To-Be`)
- **Judul:** Alur Proses Usulan (To-Be) — Fair Running Club Management System
- **Tujuan:** Menggambarkan alur proses terintegrasi pasca-penerapan sistem: pendaftaran mandiri & persetujuan, integrasi/sinkronisasi Sportwatch *(bersyarat Technology Spike)*, laporan manual berbukti & validasi Coach, pembuatan/pembagian program & jadwal otomatis, serta notifikasi dalam aplikasi.
- **Pool / Lane:**
  - **Pool 1 (Internal):** `Fair Running Club` → Lane `Calon Member / Member`, Lane `Sistem Web (Fair Running Club)`, Lane `Coach`.
  - **Pool 2 (Eksternal):** `Layanan Sportwatch (Garmin / COROS)`.
- **Perbaikan dari v1.2 (`INK-06`):** Memisahkan pool eksternal `Garmin / COROS` dari lane `Coach`.
- **FR / UC Terkait:** `FR-01`–`FR-42`, `UC-01`–`UC-17`.

> **PENTING — Keterbatasan Notasi:** Mermaid tidak menyediakan simbol BPMN 2.0 formal (*Pool*, *Message Flow*, *Service Task*, *Timer Start Event*, *Data Store* standar). Diagram Mermaid di bawah adalah *flowchart alur proses konseptual*; gunakan Bagian 2 untuk menggambar versi **BPMN 2.0 formal** di diagrams.net / Bizagi.

---

## 1. Kode Mermaid (Flowchart Alur Proses Usulan Konseptual)

```mermaid
flowchart TB
  subgraph CLUB["Pool 1: Fair Running Club"]
    subgraph LM["Lane: Calon Member / Member"]
      M1((Mulai)) --> M2[Registrasi mandiri di web]
      M3[Hubungkan akun Sportwatch]
      M4[Isi laporan manual & unggah bukti]
      M5[Lihat program, jadwal, & notifikasi]
    end

    subgraph LS["Lane: Sistem Fair Running Club"]
      S1[Validasi input & simpan Pending]
      S2[Catat keputusan & kategori Member]
      S3[Terima & normalisasi aktivitas provider]
      S4[Periksa external ID & duplikasi]
      S5[Simpan Activity source Garmin/COROS]
      S6[Simpan laporan manual Pending]
      S7[Tampilkan antrean validasi + cek duplikasi]
      S8[Simpan keputusan & buat Activity Manual jika Approved]
      S9[Bentuk Training Schedule dari start_date]
      S10[Kirim notifikasi dalam aplikasi]
      S11((Selesai))
    end

    subgraph LC["Lane: Coach"]
      C1[Tinjau pendaftaran Pending]
      C2{Disetujui?}
      C3[Tetapkan kategori Atlet / Runners]
      C4[Tinjau laporan, bukti, & indikasi duplikasi]
      C5{Laporan valid?}
      C6[Buat & bagikan program latihan]
    end
  end

  subgraph EXT["Pool 2: Garmin / COROS (Eksternal*)"]
    E1[Otorisasi akses & kirim data aktivitas]
  end

  M2 --> S1 --> C1 --> C2
  C2 -- Ya --> C3 --> S2 --> S10
  C2 -- Tidak --> S2

  M3 -. "Message Flow (OAuth*)" .-> E1
  E1 -. "Message Flow (Webhook/API*)" .-> S3
  S3 --> S4 --> S5 --> S10

  M4 --> S6 --> S7 --> C4 --> C5
  C5 -- Ya --> S8 --> S10
  C5 -- Tidak --> S8

  C6 --> S9 --> S10 --> M5 --> S11
```

---

## 2. Spesifikasi Langkah Menggambar BPMN 2.0 Formal (diagrams.net / Bizagi)

1. Buat **2 Pool**:
   - **Pool 1: `Fair Running Club`** berisi 3 Lane sejajar: `Calon Member / Member`, `Sistem Fair Running Club`, `Coach`.
   - **Pool 2 (Black-box / Collapsed atau 1 Lane): `Layanan Cloud Garmin / COROS`** (terpisah penuh dari Pool 1!).
2. Tandai tugas otomatis sistem di Lane `Sistem` dengan ikon **Service Task** (ikon roda gigi); tugas manual pengguna dengan **User Task**; notifikasi in-app dengan **Send Task**.
3. Gunakan **Message Flow** putus-putus hanya untuk lintas-Pool (`Member → Garmin/COROS` untuk izin otorisasi dan `Garmin/COROS → Sistem` untuk transfer payload aktivitas).
4. Gunakan **Exclusive Gateway (`X`)** pada `Disetujui?`, `Duplikat?`, dan `Laporan valid?`.
5. Tambahkan **Annotation** catatan pada Pool `Garmin/COROS`: *"`*` Bergantung hasil verifikasi API resmi (Technology Spike Gate — TBD-01, TBD-02)."*
