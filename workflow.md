# SchoolERP --- Complete Web Application Development Workflow

> **Purpose:** This document is the master workflow and working
> agreement for planning, designing, building, integrating, testing,
> releasing, and maintaining the SchoolERP web application.
>
> **Audience:** Project owner, frontend developers, backend developers,
> database developers, QA testers, and AI coding assistants (including
> GitHub Copilot).
>
> **Golden rule:** Understand the existing repository and its
> conventions before changing code. Prefer small, verifiable changes. Do
> not break working functionality to implement a new feature.

------------------------------------------------------------------------

## 1. Project vision and scope

SchoolERP is a web-based school management system intended to centralize
academic, administrative, student, staff, attendance, examination,
communication, and reporting workflows.

The application should provide: - Role-appropriate access to school
information and operations. - Consistent student and staff records
across modules. - Reliable academic-year, class, section, subject, and
examination data. - Clear workflows for data entry, review, approval,
and reporting. - Secure APIs and a maintainable frontend/backend
architecture. - Accurate, traceable records and useful dashboards.

### 1.1 Product principles

1.  **One source of truth:** Do not duplicate the same business data
    across unrelated tables or frontend state stores.
2.  **Role-based access:** Users should only see and perform actions
    allowed by their role and permissions.
3.  **Academic-year awareness:** Academic data must be associated with
    the correct academic year wherever the business process requires it.
4.  **Data integrity:** Validate input at the frontend for usability and
    again at the backend for security and correctness.
5.  **Traceability:** Important changes should record who performed them
    and when, where appropriate.
6.  **Consistency:** Reuse shared components, API conventions,
    validation rules, and design patterns.
7.  **Incremental delivery:** Complete one vertical feature slice at a
    time---database, backend, frontend, tests, and documentation.

### 1.2 Scope and module inventory

Treat this as a planning inventory, not proof that every module already
exists. Inspect the repository and mark each module as Not started, In
progress, Implemented, Tested, or Released.

  -----------------------------------------------------------------------
  Area                                Typical capabilities
  ----------------------------------- -----------------------------------
  Authentication and users            Login, logout, password management,
                                      user status, roles, permissions

  Dashboard                           Role-based summaries, recent
                                      activity, alerts, upcoming events

  Student management                  Admission, student profile,
                                      guardians, documents, status

  Academic setup                      Academic years, classes/standards,
                                      sections, subjects

  Staff management                    Staff profiles, departments,
                                      designations, assignments

  Attendance                          Daily attendance, correction,
                                      summaries, reports

  Timetable                           Periods, schedules, teacher/class
                                      assignments

  Calendar                            Events, holidays, exam dates,
                                      reminders

  Examination                         Exam types, schedules, subjects,
                                      mark entry

  Results                             Grade calculation, result
                                      publication, student/standard-wise
                                      results

  Student records                     Activities, achievements,
                                      discipline, performance summaries

  Promotion                           Promotion eligibility, decisions,
                                      promotion history

  Fees and finance                    Fee structures, invoices, payments,
                                      receipts, balances

  Library                             Books, copies, issue/return,
                                      overdue tracking

  Transport                           Routes, stops, vehicles, student
                                      assignments

  Communication                       Notices, announcements,
                                      notifications

  Reports                             Academic, attendance, student,
                                      staff, fee and operational reports

  Settings                            School profile, academic
                                      configuration, grading and
                                      application settings
  -----------------------------------------------------------------------

Only implement modules that are in the approved project scope. Avoid
creating placeholder modules or speculative APIs without an agreed
requirement.

------------------------------------------------------------------------

## 2. Project lifecycle: from idea to production

Use the following lifecycle for every major feature and release.

1.  **Discovery:** Identify users, problems, business rules, and
    expected outcomes.
2.  **Requirements:** Write user stories, acceptance criteria, field
    definitions, and edge cases.
3.  **UX and UI design:** Define navigation, page layout, interactions,
    empty states, loading states, and errors.
4.  **Architecture:** Identify module boundaries, data ownership, API
    contracts, permissions, and dependencies.
5.  **Database design:** Define entities, relationships, constraints,
    indexes, and migration strategy.
6.  **Backend implementation:** Build validation, business logic,
    persistence, APIs, security, and error handling.
7.  **Frontend implementation:** Build pages, reusable components,
    forms, state handling, API integration, and responsive layouts.
8.  **Integration:** Verify the real request/response contract between
    frontend and backend.
9.  **Quality assurance:** Run unit, integration, API, UI, security, and
    regression tests.
10. **Review:** Inspect code quality, accessibility, performance, and
    documentation.
11. **Release:** Build, configure, migrate, deploy, and verify the
    application.
12. **Maintenance:** Monitor errors, back up data, patch
    vulnerabilities, and plan improvements.

### 2.1 Feature delivery checklist

A feature is not complete merely because its page renders. A feature is
complete only when all applicable items are satisfied:

