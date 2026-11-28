import React, { useMemo, useState } from "react";
import { DEFAULT_PROJECTS } from "../data/initialData";
import {
  IconBoard,
  IconCalendar,
  IconCheckSquare,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconClose,
  IconList,
  IconPlus,
  IconTable
} from "./Icons";

function formatKoreanDate(isoDate) {
  if (!isoDate) return "";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (Number.isNaN(month) || Number.isNaN(day)) return isoDate;
  return `${parts[0]}년 ${month}월 ${day}일`;
}

function getStatusClass(status) {
  if (status === "진행 중") return "status-doing";
  if (status === "완료") return "status-done";
  return "status-todo";
}

function PriorityBadge({ priority }) {
  if (!priority) return null;
  const cls =
    priority === "높음" ? "prio-high" : priority === "중간" ? "prio-mid" : "prio-low";
  return <span className={`prio-pill ${cls}`}>{priority}</span>;
}

/**
 * [설계 의도]
 * 프로젝트별 작업 / 보드 / 모든 작업 3가지 뷰와 검색·필터·정렬·상태 순환 클릭을 제공한다.
 */
export function TasksDatabaseView({ tasks, onOpenModal, onCycleStatus }) {
  const [viewMode, setViewMode] = useState("grouped"); // grouped | board | all | calendar
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [collapsedGroups, setCollapsedGroups] = useState(() => new Set());
  // 달력 뷰는 마감일이 있는 첫 작업의 월(또는 현재 월)을 초기값으로 표시해 빈 달력이 뜨지 않게 한다.
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const firstWithDue = tasks.find((t) => t.dueDate);
    if (firstWithDue) {
      const [y, m] = firstWithDue.dueDate.split("-").map(Number);
      if (y && m) return new Date(y, m - 1, 1);
    }
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = tasks.filter((task) => {
      const matchStatus = statusFilter === "all" || task.status === statusFilter;
      const matchQ =
        !q ||
        task.title.toLowerCase().includes(q) ||
        (task.summary || "").toLowerCase().includes(q) ||
        (task.assignee || "").toLowerCase().includes(q);
      return matchStatus && matchQ;
    });

    if (sortBy === "dueAsc") {
      list.sort((a, b) => (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31"));
    } else if (sortBy === "dueDesc") {
      list.sort((a, b) => (b.dueDate || "0000-01-01").localeCompare(a.dueDate || "0000-01-01"));
    } else if (sortBy === "titleAsc") {
      list.sort((a, b) => a.title.localeCompare(b.title, "ko"));
    }
    return list;
  }, [tasks, searchQuery, statusFilter, sortBy]);

  const toggleGroup = (projectName) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(projectName)) next.delete(projectName);
      else next.add(projectName);
      return next;
    });
  };

  const renderTable = (rows) => (
    <div className="table-scroll-wrap">
      <table className="notion-table">
        <thead>
          <tr>
            <th className="col-title">작업 이름</th>
            <th className="col-status">상태</th>
            <th className="col-assignee">담당자</th>
            <th className="col-due">마감일</th>
            <th className="col-prio">우선순위</th>
            <th className="col-summary">요약</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: "center", color: "var(--text-muted)", padding: "20px" }}>
                조건에 맞는 작업이 없습니다.
              </td>
            </tr>
          ) : (
            rows.map((task) => {
              const initial = (task.assignee || "?").trim().charAt(0) || "?";
              return (
                <tr key={task.id}>
                  <td>
                    <button
                      type="button"
                      className="task-title-btn"
                      onClick={() => onOpenModal({ task })}
                    >
                      <span aria-hidden="true">📄</span>
                      <span>{task.title}</span>
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`status-pill ${getStatusClass(task.status)}`}
                      onClick={() => onCycleStatus(task.id)}
                      title="클릭하여 상태 변경"
                    >
                      <span className="status-dot" aria-hidden="true" />
                      <span>{task.status}</span>
                    </button>
                  </td>
                  <td>
                    {task.assignee ? (
                      <span className="assignee-chip">
                        <span className="assignee-avatar" aria-hidden="true">{initial}</span>
                        <span>{task.assignee}</span>
                      </span>
                    ) : (
                      <span style={{ color: "var(--text-muted)" }}>-</span>
                    )}
                  </td>
                  <td>{formatKoreanDate(task.dueDate)}</td>
                  <td><PriorityBadge priority={task.priority} /></td>
                  <td className="summary-cell" title={task.summary || ""}>{task.summary || ""}</td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <section>
      <div className="page-title-row">
        <span className="page-icon" aria-hidden="true">
          <IconCheckSquare width={20} height={20} />
        </span>
        <h1 className="page-title">작업</h1>
      </div>

      <div className="view-toolbar">
        <div className="view-tabs" role="tablist" aria-label="데이터베이스 보기 방식">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "grouped"}
            className={`view-tab ${viewMode === "grouped" ? "active" : ""}`}
            onClick={() => setViewMode("grouped")}
          >
            <IconList width={15} height={15} />
            <span>프로젝트별 작업</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "board"}
            className={`view-tab ${viewMode === "board" ? "active" : ""}`}
            onClick={() => setViewMode("board")}
          >
            <IconBoard width={15} height={15} />
            <span>보드</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "all"}
            className={`view-tab ${viewMode === "all" ? "active" : ""}`}
            onClick={() => setViewMode("all")}
          >
            <IconTable width={15} height={15} />
            <span>모든 작업</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "calendar"}
            className={`view-tab ${viewMode === "calendar" ? "active" : ""}`}
            onClick={() => setViewMode("calendar")}
          >
            <IconCalendar width={15} height={15} />
            <span>달력</span>
          </button>
        </div>

        <div className="toolbar-actions">
          <input
            type="search"
            className="control-input"
            placeholder="작업 이름, 요약 검색..."
            aria-label="작업 검색"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="control-select"
            aria-label="상태 필터"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">상태: 전체</option>
            <option value="시작 전">시작 전</option>
            <option value="진행 중">진행 중</option>
            <option value="완료">완료</option>
          </select>
          <select
            className="control-select"
            aria-label="정렬 기준"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">정렬: 기본</option>
            <option value="dueAsc">마감일 빠른 순</option>
            <option value="dueDesc">마감일 늦은 순</option>
            <option value="titleAsc">이름 가나다순</option>
          </select>
          <button type="button" className="btn-primary" onClick={() => onOpenModal({})}>
            <IconPlus width={15} height={15} />
            <span>새로 만들기</span>
          </button>
        </div>
      </div>

      {viewMode === "grouped" &&
        DEFAULT_PROJECTS.map((projectName) => {
          const groupTasks = filteredTasks.filter((t) => t.project === projectName);
          const doneCount = groupTasks.filter((t) => t.status === "완료").length;
          const isCollapsed = collapsedGroups.has(projectName);

          return (
            <article key={projectName} className="project-group">
              <div className="group-header">
                <button
                  type="button"
                  className="group-toggle"
                  aria-expanded={!isCollapsed}
                  onClick={() => toggleGroup(projectName)}
                >
                  <span className="chevron" aria-hidden="true">
                    <IconChevronDown />
                  </span>
                  <span>{projectName}</span>
                </button>
              </div>
              {!isCollapsed && renderTable(groupTasks)}
              <div className="group-footer">
                <button
                  type="button"
                  className="add-row-btn"
                  onClick={() => onOpenModal({ defaultProject: projectName })}
                >
                  + 새 작업
                </button>
                <span className="count-badge">완료 {doneCount}/{groupTasks.length}</span>
              </div>
            </article>
          );
        })}

      {viewMode === "board" && (
        <div className="board-grid">
          {["시작 전", "진행 중", "완료"].map((status) => {
            const colTasks = filteredTasks.filter((t) => t.status === status);
            return (
              <section key={status} className="board-column" aria-label={`${status} 열`}>
                <div className="board-col-header">
                  <span className={`status-pill ${getStatusClass(status)}`}>
                    <span className="status-dot" aria-hidden="true" />
                    <span>{status}</span>
                  </span>
                  <span className="count-badge">{colTasks.length}</span>
                </div>
                {colTasks.length === 0 && (
                  <div style={{ color: "var(--text-muted)", fontSize: "14px", padding: "8px 4px" }}>
                    항목 없음
                  </div>
                )}
                {colTasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    className="board-card"
                    onClick={() => onOpenModal({ task })}
                  >
                    <span className="board-card-title">{task.title}</span>
                    <div className="board-card-meta">
                      <span>{task.project}</span>
                      {task.dueDate && <span>📅 {formatKoreanDate(task.dueDate)}</span>}
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  className="add-row-btn"
                  onClick={() => onOpenModal({ defaultStatus: status })}
                >
                  + 새 작업
                </button>
              </section>
            );
          })}
        </div>
      )}

      {viewMode === "all" && (
        <article className="project-group">
          {renderTable(filteredTasks)}
          <div className="group-footer">
            <button
              type="button"
              className="add-row-btn"
              onClick={() => onOpenModal({ defaultProject: DEFAULT_PROJECTS[0] })}
            >
              + 새 작업
            </button>
            <span className="count-badge">
              완료 {filteredTasks.filter((t) => t.status === "완료").length}/{filteredTasks.length}
            </span>
          </div>
        </article>
      )}

      {viewMode === "calendar" && (() => {
        const year = calendarMonth.getFullYear();
        const month = calendarMonth.getMonth();
        const firstDayOfWeek = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const prevMonthDays = new Date(year, month, 0).getDate();
        const todayIso = new Date().toISOString().slice(0, 10);

        const cells = [];
        for (let i = firstDayOfWeek - 1; i >= 0; i--) {
          const d = prevMonthDays - i;
          const dt = new Date(year, month - 1, d);
          cells.push({ date: dt, iso: `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`, otherMonth: true });
        }
        for (let d = 1; d <= daysInMonth; d++) {
          const dt = new Date(year, month, d);
          cells.push({ date: dt, iso: `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`, otherMonth: false });
        }
        while (cells.length % 7 !== 0) {
          const d = cells.length - (firstDayOfWeek + daysInMonth) + 1;
          const dt = new Date(year, month + 1, d);
          cells.push({ date: dt, iso: `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`, otherMonth: true });
        }

        return (
          <div className="calendar-wrap">
            <div className="calendar-header">
              <h2 className="calendar-title">{year}년 {month + 1}월</h2>
              <div className="calendar-nav">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="이전 달"
                  onClick={() => setCalendarMonth(new Date(year, month - 1, 1))}
                >
                  <IconChevronLeft />
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    const now = new Date();
                    setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                  }}
                >
                  오늘
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="다음 달"
                  onClick={() => setCalendarMonth(new Date(year, month + 1, 1))}
                >
                  <IconChevronRight />
                </button>
              </div>
            </div>

            <div className="calendar-weekdays">
              {["일", "월", "화", "수", "목", "금", "토"].map((w) => (
                <div key={w} className="calendar-weekday">{w}</div>
              ))}
            </div>

            <div className="calendar-grid">
              {cells.map((cell) => {
                const dayTasks = filteredTasks.filter((t) => t.dueDate === cell.iso);
                return (
                  <div
                    key={cell.iso}
                    className={`calendar-cell ${cell.otherMonth ? "other-month" : ""} ${cell.iso === todayIso ? "today" : ""}`}
                    onClick={() => onOpenModal({ defaultDueDate: cell.iso })}
                    role="button"
                    tabIndex={0}
                    aria-label={`${cell.iso} 작업 추가`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onOpenModal({ defaultDueDate: cell.iso });
                      }
                    }}
                  >
                    <span className="calendar-day-num">{cell.date.getDate()}</span>
                    {dayTasks.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className={`calendar-task-chip ${getStatusClass(t.status)}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenModal({ task: t });
                        }}
                        title={`${t.title} (${t.status})`}
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}
    </section>
  );
}

/**
 * [설계 의도]
 * 작업 추가·편집·삭제 모달을 분리해 입력 검증(빈 제목 방지)과 폼 상태를 깔끔하게 관리한다.
 */
export function TaskDetailModal({ modalState, onClose, onSave, onDelete }) {
  const isEditing = Boolean(modalState.task);
  const [title, setTitle] = useState(modalState.task?.title || "");
  const [project, setProject] = useState(
    modalState.task?.project || modalState.defaultProject || DEFAULT_PROJECTS[0]
  );
  const [status, setStatus] = useState(
    modalState.task?.status || modalState.defaultStatus || "시작 전"
  );
  const [assignee, setAssignee] = useState(modalState.task?.assignee ?? "영호 노");
  const [dueDate, setDueDate] = useState(
    modalState.task?.dueDate || modalState.defaultDueDate || ""
  );
  const [priority, setPriority] = useState(modalState.task?.priority || "");
  const [summary, setSummary] = useState(modalState.task?.summary || "");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg("작업 이름을 반드시 입력해 주세요.");
      return;
    }
    onSave({
      id: modalState.task?.id || null,
      title: title.trim(),
      project,
      status,
      assignee: assignee.trim(),
      dueDate,
      priority,
      summary: summary.trim()
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="작업 편집" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEditing ? "작업 편집" : "새 작업 만들기"}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="모달 닫기">
            <IconClose />
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit} noValidate>
          <div className="form-field full">
            <label htmlFor="m-title">작업 이름 *</label>
            <input
              id="m-title"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="예: 데이터 대시보드 구축"
            />
            {errorMsg && <span style={{ color: "#c92a2a", fontSize: "14px" }}>{errorMsg}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="m-project">프로젝트 그룹</label>
            <select id="m-project" value={project} onChange={(e) => setProject(e.target.value)}>
              {DEFAULT_PROJECTS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="m-status">상태</label>
            <select id="m-status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="시작 전">시작 전</option>
              <option value="진행 중">진행 중</option>
              <option value="완료">완료</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="m-assignee">담당자</label>
            <input
              id="m-assignee"
              type="text"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="m-due">마감일</label>
            <input
              id="m-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="m-prio">우선순위</label>
            <select id="m-prio" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="">선택 안 함</option>
              <option value="높음">높음</option>
              <option value="중간">중간</option>
              <option value="낮음">낮음</option>
            </select>
          </div>

          <div className="form-field full">
            <label htmlFor="m-summary">요약</label>
            <textarea
              id="m-summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="작업의 목표와 다음 단계를 입력하세요."
            />
          </div>

          <div className="modal-actions full">
            {isEditing ? (
              <button
                type="button"
                className="btn-danger"
                onClick={() => onDelete(modalState.task.id)}
              >
                삭제
              </button>
            ) : (
              <span />
            )}
            <div style={{ display: "flex", gap: "8px", marginLeft: "auto" }}>
              <button type="button" className="btn-ghost" onClick={onClose}>취소</button>
              <button type="submit" className="btn-primary">저장</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
