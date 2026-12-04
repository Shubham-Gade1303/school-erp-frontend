# Database audit

Audit date: 2026-12-03 (Asia/Kolkata). Local working-tree snapshot, including pre-existing uncommitted edits. Frontend HEAD 01ae9cac61d942a586b9d2f92bcbf5aa3bcfde1f; backend HEAD ee7076603196939cbb99e63f300a3ff20a6ee41c. Remotes match the supplied GitHub URLs; remote HEADs were not fetched, so parity with GitHub is not asserted.

**Status definitions:** Confirmed means demonstrated by source, compiler, scanner or isolated probe, as individually noted. It does not mean an HTTP exploit/workflow was executed. Suspected means the problematic construction is visible but its runtime/policy preconditions remain unverified. Not Tested is used for the unexecuted scenarios in the execution matrix. Suggested tests are not completed tests.

No application source, existing database, schema, commits or remote repository was changed by this audit. Generated artifacts, temporary Maven copies/caches and frontend build output are separate.

## Model and limits

28 JPA entities model users/teachers, academics, students, enrollment, guardians, addresses, documents, attendance, exams, marks/summaries, fees/payments, activities, discipline, promotion, announcements, notifications and audit logs. Association mappings generally use LAZY and non-null join columns. Student admission and address are one-to-one per student; an admission is not a per-year enrollment history. Student holds only current class section.

No isolated MySQL service/container/client was available in the inspected command environment, and the only configured database is an existing school_erp database with literal credentials. It was not opened. Actual tables, constraints, duplicate rows, indexes, query plans, SQL mode and data volume are **Not Tested**. MySQL driver version is not the MySQL server version. Foreign-key constraints inferred from JPA annotations are not evidence of the live schema.

## Existing constraints and deletion behavior

Student admission number, username/email, subject name/code, year label and standard name have unique mappings. Class section, class subject, teacher assignment, attendance(student,date), marks(student,exam,subject) and performance(student,exam) have composite uniqueness. Receipt number is unique. These protections should prevent ordinary duplicate rows if the actual schema matches; do not report duplicate attendance/admission/marks as already present. Races can still produce an unmapped constraint error (BE-015).

No CascadeType.REMOVE/ALL or orphanRemoval mappings were found. Deleting a referenced class/teacher/exam/year should usually be blocked by database FKs, not cascade-delete active students. Services lack friendly dependency checks; BE-015 covers probable 500 responses. Actual data loss is not asserted. Deleting teacher profile leaves user active (BE-004); scalar documents permit orphans (DB-001).

No explicit @Index, @Version or @Lock was found. MySQL may automatically index FK columns and unique keys; missing indexes must be established by EXPLAIN and actual schema, not assumed from annotation absence. Candidate workload indexes: attendance_date with student_id, exam_id with subject_id/student_id, due_date/status/year for fees, payment_date with student_fee_id. N+1 investigation is BE-020; pagination is BE-019. Money uses BigDecimal, but only FeePayment explicitly sets precision=10,scale=2; inspect generated StudentFees precision/rounding before migration and add request-scale validation as a follow-up.

Finance scenarios and concurrency: BE-008/009; inconsistent enrollment: BE-012/013/014; stale summaries: BE-011.

## DB-001: Documents have no student foreign key or existence check

- Module: Documents/database
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/entity/Documents.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/Documents.java#L21)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/Documents.java`
- Class/component: Documents
- Method/member: studentId mapping / DocumentServiceImpl.validateRequest
- Line: 21

Problematic existing code:

```java
    private Long studentId;

    @Enumerated(EnumType.STRING)
```

**Root cause:** Scalar Long replaces association; service checks only positive ID. No SQL migrations add an FK.

**Steps to reproduce:** Upload valid small file with a positive nonexistent student ID; or delete student with documents only. All future runtime reproductions must use synthetic local data.

**Expected:** Student must exist; lifecycle prevents orphan documents.

**Actual:** Source accepts nonexistent student references and student deletion has no document FK protection. Actual schema not inspected.

**Recommended solution:** Validate existence and add explicit FK/lifecycle policy through a reviewed migration.

**Suggested test:** Unknown-student upload rejected and student/document deletion consistent.

Related evidence: [ServiceImpl/DocumentServiceImpl.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/ServiceImpl/DocumentServiceImpl.java).


## DB-002: Duplicate fees, exams and employee codes lack database constraints

- Module: Database uniqueness
- Layer: Backend
- Severity: High; priority: P1; complexity: M
- Verification status: **Suspected** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/entity/StudentFees.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/StudentFees.java#L12)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/StudentFees.java`
- Class/component: StudentFees
- Method/member: table constraint / createFee
- Line: 12