-   [ ] Requirement and acceptance criteria are documented.
-   [ ] Existing implementation and dependencies have been inspected.
-   [ ] UI states and validation rules are defined.
-   [ ] Database changes are reviewed and versioned.
-   [ ] API contract is documented and implemented.
-   [ ] Authorization is enforced on the backend.
-   [ ] Frontend uses the actual API contract.
-   [ ] Loading, empty, success, and error states work.
-   [ ] Relevant automated tests pass.
-   [ ] Existing related features still work.
-   [ ] Documentation and API examples are updated.
-   [ ] Changes are reviewed and committed.

------------------------------------------------------------------------

## 3. Initial project setup

### 3.1 Establish the repository baseline

Before development: 1. Confirm the repository URL, default branch, and
team access. 2. Clone the repository and inspect its folder structure.
3. Read `README.md`, existing workflow documents, environment examples,
and build files. 4. Identify the frontend and backend frameworks and
their exact versions. 5. Identify database engine/version, build tools,
package manager, and runtime requirements. 6. Run the existing
application without modifying code. 7. Record current build/test status
and known issues. 8. Create a baseline commit or branch before major
changes.

Do not assume a framework or version. Detect it from the actual project
files (`pom.xml`, `build.gradle`, `package.json`, lockfiles,
configuration, and source structure).

### 3.2 Suggested repository organization

Adapt this to the current repository; do not reorganize a working
project solely to match this example.

``` text
SchoolERP/
├── README.md
├── workflow.md
├── docs/
│   ├── requirements/
│   ├── architecture/
│   ├── database/
│   ├── api/
│   ├── ui/
│   ├── testing/
│   └── deployment/
├── school-erp-backend/
│   ├── src/
│   ├── pom.xml
│   └── ...
└── school-erp-frontend/
    ├── src/
    ├── public/
    ├── package.json
    └── ...
```

### 3.3 Environment configuration

-   Keep secrets, passwords, API keys, tokens, and production
    credentials out of source control.
-   Commit safe templates such as `.env.example` or documented
    application configuration examples.
-   Use separate local, test, staging, and production configurations.
-   Validate required environment variables at startup.
-   Never copy production credentials into local development or chat
    prompts.
-   Document required ports, database name, migration command, and
    startup commands.

### 3.4 Local development readiness

-   [ ] Required runtime and tool versions installed.
-   [ ] Database service available.
-   [ ] Local database created using a documented setup process.
-   [ ] Backend starts successfully.
-   [ ] Frontend starts successfully.
-   [ ] Frontend can reach the backend using configured base URL.
-   [ ] Health endpoint or equivalent is verified, if implemented.
-   [ ] No secrets are committed.
-   [ ] Setup steps are documented and reproducible.

------------------------------------------------------------------------

## 4. Requirements and analysis workflow

### 4.1 Identify actors and permissions

Confirm the actual roles with the school before implementation. Possible
roles include: - Super Admin / School Admin - Principal -
Administrator - Teacher - Accountant - Librarian - Transport Manager -
Student - Parent / Guardian

Do not assume every school uses all these roles. Define permissions by
action and resource, not just by hiding menu items.

Example permission matrix (illustrative; approve it before use):

  -----------------------------------------------------------------------
  Capability                  Admin            Teacher     Student/Parent
  -------------- ------------------ ------------------ ------------------
  Manage                        Yes                 No                 No
  academic setup                                       

  View assigned                 Yes        Yes, scoped Own/linked records
  class students                                                     only

  Enter marks                   Yes        If assigned                 No

  Publish           Authorized role  Only if permitted                 No
  results                                              

  View own                      Yes       If permitted                Yes
  result                                               
  -----------------------------------------------------------------------

### 4.2 Write a feature requirement

For each feature document: - Feature name and business objective. -
Actor and required permission. - Preconditions and dependencies. - Main
success flow. - Alternative and failure flows. - Data fields, types,
required/optional status, and constraints. - Search, filter, sort,
pagination, and export expectations. - Audit requirements. - Acceptance
criteria.

Use testable acceptance criteria. Example:

> Given an authorized teacher assigned to a class and subject, when the
> teacher submits valid marks for a student in an open examination, the
> system saves the marks against the correct student, subject,
> examination, and academic year. If the examination is locked or the
> teacher is not assigned, the backend rejects the request.

### 4.3 Clarify business rules before coding

Examples requiring explicit decisions: - Can a student have more than
one active admission? - Can admission numbers be reused? - Can a student
move sections during an academic year? - What happens to attendance when
a student transfers? - Are marks entered out of a configurable
maximum? - How are absent, exempt, and not-applicable marks
represented? - Who can edit marks after submission or publication? -
What determines promotion eligibility? - Can an academic year be closed
or reopened? - How are duplicate guardian contacts handled?

Do not silently invent business rules. Record unresolved decisions and
ask the product owner.

------------------------------------------------------------------------

## 5. UX, UI, and frontend design workflow

### 5.1 Plan the information architecture

-   Group navigation by school workflows, not by individual database
    tables.
-   Keep the sidebar focused; avoid creating a separate menu item for
    every small action.
