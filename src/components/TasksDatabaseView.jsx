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
  IconEye,
  IconGallery,
  IconList,
  IconLock,
  IconPlus,
  IconShare,
  IconSliders,
  IconSparkles,
  IconTable,
  IconTimeline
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

const LAYOUT_LABELS = {
  table: "표",
  board: "보드",
  list: "리스트",
  timeline: "타임라인",
  calendar: "캘린더",
  gallery: "갤러리"
};

/**
 * [설계 의도]
 * 실제 Notion 데이터베이스의 6종 레이아웃(표·보드·리스트·타임라인·캘린더·갤러리)과
 * 한글 '보기 설정(View settings)' 패널(속성 표시, 그룹, 조건부 색상, AI 자동 채우기, 잠금)을 제공한다.
 */
export function TasksDatabaseView({
  tasks,
  customColumns = [],
  onAddColumn,
  onUpdateTaskCustomField,
  onOpenModal,
  onCycleStatus,
  onAiAutofill,
  onNotify
}) {
  const [viewMode, setViewMode] = useState("table"); // table | board | list | timeline | calendar | gallery
  const [viewName, setViewName] = useState("프로젝트별 작업");
  const [groupBy, setGroupBy] = useState("project"); // project | status | priority | none
  const [visibleProps, setVisibleProps] = useState({
    status: true,
    assignee: true,
    dueDate: true,
    priority: true,
    summary: true
  });
  const [conditionalColor, setConditionalColor] = useState("none"); // none | doing | high
  const [isLocked, setIsLocked] = useState(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsSubmenu, setSettingsSubmenu] = useState("main"); // main | layout | props | group | color

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [collapsedGroups, setCollapsedGroups] = useState(() => new Set());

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

  const safeOpenModal = (cfg) => {
    if (isLocked && !cfg.task) {
      onNotify?.("데이터베이스가 잠겨 있어 새 작업을 추가할 수 없습니다.");
      return;
    }
    onOpenModal(cfg);
  };

  const safeCycleStatus = (id) => {
    if (isLocked) {
      onNotify?.("데이터베이스가 잠겨 있어 상태를 변경할 수 없습니다.");
      return;
    }
    onCycleStatus(id);
  };

  const toggleGroup = (name) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const getRowCondClass = (task) => {
    if (conditionalColor === "doing" && task.status === "진행 중") return "cond-highlight-doing";
    if (conditionalColor === "high" && task.priority === "높음") return "cond-highlight-high";
    return "";
  };

  const renderTable = (rows) => (
    <div className="table-scroll-wrap">
      <table className="notion-table">
        <thead>
          <tr>
            <th className="col-title">작업 이름</th>
            {visibleProps.status && <th className="col-status">상태</th>}
            {visibleProps.assignee && <th className="col-assignee">담당자</th>}
            {visibleProps.dueDate && <th className="col-due">마감일</th>}
            {visibleProps.priority && <th className="col-prio">우선순위</th>}
            {visibleProps.summary && <th className="col-summary">요약</th>}
            {customColumns.map((col) => (
              <th key={col.id} style={{ width: "140px" }}>{col.name}</th>
            ))}
            <th style={{ width: "110px" }}>
              <button
                type="button"
                className="add-row-btn"
                style={{ minHeight: "34px", fontSize: "12.5px", padding: "0 6px" }}
                onClick={() => {
                  if (isLocked) {
                    onNotify?.("잠금 상태에서는 속성을 추가할 수 없습니다.");
                    return;
                  }
                  const name = window.prompt("추가할 속성(열) 이름을 입력하세요:");
                  if (name && name.trim()) onAddColumn?.(name.trim());
                }}
              >
                <IconPlus width={13} height={13} />
                <span>속성 추가</span>
              </button>
            </th>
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
                <tr key={task.id} className={getRowCondClass(task)}>
                  <td>
                    <button
                      type="button"
                      className="task-title-btn"
                      onClick={() => onOpenModal({ task, readOnly: isLocked })}
                    >
                      <span aria-hidden="true">📄</span>
                      <span>{task.title}</span>
                    </button>
                  </td>
                  {visibleProps.status && (
                    <td>
                      <button
                        type="button"
                        className={`status-pill ${getStatusClass(task.status)}`}
                        onClick={() => safeCycleStatus(task.id)}
                        title={isLocked ? "잠금 상태" : "클릭하여 상태 변경"}
                      >
                        <span className="status-dot" aria-hidden="true" />
                        <span>{task.status}</span>
                      </button>
                    </td>
                  )}
                  {visibleProps.assignee && (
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
                  )}
                  {visibleProps.dueDate && <td>{formatKoreanDate(task.dueDate)}</td>}
                  {visibleProps.priority && (
                    <td><PriorityBadge priority={task.priority} /></td>
                  )}
                  {visibleProps.summary && (
                    <td className="summary-cell" title={task.summary || ""}>{task.summary || ""}</td>
                  )}
                  {customColumns.map((col) => (
                    <td key={col.id}>
                      <input
                        type="text"
                        className="control-input"
                        disabled={isLocked}
                        style={{ border: "none", background: "transparent", width: "100%", padding: "0", fontSize: "14.5px" }}
                        placeholder="-"
                        value={(task.customFields && task.customFields[col.id]) || ""}
                        onChange={(e) => onUpdateTaskCustomField?.(task.id, col.id, e.target.value)}
                      />
                    </td>
                  ))}
                  <td />
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );

  // 그룹 기준(프로젝트별 / 상태별 / 우선순위별 / 없음)에 따라 표 그룹을 동적으로 생성
  const groupedSections = useMemo(() => {
    if (groupBy === "none") {
      return [{ key: "전체 작업", items: filteredTasks, defaultProject: DEFAULT_PROJECTS[0] }];
    }
    if (groupBy === "status") {
      return ["시작 전", "진행 중", "완료"].map((st) => ({
        key: st,
        items: filteredTasks.filter((t) => t.status === st),
        defaultStatus: st
      }));
    }
    if (groupBy === "priority") {
      return ["높음", "중간", "낮음", ""].map((pr) => ({
        key: pr || "우선순위 미지정",
        items: filteredTasks.filter((t) => (t.priority || "") === pr)
      }));
    }
    return DEFAULT_PROJECTS.map((projectName) => ({
      key: projectName,
      items: filteredTasks.filter((t) => t.project === projectName),
      defaultProject: projectName
    }));
  }, [filteredTasks, groupBy]);

  return (
    <section>
      <div className="page-title-row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <span className="page-icon" aria-hidden="true">
            <IconCheckSquare width={20} height={20} />
          </span>
          <h1 className="page-title">작업</h1>
          {isLocked && (
            <span className="privacy-pill" title="데이터베이스가 잠겨 있습니다.">
              <IconLock />
              <span>잠금됨</span>
            </span>
          )}
        </div>
      </div>

      <div className="view-toolbar">
        <div className="view-tabs" role="tablist" aria-label="데이터베이스 보기 방식">
          {[
            { id: "table", label: viewName || "표", icon: <IconTable width={15} height={15} /> },
            { id: "board", label: "보드", icon: <IconBoard width={15} height={15} /> },
            { id: "list", label: "리스트", icon: <IconList width={15} height={15} /> },
            { id: "timeline", label: "타임라인", icon: <IconTimeline width={15} height={15} /> },
            { id: "calendar", label: "캘린더", icon: <IconCalendar width={15} height={15} /> },
            { id: "gallery", label: "갤러리", icon: <IconGallery width={15} height={15} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={viewMode === tab.id}
              className={`view-tab ${viewMode === tab.id ? "active" : ""}`}
              onClick={() => setViewMode(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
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
          <button
            type="button"
            className="icon-btn"
            aria-label="보기 설정"
            title="보기 설정"
            onClick={() => {
              setSettingsSubmenu("main");
              setIsSettingsOpen((v) => !v);
            }}
          >
            <IconSliders />
          </button>
          <button type="button" className="btn-primary" onClick={() => safeOpenModal({})}>
            <IconPlus width={15} height={15} />
            <span>새로 만들기</span>
          </button>
        </div>
      </div>

      {/* 1. 표 뷰 */}
      {viewMode === "table" &&
        groupedSections.map((sec) => {
          const doneCount = sec.items.filter((t) => t.status === "완료").length;
          const isCollapsed = collapsedGroups.has(sec.key);
          return (
            <article key={sec.key} className="project-group">
              {groupBy !== "none" && (
                <div className="group-header">
                  <button
                    type="button"
                    className="group-toggle"
                    aria-expanded={!isCollapsed}
                    onClick={() => toggleGroup(sec.key)}
                  >
                    <span className="chevron" aria-hidden="true">
                      <IconChevronDown />
                    </span>
                    <span>{sec.key}</span>
                  </button>
                </div>
              )}
              {!isCollapsed && renderTable(sec.items)}
              <div className="group-footer">
                <button
                  type="button"
                  className="add-row-btn"
                  onClick={() =>
                    safeOpenModal({
                      defaultProject: sec.defaultProject || DEFAULT_PROJECTS[0],
                      defaultStatus: sec.defaultStatus || "시작 전"
                    })
                  }
                >
                  + 새 작업
                </button>
                <span className="count-badge">완료 {doneCount}/{sec.items.length}</span>
              </div>
            </article>
          );
        })}

      {/* 2. 보드 뷰 */}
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
                    onClick={() => onOpenModal({ task, readOnly: isLocked })}
                  >
                    <span className="board-card-title">{task.title}</span>
                    <div className="board-card-meta">
                      <span>{task.project}</span>
                      {visibleProps.dueDate && task.dueDate && (
                        <span>{formatKoreanDate(task.dueDate)}</span>
                      )}
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  className="add-row-btn"
                  onClick={() => safeOpenModal({ defaultStatus: status })}
                >
                  + 새 작업
                </button>
              </section>
            );
          })}
        </div>
      )}

      {/* 3. 리스트 뷰 */}
      {viewMode === "list" && (
        <div className="list-view-wrap">
          {filteredTasks.map((task) => (
            <button
              key={task.id}
              type="button"
              className="list-row"
              onClick={() => onOpenModal({ task, readOnly: isLocked })}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px", fontWeight: 550 }}>
                <span aria-hidden="true">📄</span>
                <span>{task.title}</span>
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                {visibleProps.priority && <PriorityBadge priority={task.priority} />}
                {visibleProps.dueDate && task.dueDate && (
                  <span style={{ fontSize: "13.5px", color: "var(--text-muted)" }}>
                    {formatKoreanDate(task.dueDate)}
                  </span>
                )}
                {visibleProps.status && (
                  <span className={`status-pill ${getStatusClass(task.status)}`}>
                    <span className="status-dot" aria-hidden="true" />
                    <span>{task.status}</span>
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* 4. 타임라인 뷰 */}
      {viewMode === "timeline" && (
        <div className="timeline-wrap">
          {filteredTasks.map((task, idx) => {
            const offsetPct = Math.min(62, idx * 11);
            return (
              <div key={task.id} className="timeline-row">
                <div className="timeline-label" title={task.title}>
                  {task.title}
                </div>
                <div className="timeline-track">
                  <button
                    type="button"
                    className={`timeline-bar ${getStatusClass(task.status)}`}
                    style={{ marginLeft: `${offsetPct}%` }}
                    onClick={() => onOpenModal({ task, readOnly: isLocked })}
                  >
                    <span>{task.status}</span>
                    {task.dueDate && <span>· {formatKoreanDate(task.dueDate)}</span>}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. 캘린더 뷰 */}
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
                    onClick={() => safeOpenModal({ defaultDueDate: cell.iso })}
                    role="button"
                    tabIndex={0}
                    aria-label={`${cell.iso} 작업 추가`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        safeOpenModal({ defaultDueDate: cell.iso });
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
                          onOpenModal({ task: t, readOnly: isLocked });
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

      {/* 6. 갤러리 뷰 */}
      {viewMode === "gallery" && (
        <div className="gallery-grid">
          {filteredTasks.map((task) => (
            <button
              key={task.id}
              type="button"
              className="gallery-card"
              onClick={() => onOpenModal({ task, readOnly: isLocked })}
            >
              <div className="gallery-cover">
                <span>{task.project}</span>
                {visibleProps.priority && <PriorityBadge priority={task.priority} />}
              </div>
              <div className="gallery-body">
                <div style={{ fontWeight: 700, fontSize: "16px" }}>{task.title}</div>
                {visibleProps.summary && (
                  <div
                    style={{
                      fontSize: "13.5px",
                      color: "var(--text-secondary)",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden"
                    }}
                  >
                    {task.summary || "요약 없음"}
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "4px" }}>
                  {visibleProps.status && (
                    <span className={`status-pill ${getStatusClass(task.status)}`}>
                      <span className="status-dot" aria-hidden="true" />
                      <span>{task.status}</span>
                    </span>
                  )}
                  {visibleProps.dueDate && task.dueDate && (
                    <span style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>
                      {formatKoreanDate(task.dueDate)}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 한글 보기 설정(View settings) 드로어 */}
      {isSettingsOpen && (
        <aside className="settings-drawer" role="dialog" aria-label="보기 설정">
          <div className="modal-header">
            <h2 style={{ fontSize: "16px" }}>
              {settingsSubmenu === "main"
                ? "보기 설정"
                : settingsSubmenu === "layout"
                ? "레이아웃 선택"
                : settingsSubmenu === "props"
                ? "속성 표시 설정"
                : settingsSubmenu === "group"
                ? "그룹 기준"
                : "조건부 색상"}
            </h2>
            <div style={{ display: "flex", gap: "4px" }}>
              {settingsSubmenu !== "main" && (
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ minHeight: "36px", padding: "0 8px" }}
                  onClick={() => setSettingsSubmenu("main")}
                >
                  뒤로
                </button>
              )}
              <button
                type="button"
                className="icon-btn"
                onClick={() => setIsSettingsOpen(false)}
                aria-label="보기 설정 닫기"
              >
                <IconClose />
              </button>
            </div>
          </div>

          {settingsSubmenu === "main" && (
            <>
              <input
                type="text"
                className="control-input"
                value={viewName}
                onChange={(e) => setViewName(e.target.value)}
                placeholder="보기 이름"
                aria-label="보기 이름"
              />

              <button type="button" className="settings-row" onClick={() => setSettingsSubmenu("layout")}>
                <span className="settings-row-left"><IconTable width={16} height={16} /><span>레이아웃</span></span>
                <span className="settings-row-value">{LAYOUT_LABELS[viewMode]} ›</span>
              </button>

              <button type="button" className="settings-row" onClick={() => setSettingsSubmenu("props")}>
                <span className="settings-row-left"><IconEye width={16} height={16} /><span>속성 표시</span></span>
                <span className="settings-row-value">
                  {Object.values(visibleProps).filter(Boolean).length}/5 ›
                </span>
              </button>

              <button type="button" className="settings-row" onClick={() => setSettingsSubmenu("group")}>
                <span className="settings-row-left"><IconGallery width={16} height={16} /><span>그룹</span></span>
                <span className="settings-row-value">
                  {groupBy === "project" ? "프로젝트별" : groupBy === "status" ? "상태별" : groupBy === "priority" ? "우선순위별" : "없음"} ›
                </span>
              </button>

              <button type="button" className="settings-row" onClick={() => setSettingsSubmenu("color")}>
                <span className="settings-row-left"><IconSparkles width={16} height={16} /><span>조건부 색상</span></span>
                <span className="settings-row-value">
                  {conditionalColor === "doing" ? "진행 중 강조" : conditionalColor === "high" ? "높음 강조" : "없음"} ›
                </span>
              </button>

              <button
                type="button"
                className="settings-row"
                onClick={async () => {
                  try {
                    await navigator.clipboard?.writeText(window.location.href);
                    onNotify?.("현재 보기 링크를 복사했습니다.");
                  } catch {
                    onNotify?.("링크 복사가 제한된 환경입니다.");
                  }
                }}
              >
                <span className="settings-row-left"><IconShare width={16} height={16} /><span>보기 링크 복사</span></span>
              </button>

              <div className="settings-section-label">데이터 소스 설정</div>

              <button
                type="button"
                className="settings-row"
                onClick={() => {
                  if (isLocked) {
                    onNotify?.("잠금 상태에서는 자동 채우기를 실행할 수 없습니다.");
                    return;
                  }
                  onAiAutofill?.();
                }}
              >
                <span className="settings-row-left"><IconSparkles width={16} height={16} /><span>AI 자동 채우기</span></span>
                <span className="settings-row-value">실행</span>
              </button>

              <button
                type="button"
                className="settings-row"
                onClick={() => {
                  const next = !isLocked;
                  setIsLocked(next);
                  onNotify?.(next ? "데이터베이스를 잠갔습니다." : "데이터베이스 잠금을 해제했습니다.");
                }}
              >
                <span className="settings-row-left"><IconLock width={16} height={16} /><span>데이터베이스 잠금</span></span>
                <span className="settings-row-value">{isLocked ? "켜짐" : "꺼짐"}</span>
              </button>
            </>
          )}

          {settingsSubmenu === "layout" &&
            Object.entries(LAYOUT_LABELS).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="settings-row"
                onClick={() => {
                  setViewMode(id);
                  setSettingsSubmenu("main");
                }}
              >
                <span>{label}</span>
                <span className="settings-row-value">{viewMode === id ? "✓" : ""}</span>
              </button>
            ))}

          {settingsSubmenu === "props" &&
            [
              { key: "status", label: "상태" },
              { key: "assignee", label: "담당자" },
              { key: "dueDate", label: "마감일" },
              { key: "priority", label: "우선순위" },
              { key: "summary", label: "요약" }
            ].map((prop) => (
              <label key={prop.key} className="settings-row" style={{ cursor: "pointer" }}>
                <span>{prop.label}</span>
                <input
                  type="checkbox"
                  checked={visibleProps[prop.key]}
                  onChange={() =>
                    setVisibleProps((prev) => ({ ...prev, [prop.key]: !prev[prop.key] }))
                  }
                />
              </label>
            ))}

          {settingsSubmenu === "group" &&
            [
              { id: "project", label: "프로젝트별" },
              { id: "status", label: "상태별" },
              { id: "priority", label: "우선순위별" },
              { id: "none", label: "그룹 없음" }
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                className="settings-row"
                onClick={() => {
                  setGroupBy(g.id);
                  setSettingsSubmenu("main");
                }}
              >
                <span>{g.label}</span>
                <span className="settings-row-value">{groupBy === g.id ? "✓" : ""}</span>
              </button>
            ))}

          {settingsSubmenu === "color" &&
            [
              { id: "none", label: "색상 강조 없음" },
              { id: "doing", label: "'진행 중' 행 파란색 강조" },
              { id: "high", label: "우선순위 '높음' 행 강조" }
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                className="settings-row"
                onClick={() => {
                  setConditionalColor(c.id);
                  setSettingsSubmenu("main");
                }}
              >
                <span>{c.label}</span>
                <span className="settings-row-value">{conditionalColor === c.id ? "✓" : ""}</span>
              </button>
            ))}
        </aside>
      )}
    </section>
  );
}

/**
 * [설계 의도]
 * 작업 추가·편집·삭제 모달을 분리해 입력 검증(빈 제목 방지)과 잠금(readOnly) 상태를 지원한다.
 */
export function TaskDetailModal({ modalState, onClose, onSave, onDelete }) {
  const isEditing = Boolean(modalState.task);
  const readOnly = Boolean(modalState.readOnly);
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
    if (readOnly) {
      onClose();
      return;
    }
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
          <h2>{readOnly ? "작업 보기 (잠금됨)" : isEditing ? "작업 편집" : "새 작업 만들기"}</h2>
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
              disabled={readOnly}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="예: 데이터 대시보드 구축"
            />
            {errorMsg && <span style={{ color: "#d92d20", fontSize: "14px" }}>{errorMsg}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="m-project">프로젝트 그룹</label>
            <select id="m-project" disabled={readOnly} value={project} onChange={(e) => setProject(e.target.value)}>
              {DEFAULT_PROJECTS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="m-status">상태</label>
            <select id="m-status" disabled={readOnly} value={status} onChange={(e) => setStatus(e.target.value)}>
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
              disabled={readOnly}
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="m-due">마감일</label>
            <input
              id="m-due"
              type="date"
              disabled={readOnly}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="m-prio">우선순위</label>
            <select id="m-prio" disabled={readOnly} value={priority} onChange={(e) => setPriority(e.target.value)}>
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
              disabled={readOnly}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="작업의 목표와 다음 단계를 입력하세요."
            />
          </div>

          <div className="modal-actions full">
            {isEditing && !readOnly ? (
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
              <button type="button" className="btn-ghost" onClick={onClose}>닫기</button>
              {!readOnly && <button type="submit" className="btn-primary">저장</button>}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
