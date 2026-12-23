# B.9 — Entity Relationship Diagram / ERD (`B.7` pada SRS v1.3)

- **Kode Diagram:** `B.9` (`B.7 ERD Overview`)
- **Judul:** Entity Relationship Diagram (19 Entitas) Fair Running Club Management System (SRS v1.5)
- **Tujuan:** Menunjukkan struktur entitas konseptual/logis, primary key (`PK`), foreign key (`FK`), unique key (`UK`), dan kardinalitas relasi sistem.
- **Perbaikan dari v1.2:**
  - **`INK-02`:** Menambahkan entitas **`TEMPLATE_SESSIONS`** (`1 : 1..*` dari `PROGRAM_TEMPLATES`) agar template program dapat menyimpan daftar sesi latihan.
  - **`INK-03`:** Menambahkan **`source_report_id` (FK, UK, nullable)** pada `ACTIVITIES` untuk merealisasikan relasi `0..1 : 0..1` dari `MANUAL_TRAINING_REPORTS`.
  - **`INK-04`:** Memisahkan komentar domain `status` pada `TRAINING_PROGRAMS`, `PROGRAM_ASSIGNMENTS`, dan `TRAINING_SCHEDULES`.
  - Menambahkan atribut audit *flag* pada `ACTIVITIES` (`review_flag`, `flag_reason`, `flagged_by`, `flagged_at`) serta `category_assigned_by/at` pada `MEMBER_PROFILES`.

