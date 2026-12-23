# B.11–B.15 — Sequence Diagrams (`SQ-01` s.d. `SQ-05`, `B.9` pada SRS v1.3)

Seluruh diagram urutan telah diperbaiki agar konsisten dengan aktor **`Calon Member`** (`INK-05`), percabangan kesalahan/penolakan (`alt`), dan aksi opsional (`opt`).

---

## B.11 (`SQ-01`) — Registrasi 3 Jalur, Pembayaran Midtrans, dan Seleksi Atlet
- **FR / UC Terkait:** `FR-01`, `FR-04`, `FR-05`, `FR-37`, `FR-43`–`FR-46`; `UC-01`, `UC-03`, `UC-18`.

```mermaid
sequenceDiagram
  autonumber
  actor CM as Calon Member
  participant UI as Auth & Checkout UI
  participant Auth as Auth / Payment Service
  participant MT as Midtrans Snap API
  participant DB as Database
  actor Coach
  participant Notif as Notification Service

  CM->>UI: Daftar (PrivateRunners / Casis / Atlet + paket)
  UI->>Auth: register(data)
  Auth->>DB: Simpan User, MemberProfile, Registration (Pending)
  alt Jalur Private Runners / Casis
    Auth->>MT: createSnapTransaction(orderId, grossAmount)
    MT-->>Auth: snapToken & redirectUrl
    Auth->>DB: Simpan PaymentTransaction (Pending)
    Auth-->>UI: Redirect ke /payment/checkout/:orderId
    CM->>MT: Bayar via QRIS / VA / GoPay
    MT->>Auth: POST /payments/midtrans/webhook (SHA-512)
    Auth->>Auth: Verifikasi signature & nominal
    Auth->>DB: Set Paid, Approved, User Active (atomik)
    Auth->>Notif: createNotification(payment_settled)
  else Jalur Atlet
    Auth-->>UI: Status Pending (menunggu seleksi Coach)
    Coach->>UI: Tinjau antrean Seleksi Atlet
    Coach->>Auth: approveRegistration / rejectRegistration
    Auth->>DB: Update status Atlet & User
    Auth->>Notif: createNotification(decision)
  end
```

---

## B.12 (`SQ-02`) — Koneksi dan Sinkronisasi Sportwatch *(Bersyarat Technology Spike)*
- **FR / UC Terkait:** `FR-07`–`FR-13`, `FR-40`; `UC-05`, `UC-06`.

```mermaid
sequenceDiagram
  autonumber
  actor Member
  participant UI as MemberPortalUI
  participant Svc as Sportwatch Service
  participant Provider as Garmin / COROS
  participant DB as Database
  participant Notif as Notification Service

  Member->>UI: Pilih provider & Connect
  UI->>Svc: connectProvider(provider)
  Svc->>Provider: Mulai otorisasi resmi
  Provider-->>Member: Tampilkan persetujuan izin akses
  alt Otorisasi ditolak / gagal
    Provider-->>Svc: Error otorisasi
    Svc->>DB: Catat status Error
    Svc-->>UI: Tampilkan gagal koneksi
  else Otorisasi berhasil
    Provider-->>Svc: Authorization code / token
    Svc->>DB: Simpan koneksi & token terenkripsi (Connected)
    Svc-->>UI: Status Connected
  end

  Svc->>Provider: Ambil / terima aktivitas baru
  alt Gagal API / rate limit / timeout
    Provider-->>Svc: Error / Timeout
    Svc->>DB: Log error & set status Error
    Svc->>Notif: createNotification(memberId, sync_failed)
  else Payload diterima
    Provider-->>Svc: Daftar aktivitas
    Svc->>Svc: Normalisasi atribut (kosongkan yang tidak ada)
    loop Setiap aktivitas
      Svc->>DB: Cek external_activity_id / duplikasi
      alt Belum tersimpan
        Svc->>DB: Simpan Activity baru
      else Duplikat
        Svc->>Svc: Lewati penyimpanan
      end
    end
    Svc->>DB: Update last_sync_at
    Svc-->>UI: Ringkasan sinkronisasi
  end
```

---

## B.13 (`SQ-03`) — Laporan Manual dan Validasi Coach
- **FR / UC Terkait:** `FR-14`–`FR-17`, `FR-39`; `UC-08`, `UC-09`.

