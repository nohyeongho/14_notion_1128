import React, { useEffect, useRef, useState } from "react";
import { generateLocalAiReply } from "../data/initialData";
import { IconCheckSquare, IconClose, IconInbox, IconSearch, IconSparkles } from "./Icons";

/**
 * [설계 의도]
 * Ctrl+K 전역 검색 모달, 수신함 알림 모달, 플로팅 Notion AI 어시스턴트 위젯을 제공한다.
 */
export function CommandSearchModal({ isOpen, tasks, pages, onClose, onNavigate, onOpenTask }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matchedPages = pages
    .filter(
      (p) =>
        (p.title || "").toLowerCase().includes(q) ||
        (p.plainText || "").toLowerCase().includes(q)
    )
    .slice(0, 6);
  const matchedTasks = tasks
    .filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.summary || "").toLowerCase().includes(q)
    )
    .slice(0, 6);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="전역 검색" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <IconSearch width={18} height={18} />
            <span>검색 또는 질문 (Ctrl+K)</span>
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
            <IconClose />
          </button>
        </div>
        <input
          ref={inputRef}
          type="search"
          className="control-input"
          placeholder="페이지, 작업 이름 검색..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <div style={{ fontSize: "13px", color: "var(--text-muted)", fontWeight: 600 }}>페이지</div>
          {matchedPages.length === 0 && <div style={{ fontSize: "14px", color: "var(--text-muted)" }}>일치하는 페이지 없음</div>}
          {matchedPages.map((p) => (
            <button
              key={p.id}
              type="button"
              className="nav-item"
              onClick={() => {
                onNavigate({ type: "page", id: p.id });
                onClose();
              }}
            >
              <span>{p.icon || "📄"}</span>
              <span className="nav-item-label">{p.title || "제목 없음"}</span>
              <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>{p.space}</span>
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <div style={{ fontSize: "13px", color: "var(--text-muted)", fontWeight: 600 }}>작업</div>
          {matchedTasks.length === 0 && <div style={{ fontSize: "14px", color: "var(--text-muted)" }}>일치하는 작업 없음</div>}
          {matchedTasks.map((t) => (
            <button
              key={t.id}
              type="button"
              className="nav-item"
              onClick={() => {
                onNavigate({ type: "tasks" });
                onOpenTask(t);
                onClose();
              }}
            >
              <IconCheckSquare width={15} height={15} />
              <span className="nav-item-label">{t.title}</span>
              <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>{t.status}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function InboxModal({ isOpen, notifications, onClose, onMarkAllRead }) {
  if (!isOpen) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="수신함" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <IconInbox width={18} height={18} />
            <span>수신함</span>
          </h2>
          <div style={{ display: "flex", gap: "6px" }}>
            <button type="button" className="btn-ghost" onClick={onMarkAllRead}>모두 읽음</button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
              <IconClose />
            </button>
          </div>
        </div>
        {notifications.map((n) => (
          <div
            key={n.id}
            style={{
              padding: "10px 12px",
              borderRadius: "8px",
              background: n.unread ? "var(--bg-hover)" : "transparent",
              border: "1px solid var(--border-primary)"
            }}
          >
            <div style={{ fontSize: "15px", fontWeight: n.unread ? 600 : 400 }}>{n.title}</div>
            <div style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>{n.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FloatingAiWidget({ tasks, pages, isOpen, onToggle }) {
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("안녕하세요! 작업 현황 요약이나 일정 질문을 입력해 보세요.");

  const handleAsk = (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setAnswer(generateLocalAiReply(prompt, tasks, pages));
    setPrompt("");
  };

  return (
    <>
      {isOpen && (
        <div className="floating-ai-panel" role="dialog" aria-label="Notion AI 도우미">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <strong style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <IconSparkles width={16} height={16} />
              <span>Notion AI 도우미</span>
            </strong>
            <button type="button" className="icon-btn" onClick={onToggle} aria-label="AI 창 닫기">
              <IconClose />
            </button>
          </div>
          <div
            style={{
              fontSize: "14px",
              whiteSpace: "pre-line",
              background: "var(--bg-sidebar)",
              padding: "10px 12px",
              borderRadius: "8px",
              maxHeight: "200px",
              overflowY: "auto"
            }}
          >
            {answer}
          </div>
          <form onSubmit={handleAsk} style={{ display: "flex", gap: "6px" }}>
            <input
              type="text"
              className="control-input"
              placeholder="질문 입력..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <button type="submit" className="btn-primary">질문</button>
          </form>
        </div>
      )}
      <button
        type="button"
        className="floating-ai-btn"
        onClick={onToggle}
        aria-label="Notion AI 열기/닫기"
        title="Notion AI"
      >
        <IconSparkles width={20} height={20} />
      </button>
    </>
  );
}
