# Laporan Technology Spike — Integrasi API Garmin & COROS

**Tanggal Spike:** 22 Desember 2026  
**Terkait TBD:** `TBD-01` (Garmin), `TBD-02` (COROS), `TBD-03` (Strategi Sinkronisasi)  
**Terkait Kebutuhan:** `FR-07`, `FR-08`, `FR-09`, `FR-10`, `FR-11`, `FR-12`, `FR-13`, `FR-36`, `FR-40` (`Must*` / Conditional Must)  
**Keputusan Arsitektur:** `ADR-04` (`SportwatchProviderAdapter`)

---

## 1. Tujuan Spike
Memverifikasi kelayakan teknis, persyaratan akses developer resmi, skema otorisasi, cakupan atribut aktivitas, dan strategi sinkronisasi untuk **Garmin Connect** dan **COROS Training Hub** sebelum mengaktifkan koneksi produksi (`live`).

## 2. Temuan Status Akses & Batasan Resmi

| Aspek | Garmin (`TBD-01`) | COROS (`TBD-02`) |
|---|---|---|
| Ketersediaan Program Developer | Garmin Health / Connect Developer Program mensyaratkan persetujuan aplikasi resmi (OAuth 1.0a/2.0 sesuai program) untuk bisnis/mitra terdaftar. | COROS Open API mensyaratkan permohonan akses partner resmi dan persetujuan kredensial OAuth 2.0. |
| Status Kredensial di Lingkungan Proyek | **Belum tersedia** (`GARMIN_CLIENT_ID` & `GARMIN_CLIENT_SECRET` kosong di `.env`). | **Belum tersedia** (`COROS_CLIENT_ID` & `COROS_CLIENT_SECRET` kosong di `.env`). |
| Variasi Atribut Aktivitas | Payload antar tipe perangkat berbeda; atribut sekunder (cadence/HR/elevation/calories) tidak selalu hadir → wajib `NULL` (tidak ditebak, `BR-14`). | Serupa: hanya atribut yang benar-benar dikirim provider yang disimpan. |
| Risiko Biaya / Waktu Persetujuan | Tinggi untuk proyek akademik jangka satu semester. | Tinggi untuk proyek akademik jangka satu semester. |

> **Kejujuran Akademik:** Tidak ada klaim koneksi produksi *live* ke server Garmin atau COROS sebelum kredensial resmi disetujui dan diuji end-to-end dengan akun perangkat nyata.

## 3. Keputusan *Technology Spike Gate* (`TBD-03`)
1. **Default Aktif (`SPORTWATCH_MODE=mock`):** Sistem menggunakan **`MockSportwatchAdapter`** yang mengimplementasikan kontrak `SportwatchProviderAdapter` yang sama persis dengan adapter *live*. Seluruh respons API menyertakan flag `is_simulation_mode: true` dan halaman `/member/sportwatch` menampilkan banner peringatan simulasi non-produksi secara mencolok.
2. **Alur yang Sudah Terbukti End-to-End di Mode Adapter:**
   - Pembuatan & verifikasi anti-CSRF `state` OAuth (HMAC-SHA256 + `timingSafeEqual`).
   - Enkripsi token *at-rest* dengan `AES-256-GCM` (`NFR-08`); token tidak pernah dikirim ke browser atau dicatat di log.
   - Normalisasi atribut kosong tetap `NULL` (`BR-14`).
   - Idempotensi deduplikasi pada kunci unik `(connection_id, external_activity_id)` (`BR-08`, `NFR-11`).
   - Penanganan error/timeout yang mencatat `status = Error`, `last_error`, dan mengirim notifikasi in-app (`FR-40`).
   - Pemutusan koneksi non-destruktif (`status = Disconnected`, cabut token lokal, seluruh `Activity` historis tetap utuh — `FR-12`, `BR-16`).
3. **Jalur Fallback Resmi Klub:** **`Manual Training Report`** (`FR-14`–`FR-17`, Fase 3) berjalan 100% penuh tanpa bergantung pada izin API eksternal.

## 4. Checklist Aktivasi Mode `live` (Jika Izin Resmi Diperoleh)
1. Isi `GARMIN_CLIENT_ID`, `GARMIN_CLIENT_SECRET`, dan `GARMIN_REDIRECT_URI` (atau `COROS_*`) di `.env` (jangan pernah di-commit).
2. Lengkapi endpoint URL OAuth & pemetaan JSON resmi di `src/modules/sportwatch/adapters/live.adapter.ts`.
3. Ubah `SPORTWATCH_MODE=live` di `.env` dan jalankan ulang pengujian integrasi dengan perangkat uji nyata.
4. Uji webhook/polling sesuai dokumentasi resmi provider (`TBD-03`).
