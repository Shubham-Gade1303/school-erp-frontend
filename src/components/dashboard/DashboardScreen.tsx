import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  UsersRound,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { useDashboardExams } from "../../hooks/useDashboardExams";
import {
  useDashboard,
  type DashboardSectionState,
} from "../../hooks/useDashboard";
import type { AttendanceRecord } from "../../types/attendance";
import type { ExamRecord } from "../../types/exam";
import type { StudentResponse } from "../../types/student";
import { getAttendanceByDate } from "../../services/attendanceService";
import type { FeeCollection } from "../../types/dashboard";
import { getStudentCountByStatus } from "../../services/studentService";
import type { StudentStatus } from "../../types/student";

type AttendanceDay = {
  date: string;
  records: AttendanceRecord[];
  error: string | null;
};

type Absentee = {
  id: number;
  name: string;
  admissionNumber: string;
};

type AbsenteeGroup = {
  className: string;
  students: Absentee[];
};

const EMPTY_EXAMS: ExamRecord[] = [];
const pendingAttendanceRequests = new Map<string, Promise<AttendanceDay>>();

export function DashboardScreen() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const dashboard = useDashboard();
  const {
    exams: examRecords,
    isLoading: isExamsLoading,
    error: examsError,
    loadExams,
    retryExams,
  } = useDashboardExams();
  const roleBase = user ? `/${user.role.toLowerCase()}` : "/admin";
  const today = getLocalDateString();
  const weekDates = useMemo(() => getWeekDates(new Date()), []);
  const [weekRecords, setWeekRecords] = useState<AttendanceDay[]>([]);
  const [isWeekLoading, setIsWeekLoading] = useState(true);
  const [weekRetry, setWeekRetry] = useState(0);
  const [displayedMonth, setDisplayedMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(today);
  const [studentStatusCounts, setStudentStatusCounts] =
    useState<Record<StudentStatus, number | null>>({
      ACTIVE: null,
      INACTIVE: null,
      WITHDRAWN: null,
      TRANSFERRED: null,
      GRADUATED: null,
    });
  const [studentStatusLoading, setStudentStatusLoading] = useState(true);
  const [studentStatusError, setStudentStatusError] = useState("");

  async function loadStudentStatusCounts(showLoading = true) {
    if (showLoading) setStudentStatusLoading(true);
    setStudentStatusError("");
    const statuses: StudentStatus[] = [
      "ACTIVE",
      "INACTIVE",
      "WITHDRAWN",
      "TRANSFERRED",
      "GRADUATED",
    ];
    try {
      const responses = await Promise.all(
        statuses.map((status) => getStudentCountByStatus(status)),
      );
      setStudentStatusCounts(
        Object.fromEntries(
          statuses.map((status, index) => [status, responses[index].data]),
        ) as Record<StudentStatus, number>,
      );
    } catch (error) {
      setStudentStatusError(
        error instanceof Error
          ? error.message
          : "Unable to load student status counts.",
      );
    } finally {
      setStudentStatusLoading(false);
    }
  }

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    void loadStudentStatusCounts();
    const handleStudentsUpdated = () => void loadStudentStatusCounts(false);
    window.addEventListener("school-erp:students-updated", handleStudentsUpdated);
    return () =>
      window.removeEventListener(
        "school-erp:students-updated",
        handleStudentsUpdated,
      );
  }, []);

  useEffect(() => {
    void loadExams();
  }, [loadExams]);

  useEffect(() => {
    let isCurrent = true;
    const datesToLoad = weekDates.filter((date) => date !== today);
    Promise.all(datesToLoad.map(loadAttendanceDay))
      .then((days) => {
        if (isCurrent) setWeekRecords(days);
      })
      .finally(() => {
        if (isCurrent) setIsWeekLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [today, weekDates, weekRetry]);

  const totalStudents = dashboard.students.data?.length ?? 0;
  const todayMetrics = useMemo(
    () => getAttendanceMetrics(dashboard.attendance.data ?? [], totalStudents),
    [dashboard.attendance.data, totalStudents],
  );
  const exams = examRecords ?? EMPTY_EXAMS;
  const upcomingExams = useMemo(
    () => getUpcomingExams(exams, today),
    [exams, today],
  );
  const calendarDays = useMemo(
    () => getCalendarDays(displayedMonth),
    [displayedMonth],
  );
  const selectedDateExams = exams.filter(
    (exam) => exam.active && isDateInExamRange(selectedDate, exam),
  );
  const weekByDate = new Map(weekRecords.map((day) => [day.date, day]));
  const hasWeekError = weekRecords.some((day) => day.error);
  const isAttendanceLoading =
    isWeekLoading ||
    dashboard.attendance.isLoading ||
    dashboard.students.isLoading;
  const statCards = [
    {
      label: "Total Students",
      value: studentStatusLoading
        ? "…"
        : studentStatusError
          ? "N/A"
          : Object.values(studentStatusCounts).reduce<number>(
              (total, count) => total + (count ?? 0),
              0,
            ),
      error: studentStatusError || null,
      icon: <GraduationCap />,
      tone: "purple",
      onRetry: () => void loadStudentStatusCounts(),
    },
    {
      label: "Active Students",
      value: studentStatusLoading ? "…" : studentStatusError ? "N/A" : (studentStatusCounts.ACTIVE ?? "N/A"),
      error: studentStatusError || null,
      icon: <GraduationCap />,
      tone: "green",
      onRetry: () => void loadStudentStatusCounts(),
    },
    {
      label: "Inactive Students",
      value: studentStatusLoading ? "…" : studentStatusError ? "N/A" : (studentStatusCounts.INACTIVE ?? "N/A"),
      error: studentStatusError || null,
      icon: <GraduationCap />,
      tone: "orange",
      onRetry: () => void loadStudentStatusCounts(),
    },
    {
      label: "Withdrawn Students",
      value: studentStatusLoading ? "…" : studentStatusError ? "N/A" : (studentStatusCounts.WITHDRAWN ?? "N/A"),
      error: studentStatusError || null,
      icon: <GraduationCap />,
      tone: "red",
      onRetry: () => void loadStudentStatusCounts(),
    },
    {
      label: "Transferred Students",
      value: studentStatusLoading ? "…" : studentStatusError ? "N/A" : (studentStatusCounts.TRANSFERRED ?? "N/A"),
      error: studentStatusError || null,
      icon: <GraduationCap />,
      tone: "blue",
      onRetry: () => void loadStudentStatusCounts(),
    },
    {
      label: "Graduated Students",
      value: studentStatusLoading ? "…" : studentStatusError ? "N/A" : (studentStatusCounts.GRADUATED ?? "N/A"),
      error: studentStatusError || null,
      icon: <GraduationCap />,
      tone: "purple",
      onRetry: () => void loadStudentStatusCounts(),
    },
    {
      label: "Total Teachers",
      value: getMetricValue(dashboard.teachers),
      error: dashboard.teachers.data === null ? dashboard.teachers.error : null,
      icon: <UsersRound />,
      tone: "blue",
      onRetry: () => void dashboard.refetchTeachers(),
    },
    {
      label: "Total Classes",
      value: getMetricValue(dashboard.classes),
      error: dashboard.classes.data === null ? dashboard.classes.error : null,
      icon: <BookOpen />,
      tone: "orange",
      note: dashboard.classes.data !== null ? "Active classes" : undefined,
      onRetry: () => void dashboard.refetchClasses(),
    },
    {
      label: "Attendance",
      value:
        dashboard.attendance.isLoading && !dashboard.attendance.data
          ? "…"
          : dashboard.attendance.error
            ? "N/A"
            : todayMetrics.percentage === null
              ? "N/A"
              : `${todayMetrics.percentage}%`,
      error:
        dashboard.attendance.data === null ? dashboard.attendance.error : null,
      icon: <ClipboardCheck />,
      tone: "green",
      onRetry: () => void dashboard.refetchAttendance(),
    },
  ];

  function retryAttendance() {
    setIsWeekLoading(true);
    setWeekRetry((retry) => retry + 1);
    void dashboard.refetchAttendance();
  }

  function retryAbsentees() {
    retryAttendance();
    void dashboard.refetchStudents();
  }

  return (
    <main className="dashboard-page-shell dashboard-redesign">
      <header className="dashboard-hero-header">
        <div className="dashboard-heading-copy">
          <p className="dashboard-heading-kicker">Dashboard</p>
          <h1 className="dashboard-heading-title">
            Welcome to School ERP System
          </h1>
          <p className="dashboard-heading-description">
            Here&apos;s what&apos;s happening in your school today.
          </p>
        </div>
        <div className="dashboard-header-actions">
          <AcademicYearChip
            state={dashboard.academicYear}
            onRetry={() => void dashboard.refetchAcademicYear()}
          />
        </div>
      </header>

      <section className="dashboard-redesign-stats" aria-label="School summary">
        {statCards.map((card) => (
          <StatCard
            key={card.label}
            icon={card.icon}
            label={card.label}
            value={card.value}
            tone={card.tone}
            error={card.error}
            onRetry={card.onRetry}
            note={card.note}
          />
        ))}
      </section>

      <div className="dashboard-redesign-grid">
        <div className="dashboard-redesign-column">
          <section className="panel dashboard-redesign-panel">
            <PanelHeader
              title="Attendance Overview"
              action={
                <span className="dashboard-date-pill">
                  <CalendarDays size={13} />
                  This week
                </span>
              }
            />
            {isAttendanceLoading && !dashboard.attendance.data ? (
              <SectionSkeleton />
            ) : dashboard.attendance.error && !dashboard.attendance.data ? (
              <SectionError
                message={dashboard.attendance.error}
                onRetry={retryAttendance}
              />
            ) : (
              <>
                {hasWeekError && (
                  <p className="dashboard-inline-note" role="status">
                    Some daily attendance records could not be loaded.
                    <button onClick={retryAttendance} type="button">
                      Retry
                    </button>
                  </p>
                )}
                <AttendanceChart
                  dates={weekDates}
                  recordsByDate={weekByDate}
                  today={today}
                  todayRecords={dashboard.attendance.data ?? []}
                  totalStudents={totalStudents}
                />
              </>
            )}
          </section>

          <TodayAbsenteesPanel
            attendance={dashboard.attendance}
            students={dashboard.students}
            onRetry={retryAbsentees}
          />

          <UnavailablePanel
            title="Recent Admissions"
            description="Admission dates are not available."
          />
        </div>

        <div className="dashboard-redesign-column">
          <section className="panel dashboard-redesign-panel">
            <PanelHeader
              title="Upcoming Examinations"
              action={
                <button
                  className="dashboard-text-link"
                  onClick={() => navigate(`${roleBase}/exams`)}
                  type="button"
                >
                  View all
                </button>
              }
            />
            <ExamsContent
              exams={upcomingExams}
              isLoading={isExamsLoading}
              error={examsError}
              onRetry={() => void retryExams()}
            />
          </section>

          <ExamCalendar
            month={displayedMonth}
            days={calendarDays}
            selectedDate={selectedDate}
            today={today}
            exams={exams}
            selectedExams={selectedDateExams}
            onPrevious={() =>
              setDisplayedMonth(
                (month) =>
                  new Date(month.getFullYear(), month.getMonth() - 1, 1),
              )
            }
            onNext={() =>
              setDisplayedMonth(
                (month) =>
                  new Date(month.getFullYear(), month.getMonth() + 1, 1),
              )
            }
            onSelectDate={setSelectedDate}
          />

          <UnavailablePanel
            title="Top Performers"
            description="School-wide performance data is not available."
          />

          <FeeCollectionPanel
            state={dashboard.feeCollection}
            onRetry={() => void dashboard.refetchFeeCollection()}
          />

          <ImportantAlerts
            exams={upcomingExams}
            absentStudents={todayMetrics.absent}
            attendanceReady={
              !dashboard.attendance.isLoading && !dashboard.attendance.error
            }
            examsAvailable={examRecords !== null}
            onRetryExams={() => void retryExams()}
          />
        </div>
      </div>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone,
  error,
  onRetry,
  note,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  tone: string;
  error: string | null;
  onRetry: () => void;
  note?: string;
}) {
  return (
    <article className="dashboard-redesign-stat">
      <div className={`dashboard-redesign-stat-icon ${tone}`}>{icon}</div>
      <div className="dashboard-redesign-stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        {note && <small className="dashboard-redesign-stat-note">{note}</small>}
        {error && (
          <small className="dashboard-redesign-stat-error" title={error}>
            Data unavailable
            <button onClick={onRetry} type="button">
              Retry
            </button>
          </small>
        )}
      </div>
    </article>
  );
}

function AcademicYearChip({
  state,
  onRetry,
}: {
  state: DashboardSectionState<string>;
  onRetry: () => void;
}) {
  if (state.isLoading && !state.data) {
    return (
      <span className="dashboard-date-pill" role="status">
        Loading academic year…
      </span>
    );
  }
  if (state.error && !state.data) {
    return (
      <button
        className="dashboard-date-pill"
        onClick={onRetry}
        title={state.error}
        type="button"
      >
        Academic year unavailable · Retry
      </button>
    );
  }
  return (
    <span className="dashboard-date-pill">
      <CalendarDays size={14} />
      Academic Year {state.data ?? "Unavailable"}
      <ChevronRight className="dashboard-academic-chevron" size={13} />
    </span>
  );
}

function PanelHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="dashboard-redesign-panel-header">
      <h2>{title}</h2>
      {action}
    </div>
  );
}

