# B.2 — Model Alur Proses Berjalan / BPMN As-Is (`B.4` pada SRS v1.3)

- **Kode Diagram:** `B.2` (`B.4 BPMN As-Is`)
- **Judul:** Alur Proses Berjalan (As-Is) — Operasional Manual Fair Running Club *(Model Awal / Asumsi)*
- **Tujuan:** Menggambarkan alur operasional manual sebelum sistem diterapkan (pendaftaran lewat chat/tatap muka, pelaporan latihan terlambat/terpisah, dan penyusunan/pengiriman program via chat).
- **Aktor / Pool:** `Calon Member / Member`, `Coach`, dan *Data Store* `Chat / Spreadsheet / Catatan Pribadi`.
- **Masalah Bisnis Terkait:** `M1`, `M2`, `M3`, `M4`.

> **PENTING — Keterbatasan Notasi (`INK-06`):** Mermaid **tidak mendukung notasi BPMN 2.0 formal secara native**. Diagram Mermaid di bawah adalah *flowchart alur proses konseptual awal* untuk referensi logika, **bukan diagram BPMN 2.0 formal**. Untuk dokumen final, gambar ulang di **diagrams.net** atau **Bizagi Modeler** menggunakan spesifikasi formal pada Bagian 2.

---

## 1. Kode Mermaid (Flowchart Alur Proses Konseptual Awal)

```mermaid
flowchart TB
  subgraph P1["Pool: Calon Member / Member"]
    A1((Mulai Pendaftaran)) --> A2[Ajukan bergabung ke klub]
    A2 --> A3[Kirim data via chat atau tatap muka]
    A4((Mulai Sesi Latihan)) --> A5[Melakukan latihan lari]
    A5 --> A6[Kirim laporan manual atau screenshot via chat]
    A7[Terima program latihan via chat] --> A8((Selesai))
  end

  subgraph P2["Pool: Coach"]
    C1[Terima & catat data pendaftar manual]
    C2{Data lengkap?}
    C3[Minta data tambahan ke pendaftar]
    C4[Catat anggota di daftar terpisah]
    C5[Ingatkan Member yang belum kirim laporan]
    C6[Kumpulkan laporan latihan secara manual]
    C7[Susun program berdasarkan laporan tersedia]
    C8[Kirim program latihan via chat]
  end

  subgraph DS["Data Store Manual"]
    D1[("Chat / Spreadsheet /\nCatatan Pribadi")]
  end

  A3 -. "Message Flow" .-> C1
  C1 --> C2
  C2 -- Tidak --> C3
  C3 -. "Message Flow" .-> A3
  C2 -- Ya --> C4
  C4 -. "Data Assoc." .-> D1

  A6 -. "Message Flow" .-> C6
  A6 -. "Data Assoc." .-> D1
  C5 -. "Pengingat manual" .-> A6
  C6 --> C7 --> C8
  C8 -. "Data Assoc." .-> D1
  C8 -. "Message Flow" .-> A7
```

---

## 2. Spesifikasi Langkah Menggambar BPMN 2.0 Formal (diagrams.net / Bizagi)

1. Buat **2 Pool horizontal terpisah**:
   - **Pool 1: `Calon Member / Member`** (2 sub-proses independen dengan *Start Event* masing-masing: *Start Pendaftaran* dan *Start Sesi Latihan*).
   - **Pool 2: `Coach`** (tanpa menggabungkan sistem eksternal atau media penyimpanan sebagai lane).
2. Letakkan **Data Store** (`Chat / Spreadsheet / Catatan Pribadi`) di luar lane aktivitas; hubungkan **hanya** menggunakan **Data Association** (garis titik-titik/putus-putus berpanah tipis), **bukan** *Sequence Flow* solid.
3. Gunakan **Message Flow** (garis putus-putus dengan lingkaran kosong di pangkal & panah kosong di ujung) untuk setiap komunikasi antar-Pool (kirim data pendaftaran, minta data tambahan, kirim laporan/screenshot, pengingat Coach, dan pengiriman program).
4. Gunakan **Exclusive Gateway (`X`)** pada keputusan *"Data lengkap?"* (`Ya` → *Catat anggota*; `Tidak` → *Minta data tambahan*).
5. Pastikan setiap cabang berakhir pada **End Event** (lingkaran tebal).
6. Beri label keterangan ***"Model Awal / Asumsi Proses Aktual"*** pada judul gambar sampai diverifikasi melalui observasi langsung bersama Coach.
