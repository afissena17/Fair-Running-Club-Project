# Spesifikasi REST API — Fair Running Club Management System (v1.5)

**Base Path:** `/api/v1`  
**Total Handler Terverifikasi:** **59 `route.ts`** di bawah `src/app/api/v1/`  
**Format Payload:** JSON (kecuali `multipart/form-data` untuk unggah bukti laporan manual & impor file `.TCX`/`.GPX`, `text/csv` untuk ekspor CSV, dan `application/pdf` untuk invoice).  
**Autentikasi:** HTTP-only cookie sesi (`HttpOnly`, `SameSite=Lax`, `Secure` di produksi).

---

## 1. Auth & Keamanan Akun (7 Endpoint)
| Method | Path | Akses | Fungsi |
|---|---|---|---|
| `POST` | `/auth/register` | Publik | Registrasi mandiri 3 jalur (`Atlet`, `PrivateRunners`, `Casis`) |
| `POST` | `/auth/login` | Publik | Autentikasi email + password (`bcryptjs`) |
| `POST` | `/auth/logout` | Auth | Akhiri sesi pengguna |
| `GET` | `/auth/me` | Auth | Ambil identitas sesi aktif & status akun |
| `POST` | `/auth/change-password` | Auth | Ubah password dengan verifikasi password lama |
| `POST` | `/auth/forgot-password` | Publik | Terbitkan token reset SHA-256 (32 byte, TTL 30 menit, sekali pakai) + kirim Email/WA |
| `POST` | `/auth/reset-password` | Publik | Reset password menggunakan token sekali pakai |

## 2. Katalog Paket, Pembayaran Midtrans, Perpanjangan & Invoice PDF (8 Endpoint)
| Method | Path | Akses | Fungsi |
|---|---|---|---|
| `GET` | `/packages` | Publik | Daftar 5 paket resmi (`PR_ONLINE`, `PR_DASAR`, `PR_LENGKAP`, `CASIS_BULANAN`, `CASIS_SAMPAI_TEST`) |
| `GET` | `/payments` | Coach | Rekap seluruh transaksi Midtrans + filter status + total lunas |
| `GET` | `/payments/my` | Member | Riwayat transaksi & status masa aktif milik sendiri |
| `POST` | `/payments/renew` | Member | Buat checkout perpanjangan paket bulanan via Midtrans Snap (+30 hari saat `Paid`) |
| `GET` | `/payments/[orderId]` | Pemilik / Coach / HMAC | Detail status transaksi & Snap token |
| `POST` | `/payments/[orderId]/sync` | Pemilik / Coach / HMAC | Sinkronisasi status langsung ke Midtrans API |
| `GET` | `/payments/[orderId]/invoice` | Pemilik / Coach / HMAC | Unduh **Invoice PDF 1.4 resmi** (`INV/FRC/YYYYMM/NNNNN`) |
| `POST` | `/payments/midtrans/webhook` | Midtrans | Webhook resmi dengan verifikasi signature **`SHA-512`** & aktivasi atomik |

## 3. Registrasi & Manajemen Member (7 Endpoint)
| Method | Path | Akses | Fungsi |
|---|---|---|---|
| `GET` | `/registrations` | Coach | Antrean pendaftaran `Pending` / riwayat seleksi |
| `POST` | `/registrations/[id]/approve` | Coach | Setujui pendaftaran Atlet & aktifkan akun |
| `POST` | `/registrations/[id]/reject` | Coach | Tolak pendaftaran Atlet (alasan wajib) |
| `GET` | `/members` | Coach | Daftar anggota aktif & kategori + masa aktif paket |
| `GET` / `PATCH` | `/members/me` | Member | Lihat & perbarui profil pribadi |
| `PATCH` | `/members/[id]/category` | Coach | Ubah kategori (`Atlet`, `PrivateRunners`, `Casis`) |
| `PATCH` | `/members/[id]/status` | Coach | Ubah status akun (`Active`, `Inactive`) |

## 4. Sportwatch Nyata & Cron Auto-Sync (8 Endpoint)
| Method | Path | Akses | Fungsi |
|---|---|---|---|
| `GET` | `/sportwatch/connections` | Member | Daftar koneksi aktif (`Intervals.icu`, `Strava`) |
| `POST` | `/sportwatch/providers/intervals/connect` | Member | Hubungkan akun Intervals.icu (API Key dienkripsi `AES-256-GCM`) |
| `GET` | `/sportwatch/providers/[provider]/connect` | Member | Mulai alur OAuth 2.0 resmi (`Strava`) |
| `GET` | `/sportwatch/providers/[provider]/callback` | Callback | Terima kode OAuth & tukar token (state anti-CSRF) |
| `POST` | `/sportwatch/connections/[id]/sync` | Member | Tarik aktivitas terbaru manual dari provider |
| `POST` | `/sportwatch/connections/[id]/disconnect` | Member | Putus koneksi & hapus kredensial tanpa menghapus aktivitas lama |
| `POST` | `/sportwatch/import-file` | Member | Impor langsung file **`.TCX` / `.GPX`** (`multipart/form-data`, deduplikasi SHA-256) |
| `POST` | `/cron/sportwatch-sync` | `CRON_SECRET` / Coach | Jalankan sinkronisasi otomatis terjadwal semua koneksi aktif |

