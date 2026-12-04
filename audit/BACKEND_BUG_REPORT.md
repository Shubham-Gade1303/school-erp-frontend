# Backend bug report

Audit date: 2026-12-03 (Asia/Kolkata). Local working-tree snapshot, including pre-existing uncommitted edits. Frontend HEAD 01ae9cac61d942a586b9d2f92bcbf5aa3bcfde1f; backend HEAD ee7076603196939cbb99e63f300a3ff20a6ee41c. Remotes match the supplied GitHub URLs; remote HEADs were not fetched, so parity with GitHub is not asserted.

**Status definitions:** Confirmed means demonstrated by source, compiler, scanner or isolated probe, as individually noted. It does not mean an HTTP exploit/workflow was executed. Suspected means the problematic construction is visible but its runtime/policy preconditions remain unverified. Not Tested is used for the unexecuted scenarios in the execution matrix. Suggested tests are not completed tests.

No application source, existing database, schema, commits or remote repository was changed by this audit. Generated artifacts, temporary Maven copies/caches and frontend build output are separate.

## BE-001: Backend cannot compile: DTO getter contracts disagree

- Module: User management
- Layer: Backend
- Severity: Critical; priority: P0; complexity: S
- Verification status: **Confirmed** (executed compiler evidence)
- File: [src/main/java/com/schooleERP/ServiceImpl/UserServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/UserServiceImpl.java#L51)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/UserServiceImpl.java`
- Class/component: UserServiceImpl
- Method/member: updateUser / changePassword
- Line: 51

Problematic existing code:

```java
        String username = request.getUsername().trim();
        String email = request.getEmail().trim();

```

**Root cause:** UserUpdateRequest.UserName generates getUserName(), while the service calls getUsername() at line 120. ChangePasswordRequest.oldPassword generates getOldPassword(), while changePassword calls getCurrentPassword() at line 219.

**Steps to reproduce:** Build the unchanged backend with Maven and a usable JDK. All future runtime reproductions must use synthetic local data.

**Expected:** Successful compilation.

**Actual:** Maven package failed with both cannot-find-symbol errors. No backend tests or startup can follow.

**Recommended solution:** Align DTO properties and service accessors; retain an explicit JSON contract and rebuild.

**Suggested test:** Clean Maven compile, DTO serialization tests, then the full test phase.

Related evidence: [dto/UserUpdateRequest.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/UserUpdateRequest.java), [dto/ChangePasswordRequest.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/ChangePasswordRequest.java).


## BE-002: User lifecycle service methods have no HTTP endpoints

- Module: User management
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/controller/UserController.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/controller/UserController.java#L14)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/controller/UserController.java`
- Class/component: UserController
- Method/member: controller mappings
- Line: 14

Problematic existing code:

```java
@RequestMapping("/api/users")
public class UserController    {
    private final UserService userService;
```

**Root cause:** Only POST and GET collection mappings exist; service methods for self profile, password change/reset, status and update are never mapped. SecurityConfig allow-list entries do not create endpoints.

**Steps to reproduce:** Inspect controller mappings; after compilation is fixed request GET /api/users/me and PATCH /api/users/me/change-password. All future runtime reproductions must use synthetic local data.

**Expected:** Documented self-service and administrator lifecycle actions are callable.

**Actual:** No matching controller handlers exist; runtime HTTP status was not tested.

**Recommended solution:** Expose and authorize the existing operations with principal-derived self identity; add client flows.

**Suggested test:** Endpoint contract tests including self/other users and admin/non-admin requests.

Related evidence: [service/UserService.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/service/UserService.java).


## BE-003: Teacher profile edits without a new password fail validation

- Module: Teacher management
- Layer: Backend
- Severity: High; priority: P1; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/dto/TeacherRequest.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/TeacherRequest.java#L30)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/TeacherRequest.java`
- Class/component: TeacherRequest
- Method/member: password validation / updateTeacher
- Line: 30

Problematic existing code:

```java
    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must contain at least 6 characters")
    private String password;
```

**Root cause:** Create and update share TeacherRequest with @NotBlank password; frontend updateTeacher removes blank passwords.

**Steps to reproduce:** Edit an existing teacher name and leave password blank. All future runtime reproductions must use synthetic local data.

**Expected:** Profile updates and existing password remains unchanged.

**Actual:** Frontend probe confirms password omitted; @Valid PUT will reject it before the service optional-password branch. HTTP reproduction is blocked by BE-001.

**Recommended solution:** Use separate create/update DTOs or validation groups; validate a replacement password only when supplied.

**Suggested test:** PUT profile-only update succeeds and stored password hash stays identical.

Related evidence: [controller/TeacherController.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/controller/TeacherController.java), [ServiceImpl/TeacherServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/TeacherServiceImpl.java).


## BE-004: Deleting teacher leaves an enabled login account

- Module: Teacher management
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/TeacherServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/TeacherServiceImpl.java#L273)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/TeacherServiceImpl.java`
- Class/component: TeacherServiceImpl
- Method/member: deleteTeacher
- Line: 273

Problematic existing code:

```java
        teacherRepo.delete(teacher);
    }

```

**Root cause:** Teacher owns a non-cascading User reference; deleteTeacher deletes only the profile and never disables/deletes its User.

**Steps to reproduce:** Create teacher without dependent assignments, delete the teacher, then attempt login with its former credentials. All future runtime reproductions must use synthetic local data.

**Expected:** Deleted staff cannot authenticate.

**Actual:** Source leaves user.enabled true and AuthService still accepts that user; live login not executed.

**Recommended solution:** Define staff deprovisioning; disable user and revoke tokens atomically while retaining necessary historical records.

**Suggested test:** Teacher deletion prevents fresh login and rejects preexisting tokens.

Related evidence: [entity/Teacher.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/Teacher.java), [ServiceImpl/AuthServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/AuthServiceImpl.java).


## BE-005: Class-section detail mapping traverses detached lazy relationships

- Module: Class management
- Layer: Backend
- Severity: High; priority: P1; complexity: S
- Verification status: **Suspected** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/ClassSectionServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/ClassSectionServiceImpl.java#L128)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/ClassSectionServiceImpl.java`
- Class/component: ClassSectionServiceImpl
- Method/member: getClassSectionById / mapEntityToResponse
- Line: 128

Problematic existing code:

```java
                classSectionRepo.findById(id)
                        .orElseThrow(() ->
                                new IllegalArgumentException( "Class section not found with id: " + id));
```

**Root cause:** Service has no transaction; findById returns lazy AcademicYear/Standard relations and mapper reads their names after repository transaction ends. open-in-view is false. List methods already use fetch-join queries.

**Steps to reproduce:** With seeded section and related year/standard call GET /api/class-sections/{id}. All future runtime reproductions must use synthetic local data.

**Expected:** 200 with complete section DTO.

**Actual:** Likely LazyInitializationException during mapping; not executed against a database.

**Recommended solution:** Use existing findByIdWithDetails or transactional read boundary.

**Suggested test:** Integration test detail lookup with open-in-view=false.

Related evidence: [repository/ClassSectionRepo.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/repository/ClassSectionRepo.java).


## BE-006: Audit-log reads traverse detached lazy User

- Module: Audit logs
- Layer: Backend
- Severity: Medium; priority: P2; complexity: S
- Verification status: **Suspected** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/AuditLogServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/AuditLogServiceImpl.java#L119)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/AuditLogServiceImpl.java`
- Class/component: AuditLogServiceImpl
- Method/member: getAllAuditLogs / mapToResponse
- Line: 119

Problematic existing code:

```java
                auditLog.getUser().getUsername(),
                auditLog.getAction(),
                auditLog.getEntityName(),
```

**Root cause:** Read methods have no transaction/fetch join, AuditLog.user is LAZY, open-in-view=false. Reading username needs entity initialization.

**Steps to reproduce:** Seed log, call list and detail endpoints. All future runtime reproductions must use synthetic local data.

**Expected:** 200 mapped logs.

**Actual:** Likely detached-proxy failure on username access; not runtime-tested.

**Recommended solution:** Read-only transaction or DTO projection with user username.

**Suggested test:** List/detail integration tests with persistence context closed.

Related evidence: [entity/AuditLog.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/AuditLog.java).


## BE-007: Academic-year activation is not atomic or concurrency safe

- Module: Academic year
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Suspected** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/AcademicYearServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/AcademicYearServiceImpl.java#L39)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/AcademicYearServiceImpl.java`
- Class/component: AcademicYearServiceImpl
- Method/member: createAcademicYear / updateAcademicYear
- Line: 39

Problematic existing code:

```java
            deactivateCurrentAcademicYear();
        }

```

**Root cause:** Deactivation and save occur in separate repository transactions. No service transaction, lock or database invariant enforces one active year.

**Steps to reproduce:** Inject failure after deactivating old year; concurrently activate two different years. All future runtime reproductions must use synthetic local data.

**Expected:** Exactly one active year after successful switch and old state restored on failure.

**Actual:** Source permits intermediate no-active-year state and concurrent multiple active rows. Neither interleaving was executed.

**Recommended solution:** Transactional activation plus serialized lock/database invariant; validate rollback.

**Suggested test:** Barrier-based concurrent activation and failure-injection integration tests.


## BE-008: Concurrent payments can exceed outstanding fee

- Module: Payments
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Suspected** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/FeePaymentServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/FeePaymentServiceImpl.java#L49)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/FeePaymentServiceImpl.java`
- Class/component: FeePaymentServiceImpl
- Method/member: createPayment / updatePayment
- Line: 49

Problematic existing code:

```java
        BigDecimal totalPaid = calculateTotalPaid(studentFee);

        // Calculate outstanding amount
```

**Root cause:** Balance is read and checked without locking StudentFees or versioning. Different receipts can both pass against the same balance.

**Steps to reproduce:** Against fee 100, synchronize two 80 payments with distinct receipts before either commits. All future runtime reproductions must use synthetic local data.

**Expected:** At most one succeeds; total paid never exceeds amount.

**Actual:** Read-check-write sequence permits 160 total; runtime concurrency not executed.

**Recommended solution:** Lock fee ledger row for every payment mutation and fee adjustment; enforce idempotency.

**Suggested test:** Two concurrent payment requests assert total<=100 and correct status.


## BE-009: Fee edits can invalidate already-recorded payments

- Module: Fees
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/StudentFeesServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentFeesServiceImpl.java#L213)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentFeesServiceImpl.java`
- Class/component: StudentFeesServiceImpl
- Method/member: createFee / updateFee
- Line: 213

Problematic existing code:

```java
        existingFee.setAmount(request.getAmount());
        existingFee.setDueDate(request.getDueDate());
        existingFee.setStatus(request.getStatus());
```

**Root cause:** Fee service has no payment repository dependency; amount, student, year and status can be replaced independently of payments.

**Steps to reproduce:** Create fee 100 and payment 80; change fee to 50 or another student; alternatively create fee with status PAID and no payments. All future runtime reproductions must use synthetic local data.

**Expected:** Reject amount below settled total and preserve ledger ownership; derive settlement status.

**Actual:** Source accepts updates and arbitrary status without reconciling existing ledger. HTTP scenario not executed.

**Recommended solution:** Define immutable ledger ownership, guarded amount adjustments, derived status and auditable reversals.

**Suggested test:** Amount reduction, ownership reassignment and fabricated PAID tests.


## BE-010: Marks accept unrelated exam class/year and unassigned subject

- Module: Exams and results
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/StudentMarksServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentMarksServiceImpl.java#L72)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentMarksServiceImpl.java`
- Class/component: StudentMarksServiceImpl
- Method/member: addMarks / updateMarks
- Line: 72

Problematic existing code:

```java
        studentMarks.setExam(exam);
        studentMarks.setSubject(subject);
        studentMarks.setMarksObtained(request.getMarksObtained());
```

**Root cause:** Only existence, numeric bounds and duplicate key are checked; no student enrollment vs exam standard/year or class-subject curriculum check.

**Steps to reproduce:** Submit marks for a student in grade 5 against grade 10 exam and an existing unrelated subject. All future runtime reproductions must use synthetic local data.

**Expected:** Reject incompatible exam/student/subject combination.

**Actual:** Source persists independent existing IDs; HTTP scenario not executed.

**Recommended solution:** Validate historical enrollment for exam year and its allowed subjects; apply assignment authorization too.

**Suggested test:** Cross-grade/year/subject negative integration cases.


## BE-011: Stored performance summaries become stale after marks changes

- Module: Results
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/StudentMarksServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentMarksServiceImpl.java#L277)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentMarksServiceImpl.java`
- Class/component: StudentMarksServiceImpl
- Method/member: addMarks / updateMarks / deleteMarks
- Line: 277

Problematic existing code:

```java
        studentMarksRepo.delete(studentMarks);
    }

```

**Root cause:** Summary is materialized separately; marks CRUD never invalidates or recomputes StudentPerformanceSummary.

**Steps to reproduce:** Generate summary, update/delete marks, then fetch summary. All future runtime reproductions must use synthetic local data.

**Expected:** Summary reflects latest permitted marks or is explicitly versioned/published.

**Actual:** Existing stored summary remains unchanged; frontend results independently recompute another value.

**Recommended solution:** Compute on read or refresh/invalidate transactionally, with publication/version semantics.

**Suggested test:** Change marks after summary generation and compare both result APIs.

Related evidence: [ServiceImpl/StudentPerformanceSummaryServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentPerformanceSummaryServiceImpl.java).


## BE-012: Admission placement can disagree with student placement

- Module: Admissions
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/StudentAdmissionServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentAdmissionServiceImpl.java#L81)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentAdmissionServiceImpl.java`
- Class/component: StudentAdmissionServiceImpl
- Method/member: createAdmission / updateAdmission
- Line: 81

Problematic existing code:

```java
        admission.setClassSection(classSection);
        admission.setAdmissionDate(request.getAdmissionDate());
        admission.setAdmissionStatus(request.getAdmissionStatus());
```

**Root cause:** Service validates section against supplied year/standard but does not match or synchronize Student.classSection. Student updates can also change placement independently.

**Steps to reproduce:** Student belongs to section A; submit admission for compatible section B. All future runtime reproductions must use synthetic local data.

**Expected:** Single authoritative placement or deliberate historical enrollment model.

**Actual:** Admission B and current Student A coexist with no reconciliation.

**Recommended solution:** Separate immutable yearly enrollment from current placement and validate transactional transitions.

**Suggested test:** Admission and student directory agree after creation, transfer and promotion.


## BE-013: Promotion accepts inconsistent years, standards and inactive destination

- Module: Promotion
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/StudentPromotionHistoryServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentPromotionHistoryServiceImpl.java#L100)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentPromotionHistoryServiceImpl.java`
- Class/component: StudentPromotionHistoryServiceImpl
- Method/member: createPromotion / updatePromotion
- Line: 100

Problematic existing code:

```java
        student.setClassSection(toClassSection);
        studentRepo.save(student);

```

**Root cause:** Independent ID existence is checked, but neither section-to-year/standard consistency, chronology nor destination activity is checked.

**Steps to reproduce:** Promote using destination section from a different year than toAcademicYearId, or an inactive section. All future runtime reproductions must use synthetic local data.

**Expected:** Reject inconsistent/inactive destination and invalid progression.

**Actual:** Source changes placement and records contradictory history.

**Recommended solution:** Validate both section triples, forward year/progression policy, active destination and enrollment transition.

**Suggested test:** Mismatched triples, backwards/same year and inactive destination cases.


## BE-014: Editing old promotion rewinds current student placement

- Module: Promotion
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/StudentPromotionHistoryServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentPromotionHistoryServiceImpl.java#L100)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentPromotionHistoryServiceImpl.java`
- Class/component: StudentPromotionHistoryServiceImpl
- Method/member: updatePromotion
- Line: 100

Problematic existing code:

```java
        student.setClassSection(toClassSection);
        studentRepo.save(student);

```

**Root cause:** updatePromotion unconditionally assigns the edited historical destination; it does not verify that this is the latest transition or that the student remains at the source.

**Steps to reproduce:** Promote A to B, then B to C; edit remarks on the first A-to-B history row. All future runtime reproductions must use synthetic local data.

**Expected:** History annotation does not move student out of C.

**Actual:** Source sets current placement back to B.

**Recommended solution:** Make transitions immutable; allow annotation-only changes and explicit guarded reversal workflow.

**Suggested test:** Editing old remarks preserves latest placement.


## BE-015: Missing resources and constraint failures produce incorrect HTTP errors

- Module: REST errors
- Layer: Backend
- Severity: Medium; priority: P2; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/exception/GlobalExceptionHandler.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/exception/GlobalExceptionHandler.java#L29)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/exception/GlobalExceptionHandler.java`
- Class/component: GlobalExceptionHandler
- Method/member: handleIllegalArgumentException / handleGeneralException
- Line: 29

Problematic existing code:

```java
        return build(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

```

**Root cause:** Missing IDs use IllegalArgumentException (400) or RuntimeException (500). Generic handler also catches database constraint violations instead of 409 and may catch framework parameter errors.

**Steps to reproduce:** GET a nonexistent student/activity; delete a referenced class/teacher; race duplicate inserts. All future runtime reproductions must use synthetic local data.

**Expected:** 404 missing resource; 409 dependency/uniqueness conflict; 400 malformed input.

**Actual:** Code maps missing student to 400 and missing activity/FK conflict to generic 500; actual HTTP requests not executed.

**Recommended solution:** Typed resource/conflict exceptions and explicit framework/constraint handlers.

**Suggested test:** Contract suite for 400/401/403/404/409/413/500.


## BE-016: Student API permits future birth date and inactive class placement

- Module: Students
- Layer: Backend
- Severity: Medium; priority: P2; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/dto/StudentRequest.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/StudentRequest.java#L35)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/StudentRequest.java`
- Class/component: StudentRequest
- Method/member: dateOfBirth validation / StudentServiceImpl.getClassSection
- Line: 35

Problematic existing code:

```java
    private LocalDate dateOfBirth;

    @NotBlank(message = "Gender is required")
```

**Root cause:** DOB is only @NotNull; class loader checks existence but no active flag. Frontend admission has stronger rules than direct API.

**Steps to reproduce:** Create/update student with tomorrow DOB or existing inactive class section. All future runtime reproductions must use synthetic local data.

**Expected:** Reject future DOB and disallowed placement.

**Actual:** Source validation accepts them; live requests not run.

**Recommended solution:** Add @PastOrPresent and explicit active enrollment checks with historical update policy.

**Suggested test:** Future birthday, inactive section and invalid ID negative tests.

Related evidence: [ServiceImpl/StudentServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentServiceImpl.java).


## BE-017: Attendance, fee and admission statuses accept arbitrary values

- Module: Workflow validation
- Layer: Backend
- Severity: Medium; priority: P2; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/dto/StudentAttendanceRequest.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/StudentAttendanceRequest.java#L28)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/StudentAttendanceRequest.java`
- Class/component: StudentAttendanceRequest
- Method/member: status validation / markAttendance
- Line: 28

Problematic existing code:

```java
    private String status;

    @Size(max = 200)
```

**Root cause:** @NotBlank/@Size allow arbitrary status; fee/admission status and payment method use the same unconstrained string approach.

**Steps to reproduce:** Submit attendance status BANANA; query attendance dashboard expecting PRESENT/ABSENT. All future runtime reproductions must use synthetic local data.

**Expected:** Only documented states/methods; canonical case.

**Actual:** Unknown states persist and dashboard ignores them in totals.

**Recommended solution:** Enums or allow-lists and business transition validation; migrate existing invalid states after approval.

**Suggested test:** Reject unknown and normalize allowed status/method inputs.

Related evidence: [dto/StudentFeesRequest.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/StudentFeesRequest.java), [dto/StudentAdmissionRequest.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/StudentAdmissionRequest.java), [dto/FeePaymentRequest.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/FeePaymentRequest.java).


## BE-018: Active announcements include future publication dates

- Module: Notices
- Layer: Backend
- Severity: Medium; priority: P2; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/AnnouncementServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/AnnouncementServiceImpl.java#L108)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/AnnouncementServiceImpl.java`
- Class/component: AnnouncementServiceImpl
- Method/member: getActiveAnnouncements / getActiveAnnouncementsByAudience
- Line: 108

Problematic existing code:

```java
        return announcementRepo.findByActiveTrue()
                .stream()
                .map(this::mapToResponse)
```

**Root cause:** Active queries ignore publishedAt, although it is client supplied and may be in the future.

**Steps to reproduce:** Create active announcement with future publishedAt; call active list. All future runtime reproductions must use synthetic local data.

**Expected:** Future publication stays hidden until publication time.

**Actual:** Query returns it immediately; runtime not executed.

**Recommended solution:** Filter publication time using a defined timezone/clock and apply audience authorization.

**Suggested test:** Fixed-clock before/at/after publication tests.


## BE-019: Bulk list APIs are unbounded

- Module: Cross-module performance
- Layer: Backend
- Severity: Medium; priority: P2; complexity: L
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/StudentServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentServiceImpl.java#L55)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentServiceImpl.java`
- Class/component: StudentServiceImpl
- Method/member: getAllStudents
- Line: 55

Problematic existing code:

```java
        return studentRepo.findAll()
                .stream()
                .map(this::mapToResponse)
```

**Root cause:** Controllers return complete Lists; no Pageable in first-party source. Payments/fees/records also load full tables.

**Steps to reproduce:** Populate large student, attendance and payment tables; load dashboard/directory. All future runtime reproductions must use synthetic local data.

**Expected:** Bounded pageable/filterable APIs and server-side aggregation.

**Actual:** All rows are loaded and serialized; latency/memory were not measured.

**Recommended solution:** Add bounded pagination, filters and aggregate dashboard endpoints, updating clients together.

**Suggested test:** Large-fixture response-size, query-count and latency budget tests.


## BE-020: Lazy DTO mapping can trigger N+1 queries

- Module: Cross-module performance
- Layer: Backend
- Severity: Medium; priority: P2; complexity: M
- Verification status: **Suspected** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/ServiceImpl/StudentServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentServiceImpl.java#L202)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/StudentServiceImpl.java`
- Class/component: StudentServiceImpl
- Method/member: getAllStudents / mapToResponse
- Line: 202

Problematic existing code:

```java
                    classSection.getStandard().getStandardName()
            );
        }
```

**Root cause:** findAll plus per-student lazy class/year/standard dereferences has no fetch plan or batch configuration. Many other list mappers have the same pattern.

**Steps to reproduce:** Load many students spread across many class sections and count SQL statements. All future runtime reproductions must use synthetic local data.

**Expected:** Query count bounded independently of row count.

**Actual:** Potential additional select per distinct relationship; actual query counts not measured.

**Recommended solution:** DTO projections/fetch joins and batch fetching where appropriate; retain document metadata projections.

**Suggested test:** Hibernate statistics query-count test over 10/100/1000 rows.