function AttendanceChart({
  dates,
  recordsByDate,
  today,
  todayRecords,
  totalStudents,
}: {
  dates: string[];
  recordsByDate: Map<string, AttendanceDay>;
  today: string;
  todayRecords: AttendanceRecord[];
  totalStudents: number;
}) {
  const values = dates.map((date) => {
    const records =
      date === today ? todayRecords : (recordsByDate.get(date)?.records ?? []);
    return { date, ...getAttendanceMetrics(records, totalStudents) };
  });
  const hasData = values.some(
    (day) => day.marked > 0 && day.percentage !== null,
  );

  if (!hasData) {
    return (
      <p className="dashboard-redesign-empty">
        No attendance records are available for this week.
      </p>
    );
  }

  return (
    <div
      className="dashboard-attendance-chart"
      aria-label="Attendance percentage by day"
    >
      <div className="dashboard-chart-axis" aria-hidden="true">
        <span>100%</span>
        <span>50%</span>
        <span>0%</span>
      </div>
      <div className="dashboard-chart-bars">
        {values.map((day) => (
          <div className="dashboard-chart-day" key={day.date}>
            <div className="dashboard-chart-track">
              {day.marked > 0 && day.percentage !== null ? (
                <>
                  <span
                    className="dashboard-chart-value"
                    style={{ bottom: `${day.percentage}%` }}
                  >
                    {day.percentage}%
                  </span>
                  <span
                    className="dashboard-chart-bar"
                    style={{ height: `${day.percentage}%` }}
                    title={`${day.present} present of ${totalStudents} students (${day.marked} marked)`}
                  />
                </>
              ) : (
                <span
                  className="dashboard-chart-no-data"
                  title="No attendance records"
                >
                  —
                </span>
              )}
            </div>
            <small>{formatWeekday(day.date)}</small>
          </div>
        ))}
      </div>
      <p className="dashboard-chart-caption">
        Present divided by total students. Unmarked students count as not present.
      </p>
    </div>
  );
}