Problematic existing code:

```java
@Table(name = "student_fees")
@Getter
@Setter
```

**Root cause:** Application exists checks cannot serialize concurrent inserts. StudentFees(student,year,type), Exam(name,year,standard), Teacher.employeeCode lack unique mappings.

**Steps to reproduce:** Concurrently insert identical fee/exam/employee code after both duplicate checks pass. All future runtime reproductions must use synthetic local data.

**Expected:** Exactly one logical record, with conflict response to other request.

**Actual:** Source lacks database invariants; actual schema may have out-of-band constraints and was not inspected.

**Recommended solution:** Inspect/clean duplicates in isolated data then add reviewed unique migrations and conflict mapping.

**Suggested test:** Concurrent duplicate inserts for all three logical keys.

Related evidence: [entity/Exam.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/Exam.java), [entity/Teacher.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/Teacher.java).


## DB-003: Concurrent edits have no optimistic version or conflict check

- Module: Database concurrency
- Layer: Backend
- Severity: Medium; priority: P2; complexity: M
- Verification status: **Suspected** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/entity/Student.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/Student.java#L19)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/Student.java`
- Class/component: Student
- Method/member: updateStudent / entity versioning
- Line: 19

Problematic existing code:

```java
public class Student {

    @Id
```

**Root cause:** No @Version or repository @Lock occurs across first-party source. Updates overwrite full DTO state.

**Steps to reproduce:** Two users read same student, change separate fields, save stale full requests in sequence. All future runtime reproductions must use synthetic local data.

**Expected:** Detect stale edit or merge explicitly.

**Actual:** Last writer can silently overwrite prior changes; concurrent execution not performed.

**Recommended solution:** Use entity version plus conditional HTTP updates and conflict UI, concentrating on enrollment/finance.

**Suggested test:** Barrier-based stale-version update must return conflict and preserve prior change.


## DB-004: Schema evolution relies on uncontrolled ddl-auto update

- Module: Database migrations
- Layer: Backend
- Severity: Medium; priority: P2; complexity: L
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/resources/application.properties](../../school-erp-backend/school-erp-backend/src/main/resources/application.properties#L8)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/resources/application.properties`
- Class/component: application
- Method/member: schema initialization
- Line: 8

Problematic existing code:

```properties
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.open-in-view=false
```

**Root cause:** No Flyway/Liquibase or versioned schema migration files exist in backend repository. Sibling school_erp.sql contains inspection SELECTs, not migrations.

**Steps to reproduce:** Provision clean isolated MySQL and attempt reproducible upgrade from previous version. All future runtime reproductions must use synthetic local data.

**Expected:** Versioned, reviewable schema and data transitions with validation.

**Actual:** Startup attempts automatic mutation; upgrade/recovery cannot be reproduced from migrations. No live schema operation executed.

**Recommended solution:** Introduce baseline and tested migrations, use validate outside disposable development DBs.

**Suggested test:** Fresh-install and previous-version upgrade/rollback rehearsal.


## DB-005: Parent DTO constraints disagree with entity columns

- Module: Parents/database
- Layer: Backend
- Severity: Medium; priority: P2; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/main/java/com/schooleERP/dto/ParentsGuardiansRequest.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/ParentsGuardiansRequest.java#L29)
- Exact path: `D:/SchoolManagementSystem/school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/dto/ParentsGuardiansRequest.java`
- Class/component: ParentsGuardiansRequest
- Method/member: request validation / mapping
- Line: 29

Problematic existing code:

```java
    @Size(max = 20, message = "Phone number must not exceed 20 characters")
    private String phoneNumber;

```

**Root cause:** DTO phone accepts 20 while entity column is 10 and required; occupation is optional/max100 in DTO but required/max50 in entity; email DTO max100 vs column50.

**Steps to reproduce:** Submit 15-character phone, 75-character occupation/email or omit phone/occupation. All future runtime reproductions must use synthetic local data.

**Expected:** Reject invalid input as field error or store consistently with business requirements.

**Actual:** Validation admits payloads that violate mapped columns, leading to DB failures/truncation depending on SQL mode.

**Recommended solution:** Align nullable and length rules across DTO/entity/client and migrate deliberately.

**Suggested test:** Boundary tests at column lengths and null required fields.

Related evidence: [entity/ParentsGuardians.java](../../school-erp-backend/school-erp-backend/src/main/java/com/schooleERP/entity/ParentsGuardians.java).

