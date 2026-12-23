# Kumpulan Kode Mermaid — SRS Fair Running Club Management System

Dokumen ini berisi kode sumber Mermaid untuk gambar-gambar yang disediakan sebagai area kosong pada SRS revisi 1.2. Salin satu blok diagram pada satu waktu ke Mermaid Live Editor atau editor Mermaid lain, lalu ekspor menjadi PNG/SVG dan tempelkan pada area yang diberi nomor sama di SRS.

**Catatan pemodelan:** Mermaid tidak menyediakan notasi BPMN 2.0 formal secara native. BPMN As-Is/To-Be di bawah dibuat sebagai *flowchart bergaya BPMN* dengan swimlane, event, task, dan gateway. Bila dosen mensyaratkan simbol BPMN 2.0 formal, gambar tersebut dapat digambar ulang di Bizagi Modeler atau diagrams.net berdasarkan alur dan lane yang sama.

---

## B.3 — Use Case Diagram

```mermaid
flowchart LR
    M[Member]
    C[Coach]
    G[Garmin]
    R[COROS]

    subgraph SYS[Fair Running Club Management System]
      UC01([UC-01 Registrasi Member])
      UC02([UC-02 Login dan Logout])
      UC03([UC-03 Persetujuan Pendaftaran])
      UC04([UC-04 Pengelolaan Profil dan Kategori])
      UC05([UC-05 Menghubungkan Sportwatch])
      UC06([UC-06 Sinkronisasi Aktivitas])
      UC07([UC-07 Pemutusan Koneksi])
      UC08([UC-08 Pengiriman Laporan Manual])
      UC09([UC-09 Validasi Laporan Manual])
      UC10([UC-10 Melihat Riwayat Aktivitas])
      UC11([UC-11 Pengelolaan Program Latihan])
      UC12([UC-12 Pengelolaan Template Program])
      UC13([UC-13 Pembagian Program Latihan])
      UC14([UC-14 Melihat Program dan Jadwal])
      UC15([UC-15 Monitoring dan Evaluasi])
      UC16([UC-16 Pengelolaan Status Program])
      UC17([UC-17 Melihat Notifikasi])
    end

    M --- UC01
    M --- UC02
    M --- UC04
    M --- UC05
    M --- UC07
    M --- UC08
    M --- UC10
    M --- UC14
    M --- UC17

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

    G --- UC06
    R --- UC06
    UC05 -. otorisasi provider .- G
    UC05 -. otorisasi provider .- R
```

---

## B.4 — BPMN As-Is (Proses Berjalan)

```mermaid
flowchart LR
  subgraph L1[Calon Member / Member]
    direction TB
    A((Mulai)) --> B[Meminta bergabung ke klub]
    B --> C[Mengirim data melalui chat atau bertemu Coach]
    D[Melakukan latihan]
    E[Mengirim laporan latihan atau screenshot]
  end

  subgraph L2[Coach]
    direction TB
    F[Menerima dan mencatat data anggota secara manual]
    G{Data anggota lengkap?}
    H[Meminta data tambahan]
    I[Mencatat anggota pada daftar terpisah]
    J[Mengingatkan Member yang belum mengirim laporan]
    K[Mengumpulkan laporan latihan]
    L[Menyusun program latihan berdasarkan laporan yang tersedia]
    M[Mengirim program melalui chat]
  end

  subgraph L3[Media Manual]
    direction TB
    N[(Chat / spreadsheet / catatan pribadi)]
  end

  C --> F --> G
  G -- Tidak --> H --> C
  G -- Ya --> I --> N
  D --> E --> J
  E --> N
  J --> K --> L --> M
  M --> N
  M --> O((Selesai))
```

---

## B.5 — BPMN To-Be (Proses Usulan)

