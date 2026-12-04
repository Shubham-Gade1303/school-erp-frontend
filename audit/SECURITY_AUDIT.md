# Security audit

Audit date: 2026-12-03 (Asia/Kolkata). Local working-tree snapshot, including pre-existing uncommitted edits. Frontend HEAD 01ae9cac61d942a586b9d2f92bcbf5aa3bcfde1f; backend HEAD ee7076603196939cbb99e63f300a3ff20a6ee41c. Remotes match the supplied GitHub URLs; remote HEADs were not fetched, so parity with GitHub is not asserted.

**Status definitions:** Confirmed means demonstrated by source, compiler, scanner or isolated probe, as individually noted. It does not mean an HTTP exploit/workflow was executed. Suspected means the problematic construction is visible but its runtime/policy preconditions remain unverified. Not Tested is used for the unexecuted scenarios in the execution matrix. Suggested tests are not completed tests.

No application source, existing database, schema, commits or remote repository was changed by this audit. Generated artifacts, temporary Maven copies/caches and frontend build output are separate.

## Boundary and existing protections

Security review and probes were local only. No production credentials were used. No authenticated attack requests, forged JWTs or production/database mutations were sent. BCrypt hashing, signed JWT parsing with expiration verification, per-request enabled/role lookup, method security and explicit localhost CORS origin are present. Invalid/expired JWTs clear authentication; a protected endpoint should then return 401, but this was not exercised. CSRF disablement is consistent with stateless header bearer authentication; no cookie-based authentication was identified.

No confirmed SQL injection or stored HTML XSS path was found. JPA queries inspected use derived/parameterized access. React text rendering and print escapeHtml protect inspected string paths. This is not a proof of absence. CSV injection is separately recorded. File uploads enforce 1 MB, filename restrictions, magic prefixes and extension matching; download is attachment with nosniff. Full-file parser/malware validation was not performed. JWTs in localStorage remain accessible to any future same-origin script/XSS; this is an architectural risk, not a claimed current XSS exploit.

CORS allows only http://localhost:5173, so other origins need deliberate configuration; frontend.url property is currently unused. Browser tooling could not open the local page, preventing CORS/console verification. Parent and student login roles do not exist (roles are ADMIN, PRINCIPAL, TEACHER); lack of parent/student portals is a missing capability, not proof of a bypass.

## Dependency advisory interpretation

Executed npm audit reports 3 high package entries, with react-router-dom propagating react-router advisories. [Raw scan](./evidence/npm-audit.json) has exact affected ranges and advisory links. React Router SSR manifest expansion and turbo-stream deserialization are not shown reachable in this BrowserRouter SPA; follow-redirects affects Node redirect handling, not the demonstrated browser adapter. Package exposure is confirmed; exploit reachability is untested. No Maven advisory scanner was installed/run, so backend dependencies have no CVE clearance.

## SEC-001: Database credentials and JWT signing secret are stored in configuration

