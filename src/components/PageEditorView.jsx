import React, { useEffect, useRef, useState } from "react";
import { COVER_PRESETS, ICON_PRESETS, PAGE_TEMPLATES } from "../data/initialData";
import {
  IconBoard,
  IconCalendar,
  IconChat,
  IconDownload,
  IconGallery,
  IconImage,
  IconLibrary,
  IconList,
  IconMic,
  IconMoreHorizontal,
  IconPlus,
  IconSmile,
  IconSparkles,
  IconTable,
  IconTimeline,
  IconTrash
} from "./Icons";

const SLASH_COMMANDS = [
  { cmd: "h1", icon: "H1", title: "제목 1", desc: "큰 섹션 제목" },
  { cmd: "h2", icon: "H2", title: "제목 2", desc: "중간 섹션 제목" },
  { cmd: "ul", icon: "•", title: "글머리 기호 목록", desc: "불릿 리스트" },
  { cmd: "ol", icon: "1.", title: "번호 매기기 목록", desc: "순서 있는 리스트" },
  { cmd: "quote", icon: "❝", title: "인용구", desc: "강조 인용 블록" },
  { cmd: "hr", icon: "—", title: "구분선", desc: "가로 구분선 삽입" },
  { cmd: "p", icon: "T", title: "일반 텍스트", desc: "기본 본문 서식" }
];

