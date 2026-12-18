# CloudPath

CloudPath is a certification-independent learning workspace. The V1 app implements onboarding, certification selection, goal tracking, a dated study roadmap, study time logging, calendar deadlines, and a progress dashboard. The original product blueprint follows.

## MongoDB Atlas

Set the server-only `MONGODB_URI` in `.env.local`. The database defaults to `cloudpath` and can be selected with `MONGODB_DB`. Restart the server after changing configuration. Use a transaction-capable Atlas cluster. CloudPath creates indexes and uses the `records`, `attempts` and `profiles` collections. With MongoDB enabled, the local demo keeps its browser-specific identity and imports the existing local profile on the first authenticated visit. Supabase Auth users can import an existing Supabase profile on their first MongoDB visit.

For an existing embedded PGlite installation, stop the app and run `node --env-file=.env.local scripts/migrate-mongo.mjs` before the first MongoDB launch. The script copies missing records and attempts by ID, compares their contents, and reports conflicts without overwriting existing documents. The PostgreSQL configuration below applies when MONGODB_URI is unset.

## V3 guided certification

Open [/career-path](http://localhost:3100/career-path) or [/certifications/clf-c02](http://localhost:3100/certifications/clf-c02). Enrollment switches the active path and sets a two-hour study goal. The roadmap previews changes before applying them. Practice percentages and CloudPath readiness are internal study indicators.

Local PGlite applies the additive V3 indexes automatically. On hosted PostgreSQL apply [supabase/v3.sql](supabase/v3.sql) after V2. The first authenticated V3 request installs the curriculum transactionally per catalog. Installation markers protect administrator edits. Existing catalogs receive future content edits through the admin screens. Learner plans, checklists and review intervals use the existing profile. Attempts and personal records continue to use the V2 tables.

Catmate offers help in daily theory, labs, assignments and assessment preparation, plus explanations after grading. Activity requests include the relevant lesson, activity text and question. Only “Review my draft” includes the assignment response. Evidence files are excluded. Check AI suggestions against the lesson.

On the configured Mac, run `npm run tutor` in a separate terminal when restarting the local tutor. The launcher uses a local llama.cpp b13465 server and Qwen2.5 1.5B Instruct Q4_K_M at `~/.local/share/cloudpath-tutor` (server binary in `llama-b13465/`, model named `tutor.gguf`, matching private token in `key`). The server listens on loopback port 8137. Its local endpoint is `http://127.0.0.1:8137/v1/chat/completions` with model alias `cloudpath`. Model files and credentials are outside the repository.

The tutor searches the installed lessons locally by default. For generated answers, set server-only TUTOR_URL to a trusted chat completions endpoint, TUTOR_MODEL and TUTOR_KEY. A submitted request then sends the question, selected lessons, progress and recent missed-answer explanations to that provider. Demo mode requires DEMO_SECRET (random server secret) and DEMO_LOGIN_HASH (SHA-256 hex digest of username followed by a colon and password).

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000 for the learner workspace or http://localhost:3000/welcome for the landing page. Without Supabase configuration, the app opens a sample learner workspace and saves changes in that browser.

To enable accounts and save each learner’s progress in Supabase, apply [supabase/schema.sql](supabase/schema.sql) to a Supabase project. Copy [.env.example](.env.example) to `.env.local` and set the project URL and publishable key. In Supabase Auth, set the site URL and allow the app’s `/onboarding` and `/reset-password` redirect URLs for each environment. Restart Next.js after setting the variables.

Run `npm run build` to build and type-check the app for production. CLF-C02 ships with published study content.

## V2 learning management

Open [/admin](http://localhost:3000/admin) to manage content. Local demo mode runs one embedded PostgreSQL instance in `.cloudpath/` and uses an HTTP-only browser cookie to identify each isolated demo workspace. Each local demo has administrator access. Run one Next.js process per data directory. V1 demo preferences and goals still use local storage.

For hosted use, apply [supabase/v2.sql](supabase/v2.sql) alongside the existing schema. Set the server-only `DATABASE_URL` to the project's PostgreSQL connection string and `CLOUDPATH_ADMIN_IDS` to comma-separated Supabase user UUIDs. These bootstrap administrators keep access regardless of their listed role. Users appear in the V2 directory after opening their workspace. Permissions in this directory apply to the V2 API. Supabase Auth manages account lifecycle.

The private cloudpath schema stores typed content and personal records in records, with answer snapshots and grading in attempts. Evidence is embedded in personal progress records up to 2 MB per upload. Open attempts use server deadlines and finalize on submission or the first API request after expiration.

Publish a certification, then modules, roadmap days and lessons. Publish questions before linking them to assessments or mock exams. A scenario uses one selected answer. Short answers and commands appear under Admin Portal → Grading. Study notes support Markdown formatting and live preview. Global settings publish dashboard announcements.

---

Understood. We will approach this as a proper software product. **First, we will finalize the application structure, pages, features, user flow and development phases.** We will not create certification content, daily lessons or question banks yet.

# **CloudPath – Product Blueprint**

## **1. Application page structure**

I recommend dividing the portal into three sections: public pages, learner pages and admin pages.

## **CloudPath**

**Public pages**

4 pages

Landing page

Login

Register

Forgot password

**Learner portal**

16 pages

Dashboard

My Goals

Certifications

Learning Roadmap

Daily Learning

Assessments

Mock Exams

Hands-on Labs

Projects

Revision Center

Notes & Bookmarks

Calendar

Analytics

AI Learning Assistant

Resource Library

Profile & Settings

**Admin portal**

8 pages

Admin Dashboard

Certification Management

Roadmap Management

Content Management

Question Bank Management

Lab & Project Management

User Management

Application Settings

## **2. Learner pages and their responsibilities**

These are the main pages we need to design.

| No. | Page                  | Purpose                                  | Priority |
| --- | --------------------- | ---------------------------------------- | -------- |
| 1   | Dashboard             | Central overview of learning activities  | P0       |
| 2   | My Goals              | Create and track personal learning goals | P0       |
| 3   | Certifications        | Select and manage certification paths    | P0       |
| 4   | Learning Roadmap      | View structured learning journey         | P0       |
| 5   | Daily Learning        | Access and complete daily lessons        | P0       |
| 6   | Assessments           | Evaluate topic-level understanding       | P0       |
| 7   | Mock Exams            | Simulate certification examinations      | P1       |
| 8   | Hands-on Labs         | Track practical learning                 | P1       |
| 9   | Projects              | Build and track portfolio projects       | P1       |
| 10  | Revision Center       | Review weak topics and mistakes          | P1       |
| 11  | Notes & Bookmarks     | Manage personal learning materials       | P1       |
| 12  | Calendar              | Manage study schedules and exam dates    | P1       |
| 13  | Analytics             | Analyze learning performance             | P1       |
| 14  | AI Learning Assistant | Personalized learning support            | P2       |
| 15  | Resource Library      | Centralized learning resources           | P2       |
| 16  | Profile & Settings    | Manage account and preferences           | P0       |

P0 — Essential · P1 — Important · P2 — Advanced

## **3. Application layout**

We should finalize a common layout before developing individual pages.

Proposed desktop wireframe — reusable sidebar, header, navigation and content area.

The layout will support responsive mobile design, collapsible sidebar, global search, notifications, breadcrumbs, dark/light mode and reusable UI components.

## **4. User journey**

This is how the pages should connect with one another.

**Register / Login**

Authentication

**User Onboarding**

Skill level, interests and available study time

**Select Certification Path**

Choose learning objectives

**Set Goals**

Target dates and daily commitment

**Generate Learning Roadmap**

Personalized learning schedule

**Dashboard**

Central learning workspace

Daily Learning

Assessments

Practical Labs

**Progress & Performance Analytics**

**Revision & Exam Readiness**

**Certification Completion**

## **5. Product development phases**

We will follow a phase-by-phase approach instead of developing everything at once.

## **Development master checklist**

0 of 63 tasks completed

# **0%**

01Product planningRequirements and product scope0/6

Finalize product requirements

Finalize page list

Define user roles and permissions

Define user journeys

Prioritize features

Finalize MVP scope

02UI/UX designDesign before implementation0/6

03Technical foundationSet up the full stack architecture0/6

04Core learner portalBuild essential functional pages0/7

05Assessment engineBuild the evaluation system0/6

06Practical learningBuild productivity and practice modules0/6

07Admin portalEnable management without code changes0/7

08Analytics and AIAdd intelligent learning features0/6

09Content developmentPopulate the completed application0/6

10Testing and deploymentPrepare for production0/7

## **6. Release planning**

We should divide the application into four major releases.

## **V1**

**Minimum Viable Product (MVP)**

Phases 1–4

Authentication, dashboard, goals, certifications, roadmap, daily learning structure and progress tracking.

## **V2**

**Complete Learning Management System**

Phases 5–7

Assessments, mock exams, labs, projects, productivity tools and admin portal.

## **V3**

**Intelligent Learning Platform**

Phase 8

AI assistant, adaptive learning, analytics and automated recommendations.

## **V4**

**Production-ready Learning Portal**

Phases 9–10

Complete learning content, certification preparation materials, testing and production deployment.

## **7. Proposed technology stack**

| Component         | Technology                  |
| ----------------- | --------------------------- |
| Frontend          | Next.js + TypeScript        |
| Styling           | Tailwind CSS                |
| Component library | shadcn/ui                   |
| Backend           | Next.js API                 |
| Database          | PostgreSQL                  |
| Authentication    | Supabase Auth               |
| Storage           | Supabase Storage            |
| State management  | Zustand                     |
| Data fetching     | TanStack Query              |
| Form validation   | React Hook Form + Zod       |
| Charts            | Recharts                    |
| Testing           | Vitest + Playwright         |
| Version control   | GitHub                      |
| Deployment        | Vercel initially, AWS later |

## **8. Product development principles**

We should make the application certification-independent. AWS and DevOps will be the initial learning paths, but the architecture should support Azure, GCP, data engineering, cybersecurity and other certifications in the future.

All learning content should be manageable through the admin portal instead of being hardcoded into the frontend.

The proposed architecture also supports multiple users, although the initial version can be used as your personal learning portal.

## **9. Current project status**

Product vision

Proposed

Initial page structure

Proposed

Development phase planning

Proposed

Technology stack proposal

Proposed

Detailed Product Requirements Document (PRD)

Pending

Page-by-page UI/UX specification

Pending

Database schema and API design

Pending

Application development

Pending

Learning content development

Pending

**Our next step: Phase 1 — Product Requirements Document (PRD).**

We will finalize each page's purpose, functional requirements, features, user interactions, business rules and acceptance criteria before starting UI development.

For now, the proposed scope is 28 main pages, plus onboarding and supporting subpages, 10 development phases and four releases. These are initial product decisions that we can refine. No application code or learning content has been created at this stage.
# learn-saas

### Notebook whiteboard

Open `/notes` for Whiteboard, followed by Notes and Bookmarks. The whiteboard reuses the Orivian Campus shared Classroom editor, library, backup and storage modules. Excalidraw and React 18 run in a separate same-origin frame to keep the editor's keyboard shortcuts and styles isolated from the Next.js workspace. The board is loaded only when selected.

Boards autosave locally in IndexedDB and sync to MongoDB (notebook_boards) per authenticated account. The single local login shares boards across browsers. Open the library in the original browser to migrate existing drawings or retry pending uploads. Wait for cloud confirmation before clearing local data. The maximum encoded board size is 15 MB. Use **Backup & restore** in the board list before changing browsers, clearing site data or moving to another device. Restoring adds copies.

The normal `npm run dev` and `npm run build` scripts prepare the whiteboard automatically. After editing files in `whiteboard/`, run `npm run whiteboard` to regenerate `public/whiteboard/`. The separate dependencies and bundled fonts come from the whiteboard lockfile. No Orivian Campus checkout is needed to run the app.