```mermaid
flowchart LR
  subgraph L1[Member]
    direction TB
    A((Mulai)) --> B[Registrasi melalui aplikasi]
    C[Hubungkan Sportwatch]
    D[Isi laporan manual dan unggah bukti]
    E[Lihat program dan jadwal]
  end

  subgraph L2[Sistem Fair Running Club]
    direction TB
    F[Validasi data registrasi dan simpan Pending]
    G[Catat keputusan dan kategori Member]
    H[Terima data aktivitas dari provider]
    I[Validasi format dan periksa duplikasi]
    J[Simpan aktivitas tersinkronisasi]
    K[Simpan laporan manual sebagai Pending]
    L[Tampilkan antrean validasi kepada Coach]
    M[Catat hasil validasi]
    N[Bentuk jadwal berdasarkan assignment]
    O[Kirim notifikasi dalam aplikasi]
  end

  subgraph L3[Coach / Layanan Eksternal]
    direction TB
    P[Tinjau pendaftaran]
    Q{Pendaftaran disetujui?}
    R[Buat dan bagikan program latihan]
    S[Tinjau laporan manual]
    T{Laporan disetujui?}
    U[(Garmin / COROS)]
  end

  B --> F --> P --> Q
  Q -- Ya --> G --> O
  Q -- Tidak --> O
  C --> U --> H --> I --> J --> O
  D --> K --> L --> S --> T
  T -- Ya --> M --> O
  T -- Tidak --> M --> O
  R --> N --> O --> E
  O --> Z((Selesai))
```

---

## B.6 — Activity Diagram AD-01: Registrasi dan Persetujuan Member

```mermaid
flowchart LR
  subgraph CM[Calon Member]
    direction TB
    A((Start)) --> B[Buka halaman web dan pilih Daftar]
    D[Isi nama, email, nomor kontak, dan kata sandi]
    H[Perbaiki data yang tidak valid]
    Z((End))
  end

  subgraph SYS[Sistem]
    direction TB
    C[Tampilkan formulir registrasi]
    E[Validasi kelengkapan, format, dan keunikan email]
    F{Data valid?}
    G[Tampilkan pesan kesalahan]
    I[Simpan registrasi dengan status Pending]
    J[Tampilkan konfirmasi pengajuan]
    N[Catat status Approved atau Rejected]
  end

  subgraph CO[Coach]
    direction TB
    K[Tinjau data pendaftaran]
    L{Disetujui?}
    M[Tetapkan kategori Atlet atau Runners]
    O[Masukkan alasan penolakan]
  end

  B --> C --> D --> E --> F
  F -- Tidak --> G --> H --> E
  F -- Ya --> I --> J --> K --> L
  L -- Ya --> M --> N --> Z
  L -- Tidak --> O --> N --> Z
```

---

## B.6 — Activity Diagram AD-02: Koneksi dan Sinkronisasi Sportwatch

```mermaid
flowchart LR
  subgraph MEM[Member]
    direction TB
    A((Start)) --> B[Pilih Garmin atau COROS]
    Z((End))
  end

  subgraph SYS[Sistem]
    direction TB
    C[Mulai proses otorisasi provider]
    F[Simpan metadata koneksi dan status Connected]
    I[Normalisasi data aktivitas]
    J[Periksa identitas dan duplikasi aktivitas]
    K{Aktivitas duplikat?}
    L[Simpan aktivitas baru]
    M[Lewati data duplikat]
    N[Perbarui status dan waktu sinkronisasi]
    X[Catat kegagalan koneksi atau sinkronisasi]
  end

  subgraph EXT[Garmin / COROS]
    direction TB
    D[Verifikasi izin dan otorisasi]
    E{Otorisasi berhasil?}
    G[Kirim atau sediakan data aktivitas]
  end

  B --> C --> D --> E
  E -- Tidak --> X --> Z
  E -- Ya --> F --> G --> I --> J --> K
  K -- Tidak --> L --> N --> Z
  K -- Ya --> M --> N --> Z
```

---

## B.6 — Activity Diagram AD-03: Pengiriman dan Validasi Laporan Manual

```mermaid
flowchart LR
  subgraph MEM[Member]
    direction TB
    A((Start)) --> B[Isi data aktivitas dan unggah minimal satu bukti]
    E[Perbaiki data atau unggah ulang bukti]
    Z((End))
  end

  subgraph SYS[Sistem]
    direction TB
    C[Validasi kelengkapan data dan berkas]
    D{Data dan bukti lengkap?}
    F[Periksa indikasi duplikasi]
    G[Simpan laporan dengan status Pending]
    J[Buat Activity dengan source Manual jika disetujui]
    K[Simpan alasan penolakan jika ditolak]
    L[Kirim notifikasi hasil validasi]
  end

  subgraph CO[Coach]
    direction TB
    H[Periksa metrik, bukti, dan kemungkinan duplikasi]
    I{Laporan disetujui?}
  end

  B --> C --> D
  D -- Tidak --> E --> C
  D -- Ya --> F --> G --> H --> I
  I -- Ya --> J --> L --> Z
  I -- Tidak --> K --> L --> Z
```