- Module: Secrets
- Layer: Backend
- Severity: Critical; priority: P0; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/resources/application.properties](../../school-erp-backend/school-erp-backend/src/main/resources/application.properties#L17)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/resources/application.properties`
- Class/component: application
- Method/member: configuration
- Line: 17

Problematic existing code:

```properties
jwt.secret=[REDACTED]
spring.datasource.username=[REDACTED]
spring.datasource.password=[REDACTED]
```

**Root cause:** Configuration contains literal signing key and database credential values. Values are intentionally redacted from these reports. Anyone with a valid deployed key and an existing username could forge tokens for that username.

**Steps to reproduce:** Inspect configuration key presence without displaying values; assess whether deployed values share this key. All future runtime reproductions must use synthetic local data.

**Expected:** Secrets supplied externally and rotated after repository exposure.

**Actual:** Literal secrets found in local source. Deployment reuse and external exploit were not tested.

**Recommended solution:** Rotate key/credentials, inject environment/secret store values, review history exposure and invalidate old JWTs.

**Suggested test:** Startup with missing secret fails safely; rotated key rejects old test JWTs.


## SEC-002: Payment creation is open to every authenticated role

- Module: Payments authorization
- Layer: Backend
- Severity: High; priority: P0; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/controller/FeePaymentController.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/controller/FeePaymentController.java#L28)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/controller/FeePaymentController.java`
- Class/component: FeePaymentController
- Method/member: createPayment
- Line: 28

Problematic existing code:

```java
    @PostMapping

    public ResponseEntity<FeePaymentResponse> createPayment(
```

**Root cause:** POST lacks @PreAuthorize while PUT/DELETE are ADMIN/PRINCIPAL only. SecurityConfig.anyRequest().authenticated() permits a TEACHER account.

**Steps to reproduce:** After build fix, authenticate as teacher and POST a valid fee payment for any known fee ID. All future runtime reproductions must use synthetic local data.

**Expected:** Only authorized finance roles can create payments.

**Actual:** Source filter/controller policy authorizes teacher creation; HTTP exploit not executed.

**Recommended solution:** Apply explicit finance role and object-scope policy to all payment mutations.

**Suggested test:** TEACHER POST=403 and authorized ADMIN/PRINCIPAL succeeds.


## SEC-003: Student and result access is not scoped to teacher assignments

- Module: Student privacy / object authorization
- Layer: Backend
- Severity: High; priority: P1; complexity: L
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/controller/StudentMarksController.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/controller/StudentMarksController.java#L25)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/controller/StudentMarksController.java`
- Class/component: StudentMarksController
- Method/member: getMarksByStudent / addMarks / updateMarks
- Line: 25

Problematic existing code:

```java
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL', 'TEACHER')")
    public ResponseEntity<StudentMarksResponse> addMarks(@Valid @RequestBody StudentMarksRequest request) {

```

**Root cause:** Role gates allow any teacher to address any student/marks record. Services do not consult authenticated principal or TeacherClassSubjectAssignment. Attendance, student, guardian, document and discipline reads similarly lack assigned-class checks.

**Steps to reproduce:** Use teacher A with no assignment to student B; request B marks/documents and submit B marks/attendance. All future runtime reproductions must use synthetic local data.

**Expected:** Apply documented need-to-know assignment scope; deny unrelated teacher access.

**Actual:** Source permits cross-assignment reads and selected writes. No unauthenticated bypass claimed. Runtime tests blocked.

**Recommended solution:** Centralize principal-based assignment/enrollment scope in service/repository queries; define school-wide staff exceptions explicitly.

**Suggested test:** Two teachers and two classes: cross-scope reads/writes denied, permitted own-class operations succeed.

Related evidence: [ServiceImpl/StudentMarksServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentMarksServiceImpl.java), [controller/DocumentController.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/controller/DocumentController.java), [controller/StudentAttendanceController.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/controller/StudentAttendanceController.java).


## SEC-004: Teachers can read and mark other users notifications

- Module: Notifications authorization
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/controller/NotificationController.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/controller/NotificationController.java#L93)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/controller/NotificationController.java`
- Class/component: NotificationController
- Method/member: getAllNotifications / getNotificationsByUser / markAsRead
- Line: 93

Problematic existing code:

```java
    @PutMapping("/{id}/read")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRINCIPAL', 'TEACHER')")
    public ResponseEntity<NotificationResponse> markAsRead(
```

**Root cause:** Any TEACHER passes role gates; service selects supplied ID/userId and never compares notification owner to principal.

**Steps to reproduce:** Teacher A requests user B notifications or marks one of B notification IDs read. All future runtime reproductions must use synthetic local data.

**Expected:** Only owner or explicitly authorized administrator accesses private notification content/state.

**Actual:** Source permits cross-user reading and mutation. Runtime not executed.

**Recommended solution:** Derive recipient from principal and enforce owner checks for list/detail/read.

**Suggested test:** Cross-user list/detail/read tests with unrelated teachers.

Related evidence: [ServiceImpl/NotificationServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/NotificationServiceImpl.java).


## SEC-005: Password replacement does not revoke existing JWTs

- Module: Authentication
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/security/JwtAuthenticationFilter.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/security/JwtAuthenticationFilter.java#L63)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/security/JwtAuthenticationFilter.java`
- Class/component: JwtAuthenticationFilter
- Method/member: doFilterInternal
- Line: 63

Problematic existing code:

```java
                User user = userRepo.findByUsername(username)
                        .orElseThrow(() ->
                                new RuntimeException("User not found"));
```

**Root cause:** Filter checks signature/expiry and current enabled/role only. Password replacement does not change token version or check passwordChangedAt. Teacher update exposes replacement despite missing user lifecycle endpoints.

**Steps to reproduce:** Login teacher, replace password via authorized teacher update, then reuse previously issued token. All future runtime reproductions must use synthetic local data.

**Expected:** Old sessions rejected after administrative password reset or compromise.

**Actual:** Source old token remains valid until one-hour expiration while user enabled. Runtime token test not executed.

**Recommended solution:** Add token version/password-change timestamp validation or revocation mechanism and clear sessions.

**Suggested test:** Old JWT rejected immediately after replacement; newly issued JWT accepted.

Related evidence: [ServiceImpl/TeacherServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/TeacherServiceImpl.java), [security/JWTService.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/security/JWTService.java).


## SEC-006: Mutable teacher usernames can transfer old token identity

- Module: Authentication identity
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/TeacherServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/TeacherServiceImpl.java#L75)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/TeacherServiceImpl.java`
- Class/component: TeacherServiceImpl
- Method/member: updateTeacher
- Line: 75

Problematic existing code:

```java
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());

```

**Root cause:** JWT subject is username; teacher edit permits username mutation unlike UserService. Reusing the old name for another account makes a still-valid old JWT resolve to the new user and its role.

**Steps to reproduce:** Issue teacher X token; rename X to Y; create another user named X; reuse former X token. All future runtime reproductions must use synthetic local data.

**Expected:** Token stays bound to immutable original user or is revoked.

**Actual:** Filter resolves username to whichever row currently owns X, allowing identity transfer if workflow conditions occur. Not executed over HTTP.

**Recommended solution:** Use immutable user ID subject and versioned sessions; enforce consistent username mutation policy.

**Suggested test:** Rename/reuse username never changes identity/role of previously issued token.

Related evidence: [security/JWTService.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/security/JWTService.java), [security/JwtAuthenticationFilter.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/security/JwtAuthenticationFilter.java).


## SEC-007: Audit log identity is client supplied and mutations are not automatically audited

- Module: Audit integrity
- Layer: Backend
- Severity: Medium; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/AuditLogServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/AuditLogServiceImpl.java#L35)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/AuditLogServiceImpl.java`
- Class/component: AuditLogServiceImpl
- Method/member: createAuditLog
- Line: 35

Problematic existing code:

```java
        auditLog.setUser(user);
        auditLog.setAction(request.getAction());
        auditLog.setEntityName(request.getEntityName());
```

**Root cause:** Request chooses userId/action/entity/ipAddress, principals can attribute events to another user; no business services call AuditLogService. Admin deletion removes evidence.

**Steps to reproduce:** As principal create log attributed to someone else; modify student and inspect whether automatic log call exists. All future runtime reproductions must use synthetic local data.

**Expected:** Server records actual actor/action/object atomically, with protected retention.

**Actual:** Audit endpoint persists client claims; normal mutations have no audit hook. Runtime not executed.

**Recommended solution:** Server-side audited events from authenticated principal, append-only retention and controlled archival.

**Suggested test:** Mutation generates one immutable event with actual actor even when request supplies fake identity.


## SEC-008: School rows do not establish tenant isolation

- Module: School tenancy
- Layer: Backend
- Severity: High; priority: P1; complexity: XL
- Verification status: **Suspected** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/entity/Student.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/Student.java#L51)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/Student.java`
- Class/component: Student
- Method/member: school ownership model
- Line: 51

Problematic existing code:

```java
    private ClassSection classSection;

    @Column(nullable = false)
```

**Root cause:** Users, students, years and classes have no school ownership link or tenant query scope; SchoolInformation is a standalone CRUD entity. A multi-school isolation guarantee cannot be enforced.

**Steps to reproduce:** If deployment serves multiple schools, create two school records and inspect ownership/filtering of users and students. All future runtime reproductions must use synthetic local data.

**Expected:** Data must be constrained to authenticated school in a multi-school deployment.

**Actual:** No tenant boundary exists in model. Single-school deployment intent is unknown; cross-school exploit not tested.

**Recommended solution:** Confirm single-school vs multi-tenant design; if multi-school, add reviewed ownership model, scoped uniqueness and mandatory tenant filters.

**Suggested test:** Two-school cross-tenant ID access and writes rejected for every module.

Related evidence: [entity/User.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/User.java), [entity/SchoolInformation.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/SchoolInformation.java).


## SEC-009: Login has no in-application brute-force controls

- Module: Authentication hardening
- Layer: Backend
- Severity: Medium; priority: P2; complexity: M
- Verification status: **Suspected** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/AuthServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/AuthServiceImpl.java#L26)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/AuthServiceImpl.java`
- Class/component: AuthServiceImpl
- Method/member: login
- Line: 26

Problematic existing code:

```java
    public LoginResponse login(LoginRequest request) {

        User user = userRepo.findByUsername(request.getUsername())
```

**Root cause:** No throttling, attempt counter or temporary lock appears in application security/login code. External gateway protection is unknown.

**Steps to reproduce:** Review infrastructure and run bounded repeated invalid local logins once backend builds. All future runtime reproductions must use synthetic local data.

**Expected:** Bounded attempts with monitoring and policy-driven cooldown.

**Actual:** Source has unlimited login path; no load/security attack was run.

**Recommended solution:** Implement gateway/application rate controls with safe account lockout policy and monitoring.

**Suggested test:** Local bounded attempt test verifies cooldown without revealing account existence.


## SEC-010: CSV export does not neutralize spreadsheet formulas

- Module: Results export
- Layer: Frontend
- Severity: Medium; priority: P2; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/pages/results/ExaminationResultsPage.tsx](../src/pages/results/ExaminationResultsPage.tsx#L404)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/pages/results/ExaminationResultsPage.tsx`
- Class/component: ExaminationResultsPage
- Method/member: exportResults
- Line: 404

Problematic existing code:

```typescript
  const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
```

**Root cause:** CSV quotes and doubles quote characters but leaves leading =,+,-,@ or control characters in user-supplied names/labels. Quotes do not stop spreadsheet formula interpretation.

**Steps to reproduce:** Set permitted student firstName to =1+1, export results and inspect CSV; open only in an isolated spreadsheet test. All future runtime reproductions must use synthetic local data.

**Expected:** User strings remain literal cells.

**Actual:** Source exports formula-prefixed strings unchanged inside CSV quoting; spreadsheet execution not tested.

**Recommended solution:** Apply spreadsheet-safe cell escaping before CSV quoting and document round-trip tradeoff.

**Suggested test:** Formula prefixes, tabs/newlines and normal Unicode names exported safely.


## SEC-011: Dependency scan reports vulnerable installed package versions

- Module: Dependencies
- Layer: Frontend
- Severity: High; priority: P2; complexity: S
- Verification status: **Confirmed** (executed dependency scan; application exploit not established)
- File: [package-lock.json](../package-lock.json#L3049)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/package-lock.json`
- Class/component: package-lock.json
- Method/member: dependency resolution
- Line: 3049

Problematic existing code:

```json
    "node_modules/react-router": {
      "version": "7.18.4",
      "resolved": "https://registry.npmjs.org/react-router/-/react-router-7.18.4.tgz",
```

**Root cause:** Executed npm audit reports three high package entries: react-router, react-router-dom and follow-redirects. This does not establish reachable application exploitation.

**Steps to reproduce:** Run npm audit --json against the lockfile and review advisory prerequisites. All future runtime reproductions must use synthetic local data.

**Expected:** Dependency baseline without applicable unresolved high advisories.

**Actual:** Scan identifies installed affected versions; BrowserRouter SPA does not demonstrate SSR/data-deserializer or Node redirect paths.

**Recommended solution:** Review advisories and upgrade to compatible fixed versions, then rebuild and regression-test. No audit fix was run.

**Suggested test:** Repeat dependency scan plus routing/auth/build checks; investigate feature reachability.