-   Use consistent page titles, breadcrumbs, filters, tables, detail
    views, and action placement.
-   Provide role-based navigation while enforcing permissions on the
    backend as well.
-   Use a consistent design system for spacing, typography, colors,
    icons, buttons, and form controls.

### 5.2 Design each page before implementation

For every page, define: 1. Purpose and primary user. 2. Main layout and
navigation location. 3. Data displayed and its source. 4. Primary and
secondary actions. 5. Filters, search, sorting, and pagination. 6. Form
fields and validation. 7. Loading, empty, error, success, and
permission-denied states. 8. Responsive behavior for desktop, tablet,
and mobile. 9. Accessibility and keyboard behavior.

### 5.3 Shared frontend components

Reuse existing components where possible. Common examples: - Application
layout, sidebar, top bar, breadcrumbs. - Page header and action
toolbar. - Data table with pagination. - Search and filter controls. -
Form field, select, date picker, and validation message. - Confirmation
dialog and toast/alert. - Loading skeleton and empty state. - Status
badge and summary card. - Permission-aware action control.

Do not create a new shared component until checking whether an
equivalent already exists.

### 5.4 Frontend implementation rules

-   Follow the framework and folder conventions already present.
-   Separate page/view components from API services and reusable UI
    components.
-   Keep API base URLs in environment configuration.
-   Use typed request and response models where supported.
-   Avoid hardcoded production URLs and mock data in production flows.
-   Keep secrets and authorization decisions out of frontend code.
-   Avoid duplicate API calls and unnecessary state.
-   Handle cancellation or stale responses where relevant.
-   Validate forms for usability, but rely on backend validation as
    authoritative.
-   Do not expose controls that the user cannot use; still enforce
    authorization server-side.
-   Use semantic HTML, labels, keyboard navigation, and accessible
    feedback.
-   Ensure tables and forms remain usable on smaller screens.

### 5.5 Required UI states

Every data-driven page should handle: - Initial/loading state. - Loaded
state with data. - Empty state (no records). - No search/filter
results. - Validation errors. - API/network/server errors. -
Unauthorized or forbidden access. - Save/update success. -
Duplicate/conflict response. - Disabled or read-only state where
applicable.

------------------------------------------------------------------------

## 6. Backend architecture and development workflow

### 6.1 Inspect before extending

For an existing backend: 1. Inspect packages and module boundaries. 2.
Locate related entities, repositories, services, controllers, DTOs,
mappers, validators, and exception handlers. 3. Trace one existing
endpoint from controller to database and back. 4. Check naming, response
format, validation, security, and transaction conventions. 5. Search for
an existing implementation before creating a new one.

For a Spring Boot backend, a common layered flow is:

``` text
HTTP Request
    ↓
Controller
    ↓
Request DTO validation
    ↓
Service (business rules and transaction)
    ↓
Repository
    ↓
Database
    ↓
Entity → Response DTO
    ↓
HTTP Response
```

This is a conceptual flow. Follow the actual architecture if the project
uses a different pattern.

### 6.2 Responsibilities by layer

**Controller** - Expose routes and HTTP methods. - Accept request DTOs,
validate input, and call services. - Return consistent response DTOs and
appropriate status codes. - Avoid business logic and direct database
operations.

**Request/Response DTOs** - Define the public API contract. - Expose
only fields required by the client. - Apply appropriate validation to
incoming fields. - Do not expose persistence entities directly.

**Service** - Implement business rules and authorization-sensitive
operations. - Coordinate repositories and other services. - Apply
transaction boundaries where needed. - Prevent invalid state transitions
and duplicate operations.

**Repository** - Encapsulate data access. - Use explicit queries when
derived queries are unclear or inefficient. - Avoid loading large
collections unnecessarily.

**Entity** - Represent persisted data and relationships. - Define
constraints and ownership carefully. - Avoid serializing entities
directly to API responses.

**Exception handling** - Return a predictable error structure. -
Distinguish validation, not-found, conflict, unauthorized, forbidden,
and unexpected errors. - Do not leak stack traces, SQL, credentials, or
internal implementation details.

### 6.3 Backend implementation sequence

1.  Confirm requirement and endpoint contract.
2.  Inspect existing classes and database schema.
3.  Decide whether a schema change is genuinely required.
4.  Create a versioned database migration if the project uses
    migrations.
5.  Update entity and relationship mappings carefully.
6.  Add repository methods.
7.  Implement service logic and transaction boundaries.
8.  Add request/response DTOs and mapping.
9.  Add controller routes and HTTP status codes.
10. Add validation, authorization, and exception handling.
11. Add unit and integration tests.
12. Verify using API tests or the project's API client.
13. Update API documentation and frontend contract.

### 6.4 Backend quality rules

-   Use appropriate HTTP methods and status codes.
-   Validate all untrusted input on the server.
-   Enforce authorization for every protected operation.
-   Use transactions for multi-step changes that must succeed or fail
    together.
-   Prevent duplicate records with database constraints where
    appropriate.