```mermaid
sequenceDiagram
  autonumber
  actor Member
  participant UI as Web UI
  participant Act as Activity Service
  participant Storage as Private File Storage
  participant DB as Database
  actor Coach
  participant Notif as Notification Service

  Member->>UI: Isi metrik & unggah bukti
  UI->>Act: submitManualReport(data, evidence)
  Act->>Act: Validasi field, magic bytes MIME, & ukuran file
  alt Data atau bukti tidak valid
    Act-->>UI: Error validasi (400/413/415)
    UI-->>Member: Tampilkan pesan perbaikan
  else Valid
    Act->>Storage: Simpan file bukti (nama acak / privat)
    Storage-->>Act: storage_key
    Act->>DB: Simpan ManualReport (Pending) & ActivityEvidence
    DB-->>Act: ID laporan
    Act-->>UI: Status Pending
  end

  Coach->>UI: Buka antrean laporan Pending
  UI->>Act: getReportDetail(id)
  Act->>DB: Ambil laporan, metadata bukti, & cek duplikasi
  Act->>Storage: Buat signed URL berumur pendek
  Storage-->>Act: signed_url
  Act-->>UI: Detail laporan & bukti terproteksi

  Coach->>UI: Kirim keputusan (Approved/Rejected)
  UI->>Act: validateReport(id, decision, reason)
  alt Disetujui
    Act->>DB: Transaksi: set Approved & insert Activity (source=Manual, source_report_id)
  else Ditolak
    Act->>DB: Set Rejected & simpan alasan
  end
  Act->>Notif: createNotification(memberId, validation_result)
  Notif->>DB: Simpan Notification
```

---

## B.14 (`SQ-04`) — Pembuatan dan Pembagian Program Latihan
- **FR / UC Terkait:** `FR-20`–`FR-27`, `FR-34`, `FR-38`; `UC-11`, `UC-12`, `UC-13`, `UC-14`.

```mermaid
sequenceDiagram
  autonumber
  actor Coach
  participant UI as Web UI
  participant Prog as Program Service
  participant DB as Database
  participant Notif as Notification Service
  actor Member

  Coach->>UI: Input detail program & sesi (atau pilih template)
  UI->>Prog: createProgram(data, sessions)
  Prog->>DB: Simpan TrainingProgram (Draft) & TrainingSession
  DB-->>Prog: program_id
  Prog-->>UI: Konfirmasi Draft tersimpan

  Coach->>UI: Pilih Member aktif & start_date
  UI->>Prog: assignProgram(programId, memberIds, startDate)
  Prog->>DB: Transaksi: simpan ProgramAssignment (Active)
  Prog->>Prog: Hitung scheduled_date per day_number
  Prog->>DB: Simpan TrainingSchedule (Scheduled)
  DB-->>Prog: Assignment & jadwal tersimpan
  Prog->>Notif: createNotification(memberIds, program_assigned)
  Notif->>DB: Simpan Notification

  Member->>UI: Buka menu Program & Jadwal
  UI->>Prog: getAssignedPrograms(memberId)
  Prog->>DB: Query dengan cek ownership member_id
  DB-->>Prog: Daftar assignment & jadwal
  Prog-->>UI: Tampilkan jadwal latihan
```

---

## B.15 (`SQ-05`) — Monitoring dan Evaluasi Latihan
- **FR / UC Terkait:** `FR-19`, `FR-28`–`FR-32`; `UC-15`.

```mermaid
sequenceDiagram
  autonumber
  actor Coach
  participant UI as CoachDashboardUI
  participant Mon as Monitoring Service
  participant DB as Database
  participant Notif as Notification Service
  actor Member

  Coach->>UI: Pilih Member & periode
  UI->>Mon: getMemberProgress(memberId, period)
  Mon->>DB: Ambil Activity resmi, Assignment, & Schedule
  DB-->>Mon: Data latihan & jadwal
  Mon->>Mon: Hitung ringkasan progres (hanya data resmi)
  Mon-->>UI: Ringkasan progres
  UI-->>Coach: Tampilkan halaman monitoring

  opt Coach menambahkan catatan evaluasi
    Coach->>UI: Isi ringkasan & catatan evaluasi
    UI->>Mon: saveEvaluation(data)
    Mon->>DB: Simpan ProgramEvaluation
    Mon->>Notif: createNotification(memberId, evaluation_added)
    Notif->>DB: Simpan Notification
    Member->>UI: Buka hasil evaluasi
    UI->>Mon: getEvaluations(memberId)
    Mon-->>UI: Data evaluasi Member
  end
```
