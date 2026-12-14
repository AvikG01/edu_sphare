# EduFlow: Comprehensive Architecture & Operational Workflows

This document provides an exhaustive, separate breakdown of the **Frontend**, **Backend**, and **Database** workflows for the **EduFlow** online learning platform.

---

## 1. Frontend Architecture & Workflow

The EduFlow client is a Single Page Application (SPA) built using **React 18**, **TypeScript**, and **Vite**, styled with **Tailwind CSS** and **shadcn/ui** components.

### 1.1 Architecture & Component Hierarchy

```mermaid
flowchart TD
    IndexHTML["index.html"] --> Main["src/main.tsx"]
    Main --> App["src/App.tsx"]
    
    subgraph Providers["Global Provider Stack"]
        QCP["QueryClientProvider (TanStack Query)"]
        BR["BrowserRouter (React Router v6)"]
        TP["ThemeProvider (Dark / Light Mode)"]
        AP["AuthProvider (JWT & Session Context)"]
        TT["TooltipProvider & Toaster (Sonner)"]
    end
    
    App --> Providers
    Providers --> Layout["Application Shell (MainNav + main + Footer)"]
    Layout --> AIAssist["Floating AIAssistant Widget"]
    
    subgraph Routing["Route Management"]
        Public["Public Routes: /, /courses, /course-detail/:id, /verify-certificate"]
        AuthGuarded["Auth Routes: /signin, /signup (Guarded by AuthRoute)"]
        StudentProt["Student Protected: /dashboard/student, /profile/student, /certificates, /settings"]
        AdminProt["Admin Protected: /dashboard/admin, /admin/certificates, /admin/students/:id"]
    end
    
    Layout --> Routing
```

### 1.2 Frontend State & Lifecycle Management

1. **Application Bootstrapping**:
   - `main.tsx` mounts `<App />` into `#root`.
   - `ThemeProvider` reads the persisted theme from `localStorage` (`eduflow-theme`) and updates the HTML document root class (`light` or `dark`).
   - `AuthProvider` inspects `localStorage` for `eduflow-token`, `eduflow-user`, and `eduflow-token-expiry`. If a valid token exists, it sets default Axios authorization headers: `Authorization: Bearer <token>`. If expired, it flushes local credentials.