// [설계 의도]
// 외부 웹페이지나 AI 응답을 복사해 붙여넣을 때 굵기·목록·코드·형광펜 서식은 유지하되,
// 스크립트나 인라인 이벤트 핸들러(onclick 등) 같은 위험 요소는 제거해 안전성을 확보한다.
function sanitizeRichHtml(rawHtml) {
  if (!rawHtml) return "";
  const doc = new DOMParser().parseFromString(rawHtml, "text/html");
  doc.querySelectorAll("script, style, iframe, object, embed").forEach((el) => el.remove());
  doc.querySelectorAll("*").forEach((el) => {
    [...el.attributes].forEach((attr) => {
      const name = attr.name.toLowerCase();
      if (name.startsWith("on") || (name === "href" && attr.value.trim().toLowerCase().startsWith("javascript:"))) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML;
}

function blocksToHtml(blocks) {
  if (!Array.isArray(blocks) || blocks.length === 0) return "";
  return blocks
    .map((b) => {
      const safe = (b.text || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      if (!safe) return "";
      if (b.type === "h1") return `<h1>${safe}</h1>`;
      if (b.type === "h2") return `<h2>${safe}</h2>`;
      if (b.type === "todo") return `<p>${b.checked ? "☑" : "☐"} ${safe}</p>`;
      if (b.type === "bullet") return `<ul><li>${safe}</li></ul>`;
      if (b.type === "callout") return `<blockquote>💡 ${safe}</blockquote>`;
      if (b.type === "code") return `<pre>${safe}</pre>`;
      if (b.type === "divider") return `<hr />`;
      return `<p>${safe}</p>`;
    })
    .join("");
}

/**
 * [설계 의도]
 * 실제 Notion의 '새 페이지'처럼 군더더기 없는 백지 메모장 경험을 제공한다.
 * 글자를 적거나 서식 있는 글을 붙여넣는 즉시 자동 저장되어 새로고침 후에도 그대로 기억된다.
 */
export default function PageEditorView({
  page,
  onUpdatePage,
  onDeletePage,
  onOpenAi,
  onNavigateTasks,
  onNotify
}) {
  const editorRef = useRef(null);
  const importInputRef = useRef(null);
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showDbMenu, setShowDbMenu] = useState(false);
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [commentInput, setCommentInput] = useState("");
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [showDescInput, setShowDescInput] = useState(false);
  const [newPropName, setNewPropName] = useState("");
  const [showAddProp, setShowAddProp] = useState(false);

  // 페이지 ID가 바뀔 때만 에디터 DOM 내용을 동기화해 타이핑 중 커서 튐을 방지한다.
  useEffect(() => {
    if (!page || !editorRef.current) return;
    const initialHtml =
      typeof page.htmlContent === "string" ? page.htmlContent : blocksToHtml(page.blocks);
    editorRef.current.innerHTML = sanitizeRichHtml(initialHtml);
    setShowSlashMenu(false);
  }, [page?.id]);

  if (!page) {
    return (
      <section className="editor-shell">
        <p style={{ color: "var(--text-muted)" }}>선택한 페이지를 찾을 수 없습니다.</p>
      </section>
    );
  }

  const syncEditorContent = () => {
    if (!editorRef.current) return;
    const htmlContent = sanitizeRichHtml(editorRef.current.innerHTML);
    const plainText = (editorRef.current.innerText || "").trim();
    onUpdatePage(page.id, {
      htmlContent,
      plainText,
      updatedAt: "방금 자동 저장됨"
    });
  };

  const handleEditorInput = () => {
    syncEditorContent();
    const text = editorRef.current?.innerText || "";
    const trimmedEnd = text.replace(/\n+$/, "");
    if (trimmedEnd.endsWith("/")) {
      setShowSlashMenu(true);
    } else if (showSlashMenu) {
      setShowSlashMenu(false);
    }
  };

  const applyFormatCommand = (cmd) => {
    if (!editorRef.current) return;
    editorRef.current.focus();

    // 직전에 입력한 '/' 문자가 있으면 깔끔하게 지우고 서식을 적용한다.
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      if (range.startContainer.nodeType === Node.TEXT_NODE) {
        const nodeText = range.startContainer.textContent || "";
        if (range.startOffset > 0 && nodeText[range.startOffset - 1] === "/") {
          range.startContainer.textContent =
            nodeText.slice(0, range.startOffset - 1) + nodeText.slice(range.startOffset);
          range.setStart(range.startContainer, range.startOffset - 1);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }
    }

    if (cmd === "h1") document.execCommand("formatBlock", false, "H1");
    else if (cmd === "h2") document.execCommand("formatBlock", false, "H2");
    else if (cmd === "quote") document.execCommand("formatBlock", false, "BLOCKQUOTE");
    else if (cmd === "p") document.execCommand("formatBlock", false, "P");
    else if (cmd === "ul") document.execCommand("insertUnorderedList");
    else if (cmd === "ol") document.execCommand("insertOrderedList");
    else if (cmd === "hr") document.execCommand("insertHorizontalRule");

    setShowSlashMenu(false);
    syncEditorContent();
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    const nextComments = [
      ...(page.comments || []),
      { id: `c_${Date.now()}`, author: "영호 노", text: commentInput.trim(), time: "방금 전" }
    ];
    onUpdatePage(page.id, { comments: nextComments, updatedAt: "방금 자동 저장됨" });
    setCommentInput("");
    onNotify("댓글을 추가했습니다.");
  };

  const appendHtmlToEditor = (snippetHtml) => {
    if (!editorRef.current) return;
    editorRef.current.innerHTML = sanitizeRichHtml(editorRef.current.innerHTML + snippetHtml);
    syncEditorContent();
  };

  const handleStartTranscribing = () => {
    appendHtmlToEditor(
      `<h2>🎙️ 회의 음성 전사 노트</h2><p>영호 노: 오늘 안건과 다음 액션 아이템을 정리합니다.</p>`
    );
    onNotify("전사 노트를 페이지에 추가했습니다.");
  };

  const handleInsertForm = () => {
    appendHtmlToEditor(
      `<h2>📋 빠른 피드백 양식</h2><ul><li>이름 / 소속: </li><li>요청 사항: </li></ul>`
    );
    onNotify("양식 블록을 추가했습니다.");
  };

  const applyTemplate = (tpl) => {
    const html = blocksToHtml(tpl.blocks);
    if (editorRef.current) {
      editorRef.current.innerHTML = html;
    }
    onUpdatePage(page.id, {
      icon: tpl.icon,
      title: tpl.title,
      htmlContent: html,
      plainText: tpl.blocks.map((b) => b.text).join(" "),
      updatedAt: "방금 자동 저장됨"
    });
    setShowTemplates(false);
    onNotify(`'${tpl.name}' 템플릿을 적용했습니다.`);
  };

  const insertInlineDb = (layout) => {
    const defaultCols = page.inlineDb?.columns?.length
      ? page.inlineDb.columns
      : [{ id: "col_note", name: "메모" }];
    const defaultRows = page.inlineDb?.rows?.length
      ? page.inlineDb.rows
      : [
          { id: `r1_${Date.now()}`, name: "", status: "시작 전", values: { col_note: "" } },
          { id: `r2_${Date.now()}`, name: "", status: "시작 전", values: { col_note: "" } }
        ];
    onUpdatePage(page.id, {
      title: (page.title || "").trim() || "새 데이터베이스",
      inlineDb: {
        title: page.inlineDb?.title || "새 데이터베이스",
        description: page.inlineDb?.description || "",
        layout,
        columns: defaultCols,
        rows: defaultRows
      },
      updatedAt: "방금 자동 저장됨"
    });
    setShowDbMenu(false);
    const labelMap = { table: "표", board: "보드", list: "리스트", timeline: "타임라인", calendar: "캘린더", gallery: "갤러리" };
    onNotify(`'${labelMap[layout] || layout}' 데이터베이스로 전환했습니다.`);
  };

  const handleAddInlineProperty = (e) => {
    e.preventDefault();
    const colName = newPropName.trim();
    if (!colName || !page.inlineDb) return;
    const newCol = { id: `col_${Date.now()}`, name: colName };
    onUpdatePage(page.id, {
      inlineDb: {
        ...page.inlineDb,
        columns: [...(page.inlineDb.columns || []), newCol]
      },
      updatedAt: "방금 자동 저장됨"
    });
    setNewPropName("");
    setShowAddProp(false);
    onNotify(`'${colName}' 속성을 추가했습니다.`);
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      let importedRows = [];
      if (file.name.toLowerCase().endsWith(".json")) {
        const parsed = JSON.parse(text);
        const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed.tasks) ? parsed.tasks : [];
        importedRows = arr.slice(0, 30).map((item, idx) => ({
          id: `imp_${Date.now()}_${idx}`,
          name: item.title || item.name || `가져온 항목 ${idx + 1}`,
          status: item.status || "시작 전",
          note: item.summary || item.note || ""
        }));
      } else {
        const lines = text.split(/\r?\n/).filter((l) => l.trim());
        importedRows = lines.slice(0, 30).map((line, idx) => {
          const cols = line.split(",");
          return {
            id: `csv_${Date.now()}_${idx}`,
            name: (cols[0] || "").trim() || `행 ${idx + 1}`,
            status: (cols[1] || "").trim() || "시작 전",
            note: (cols[2] || "").trim() || ""
          };
        });
      }
      if (importedRows.length === 0) throw new Error("가져올 데이터가 비어 있습니다.");
      onUpdatePage(page.id, {
        inlineDb: { title: file.name, layout: "table", rows: importedRows },
        updatedAt: "방금 자동 저장됨"
      });
      setShowDbMenu(false);
      onNotify(`'${file.name}'에서 ${importedRows.length}개 항목을 가져왔습니다.`);
    } catch (err) {
      onNotify(err?.message || "파일을 가져오는 중 오류가 발생했습니다.");
    }
  };

  return (
    <section className="editor-shell">
      {page.cover && (
        <div className="page-cover" style={{ background: page.cover }}>
          <button
            type="button"
            className="btn-ghost"
            style={{ background: "rgba(255,255,255,0.85)", color: "#222" }}
            onClick={() => onUpdatePage(page.id, { cover: "", updatedAt: "방금 자동 저장됨" })}
          >
            커버 제거
          </button>
        </div>
      )}

      <div className="editor-meta-actions" style={{ alignItems: "center" }}>
        <button type="button" className="editor-chip-btn" onClick={() => setShowIconPicker((v) => !v)}>
          <IconSmile width={15} height={15} />
          <span>아이콘 {page.icon ? "변경" : "추가"}</span>
        </button>
        <button type="button" className="editor-chip-btn" onClick={() => setShowCoverPicker((v) => !v)}>
          <IconImage width={15} height={15} />
          <span>커버 추가</span>
        </button>
        <button type="button" className="editor-chip-btn" onClick={() => setShowCommentBox((v) => !v)}>
          <IconChat width={15} height={15} />
          <span>댓글 {page.comments?.length ? `(${page.comments.length})` : "추가"}</span>
        </button>
        {page.inlineDb && (
          <button type="button" className="editor-chip-btn" onClick={() => setShowDescInput((v) => !v)}>
            <span>설명 추가</span>
          </button>
        )}
        {page.space === "Private" && (
          <button
            type="button"
            className="editor-chip-btn"
            style={{ color: "#d92d20", marginLeft: "auto" }}
            onClick={() => {
              if (window.confirm(`'${page.title || "새 페이지"}' 페이지를 삭제할까요?`)) {
                onDeletePage(page.id);
              }
            }}
          >
            <IconTrash width={15} height={15} />
            <span>삭제</span>
          </button>
        )}
      </div>

      {showIconPicker && (
        <div className="card-box" style={{ marginBottom: "12px", flexDirection: "row", flexWrap: "wrap" }}>
          {ICON_PRESETS.map((ic) => (
            <button
              key={ic}
              type="button"
              className="icon-btn"
              style={{ fontSize: "22px" }}
              onClick={() => {
                onUpdatePage(page.id, { icon: ic, updatedAt: "방금 자동 저장됨" });
                setShowIconPicker(false);
              }}
            >
              {ic}
            </button>
          ))}
        </div>
      )}

      {showCoverPicker && (
        <div className="card-box" style={{ marginBottom: "12px", flexDirection: "row", flexWrap: "wrap" }}>
          {COVER_PRESETS.map((c) => (
            <button
              key={c.id}
              type="button"
              className="starter-chip"
              onClick={() => {
                onUpdatePage(page.id, { cover: c.css, updatedAt: "방금 자동 저장됨" });
                setShowCoverPicker(false);
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {page.icon && <span style={{ fontSize: "34px" }}>{page.icon}</span>}
        <input
          type="text"
          className="editor-title-input"
          value={page.title}
          placeholder="새 페이지"
          aria-label="페이지 제목"
          onChange={(e) => onUpdatePage(page.id, { title: e.target.value, updatedAt: "방금 자동 저장됨" })}
        />
      </div>

      {showCommentBox && (
        <div className="card-box" style={{ marginBottom: "18px" }}>
          <strong style={{ fontSize: "15px" }}>💬 페이지 댓글</strong>
          {(page.comments || []).map((c) => (
            <div key={c.id} style={{ fontSize: "14px", borderBottom: "1px solid var(--border-primary)", paddingBottom: "6px" }}>
              <strong>{c.author}</strong> <span style={{ color: "var(--text-muted)" }}>· {c.time}</span>
              <div>{c.text}</div>
            </div>
          ))}
          <form onSubmit={handleAddComment} style={{ display: "flex", gap: "8px" }}>
            <input
              type="text"
              className="control-input"
              placeholder="댓글을 입력하세요..."
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
            />
            <button type="submit" className="btn-primary">등록</button>
          </form>
        </div>
      )}

      {/* 미니 서식 툴바: 마우스/터치로 굵게·제목·목록·형광펜 적용 */}
      <div className="format-toolbar" role="toolbar" aria-label="텍스트 서식">
        {[
          { label: "B", title: "굵게", fn: () => document.execCommand("bold") },
          { label: "I", title: "기울임", fn: () => document.execCommand("italic") },
          { label: "H1", title: "큰 제목", fn: () => document.execCommand("formatBlock", false, "H1") },
          { label: "H2", title: "중간 제목", fn: () => document.execCommand("formatBlock", false, "H2") },
          { label: "• 목록", title: "글머리 기호", fn: () => document.execCommand("insertUnorderedList") },
          { label: "❝ 인용", title: "인용구", fn: () => document.execCommand("formatBlock", false, "BLOCKQUOTE") },
          { label: "형광펜", title: "노란색 강조", fn: () => document.execCommand("hiliteColor", false, "rgba(255, 226, 102, 0.55)") }
        ].map((btn) => (
          <button
            key={btn.label}
            type="button"
            className="format-btn"
            title={btn.title}
            onMouseDown={(e) => {
              e.preventDefault();
              editorRef.current?.focus();
              btn.fn();
              syncEditorContent();
            }}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* 순수 노션 스타일 백지 메모장 에디터 */}
      <div style={{ position: "relative" }}>
        <div
          ref={editorRef}
          className="notion-rich-editor"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="페이지 본문 메모장"
          data-placeholder="메모장처럼 자유롭게 적거나 서식 있는 글을 붙여넣으세요. ( / 로 서식 메뉴)"
          onInput={handleEditorInput}
          onBlur={syncEditorContent}
          onKeyDown={(e) => {
            if (e.key === "Escape" && showSlashMenu) setShowSlashMenu(false);
          }}
        />

        {showSlashMenu && (
          <div className="slash-menu" role="listbox" aria-label="서식 메뉴">
            <div className="slash-menu-header">서식 전환</div>
            {SLASH_COMMANDS.map((item) => (
              <button
                key={item.cmd}
                type="button"
                className="slash-item"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyFormatCommand(item.cmd);
                }}
              >
                <span className="slash-item-icon" aria-hidden="true">{item.icon}</span>
                <div>
                  <div className="slash-item-title">{item.title}</div>
                  <div className="slash-item-desc">{item.desc}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 페이지 내부 새 데이터베이스 (REA 분석 기반: 카드 테두리 없는 순수 Notion 스타일 + 속성 추가) */}
      {page.inlineDb && (
        <div style={{ marginBottom: "24px" }}>
          {(showDescInput || page.inlineDb.description) && (
            <input
              type="text"
              className="control-input"
              style={{ border: "none", padding: "0 0 10px", width: "100%", color: "var(--text-secondary)", fontSize: "14.5px", background: "transparent" }}
              placeholder="데이터베이스 설명을 입력하세요..."
              value={page.inlineDb.description || ""}
              onChange={(e) =>
                onUpdatePage(page.id, {
                  inlineDb: { ...page.inlineDb, description: e.target.value },
                  updatedAt: "방금 자동 저장됨"
                })
              }
            />
          )}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
            <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
              {[
                { id: "table", label: "표", icon: <IconTable width={14} height={14} /> },
                { id: "board", label: "보드", icon: <IconBoard width={14} height={14} /> },
                { id: "list", label: "리스트", icon: <IconList width={14} height={14} /> },
                { id: "gallery", label: "갤러리", icon: <IconGallery width={14} height={14} /> }
              ].map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className={`view-tab ${page.inlineDb.layout === l.id ? "active" : ""}`}
                  style={{ minHeight: "38px", padding: "0 12px", fontSize: "14px" }}
                  onClick={() =>
                    onUpdatePage(page.id, {
                      inlineDb: { ...page.inlineDb, layout: l.id },
                      updatedAt: "방금 자동 저장됨"
                    })
                  }
                >
                  {l.icon}
                  <span>{l.label}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="icon-btn"
              style={{ minWidth: "38px", minHeight: "38px", color: "#d92d20" }}
              title="데이터베이스 제거"
              onClick={() => onUpdatePage(page.id, { inlineDb: null, updatedAt: "방금 자동 저장됨" })}
            >
              <IconTrash width={15} height={15} />
            </button>
          </div>

          {showAddProp && (
            <form onSubmit={handleAddInlineProperty} style={{ display: "flex", gap: "8px", marginBottom: "10px", flexWrap: "wrap" }}>
              <input
                type="text"
                className="control-input"
                autoFocus
                placeholder="새 속성 이름 (예: 담당자, 링크, 태그)"
                value={newPropName}
                onChange={(e) => setNewPropName(e.target.value)}
              />
              <button type="submit" className="btn-primary">추가</button>
              <button type="button" className="btn-ghost" onClick={() => setShowAddProp(false)}>취소</button>
            </form>
          )}

          {page.inlineDb.layout === "board" ? (
            <div className="board-grid">
              {["시작 전", "진행 중", "완료"].map((st) => (
                <div key={st} className="board-column">
                  <strong style={{ fontSize: "13.5px" }}>{st}</strong>
                  {(page.inlineDb.rows || []).filter((r) => r.status === st).map((r) => (
                    <div key={r.id} className="board-card">
                      <div className="board-card-title">{r.name || "제목 없음"}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : page.inlineDb.layout === "gallery" ? (
            <div className="gallery-grid">
              {(page.inlineDb.rows || []).map((r) => (
                <div key={r.id} className="gallery-card">
                  <div className="gallery-cover"><span>{r.status}</span></div>
                  <div className="gallery-body">
                    <strong>{r.name || "제목 없음"}</strong>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="table-scroll-wrap">
              <table className="notion-table" style={{ minWidth: "520px" }}>
                <thead>
                  <tr>
                    <th style={{ width: "36%" }}>Aa 이름</th>
                    <th style={{ width: "18%" }}>상태</th>
                    {(page.inlineDb.columns || []).map((col) => (
                      <th key={col.id}>{col.name}</th>
                    ))}
                    <th style={{ width: "130px" }}>
                      <button
                        type="button"
                        className="add-row-btn"
                        style={{ minHeight: "34px", fontSize: "13px", padding: "0 6px" }}
                        onClick={() => setShowAddProp((v) => !v)}
                      >
                        <IconPlus width={14} height={14} />
                        <span>속성 추가</span>
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(page.inlineDb.rows || []).map((row) => (
                    <tr key={row.id}>
                      <td>
                        <input
                          type="text"
                          className="control-input"
                          style={{ border: "none", background: "transparent", width: "100%", padding: "0" }}
                          placeholder="이름 입력..."
                          value={row.name}
                          onChange={(e) => {
                            const nextRows = page.inlineDb.rows.map((r) =>
                              r.id === row.id ? { ...r, name: e.target.value } : r
                            );
                            onUpdatePage(page.id, {
                              inlineDb: { ...page.inlineDb, rows: nextRows },
                              updatedAt: "방금 자동 저장됨"
                            });
                          }}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`status-pill ${row.status === "완료" ? "status-done" : row.status === "진행 중" ? "status-doing" : "status-todo"}`}
                          onClick={() => {
                            const order = ["시작 전", "진행 중", "완료"];
                            const nextStatus = order[(order.indexOf(row.status) + 1) % order.length];
                            const nextRows = page.inlineDb.rows.map((r) =>
                              r.id === row.id ? { ...r, status: nextStatus } : r
                            );
                            onUpdatePage(page.id, {
                              inlineDb: { ...page.inlineDb, rows: nextRows },
                              updatedAt: "방금 자동 저장됨"
                            });
                          }}
                        >
                          <span className="status-dot" aria-hidden="true" />
                          <span>{row.status}</span>
                        </button>
                      </td>
                      {(page.inlineDb.columns || []).map((col) => (
                        <td key={col.id}>
                          <input
                            type="text"
                            className="control-input"
                            style={{ border: "none", background: "transparent", width: "100%", padding: "0" }}
                            value={(row.values && row.values[col.id]) ?? (col.id === "col_note" ? row.note || "" : "")}
                            onChange={(e) => {
                              const nextRows = page.inlineDb.rows.map((r) =>
                                r.id === row.id
                                  ? { ...r, values: { ...(r.values || {}), [col.id]: e.target.value } }
                                  : r
                              );
                              onUpdatePage(page.id, {
                                inlineDb: { ...page.inlineDb, rows: nextRows },
                                updatedAt: "방금 자동 저장됨"
                              });
                            }}
                          />
                        </td>
                      ))}
                      <td />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ paddingTop: "4px" }}>
            <button
              type="button"
              className="add-row-btn"
              onClick={() => {
                const nextRows = [
                  ...(page.inlineDb.rows || []),
                  { id: `r_${Date.now()}`, name: "", status: "시작 전", values: {} }
                ];
                onUpdatePage(page.id, {
                  inlineDb: { ...page.inlineDb, rows: nextRows },
                  updatedAt: "방금 자동 저장됨"
                });
              }}
            >
              <IconPlus width={14} height={14} />
              <span>새 페이지</span>
            </button>
          </div>
        </div>
      )}

      <div className="starter-section">
        <div className="starter-label">시작하기</div>
        <div className="starter-chips">
          <button type="button" className="starter-chip" onClick={handleStartTranscribing}>
            <IconMic width={15} height={15} />
            <span>전사 시작</span>
          </button>
          <button type="button" className="starter-chip" onClick={onOpenAi}>
            <IconSparkles width={15} height={15} />
            <span>AI에게 물어보기</span>
          </button>
          <button type="button" className="starter-chip" onClick={() => setShowDbMenu((v) => !v)}>
            <IconTable width={15} height={15} />
            <span>데이터베이스</span>
          </button>
          <button type="button" className="starter-chip" onClick={handleInsertForm}>
            <IconChat width={15} height={15} />
            <span>양식</span>
          </button>
          <button type="button" className="starter-chip" onClick={() => setShowTemplates((v) => !v)}>
            <IconLibrary width={15} height={15} />
            <span>템플릿</span>
          </button>

          <div className="starter-menu-wrap">
            <button
              type="button"
              className="starter-chip"
              aria-label="데이터베이스 및 가져오기 더 보기"
              onClick={() => setShowDbMenu((v) => !v)}
            >
              <IconMoreHorizontal width={16} height={16} />
            </button>

            {showDbMenu && (
              <div className="starter-popover" role="menu" aria-label="데이터베이스 레이아웃 선택">
                {[
                  { id: "table", label: "표", icon: <IconTable width={15} height={15} /> },
                  { id: "board", label: "보드", icon: <IconBoard width={15} height={15} /> },
                  { id: "list", label: "리스트", icon: <IconList width={15} height={15} /> },
                  { id: "timeline", label: "타임라인", icon: <IconTimeline width={15} height={15} /> },
                  { id: "calendar", label: "캘린더", icon: <IconCalendar width={15} height={15} /> },
                  { id: "gallery", label: "갤러리", icon: <IconGallery width={15} height={15} /> }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="menuitem"
                    className="slash-item"
                    onClick={() => insertInlineDb(opt.id)}
                  >
                    {opt.icon}
                    <span>{opt.label}</span>
                  </button>
                ))}
                <hr className="starter-popover-divider" />
                <button
                  type="button"
                  role="menuitem"
                  className="slash-item"
                  onClick={() => importInputRef.current?.click()}
                >
                  <IconDownload width={15} height={15} />
                  <span>가져오기 (CSV/JSON)</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="slash-item"
                  onClick={() => {
                    setShowDbMenu(false);
                    onNavigateTasks();
                  }}
                >
                  <IconTable width={15} height={15} />
                  <span>작업 DB로 이동</span>
                </button>
              </div>
            )}
          </div>
          <input
            ref={importInputRef}
            type="file"
            accept=".csv,.json,application/json,text/csv"
            hidden
            onChange={handleImportFile}
          />
        </div>

        {showTemplates && (
          <div className="card-box" style={{ marginTop: "12px" }}>
            <strong style={{ fontSize: "15px" }}>적용할 템플릿을 선택하세요</strong>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {PAGE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className="starter-chip"
                  onClick={() => applyTemplate(tpl)}
                >
                  {tpl.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
