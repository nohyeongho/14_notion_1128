import React, { useMemo, useRef, useState } from "react";
import {
  IconCalendar,
  IconCheckSquare,
  IconChevronLeft,
  IconChevronRight,
  IconEdit,
  IconPlus,
  IconTrash
} from "./Icons";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const EVENT_COLORS = [
  { id: "blue", label: "파랑", hex: "#2383e2" },
  { id: "green", label: "초록", hex: "#2f9e44" },
  { id: "orange", label: "주황", hex: "#e8590c" },
  { id: "purple", label: "보라", hex: "#7950f2" },
  { id: "red", label: "빨강", hex: "#e03131" }
];

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatKoreanDate(isoDate) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  const weekday = WEEKDAYS[dateObj.getDay()];
  return `${y}년 ${m}월 ${d}일 (${weekday})`;
}

function buildCalendarCells(year, month) {
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const startDate = new Date(year, month, 1 - startOffset);
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = startOffset + totalDaysInMonth > 35 ? 42 : 35;

  const cells = [];
  for (let i = 0; i < totalCells; i += 1) {
    const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
    cells.push({
      date: d,
      iso: toIsoDate(d),
      otherMonth: d.getMonth() !== month
    });
  }
  return cells;
}

function sortEvents(list) {
  return [...list].sort((a, b) => {
    const timeA = a.time || "99:99";
    const timeB = b.time || "99:99";
    if (timeA !== timeB) return timeA.localeCompare(timeB);
    return (a.createdAt || "").localeCompare(b.createdAt || "");
  });
}

