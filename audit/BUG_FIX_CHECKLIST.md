# Prioritized bug fix checklist

Audit date: 2026-12-03 (Asia/Kolkata). Local working-tree snapshot, including pre-existing uncommitted edits. Frontend HEAD 01ae9cac61d942a586b9d2f92bcbf5aa3bcfde1f; backend HEAD ee7076603196939cbb99e63f300a3ff20a6ee41c. Remotes match the supplied GitHub URLs; remote HEADs were not fetched, so parity with GitHub is not asserted.

**Status definitions:** Confirmed means demonstrated by source, compiler, scanner or isolated probe, as individually noted. It does not mean an HTTP exploit/workflow was executed. Suspected means the problematic construction is visible but its runtime/policy preconditions remain unverified. Not Tested is used for the unexecuted scenarios in the execution matrix. Suggested tests are not completed tests.

No application source, existing database, schema, commits or remote repository was changed by this audit. Generated artifacts, temporary Maven copies/caches and frontend build output are separate.

Complexity estimates are planning ranges, not promises: S = roughly 0.5–1 engineering day, M = 1–3 days, L = 3–7 days, XL = 1–3 weeks; include review and focused tests, exclude infrastructure/user-policy delays. Some fixes share work. No fix is authorized or completed.

## P0

- [ ] **BE-001** — Backend cannot compile: DTO getter contracts disagree (Critical; S; Confirmed).
- [ ] **SEC-001** — Database credentials and JWT signing secret are stored in configuration (Critical; M; Confirmed).
- [ ] **SEC-002** — Payment creation is open to every authenticated role (High; S; Confirmed).

## P1

- [ ] **BE-002** — User lifecycle service methods have no HTTP endpoints (High; M; Confirmed).
- [ ] **BE-003** — Teacher profile edits without a new password fail validation (High; S; Confirmed).
- [ ] **BE-004** — Deleting teacher leaves an enabled login account (High; M; Confirmed).
- [ ] **BE-005** — Class-section detail mapping traverses detached lazy relationships (High; S; Suspected).
- [ ] **BE-007** — Academic-year activation is not atomic or concurrency safe (High; M; Suspected).
- [ ] **BE-008** — Concurrent payments can exceed outstanding fee (High; M; Suspected).
- [ ] **BE-009** — Fee edits can invalidate already-recorded payments (High; M; Confirmed).
- [ ] **BE-010** — Marks accept unrelated exam class/year and unassigned subject (High; M; Confirmed).
- [ ] **BE-011** — Stored performance summaries become stale after marks changes (High; M; Confirmed).
- [ ] **BE-012** — Admission placement can disagree with student placement (High; M; Confirmed).
- [ ] **BE-013** — Promotion accepts inconsistent years, standards and inactive destination (High; M; Confirmed).
- [ ] **BE-014** — Editing old promotion rewinds current student placement (High; M; Confirmed).
- [ ] **DB-001** — Documents have no student foreign key or existence check (High; M; Confirmed).
- [ ] **DB-002** — Duplicate fees, exams and employee codes lack database constraints (High; M; Suspected).
- [ ] **SEC-003** — Student and result access is not scoped to teacher assignments (High; L; Confirmed).
- [ ] **SEC-004** — Teachers can read and mark other users notifications (High; M; Confirmed).
- [ ] **SEC-005** — Password replacement does not revoke existing JWTs (High; M; Confirmed).
- [ ] **SEC-006** — Mutable teacher usernames can transfer old token identity (High; M; Confirmed).
- [ ] **SEC-007** — Audit log identity is client supplied and mutations are not automatically audited (Medium; M; Confirmed).
- [ ] **SEC-008** — School rows do not establish tenant isolation (High; XL; Suspected).
- [ ] **FE-001** — UTC comparison hides valid exams in Indian timezone (High; S; Confirmed).
- [ ] **FE-003** — Delayed student requests overwrite currently selected student records (High; S; Confirmed).
- [ ] **FE-004** — Teacher dashboard expects fields absent from TeacherResponse (Medium; M; Confirmed).
- [ ] **FE-007** — Admission progress cannot be resumed after refresh or abandonment (High; L; Confirmed).
- [ ] **FE-008** — Changing admission placement discards saved fees from client state (Medium; M; Confirmed).
- [ ] **FE-012** — Historic examination results disappear after student promotion (High; L; Confirmed).

## P2

- [ ] **BE-006** — Audit-log reads traverse detached lazy User (Medium; S; Suspected).
- [ ] **BE-015** — Missing resources and constraint failures produce incorrect HTTP errors (Medium; M; Confirmed).
- [ ] **BE-016** — Student API permits future birth date and inactive class placement (Medium; S; Confirmed).
- [ ] **BE-017** — Attendance, fee and admission statuses accept arbitrary values (Medium; S; Confirmed).
- [ ] **BE-018** — Active announcements include future publication dates (Medium; S; Confirmed).
- [ ] **BE-019** — Bulk list APIs are unbounded (Medium; L; Confirmed).
- [ ] **BE-020** — Lazy DTO mapping can trigger N+1 queries (Medium; M; Suspected).
- [ ] **DB-003** — Concurrent edits have no optimistic version or conflict check (Medium; M; Suspected).
- [ ] **DB-004** — Schema evolution relies on uncontrolled ddl-auto update (Medium; L; Confirmed).
- [ ] **DB-005** — Parent DTO constraints disagree with entity columns (Medium; S; Confirmed).
- [ ] **SEC-009** — Login has no in-application brute-force controls (Medium; M; Suspected).
- [ ] **SEC-010** — CSV export does not neutralize spreadsheet formulas (Medium; S; Confirmed).
- [ ] **SEC-011** — Dependency scan reports vulnerable installed package versions (High; S; Confirmed).
- [ ] **FE-002** — Admission duplicate-number check calls nonexistent endpoint (Medium; S; Confirmed).
- [ ] **FE-005** — Teacher form clears entered data after failed save (Medium; S; Confirmed).
- [ ] **FE-006** — Academic-year table retains old active flag after switching years (Medium; S; Confirmed).
- [ ] **FE-009** — Stored username and role restore an authenticated UI without a token (Medium; M; Confirmed).
- [ ] **FE-010** — Teacher sees add/edit controls for forbidden discipline and promotion APIs (Medium; S; Confirmed).
- [ ] **FE-011** — Exam reminders cache never invalidates after exam CRUD (Medium; S; Confirmed).
- [ ] **FE-015** — Frontend eagerly loads all page code into large entry bundle (Medium; M; Confirmed).

## P3

- [ ] **FE-013** — Remember-me and forgot-password controls have no behavior (Low; M; Confirmed).
- [ ] **FE-014** — Global search and help controls are inert (Low; S; Confirmed).