---

## B.6 — Activity Diagram AD-04: Pembuatan dan Pembagian Program Latihan

```mermaid
flowchart LR
  subgraph CO[Coach]
    direction TB
    A((Start)) --> B[Buat program baru atau pilih template]
    C[Atur sesi, target, dan hari latihan]
    E[Pilih Member dan tanggal mulai]
  end

  subgraph SYS[Sistem]
    direction TB
    D[Validasi dan simpan program sebagai Draft]
    F[Buat assignment untuk setiap Member]
    G[Hitung jadwal berdasarkan sesi dan tanggal mulai]
    H[Aktifkan assignment dan buat notifikasi]
    I[Tampilkan program dan jadwal]
  end

  subgraph MEM[Member]
    direction TB
    J[Buka program dan jadwal latihan]
    K((End))
  end

  B --> C --> D --> E --> F --> G --> H --> J --> I --> K
```

---

## B.6 — Activity Diagram AD-05: Monitoring dan Evaluasi Latihan

```mermaid
flowchart LR
  subgraph CO[Coach]
    direction TB
    A((Start)) --> B[Pilih Member dan periode monitoring]
    E[Tinjau kepatuhan dan perkembangan latihan]
    F[Masukkan catatan evaluasi]
  end

  subgraph SYS[Sistem]
    direction TB
    C[Ambil aktivitas, jadwal, dan program]
    D[Susun ringkasan progres latihan]
    G[Simpan evaluasi dan perbarui ringkasan]
    H[Kirim notifikasi evaluasi]
  end

  subgraph MEM[Member]
    direction TB
    I[Lihat hasil evaluasi dan progres]
    J((End))
  end

  B --> C --> D --> E --> F --> G --> H --> I --> J
```

---

## B.7 — ERD (Entity Relationship Diagram)

```mermaid
erDiagram
    USERS ||--o| MEMBER_PROFILES : memiliki
    USERS ||--o{ REGISTRATIONS : mengajukan
    USERS ||--o{ SPORTWATCH_CONNECTIONS : menghubungkan
    USERS ||--o{ ACTIVITIES : memiliki
    USERS ||--o{ MANUAL_TRAINING_REPORTS : mengirim
    SPORTWATCH_CONNECTIONS o|--o{ ACTIVITIES : menghasilkan
    MANUAL_TRAINING_REPORTS ||--|{ ACTIVITY_EVIDENCE : memiliki_bukti
    MANUAL_TRAINING_REPORTS o|--o| ACTIVITIES : menghasilkan_setelah_approved
    USERS ||--o{ PROGRAM_TEMPLATES : membuat_template
    PROGRAM_TEMPLATES o|--o{ TRAINING_PROGRAMS : menjadi_sumber
    USERS ||--o{ TRAINING_PROGRAMS : membuat_program
    TRAINING_PROGRAMS ||--|{ TRAINING_SESSIONS : memiliki_sesi
    TRAINING_PROGRAMS ||--o{ PROGRAM_ASSIGNMENTS : ditugaskan
    USERS ||--o{ PROGRAM_ASSIGNMENTS : menerima
    PROGRAM_ASSIGNMENTS ||--o{ TRAINING_SCHEDULES : membentuk
    TRAINING_SESSIONS ||--o{ TRAINING_SCHEDULES : dijadwalkan
    USERS ||--o{ PROGRAM_EVALUATIONS : sebagai_member
    USERS ||--o{ PROGRAM_EVALUATIONS : sebagai_coach
    USERS ||--o{ NOTIFICATIONS : menerima

    USERS {
      bigint id PK
      string name
      string email UK
      string password_hash
      string role
      string account_status
    }
    MEMBER_PROFILES {
      bigint id PK
      bigint user_id FK
      string category
      string phone
      date birth_date
    }
    REGISTRATIONS {
      bigint id PK
      bigint user_id FK
      string status
      bigint reviewed_by FK
      datetime reviewed_at
    }
    SPORTWATCH_CONNECTIONS {
      bigint id PK
      bigint user_id FK
      string provider
      string status
      datetime last_sync_at
    }
    ACTIVITIES {
      bigint id PK
      bigint user_id FK
      bigint connection_id FK
      string source
      string external_activity_id
      datetime activity_date
      decimal distance
      int duration
    }
    MANUAL_TRAINING_REPORTS {
      bigint id PK
      bigint user_id FK
      string status
      bigint reviewed_by FK
      datetime activity_date
    }
    ACTIVITY_EVIDENCE {
      bigint id PK
      bigint report_id FK
      string file_uri
      string mime_type
      int file_size
    }
    PROGRAM_TEMPLATES {
      bigint id PK
      bigint coach_id FK
      string name
    }
    TRAINING_PROGRAMS {
      bigint id PK
      bigint coach_id FK
      bigint template_id FK
      string name
      string status
    }
    TRAINING_SESSIONS {
      bigint id PK
      bigint program_id FK
      int day_number
      string workout_type
      decimal target_distance
    }
    PROGRAM_ASSIGNMENTS {
      bigint id PK
      bigint program_id FK
      bigint member_id FK
      date start_date
      string status
    }
    TRAINING_SCHEDULES {
      bigint id PK
      bigint assignment_id FK
      bigint session_id FK
      date scheduled_date
      string status
    }
    PROGRAM_EVALUATIONS {
      bigint id PK
      bigint member_id FK
      bigint coach_id FK
      bigint program_id FK
      date evaluation_date
    }
    NOTIFICATIONS {
      bigint id PK
      bigint user_id FK
      string type
      boolean is_read
      datetime created_at
    }
```

