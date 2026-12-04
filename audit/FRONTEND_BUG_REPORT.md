# Frontend bug report

Audit date: 2026-12-03 (Asia/Kolkata). Local working-tree snapshot, including pre-existing uncommitted edits. Frontend HEAD 01ae9cac61d942a586b9d2f92bcbf5aa3bcfde1f; backend HEAD ee7076603196939cbb99e63f300a3ff20a6ee41c. Remotes match the supplied GitHub URLs; remote HEADs were not fetched, so parity with GitHub is not asserted.

**Status definitions:** Confirmed means demonstrated by source, compiler, scanner or isolated probe, as individually noted. It does not mean an HTTP exploit/workflow was executed. Suspected means the problematic construction is visible but its runtime/policy preconditions remain unverified. Not Tested is used for the unexecuted scenarios in the execution matrix. Suggested tests are not completed tests.

No application source, existing database, schema, commits or remote repository was changed by this audit. Generated artifacts, temporary Maven copies/caches and frontend build output are separate.

## FE-001: UTC comparison hides valid exams in Indian timezone

- Module: Dashboard / reminders
- Layer: Frontend
- Severity: High; priority: P1; complexity: S
- Verification status: **Confirmed** (executed extracted-source probe)
- File: [src/components/dashboard/DashboardScreen.tsx](../src/components/dashboard/DashboardScreen.tsx#L1090)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/components/dashboard/DashboardScreen.tsx`
- Class/component: DashboardScreen
- Method/member: isValidDate / getUpcomingExams / isDateInExamRange
- Line: 1090

Problematic existing code:

```typescript
function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
```

**Root cause:** Parses date at local midnight then compares UTC toISOString calendar day; in Asia/Kolkata UTC day is previous day. AppLayout duplicates this validator.

**Steps to reproduce:** Execute extracted source validators with TZ=Asia/Kolkata and input 2026-12-03. All future runtime reproductions must use synthetic local data.

**Expected:** Both validators return true and calendar/reminders show scheduled exams.

**Actual:** Both returned false in executed probes.

**Recommended solution:** Validate round-tripped local year/month/day or parse date-only components without UTC conversion.

**Suggested test:** Same valid/invalid date set in Kolkata, UTC and Los Angeles; verify calendar and reminders.


## FE-002: Admission duplicate-number check calls nonexistent endpoint

- Module: Admissions integration
- Layer: Frontend
- Severity: Medium; priority: P2; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/services/studentService.ts](../src/services/studentService.ts#L32)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/services/studentService.ts`
- Class/component: studentService
- Method/member: checkAdmissionNumberExists
- Line: 32

Problematic existing code:

```typescript
    `${studentsPath}/admission-number/exists`,
    {
      params: { value },
```

**Root cause:** Frontend expects GET with query value and {exists:boolean}; StudentController has no matching mapping.

**Steps to reproduce:** Enter/blur syntactically valid admission number in admission wizard. All future runtime reproductions must use synthetic local data.

**Expected:** Working duplicate check and field-specific message.

**Actual:** Request has no backend handler; wizard catches it as inability to check number. Runtime request not executed.

**Recommended solution:** Add bounded authorized existence endpoint or adapt frontend to existing lookup with proper not-found semantics.

**Suggested test:** Contract test for new/existing numbers including slash and case normalization.


## FE-003: Delayed student requests overwrite currently selected student records

- Module: Student records
- Layer: Frontend
- Severity: High; priority: P1; complexity: S
- Verification status: **Confirmed** (executed extracted-source probe)
- File: [src/pages/student-records/StudentRecordsManagementPage.tsx](../src/pages/student-records/StudentRecordsManagementPage.tsx#L163)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/pages/student-records/StudentRecordsManagementPage.tsx`
- Class/component: StudentRecordsManagementPage
- Method/member: loadAllRecords
- Line: 163

Problematic existing code:

```typescript
    setRecords(nextRecords);
    setRecordErrors(nextErrors);
    setIsLoadingRecords(false);
```

**Root cause:** No abort/request-generation guard or effect cleanup for loadAllRecords. Editing uses selectedStudent while displayed records can come from an older response.

**Steps to reproduce:** Select A then B; let B finish first and A last. All future runtime reproductions must use synthetic local data.

**Expected:** Only B records are displayed and editable.

**Actual:** Executed extracted-function probe ended with A studentId=1 after B=2 completed.

**Recommended solution:** Abort old requests and guard every state update with selection request generation; bind editor identity to record owner.

**Suggested test:** Controlled delayed promises preserve B; attempt edit never reassigns A record to B.


## FE-004: Teacher dashboard expects fields absent from TeacherResponse

- Module: Teacher dashboard
- Layer: Frontend
- Severity: Medium; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/components/teacher/TeacherDashboardContent.tsx](../src/components/teacher/TeacherDashboardContent.tsx#L122)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/components/teacher/TeacherDashboardContent.tsx`
- Class/component: TeacherDashboardContent
- Method/member: TeacherStats / TeachingAssignments
- Line: 122

Problematic existing code:

```typescript
  const assignments = getArray(teacher, ["teachingAssignments", "assignments"]);
  return <section className="panel teacher-section assignments-section"><PanelTitle icon={<BookOpen size={17} />} title="My Teaching Assignments" /><div className="assignment-table-header"><span>Subject</span><span>Class</span><span>Section</span><span>Students</span></div>{isLoading ? <LoadingRows /> : assignments.length ? assignments.map((item, index) => <AssignmentRow item={item} key={index} />) : <EmptyState text="No teaching assignments found." />}</section>;
}
```

**Root cause:** Profile endpoint returns identity fields only; dashboard looks for class/student/subject counts and embedded assignments. Separate teacher-assignment API is unused.

**Steps to reproduce:** Create real teacher assignments then open teacher dashboard. All future runtime reproductions must use synthetic local data.

**Expected:** Show linked assignments and real counts.

**Actual:** Mapping always produces empty assignment array and unavailable counts with current backend response.

**Recommended solution:** Load scoped assignment API and count enrolled students or provide a purpose-built dashboard DTO.

**Suggested test:** Teacher with one assignment sees it; empty state only when truly unassigned.


## FE-005: Teacher form clears entered data after failed save

- Module: Teacher management
- Layer: Frontend
- Severity: Medium; priority: P2; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/components/teachers/TeacherForm.tsx](../src/components/teachers/TeacherForm.tsx#L112)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/components/teachers/TeacherForm.tsx`
- Class/component: TeacherForm
- Method/member: submitForm
- Line: 112

Problematic existing code:

```typescript
    reset(getDefaultValues(null));
  }

```

**Root cause:** Parent handleSave catches errors without rethrowing; child awaits a resolved Promise then always resets the still-open form.

**Steps to reproduce:** Create duplicate username or simulate validation/network failure during teacher save. All future runtime reproductions must use synthetic local data.

**Expected:** Keep entered fields so user can correct and retry.

**Actual:** Source resets all fields despite failed parent save. UI not browser-tested.

**Recommended solution:** Return success Boolean or propagate rejection; reset/close only after success.

**Suggested test:** Rejected save preserves fields and displays server message.

Related evidence: [src/pages/admin/Teachers.tsx](../src/pages/admin/Teachers.tsx).


## FE-006: Academic-year table retains old active flag after switching years

- Module: Academic year
- Layer: Frontend
- Severity: Medium; priority: P2; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/pages/admission/AcademicYearsPage.tsx](../src/pages/admission/AcademicYearsPage.tsx#L71)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/pages/admission/AcademicYearsPage.tsx`
- Class/component: AcademicYearsPage
- Method/member: saveAcademicYear
- Line: 71

Problematic existing code:

```typescript
      setAcademicYears((current) =>
        editor?.id
          ? current.map((year) =>
```

**Root cause:** Backend deactivates other rows but frontend replaces/appends only response row without updating previous active row.

**Steps to reproduce:** With A active, create/activate B on same page. All future runtime reproductions must use synthetic local data.

**Expected:** Exactly B shown active after successful switch.

**Actual:** A remains active in client state until reload.

**Recommended solution:** Refetch years or normalize all active flags from authoritative response.

**Suggested test:** Switch active year and assert one active badge without reload.


## FE-007: Admission progress cannot be resumed after refresh or abandonment

- Module: Admissions workflow
- Layer: Frontend
- Severity: High; priority: P1; complexity: L
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/pages/admission/hooks/useAdmissionWorkflow.ts](../src/pages/admission/hooks/useAdmissionWorkflow.ts#L73)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/pages/admission/hooks/useAdmissionWorkflow.ts`
- Class/component: useAdmissionWorkflow
- Method/member: saveStudent / initialWorkflow / submitAdmission
- Line: 73

Problematic existing code:

```typescript
  studentId: "",
  address: null,
  documents: [],
```

**Root cause:** Wizard saves student/address/documents/fees/payments before final admission, retaining IDs only in component state. Reload returns to new-student flow with no resume/compensation.

**Steps to reproduce:** Save student and fee, refresh before final admission, then retry same admission number. All future runtime reproductions must use synthetic local data.

**Expected:** Resume draft without duplicate records or atomic submission rollback.

**Actual:** Saved active student/financial rows remain; wizard forgets IDs and duplicate creation blocks restart.

**Recommended solution:** Introduce server-side draft enrollment ID/resume and transactional finalize; do not rollback settled payments by blind deletion.

**Suggested test:** Refresh at each step resumes identical draft and finalizes once.


## FE-008: Changing admission placement discards saved fees from client state

- Module: Admissions workflow
- Layer: Frontend
- Severity: Medium; priority: P1; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/pages/admission/hooks/useAdmissionWorkflow.ts](../src/pages/admission/hooks/useAdmissionWorkflow.ts#L222)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/pages/admission/hooks/useAdmissionWorkflow.ts`
- Class/component: useAdmissionWorkflow
- Method/member: resetPlacementData / changeAcademicYear / changeStandard / selectSection
- Line: 222

Problematic existing code:

```typescript
    setFees([]);
    setPayments([]);
    setDocumentsDraft(null);
```

**Root cause:** Changing section/year clears in-memory fee list without reloading already persisted fees for retained student/year.

**Steps to reproduce:** Save fee, go back and reselect original placement, then try continuing Fees step. All future runtime reproductions must use synthetic local data.

**Expected:** Previously saved relevant fees reload and remain selectable.

**Actual:** List appears empty and adding same fee can be rejected by backend duplicate check.

**Recommended solution:** Reload persisted draft resources after placement changes; retain per-year ledger identity and warn on existing obligations.

**Suggested test:** Back-navigation and A-to-B-to-A placement changes preserve/reload fees.


## FE-009: Stored username and role restore an authenticated UI without a token

- Module: Authentication/session
- Layer: Frontend
- Severity: Medium; priority: P2; complexity: M
- Verification status: **Confirmed** (executed extracted-source probe)
- File: [src/context/AuthProvider.tsx](../src/context/AuthProvider.tsx#L10)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/context/AuthProvider.tsx`
- Class/component: AuthProvider
- Method/member: getStoredUser
- Line: 10

Problematic existing code:

```typescript
  if (username && role && ["ADMIN", "PRINCIPAL", "TEACHER"].includes(role)) {
    return { username, role };
  }
```

**Root cause:** Session bootstrap trusts localStorage identity and ignores token presence/expiry/current server role. This is a UI/session defect; backend authorization still applies.

**Steps to reproduce:** Provide only school_erp_username and school_erp_role in storage; reload protected route. All future runtime reproductions must use synthetic local data.

**Expected:** Validate session before considering user authenticated.

**Actual:** Executed source function returned ADMIN user without any token; first protected API would normally trigger 401 and logout.

**Recommended solution:** Bootstrap from token plus server /me validation, loading state and storage-event synchronization.

**Suggested test:** Missing/expired token and changed server role cannot restore authorized UI.


## FE-010: Teacher sees add/edit controls for forbidden discipline and promotion APIs

- Module: Student records permissions
- Layer: Frontend
- Severity: Medium; priority: P2; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/pages/student-records/StudentRecordsManagementPage.tsx](../src/pages/student-records/StudentRecordsManagementPage.tsx#L100)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/pages/student-records/StudentRecordsManagementPage.tsx`
- Class/component: StudentRecordsManagementPage
- Method/member: canManage / openCreate / openEdit
- Line: 100

Problematic existing code:

```typescript
  const canManage = user?.role === "ADMIN" || user?.role === "PRINCIPAL" || user?.role === "TEACHER";
  const canDelete = user?.role === "ADMIN" || user?.role === "PRINCIPAL";

```

**Root cause:** Single canManage includes TEACHER for every record type; backend discipline and promotion writes allow ADMIN/PRINCIPAL only.

**Steps to reproduce:** As teacher open discipline or promotion tab and Add/Edit. All future runtime reproductions must use synthetic local data.

**Expected:** Controls reflect per-module action policy.

**Actual:** Frontend offers actions that backend rejects with 403.

**Recommended solution:** Per-type action permission matrix, preserving backend enforcement.

**Suggested test:** Teacher can manage allowed marks/activities/summary but not promotion/discipline.


## FE-011: Exam reminders cache never invalidates after exam CRUD

- Module: Dashboard cache
- Layer: Frontend
- Severity: Medium; priority: P2; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/context/DashboardExamsProvider.tsx](../src/context/DashboardExamsProvider.tsx#L18)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/context/DashboardExamsProvider.tsx`
- Class/component: DashboardExamsProvider
- Method/member: loadExams
- Line: 18

Problematic existing code:

```typescript
    if (hasLoaded.current) return;
    if (request.current) return request.current;

```

**Root cause:** Provider survives child route navigation; ExamsPage refreshes its own useExamData state but never invalidates dashboard exam context.

**Steps to reproduce:** Load dashboard reminders, edit/delete exam on Exams page, return/open notification menu. All future runtime reproductions must use synthetic local data.

**Expected:** Dashboard calendar and reminders reflect change.

**Actual:** Loaded context returns old array indefinitely until retry/remount.

**Recommended solution:** Share query cache or emit invalidation from successful CRUD.

**Suggested test:** Create/update/delete immediately refreshes dashboard/reminders without full reload.


## FE-012: Historic examination results disappear after student promotion

- Module: Results / enrollment history
- Layer: Frontend
- Severity: High; priority: P1; complexity: L
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/pages/results/ExaminationResultsPage.tsx](../src/pages/results/ExaminationResultsPage.tsx#L175)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/pages/results/ExaminationResultsPage.tsx`
- Class/component: ExaminationResultsPage
- Method/member: result loading effect
- Line: 175

Problematic existing code:

```typescript
      ...requestedSections.map((section) => getStudentsByClassSection(section.id)),
    ]).then((results) => {
      if (!active || currentRequestId !== requestId.current) return;
```

**Root cause:** Results use current Student.classSection membership and active flags instead of historical exam enrollment. Promotion moves current section; old exam marks are filtered by current student IDs.

**Steps to reproduce:** Record old-year marks then promote student to new-year section; open previous-year exam results. All future runtime reproductions must use synthetic local data.

**Expected:** Historical results retain original roster and marks.

**Actual:** Student is absent from old section roster; existing marks filtered out.

**Recommended solution:** Query historical enrollment/marks roster for selected exam/year; retain former/inactive pupils where applicable.

**Suggested test:** Old-year result remains accessible after promotion, transfer and inactive status.


## FE-013: Remember-me and forgot-password controls have no behavior

- Module: Login usability
- Layer: Frontend
- Severity: Low; priority: P3; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/App.tsx](../src/App.tsx#L638)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/App.tsx`
- Class/component: App
- Method/member: LoginScreen / handleSubmit
- Line: 638

Problematic existing code:

```typescript
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
```

**Root cause:** rememberMe is never consumed by authentication/storage; forgot-password button has no handler/route. AuthProvider always stores JWT persistently.

**Steps to reproduce:** Toggle Remember me, sign in, close/reopen; click Forgot password. All future runtime reproductions must use synthetic local data.

**Expected:** Session persistence follows option and recovery action works or is clearly unavailable.

**Actual:** Option has no effect; recovery button is inert.

**Recommended solution:** Implement selected session policy and secure recovery workflow or remove misleading controls until supported.

**Suggested test:** Persistence toggle and recovery navigation tests with no real email sends.


## FE-014: Global search and help controls are inert

- Module: Layout usability
- Layer: Frontend
- Severity: Low; priority: P3; complexity: S
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/components/layout/AppLayout.tsx](../src/components/layout/AppLayout.tsx#L150)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/components/layout/AppLayout.tsx`
- Class/component: AppLayout
- Method/member: AppLayout
- Line: 150

Problematic existing code:

```typescript
            <input aria-label="Search students, teachers, exams" placeholder="Search students, teachers, exams..." />
          </label>
          <div className="top-actions">
```

**Root cause:** Global search input has no state, handler, submission or navigation; Help button has no action.

**Steps to reproduce:** Type in topbar search; click Help. All future runtime reproductions must use synthetic local data.

**Expected:** Search navigates/filters and Help opens useful support.

**Actual:** No implementation connects these controls.

**Recommended solution:** Implement actions or clearly disable/unavailable-label controls.

**Suggested test:** Keyboard search and Help interaction tests.


## FE-015: Frontend eagerly loads all page code into large entry bundle

- Module: Frontend performance
- Layer: Frontend
- Severity: Medium; priority: P2; complexity: M
- Verification status: **Confirmed** (source review; end-to-end reproduction not executed)
- File: [src/App.tsx](../src/App.tsx#L29)
- Exact path: `D:/SchoolManagementSystem/school-erp-frontend/src/App.tsx`
- Class/component: App
- Method/member: page imports / routing
- Line: 29

Problematic existing code:

```typescript
import { StudentsPage } from "./pages/admin/Students";
import { SubjectsPage } from "./pages/admin/Subjects";
import { AdmissionPage } from "./pages/admission/AdmissionPage";
```

**Root cause:** All feature pages imported eagerly; build emits 721.78 kB JS (218.09 kB gzip) and >500 kB warning.

**Steps to reproduce:** Run production build and inspect emitted chunks. All future runtime reproductions must use synthetic local data.

**Expected:** Route code split and performance budget measured.

**Actual:** Executed build reports one large entry chunk; actual load time not benchmarked.

**Recommended solution:** Use route-level lazy imports/Suspense, then measure bundle and real navigation.

**Suggested test:** Build budget plus cold-login and feature-navigation performance measurements.