-   Use pagination for potentially large collections.
-   Avoid N+1 query patterns and unbounded eager loading.
-   Avoid returning sensitive fields such as password hashes.
-   Store timestamps consistently and define the application's timezone
    policy.
-   Use decimal types for monetary values, not floating-point types.
-   Use explicit enum and status-transition rules.
-   Log useful context without logging passwords, tokens, or sensitive
    personal data.

------------------------------------------------------------------------

## 7. Database design and data management

### 7.1 Database design workflow

For each new data requirement: 1. Identify the business entity and its
lifecycle. 2. Identify ownership and relationships. 3. Define primary
and foreign keys. 4. Define required fields, data types, defaults, and
nullability. 5. Add unique constraints for true business uniqueness. 6.
Add indexes based on expected queries and joins. 7. Define delete/update
behavior and archival requirements. 8. Review privacy and retention
requirements. 9. Create a migration and rollback/recovery plan. 10. Test
migrations against a representative database.

### 7.2 General data modeling rules

-   Use primary keys consistently.
-   Use foreign keys to protect referential integrity.
-   Do not store lists of related IDs in a single text field when
    relational tables are appropriate.
-   Avoid redundant copies of values that can become inconsistent.
-   Define uniqueness with the correct scope. For example, a roll number
    may be unique within a class/section and academic year rather than
    globally.
-   Store dates and timestamps using types appropriate to their meaning.
-   Define whether historical records should be retained rather than
    deleted.
-   Use soft deletion only when the business and reporting requirements
    justify it.
-   Add created/updated metadata where useful and consistent with the
    project.
-   Document critical relationships and lifecycle rules.

### 7.3 Academic-year data integrity

SchoolERP must handle academic-year boundaries deliberately: - Define
how an academic year is created, activated, closed, and archived. -
Prevent more than the permitted number of active academic years
according to the school's policy. - Associate class/section enrollments,
attendance, exams, marks, and promotions with the correct academic
year. - Do not infer an academic year from the current calendar date if
the user must select it. - Validate that related records belong to
compatible academic years. - Preserve historical results and promotion
records when a new year starts. - Test year transitions and records
spanning year boundaries.

### 7.4 Database safety

-   Never run destructive SQL against production without an approved
    backup and change plan.
-   Never use `DROP`, broad `DELETE`, or mass `UPDATE` commands
    casually.
-   Review generated ORM schema changes before applying them.
-   Prefer reviewed, versioned migrations for shared and production
    environments.
-   Use synthetic data for development and testing.
-   Restrict database accounts by least privilege.

------------------------------------------------------------------------

## 8. API design and documentation standards

### 8.1 API contract first

Before frontend integration, document: - HTTP method and path. -
Authentication and required permission. - Path and query parameters. -
Request body schema. - Successful response schema. - Error response
schema. - Validation rules. - Pagination/filter/sort behavior. - Side
effects and business constraints.

Use the existing API versioning and response conventions. Do not
introduce a second response format without a deliberate migration plan.

### 8.2 HTTP method guidance

  Operation                       Typical method
  ------------------------------- -------------------------------------
  Retrieve collection or record   GET
  Create a record                 POST
  Replace a resource              PUT
  Partially update a resource     PATCH
  Delete/archive a resource       DELETE or an explicit status action

Choose status codes consistently: - `200 OK`: successful read or update
with a response. - `201 Created`: resource created. - `204 No Content`:
successful operation with no response body. - `400 Bad Request`:
malformed or invalid request. - `401 Unauthorized`: authentication
missing or invalid. - `403 Forbidden`: authenticated but not
permitted. - `404 Not Found`: resource does not exist or is not visible
under the API's disclosure policy. - `409 Conflict`: duplicate or
invalid state conflict. - `422 Unprocessable Content`: semantic
validation failure, if adopted consistently. -
`500 Internal Server Error`: unexpected server failure.

### 8.3 Example API contract

Illustrative only---adapt names and fields to the real domain model.

``` http
POST /api/examinations/{examId}/marks
Authorization: Bearer <token>
Content-Type: application/json
```

``` json
{
  "studentId": 125,
  "subjectId": 8,
  "academicYearId": 3,
  "marksObtained": 78,
  "maxMarks": 100
}
```

A successful response should return the saved resource in the project's
established response format. The backend must verify that the student,
subject, examination, and academic year are valid and related; it must
not trust client-supplied relationships.

### 8.4 API documentation

Maintain an API catalogue (preferably OpenAPI/Swagger if supported)
with: - Endpoint and method. - Description. - Role/permission. - Request
and response examples. - Field validation. - Error codes. -
Pagination/filter rules. - Related module and owner.

When an endpoint changes, update its DTOs, tests, documentation, and
frontend integration together.

------------------------------------------------------------------------

## 9. Authentication, authorization, and security

Security must be designed from the beginning, not added only before
deployment.

### 9.1 Authentication

-   Use the project's established secure authentication mechanism.
-   Hash passwords using a modern password-hashing algorithm; never
    store plaintext passwords.