---

## B.8 — Class Diagram

```mermaid
classDiagram
  direction TB
  class User {
    +bigint id
    +string name
    +string email
    +string role
    +string accountStatus
    +login()
    +logout()
  }
  class MemberProfile {
    +bigint id
    +bigint userId
    +string category
    +string phone
    +updateProfile()
  }
  class Registration {
    +bigint id
    +string status
    +datetime submittedAt
    +approve()
    +reject()
  }
  class SportwatchConnection {
    +bigint id
    +string provider
    +string status
    +datetime lastSyncAt
    +connect()
    +disconnect()
  }
  class Activity {
    +bigint id
    +string source
    +string externalActivityId
    +datetime activityDate
    +decimal distance
    +int duration
    +flag()
  }
  class ManualTrainingReport {
    +bigint id
    +string status
    +submit()
    +approve()
    +reject()
  }
  class ActivityEvidence {
    +bigint id
    +string fileUri
    +string mimeType
  }
  class ProgramTemplate {
    +bigint id
    +string name
    +createTemplate()
  }
  class TrainingProgram {
    +bigint id
    +string name
    +string status
    +create()
    +updateStatus()
  }
  class TrainingSession {
    +bigint id
    +int dayNumber
    +string workoutType
  }
  class ProgramAssignment {
    +bigint id
    +date startDate
    +string status
    +assign()
  }
  class TrainingSchedule {
    +bigint id
    +date scheduledDate
    +string status
  }
  class ProgramEvaluation {
    +bigint id
    +date evaluationDate
    +string summary
    +save()
  }
  class Notification {
    +bigint id
    +string type
    +boolean isRead
    +markAsRead()
  }

  class AuthService {
    +register()
    +login()
    +logout()
    +authorizeRole()
  }
  class MemberService {
    +approveRegistration()
    +assignCategory()
    +updateProfile()
  }
  class SportwatchService {
    +connectProvider()
    +syncActivities()
    +detectDuplicate()
    +disconnectProvider()
  }
  class ActivityService {
    +submitManualReport()
    +validateReport()
    +flagActivity()
  }
  class ProgramService {
    +createProgram()
    +manageTemplate()
    +assignProgram()
    +generateSchedule()
  }
  class MonitoringService {
    +buildProgress()
    +saveEvaluation()
  }
  class NotificationService {
    +createNotification()
    +markAsRead()
  }

  User "1" --> "0..1" MemberProfile
  User "1" --> "0..*" Registration
  User "1" --> "0..*" SportwatchConnection
  User "1" --> "0..*" Activity
  User "1" --> "0..*" ManualTrainingReport
  ManualTrainingReport "1" --> "1..*" ActivityEvidence
  ManualTrainingReport "0..1" --> "0..1" Activity : setelah Approved
  User "1" --> "0..*" ProgramTemplate : coach_id
  ProgramTemplate "0..1" --> "0..*" TrainingProgram
  User "1" --> "0..*" TrainingProgram : coach_id
  TrainingProgram "1" --> "1..*" TrainingSession
  TrainingProgram "1" --> "0..*" ProgramAssignment
  User "1" --> "0..*" ProgramAssignment : member_id
  ProgramAssignment "1" --> "0..*" TrainingSchedule
  TrainingSession "1" --> "0..*" TrainingSchedule
  User "1" --> "0..*" ProgramEvaluation : member_id
  User "1" --> "0..*" ProgramEvaluation : coach_id
  User "1" --> "0..*" Notification

  AuthService ..> User
  MemberService ..> Registration
  MemberService ..> MemberProfile
  SportwatchService ..> SportwatchConnection
  SportwatchService ..> Activity
  ActivityService ..> ManualTrainingReport
  ActivityService ..> Activity
  ProgramService ..> TrainingProgram
  ProgramService ..> ProgramAssignment
  MonitoringService ..> Activity
  MonitoringService ..> ProgramEvaluation
  NotificationService ..> Notification
```