export default function CalendarView({
  events = [],
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  todos = [],
  onAddTodo,
  onToggleTodo,
  onUpdateTodo,
  onDeleteTodo,
  onClearCompletedTodos
}) {
  const todayIso = toIsoDate(new Date());
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [memo, setMemo] = useState("");
  const [color, setColor] = useState("blue");
  const titleInputRef = useRef(null);

  const [todoInput, setTodoInput] = useState("");
  const [todoFilter, setTodoFilter] = useState("all");
  const [editingTodoId, setEditingTodoId] = useState(null);
  const [editingTodoText, setEditingTodoText] = useState("");

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const cells = useMemo(() => buildCalendarCells(year, month), [year, month]);

  const eventsByDate = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      if (!ev.date) return;
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    });
    Object.keys(map).forEach((k) => {
      map[k] = sortEvents(map[k]);
    });
    return map;
  }, [events]);

  const selectedDayEvents = eventsByDate[selectedDate] || [];

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setTime("");
    setMemo("");
    setColor("blue");
  };

  const handleSelectDate = (iso) => {
    setSelectedDate(iso);
    if (editingId) {
      resetForm();
    }
  };

  const handleQuickAddOnDate = (iso) => {
    setSelectedDate(iso);
    resetForm();
    setTimeout(() => {
      titleInputRef.current?.focus();
    }, 0);
  };

  const handleStartEdit = (ev) => {
    setSelectedDate(ev.date);
    setEditingId(ev.id);
    setTitle(ev.title || "");
    setTime(ev.time || "");
    setMemo(ev.memo || "");
    setColor(ev.color || "blue");
    setTimeout(() => {
      titleInputRef.current?.focus();
    }, 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    if (editingId) {
      onUpdateEvent({
        id: editingId,
        date: selectedDate,
        title: trimmedTitle,
        time: time.trim(),
        memo: memo.trim(),
        color
      });
    } else {
      onAddEvent({
        date: selectedDate,
        title: trimmedTitle,
        time: time.trim(),
        memo: memo.trim(),
        color
      });
    }
    resetForm();
  };

  const getColorHex = (colorId) =>
    EVENT_COLORS.find((c) => c.id === colorId)?.hex || EVENT_COLORS[0].hex;

  const remainingTodoCount = todos.filter((t) => !t.done).length;
  const completedTodoCount = todos.length - remainingTodoCount;
  const filteredTodos = useMemo(() => {
    if (todoFilter === "active") return todos.filter((t) => !t.done);
    if (todoFilter === "done") return todos.filter((t) => t.done);
    return todos;
  }, [todos, todoFilter]);

  const handleTodoSubmit = (e) => {
    e.preventDefault();
    const trimmed = todoInput.trim();
    if (!trimmed) return;
    onAddTodo?.(trimmed);
    setTodoInput("");
  };

  const handleStartTodoEdit = (todo) => {
    setEditingTodoId(todo.id);
    setEditingTodoText(todo.text || "");
  };

  const handleSaveTodoEdit = (todoId) => {
    const trimmed = editingTodoText.trim();
    if (trimmed) {
      onUpdateTodo?.(todoId, trimmed);
    }
    setEditingTodoId(null);
    setEditingTodoText("");
  };

  return (
    <section className="calendar-page">
      <div className="page-title-row">
        <span className="page-icon" aria-hidden="true">
          <IconCalendar width={20} height={20} />
        </span>
        <h1 className="page-title">달력</h1>
      </div>

      <div className="calendar-page-layout">
        <div className="calendar-wrap">
          <div className="calendar-header">
            <h2 className="calendar-title">
              {year}년 {month + 1}월
            </h2>
            <div className="calendar-nav">
              <button
                type="button"
                className="icon-btn"
                aria-label="이전 달"
                onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
              >
                <IconChevronLeft />
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  const now = new Date();
                  setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                  setSelectedDate(toIsoDate(now));
                }}
              >
                오늘
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="다음 달"
                onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
              >
                <IconChevronRight />
              </button>
            </div>
          </div>

          <div className="calendar-weekdays">
            {WEEKDAYS.map((w, idx) => (
              <div
                key={w}
                className={`calendar-weekday ${idx === 0 ? "sun" : idx === 6 ? "sat" : ""}`}
              >
                {w}
              </div>
            ))}
          </div>

          <div className="calendar-grid">
            {cells.map((cell) => {
              const dayEvents = eventsByDate[cell.iso] || [];
              const isSelected = selectedDate === cell.iso;
              const isToday = cell.iso === todayIso;
              const visibleEvents = dayEvents.slice(0, 3);
              const hiddenCount = dayEvents.length - visibleEvents.length;

              return (
                <div
                  key={cell.iso}
                  className={`calendar-cell ${cell.otherMonth ? "other-month" : ""} ${
                    isToday ? "today" : ""
                  } ${isSelected ? "selected" : ""}`}
                  onClick={() => handleSelectDate(cell.iso)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${cell.iso} 일정 보기`}
                  aria-pressed={isSelected}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectDate(cell.iso);
                    }
                  }}
                >
                  <div className="calendar-cell-top">
                    <button
                      type="button"
                      className="calendar-add-btn"
                      title="이 날짜에 일정 추가"
                      aria-label={`${cell.iso} 일정 추가`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickAddOnDate(cell.iso);
                      }}
                    >
                      <IconPlus width={13} height={13} />
                    </button>
                    <span className="calendar-day-num">{cell.date.getDate()}</span>
                  </div>

                  {visibleEvents.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      className="calendar-event-chip"
                      style={{ "--event-color": getColorHex(ev.color) }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartEdit(ev);
                      }}
                      title={ev.time ? `${ev.time} ${ev.title}` : ev.title}
                    >
                      <span className="calendar-event-dot" aria-hidden="true" />
                      <span className="calendar-event-chip-text">
                        {ev.time ? `${ev.time} ` : ""}
                        {ev.title}
                      </span>
                    </button>
                  ))}

                  {hiddenCount > 0 && (
                    <span className="calendar-more-badge">+{hiddenCount}개 더</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <aside className="calendar-detail-panel" aria-label="선택한 날짜 일정">
          <div className="calendar-detail-header">
            <div>
              <div className="calendar-detail-date">{formatKoreanDate(selectedDate)}</div>
              <div className="calendar-detail-count">
                일정 {selectedDayEvents.length}개
              </div>
            </div>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => handleQuickAddOnDate(selectedDate)}
            >
              <IconPlus width={14} height={14} />
              <span>새 일정</span>
            </button>
          </div>

          <div className="calendar-event-list">
            {selectedDayEvents.length === 0 ? (
              <div className="calendar-empty-state">
                등록된 일정이 없습니다. 아래에서 일정을 적어 추가해 보세요.
              </div>
            ) : (
              selectedDayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className={`calendar-event-item ${editingId === ev.id ? "editing" : ""}`}
                  style={{ "--event-color": getColorHex(ev.color) }}
                >
                  <div className="calendar-event-item-bar" aria-hidden="true" />
                  <div className="calendar-event-item-body">
                    <div className="calendar-event-item-top">
                      {ev.time && <span className="calendar-event-time">{ev.time}</span>}
                      <strong className="calendar-event-title">{ev.title}</strong>
                    </div>
                    {ev.memo && <p className="calendar-event-memo">{ev.memo}</p>}
                  </div>
                  <div className="calendar-event-item-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="일정 수정"
                      title="수정"
                      onClick={() => handleStartEdit(ev)}
                    >
                      <IconEdit width={14} height={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="일정 삭제"
                      title="삭제"
                      onClick={() => {
                        if (editingId === ev.id) resetForm();
                        onDeleteEvent(ev.id);
                      }}
                    >
                      <IconTrash width={14} height={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <form className="calendar-form" onSubmit={handleSubmit}>
            <div className="calendar-form-heading">
              {editingId ? "일정 수정" : "일정 추가"}
            </div>
            <input
              ref={titleInputRef}
              type="text"
              className="calendar-input"
              placeholder="일정 제목을 입력하세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <div className="calendar-form-row">
              <input
                type="time"
                className="calendar-input calendar-time-input"
                aria-label="일정 시간"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
              <div className="calendar-color-dots" role="radiogroup" aria-label="일정 색상">
                {EVENT_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={color === c.id}
                    aria-label={c.label}
                    title={c.label}
                    className={`calendar-color-dot ${color === c.id ? "active" : ""}`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => setColor(c.id)}
                  />
                ))}
              </div>
            </div>
            <textarea
              className="calendar-textarea"
              rows={2}
              placeholder="메모 (선택 사항)"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
            />
            <div className="calendar-form-actions">
              {editingId && (
                <button type="button" className="btn-ghost" onClick={resetForm}>
                  취소
                </button>
              )}
              <button type="submit" className="btn-primary">
                {editingId ? "수정 저장" : "일정 추가"}
              </button>
            </div>
          </form>
        </aside>
      </div>

      <section className="calendar-todo-section" aria-label="TO-DO 리스트">
        <div className="calendar-todo-header">
          <div className="calendar-todo-title-wrap">
            <IconCheckSquare width={18} height={18} />
            <h2 className="calendar-todo-title">TO-DO 리스트</h2>
            <span className="calendar-todo-counts">
              남은 할 일 {remainingTodoCount} · 완료 {completedTodoCount}
            </span>
          </div>

          <div className="calendar-todo-controls">
            <div className="calendar-todo-filters" role="tablist" aria-label="할 일 필터">
              {[
                { id: "all", label: "전체" },
                { id: "active", label: "진행 중" },
                { id: "done", label: "완료" }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={todoFilter === f.id}
                  className={`calendar-todo-filter-btn ${todoFilter === f.id ? "active" : ""}`}
                  onClick={() => setTodoFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            {completedTodoCount > 0 && (
              <button
                type="button"
                className="btn-ghost calendar-todo-clear-btn"
                onClick={() => onClearCompletedTodos?.()}
              >
                완료 항목 비우기
              </button>
            )}
          </div>
        </div>

        <form className="calendar-todo-form" onSubmit={handleTodoSubmit}>
          <input
            type="text"
            className="calendar-input"
            placeholder="해야 할 일을 입력하고 Enter 또는 추가를 누르세요"
            value={todoInput}
            onChange={(e) => setTodoInput(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            <IconPlus width={14} height={14} />
            <span>추가</span>
          </button>
        </form>

        <div className="calendar-todo-list">
          {filteredTodos.length === 0 ? (
            <div className="calendar-empty-state">
              {todos.length === 0
                ? "기록된 할 일이 없습니다. 위 입력창에 해야 할 일을 적어보세요."
                : "해당 조건에 맞는 할 일이 없습니다."}
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className={`calendar-todo-item ${todo.done ? "done" : ""}`}
              >
                <label className="calendar-todo-check-label">
                  <input
                    type="checkbox"
                    className="calendar-todo-checkbox"
                    checked={Boolean(todo.done)}
                    onChange={() => onToggleTodo?.(todo.id)}
                  />
                  {editingTodoId === todo.id ? (
                    <input
                      type="text"
                      className="calendar-input calendar-todo-edit-input"
                      value={editingTodoText}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setEditingTodoText(e.target.value)}
                      onBlur={() => handleSaveTodoEdit(todo.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSaveTodoEdit(todo.id);
                        } else if (e.key === "Escape") {
                          setEditingTodoId(null);
                          setEditingTodoText("");
                        }
                      }}
                    />
                  ) : (
                    <span className="calendar-todo-text">{todo.text}</span>
                  )}
                </label>

                <div className="calendar-todo-item-actions">
                  {editingTodoId !== todo.id && (
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="할 일 수정"
                      title="수정"
                      onClick={() => handleStartTodoEdit(todo)}
                    >
                      <IconEdit width={14} height={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="할 일 삭제"
                    title="삭제"
                    onClick={() => onDeleteTodo?.(todo.id)}
                  >
                    <IconTrash width={14} height={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </section>
  );
}