-   Define token/session expiry and refresh/revocation behavior.
-   Protect login and password-reset flows against abuse.
-   Avoid leaking whether sensitive accounts exist where that creates
    risk.
-   Use HTTPS in deployed environments.

### 9.2 Authorization

-   Enforce permissions on the backend for every protected endpoint.
-   Scope queries to the user's school, tenant, assigned class, or
    linked student as applicable.
-   Do not trust role names, student IDs, or school IDs sent by the
    browser.
-   Check both the requested action and the requested record.
-   Test direct API access, not only frontend menu visibility.

### 9.3 Web security checklist

-   [ ] Validate and normalize untrusted input.
-   [ ] Use parameterized database access/ORM safely.
-   [ ] Apply CSRF protection where relevant to the authentication
    model.
-   [ ] Configure CORS narrowly; do not allow every origin in
    production.
-   [ ] Protect against XSS with safe rendering and output handling.
-   [ ] Apply secure cookie settings where cookies are used.
-   [ ] Rate-limit sensitive endpoints such as login and password reset.
-   [ ] Restrict file types, sizes, and storage access for uploads.
-   [ ] Store secrets outside source control.
-   [ ] Keep dependencies patched.
-   [ ] Avoid exposing stack traces and internal configuration.
-   [ ] Audit sensitive operations and access to sensitive records
    appropriately.

School records contain personal information. Collect only what is
needed, restrict access, define retention, and follow applicable privacy
and child-data requirements.

------------------------------------------------------------------------

## 10. Frontend--backend integration workflow

1.  Confirm the backend endpoint exists and is running.
2.  Read the actual controller, request DTO, response DTO, and
    validation rules.
3.  Verify the endpoint using an API client or automated test.
4.  Record the exact base URL and authentication requirements.
5.  Create or reuse the frontend API service.
6.  Define frontend types from the real contract.
7.  Connect the page to the service; remove temporary mock data from the
    production path.
8.  Map response fields explicitly; do not guess property names.
9.  Handle loading, empty, validation, network, authorization, and
    server errors.
10. Test create, read, update, and delete/archive flows as applicable.
11. Verify filters, pagination, and academic-year context.
12. Test with realistic data and more than one permission level.

### 10.1 Integration rules

-   Backend DTOs are the source of truth for API request/response
    shapes.
-   Never invent an endpoint because its name seems obvious.
-   Never assume a response is a list if the API returns a wrapper.
-   Never silently convert IDs, dates, decimals, or enum values
    incorrectly.
-   Keep the API base URL configurable.
-   Do not put database credentials or backend secrets in frontend
    configuration.
-   Avoid changing backend code merely to make a frontend assumption
    work. First confirm the intended contract and obtain approval for
    backend changes.
-   If the API is missing or incorrect, document the gap and propose the
    smallest backend change rather than bypassing the API.

------------------------------------------------------------------------

## 11. Module-specific implementation guidance

### 11.1 Student management

-   Define admission lifecycle and unique admission-number scope.
-   Validate required student and guardian information.
-   Handle transfers, withdrawals, and inactive status without
    destroying history.
-   Restrict access to personal and guardian information.
-   Keep student profile, enrollment, and academic-year assignment
    concepts distinct where appropriate.

### 11.2 Attendance

-   Define attendance statuses and whether half-day/leave is supported.
-   Prevent duplicate attendance for the same student, date, and
    applicable session.
-   Restrict entry and correction by role and date policy.
-   Track who changed attendance and when.
-   Reconcile attendance reports with enrollment dates and academic
    year.

### 11.3 Examinations and marks

-   Define exam type, schedule, subject, maximum marks, and grading
    rules.
-   Validate marks against the configured maximum and permitted
    precision.
-   Model absent, exempt, and not-applicable states explicitly if
    required.
-   Prevent unauthorized edits after lock/publication.
-   Support controlled correction with an audit trail.
-   Validate that the student is enrolled and the subject/exam belongs
    to the selected academic context.

### 11.4 Results and performance

-   Keep calculation rules consistent and server-authoritative.
-   Document rounding, grades, pass criteria, absent handling, and
    optional subjects.
-   Provide student-wise and class/standard-wise views from the same
    trusted result data.
-   Distinguish draft, reviewed, published, and corrected results if the
    business requires these states.
-   Do not calculate official results solely in the browser.

### 11.5 Activities, achievements, and discipline

-   Define categories, dates, descriptions, attachments, and responsible
    staff.
-   Restrict sensitive disciplinary records to authorized roles.
-   Keep factual records separate from subjective summaries.
-   Record edits and status changes where appropriate.

### 11.6 Promotion history

-   Define promotion eligibility and approval rules.
-   Preserve previous and next academic-year/class/section references.
-   Prevent duplicate promotion actions.
-   Support promoted, retained, transferred, and other approved
    outcomes.
-   Keep promotion history immutable or auditable according to policy.

### 11.7 Calendar and notifications

-   Define event types, audience, timezone, and reminder rules.
-   Distinguish holidays, exams, meetings, and general events.
-   Avoid duplicate notifications for the same trigger.
-   Make notifications actionable and link to the relevant authorized
    page.
