import React, { useMemo, useRef, useState } from "react";
import { deriveCreatedAt, PAGE_TEMPLATES } from "../data/initialData";
import {
  IconCalendar,
  IconChat,
  IconCheckSquare,
  IconChevronLeft,
  IconChevronRight,
  IconDownload,
  IconEdit,
  IconHome,
  IconLibrary,
  IconMic,
  IconPlus,
  IconSparkles,
  IconUpload
} from "./Icons";

/**
 * [설계 의도]
 * 사이드바 상단의 홈, 채팅(새 채팅), 회의, 라이브러리 화면을 한 곳에서 제공하며
 * 라이브러리에서는 전체 워크스페이스 데이터를 JSON 파일로 백업·복원할 수 있게 한다.
 */
export function HomeView({ tasks, pages, events, onNavigate, onCreateNewPage, onCreateNewChat }) {
  const doingCount = tasks.filter((t) => t.status === "진행 중").length;
  const doneCount = tasks.filter((t) => t.status === "완료").length;

  return (
    <section>
      <div className="page-title-row">
        <span className="page-icon" aria-hidden="true">
          <IconHome width={20} height={20} />
        </span>
        <h1 className="page-title">안녕하세요, 영호 노님</h1>
      </div>

      <div className="cards-grid" style={{ marginBottom: "20px" }}>
        <div className="card-box">
          <h2 style={{ margin: 0, fontSize: "17px", display: "flex", alignItems: "center", gap: "8px" }}>
            <IconCheckSquare width={18} height={18} />
            <span>내 작업 요약</span>
          </h2>
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "15px" }}>
            전체 {tasks.length}개 중 <strong>{doingCount}개 진행 중</strong> · <strong>{doneCount}개 완료</strong>
          </p>
          <div>
            <button type="button" className="btn-primary" onClick={() => onNavigate({ type: "tasks" })}>
              작업 데이터베이스 열기
            </button>
          </div>
        </div>

        <div className="card-box">
          <h2 style={{ margin: 0, fontSize: "17px", display: "flex", alignItems: "center", gap: "8px" }}>
            <IconSparkles width={18} height={18} />
            <span>빠른 시작</span>
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            <button type="button" className="starter-chip" onClick={onCreateNewPage}>
              <IconEdit width={15} height={15} />
              <span>새 페이지</span>
            </button>
            <button type="button" className="starter-chip" onClick={onCreateNewChat}>
              <IconChat width={15} height={15} />
              <span>새 채팅</span>
            </button>
          </div>
        </div>
      </div>

      <div className="cards-grid">
        <div className="card-box">
          <h2 style={{ margin: 0, fontSize: "17px" }}>최근 문서</h2>
          {pages.slice(0, 5).map((p) => (
            <button
              key={p.id}
              type="button"
              className="nav-item"
              onClick={() => onNavigate({ type: "page", id: p.id })}
            >
              <span>{p.icon || "📄"}</span>
              <span className="nav-item-label">{p.title || "새 페이지"}</span>
              <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>{p.space}</span>
            </button>
          ))}
        </div>

        <div className="card-box">
          <h2 style={{ margin: 0, fontSize: "17px", display: "flex", alignItems: "center", gap: "8px" }}>
            <IconCalendar width={18} height={18} />
            <span>예정된 이벤트</span>
          </h2>
          {events.map((ev) => (
            <div key={ev.id} style={{ padding: "8px 0", borderBottom: "1px solid var(--border-primary)" }}>
              <div style={{ fontWeight: 600 }}>{ev.title}</div>
              <div style={{ fontSize: "14px", color: "var(--text-muted)" }}>
                {ev.date} · {ev.participants}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ChatView({ messages, onAddMemo, onAskAi, onClearChat, onSaveToPage }) {
  const [input, setInput] = useState("");

  const handleSaveMemo = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onAddMemo(input.trim());
    setInput("");
  };

  const handleAsk = () => {
    if (!input.trim()) return;
    onAskAi(input.trim());
    setInput("");
  };

  return (
    <section className="chat-shell">
      <div className="page-title-row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span className="page-icon" aria-hidden="true">
            <IconChat width={20} height={20} />
          </span>
          <h1 className="page-title">새 채팅 · 빠른 메모</h1>
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          <button type="button" className="btn-ghost" onClick={onSaveToPage}>
            <IconEdit width={15} height={15} />
            <span>페이지로 저장</span>
          </button>
          <button type="button" className="btn-ghost" onClick={onClearChat}>
            <IconPlus width={15} height={15} />
            <span>새로 비우기</span>
          </button>
        </div>
      </div>

      <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "15px" }}>
        메모하고 싶은 내용을 바로 적고 기록할 수 있습니다. 원할 때만 <strong>AI 질문</strong>으로 답변을 받아보세요.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        {["작업 현황 요약해줘", "마감일 빠른 순 알려줘"].map((preset) => (
          <button
            key={preset}
            type="button"
            className="starter-chip"
            onClick={() => onAskAi(preset)}
          >
            <IconSparkles width={14} height={14} />
            <span>{preset}</span>
          </button>
        ))}
      </div>

      <div className="chat-messages" aria-live="polite">
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-bubble ${msg.role}`}>
            <div style={{ fontSize: "12px", opacity: 0.75, marginBottom: "4px" }}>
              {msg.role === "user" ? "내 메모" : "Notion AI"} {msg.time ? `· ${msg.time}` : ""}
            </div>
            {msg.text}
          </div>
        ))}
      </div>

      <form className="chat-form" onSubmit={handleSaveMemo} style={{ flexWrap: "wrap" }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="메모할 내용을 자유롭게 입력하세요..."
          aria-label="메모 또는 질문 입력"
        />
        <button type="submit" className="btn-primary">메모 저장</button>
        <button type="button" className="btn-ghost" style={{ border: "1px solid var(--border-strong)" }} onClick={handleAsk}>
          <IconSparkles width={15} height={15} />
          <span>AI 질문</span>
        </button>
      </form>
    </section>
  );
}

export function MeetingsView({ events, onCreateMeetingNote }) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      return;
    }
    setIsRecording(true);
    setTranscript(
      "영호 노: 안녕하세요, 오늘은 성능 개선 프로젝트 킥오프 일정과 데이터 대시보드 Hex 권한 요청 건을 먼저 확인하겠습니다."
    );
  };

  return (
    <section>
      <div className="page-title-row">
        <span className="page-icon" aria-hidden="true">
          <IconCalendar width={20} height={20} />
        </span>
        <h1 className="page-title">회의 및 예정된 이벤트</h1>
      </div>

      <div className="card-box" style={{ marginBottom: "18px" }}>
        <h2 style={{ margin: 0, fontSize: "17px", display: "flex", alignItems: "center", gap: "8px" }}>
          <IconMic width={18} height={18} />
          <span>실시간 회의 전사</span>
        </h2>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "15px" }}>
          회의 내용을 바로 텍스트로 기록하고 새 페이지로 저장할 수 있습니다.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button type="button" className="btn-primary" onClick={toggleRecording}>
            <IconMic width={15} height={15} />
            <span>{isRecording ? "전사 중지" : "전사 시작"}</span>
          </button>
          {transcript && (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => onCreateMeetingNote(transcript)}
            >
              <IconEdit width={15} height={15} />
              <span>새 회의록 페이지로 저장</span>
            </button>
          )}
        </div>
        {transcript && (
          <div style={{ padding: "12px", borderRadius: "8px", background: "var(--bg-sidebar)" }}>
            {transcript}
          </div>
        )}
      </div>

      <div className="cards-grid">
        {events.map((ev) => (
          <div key={ev.id} className="card-box">
            <div style={{ fontWeight: 700, fontSize: "17px" }}>{ev.title}</div>
            <div style={{ color: "var(--text-muted)", fontSize: "14px" }}>
              {ev.date} · {ev.participants}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// 페이지의 최종 수정일 또는 생성일에서 YYYY-MM-DD 날짜 키를 추출한다.
function extractPageDateKey(page) {
  const candidates = [page.updatedAt, deriveCreatedAt(page)];
  for (const text of candidates) {
    const match = String(text || "").match(/(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  }
  return "";
}

function extractPageMonthKey(page) {
  const dateKey = extractPageDateKey(page);
  if (dateKey) return dateKey.slice(0, 7);
  const candidates = [page.updatedAt, deriveCreatedAt(page)];
  for (const text of candidates) {
    const match = String(text || "").match(/(\d{4})-(\d{2})/);
    if (match) return `${match[1]}-${match[2]}`;
  }
  return "legacy";
}

function buildCalendarDays(year, monthIndex) {
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    cells.push({ day: d, dateKey: `${year}-${mm}-${dd}` });
  }
  return cells;
}

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

export function LibraryView({ pages, onNavigate, onApplyTemplate, onExportData, onImportData }) {
  const [filterText, setFilterText] = useState("");
  const now = new Date();
  const [calYear, setCalYear] = useState(() => now.getFullYear());
  const [calMonthIdx, setCalMonthIdx] = useState(() => now.getMonth()); // 0~11
  const [filterMode, setFilterMode] = useState("month"); // "all" | "month" | "day"
  const [selectedDateKey, setSelectedDateKey] = useState("");
  const fileInputRef = useRef(null);

  const currentMonthKey = `${calYear}-${String(calMonthIdx + 1).padStart(2, "0")}`;

  // 날짜별·월별 문서 개수 집계 (달력 날짜 칸에 배지 표시용)
  const { dateCountMap, monthCountMap } = useMemo(() => {
    const dMap = new Map();
    const mMap = new Map();
    for (const p of pages) {
      const dKey = extractPageDateKey(p);
      if (dKey) dMap.set(dKey, (dMap.get(dKey) || 0) + 1);
      const mKey = extractPageMonthKey(p);
      mMap.set(mKey, (mMap.get(mKey) || 0) + 1);
    }
    return { dateCountMap: dMap, monthCountMap: mMap };
  }, [pages]);

  const calendarCells = useMemo(
    () => buildCalendarDays(calYear, calMonthIdx),
    [calYear, calMonthIdx]
  );

  const handleMoveMonth = (delta) => {
    const next = new Date(calYear, calMonthIdx + delta, 1);
    setCalYear(next.getFullYear());
    setCalMonthIdx(next.getMonth());
    setSelectedDateKey("");
    setFilterMode("month");
  };

  const handleSelectDate = (dateKey) => {
    if (filterMode === "day" && selectedDateKey === dateKey) {
      setSelectedDateKey("");
      setFilterMode("month");
    } else {
      setSelectedDateKey(dateKey);
      setFilterMode("day");
    }
  };

  const filtered = pages.filter((p) => {
    if (filterMode === "day" && selectedDateKey) {
      if (extractPageDateKey(p) !== selectedDateKey) return false;
    } else if (filterMode === "month") {
      if (extractPageMonthKey(p) !== currentMonthKey) return false;
    }
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    return (
      (p.title || "").toLowerCase().includes(q) ||
      (p.plainText || "").toLowerCase().includes(q)
    );
  });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onImportData(file);
    e.target.value = "";
  };

  const listHeading =
    filterMode === "day" && selectedDateKey
      ? `${selectedDateKey} 문서 (${filtered.length})`
      : filterMode === "month"
      ? `${calYear}년 ${calMonthIdx + 1}월 문서 (${filtered.length})`
      : `전체 페이지 (${filtered.length})`;

  return (
    <section>
      <div className="page-title-row" style={{ justifyContent: "space-between", flexWrap: "wrap", marginBottom: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span className="page-icon" aria-hidden="true">
            <IconLibrary width={20} height={20} />
          </span>
          <h1 className="page-title">라이브러리</h1>
        </div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          <button type="button" className="starter-chip" onClick={onExportData}>
            <IconDownload width={15} height={15} />
            <span>JSON 백업</span>
          </button>
          <button
            type="button"
            className="starter-chip"
            onClick={() => fileInputRef.current?.click()}
          >
            <IconUpload width={15} height={15} />
            <span>백업 불러오기</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={handleFileChange}
          />
        </div>
      </div>

      {/* 데스크톱 2단(좌: 월별 달력, 우: 검색 + 컴팩트 문서 목록) / 모바일 상하 배치 */}
      <div className="lib-layout">
        <aside className="lib-calendar-card" aria-label="월별 달력 필터">
          <div className="lib-cal-header">
            <button
              type="button"
              className="lib-cal-nav-btn"
              onClick={() => handleMoveMonth(-1)}
              aria-label="이전 달"
            >
              <IconChevronLeft width={16} height={16} />
            </button>
            <div className="lib-cal-title-wrap">
              <strong className="lib-cal-title">
                {calYear}년 {calMonthIdx + 1}월
              </strong>
              <span className="lib-cal-month-count">
                {monthCountMap.get(currentMonthKey) || 0}건
              </span>
            </div>
            <button
              type="button"
              className="lib-cal-nav-btn"
              onClick={() => handleMoveMonth(1)}
              aria-label="다음 달"
            >
              <IconChevronRight width={16} height={16} />
            </button>
          </div>

          <div className="lib-cal-weekdays">
            {WEEKDAY_LABELS.map((wd, idx) => (
              <span
                key={wd}
                className={`lib-cal-weekday ${idx === 0 ? "sun" : idx === 6 ? "sat" : ""}`}
              >
                {wd}
              </span>
            ))}
          </div>

          <div className="lib-cal-grid">
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <span key={`empty_${idx}`} className="lib-cal-cell empty" aria-hidden="true" />;
              }
              const count = dateCountMap.get(cell.dateKey) || 0;
              const isSelected = filterMode === "day" && selectedDateKey === cell.dateKey;
              const isToday =
                cell.dateKey ===
                `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
                  now.getDate()
                ).padStart(2, "0")}`;
              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  className={`lib-cal-cell ${count > 0 ? "has-notes" : ""} ${
                    isSelected ? "selected" : ""
                  } ${isToday ? "today" : ""}`}
                  onClick={() => handleSelectDate(cell.dateKey)}
                  title={`${cell.dateKey} (${count}건)`}
                >
                  <span className="lib-cal-day-num">{cell.day}</span>
                  {count > 0 && <span className="lib-cal-dot-count">{count}</span>}
                </button>
              );
            })}
          </div>

          <div className="lib-cal-footer">
            <button
              type="button"
              className={`lib-cal-mode-btn ${filterMode === "month" ? "active" : ""}`}
              onClick={() => {
                setSelectedDateKey("");
                setFilterMode("month");
              }}
            >
              이번 달만
            </button>
            <button
              type="button"
              className={`lib-cal-mode-btn ${filterMode === "all" ? "active" : ""}`}
              onClick={() => {
                setSelectedDateKey("");
                setFilterMode("all");
              }}
            >
              전체 ({pages.length})
            </button>
          </div>
        </aside>

        <div className="lib-main-col">
          <div className="lib-search-row">
            <input
              type="search"
              className="control-input lib-search-input"
              placeholder="라이브러리 내 문서 제목·본문 검색..."
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
            />
          </div>

          <h2 style={{ fontSize: "14px", color: "var(--text-muted)", marginBottom: "8px" }}>
            {listHeading}
          </h2>
          {filtered.length === 0 ? (
            <div className="card-box" style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "20px" }}>
              선택한 날짜·월 조건에 맞는 문서가 없습니다.
            </div>
          ) : (
            <div className="lib-cards-grid" style={{ marginBottom: "22px" }}>
              {filtered.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="lib-card"
                  onClick={() => onNavigate({ type: "page", id: p.id })}
                >
                  <div className="lib-card-top">
                    <span className="lib-card-icon">{p.icon || "📄"}</span>
                    <span className="lib-card-title">{p.title || "새 페이지"}</span>
                    <span className="lib-card-space">{p.space}</span>
                  </div>
                  <div className="lib-card-meta">
                    <span>수정 {p.updatedAt || "기록 없음"}</span>
                    <span>·</span>
                    <span>입력 {deriveCreatedAt(p)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <h2 style={{ fontSize: "15px", color: "var(--text-muted)", marginBottom: "12px" }}>
        추천 템플릿으로 새 페이지 만들기
      </h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        {PAGE_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            className="starter-chip"
            onClick={() => onApplyTemplate(tpl)}
          >
            {tpl.name}
          </button>
        ))}
      </div>
    </section>
  );
}