---

## B.9 — Sequence Diagram SQ-01: Registrasi dan Persetujuan Member

```mermaid
sequenceDiagram
  autonumber
  actor Member
  participant UI as Web UI
  participant Auth as Auth/Member Service
  participant DB as Database
  actor Coach
  participant Notif as Notification Service

  Member->>UI: Mengirim data registrasi
  UI->>Auth: register(data)
  Auth->>Auth: Validasi format dan keunikan email
  Auth->>DB: Simpan User dan Registration Pending
  DB-->>Auth: ID registrasi
  Auth-->>UI: Konfirmasi pengajuan
  UI-->>Member: Tampilkan status Pending

  Coach->>UI: Membuka antrean pendaftaran
  UI->>Auth: getPendingRegistrations()
  Auth->>DB: Ambil data Pending
  DB-->>Auth: Daftar pendaftaran
  Auth-->>UI: Tampilkan daftar pendaftar
  Coach->>UI: Pilih Approved/Rejected dan kategori bila disetujui
  UI->>Auth: reviewRegistration(id, decision, category, reason)
  Auth->>DB: Perbarui status dan kategori
  Auth->>Notif: createRegistrationNotification()
  Notif-->>Member: Notifikasi keputusan pendaftaran
```

---

## B.9 — Sequence Diagram SQ-02: Koneksi dan Sinkronisasi Sportwatch

```mermaid
sequenceDiagram
  autonumber
  actor Member
  participant UI as Web UI
  participant Svc as Sportwatch Service
  participant Provider as Garmin/COROS
  participant DB as Database

  Member->>UI: Pilih provider dan Connect
  UI->>Svc: connectProvider(provider)
  Svc->>Provider: Mulai otorisasi resmi
  Provider-->>Member: Tampilkan persetujuan akses
  Member->>Provider: Setujui izin akses
  Provider-->>Svc: Authorization result / token
  Svc->>DB: Simpan koneksi dan token terenkripsi
  DB-->>Svc: Koneksi tersimpan
  Svc-->>UI: Status Connected
  UI-->>Member: Tampilkan status koneksi

  Svc->>Provider: Ambil/terima aktivitas baru
  Provider-->>Svc: Data aktivitas
  Svc->>Svc: Normalisasi dan validasi atribut
  Svc->>DB: Periksa external_activity_id / indikasi duplikasi
  alt Aktivitas belum tersimpan
    Svc->>DB: Simpan Activity baru
    DB-->>Svc: Aktivitas tersimpan
  else Aktivitas terindikasi duplikat
    Svc->>Svc: Lewati penyimpanan ulang
  end
  Svc-->>UI: Status sinkronisasi dan ringkasan hasil
```

---

## B.9 — Sequence Diagram SQ-03: Laporan Manual dan Validasi Coach