-   Handle changed or cancelled events.

### 11.8 Reports

-   Define each report's source, filters, calculation rules, and
    permission.
-   Use server-side pagination or aggregation for large datasets.
-   Verify totals against source records.
-   Protect exported files and avoid exposing data beyond the user's
    scope.
-   Document report generation date and applied filters.

------------------------------------------------------------------------

## 12. Testing and quality assurance

### 12.1 Testing levels

**Unit tests** - Test business rules, validation, calculations, and
utility functions in isolation.

**Backend integration tests** - Test controllers, services,
repositories, database constraints, transactions, and security.

**API tests** - Verify methods, status codes, schemas, validation,
authorization, and error responses.

**Frontend tests** - Test components, forms, state transitions,
navigation, and error handling.

**End-to-end tests** - Test complete workflows across browser, API, and
database.

**Regression tests** - Verify existing modules still work after a
change.

### 12.2 Minimum test scenarios for a data-entry feature

-   Valid submission.
-   Missing required field.
-   Invalid format or out-of-range value.
-   Duplicate record.
-   Related record does not exist.
-   Related record belongs to a different academic year.
-   Unauthenticated request.
-   Authenticated user without permission.
-   Update of an existing record.
-   Concurrent or repeated submission where relevant.
-   Server/database failure.
-   Empty list and no search results.
-   Pagination and filter combinations.

### 12.3 Release quality gate

-   [ ] Application builds successfully.
-   [ ] Automated tests pass.
-   [ ] Critical API flows pass.
-   [ ] Critical UI flows pass.
-   [ ] Authorization tests pass.
-   [ ] Database migrations are verified.
-   [ ] No known critical/high security issue remains unaddressed.
-   [ ] No secrets or debug configuration are included.
-   [ ] Responsive layout and accessibility basics are checked.
-   [ ] Logs and monitoring are configured.
-   [ ] Backup and rollback/recovery plan is ready.

Do not claim a test passed unless it was actually run and its result was
checked.

------------------------------------------------------------------------

## 13. Git and GitHub workflow

### 13.1 Branching

Follow the repository's existing branching strategy. If none exists,
agree on a simple strategy such as: - `main`: production-ready code. -
`development`: integrated development code. - `feature/<short-name>`:
feature work. - `fix/<short-name>`: bug fixes. - `hotfix/<short-name>`:
urgent production fixes.

Do not create or rename branches without checking the team's current
process.

### 13.2 Daily workflow

1.  Check current branch and working tree.
2.  Pull the latest changes from the correct base branch.
3.  Create or switch to the approved feature/fix branch.
4.  Implement one focused change.
5.  Run relevant tests and inspect the diff.
6.  Commit with a clear message.
7.  Push the branch.
8.  Open a pull request with summary, testing evidence, and
    screenshots/API examples when useful.
9.  Resolve review comments.
10. Merge only after required checks and approvals pass.

### 13.3 Git safety rules

-   Never overwrite another person's work.
-   Never use force push on shared branches unless explicitly approved.
-   Never commit secrets, build outputs, local IDE files, or real
    student data.
-   Inspect `git status` and `git diff` before committing.
-   Do not discard local changes blindly.
-   Before switching branches, commit, stash, or safely preserve local
    work.
-   Keep commits focused and messages descriptive.

Example commit messages:

``` text
feat(student): add admission form validation
fix(attendance): prevent duplicate daily entries
test(result): cover grade calculation boundaries
docs(api): document marks endpoints
```

------------------------------------------------------------------------

## 14. Deployment and release workflow

### 14.1 Environments

Maintain distinct environments: - **Local:** Individual development. -
**Test/QA:** Shared verification using synthetic or approved test
data. - **Staging:** Production-like pre-release validation. -
**Production:** Live school operations.

Keep configuration and credentials separate in every environment.

### 14.2 Deployment preparation

-   Confirm the release branch and version.
-   Review changes and release notes.
-   Build frontend and backend using documented commands.
-   Run automated tests and security/dependency checks.
-   Back up production data before risky schema changes.
-   Review and apply database migrations in the correct order.
-   Configure environment variables and secrets securely.
-   Configure HTTPS, domain, CORS, logging, and monitoring.
-   Deploy using a repeatable process.
-   Verify health checks and critical user journeys.
-   Confirm backup and restore procedures.

### 14.3 Post-deployment verification

-   Login and logout.
-   Role-based dashboard and navigation.
-   Student search and profile access.
-   Academic-year selection and related data.
-   Attendance entry and report.
-   Examination/marks and result flow, if released.
-   File upload/download, if enabled.
-   Notifications and calendar, if released.
-   Error logs and performance.
-   Database connectivity and scheduled jobs.

### 14.4 Rollback and recovery

Document: - What triggers rollback. - Who authorizes it. - How the
previous application version is restored. - Whether database changes are
backward-compatible. - How backups are restored and verified. - How
users and stakeholders are informed.

Never assume reverting application code also reverses database changes
safely.

------------------------------------------------------------------------

