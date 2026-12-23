# B.1 — Use Case Diagram (`B.3` pada SRS v1.3)

- **Kode Diagram:** `B.1` (`B.3 Use Case Diagram`)
- **Judul:** Use Case Diagram Fair Running Club Management System (SRS v1.5)
- **Tujuan:** Memetakan interaksi antara aktor publik (`Calon Member`), aktor internal terautentikasi (`Member`, `Coach`), serta layanan eksternal (`Midtrans`, `Intervals.icu / Strava`, `Resend / Fonnte`) terhadap seluruh 22 use case sistem (`UC-01`–`UC-22`).
- **Perbaikan v1.5:** Mengganti seluruh mode simulasi dengan Midtrans Snap resmi (popup otomatis + Simulator Sandbox), integrasi Sportwatch nyata (`Intervals.icu` untuk Garmin Connect & COROS, `Strava OAuth 2.0`, impor `.TCX`/`.GPX`), serta menambah 6 fitur lanjutan (`UC-20` Perpanjangan Paket & Invoice PDF, `UC-21` Grafik Tren 8 Minggu & Ekspor CSV, `UC-22` Lupa/Ubah Password, Notifikasi Email/WA, & Cron Auto-Sync).
- **FR / UC Terkait:** `FR-01`–`FR-52`, `UC-01`–`UC-22`.

```mermaid
flowchart LR
    CM["Calon Member\n(Publik / Pra-Aktif)"]
    M["Member\n(Atlet / Private Runners / Casis)"]
    C["Coach"]
    MT["Midtrans Snap API\n(Official Popup & Webhook)"]
    IC["Intervals.icu / Strava\n(Garmin Connect & COROS)"]
    NW["Resend Email / Fonnte WA\n(Notifikasi Eksternal)"]

    subgraph SYS["Fair Running Club Management System"]
      UC01(["UC-01 Registrasi 3 Jalur"])
      UC18(["UC-18 Pembayaran Midtrans Snap"])
      UC02(["UC-02 Login dan Logout"])
      UC03(["UC-03 Seleksi Calon Atlet"])
      UC04(["UC-04 Profil, Jalur, dan Paket"])
      UC19(["UC-19 Rekap Pembayaran & CSV"])
      UC20(["UC-20 Perpanjangan Paket & Invoice PDF"])
      UC21(["UC-21 Grafik Tren & Ekspor Rekap CSV"])
      UC22(["UC-22 Lupa/Ubah Password & Cron Sync"])
      UC05(["UC-05 Hubungkan Sportwatch / Impor File"])
      UC06(["UC-06 Sinkronisasi Aktivitas Nyata"])
      UC07(["UC-07 Pemutusan Koneksi"])
      UC08(["UC-08 Pengiriman Laporan Manual"])
      UC09(["UC-09 Validasi Laporan Manual"])
      UC10(["UC-10 Melihat Riwayat Aktivitas"])
      UC11(["UC-11 Pengelolaan Program Latihan"])
      UC12(["UC-12 Pengelolaan Template Program"])
      UC13(["UC-13 Pembagian Program Latihan"])
      UC14(["UC-14 Melihat Program dan Jadwal"])
      UC15(["UC-15 Monitoring dan Evaluasi"])
      UC16(["UC-16 Pengelolaan Status Program"])
      UC17(["UC-17 Melihat Notifikasi"])
    end

    CM --- UC01
    CM --- UC18
    UC18 -. "Snap & webhook SHA-512" .- MT
    UC20 -. "Renewal Snap" .- MT

    M --- UC02
    M --- UC04
    M --- UC05
    M --- UC07
    M --- UC08
    M --- UC10
    M --- UC14
    M --- UC17
    M --- UC20
    M --- UC21
    M --- UC22

    C --- UC02
    C --- UC03
    C --- UC04
    C --- UC09
    C --- UC10
    C --- UC11
    C --- UC12
    C --- UC13
    C --- UC15
    C --- UC16
    C --- UC17
    C --- UC19
    C --- UC21
    C --- UC22

    IC --- UC05
    IC --- UC06
    UC18 -. "Konfirmasi lunas" .- NW
    UC03 -. "Hasil seleksi Atlet" .- NW
    UC22 -. "Tautan reset / H-3" .- NW
```

> Integrasi jam nyata kini berjalan aktif melalui jembatan gratis **Intervals.icu** (terhubung ke **Garmin Connect** & **COROS**), **Strava API v3 OAuth 2.0**, dan **impor langsung file `.TCX`/`.GPX`** tanpa mode simulasi.