```mermaid
erDiagram
    USERS ||--o| MEMBER_PROFILES : "memiliki (Member)"
    MEMBERSHIP_PACKAGES o|--o{ MEMBER_PROFILES : "dipilih member"
    MEMBERSHIP_PACKAGES o|--o{ REGISTRATIONS : "dipilih saat daftar"
    MEMBERSHIP_PACKAGES ||--o{ PAYMENT_TRANSACTIONS : "ditagihkan"
    USERS ||--o{ PAYMENT_TRANSACTIONS : "membayar"
    REGISTRATIONS o|--o{ PAYMENT_TRANSACTIONS : "terkait tagihan"
    USERS ||--o{ REGISTRATIONS : "mengajukan"
    USERS ||--o{ REGISTRATIONS : "meninjau (Coach)"
    USERS ||--o{ SPORTWATCH_CONNECTIONS : "menghubungkan"
    USERS ||--o{ ACTIVITIES : "memiliki"
    SPORTWATCH_CONNECTIONS o|--o{ ACTIVITIES : "menghasilkan"
    USERS ||--o{ MANUAL_TRAINING_REPORTS : "mengirim"
    MANUAL_TRAINING_REPORTS ||--|{ ACTIVITY_EVIDENCE : "memiliki bukti"
    MANUAL_TRAINING_REPORTS o|--o| ACTIVITIES : "membentuk saat Approved"
    USERS ||--o{ PROGRAM_TEMPLATES : "membuat template (Coach)"
    PROGRAM_TEMPLATES ||--|{ TEMPLATE_SESSIONS : "memiliki sesi template"
    PROGRAM_TEMPLATES o|--o{ TRAINING_PROGRAMS : "menjadi dasar"
    USERS ||--o{ TRAINING_PROGRAMS : "membuat program (Coach)"
    TRAINING_PROGRAMS ||--|{ TRAINING_SESSIONS : "memiliki sesi"
    TRAINING_PROGRAMS ||--o{ PROGRAM_ASSIGNMENTS : "ditugaskan"
    USERS ||--o{ PROGRAM_ASSIGNMENTS : "menerima (Member)"
    PROGRAM_ASSIGNMENTS ||--o{ TRAINING_SCHEDULES : "membentuk jadwal"
    TRAINING_SESSIONS ||--o{ TRAINING_SCHEDULES : "direalisasikan"
    ACTIVITIES o|--o| TRAINING_SCHEDULES : "menyelesaikan"
    USERS ||--o{ PROGRAM_EVALUATIONS : "sebagai member"
    USERS ||--o{ PROGRAM_EVALUATIONS : "sebagai coach"
    TRAINING_PROGRAMS o|--o{ PROGRAM_EVALUATIONS : "terkait program"
    USERS ||--o{ NOTIFICATIONS : "menerima"
    USERS ||--o{ PASSWORD_RESET_TOKENS : "memiliki token reset"
    USERS o|--o{ EXTERNAL_NOTIFICATION_LOGS : "menerima log Email/WA"

    USERS {
      bigint id PK
      string name
      string email UK
      string password_hash
      string role "Coach | Member"
      string account_status "Pending | Active | Inactive | Rejected"
      datetime created_at
      datetime updated_at
    }
    MEMBERSHIP_PACKAGES {
      bigint id PK
      string code UK
      string category "Atlet | PrivateRunners | Casis"
      string name
      int price_idr
      string billing_type "Monthly | UntilTest"
      string training_mode
      string frequency_note
      boolean is_active
    }
    MEMBER_PROFILES {
      bigint id PK
      bigint user_id FK,UK
      string category "Atlet | PrivateRunners | Casis"
      bigint package_id FK "nullable"
      datetime package_expires_at "nullable"
      string phone
      date birth_date
      string gender
      bigint category_assigned_by FK
      datetime category_assigned_at
    }
    REGISTRATIONS {
      bigint id PK
      bigint user_id FK
      string requested_category "Atlet | PrivateRunners | Casis"
      bigint package_id FK "nullable"
      string status "Pending | Approved | Rejected"
      datetime submitted_at
      bigint reviewed_by FK
      datetime reviewed_at
      text rejection_reason
    }
    PAYMENT_TRANSACTIONS {
      bigint id PK
      string order_id UK
      bigint user_id FK
      bigint registration_id FK "nullable"
      bigint package_id FK
      int gross_amount
      string status "Pending | Paid | Failed | Expired | Cancelled"
      boolean is_renewal
      string invoice_number UK "nullable"
      string provider "Midtrans"
      boolean is_simulation
      string payment_type "nullable"
      string transaction_id "nullable"
      string midtrans_status "nullable"
      datetime paid_at "nullable"
    }
    SPORTWATCH_CONNECTIONS {
      bigint id PK
      bigint user_id FK
      string provider "Garmin | COROS | IntervalsIcu | Strava"
      string provider_user_id
      text access_token_encrypted
      text refresh_token_encrypted
      datetime token_expiry
      string status "Connected | Disconnected | Error"
      datetime last_sync_at
    }
    ACTIVITIES {
      bigint id PK
      bigint user_id FK
      bigint connection_id FK "nullable"
      bigint source_report_id FK,UK "nullable"
      string source "Garmin | COROS | IntervalsIcu | Strava | WatchFile | Manual"
      string external_activity_id "nullable"
      datetime activity_date
      string activity_type
      decimal distance "nullable"
      int duration "nullable"
      int moving_time "nullable"
      decimal average_pace "nullable"
      int average_heart_rate "nullable"
      int cadence "nullable"
      decimal elevation_gain "nullable"
      int calories "nullable"
      string review_flag "Imported | Flagged | ManualApproved"
      text flag_reason "nullable"
      bigint flagged_by FK "nullable"
      datetime flagged_at "nullable"
    }
    MANUAL_TRAINING_REPORTS {
      bigint id PK
      bigint user_id FK
      datetime activity_date
      string activity_type
      decimal distance "nullable"
      int duration "nullable"
      int moving_time "nullable"
      decimal average_pace "nullable"
      int average_heart_rate "nullable"
      int cadence "nullable"
      decimal elevation_gain "nullable"
      int calories "nullable"
      string status "Pending | Approved | Rejected"
      bigint reviewed_by FK "nullable"
      datetime reviewed_at "nullable"
      text rejection_reason "nullable"
    }
    ACTIVITY_EVIDENCE {
      bigint id PK
      bigint report_id FK
      string storage_key
      string file_name
      string mime_type
      int file_size
      datetime uploaded_at
    }
    PROGRAM_TEMPLATES {
      bigint id PK
      bigint coach_id FK
      string name
      text description
      datetime created_at
      datetime updated_at
    }
    TEMPLATE_SESSIONS {
      bigint id PK
      bigint template_id FK
      int day_number
      string workout_type
      text description
      decimal target_distance "nullable"
      int target_duration "nullable"
      decimal target_pace "nullable"
    }
    TRAINING_PROGRAMS {
      bigint id PK
      bigint coach_id FK
      bigint template_id FK "nullable"
      string name
      string goal
      text description
      string status "Draft | Active | Archived"
      datetime created_at
      datetime updated_at
    }
    TRAINING_SESSIONS {
      bigint id PK
      bigint program_id FK
      int day_number
      string workout_type
      text description
      decimal target_distance "nullable"
      int target_duration "nullable"
      decimal target_pace "nullable"
      text notes "nullable"
    }
    PROGRAM_ASSIGNMENTS {
      bigint id PK
      bigint program_id FK
      bigint member_id FK
      bigint assigned_by FK
      date start_date
      date end_date "nullable"
      string status "Active | Paused | Completed | Cancelled"
      datetime assigned_at
    }
    TRAINING_SCHEDULES {
      bigint id PK
      bigint assignment_id FK
      bigint session_id FK
      date scheduled_date
      string status "Scheduled | Completed | Missed | Skipped"
      bigint completion_activity_id FK "nullable"
      text notes "nullable"
    }
    PROGRAM_EVALUATIONS {
      bigint id PK
      bigint member_id FK
      bigint coach_id FK
      bigint program_id FK "nullable"
      date evaluation_date
      string summary
      text notes
      datetime created_at
    }
    NOTIFICATIONS {
      bigint id PK
      bigint user_id FK
      string type
      string title
      text message
      string related_entity_type "nullable"
      bigint related_entity_id "nullable"
      boolean is_read
      datetime created_at
    }
    PASSWORD_RESET_TOKENS {
      bigint id PK
      bigint user_id FK
      string token_hash UK
      datetime expires_at
      datetime used_at "nullable"
      datetime created_at
    }
    EXTERNAL_NOTIFICATION_LOGS {
      bigint id PK
      bigint user_id FK "nullable"
      string channel "email | whatsapp"
      string recipient
      string event_type
      string subject "nullable"
      text message
      string status "sent | skipped_unconfigured | failed"
      string provider
      text error_detail "nullable"
      datetime created_at
    }
```