## 15. Operations, monitoring, and maintenance

After release: - Monitor application availability, API errors, latency,
and resource usage. - Review logs without exposing personal or secret
information. - Schedule and verify database backups. - Periodically test
restore procedures. - Patch framework and library vulnerabilities. -
Review user access and deactivate obsolete accounts. - Monitor storage
usage and file retention. - Track incidents and root causes. - Maintain
release notes and known-issues documentation. - Collect user feedback
and prioritize improvements.

### 15.1 Incident workflow

1.  Record the incident, impact, start time, and affected workflows.
2.  Assess severity and protect data.
3.  Communicate status to the responsible stakeholders.
4.  Reproduce safely without using real student data unnecessarily.
5.  Identify root cause.
6.  Apply and test a fix.
7.  Deploy through the approved process.
8.  Verify recovery.
9.  Document prevention steps and follow-up work.

------------------------------------------------------------------------

## 16. Documentation standards

Keep documentation close to the implementation and update it with
changes.

Recommended documents: - `README.md` --- project purpose, prerequisites,
setup, and run commands. - `workflow.md` --- this end-to-end development
workflow. - `docs/requirements/` --- user stories and business rules. -
`docs/architecture/` --- architecture and module boundaries. -
`docs/database/` --- ER diagrams, data dictionary, and migration
notes. - `docs/api/` --- endpoint catalogue and examples. - `docs/ui/`
--- navigation, page behavior, and design decisions. - `docs/testing/`
--- test strategy and test data guidance. - `docs/deployment/` ---
environment configuration, release, rollback, and backup. -
`CHANGELOG.md` --- notable changes by release.

Document decisions, not just code. Record why a non-obvious design or
business rule was selected.

------------------------------------------------------------------------

## 17. AI coding assistant and GitHub Copilot rules

These rules apply whenever an AI coding assistant is used in the
SchoolERP repository.

### 17.1 Mandatory inspection before editing

Before writing or modifying code, the assistant must: 1. Identify the
task and the requested scope. 2. Inspect the relevant folder structure
and existing implementation. 3. Search for existing entities, DTOs,
endpoints, services, components, and API clients. 4. Trace related code
and understand dependencies. 5. Read the actual request/response DTOs
and endpoint mappings before frontend API work. 6. Identify which files
need to change and explain the plan. 7. Ask before making changes
outside the requested scope.

### 17.2 Backend protection rule

When the task is frontend-only: - Treat backend files as read-only. - Do
not edit backend entities, DTOs, controllers, services, repositories,
configuration, or migrations. - Inspect backend source only to
understand the real API contract. - If an API is missing or unsuitable,
report the gap and propose the required backend change separately. - Do
not modify backend files to make frontend code compile without explicit
approval.

When the task is backend-only: - Do not modify frontend files unless
explicitly requested. - Preserve existing API compatibility unless a
breaking change is approved.

### 17.3 No-duplication rule

-   Search before creating a class, endpoint, component, hook, service,
    DTO, or table.
-   Reuse existing architecture and naming conventions.
-   Do not create duplicate APIs with slightly different names.
-   Do not add a second API client or state-management solution without
    approval.
-   Do not create redundant database tables or fields.

### 17.4 Change-control rules

-   Make the smallest change that correctly solves the requirement.
-   Do not rewrite unrelated files or reformat the entire project.
-   Do not delete existing functionality, data, or code without explicit
    approval.
-   Do not change dependency versions or build configuration
    unnecessarily.
-   Do not alter database schema or production configuration without
    approval.
-   Preserve existing authentication and authorization behavior.
-   Never hardcode secrets or real personal data.
-   Do not claim code was tested unless the test was executed.

### 17.5 Required AI response after implementation

The assistant should report: 1. What was implemented. 2. Which files
were created or modified. 3. Which existing APIs/components/classes were
reused. 4. Whether backend files were changed. 5. Any database or
configuration changes. 6. Tests/build commands executed and their actual
outcomes. 7. Known limitations or unresolved API/business-rule
questions.

### 17.6 Reusable Copilot task prompt

Use this prompt for a feature request:

``` text
You are working on the existing SchoolERP web application.

First inspect the repository and understand its current architecture.
Do not assume that an API, DTO, entity, component, or service exists.
Search for and reuse existing implementations before creating anything.

TASK:
[Describe the exact feature and expected behavior.]

SCOPE:
[Frontend only / Backend only / Full-stack.]

STRICT RULES:
1. Follow the existing project structure and coding conventions.
2. Do not duplicate existing classes, APIs, components, or database tables.
3. If this is frontend-only, backend files are READ-ONLY.
4. For frontend API integration, inspect the actual backend controller,
   request DTO, response DTO, validation, and endpoint before coding.
5. Do not invent endpoint paths, request fields, or response properties.
6. Do not change unrelated files or remove existing functionality.
7. Do not change database schema, dependencies, or configuration without approval.
8. Enforce validation and authorization on the backend where applicable.
9. Handle loading, empty, success, validation, and API error states.
10. Add or update relevant tests and documentation.

PROCESS:
A. Inspect the existing implementation.
B. List the files likely to change and explain why.
C. Identify dependencies and API contracts.
D. Implement the smallest complete solution.
E. Run relevant tests/build checks and report actual results.
F. Summarize changed files, backend changes, and remaining issues.

If a required API or business rule is missing or unclear, stop and report
the gap instead of guessing or silently changing another layer.
```