## 5. Aktivitas, Laporan Manual & Bukti Privat (8 Endpoint)
| Method | Path | Akses | Fungsi |
|---|---|---|---|
| `GET` | `/activities` | Auth | Riwayat `Activity` terpadu (dibatasi ownership untuk Member) |
| `GET` | `/activities/[id]` | Pemilik / Coach | Detail aktivitas resmi |
| `PATCH` | `/activities/[id]/flag` | Coach | Tandai aktivitas bermasalah disertai alasan |
| `GET` / `POST` | `/manual-reports` | Auth / Member | Daftar laporan manual / kirim laporan baru + unggah bukti privat |
| `GET` | `/manual-reports/[id]` | Pemilik / Coach | Detail laporan manual & indikasi duplikasi |
| `POST` | `/manual-reports/[id]/approve` | Coach | Setujui laporan (atomik membentuk 1 `Activity` resmi) |
| `POST` | `/manual-reports/[id]/reject` | Coach | Tolak laporan (alasan wajib) |
| `GET` | `/evidence/[id]/view` | Pemilik / Coach | Streaming bukti privat dari `storage/private/` (`nosniff`) |

## 6. Template, Program, Assignment & Jadwal (11 Endpoint)
| Method | Path | Akses | Fungsi |
|---|---|---|---|
| `GET` / `POST` | `/templates` | Coach | Daftar & buat template program beserta sesi |
| `GET` / `PATCH` / `DELETE` | `/templates/[id]` | Coach | Kelola detail template program |
| `GET` / `POST` | `/programs` | Coach | Daftar & buat program master (`Draft`) |
| `GET` / `PATCH` | `/programs/[id]` | Coach | Detail & ubah program master |
| `POST` | `/programs/[id]/customize` | Coach | Salin & kustomisasi program tanpa mengubah assignment lain |
| `POST` | `/programs/[id]/assign` | Coach | Assign program ke Member aktif & bentuk jadwal otomatis |
| `PATCH` | `/programs/[id]/status` | Coach | Ubah status program master (`Draft`/`Active`/`Archived`) |
| `GET` | `/assignments` | Auth | Daftar assignment (Coach semua, Member milik sendiri) |
| `PATCH` | `/assignments/[id]/status` | Coach | Ubah status assignment (`Active`/`Paused`/`Completed`/`Cancelled`) + geser jadwal |
| `GET` | `/schedules` | Auth | Daftar jadwal sesi per tanggal |
| `PATCH` | `/schedules/[id]` | Auth | Perbarui catatan / status sesi |

## 7. Dashboard, Monitoring, Evaluasi & Ekspor CSV (6 Endpoint)
| Method | Path | Akses | Fungsi |
|---|---|---|---|
| `GET` | `/dashboard/coach` | Coach | Ringkasan operasional Coach |
| `GET` | `/dashboard/member` | Member | Ringkasan aktif, jadwal, tren 8 minggu, expiry badge, unread notif |
| `GET` | `/monitoring/members/[id]` | Coach | Kepatuhan jadwal & tren progres 8 minggu Member |
| `GET` / `POST` | `/evaluations` | Auth / Coach | Daftar / tambah evaluasi latihan periode |
| `GET` | `/exports/payments` | Coach | Ekspor CSV UTF-8 BOM transaksi pembayaran Midtrans |
| `GET` | `/exports/monitoring/[memberId]` | Coach | Ekspor CSV UTF-8 BOM monitoring & aktivitas Member |

## 8. Notifikasi In-App & Eksternal (4 Endpoint)
| Method | Path | Akses | Fungsi |
|---|---|---|---|
| `GET` | `/notifications` | Auth | Daftar notifikasi in-app milik pengguna |
| `PATCH` | `/notifications/[id]/read` | Pemilik | Tandai satu notifikasi sudah dibaca |
| `POST` | `/notifications/read-all` | Auth | Tandai seluruh notifikasi sudah dibaca |
| `GET` | `/notifications/outbound` | Coach | Log pengiriman Email (Resend) & WhatsApp (Fonnte/Webhook) |