```mermaid
sequenceDiagram
  autonumber
  actor Member
  participant UI as Web UI
  participant Activity as Activity Service
  participant Storage as File Storage
  participant DB as Database
  actor Coach
  participant Notif as Notification Service

  Member->>UI: Isi metrik dan unggah bukti
  UI->>Activity: submitManualReport(data, evidence)
  Activity->>Activity: Validasi data dan tipe file
  Activity->>Storage: Simpan file bukti
  Storage-->>Activity: URI bukti
  Activity->>DB: Simpan laporan Pending dan metadata bukti
  DB-->>Activity: ID laporan
  Activity-->>UI: Status Pending
  UI-->>Member: Tampilkan konfirmasi laporan

  Coach->>UI: Buka antrean laporan Pending
  UI->>Activity: getReportDetail(id)
  Activity->>DB: Ambil laporan, bukti, dan hasil cek duplikasi
  DB-->>Activity: Detail laporan
  Activity-->>UI: Tampilkan detail untuk Coach
  Coach->>UI: Pilih Approved atau Rejected
  UI->>Activity: validateReport(id, decision, reason)
  alt Disetujui
    Activity->>DB: Update status Approved dan buat Activity source Manual
  else Ditolak
    Activity->>DB: Update status Rejected dan simpan alasan
  end
  Activity->>Notif: createValidationNotification()
  Notif-->>Member: Notifikasi hasil validasi
```

---

## B.9 — Sequence Diagram SQ-04: Pembuatan dan Pembagian Program

```mermaid
sequenceDiagram
  autonumber
  actor Coach
  participant UI as Web UI
  participant Program as Program Service
  participant DB as Database
  participant Notif as Notification Service
  actor Member

  Coach->>UI: Input detail program dan sesi
  UI->>Program: createProgram(data)
  Program->>DB: Simpan TrainingProgram dan TrainingSession
  DB-->>Program: ID program
  Program-->>UI: Konfirmasi program Draft

  Coach->>UI: Pilih Member dan tanggal mulai
  UI->>Program: assignProgram(programId, memberIds, startDate)
  Program->>DB: Simpan ProgramAssignment
  Program->>Program: Generate jadwal berdasarkan sesi dan tanggal mulai
  Program->>DB: Simpan TrainingSchedule
  DB-->>Program: Assignment dan jadwal tersimpan
  Program->>Notif: createProgramNotification(memberIds)
  Notif-->>Member: Notifikasi program baru

  Member->>UI: Buka program dan jadwal
  UI->>Program: getAssignedProgram(memberId)
  Program->>DB: Ambil assignment, program, dan jadwal
  DB-->>Program: Data program dan jadwal
  Program-->>UI: Tampilkan program dan jadwal
```

---

## B.9 — Sequence Diagram SQ-05: Monitoring dan Evaluasi Latihan

```mermaid
sequenceDiagram
  autonumber
  actor Coach
  participant UI as Web UI
  participant Monitor as Monitoring Service
  participant DB as Database
  actor Member
  participant Notif as Notification Service

  Coach->>UI: Pilih Member dan periode
  UI->>Monitor: getProgress(memberId, period)
  Monitor->>DB: Ambil Activity, Assignment, Schedule, dan Program
  DB-->>Monitor: Data latihan dan jadwal
  Monitor->>Monitor: Hitung ringkasan berdasarkan data tersedia
  Monitor-->>UI: Ringkasan progres
  UI-->>Coach: Tampilkan monitoring

  Coach->>UI: Isi catatan evaluasi
  UI->>Monitor: saveEvaluation(data)
  Monitor->>DB: Simpan ProgramEvaluation
  DB-->>Monitor: Konfirmasi tersimpan
  Monitor->>Notif: createEvaluationNotification(memberId)
  Notif-->>Member: Notifikasi evaluasi tersedia
```

---

## Catatan untuk Wireframe (B.10)

Wireframe adalah sketsa antarmuka, bukan diagram alur. Karena itu bagian WF-01 sampai WF-13 pada SRS disiapkan sebagai area kosong untuk gambar wireframe yang Anda buat sendiri. Kode Mermaid di atas tidak dimaksudkan menggantikan wireframe tersebut.