------------------------------------------------------------------------

## 18. Definition of Done

A task may be marked **Done** only when: - The approved requirement is
implemented. - The implementation follows the existing architecture. -
Data validation and authorization are correct. - Frontend and backend
contracts match. - Relevant tests have been executed successfully. - No
unrelated functionality has been broken. - Documentation is updated
where necessary. - Code has been reviewed and merged through the agreed
workflow.

Use these statuses consistently:

  Status        Meaning
  ------------- ----------------------------------------------
  Not started   Work has not begun
  Planned       Requirement and approach are understood
  In progress   Implementation is underway
  Blocked       A dependency or decision prevents progress
  Implemented   Code is written, but verification may remain
  Tested        Required verification has passed
  Reviewed      Changes have been reviewed
  Released      Available in the target environment

------------------------------------------------------------------------

## 19. SchoolERP project tracking

Maintain a separate, current status for every module. Do not mark a
module complete based only on a page existing.

  -----------------------------------------------------------------------------------------
  Module           Requirements   Backend    Frontend   Integration   Tests      Release
  ---------------- -------------- ---------- ---------- ------------- ---------- ----------
  Authentication   Pending        Pending    Pending    Pending       Pending    Pending

  Dashboard        Pending        Pending    Pending    Pending       Pending    Pending

  Student          Pending        Pending    Pending    Pending       Pending    Pending
  Management                                                                     

  Academic Setup   Pending        Pending    Pending    Pending       Pending    Pending

  Staff Management Pending        Pending    Pending    Pending       Pending    Pending

  Attendance       Pending        Pending    Pending    Pending       Pending    Pending

  Timetable        Pending        Pending    Pending    Pending       Pending    Pending

  Calendar &       Pending        Pending    Pending    Pending       Pending    Pending
  Notifications                                                                  

  Examination &    Pending        Pending    Pending    Pending       Pending    Pending
  Marks                                                                          

  Results &        Pending        Pending    Pending    Pending       Pending    Pending
  Performance                                                                    

  Student          Pending        Pending    Pending    Pending       Pending    Pending
  Activities                                                                     

  Discipline       Pending        Pending    Pending    Pending       Pending    Pending
  Records                                                                        

  Promotion        Pending        Pending    Pending    Pending       Pending    Pending
  History                                                                        

  Fees & Finance   Pending        Pending    Pending    Pending       Pending    Pending

  Reports          Pending        Pending    Pending    Pending       Pending    Pending
  -----------------------------------------------------------------------------------------

**Important:** These are initial placeholders. Verify the real project
status and update them based on repository evidence and completed tests.

------------------------------------------------------------------------

## 20. Recommended order of implementation

The exact sequence depends on existing work and dependencies. A typical
order is:

1.  Repository setup, requirements, architecture, and design system.
2.  Database foundation and environment configuration.
3.  Authentication, users, roles, and permissions.
4.  School profile and academic-year configuration.
5.  Classes, sections, subjects, and staff assignments.
6.  Student admission, enrollment, and profiles.
7.  Attendance.
8.  Timetable and calendar.
9.  Examination setup and marks entry.
10. Result calculation, publication, and performance summaries.
11. Activities, achievements, and discipline records.
12. Promotion history and academic-year transition.
13. Fees, library, transport, and other approved modules.
14. Notifications, reports, audit, and operational features.
15. Security review, performance testing, staging, and production
    release.

Do not restart or rebuild modules that already exist. First audit the
current codebase, then continue from the actual project state.

------------------------------------------------------------------------

## 21. First-day project audit checklist

Before planning the next development sprint:

-   [ ] Inspect the complete frontend and backend folder structures.
-   [ ] Identify framework, language, database, and tool versions.
-   [ ] Confirm local startup instructions.
-   [ ] Run frontend and backend separately.
-   [ ] Verify database connectivity.
-   [ ] List existing database tables and relationships.
-   [ ] Inventory existing APIs and DTOs.
-   [ ] Inventory frontend routes, pages, and API services.
-   [ ] Identify authentication and authorization implementation.
-   [ ] Run existing tests and record failures.
-   [ ] Identify incomplete modules and known defects.
-   [ ] Create a prioritized backlog based on dependencies and user
    value.
-   [ ] Update the module tracking table with verified statuses.

## 22. Final operating principle

**Inspect → Understand → Plan → Design → Implement → Integrate → Test →
Review → Document → Release → Monitor.**

This workflow is the default process for all SchoolERP development.
Existing working code and approved project decisions take precedence
over generic examples in this document. When requirements conflict with
this workflow, clarify the decision with the project owner and update
the documentation rather than silently changing the system.
