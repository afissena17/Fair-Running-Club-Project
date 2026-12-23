# B.10 — Class Diagram Layered: Boundary, Control, Entity (`B.8` pada SRS v1.3)

- **Kode Diagram:** `B.10` (`B.8 Class Diagram`)
- **Judul:** Class Diagram Layered (Boundary, Control, Entity) — Fair Running Club Management System
- **Tujuan:** Memodelkan pemisahan tanggung jawab berlapis antara antarmuka/endpoint (`<<boundary>>`), layanan logika bisnis (`<<control>>`), dan entitas domain (`<<entity>>`).
- **Perbaikan dari v1.2:**
  - **`INK-01`:** Menambahkan lapisan **`<<boundary>>`** yang sebelumnya hilang (4 kelas Boundary utama).
  - **`INK-02` & `INK-03`:** Menambahkan **`TemplateSession`** serta atribut **`sourceReportId`** & **`flagReason`** pada `Activity`.

```mermaid
classDiagram
  direction TB

  namespace BoundaryLayer {
    class AuthPageUI {
      <<boundary>>
      +showRegisterForm()
      +submitRegistration()
      +submitLogin()
      +requestLogout()
    }
    class MemberPortalUI {
      <<boundary>>
      +showDashboard()
      +showProfileForm()
      +showSportwatchPanel()
      +submitManualReport()
      +showActivityHistory()
      +showProgramSchedule()
      +showNotifications()
    }
    class CoachDashboardUI {
      <<boundary>>
      +showSummary()
      +reviewRegistrations()
      +manageMembers()
      +validateManualReports()
      +manageProgramsAndTemplates()
      +assignProgram()
      +showMonitoringAndEvaluation()
    }
    class MidtransWebhookEndpoint {
      <<boundary>>
      +handleNotification()
      +syncPaymentStatus()
    }
    class SportwatchAdapterEndpoint {
      <<boundary>>
      +handleOAuthCallback()
      +receiveWebhookPayload()
      +triggerManualSync()
    }
  }

  namespace ControlLayer {
    class AuthService {
      <<control>>
      +register()
      +login()
      +logout()
      +validateSession()
      +authorizeRole()
    }
    class MemberService {
      <<control>>
      +approveRegistration()
      +rejectRegistration()
      +assignCategory()
      +updateProfile()
      +updateAccountStatus()
    }
    class PaymentService {
      <<control>>
      +listActivePackages()
      +createSnapTransaction()
      +verifySignatureSha512()
      +handleWebhook()
      +activatePaidMember()
      +listPaymentsForCoach()
    }
    class SportwatchService {
      <<control>>
      +connectProvider()
      +syncActivities()
      +detectDuplicate()
      +disconnectProvider()
    }
    class ActivityService {
      <<control>>
      +submitManualReport()
      +uploadEvidence()
      +checkManualDuplicate()
      +validateReport()
      +flagActivity()
      +getAuthorizedHistory()
    }
    class ProgramService {
      <<control>>
      +createTemplate()
      +createProgram()
      +customizeProgram()
      +assignProgram()
      +generateSchedule()
      +updateProgramStatus()
    }
    class MonitoringService {
      <<control>>
      +getMemberProgress()
      +getCoachSummary()
      +saveEvaluation()
      +getProgramHistory()
    }
    class NotificationService {
      <<control>>
      +createNotification()
      +getUserNotifications()
      +markAsRead()
    }
  }

  namespace EntityLayer {
    class User {
      <<entity>>
      +bigint id
      +string name
      +string email
      +string role
      +string accountStatus
    }
    class MembershipPackage {
      <<entity>>
      +bigint id
      +string code
      +string category
      +int priceIdr
      +string billingType
    }
    class PaymentTransaction {
      <<entity>>
      +bigint id
      +string orderId
      +int grossAmount
      +string status
      +string midtransStatus
    }
    class MemberProfile {
      <<entity>>
      +bigint id
      +bigint userId
      +string category
      +bigint packageId
      +string phone
    }
    class Registration {
      <<entity>>
      +bigint id
      +bigint userId
      +string status
      +bigint reviewedBy
    }
    class SportwatchConnection {
      <<entity>>
      +bigint id
      +string provider
      +string status
      +datetime lastSyncAt
    }
    class Activity {
      <<entity>>
      +bigint id
      +bigint sourceReportId
      +string source
      +string externalActivityId
      +datetime activityDate
      +string reviewFlag
      +string flagReason
    }
    class ManualTrainingReport {
      <<entity>>
      +bigint id
      +string status
      +bigint reviewedBy
    }
    class ActivityEvidence {
      <<entity>>
      +bigint id
      +string storageKey
      +string mimeType
      +int fileSize
    }
    class ProgramTemplate {
      <<entity>>
      +bigint id
      +string name
    }
    class TemplateSession {
      <<entity>>
      +bigint id
      +int dayNumber
      +string workoutType
    }
    class TrainingProgram {
      <<entity>>
      +bigint id
      +string name
      +string status
    }
    class TrainingSession {
      <<entity>>
      +bigint id
      +int dayNumber
      +string workoutType
    }
    class ProgramAssignment {
      <<entity>>
      +bigint id
      +date startDate
      +string status
    }
    class TrainingSchedule {
      <<entity>>
      +bigint id
      +date scheduledDate
      +string status
    }
    class ProgramEvaluation {
      <<entity>>
      +bigint id
      +date evaluationDate
      +string summary
    }
    class Notification {
      <<entity>>
      +bigint id
      +string type
      +boolean isRead
    }
  }

  AuthPageUI ..> AuthService
  MemberPortalUI ..> MemberService
  MemberPortalUI ..> SportwatchService
  MemberPortalUI ..> ActivityService
  MemberPortalUI ..> ProgramService
  MemberPortalUI ..> NotificationService
  CoachDashboardUI ..> MemberService
  CoachDashboardUI ..> ActivityService
  CoachDashboardUI ..> ProgramService
  CoachDashboardUI ..> MonitoringService
  CoachDashboardUI ..> NotificationService
  MidtransWebhookEndpoint ..> PaymentService
  AuthService ..> PaymentService
  PaymentService ..> MembershipPackage
  PaymentService ..> PaymentTransaction
  PaymentService ..> User
  PaymentService ..> Registration
  PaymentService ..> NotificationService
  SportwatchAdapterEndpoint ..> SportwatchService

  AuthService ..> User
  AuthService ..> Registration
  MemberService ..> MemberProfile
  MemberService ..> Registration
  MemberService ..> NotificationService
  SportwatchService ..> SportwatchConnection
  SportwatchService ..> Activity
  SportwatchService ..> NotificationService
  ActivityService ..> ManualTrainingReport
  ActivityService ..> ActivityEvidence
  ActivityService ..> Activity
  ActivityService ..> NotificationService
  ProgramService ..> ProgramTemplate
  ProgramService ..> TemplateSession
  ProgramService ..> TrainingProgram
  ProgramService ..> TrainingSession
  ProgramService ..> ProgramAssignment
  ProgramService ..> TrainingSchedule
  ProgramService ..> NotificationService
  MonitoringService ..> Activity
  MonitoringService ..> TrainingSchedule
  MonitoringService ..> ProgramEvaluation
  NotificationService ..> Notification

  User "1" --> "0..1" MemberProfile
  User "1" --> "0..*" Registration
  User "1" --> "0..*" SportwatchConnection
  User "1" --> "0..*" Activity
  User "1" --> "0..*" ManualTrainingReport
  ManualTrainingReport "1" --> "1..*" ActivityEvidence
  ManualTrainingReport "0..1" --> "0..1" Activity
  ProgramTemplate "1" --> "1..*" TemplateSession
  ProgramTemplate "0..1" --> "0..*" TrainingProgram
  TrainingProgram "1" --> "1..*" TrainingSession
  TrainingProgram "1" --> "0..*" ProgramAssignment
  ProgramAssignment "1" --> "0..*" TrainingSchedule
  TrainingSession "1" --> "0..*" TrainingSchedule
```