function TodayAbsenteesPanel({
  attendance,
  students,
  onRetry,
}: {
  attendance: DashboardSectionState<AttendanceRecord[]>;
  students: DashboardSectionState<StudentResponse[]>;
  onRetry: () => void;
}) {
  const groups = useMemo(
    () => getAbsentStudentsByClass(attendance.data ?? [], students.data ?? []),
    [attendance.data, students.data],
  );
  const isLoading =
    (attendance.isLoading && !attendance.data) ||
    (students.isLoading && !students.data);
  const error =
    attendance.data === null
      ? attendance.error
      : students.data === null
        ? students.error
        : null;

  return (
    <section className="panel dashboard-redesign-panel dashboard-absentee-panel">
      <PanelHeader
        title="Today's Absentees"
        action={
          <span className="dashboard-date-pill">
            <CalendarDays size={13} />
            Today
          </span>
        }
      />
      {isLoading ? (
        <SectionSkeleton />
      ) : error ? (
        <SectionError message={error} onRetry={onRetry} />
      ) : !groups.length ? (
        <p className="dashboard-redesign-empty">
          No students are marked absent today.
        </p>
      ) : (
        <div className="dashboard-absentee-list">
          {groups.map((group) => (
            <section className="dashboard-absentee-group" key={group.className}>
              <div className="dashboard-absentee-group-header">
                <strong>{group.className}</strong>
                <span>
                  {group.students.length}{" "}
                  {group.students.length === 1 ? "student" : "students"}
                </span>
              </div>
              <ul className="dashboard-absentee-students">
                {group.students.map((student) => (
                  <li
                    className="dashboard-absentee-student"
                    key={student.id}
                  >
                    <span
                      aria-hidden="true"
                      className="dashboard-absentee-avatar"
                    >
                      {getInitials(student.name)}
                    </span>
                    <span className="dashboard-absentee-student-copy">
                      <strong>{student.name}</strong>
                      {student.admissionNumber && (
                        <small>{student.admissionNumber}</small>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}

function ExamsContent({
  exams,
  isLoading,
  error,
  onRetry,
}: {
  exams: ExamRecord[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  if (isLoading && !exams.length) return <SectionSkeleton />;
  if (error && !exams.length)
    return <SectionError message={error} onRetry={onRetry} />;
  if (!exams.length)
    return (
      <p className="dashboard-redesign-empty">No upcoming examinations.</p>
    );

  return (
    <div className="dashboard-exams-table-wrap">
      <table className="dashboard-exams-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Exam Name</th>
            <th>Class</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {exams.slice(0, 4).map((exam) => (
            <tr key={exam.id}>
              <td>
                <i
                  className={`dashboard-exam-dot ${getExamTiming(exam.startDate) === "Tomorrow" ? "tomorrow" : ""}`}
                />
                {formatShortDate(exam.startDate)}
              </td>
              <td>{exam.examName}</td>
              <td>{exam.standardName}</td>
              <td>
                <span
                  className={`dashboard-exam-status ${getExamTiming(exam.startDate).toLowerCase()}`}
                >
                  {getExamTiming(exam.startDate)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FeeCollectionPanel({
  state,
  onRetry,
}: {
  state: DashboardSectionState<FeeCollection[]>;
  onRetry: () => void;
}) {
  const collected =
    state.data?.reduce((total, item) => total + item.collectedAmount, 0) ?? 0;
  const total =
    state.data?.reduce((sum, item) => sum + item.totalAmount, 0) ?? 0;
  const pending = Math.max(total - collected, 0);
  const percentage = total > 0 ? Math.min((collected / total) * 100, 100) : 0;

  return (
    <section className="panel dashboard-redesign-panel dashboard-fee-panel">
      <PanelHeader title="Fee Collection" />
      {state.isLoading && !state.data ? (
        <SectionSkeleton />
      ) : state.error && !state.data ? (
        <SectionError message={state.error} onRetry={onRetry} />
      ) : !state.data?.length ? (
        <p className="dashboard-redesign-empty">
          No fee collection data is available.
        </p>
      ) : (
        <div className="dashboard-fee-summary">
          <div
            aria-label={`${percentage.toFixed(0)} percent of fees collected`}
            className="dashboard-fee-donut"
            role="img"
            style={{
              background: `conic-gradient(#7650e8 ${percentage}%, #a8c9ff ${percentage}% 100%)`,
            }}
          >
            <span>
              <strong>{formatCurrency(collected)}</strong>
              <small>Collected</small>
            </span>
          </div>
          <div className="dashboard-fee-legend">
            <span>
              <i className="collected" />
              Collected <strong>{formatCurrency(collected)}</strong>
            </span>
            <span>
              <i className="pending" />
              Pending <strong>{formatCurrency(pending)}</strong>
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

function ExamCalendar({
  month,
  days,
  selectedDate,
  today,
  exams,
  selectedExams,
  onPrevious,
  onNext,
  onSelectDate,
}: {
  month: Date;
  days: string[];
  selectedDate: string;
  today: string;
  exams: ExamRecord[];
  selectedExams: ExamRecord[];
  onPrevious: () => void;
  onNext: () => void;
  onSelectDate: (date: string) => void;
}) {
  return (
    <section className="panel dashboard-redesign-panel">
      <PanelHeader
        title="Exam Calendar"
        action={
          <div className="dashboard-calendar-controls">
            <button
              aria-label="Previous month"
              onClick={onPrevious}
              type="button"
            >
              <ChevronLeft size={16} />
            </button>
            <strong>
              {month.toLocaleDateString(undefined, {
                month: "long",
                year: "numeric",
              })}
            </strong>
            <button aria-label="Next month" onClick={onNext} type="button">
              <ChevronRight size={16} />
            </button>
          </div>
        }
      />
      <div
        className="dashboard-calendar-grid"
        role="grid"
        aria-label="Examination dates"
      >
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <span
            className="dashboard-calendar-weekday"
            key={day}
            role="columnheader"
          >
            {day}
          </span>
        ))}
        {days.map((date) => {
          const inMonth = date.slice(0, 7) === formatMonth(month);
          const hasExam = exams.some(
            (exam) => exam.active && isDateInExamRange(date, exam),
          );
          const classes = [
            "dashboard-calendar-day",
            inMonth ? "" : "outside-month",
            date === today ? "is-today" : "",
            date === selectedDate ? "is-selected" : "",
            hasExam ? "has-exam" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <button
              aria-label={`${formatLongDate(date)}${hasExam ? ", examination scheduled" : ""}`}
              aria-pressed={date === selectedDate}
              className={classes}
              key={date}
              onClick={() => onSelectDate(date)}
              role="gridcell"
              type="button"
            >
              {Number(date.slice(-2))}
            </button>
          );
        })}
      </div>
      <div className="dashboard-calendar-selected">
        <strong>{formatLongDate(selectedDate)}</strong>
        {selectedExams.length ? (
          selectedExams.map((exam) => (
            <span key={exam.id}>
              {exam.examName} · {exam.standardName}
            </span>
          ))
        ) : (
          <small>No examinations scheduled for this date.</small>
        )}
      </div>
      <p className="dashboard-calendar-legend">
        <i /> Examination date
      </p>
    </section>
  );
}

function ImportantAlerts({
  exams,
  absentStudents,
  attendanceReady,
  examsAvailable,
  onRetryExams,
}: {
  exams: ExamRecord[];
  absentStudents: number;
  attendanceReady: boolean;
  examsAvailable: boolean;
  onRetryExams: () => void;
}) {
  const soonExams = exams.filter((exam) => daysUntil(exam.startDate) <= 30);
  const hasAlerts =
    soonExams.length > 0 || (attendanceReady && absentStudents > 0);

  return (
    <section className="panel dashboard-redesign-panel">
      <PanelHeader title="Important Alerts" />
      {!hasAlerts && !examsAvailable ? (
        <div className="dashboard-redesign-section-error" role="alert">
          <span>Examination alert data is unavailable.</span>
          <button onClick={onRetryExams} type="button">
            Retry
          </button>
        </div>
      ) : !hasAlerts ? (
        <p className="dashboard-redesign-empty">
          No alerts from the available exam and attendance records.
        </p>
      ) : (
        <div className="dashboard-alert-list">
          {!examsAvailable && (
            <article>
              <span className="dashboard-alert-icon exam">
                <CalendarDays size={15} />
              </span>
              <div>
                <strong>Examination alerts are unavailable</strong>
                <small>Retry to check upcoming exam records</small>
              </div>
              <button onClick={onRetryExams} type="button">
                Retry
              </button>
            </article>
          )}
          {soonExams.length > 0 && (
            <article>
              <span className="dashboard-alert-icon exam">
                <CalendarDays size={15} />
              </span>
              <div>
                <strong>
                  {soonExams.length} upcoming examination
                  {soonExams.length === 1 ? "" : "s"}
                </strong>
                <small>Based on active examination dates</small>
              </div>
            </article>
          )}
          {attendanceReady && absentStudents > 0 && (
            <article>
              <span className="dashboard-alert-icon attendance">
                <ClipboardCheck size={15} />
              </span>
              <div>
                <strong>{absentStudents} students marked absent today</strong>
                <small>Based on today&apos;s attendance records</small>
              </div>
            </article>
          )}
        </div>
      )}
    </section>
  );
}

function UnavailablePanel({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="panel dashboard-redesign-panel">
      <PanelHeader title={title} />
      <p className="dashboard-redesign-empty">{description}</p>
    </section>
  );
}

function SectionSkeleton() {
  return (
    <div className="dashboard-redesign-section-loading" role="status">
      Loading…
    </div>
  );
}

function SectionError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="dashboard-redesign-section-error" role="alert">
      <span>{message}</span>
      <button onClick={onRetry} type="button">
        Retry
      </button>
    </div>
  );
}

function getAbsentStudentsByClass(
  records: AttendanceRecord[],
  students: StudentResponse[],
): AbsenteeGroup[] {
  const studentsById = new Map(students.map((student) => [student.id, student]));
  const latestRecordByStudent = new Map<number, AttendanceRecord>();

  for (const record of records) {
    latestRecordByStudent.set(record.studentId, record);
  }

  const groups = new Map<string, Absentee[]>();
  for (const record of latestRecordByStudent.values()) {
    if (normalizeAttendanceStatus(record.status) !== "ABSENT") continue;

    const student = studentsById.get(record.studentId);
    const name =
      (student ? getStudentFullName(student) : record.studentName)?.trim() ||
      record.admissionNumber ||
      "Student " + record.studentId;
    const className = student
      ? getStudentClassName(student)
      : "Class unavailable";
    const group = groups.get(className) ?? [];

    group.push({
      id: record.studentId,
      name,
      admissionNumber: student?.admissionNumber ?? record.admissionNumber,
    });
    groups.set(className, group);
  }

  return Array.from(groups, ([className, groupedStudents]) => ({
    className,
    students: groupedStudents.sort((first, second) =>
      first.name.localeCompare(second.name),
    ),
  })).sort((first, second) => first.className.localeCompare(second.className));
}

function getStudentFullName(student: StudentResponse) {
  return [student.firstName, student.middleName, student.lastName]
    .filter(Boolean)
    .join(" ");
}

function getStudentClassName(student: StudentResponse) {
  const standardName = student.standardName?.trim();
  const sectionName = student.sectionName?.trim();
  if (standardName && sectionName) return standardName + " - " + sectionName;
  return standardName || sectionName || "Class " + student.classSectionId;
}

function getInitials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  );
}

function normalizeAttendanceStatus(status: string) {
  return status.trim().toUpperCase();
}

function getAttendanceMetrics(records: AttendanceRecord[], totalStudents: number) {
  const uniqueRecords = new Map<number, string>();
  for (const record of records) {
    uniqueRecords.set(record.studentId, normalizeAttendanceStatus(record.status));
  }
  let present = 0;
  let absent = 0;
  for (const status of uniqueRecords.values()) {
    if (status === "PRESENT") present += 1;
    if (status === "ABSENT") absent += 1;
  }
  const marked = present + absent;
  return {
    present,
    absent,
    marked,
    percentage:
      totalStudents > 0
        ? Math.round((present / totalStudents) * 1000) / 10
        : null,
  };
}

function getMetricValue(
  state:
    | DashboardSectionState<number>
    | DashboardSectionState<StudentResponse[]>,
) {
  if (state.data !== null) {
    return typeof state.data === "number" ? state.data : state.data.length;
  }
  return state.isLoading ? "…" : "N/A";
}

function getUpcomingExams(exams: ExamRecord[], today: string) {
  return exams
    .filter(
      (exam) =>
        exam.active &&
        isValidDate(exam.startDate) &&
        isValidDate(exam.endDate) &&
        exam.endDate >= today,
    )
    .sort((first, second) => first.startDate.localeCompare(second.startDate));
}

function getCalendarDays(month: Date) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const gridStart = new Date(
    firstDay.getFullYear(),
    firstDay.getMonth(),
    1 - firstDay.getDay(),
  );
  const dayCount = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  const cellCount = Math.ceil((firstDay.getDay() + dayCount) / 7) * 7;
  return Array.from({ length: cellCount }, (_, index) => {
    const date = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index,
    );
    return getLocalDateString(date);
  });
}

function getWeekDates(date: Date) {
  const daysSinceMonday = (date.getDay() + 6) % 7;
  const start = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - daysSinceMonday,
  );
  return Array.from({ length: 7 }, (_, index) =>
    getLocalDateString(
      new Date(start.getFullYear(), start.getMonth(), start.getDate() + index),
    ),
  );
}

function isDateInExamRange(date: string, exam: ExamRecord) {
  return (
    exam.active &&
    isValidDate(exam.startDate) &&
    isValidDate(exam.endDate) &&
    date >= exam.startDate &&
    date <= exam.endDate
  );
}

function getExamTiming(date: string) {
  const difference = daysUntil(date);
  if (difference < 0) return "In progress";
  if (difference === 0) return "Today";
  if (difference === 1) return "Tomorrow";
  return "Upcoming";
}

function daysUntil(date: string) {
  const target = parseLocalDate(date);
  if (!target) return Number.POSITIVE_INFINITY;
  const today = parseLocalDate(getLocalDateString());
  return today
    ? Math.round(
        (Date.UTC(target.getFullYear(), target.getMonth(), target.getDate()) -
          Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) /
          86_400_000,
      )
    : Number.POSITIVE_INFINITY;
}

function parseLocalDate(value: string) {
  if (!isValidDate(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatMonth(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatWeekday(value: string) {
  const date = parseLocalDate(value);
  return date?.toLocaleDateString(undefined, { weekday: "short" }) ?? value;
}

function formatShortDate(value: string) {
  const date = parseLocalDate(value);
  return (
    date?.toLocaleDateString(undefined, { day: "numeric", month: "short" }) ??
    value
  );
}

function formatLongDate(value: string) {
  const date = parseLocalDate(value);
  return (
    date?.toLocaleDateString(undefined, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }) ?? value
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function loadAttendanceDay(date: string) {
  const pendingRequest = pendingAttendanceRequests.get(date);
  if (pendingRequest) return pendingRequest;

  const request = getAttendanceByDate(date)
    .then((response) => ({ date, records: response.data, error: null }))
    .catch((error: unknown) => ({
      date,
      records: [],
      error: getErrorMessage(error, `Unable to load attendance for ${date}.`),
    }))
    .finally(() => pendingAttendanceRequests.delete(date));
  pendingAttendanceRequests.set(date, request);
  return request;
}