2. **Data Fetching & API Communication**:
   - Centralized Axios client located in [`client/src/lib/api.ts`](file:///D:/PROJECT_S/EduFlow/eduflow/client/src/lib/api.ts).
   - Development requests go through Vite's reverse proxy (`/api` &rarr; `http://localhost:5000/api`).
   - In production builds, relative paths (`/api`) route through the Express reverse-proxy.
   - **Interceptors**:
     - *Request Interceptor*: Dynamically attaches the current JWT token.
     - *Response Interceptor*: Intercepts `401 Unauthorized` responses and redirects to `/signin` with toast alerts.

### 1.3 Key User Workflows (Frontend)

#### A. Authentication Workflow
```mermaid
sequenceDiagram
    actor User
    participant View as SignInPage / SignUpPage
    participant AuthContext as AuthProvider
    participant API as Axios Client (/api/auth)
    participant Storage as Browser LocalStorage

    User->>View: Enters credentials (Email + Password)
    View->>AuthContext: login(email, password, rememberMe)
    AuthContext->>API: POST /api/auth/login
    API-->>AuthContext: Return { token, user }
    AuthContext->>Storage: Store eduflow-token & eduflow-user
    alt rememberMe == true
        AuthContext->>Storage: Store eduflow-token-expiry (+30 days)
    end
    AuthContext->>View: Update state: isAuthenticated = true, role
    View-->>User: Redirect to /dashboard/admin OR /dashboard/student
```

#### B. Course Enrollment & Learning Flow
```mermaid
sequenceDiagram
    actor Student
    participant Courses as CoursesPage
    participant Detail as CourseDetailPage
    participant API as Axios Client (/api/courses)
    participant Viewer as VideoPlayer & Quiz UI

    Student->>Courses: Browses/filters catalog
    Courses->>API: GET /api/courses?page=1&category=...
    API-->>Courses: Course list + pagination
    Student->>Detail: Clicks course card
    Detail->>API: GET /api/courses/:id
    API-->>Detail: Detailed syllabus, modules & lessons
    Student->>Detail: Clicks "Enroll Now"
    Detail->>API: POST /api/courses/enroll/:id
    API-->>Detail: Enrollment confirmed
    Detail->>Viewer: Opens interactive lesson player
    Student->>Viewer: Completes lesson or submits quiz
    Viewer->>API: PUT /api/courses/progress/:id
    API-->>Viewer: Updated progress percentage (e.g. 100%)
    opt Progress reaches 100%
        Viewer->>API: PUT /api/courses/complete/:id
        API-->>Viewer: Certificate issued notification
    end
```

---

## 2. Backend Architecture & Workflow

The backend is built with **Node.js** and **Express**, adhering to RESTful conventions with modular route handlers, JWT authentication, and file processing utilities.

### 2.1 Backend Pipeline & Middleware Stack

```mermaid
flowchart TD
    ClientReq["Incoming HTTP Request"] --> EnvInit["Dotenv (.env load)"]
    EnvInit --> Parser["Express Body Parsers (json, urlencoded limit: 50mb)"]
    Parser --> CORS["CORS Middleware (Allowed origins: 8080, 5173, production)"]
    
    CORS --> RouterDispatch{Route Dispatcher}
    
    RouterDispatch --> AuthR["/api/auth (Login, Register, Google OAuth)"]
    RouterDispatch --> CourseR["/api/courses (Catalog, CRUD, Enrollment, Progress)"]
    RouterDispatch --> UserR["/api/users (Profile, Avatars, Dashboard Stats)"]
    RouterDispatch --> CertR["/api/certificates (Generation, Public Verification)"]
    RouterDispatch --> CatR["/api/categories (Taxonomy & Organization)"]
    RouterDispatch --> AIR["/api/ai (Contextual Chat Support)"]
    RouterDispatch --> TestR["/api/test (Diagnostics)"]

    subgraph SecurityMiddleware["Security & RBAC Middleware"]
        AuthMW["authenticate: Verifies Bearer JWT token"]
        AdminMW["isAdmin: Validates req.user.role === 'admin'"]
    end

    CourseR -.-> AuthMW
    UserR -.-> AuthMW
    CertR -.-> AuthMW
    AuthMW -.-> AdminMW
```

### 2.2 Core Backend Subsystems

1. **Authentication Controller ([`server/src/routes/auth.js`](file:///D:/PROJECT_S/EduFlow/eduflow/server/src/routes/auth.js))**:
   - `POST /api/auth/register`: Express-validator checks email format and password strength &rarr; bcrypt generates salt and hashes password &rarr; saves `User` document &rarr; signs JWT (`expiresIn: 7d`).
   - `POST /api/auth/login`: Validates user existence &rarr; bcrypt compares hashes &rarr; signs JWT with payload `{ id, email, role }`.
   - `POST /api/auth/google`: Accepts Firebase ID token &rarr; verifies with Firebase Admin SDK &rarr; links or creates user document &rarr; issues EduFlow JWT.
2. **Course Engine ([`server/src/routes/courses.js`](file:///D:/PROJECT_S/EduFlow/eduflow/server/src/routes/courses.js))**:
   - Manages courses with hierarchical data structure (`Course` &rarr; `Modules` &rarr; `Lessons`).
   - Handles student enrollment, lesson completion tracking, and quiz score evaluation.
   - Calculates progress percentage dynamically:
     $$\text{Progress} = \left(\frac{\text{Completed Lessons}}{\text{Total Course Lessons}}\right) \times 100$$
3. **Certificate Generation Subsystem ([`server/src/utils/certificateGenerator.js`](file:///D:/PROJECT_S/EduFlow/eduflow/server/src/utils/certificateGenerator.js))**:
   - Employs **PDFKit** to dynamically draw professional certificate documents.
   - Generates unique verification IDs (e.g., `CERT-XXXX-XXXX`), embeds verification links, applies stylized borders, student names, and course metadata.
4. **Resilient MongoDB Startup Engine ([`server/src/index.js`](file:///D:/PROJECT_S/EduFlow/eduflow/server/src/index.js))**:
   - Tries connecting to primary `MONGODB_URI`.
   - If unavailable during development, spins up an isolated **MongoMemoryServer** instance.
   - Automatically executes [`autoSeed.js`](file:///D:/PROJECT_S/EduFlow/eduflow/server/src/seeders/autoSeed.js) to populate system categories, default administrator (`admin@eduflow.com`), and rich sample courses.

---

## 3. Database Architecture & Workflow

EduFlow uses **MongoDB** managed through **Mongoose ODM**. The database schema is optimized for both document-level embedding (modules, lessons, quiz attempts) and relational referencing (user enrollments, categories, certificates).

### 3.1 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ ENROLLED_COURSE : contains
    USER ||--o{ CERTIFICATE : owns
    COURSE ||--o{ MODULE : embeds
    MODULE ||--o{ LESSON : embeds
    COURSE }o--|| CATEGORY : belongs_to
    COURSE ||--o{ CERTIFICATE : generates
    USER ||--o{ COURSE : instructs

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role "admin | student | instructor"
        string authProvider "email | google"
        string photoURL
        string bio
        string location
        boolean isVerified
        date createdAt
        date updatedAt
    }

    ENROLLED_COURSE {
        ObjectId courseId FK
        number progress
        date enrollment_date
        date lastAccessed
        string_array completedLessons
        ObjectId_array completedModules
        quiz_result_array quizResults
    }

    COURSE {
        ObjectId _id PK
        string title
        string description
        string thumbnail
        ObjectId instructor FK
        string level "Beginner | Intermediate | Advanced"
        string duration
        string status "Draft | Under Review | Published"
        ObjectId categoryId FK
        number studentsCount
        object rating
        date createdAt
    }

    MODULE {
        string title
        string description
        number order
    }

    LESSON {
        string title
        string type "video | quiz | text | assignment"
        string content
        number duration
        string videoUrl
        question_array questions
        number order
    }

    CATEGORY {
        ObjectId _id PK
        string name UK
        string slug UK
        string description
        string icon
        boolean featured
        number order
        number coursesCount
    }

    CERTIFICATE {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId courseId FK
        string userName
        string courseName
        string certificateId UK
        date issueDate
        string certificateUrl
        string verificationLink
    }
```

### 3.2 Data Operations & Workflows

1. **Course Creation & Publishing**:
   - Instructor/Admin submits course metadata along with embedded modules and lessons.
   - Category's `coursesCount` is incremented.
   - Slugs and category associations are verified before persistence.
2. **Student Progress Updates**:
   - When a student finishes a lesson:
     ```javascript
     // Push to user's completedLessons array without duplicates
     await User.updateOne(
       { _id: userId, "enrolledCourses.courseId": courseId },
       { 
         $addToSet: { "enrolledCourses.$.completedLessons": lessonId },
         $set: { "enrolledCourses.$.progress": calculatedProgress, "enrolledCourses.$.lastAccessed": new Date() }
       }
     );
     ```
3. **Certificate Issuance & Verification**:
   - Course completion triggers a write to the `Certificate` collection with a unique `certificateId`.
   - The certificate summary is also appended to the user's `certificates` array in their `User` document for fast lookup.
   - Public verification queries [`/api/certificates/verify/:certificateId`](file:///D:/PROJECT_S/EduFlow/eduflow/server/src/routes/certificates.js) which performs indexed read operations without requiring student authentication.

---

## 4. End-to-End System Interplay

```mermaid
sequenceDiagram
    autonumber
    actor Client as Browser (React 18 / Vite)
    participant Server as Express Server (Port 5000)
    participant DB as MongoDB (Mongoose ODM)

    Note over Client, DB: Step 1: Authentication
    Client->>Server: POST /api/auth/login { email, password }
    Server->>DB: User.findOne({ email })
    DB-->>Server: User record + password hash
    Server->>Server: bcrypt.compare() & jwt.sign()
    Server-->>Client: 200 OK { token, user }

    Note over Client, DB: Step 2: Course Exploration
    Client->>Server: GET /api/courses (with Bearer Token)
    Server->>DB: Course.find({ status: 'Published' }).populate('categoryId')
    DB-->>Server: Array of Course documents
    Server-->>Client: 200 OK { courses, totalCount, totalPages }

    Note over Client, DB: Step 3: Interactive Learning & Progression
    Client->>Server: PUT /api/courses/progress/:id { lessonId }
    Server->>DB: Update User enrolledCourses progress
    DB-->>Server: Updated document
    Server-->>Client: 200 OK { progress: 100 }

    Note over Client, DB: Step 4: Certificate Generation & Verification
    Client->>Server: PUT /api/courses/complete/:id
    Server->>DB: Certificate.create({ certificateId, userId, courseId })
    DB-->>Server: Saved Certificate
    Server-->>Client: 200 OK { certificate }
```
