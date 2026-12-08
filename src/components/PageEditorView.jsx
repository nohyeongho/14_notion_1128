import React, { useEffect, useRef, useState } from "react";
import { COVER_PRESETS, ICON_PRESETS, PAGE_TEMPLATES } from "../data/initialData";
import {
  IconBoard,
  IconCalendar,
  IconChart,
  IconChat,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconClose,
  IconDownload,
  IconFeed,
  IconFilter,
  IconGallery,
  IconImage,
  IconLibrary,
  IconList,
  IconMap,
  IconMic,
  IconMoreHorizontal,
  IconPlus,
  IconRotateCcw,
  IconRotateCw,
  IconSearch,
  IconSliders,
  IconSmile,
  IconSort,
  IconSparkles,
  IconTable,
  IconTimeline,
  IconTrash,
  IconUnlink,
  IconZap
} from "./Icons";

const INLINE_LAYOUT_LABELS = {
  table: "표",
  board: "보드",
  timeline: "타임라인",
  calendar: "캘린더",
  list: "리스트",
  gallery: "갤러리",
  chart: "차트",
  feed: "피드",
  map: "지도"
};

const INLINE_LAYOUT_ICONS = {
  table: IconTable,
  board: IconBoard,
  timeline: IconTimeline,
  calendar: IconCalendar,
  list: IconList,
  gallery: IconGallery,
  chart: IconChart,
  feed: IconFeed,
  map: IconMap
};

const SLASH_COMMANDS = [
  { cmd: "h1", icon: "H1", title: "제목 1", desc: "큰 섹션 제목" },
  { cmd: "h2", icon: "H2", title: "제목 2", desc: "중간 섹션 제목" },
  { cmd: "ul", icon: "•", title: "글머리 기호 목록", desc: "불릿 리스트" },
  { cmd: "ol", icon: "1.", title: "번호 매기기 목록", desc: "순서 있는 리스트" },
  { cmd: "quote", icon: "❝", title: "인용구", desc: "강조 인용 블록" },
  { cmd: "table", icon: "⊞", title: "표 삽입", desc: "3×3 편집 가능한 표 삽입" },
  { cmd: "hr", icon: "—", title: "구분선", desc: "가로 구분선 삽입" },
  { cmd: "p", icon: "T", title: "일반 텍스트", desc: "기본 본문 서식" }
];

// Notion 스타일 텍스트 색상 10종 & 배경 색상 10종
const NOTION_TEXT_COLORS = [
  { id: "default", label: "기본", color: "var(--text-primary)", border: "var(--text-primary)" },
  { id: "gray", label: "회색", color: "#787774", border: "rgba(120,119,116,0.28)" },
  { id: "brown", label: "갈색", color: "#9f6b53", border: "rgba(159,107,83,0.28)" },
  { id: "orange", label: "주황색", color: "#d9730d", border: "rgba(217,115,13,0.28)" },
  { id: "yellow", label: "노란색", color: "#cb912f", border: "rgba(203,145,47,0.28)" },
  { id: "green", label: "초록색", color: "#448361", border: "rgba(68,131,97,0.28)" },
  { id: "blue", label: "파란색", color: "#337ea9", border: "rgba(51,126,169,0.28)" },
  { id: "purple", label: "보라색", color: "#9065b0", border: "rgba(144,101,176,0.28)" },
  { id: "pink", label: "분홍색", color: "#c14c8a", border: "rgba(193,76,138,0.28)" },
  { id: "red", label: "빨간색", color: "#d44c47", border: "rgba(212,76,71,0.28)" }
];

const NOTION_BG_COLORS = [
  { id: "default", label: "기본 배경", color: "rgba(0, 0, 0, 0)", swatch: "var(--bg-primary)", border: "var(--text-primary)" },
  { id: "gray", label: "회색 배경", color: "#f1f1ef", swatch: "#f1f1ef", border: "rgba(120,119,116,0.2)" },
  { id: "brown", label: "갈색 배경", color: "#f4eeee", swatch: "#f4eeee", border: "rgba(159,107,83,0.2)" },
  { id: "orange", label: "주황색 배경", color: "#fbecdd", swatch: "#fbecdd", border: "rgba(217,115,13,0.22)" },
  { id: "yellow", label: "노란색 배경", color: "#fbf3db", swatch: "#fbf3db", border: "rgba(203,145,47,0.28)" },
  { id: "green", label: "초록색 배경", color: "#edf3ec", swatch: "#edf3ec", border: "rgba(68,131,97,0.22)" },
  { id: "blue", label: "파란색 배경", color: "#e7f3f8", swatch: "#e7f3f8", border: "rgba(51,126,169,0.22)" },
  { id: "purple", label: "보라색 배경", color: "#f6f3f9", swatch: "#f6f3f9", border: "rgba(144,101,176,0.22)" },
  { id: "pink", label: "분홍색 배경", color: "#faf1f5", swatch: "#faf1f5", border: "rgba(193,76,138,0.22)" },
  { id: "red", label: "빨간색 배경", color: "#fdebec", swatch: "#fdebec", border: "rgba(212,76,71,0.22)" }
];

const FONT_SIZES = [7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32];

const FONT_FAMILIES = [
  { label: "Pretendard (프리텐다드) (기본)", value: "" },
  { label: "Noto Sans KR (본고딕)", value: "'Noto Sans KR', 'Noto Sans', sans-serif" },
  { label: "Noto Serif KR (본명조)", value: "'Noto Serif KR', 'Noto Serif', serif" },
  { label: "맑은 고딕", value: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif" },
  { label: "나눔고딕", value: "'Nanum Gothic', 'Apple SD Gothic Neo', sans-serif" },
  { label: "돋움", value: "Dotum, '돋움', sans-serif" },
  { label: "굴림", value: "Gulim, '굴림', sans-serif" },
  { label: "바탕 / 명조", value: "Batang, '바탕', Georgia, serif" },
  { label: "고정폭 (코드)", value: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" },
  { label: "Arial", value: "Arial, Helvetica, sans-serif" }
];

const LINE_HEIGHTS = [
  { label: "줄간격 1.0 (좁게)", value: "1.0" },
  { label: "줄간격 1.15", value: "1.15" },
  { label: "줄간격 1.3", value: "1.3" },
  { label: "줄간격 1.5", value: "1.5" },
  { label: "줄간격 1.75 (기본)", value: "1.75" },
  { label: "줄간격 2.0 (넓게)", value: "2.0" }
];

const LETTER_SPACINGS = [
  { label: "자간 -0.05em (좁게)", value: "-0.05em" },
  { label: "자간 -0.025em", value: "-0.025em" },
  { label: "자간 -0.011em (기본)", value: "-0.011em" },
  { label: "자간 0.02em (넓게)", value: "0.02em" },
  { label: "자간 0.06em (매우 넓게)", value: "0.06em" }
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
  // 안전한 외부 링크는 새 탭에서 열리도록 속성 보강
  doc.querySelectorAll("a[href]").forEach((a) => {
    const href = (a.getAttribute("href") || "").trim();
    if (/^(https?:|mailto:)/i.test(href)) {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
    }
  });
  // tr / tbody / thead / table 바로 아래에 잘못 들어간 span/공백 래퍼를 정리해 표 구조를 보호한다.
  doc.querySelectorAll("tr > span, tr > font, tbody > span, thead > span").forEach((badEl) => {
    if (badEl.querySelector("td, th")) {
      badEl.replaceWith(...badEl.childNodes);
    } else if (!badEl.textContent.trim()) {
      badEl.remove();
    }
  });
  // 모바일 좌우 터치 슬라이드를 위해 본문 내 표를 가로 스크롤 래퍼로 감싼다.
  doc.querySelectorAll("table").forEach((tbl) => {
    if (tbl.closest("table") !== tbl) return;
    if (!tbl.parentElement?.classList.contains("table-scroll-wrap")) {
      const wrap = doc.createElement("div");
      wrap.className = "table-scroll-wrap";
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    }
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
  isToolbarPinned = true,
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
  const [isDbSettingsOpen, setIsDbSettingsOpen] = useState(false);
  const [dbShowPageIcon, setDbShowPageIcon] = useState(true);
  const [dbWrapTitle, setDbWrapTitle] = useState(true);
  const [dbShowWeekends, setDbShowWeekends] = useState(true);
  const [dbCalDateField, setDbCalDateField] = useState("날짜");
  const [dbCalUnit, setDbCalUnit] = useState("월");
  const [dbPageViewMode, setDbPageViewMode] = useState("중앙에서 보기");
  const [dbCalMonth, setDbCalMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  // 달력 '+' 버튼 또는 항목 클릭 시 열리는 Notion 센터 피크 모달 상태
  const [calendarItemModal, setCalendarItemModal] = useState(null);
  const [peekCommentInput, setPeekCommentInput] = useState("");
  const [showDbToolbarControls, setShowDbToolbarControls] = useState(false);
  const [dbSearchQuery, setDbSearchQuery] = useState("");
  const [dbSortBy, setDbSortBy] = useState("default");
  // 텍스트 드래그 시 나타나는 Notion 스타일 플로팅 편집 도구 상태
  const [selectionMenu, setSelectionMenu] = useState(null); // { top, left, text, submenu: "main" | "type" | "color" }
  const [recentColors, setRecentColors] = useState([
    { kind: "bg", id: "yellow", color: "#fbf3db", swatch: "#fbf3db", border: "rgba(203,145,47,0.35)", label: "노란색 배경" }
  ]);
  const [activeTextColor, setActiveTextColor] = useState("default");
  const [activeBgColor, setActiveBgColor] = useState("default");
  const savedRangeRef = useRef(null);
  const selectionMenuRef = useRef(null);
  // 본문 표(table) 편집 도구 상태
  const activeTableCellRef = useRef(null);
  const [isInTable, setIsInTable] = useState(false);
  const [showCellShading, setShowCellShading] = useState(false);
  const [showBorderMenu, setShowBorderMenu] = useState(false);
  const tableSortAscRef = useRef(true);
  // 본문 에디터 Undo / Redo 히스토리 스택 (HTML 스냅샷 기반)
  const historyStackRef = useRef([]);
  const historyIndexRef = useRef(-1);
  const historyDebounceRef = useRef(null);
  const [historyMeta, setHistoryMeta] = useState({ canUndo: false, canRedo: false });
  // 선택된 텍스트의 현재 계산된 스타일을 툴바 드롭다운에 반영하기 위한 상태
  const [toolbarStyleState, setToolbarStyleState] = useState({
    fontSize: "",
    fontFamily: "",
    lineHeight: "",
    letterSpacing: ""
  });

  // 바깥 영역 클릭 시 플로팅 편집 도구 닫기
  useEffect(() => {
    if (!selectionMenu) return;
    const handleDocMouseDown = (e) => {
      if (selectionMenuRef.current?.contains(e.target)) return;
      if (editorRef.current?.contains(e.target)) return;
      setSelectionMenu(null);
    };
    document.addEventListener("mousedown", handleDocMouseDown);
    return () => document.removeEventListener("mousedown", handleDocMouseDown);
  }, [selectionMenu]);

  // ESC 키로 센터 피크 모달 및 레이아웃 패널 닫기
  useEffect(() => {
    const onEsc = (e) => {
      if (e.key !== "Escape") return;
      if (calendarItemModal) setCalendarItemModal(null);
      else if (isDbSettingsOpen) setIsDbSettingsOpen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [calendarItemModal, isDbSettingsOpen]);

  // 페이지 전환 시 열린 팝업·모달 상태를 초기화하고, 인라인 DB 제거 후 에디터 복귀 시 본문을 동기화한다.
  useEffect(() => {
    setShowSlashMenu(false);
    setSelectionMenu(null);
    setIsDbSettingsOpen(false);
    setCalendarItemModal(null);
    setShowAddProp(false);
    setShowDbMenu(false);
    setShowTemplates(false);
    setShowCoverPicker(false);
    setShowIconPicker(false);
    setShowCommentBox(false);
    setShowDbToolbarControls(false);
    setDbSearchQuery("");
    setDbSortBy("default");
    setIsInTable(false);
    setShowCellShading(false);
    setShowBorderMenu(false);
    activeTableCellRef.current = null;
  }, [page?.id]);

  useEffect(() => {
    if (!page || page.inlineDb || !editorRef.current) return;
    const initialHtml =
      typeof page.htmlContent === "string" ? page.htmlContent : blocksToHtml(page.blocks);
    const cleanHtml = sanitizeRichHtml(initialHtml);
    editorRef.current.innerHTML = cleanHtml;
    clearTimeout(historyDebounceRef.current);
    historyStackRef.current = [cleanHtml];
    historyIndexRef.current = 0;
    setHistoryMeta({ canUndo: false, canRedo: false });
  }, [page?.id, Boolean(page?.inlineDb)]);

  if (!page) {
    return (
      <section className="editor-shell">
        <p style={{ color: "var(--text-muted)" }}>선택한 페이지를 찾을 수 없습니다.</p>
      </section>
    );
  }

  const updateEditorHistoryMeta = () => {
    setHistoryMeta({
      canUndo: historyIndexRef.current > 0,
      canRedo: historyIndexRef.current >= 0 && historyIndexRef.current < historyStackRef.current.length - 1
    });
  };

  const commitEditorSnapshot = (htmlContent) => {
    const stack = historyStackRef.current;
    const idx = historyIndexRef.current;
    if (idx >= 0 && stack[idx] === htmlContent) return;
    const nextStack = [...stack.slice(0, idx + 1), htmlContent].slice(-60);
    historyStackRef.current = nextStack;
    historyIndexRef.current = nextStack.length - 1;
    updateEditorHistoryMeta();
  };

  const recordEditorHistory = (htmlContent, immediate = false) => {
    clearTimeout(historyDebounceRef.current);
    if (immediate) {
      commitEditorSnapshot(htmlContent);
      return;
    }
    historyDebounceRef.current = setTimeout(() => {
      commitEditorSnapshot(htmlContent);
    }, 350);
  };

  const applyEditorHistoryIndex = (targetIdx) => {
    if (!editorRef.current) return;
    const targetHtml = historyStackRef.current[targetIdx];
    if (typeof targetHtml !== "string") return;
    historyIndexRef.current = targetIdx;
    editorRef.current.innerHTML = targetHtml;
    const plainText = (editorRef.current.innerText || "").trim();
    onUpdatePage(page.id, {
      htmlContent: targetHtml,
      plainText,
      updatedAt: "방금 자동 저장됨"
    });
    updateEditorHistoryMeta();
    editorRef.current.focus();
  };

  const handleEditorUndo = () => {
    clearTimeout(historyDebounceRef.current);
    if (editorRef.current) {
      const currentHtml = sanitizeRichHtml(editorRef.current.innerHTML);
      commitEditorSnapshot(currentHtml);
    }
    if (historyIndexRef.current <= 0) {
      onNotify?.("더 이상 되돌릴 내역이 없습니다.");
      return;
    }
    applyEditorHistoryIndex(historyIndexRef.current - 1);
  };

  const handleEditorRedo = () => {
    clearTimeout(historyDebounceRef.current);
    if (historyIndexRef.current >= historyStackRef.current.length - 1) {
      onNotify?.("다시 실행할 내역이 없습니다.");
      return;
    }
    applyEditorHistoryIndex(historyIndexRef.current + 1);
  };

  const syncEditorContent = (immediateHistory = false) => {
    if (!editorRef.current) return;
    const htmlContent = sanitizeRichHtml(editorRef.current.innerHTML);
    const plainText = (editorRef.current.innerText || "").trim();
    recordEditorHistory(htmlContent, immediateHistory === true);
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
    else if (cmd === "table") {
      insertRichTable();
      return;
    }

    setShowSlashMenu(false);
    syncEditorContent();
  };

  // 본문 커서 위치에 편집 가능한 3x3 표를 삽입한다. (각 열/행에 기본 크기를 주어 가로·세로 드래그 조절 가능)
  const insertRichTable = () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const tableHtml =
      `<div class="table-scroll-wrap"><table><thead><tr style="height: 38px;"><th style="width: 180px;">항목 1</th><th style="width: 180px;">항목 2</th><th style="width: 180px;">항목 3</th></tr></thead>` +
      `<tbody><tr style="height: 38px;"><td style="width: 180px;"><br></td><td style="width: 180px;"><br></td><td style="width: 180px;"><br></td></tr>` +
      `<tr style="height: 38px;"><td style="width: 180px;"><br></td><td style="width: 180px;"><br></td><td style="width: 180px;"><br></td></tr></tbody></table></div><p><br></p>`;
    document.execCommand("insertHTML", false, tableHtml);
    setShowSlashMenu(false);
    syncEditorContent();
    setTimeout(() => {
      const firstTh = editorRef.current?.querySelector("table th");
      if (firstTh) updateActiveTableCell(firstTh);
    }, 0);
    onNotify("표를 삽입했습니다. 테두리를 드래그해 가로·세로 크기를 조절할 수 있습니다.");
  };

  // 본문 표(table) 셀 경계 호버 시 가로(col-resize)·세로(row-resize) 커서를 표시한다.
  const handleEditorMouseMove = (e) => {
    const cell = e.target.closest?.("th, td");
    if (!cell || !editorRef.current?.contains(cell)) {
      if (editorRef.current) editorRef.current.style.cursor = "";
      return;
    }
    const rect = cell.getBoundingClientRect();
    const nearRight = rect.right - e.clientX <= 7 && rect.right - e.clientX >= -3;
    const nearBottom = rect.bottom - e.clientY <= 7 && rect.bottom - e.clientY >= -3;
    if (nearRight) {
      editorRef.current.style.cursor = "col-resize";
    } else if (nearBottom) {
      editorRef.current.style.cursor = "row-resize";
    } else {
      editorRef.current.style.cursor = "";
    }
  };

  // 표 셀의 오른쪽(가로) 또는 아래쪽(세로) 테두리를 드래그해 크기를 조절한다.
  const handleEditorMouseDown = (e) => {
    const cell = e.target.closest?.("th, td");
    if (!cell || !editorRef.current?.contains(cell)) return;
    const rect = cell.getBoundingClientRect();
    const nearRight = rect.right - e.clientX <= 7 && rect.right - e.clientX >= -3;
    const nearBottom = rect.bottom - e.clientY <= 7 && rect.bottom - e.clientY >= -3;
    if (!nearRight && !nearBottom) return;

    e.preventDefault();
    const table = cell.closest("table");
    const row = cell.closest("tr");
    const colIndex = cell.cellIndex;
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = rect.width;
    const startHeight = row ? row.getBoundingClientRect().height : rect.height;

    const onMove = (moveEvent) => {
      if (nearRight && table) {
        const nextWidth = Math.max(60, Math.round(startWidth + (moveEvent.clientX - startX)));
        table.querySelectorAll("tr").forEach((tr) => {
          const targetCell = tr.cells[colIndex];
          if (targetCell) targetCell.style.width = `${nextWidth}px`;
        });
      } else if (nearBottom && row) {
        const nextHeight = Math.max(32, Math.round(startHeight + (moveEvent.clientY - startY)));
        row.style.height = `${nextHeight}px`;
      }
    };

    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      if (editorRef.current) editorRef.current.style.cursor = "";
      syncEditorContent();
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  // 현재 커서/클릭 위치가 본문 표 셀 안인지 확인해 표 편집 리본을 표시한다.
  const updateActiveTableCell = (targetEl = null) => {
    let node = targetEl;
    if (!node) {
      const sel = window.getSelection();
      node = sel && sel.rangeCount > 0 ? sel.anchorNode : null;
    }
    const el = node?.nodeType === Node.TEXT_NODE ? node.parentElement : node;
    const cell = el?.closest?.("th, td");
    if (cell && editorRef.current?.contains(cell)) {
      const table = cell.closest("table");
      const row = cell.closest("tr");
      activeTableCellRef.current = { cell, row, table, colIndex: cell.cellIndex };
      setIsInTable(true);
    } else {
      activeTableCellRef.current = null;
      setIsInTable(false);
      setShowCellShading(false);
    }
  };

  // contentEditable 내부 하이퍼링크 클릭 시 새 탭으로 열고, 표 셀 위치를 갱신한다.
  const handleEditorClick = (e) => {
    const link = e.target.closest?.("a");
    if (link && editorRef.current?.contains(link)) {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        const href = (link.getAttribute("href") || "").trim();
        if (href && !href.toLowerCase().startsWith("javascript:")) {
          e.preventDefault();
          const finalUrl = /^(https?:|mailto:|\/)/i.test(href) ? href : `https://${href}`;
          window.open(finalUrl, "_blank", "noopener,noreferrer");
          return;
        }
      }
    }
    updateActiveTableCell(e.target);
  };

  // 일반 URL 텍스트나 외부 표/링크를 붙여넣을 때 클릭 가능한 하이퍼링크로 자동 변환한다.
  const handleEditorPaste = (e) => {
    const htmlData = e.clipboardData?.getData("text/html") || "";
    const textData = e.clipboardData?.getData("text/plain") || "";
    if (!htmlData && /^https?:\/\/\S+$/i.test(textData.trim())) {
      e.preventDefault();
      const url = textData.trim();
      const safe = url.replace(/"/g, "&quot;").replace(/</g, "&lt;");
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${safe}" target="_blank" rel="noopener noreferrer">${safe}</a>`
      );
      syncEditorContent();
      return;
    }
    setTimeout(() => {
      if (!editorRef.current) return;
      // htmlContent 내 텍스트 노드 중 URL 패턴이 있고 아직 <a>로 안 감싸진 경우 링크화
      const walker = document.createTreeWalker(editorRef.current, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      let cur;
      while ((cur = walker.nextNode())) {
        if (["TABLE", "TBODY", "THEAD", "TFOOT", "TR", "COLGROUP", "COL"].includes(cur.parentElement?.tagName)) continue;
        if (cur.parentElement?.closest("a, code, pre")) continue;
        if (/https?:\/\/[^\s<]+/i.test(cur.textContent || "")) {
          textNodes.push(cur);
        }
      }
      if (textNodes.length > 0) {
        textNodes.forEach((tn) => {
          const span = document.createElement("span");
          const escaped = (tn.textContent || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
          span.innerHTML = escaped.replace(
            /(https?:\/\/[^\s<]+)/gi,
            '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
          );
          tn.replaceWith(...span.childNodes);
        });
      }
      // 붙여넣은 표를 모바일 가로 스크롤 컨테이너(.table-scroll-wrap)로 감싼다.
      editorRef.current.querySelectorAll("table").forEach((tbl) => {
        if (tbl.closest("table") !== tbl) return;
        if (!tbl.parentElement?.classList.contains("table-scroll-wrap")) {
          const wrap = document.createElement("div");
          wrap.className = "table-scroll-wrap";
          tbl.parentNode.insertBefore(wrap, tbl);
          wrap.appendChild(tbl);
        }
      });
      syncEditorContent();
    }, 0);
  };

  // ── 첨부1 스타일 표 편집 도구 동작 ──
  const getTableCtx = () => {
    const ctx = activeTableCellRef.current;
    if (!ctx || !ctx.table || !editorRef.current?.contains(ctx.table)) return null;
    return ctx;
  };

  const selectRangeNode = (node) => {
    if (!node) return;
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(node);
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  const selectWholeTable = () => {
    const ctx = getTableCtx();
    if (!ctx) return;
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNode(ctx.table);
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  const selectRow = () => {
    const ctx = getTableCtx();
    if (ctx?.row) selectRangeNode(ctx.row);
  };

  const selectCell = () => {
    const ctx = getTableCtx();
    if (ctx?.cell) selectRangeNode(ctx.cell);
  };

  const selectColumn = () => {
    const ctx = getTableCtx();
    if (!ctx) return;
    const sel = window.getSelection();
    sel?.removeAllRanges();
    ctx.table.querySelectorAll("tr").forEach((tr) => {
      const c = tr.cells[ctx.colIndex];
      if (c) {
        const r = document.createRange();
        r.selectNodeContents(c);
        sel?.addRange(r);
      }
    });
  };

  const deleteTable = () => {
    const ctx = getTableCtx();
    if (!ctx) return;
    const parent = ctx.table.parentElement;
    if (parent && parent.classList.contains("table-scroll-wrap")) {
      parent.remove();
    } else {
      ctx.table.remove();
    }
    activeTableCellRef.current = null;
    setIsInTable(false);
    syncEditorContent();
    onNotify("표를 삭제했습니다.");
  };

  const deleteRow = () => {
    const ctx = getTableCtx();
    if (!ctx) return;
    if (ctx.table.rows.length <= 1) {
      deleteTable();
      return;
    }
    ctx.row.remove();
    activeTableCellRef.current = null;
    setIsInTable(false);
    syncEditorContent();
  };

  const deleteColumn = () => {
    const ctx = getTableCtx();
    if (!ctx) return;
    const colCount = ctx.row.cells.length;
    if (colCount <= 1) {
      deleteTable();
      return;
    }
    ctx.table.querySelectorAll("tr").forEach((tr) => {
      if (tr.cells[ctx.colIndex]) tr.deleteCell(ctx.colIndex);
    });
    activeTableCellRef.current = null;
    setIsInTable(false);
    syncEditorContent();
  };

  const insertRowAt = (offset) => {
    const ctx = getTableCtx();
    if (!ctx) return;
    const tr = document.createElement("tr");
    tr.style.height = "38px";
    const colCount = ctx.row.cells.length;
    for (let i = 0; i < colCount; i++) {
      const td = document.createElement("td");
      const w = ctx.row.cells[i]?.style.width || "180px";
      td.style.width = w;
      td.innerHTML = "<br>";
      tr.appendChild(td);
    }
    if (offset < 0) ctx.row.parentNode.insertBefore(tr, ctx.row);
    else ctx.row.parentNode.insertBefore(tr, ctx.row.nextSibling);
    syncEditorContent();
  };

  const insertColAt = (offset) => {
    const ctx = getTableCtx();
    if (!ctx) return;
    const insertIdx = offset < 0 ? ctx.colIndex : ctx.colIndex + 1;
    ctx.table.querySelectorAll("tr").forEach((tr, rowIdx) => {
      const isHeader = tr.parentElement?.tagName === "THEAD" || (rowIdx === 0 && tr.cells[0]?.tagName === "TH");
      const newCell = document.createElement(isHeader ? "th" : "td");
      newCell.style.width = "160px";
      newCell.innerHTML = isHeader ? "새 열" : "<br>";
      const refCell = tr.cells[insertIdx] || null;
      tr.insertBefore(newCell, refCell);
    });
    syncEditorContent();
  };

  const applyTableBorder = (mode) => {
    const ctx = getTableCtx();
    if (!ctx) return;
    const { table, cell } = ctx;
    if (mode === "none") {
      table.classList.add("no-borders");
      table.style.border = "";
      table.querySelectorAll("th, td").forEach((c) => {
        c.style.border = "";
        c.style.borderTop = "";
        c.style.borderBottom = "";
        c.style.borderLeft = "";
        c.style.borderRight = "";
      });
      onNotify("표 테두리를 숨겼습니다.");
    } else if (mode === "all") {
      table.classList.remove("no-borders");
      table.style.border = "";
      table.querySelectorAll("th, td").forEach((c) => {
        c.style.border = "1px solid var(--border-strong)";
      });
      onNotify("모든 테두리를 그렸습니다.");
    } else if (mode === "thick") {
      table.classList.remove("no-borders");
      table.querySelectorAll("th, td").forEach((c) => {
        c.style.border = "2px solid var(--text-primary)";
      });
      onNotify("굵은 테두리를 적용했습니다.");
    } else if (mode === "outer") {
      table.classList.remove("no-borders");
      table.style.border = "2px solid var(--text-primary)";
      onNotify("바깥쪽 테두리를 그렸습니다.");
    } else if (mode === "cell") {
      table.classList.remove("no-borders");
      cell.style.border = "1.5px solid var(--text-primary)";
      onNotify("현재 셀 테두리를 그렸습니다.");
    } else if (mode === "top" || mode === "bottom" || mode === "left" || mode === "right") {
      table.classList.remove("no-borders");
      const cap = mode.charAt(0).toUpperCase() + mode.slice(1);
      const key = `border${cap}`;
      cell.style[key] = cell.style[key] ? "" : "1.5px solid var(--text-primary)";
    }
    setShowBorderMenu(false);
    syncEditorContent();
  };

  const getSelectedCellsInTable = (ctx) => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return [ctx.cell];
    const range = sel.getRangeAt(0);
    const cells = Array.from(ctx.table.querySelectorAll("th, td")).filter((c) => {
      try {
        return range.intersectsNode(c);
      } catch {
        return false;
      }
    });
    return cells.length > 0 ? cells : [ctx.cell];
  };

  const applyCellShading = (bg) => {
    const ctx = getTableCtx();
    if (!ctx) return;
    getSelectedCellsInTable(ctx).forEach((c) => {
      c.style.backgroundColor = bg;
    });
    setShowCellShading(false);
    syncEditorContent();
  };

  const alignCellText = (align) => {
    const ctx = getTableCtx();
    if (!ctx) return;
    getSelectedCellsInTable(ctx).forEach((c) => {
      c.style.textAlign = align;
    });
    syncEditorContent();
  };

  const sortTableByColumn = () => {
    const ctx = getTableCtx();
    if (!ctx) return;
    const tbody = ctx.table.querySelector("tbody") || ctx.table;
    const allTrs = Array.from(tbody.querySelectorAll("tr"));
    const hasThead = Boolean(ctx.table.querySelector("thead"));
    const dataRows = hasThead ? allTrs : allTrs.slice(1);
    const asc = tableSortAscRef.current;
    tableSortAscRef.current = !asc;
    dataRows.sort((a, b) => {
      const ta = (a.cells[ctx.colIndex]?.innerText || "").trim();
      const tb = (b.cells[ctx.colIndex]?.innerText || "").trim();
      return asc ? ta.localeCompare(tb, "ko") : tb.localeCompare(ta, "ko");
    });
    dataRows.forEach((tr) => tbody.appendChild(tr));
    syncEditorContent();
    onNotify(asc ? "현재 열 기준 오름차순 정렬했습니다." : "현재 열 기준 내림차순 정렬했습니다.");
  };

  const exportTableToCsv = () => {
    const ctx = getTableCtx();
    if (!ctx) return;
    const csvLines = Array.from(ctx.table.querySelectorAll("tr")).map((tr) =>
      Array.from(tr.cells)
        .map((c) => `"${(c.innerText || "").replace(/\r?\n/g, " ").replace(/"/g, '""')}"`)
        .join(",")
    );
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(page.title || "table").trim() || "table"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify("Excel(CSV) 파일로 내보냈습니다.");
  };

  // 마우스 드래그/키보드 선택이 끝났을 때 선택 영역 아래에 Notion 편집 도구를 띄운다.
  const handleEditorSelectionCheck = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      if (sel && editorRef.current?.contains(sel.anchorNode)) {
        savedRangeRef.current = null;
        setToolbarStyleState({ fontSize: "", fontFamily: "", lineHeight: "", letterSpacing: "" });
      }
      setSelectionMenu(null);
      return;
    }
    const range = sel.getRangeAt(0);
    if (!editorRef.current?.contains(range.commonAncestorContainer)) {
      setSelectionMenu(null);
      return;
    }
    const text = sel.toString().trim();
    if (!text) {
      setSelectionMenu(null);
      return;
    }
    savedRangeRef.current = range.cloneRange();
    // 선택된 텍스트의 계산된 글자 크기를 읽어 툴바 드롭다운에 동기화
    const anchorEl =
      range.startContainer.nodeType === Node.TEXT_NODE
        ? range.startContainer.parentElement
        : range.startContainer;
    if (anchorEl) {
      const cs = window.getComputedStyle(anchorEl);
      const px = Math.round(parseFloat(cs.fontSize));
      setToolbarStyleState({
        fontSize: FONT_SIZES.includes(px) ? String(px) : "",
        fontFamily: "",
        lineHeight: "",
        letterSpacing: ""
      });
    }
    const rect = range.getBoundingClientRect();
    const menuWidth = 224;
    const left = Math.max(12, Math.min(window.innerWidth - menuWidth - 12, rect.left));
    const top = Math.min(window.innerHeight - 360, rect.bottom + 8);
    setSelectionMenu({ top: Math.max(12, top), left, text, submenu: "main" });
  };

  // 플로팅 도구 버튼 클릭 시 저장해둔 선택 영역을 복원한 뒤 서식/작업을 적용한다.
  const runSelectionAction = (actionFn) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const sel = window.getSelection();
    if (savedRangeRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
    actionFn(sel);
    syncEditorContent();
    setSelectionMenu(null);
  };

  // 저장된 선택 영역(Range)을 안전하게 복원해 반환한다.
  const restoreEditorRange = (useSavedRange) => {
    if (!editorRef.current) return null;
    editorRef.current.focus();
    const sel = window.getSelection();
    if (useSavedRange && savedRangeRef.current && sel) {
      try {
        if (editorRef.current.contains(savedRangeRef.current.commonAncestorContainer)) {
          sel.removeAllRanges();
          sel.addRange(savedRangeRef.current);
        }
      } catch {
        // 선택 영역이 이미 DOM에서 제거된 경우 무시
      }
    }
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
    const range = sel.getRangeAt(0);
    if (!editorRef.current.contains(range.commonAncestorContainer)) return null;
    return { sel, range };
  };

  // 표(td/th)·문단(p)·링크(a) 구조를 절대 깨뜨리지 않도록 선택된 텍스트 노드 단위로만 스타일을 감싼다.
  const wrapRangeWithInlineStyle = (styleProp, value) => {
    const ctx = restoreEditorRange(true);
    if (!ctx) return false;
    const { sel, range } = ctx;

    const root =
      range.commonAncestorContainer.nodeType === Node.TEXT_NODE
        ? range.commonAncestorContainer.parentElement
        : range.commonAncestorContainer;
    if (!root) return false;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const matchingNodes = [];
    const tableStructuralTags = new Set(["TABLE", "TBODY", "THEAD", "TFOOT", "TR", "COLGROUP", "COL"]);
    let cur;
    while ((cur = walker.nextNode())) {
      if (!cur.textContent || !cur.textContent.trim()) continue;
      if (tableStructuralTags.has(cur.parentElement?.tagName)) continue;
      try {
        if (range.intersectsNode(cur)) {
          matchingNodes.push(cur);
        }
      } catch {
        // 범위 교차 검사 실패 시 무시
      }
    }

    if (matchingNodes.length === 0) return false;

    let firstNode = null;
    let lastNode = null;

    matchingNodes.forEach((tn) => {
      const startOff = tn === range.startContainer ? range.startOffset : 0;
      const endOff = tn === range.endContainer ? range.endOffset : tn.textContent.length;
      if (startOff >= endOff) return;

      let targetTn = tn;
      if (endOff < targetTn.textContent.length) {
        targetTn.splitText(endOff);
      }
      if (startOff > 0) {
        targetTn = targetTn.splitText(startOff);
      }

      const parent = targetTn.parentElement;
      if (
        parent &&
        parent.tagName === "SPAN" &&
        parent.childNodes.length === 1 &&
        editorRef.current?.contains(parent)
      ) {
        parent.style[styleProp] = value;
        if (!firstNode) firstNode = parent;
        lastNode = parent;
      } else {
        const span = document.createElement("span");
        if (value) span.style[styleProp] = value;
        targetTn.parentNode.insertBefore(span, targetTn);
        span.appendChild(targetTn);
        if (!firstNode) firstNode = span;
        lastNode = span;
      }
    });

    if (!firstNode || !lastNode) return false;

    const nextRange = document.createRange();
    nextRange.setStartBefore(firstNode);
    nextRange.setEndAfter(lastNode);
    sel.removeAllRanges();
    sel.addRange(nextRange);
    savedRangeRef.current = nextRange.cloneRange();
    return true;
  };

  // 선택한 텍스트가 있으면 해당 텍스트만, 없으면 페이지 기본 글자 크기를 변경한다.
  const applyFontSize = (px, useSavedRange = false) => {
    if (!editorRef.current) return;
    if (useSavedRange && savedRangeRef.current && wrapRangeWithInlineStyle("fontSize", `${px}px`)) {
      setToolbarStyleState((s) => ({ ...s, fontSize: String(px) }));
      syncEditorContent();
      onNotify(`선택한 글자 크기를 ${px}px로 변경했습니다.`);
    } else if (!useSavedRange && restoreEditorRange(false) && wrapRangeWithInlineStyle("fontSize", `${px}px`)) {
      setToolbarStyleState((s) => ({ ...s, fontSize: String(px) }));
      syncEditorContent();
      onNotify(`선택한 글자 크기를 ${px}px로 변경했습니다.`);
    } else {
      onUpdatePage(page.id, { fontSize: px, updatedAt: "방금 자동 저장됨" });
      onNotify(`기본 글자 크기를 ${px}px로 변경했습니다.`);
    }
    setSelectionMenu(null);
  };

  // 선택한 텍스트(또는 선택 없으면 페이지 전체)에 인라인 CSS 스타일(폰트·자간 등)을 적용한다.
  const applySpanStyle = (styleProp, value, labelMsg, pageField, useSavedRange = false) => {
    if (!editorRef.current) return;
    const hasSel =
      (useSavedRange && savedRangeRef.current) || Boolean(restoreEditorRange(false));
    if (hasSel && wrapRangeWithInlineStyle(styleProp, value)) {
      setToolbarStyleState((s) => ({ ...s, [styleProp]: value }));
      syncEditorContent();
      onNotify(`선택한 텍스트의 ${labelMsg}을(를) 변경했습니다.`);
    } else {
      onUpdatePage(page.id, { [pageField]: value, updatedAt: "방금 자동 저장됨" });
      onNotify(`기본 ${labelMsg}을(를) 변경했습니다.`);
    }
    setSelectionMenu(null);
  };

  // 줄 간격(lineHeight)을 선택한 문단/표 셀 또는 페이지 전체에 적용한다.
  const applyLineHeight = (lh, useSavedRange = false) => {
    if (!editorRef.current) return;
    const ctx = restoreEditorRange(useSavedRange);
    if (ctx) {
      const { range } = ctx;
      const blocks = Array.from(
        editorRef.current.querySelectorAll("p, td, th, li, blockquote, h1, h2")
      ).filter((b) => {
        try {
          return range.intersectsNode(b);
        } catch {
          return false;
        }
      });

      if (blocks.length > 0) {
        blocks.forEach((b) => {
          b.style.lineHeight = lh;
          if (b.tagName === "P") {
            b.style.margin = Number(lh) <= 1.3 ? "2px 0" : "";
          }
          b.querySelectorAll("span, a, font").forEach((child) => {
            if (child.style) child.style.lineHeight = lh;
          });
        });
      } else {
        wrapRangeWithInlineStyle("lineHeight", lh);
      }
      setToolbarStyleState((s) => ({ ...s, lineHeight: lh }));
      syncEditorContent();
      onNotify(`선택한 영역의 줄 간격을 ${lh}로 변경했습니다.`);
    } else {
      onUpdatePage(page.id, { lineHeight: lh, updatedAt: "방금 자동 저장됨" });
      onNotify(`기본 줄 간격을 ${lh}로 변경했습니다.`);
    }
    setSelectionMenu(null);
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
    const defaultCols = Array.isArray(page.inlineDb?.columns) ? page.inlineDb.columns : [];
    const defaultRows = page.inlineDb?.rows?.length
      ? page.inlineDb.rows
      : [
          { id: `r1_${Date.now()}`, name: "", status: "시작 전", dueDate: "", values: {} },
          { id: `r2_${Date.now()}`, name: "", status: "시작 전", dueDate: "", values: {} }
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
    onNotify(`'${INLINE_LAYOUT_LABELS[layout] || layout}' 데이터베이스로 전환했습니다.`);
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
          dueDate: item.dueDate || "",
          tags: item.tags || "",
          body: item.body || "",
          comments: [],
          values: { col_note: item.summary || item.note || "" }
        }));
      } else {
        const lines = text.split(/\r?\n/).filter((l) => l.trim());
        importedRows = lines.slice(0, 30).map((line, idx) => {
          const cols = line.split(",");
          return {
            id: `csv_${Date.now()}_${idx}`,
            name: (cols[0] || "").trim() || `행 ${idx + 1}`,
            status: (cols[1] || "").trim() || "시작 전",
            dueDate: "",
            tags: "",
            body: "",
            comments: [],
            values: { col_note: (cols[2] || "").trim() || "" }
          };
        });
      }
      if (importedRows.length === 0) throw new Error("가져올 데이터가 비어 있습니다.");
      onUpdatePage(page.id, {
        inlineDb: {
          title: file.name,
          layout: "table",
          columns: [{ id: "col_note", name: "메모" }],
          rows: importedRows
        },
        updatedAt: "방금 자동 저장됨"
      });
      setShowDbMenu(false);
      onNotify(`'${file.name}'에서 ${importedRows.length}개 항목을 가져왔습니다.`);
    } catch (err) {
      onNotify(err?.message || "파일을 가져오는 중 오류가 발생했습니다.");
    }
  };

  return (
    <section className={`editor-shell ${page.inlineDb ? "editor-shell-db" : ""}`}>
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

      {/* 인라인 DB가 없을 때만 백지 메모장 에디터와 통합 고정 편집 도구 박스 표시 */}
      {!page.inlineDb && (
        <>
          <div className={`editor-sticky-dock ${isToolbarPinned ? "pinned" : ""}`}>
            {/* 미니 서식 툴바: 되돌리기/다시실행·굵게·제목·목록·형광펜·표 삽입·글꼴·간격 적용 */}
            <div className="format-toolbar" role="toolbar" aria-label="텍스트 서식">
              <button
                type="button"
                className="format-btn"
                title="이전으로 되돌리기 (Ctrl+Z)"
                aria-label="이전으로 되돌리기"
                disabled={!historyMeta.canUndo}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleEditorUndo();
                }}
              >
                <IconRotateCcw width={15} height={15} />
              </button>
              <button
                type="button"
                className="format-btn"
                title="앞으로 되돌리기 (Ctrl+Y)"
                aria-label="앞으로 되돌리기"
                disabled={!historyMeta.canRedo}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleEditorRedo();
                }}
              >
                <IconRotateCw width={15} height={15} />
              </button>
            {[
              { label: "B", title: "굵게", fn: () => document.execCommand("bold") },
              { label: "I", title: "기울임", fn: () => document.execCommand("italic") },
              { label: "H1", title: "큰 제목", fn: () => document.execCommand("formatBlock", false, "H1") },
              { label: "H2", title: "중간 제목", fn: () => document.execCommand("formatBlock", false, "H2") },
              { label: "• 목록", title: "글머리 기호", fn: () => document.execCommand("insertUnorderedList") },
              { label: "❝ 인용", title: "인용구", fn: () => document.execCommand("formatBlock", false, "BLOCKQUOTE") },
              { label: "형광펜", title: "노란색 강조", fn: () => document.execCommand("hiliteColor", false, "rgba(255, 226, 102, 0.55)") },
              { label: "⊞ 표 삽입", title: "본문에 3×3 표 삽입", fn: () => insertRichTable() }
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
                  syncEditorContent(true);
                }}
              >
                {btn.label}
              </button>
            ))}
            <select
              className="format-select"
              aria-label="글자 크기"
              title="글자 크기 조정"
              value={toolbarStyleState.fontSize || String(page.fontSize || 16)}
              onMouseDown={() => {
                const sel = window.getSelection();
                if (sel && !sel.isCollapsed && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
                  savedRangeRef.current = sel.getRangeAt(0).cloneRange();
                }
              }}
              onChange={(e) => applyFontSize(Number(e.target.value), Boolean(savedRangeRef.current))}
            >
              {FONT_SIZES.map((sz) => (
                <option key={sz} value={sz}>
                  {sz}px{sz === 16 ? " (기본)" : ""}
                </option>
              ))}
            </select>
            <select
              className="format-select"
              aria-label="글꼴 선택"
              title="글꼴(폰트) 설정"
              value={toolbarStyleState.fontFamily || page.fontFamily || ""}
              onMouseDown={() => {
                const sel = window.getSelection();
                if (sel && !sel.isCollapsed && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
                  savedRangeRef.current = sel.getRangeAt(0).cloneRange();
                }
              }}
              onChange={(e) => applySpanStyle("fontFamily", e.target.value, "글꼴", "fontFamily", Boolean(savedRangeRef.current))}
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f.label} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
            <select
              className="format-select"
              aria-label="줄 간격"
              title="줄 간격(세로 간격) 조정"
              value={toolbarStyleState.lineHeight || page.lineHeight || "1.75"}
              onMouseDown={() => {
                const sel = window.getSelection();
                if (sel && !sel.isCollapsed && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
                  savedRangeRef.current = sel.getRangeAt(0).cloneRange();
                }
              }}
              onChange={(e) => applyLineHeight(e.target.value, Boolean(savedRangeRef.current))}
            >
              {LINE_HEIGHTS.map((lh) => (
                <option key={lh.value} value={lh.value}>
                  {lh.label}
                </option>
              ))}
            </select>
            <select
              className="format-select"
              aria-label="자간"
              title="글자 간격(자간) 조정"
              value={toolbarStyleState.letterSpacing || page.letterSpacing || "-0.011em"}
              onMouseDown={() => {
                const sel = window.getSelection();
                if (sel && !sel.isCollapsed && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
                  savedRangeRef.current = sel.getRangeAt(0).cloneRange();
                }
              }}
              onChange={(e) => applySpanStyle("letterSpacing", e.target.value, "글자 간격", "letterSpacing", Boolean(savedRangeRef.current))}
            >
              {LETTER_SPACINGS.map((ls) => (
                <option key={ls.value} value={ls.value}>
                  {ls.label}
                </option>
              ))}
            </select>
          </div>

          {/* 첨부1 스타일: 표 셀 안에 커서가 있을 때 나타나는 표 편집 도구 리본 (아이콘 + 라벨) */}
          {isInTable && (
            <div
              className="table-edit-toolbar"
              role="toolbar"
              aria-label="표 편집 도구"
              onMouseDown={(e) => e.preventDefault()}
            >
              <div className="table-tool-group" title="선택">
                <button type="button" className="table-tool-btn" onClick={selectWholeTable}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="16" rx="1.5" fill="#5b9bd5" fillOpacity="0.28" />
                    <path d="M3 9h18M3 15h18M9 4v16M15 4v16" />
                  </svg>
                  <span>표 선택</span>
                </button>
                <button type="button" className="table-tool-btn" onClick={selectColumn}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="9" y="4" width="6" height="16" fill="#5b9bd5" fillOpacity="0.45" stroke="none" />
                    <rect x="3" y="4" width="18" height="16" rx="1.5" />
                    <path d="M3 9h18M3 15h18M9 4v16M15 4v16" />
                  </svg>
                  <span>열 선택</span>
                </button>
                <button type="button" className="table-tool-btn" onClick={selectRow}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="3" y="9" width="18" height="6" fill="#5b9bd5" fillOpacity="0.45" stroke="none" />
                    <rect x="3" y="4" width="18" height="16" rx="1.5" />
                    <path d="M3 9h18M3 15h18M9 4v16M15 4v16" />
                  </svg>
                  <span>행 선택</span>
                </button>
                <button type="button" className="table-tool-btn" onClick={selectCell}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="3" y="9" width="6" height="6" fill="#5b9bd5" fillOpacity="0.55" stroke="none" />
                    <rect x="3" y="4" width="18" height="16" rx="1.5" />
                    <path d="M3 9h18M3 15h18M9 4v16M15 4v16" />
                  </svg>
                  <span>셀 선택</span>
                </button>
              </div>
              <div className="table-tool-group" title="삭제">
                <button type="button" className="table-tool-btn danger" onClick={deleteTable}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="3" y="4" width="15" height="14" rx="1.5" stroke="#666" />
                    <path d="M3 9h15M8 4v14M13 4v14" stroke="#666" />
                    <path d="m16 14 5 5m0-5-5 5" stroke="#d92d20" strokeWidth="2" />
                  </svg>
                  <span>표 삭제</span>
                </button>
                <button type="button" className="table-tool-btn danger" onClick={deleteColumn}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="9" y="4" width="6" height="14" fill="#5b9bd5" fillOpacity="0.35" stroke="#666" />
                    <path d="m15 14 5 5m0-5-5 5" stroke="#d92d20" strokeWidth="2" />
                  </svg>
                  <span>열 삭제</span>
                </button>
                <button type="button" className="table-tool-btn danger" onClick={deleteRow}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="3" y="9" width="15" height="6" fill="#5b9bd5" fillOpacity="0.35" stroke="#666" />
                    <path d="m16 14 5 5m0-5-5 5" stroke="#d92d20" strokeWidth="2" />
                  </svg>
                  <span>행 삭제</span>
                </button>
              </div>
              <div className="table-tool-group" title="삽입">
                <button type="button" className="table-tool-btn" onClick={() => insertRowAt(-1)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="3" y="10" width="18" height="9" rx="1.5" />
                    <path d="M3 14h18M9 10v9M15 10v9" />
                    <path d="M12 8V3m-3 3 3-3 3 3" stroke="#0071e3" strokeWidth="1.8" />
                  </svg>
                  <span>위에 행 삽입</span>
                </button>
                <button type="button" className="table-tool-btn" onClick={() => insertRowAt(1)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="9" rx="1.5" />
                    <path d="M3 9h18M9 5v9M15 5v9" />
                    <path d="M12 16v5m-3-3 3 3 3-3" stroke="#0071e3" strokeWidth="1.8" />
                  </svg>
                  <span>아래 행 삽입</span>
                </button>
                <button type="button" className="table-tool-btn" onClick={() => insertColAt(-1)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="10" y="4" width="11" height="16" rx="1.5" />
                    <path d="M10 9h11M10 15h11M15 4v16" />
                    <path d="M8 12H3m3-3-3 3 3 3" stroke="#0071e3" strokeWidth="1.8" />
                  </svg>
                  <span>왼쪽 열 삽입</span>
                </button>
                <button type="button" className="table-tool-btn" onClick={() => insertColAt(1)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="3" y="4" width="11" height="16" rx="1.5" />
                    <path d="M3 9h11M3 15h11M8 4v16" />
                    <path d="M16 12h5m-3-3 3 3-3 3" stroke="#0071e3" strokeWidth="1.8" />
                  </svg>
                  <span>오른쪽 열 삽입</span>
                </button>
              </div>
              <div className="table-tool-group" style={{ position: "relative" }} title="서식">
                <button
                  type="button"
                  className="table-tool-btn"
                  onClick={() => {
                    setShowBorderMenu((v) => !v);
                    setShowCellShading(false);
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <rect x="4" y="4" width="16" height="16" rx="1" />
                    <path d="M4 12h16M12 4v16" />
                  </svg>
                  <span>테두리 ▾</span>
                </button>
                {showBorderMenu && (
                  <div className="border-popover" role="menu" aria-label="표 테두리 그리기">
                    {[
                      { mode: "all", label: "모든 테두리 그리기" },
                      { mode: "outer", label: "바깥쪽 테두리 (굵게)" },
                      { mode: "thick", label: "전체 굵은 테두리" },
                      { mode: "cell", label: "현재 셀 테두리" },
                      { mode: "top", label: "위쪽 테두리 토글" },
                      { mode: "bottom", label: "아래쪽 테두리 토글" },
                      { mode: "left", label: "왼쪽 테두리 토글" },
                      { mode: "right", label: "오른쪽 테두리 토글" },
                      { mode: "none", label: "테두리 숨기기" }
                    ].map((b) => (
                      <button
                        key={b.mode}
                        type="button"
                        role="menuitem"
                        className="sel-row-btn"
                        onClick={() => applyTableBorder(b.mode)}
                      >
                        <span>{b.label}</span>
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  className="table-tool-btn"
                  onClick={() => {
                    setShowCellShading((v) => !v);
                    setShowBorderMenu(false);
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z" />
                    <path d="m5 2 5 5" />
                    <path d="M2 13h15" />
                    <path d="M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z" fill="#0071e3" stroke="#0071e3" />
                  </svg>
                  <span>음영 ▾</span>
                </button>
                {showCellShading && (
                  <div
                    className="color-popover"
                    style={{ top: "52px", left: "auto", right: 0, width: "212px" }}
                  >
                    <div className="color-section-title">셀 음영 색상</div>
                    <div className="color-swatch-grid">
                      {NOTION_BG_COLORS.map((bc) => (
                        <button
                          key={bc.id}
                          type="button"
                          className="color-swatch-btn"
                          title={bc.label}
                          style={{ background: bc.swatch, borderColor: bc.border }}
                          onClick={() => applyCellShading(bc.color)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="table-tool-group" title="맞춤">
                <button type="button" className="table-tool-btn" onClick={() => alignCellText("left")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M4 6h16M4 10h10M4 14h16M4 18h10" />
                  </svg>
                  <span>왼쪽 맞춤</span>
                </button>
                <button type="button" className="table-tool-btn" onClick={() => alignCellText("center")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M4 6h16M7 10h10M4 14h16M7 18h10" />
                  </svg>
                  <span>가운데 맞춤</span>
                </button>
                <button type="button" className="table-tool-btn" onClick={() => alignCellText("right")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M4 6h16M10 10h10M4 14h16M10 18h10" />
                  </svg>
                  <span>오른쪽 맞춤</span>
                </button>
              </div>
              <div className="table-tool-group" title="데이터 및 변환">
                <button type="button" className="table-tool-btn" onClick={sortTableByColumn}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="m7 4-3 3m3-3 3 3M7 4v16M17 20l-3-3m3 3 3-3M17 20V4" />
                  </svg>
                  <span>정렬</span>
                </button>
                <button type="button" className="table-tool-btn" onClick={exportTableToCsv}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#248a3d" strokeWidth="1.6" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="16" rx="2" fill="#248a3d" fillOpacity="0.14" />
                    <path d="M3 10h18M9 4v16M15 4v16" />
                  </svg>
                  <span>Excel(CSV)</span>
                </button>
              </div>
            </div>
          )}
          </div>

          {/* 순수 노션 스타일 백지 메모장 에디터 */}
          <div style={{ position: "relative" }}>
            <div
              ref={editorRef}
              className="notion-rich-editor"
              style={{
                fontSize: `${page.fontSize || 16.5}px`,
                fontFamily: page.fontFamily || undefined,
                lineHeight: page.lineHeight || undefined,
                letterSpacing: page.letterSpacing || undefined,
                "--editor-p-margin": Number(page.lineHeight || 1.75) <= 1.3 ? "2px 0" : "4px 0 10px"
              }}
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-multiline="true"
              aria-label="페이지 본문 메모장"
              data-placeholder="메모장처럼 자유롭게 적거나 서식 있는 글을 붙여넣으세요. ( / 로 서식 메뉴)"
              onInput={handleEditorInput}
              onBlur={syncEditorContent}
              onClick={handleEditorClick}
              onPaste={handleEditorPaste}
              onMouseMove={handleEditorMouseMove}
              onMouseDown={handleEditorMouseDown}
              onMouseUp={(e) => {
                handleEditorSelectionCheck();
                updateActiveTableCell(e.target);
              }}
              onKeyUp={() => {
                handleEditorSelectionCheck();
                updateActiveTableCell();
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && !e.nativeEvent?.isComposing) {
                  const key = e.key.toLowerCase();
                  if (key === "z" && !e.shiftKey) {
                    e.preventDefault();
                    handleEditorUndo();
                    return;
                  }
                  if ((key === "z" && e.shiftKey) || key === "y") {
                    e.preventDefault();
                    handleEditorRedo();
                    return;
                  }
                }
                if (e.key === "Escape") {
                  if (showSlashMenu) setShowSlashMenu(false);
                  if (selectionMenu) setSelectionMenu(null);
                }
              }}
            />

            {/* 텍스트 드래그 시 나타나는 Notion 스타일 플로팅 편집 도구 */}
            {selectionMenu && (
              <div
                ref={selectionMenuRef}
                className="selection-toolbar"
                role="dialog"
                aria-label="선택 텍스트 편집 도구"
                style={{ top: `${selectionMenu.top}px`, left: `${selectionMenu.left}px` }}
                onMouseDown={(e) => e.preventDefault()}
              >
                {selectionMenu.submenu === "type" ? (
                  <div className="sel-submenu">
                    <button
                      type="button"
                      className="sel-row-btn"
                      onClick={() => setSelectionMenu((m) => ({ ...m, submenu: "main" }))}
                    >
                      <span className="sel-row-left">
                        <IconChevronLeft width={14} height={14} />
                        <strong>텍스트 전환</strong>
                      </span>
                    </button>
                    <hr className="sel-divider" />
                    {[
                      { label: "일반 텍스트", tag: "P", icon: "T" },
                      { label: "제목 1", tag: "H1", icon: "H1" },
                      { label: "제목 2", tag: "H2", icon: "H2" },
                      { label: "인용구", tag: "BLOCKQUOTE", icon: "❝" }
                    ].map((opt) => (
                      <button
                        key={opt.tag}
                        type="button"
                        className="sel-row-btn"
                        onClick={() =>
                          runSelectionAction(() => document.execCommand("formatBlock", false, opt.tag))
                        }
                      >
                        <span className="sel-row-left">
                          <span style={{ width: "18px", textAlign: "center", fontWeight: 600 }}>{opt.icon}</span>
                          <span>{opt.label}</span>
                        </span>
                      </button>
                    ))}
                    <button
                      type="button"
                      className="sel-row-btn"
                      onClick={() => runSelectionAction(() => document.execCommand("insertUnorderedList"))}
                    >
                      <span className="sel-row-left">
                        <span style={{ width: "18px", textAlign: "center" }}>•</span>
                        <span>글머리 기호 목록</span>
                      </span>
                    </button>
                  </div>
                ) : selectionMenu.submenu === "fontSize" ? (
                  <div className="sel-submenu">
                    <button
                      type="button"
                      className="sel-row-btn"
                      onClick={() => setSelectionMenu((m) => ({ ...m, submenu: "main" }))}
                    >
                      <span className="sel-row-left">
                        <IconChevronLeft width={14} height={14} />
                        <strong>글자 크기</strong>
                      </span>
                    </button>
                    <hr className="sel-divider" />
                    {FONT_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        className="sel-row-btn"
                        onClick={() => applyFontSize(sz, true)}
                      >
                        <span>{sz}px{sz === 16 ? " (기본)" : ""}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <>
                    {/* 1행: T 일반 텍스트 > */}
                    <button
                      type="button"
                      className="sel-row-btn"
                      onClick={() => setSelectionMenu((m) => ({ ...m, submenu: "type" }))}
                    >
                      <span className="sel-row-left">
                        <span style={{ fontFamily: "serif", fontSize: "15px", width: "18px", textAlign: "center" }}>T</span>
                        <span>일반 텍스트</span>
                      </span>
                      <IconChevronRight width={14} height={14} />
                    </button>

                    {/* 글자 크기 조정 행 */}
                    <button
                      type="button"
                      className="sel-row-btn"
                      onClick={() => setSelectionMenu((m) => ({ ...m, submenu: "fontSize" }))}
                    >
                      <span className="sel-row-left">
                        <span style={{ fontSize: "13px", fontWeight: 600, width: "18px", textAlign: "center" }}>가</span>
                        <span>글자 크기</span>
                      </span>
                      <IconChevronRight width={14} height={14} />
                    </button>

                    <hr className="sel-divider" />

                    {/* 2행: A, B, I, U, Tx */}
                    <div className="sel-icon-grid">
                      <button
                        type="button"
                        className="sel-icon-btn boxed"
                        style={selectionMenu.submenu === "color" ? { background: "var(--bg-active)" } : undefined}
                        title="텍스트 색상/배경"
                        onClick={() =>
                          setSelectionMenu((m) => ({
                            ...m,
                            submenu: m.submenu === "color" ? "main" : "color"
                          }))
                        }
                      >
                        A
                      </button>
                      <button
                        type="button"
                        className="sel-icon-btn"
                        title="굵게"
                        onClick={() => runSelectionAction(() => document.execCommand("bold"))}
                      >
                        B
                      </button>
                      <button
                        type="button"
                        className="sel-icon-btn"
                        title="기울임"
                        style={{ fontStyle: "italic", fontFamily: "serif" }}
                        onClick={() => runSelectionAction(() => document.execCommand("italic"))}
                      >
                        I
                      </button>
                      <button
                        type="button"
                        className="sel-icon-btn"
                        title="밑줄"
                        style={{ textDecoration: "underline" }}
                        onClick={() => runSelectionAction(() => document.execCommand("underline"))}
                      >
                        U
                      </button>
                      <button
                        type="button"
                        className="sel-icon-btn"
                        title="서식 지우기"
                        style={{ fontSize: "13px" }}
                        onClick={() => runSelectionAction(() => document.execCommand("removeFormat"))}
                      >
                        Tₓ
                      </button>
                    </div>

                    {/* 첨부 이미지 스타일: A 버튼 아래에 겹쳐 열리는 텍스트/배경 색상 팔레트 */}
                    {selectionMenu.submenu === "color" && (
                      <div className="color-popover" role="dialog" aria-label="텍스트 및 배경 색상">
                        <div>
                          <div className="color-section-title">최근 사용</div>
                          <div className="color-swatch-grid">
                            {recentColors.map((rc) => (
                              <button
                                key={`${rc.kind}_${rc.id}`}
                                type="button"
                                className="color-swatch-btn"
                                title={rc.label}
                                style={{
                                  background: rc.kind === "bg" ? rc.swatch : "var(--bg-primary)",
                                  color: rc.kind === "text" ? rc.color : "var(--text-primary)",
                                  borderColor: rc.border
                                }}
                                onClick={() => {
                                  if (rc.kind === "text") {
                                    setActiveTextColor(rc.id);
                                    runSelectionAction(() => document.execCommand("foreColor", false, rc.color));
                                  } else {
                                    setActiveBgColor(rc.id);
                                    runSelectionAction(() => document.execCommand("hiliteColor", false, rc.color));
                                  }
                                }}
                              >
                                {rc.kind === "text" ? "A" : ""}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="color-section-title">텍스트 색상</div>
                          <div className="color-swatch-grid">
                            {NOTION_TEXT_COLORS.map((tc) => (
                              <button
                                key={tc.id}
                                type="button"
                                className={`color-swatch-btn ${activeTextColor === tc.id ? "active" : ""}`}
                                title={tc.label}
                                style={{
                                  color: tc.color,
                                  borderColor: activeTextColor === tc.id ? "var(--text-primary)" : tc.border
                                }}
                                onClick={() => {
                                  setActiveTextColor(tc.id);
                                  setRecentColors((prev) => [
                                    { kind: "text", id: tc.id, color: tc.color, border: tc.border, label: tc.label },
                                    ...prev.filter((p) => !(p.kind === "text" && p.id === tc.id))
                                  ].slice(0, 5));
                                  runSelectionAction(() => document.execCommand("foreColor", false, tc.color));
                                }}
                              >
                                A
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="color-section-title">배경 색상</div>
                          <div className="color-swatch-grid">
                            {NOTION_BG_COLORS.map((bc) => (
                              <button
                                key={bc.id}
                                type="button"
                                className={`color-swatch-btn ${activeBgColor === bc.id ? "active" : ""}`}
                                title={bc.label}
                                style={{
                                  background: bc.swatch,
                                  borderColor: activeBgColor === bc.id ? "var(--text-primary)" : bc.border
                                }}
                                onClick={() => {
                                  setActiveBgColor(bc.id);
                                  setRecentColors((prev) => [
                                    { kind: "bg", id: bc.id, color: bc.color, swatch: bc.swatch, border: bc.border, label: bc.label },
                                    ...prev.filter((p) => !(p.kind === "bg" && p.id === bc.id))
                                  ].slice(0, 5));
                                  runSelectionAction(() => document.execCommand("hiliteColor", false, bc.color));
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 3행: 링크, 취소선, 코드, 수식/표, 더보기 */}
                    <div className="sel-icon-grid">
                      <button
                        type="button"
                        className="sel-icon-btn"
                        title="링크 추가"
                        onClick={() => {
                          const url = window.prompt("연결할 URL을 입력하세요:", "https://");
                          if (url && url.trim()) {
                            runSelectionAction(() => document.execCommand("createLink", false, url.trim()));
                          }
                        }}
                      >
                        <IconUnlink width={14} height={14} />
                      </button>
                      <button
                        type="button"
                        className="sel-icon-btn"
                        title="취소선"
                        style={{ textDecoration: "line-through" }}
                        onClick={() => runSelectionAction(() => document.execCommand("strikeThrough"))}
                      >
                        S
                      </button>
                      <button
                        type="button"
                        className="sel-icon-btn"
                        title="인라인 코드"
                        style={{ fontSize: "12px", fontFamily: "monospace" }}
                        onClick={() =>
                          runSelectionAction((sel) => {
                            const txt = sel?.toString() || "";
                            if (txt) {
                              const safe = txt.replace(/</g, "&lt;").replace(/>/g, "&gt;");
                              document.execCommand("insertHTML", false, `<code>${safe}</code>`);
                            }
                          })
                        }
                      >
                        {"</>"}
                      </button>
                      <button
                        type="button"
                        className="sel-icon-btn"
                        title="표 삽입"
                        onClick={() => {
                          setSelectionMenu(null);
                          insertRichTable();
                        }}
                      >
                        <IconTable width={14} height={14} />
                      </button>
                      <button
                        type="button"
                        className="sel-icon-btn"
                        title="형광펜 강조"
                        onClick={() =>
                          runSelectionAction(() =>
                            document.execCommand("hiliteColor", false, "rgba(255, 226, 102, 0.55)")
                          )
                        }
                      >
                        <IconMoreHorizontal width={14} height={14} />
                      </button>
                    </div>

                    <hr className="sel-divider" />

                    {/* 4행: 댓글 + 이모지 + 메모 */}
                    <div className="sel-row-btn" style={{ justifyContent: "space-between", paddingRight: "4px" }}>
                      <button
                        type="button"
                        className="sel-row-left"
                        style={{ flex: 1, textAlign: "left" }}
                        onClick={() => {
                          setShowCommentBox(true);
                          setCommentInput(`"${selectionMenu.text}" `);
                          setSelectionMenu(null);
                        }}
                      >
                        <IconChat width={14} height={14} />
                        <span>댓글</span>
                      </button>
                      <div style={{ display: "inline-flex", gap: "4px" }}>
                        <button
                          type="button"
                          className="sel-icon-btn"
                          style={{ width: "26px", height: "26px" }}
                          title="이모지 반응"
                          onClick={() =>
                            runSelectionAction((sel) => {
                              const txt = sel?.toString() || "";
                              document.execCommand("insertText", false, `${txt} 👍`);
                            })
                          }
                        >
                          <IconSmile width={14} height={14} />
                        </button>
                        <button
                          type="button"
                          className="sel-icon-btn"
                          style={{ width: "26px", height: "26px" }}
                          title="페이지 댓글 열기"
                          onClick={() => {
                            setShowCommentBox(true);
                            setSelectionMenu(null);
                          }}
                        >
                          <IconFeed width={14} height={14} />
                        </button>
                      </div>
                    </div>

                    <hr className="sel-divider" />

                    {/* 5행: 기술 섹션 (스크롤 가능) */}
                    <div className="sel-skills-header">
                      <span>기술</span>
                      <IconSliders width={12} height={12} />
                    </div>
                    <div className="sel-skills-list">
                      {[
                        {
                          label: "글 다듬기",
                          transform: (t) => `${t.trim()} (문맥을 자연스럽게 다듬었습니다.)`
                        },
                        {
                          label: "교정",
                          transform: (t) => t.replace(/\s+/g, " ").trim()
                        },
                        {
                          label: "설명",
                          transform: (t) => `${t.trim()} — 핵심 의미를 정리한 설명입니다.`
                        },
                        {
                          label: "양식 변경",
                          transform: (t) => `• ${t.trim()}`
                        }
                      ].map((skill) => (
                        <button
                          key={skill.label}
                          type="button"
                          className="sel-row-btn"
                          onClick={() =>
                            runSelectionAction((sel) => {
                              const txt = sel?.toString() || "";
                              if (txt) {
                                document.execCommand("insertText", false, skill.transform(txt));
                                onNotify(`'${skill.label}'을 적용했습니다.`);
                              }
                            })
                          }
                        >
                          <span>{skill.label}</span>
                        </button>
                      ))}
                    </div>

                    <hr className="sel-divider" />

                    {/* 하단: AI로 편집하기 */}
                    <button
                      type="button"
                      className="sel-row-btn"
                      onClick={() => {
                        setSelectionMenu(null);
                        onOpenAi?.();
                      }}
                    >
                      <span className="sel-row-left">
                        <IconSparkles width={14} height={14} />
                        <span>AI로 편집하기</span>
                      </span>
                    </button>
                  </>
                )}
              </div>
            )}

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
        </>
      )}

      {/* 페이지 내부 새 데이터베이스 (첨부1·첨부2 Notion 스타일: 표 + 9종 레이아웃 패널) */}
      {page.inlineDb && (() => {
        const curLayout = page.inlineDb.layout || "table";
        const allRows = page.inlineDb.rows || [];
        const qDb = dbSearchQuery.trim().toLowerCase();
        const rows = allRows
          .filter((r) => !qDb || (r.name || "").toLowerCase().includes(qDb) || (r.tags || "").toLowerCase().includes(qDb))
          .sort((a, b) => {
            if (dbSortBy === "nameAsc") return (a.name || "").localeCompare(b.name || "", "ko");
            if (dbSortBy === "dueAsc") return (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31");
            return 0;
          });
        const cols = page.inlineDb.columns || [];
        const CurLayoutIcon = INLINE_LAYOUT_ICONS[curLayout] || IconTable;
        const nowLocal = new Date();
        const localTodayIso = `${nowLocal.getFullYear()}-${String(nowLocal.getMonth() + 1).padStart(2, "0")}-${String(nowLocal.getDate()).padStart(2, "0")}`;

        const addInlineRow = (extra = {}) => {
          const nextRows = [
            ...allRows,
            { id: `r_${Date.now()}`, name: "", status: "시작 전", dueDate: "", tags: "", body: "", comments: [], values: {}, ...extra }
          ];
          onUpdatePage(page.id, {
            inlineDb: { ...page.inlineDb, rows: nextRows },
            updatedAt: "방금 자동 저장됨"
          });
        };

        const openCreateCalendarModal = (isoDate) => {
          setPeekCommentInput("");
          setCalendarItemModal({
            mode: "create",
            rowId: null,
            icon: "",
            cover: "",
            name: "",
            dueDate: isoDate,
            tags: "",
            body: "",
            comments: [],
            values: {}
          });
        };

        const openEditCalendarModal = (row) => {
          setPeekCommentInput("");
          setCalendarItemModal({
            mode: "edit",
            rowId: row.id,
            icon: row.icon || "",
            cover: row.cover || "",
            name: row.name || "",
            dueDate: row.dueDate || "",
            tags: row.tags || "",
            body: row.body || "",
            comments: Array.isArray(row.comments) ? row.comments : [],
            values: { ...(row.values || {}) }
          });
        };

        const saveCalendarItemModal = (e) => {
          if (e) e.preventDefault();
          if (!calendarItemModal) return;
          const payload = {
            icon: calendarItemModal.icon || "",
            cover: calendarItemModal.cover || "",
            name: calendarItemModal.name.trim() || "새 페이지",
            dueDate: calendarItemModal.dueDate,
            tags: calendarItemModal.tags.trim(),
            body: calendarItemModal.body,
            comments: calendarItemModal.comments,
            values: calendarItemModal.values
          };
          if (calendarItemModal.mode === "edit" && calendarItemModal.rowId) {
            const nextRows = allRows.map((r) =>
              r.id === calendarItemModal.rowId ? { ...r, ...payload } : r
            );
            onUpdatePage(page.id, {
              inlineDb: { ...page.inlineDb, rows: nextRows },
              updatedAt: "방금 자동 저장됨"
            });
            onNotify("항목을 수정했습니다.");
          } else {
            addInlineRow(payload);
            onNotify("새 항목을 추가했습니다.");
          }
          setCalendarItemModal(null);
        };

        const deleteCalendarItemModal = () => {
          if (!calendarItemModal?.rowId) return;
          const nextRows = allRows.filter((r) => r.id !== calendarItemModal.rowId);
          onUpdatePage(page.id, {
            inlineDb: { ...page.inlineDb, rows: nextRows },
            updatedAt: "방금 자동 저장됨"
          });
          setCalendarItemModal(null);
          onNotify("항목을 삭제했습니다.");
        };

        return (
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

            <div className="view-toolbar" style={{ marginBottom: "14px" }}>
              <div className="view-tabs" role="tablist" aria-label="인라인 데이터베이스 보기 방식">
                <button
                  type="button"
                  role="tab"
                  aria-selected={true}
                  className="view-tab active"
                  onClick={() => setIsDbSettingsOpen((v) => !v)}
                >
                  <CurLayoutIcon width={15} height={15} />
                  <span>{INLINE_LAYOUT_LABELS[curLayout] || "표"}</span>
                </button>
                <button
                  type="button"
                  className="view-tab-add"
                  aria-label="레이아웃 선택"
                  title="레이아웃 선택"
                  onClick={() => setIsDbSettingsOpen(true)}
                >
                  <IconPlus width={14} height={14} />
                </button>
              </div>

              <div className="toolbar-actions">
                {curLayout === "calendar" && (
                  <span style={{ fontSize: "12.5px", color: "var(--text-muted)", marginRight: "4px" }}>
                    날짜 없음({rows.filter((r) => !r.dueDate).length})
                  </span>
                )}
                <button
                  type="button"
                  className={`toolbar-icon-btn ${dbSearchQuery ? "active" : ""}`}
                  aria-label="필터"
                  title="필터"
                  onClick={() => setShowDbToolbarControls((v) => !v)}
                >
                  <IconFilter width={15} height={15} />
                </button>
                <button
                  type="button"
                  className={`toolbar-icon-btn ${dbSortBy !== "default" ? "active" : ""}`}
                  aria-label="정렬"
                  title="정렬"
                  onClick={() => setShowDbToolbarControls((v) => !v)}
                >
                  <IconSort width={15} height={15} />
                </button>
                <button
                  type="button"
                  className="toolbar-icon-btn"
                  aria-label="자동화"
                  title="AI 도우미 열기"
                  onClick={() => onOpenAi?.()}
                >
                  <IconZap width={15} height={15} />
                </button>
                <button
                  type="button"
                  className="toolbar-icon-btn"
                  aria-label="링크 복사"
                  title="링크 복사"
                  onClick={async () => {
                    try {
                      await navigator.clipboard?.writeText(window.location.href);
                      onNotify("현재 페이지 링크를 복사했습니다.");
                    } catch {
                      onNotify("링크 복사가 제한된 환경입니다.");
                    }
                  }}
                >
                  <IconUnlink width={15} height={15} />
                </button>
                <button
                  type="button"
                  className={`toolbar-icon-btn ${dbSearchQuery ? "active" : ""}`}
                  aria-label="검색"
                  title="검색"
                  onClick={() => setShowDbToolbarControls((v) => !v)}
                >
                  <IconSearch width={15} height={15} />
                </button>
                <button
                  type="button"
                  className="toolbar-icon-btn"
                  aria-label="레이아웃 설정"
                  title="레이아웃 설정"
                  onClick={() => setIsDbSettingsOpen((v) => !v)}
                >
                  <IconSliders width={15} height={15} />
                </button>
                <button
                  type="button"
                  className="btn-primary btn-new"
                  onClick={() => {
                    if (curLayout === "table") addInlineRow();
                    else openCreateCalendarModal(curLayout === "calendar" ? localTodayIso : "");
                  }}
                >
                  <span>새로 만들기</span>
                  <IconChevronDown width={12} height={12} />
                </button>
                <button
                  type="button"
                  className="toolbar-icon-btn"
                  style={{ color: "#d92d20" }}
                  title="데이터베이스 제거"
                  onClick={() => onUpdatePage(page.id, { inlineDb: null, updatedAt: "방금 자동 저장됨" })}
                >
                  <IconTrash width={15} height={15} />
                </button>
              </div>
            </div>

            {showDbToolbarControls && (
              <div className="toolbar-filter-bar" style={{ marginTop: "-6px" }}>
                <input
                  type="search"
                  className="control-input"
                  placeholder="항목 이름, 태그 검색..."
                  aria-label="인라인 데이터베이스 검색"
                  value={dbSearchQuery}
                  onChange={(e) => setDbSearchQuery(e.target.value)}
                />
                <select
                  className="control-select"
                  aria-label="인라인 데이터베이스 정렬"
                  value={dbSortBy}
                  onChange={(e) => setDbSortBy(e.target.value)}
                >
                  <option value="default">정렬: 기본</option>
                  <option value="nameAsc">이름 가나다순</option>
                  <option value="dueAsc">날짜 빠른 순</option>
                </select>
              </div>
            )}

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

            {/* 1. 표 뷰 (첨부1 스타일) */}
            {curLayout === "table" && (
              <>
                <div className="table-scroll-wrap">
                  <table className="notion-table" style={{ minWidth: "480px" }}>
                    <thead>
                      <tr>
                        <th style={{ width: cols.length ? "38%" : "42%" }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                            <span style={{ fontFamily: "serif", fontSize: "14px", fontWeight: 400, color: "var(--text-muted)" }}>Aa</span>
                            <span>Name</span>
                          </span>
                        </th>
                        {cols.map((col) => (
                          <th key={col.id}>{col.name}</th>
                        ))}
                        <th>
                          <button
                            type="button"
                            className="add-prop-btn"
                            onClick={() => setShowAddProp((v) => !v)}
                          >
                            <IconPlus width={13} height={13} />
                            <span>속성 추가</span>
                          </button>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              {dbShowPageIcon && row.name && <span aria-hidden="true">📄</span>}
                              <input
                                type="text"
                                className="control-input"
                                style={{
                                  border: "none",
                                  background: "transparent",
                                  width: "100%",
                                  padding: "0",
                                  minHeight: "34px",
                                  whiteSpace: dbWrapTitle ? "normal" : "nowrap"
                                }}
                                placeholder=""
                                value={row.name}
                                onChange={(e) => {
                                  const nextRows = allRows.map((r) =>
                                    r.id === row.id ? { ...r, name: e.target.value } : r
                                  );
                                  onUpdatePage(page.id, {
                                    inlineDb: { ...page.inlineDb, rows: nextRows },
                                    updatedAt: "방금 자동 저장됨"
                                  });
                                }}
                              />
                            </div>
                          </td>
                          {cols.map((col) => (
                            <td key={col.id}>
                              <input
                                type="text"
                                className="control-input"
                                style={{ border: "none", background: "transparent", width: "100%", padding: "0", minHeight: "34px" }}
                                value={(row.values && row.values[col.id]) ?? (col.id === "col_note" ? row.note || "" : "")}
                                onChange={(e) => {
                                  const nextRows = allRows.map((r) =>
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
                <div style={{ paddingTop: "4px" }}>
                  <button type="button" className="add-page-btn" onClick={() => addInlineRow()}>
                    <IconPlus width={13} height={13} />
                    <span>새 페이지</span>
                  </button>
                </div>
              </>
            )}

            {/* 2. 캘린더 뷰 (첨부2 스타일) */}
            {curLayout === "calendar" && (() => {
              const year = dbCalMonth.getFullYear();
              const month = dbCalMonth.getMonth();
              const rawDay = new Date(year, month, 1).getDay();
              const firstDayOfWeek = rawDay === 0 ? 6 : rawDay - 1;
              const daysInMonth = new Date(year, month + 1, 0).getDate();
              const prevMonthDays = new Date(year, month, 0).getDate();
              const todayIso = localTodayIso;

              const weekdayLabels = dbShowWeekends
                ? ["월", "화", "수", "목", "금", "토", "일"]
                : ["월", "화", "수", "목", "금"];
              const totalCols = weekdayLabels.length;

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
              const weekFilteredCells = dbShowWeekends
                ? cells
                : cells.filter((c) => c.date.getDay() !== 0 && c.date.getDay() !== 6);
              // '주' 단위 선택 시 오늘이 포함된 주(없으면 첫 주)만 표시
              const displayCells = (() => {
                if (dbCalUnit !== "주") return weekFilteredCells;
                const todayIdx = weekFilteredCells.findIndex((c) => c.iso === todayIso);
                const weekIdx = todayIdx >= 0 ? Math.floor(todayIdx / totalCols) : 0;
                return weekFilteredCells.slice(weekIdx * totalCols, (weekIdx + 1) * totalCols);
              })();

              return (
                <div className="calendar-wrap">
                  <div className="calendar-header">
                    <h2 className="calendar-title">{year}년 {month + 1}월</h2>
                    <div className="calendar-nav">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="이전 달"
                        onClick={() => setDbCalMonth(new Date(year, month - 1, 1))}
                      >
                        <IconChevronLeft />
                      </button>
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => {
                          const now = new Date();
                          setDbCalMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                        }}
                      >
                        오늘
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="다음 달"
                        onClick={() => setDbCalMonth(new Date(year, month + 1, 1))}
                      >
                        <IconChevronRight />
                      </button>
                    </div>
                  </div>
                  <div className="calendar-weekdays" style={{ gridTemplateColumns: `repeat(${totalCols}, minmax(0, 1fr))` }}>
                    {weekdayLabels.map((w) => (
                      <div key={w} className="calendar-weekday">{w}</div>
                    ))}
                  </div>
                  <div className="calendar-grid" data-cols={totalCols} style={{ gridTemplateColumns: `repeat(${totalCols}, minmax(0, 1fr))` }}>
                    {displayCells.map((cell) => {
                      const dayRows = rows.filter((r) => r.dueDate === cell.iso);
                      return (
                        <div
                          key={cell.iso}
                          className={`calendar-cell ${cell.otherMonth ? "other-month" : ""} ${cell.iso === todayIso ? "today" : ""}`}
                          onClick={() => openCreateCalendarModal(cell.iso)}
                          role="button"
                          tabIndex={0}
                        >
                          <div className="calendar-cell-top">
                            <button
                              type="button"
                              className="calendar-add-btn"
                              title="항목 추가"
                              aria-label={`${cell.iso} 항목 추가`}
                              onClick={(e) => {
                                e.stopPropagation();
                                openCreateCalendarModal(cell.iso);
                              }}
                            >
                              <IconPlus width={13} height={13} />
                            </button>
                            <span className="calendar-day-num">
                              {cell.date.getDate() === 1 && cell.otherMonth
                                ? `${cell.date.getMonth() + 1}월 1일`
                                : cell.date.getDate()}
                            </span>
                          </div>
                          {dayRows.map((r) => (
                            <button
                              key={r.id}
                              type="button"
                              className="calendar-task-chip status-doing"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditCalendarModal(r);
                              }}
                              title={r.name || "새 페이지"}
                            >
                              {(r.icon || dbShowPageIcon) && <span aria-hidden="true">{r.icon || "📄"} </span>}
                              <span>{r.name || "새 페이지"}</span>
                            </button>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* 3. 보드 뷰 */}
            {curLayout === "board" && (
              <div className="board-grid">
                {["시작 전", "진행 중", "완료"].map((st) => (
                  <div key={st} className="board-column">
                    <strong style={{ fontSize: "13.5px" }}>{st}</strong>
                    {rows.filter((r) => (r.status || "시작 전") === st).map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        className="board-card"
                        onClick={() => openEditCalendarModal(r)}
                      >
                        <div className="board-card-title">{r.name || "제목 없음"}</div>
                      </button>
                    ))}
                    <button type="button" className="add-page-btn" onClick={() => addInlineRow({ status: st })}>
                      <IconPlus width={13} height={13} />
                      <span>새 페이지</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 4. 리스트 뷰 */}
            {curLayout === "list" && (
              <div className="list-view-wrap">
                {rows.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className="list-row"
                    onClick={() => openEditCalendarModal(r)}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 550 }}>
                      {dbShowPageIcon && <span aria-hidden="true">📄</span>}
                      <span>{r.name || "제목 없음"}</span>
                    </span>
                    <span className="status-pill status-todo">{r.status || "시작 전"}</span>
                  </button>
                ))}
                <button type="button" className="add-page-btn" onClick={() => openCreateCalendarModal("")}>
                  <IconPlus width={13} height={13} />
                  <span>새 페이지</span>
                </button>
              </div>
            )}

            {/* 5. 타임라인 뷰 */}
            {curLayout === "timeline" && (
              <div className="timeline-wrap">
                {rows.map((r, idx) => (
                  <div key={r.id} className="timeline-row">
                    <div className="timeline-label">{r.name || `페이지 ${idx + 1}`}</div>
                    <div className="timeline-track">
                      <button
                        type="button"
                        className="timeline-bar status-doing"
                        style={{ marginLeft: `${Math.min(60, idx * 14)}%` }}
                        onClick={() => openEditCalendarModal(r)}
                      >
                        {r.status || "시작 전"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 6. 갤러리 뷰 */}
            {curLayout === "gallery" && (
              <div className="gallery-grid">
                {rows.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className="gallery-card"
                    onClick={() => openEditCalendarModal(r)}
                  >
                    <div className="gallery-cover"><span>{r.status || "시작 전"}</span></div>
                    <div className="gallery-body">
                      <strong>{r.name || "제목 없음"}</strong>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* 7. 차트 뷰 */}
            {curLayout === "chart" && (() => {
              const counts = ["시작 전", "진행 중", "완료"].map((st) => ({
                label: st,
                count: rows.filter((r) => (r.status || "시작 전") === st).length
              }));
              const max = Math.max(1, ...counts.map((c) => c.count));
              return (
                <div className="card-box">
                  <strong style={{ fontSize: "15px" }}>상태별 분포 (총 {rows.length}건)</strong>
                  <div className="chart-bars">
                    {counts.map((c) => (
                      <div key={c.label} className="chart-bar-row">
                        <span className="chart-bar-label">{c.label}</span>
                        <div className="chart-bar-track">
                          <div className="chart-bar-fill status-doing" style={{ width: `${Math.round((c.count / max) * 100)}%` }} />
                        </div>
                        <span className="chart-bar-num">{c.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* 8. 피드 뷰 */}
            {curLayout === "feed" && (
              <div className="feed-list">
                {rows.map((r) => (
                  <div key={r.id} className="feed-card" onClick={() => openEditCalendarModal(r)}>
                    <div className="feed-card-head">
                      <strong>{r.name || "제목 없음"}</strong>
                      <span className="status-pill status-todo">{r.status || "시작 전"}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 9. 지도 뷰 */}
            {curLayout === "map" && (
              <div className="map-view-wrap">
                <div className="map-canvas">
                  <div className="map-grid-bg" aria-hidden="true" />
                  {rows.map((r, idx) => (
                    <button
                      key={r.id}
                      type="button"
                      className="map-pin"
                      style={{ left: `${20 + ((idx * 25) % 60)}%`, top: `${25 + ((idx * 30) % 50)}%` }}
                      onClick={() => openEditCalendarModal(r)}
                    >
                      <span className="map-pin-dot" aria-hidden="true" />
                      <span>{r.name || `항목 ${idx + 1}`}</span>
                    </button>
                  ))}
                </div>
                <div className="map-sidebar-list">
                  {rows.map((r, idx) => (
                    <button
                      key={r.id}
                      type="button"
                      className="list-row"
                      onClick={() => openEditCalendarModal(r)}
                    >
                      <strong>{r.name || `항목 ${idx + 1}`}</strong>
                      <span style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>{r.status || "시작 전"}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 인라인 DB 레이아웃 선택 패널 (첨부2 스타일) */}
            {isDbSettingsOpen && (
              <aside className="settings-drawer" role="dialog" aria-label="레이아웃">
                <div className="modal-header">
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ minWidth: "32px", minHeight: "32px" }}
                      onClick={() => setIsDbSettingsOpen(false)}
                      aria-label="뒤로"
                    >
                      <IconChevronLeft width={14} height={14} />
                    </button>
                    <h2 style={{ fontSize: "16px", margin: 0 }}>레이아웃</h2>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ minWidth: "32px", minHeight: "32px" }}
                    onClick={() => setIsDbSettingsOpen(false)}
                    aria-label="닫기"
                  >
                    <IconClose width={14} height={14} />
                  </button>
                </div>

                <div className="layout-icon-grid">
                  {Object.entries(INLINE_LAYOUT_LABELS).map(([id, label]) => {
                    const LayoutIcon = INLINE_LAYOUT_ICONS[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`layout-icon-item ${curLayout === id ? "selected" : ""}`}
                        onClick={() => insertInlineDb(id)}
                      >
                        <span className="layout-icon-box">
                          <LayoutIcon width={20} height={20} />
                        </span>
                        <span className="layout-icon-label">{label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="layout-settings-list">
                  <div className="layout-setting-row">
                    <span>페이지 아이콘 표시</span>
                    <label className="toggle-switch">
                      <input type="checkbox" checked={dbShowPageIcon} onChange={() => setDbShowPageIcon((v) => !v)} />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                  <div className="layout-setting-row">
                    <span>페이지 제목 줄바꿈</span>
                    <label className="toggle-switch">
                      <input type="checkbox" checked={dbWrapTitle} onChange={() => setDbWrapTitle((v) => !v)} />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                  {curLayout === "calendar" && (
                    <>
                      <button
                        type="button"
                        className="layout-setting-row clickable"
                        onClick={() => {
                          const opts = ["날짜", "마감일", "생성일"];
                          setDbCalDateField(opts[(opts.indexOf(dbCalDateField) + 1) % opts.length]);
                        }}
                      >
                        <span>캘린더 표시 기준</span>
                        <span className="layout-setting-value">{dbCalDateField} ›</span>
                      </button>
                      <button
                        type="button"
                        className="layout-setting-row clickable"
                        onClick={() => setDbCalUnit((v) => (v === "월" ? "주" : "월"))}
                      >
                        <span>캘린더 표시 단위</span>
                        <span className="layout-setting-value">{dbCalUnit} ›</span>
                      </button>
                      <div className="layout-setting-row">
                        <span>주말 표시</span>
                        <label className="toggle-switch">
                          <input type="checkbox" checked={dbShowWeekends} onChange={() => setDbShowWeekends((v) => !v)} />
                          <span className="toggle-slider" />
                        </label>
                      </div>
                    </>
                  )}
                  <button
                    type="button"
                    className="layout-setting-row clickable"
                    onClick={() => {
                      const opts = ["중앙에서 보기", "측면에서 보기", "전체 페이지"];
                      setDbPageViewMode(opts[(opts.indexOf(dbPageViewMode) + 1) % opts.length]);
                    }}
                  >
                    <span>페이지 보기 선택</span>
                    <span className="layout-setting-value">{dbPageViewMode} ›</span>
                  </button>
                </div>
              </aside>
            )}

            {/* 달력 '+' 또는 항목 클릭 시 열리는 Notion 스타일 센터 피크 모달 (첨부2) */}
            {calendarItemModal && (
              <div
                className="notion-peek-backdrop"
                role="dialog"
                aria-modal="true"
                aria-label="달력 항목 편집"
                onClick={() => {
                  if (
                    calendarItemModal.mode === "create" &&
                    !calendarItemModal.name.trim() &&
                    !calendarItemModal.body.trim() &&
                    !calendarItemModal.tags.trim()
                  ) {
                    setCalendarItemModal(null);
                  } else {
                    saveCalendarItemModal();
                  }
                }}
              >
                <form
                  className="notion-peek-modal"
                  onClick={(e) => e.stopPropagation()}
                  onSubmit={saveCalendarItemModal}
                >
                  <div className="notion-peek-topbar">
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <button
                        type="button"
                        className="toolbar-icon-btn"
                        title="닫기"
                        onClick={() => setCalendarItemModal(null)}
                      >
                        <IconClose width={14} height={14} />
                      </button>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      {calendarItemModal.mode === "edit" && (
                        <button
                          type="button"
                          className="btn-danger"
                          style={{ minHeight: "34px", padding: "0 10px", fontSize: "13px" }}
                          onClick={deleteCalendarItemModal}
                        >
                          삭제
                        </button>
                      )}
                      <button
                        type="submit"
                        className="btn-primary"
                        style={{ minHeight: "34px", padding: "0 14px", fontSize: "13.5px" }}
                      >
                        저장
                      </button>
                    </div>
                  </div>

                  <div className="notion-peek-body">
                    {calendarItemModal.cover && (
                      <div className="page-cover" style={{ background: calendarItemModal.cover, height: "96px", marginBottom: "4px" }}>
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ background: "rgba(255,255,255,0.85)", color: "#222", minHeight: "32px", fontSize: "12.5px" }}
                          onClick={() => setCalendarItemModal((m) => ({ ...m, cover: "" }))}
                        >
                          커버 제거
                        </button>
                      </div>
                    )}

                    <div className="editor-meta-actions" style={{ marginBottom: 0 }}>
                      <button
                        type="button"
                        className="editor-chip-btn"
                        style={{ minHeight: "32px", fontSize: "13px" }}
                        onClick={() => {
                          const idx = ICON_PRESETS.indexOf(calendarItemModal.icon);
                          const nextIcon = ICON_PRESETS[(idx + 1) % ICON_PRESETS.length];
                          setCalendarItemModal((m) => ({ ...m, icon: nextIcon }));
                        }}
                      >
                        <IconSmile width={14} height={14} />
                        <span>{calendarItemModal.icon ? "아이콘 변경" : "아이콘 추가"}</span>
                      </button>
                      <button
                        type="button"
                        className="editor-chip-btn"
                        style={{ minHeight: "32px", fontSize: "13px" }}
                        onClick={() => {
                          const idx = COVER_PRESETS.findIndex((c) => c.css === calendarItemModal.cover);
                          const nextCover = COVER_PRESETS[(idx + 1) % COVER_PRESETS.length].css;
                          setCalendarItemModal((m) => ({ ...m, cover: nextCover }));
                        }}
                      >
                        <IconImage width={14} height={14} />
                        <span>{calendarItemModal.cover ? "커버 변경" : "커버 추가"}</span>
                      </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      {calendarItemModal.icon && <span style={{ fontSize: "30px" }}>{calendarItemModal.icon}</span>}
                      <input
                        type="text"
                        className="notion-peek-title"
                        autoFocus
                        placeholder="새 페이지"
                        value={calendarItemModal.name}
                        onChange={(e) =>
                          setCalendarItemModal((m) => ({ ...m, name: e.target.value }))
                        }
                      />
                    </div>

                    <div className="notion-peek-props">
                      <div className="notion-peek-prop-row">
                        <span className="notion-peek-prop-label">
                          <IconCalendar width={14} height={14} />
                          <span>날짜</span>
                        </span>
                        <input
                          type="date"
                          className="notion-peek-prop-input"
                          value={calendarItemModal.dueDate}
                          onChange={(e) =>
                            setCalendarItemModal((m) => ({ ...m, dueDate: e.target.value }))
                          }
                        />
                      </div>

                      <div className="notion-peek-prop-row">
                        <span className="notion-peek-prop-label">
                          <IconList width={14} height={14} />
                          <span>태그</span>
                        </span>
                        <input
                          type="text"
                          className="notion-peek-prop-input"
                          placeholder="비어 있음"
                          value={calendarItemModal.tags}
                          onChange={(e) =>
                            setCalendarItemModal((m) => ({ ...m, tags: e.target.value }))
                          }
                        />
                      </div>

                      {cols.map((col) => (
                        <div key={col.id} className="notion-peek-prop-row">
                          <span className="notion-peek-prop-label">
                            <span>{col.name}</span>
                          </span>
                          <input
                            type="text"
                            className="notion-peek-prop-input"
                            placeholder="비어 있음"
                            value={(calendarItemModal.values && calendarItemModal.values[col.id]) || ""}
                            onChange={(e) =>
                              setCalendarItemModal((m) => ({
                                ...m,
                                values: { ...(m.values || {}), [col.id]: e.target.value }
                              }))
                            }
                          />
                        </div>
                      ))}

                      <div>
                        <button
                          type="button"
                          className="add-prop-btn"
                          onClick={() => {
                            const colName = window.prompt("추가할 속성 이름:");
                            if (colName && colName.trim()) {
                              const newCol = { id: `col_${Date.now()}`, name: colName.trim() };
                              onUpdatePage(page.id, {
                                inlineDb: { ...page.inlineDb, columns: [...cols, newCol] },
                                updatedAt: "방금 자동 저장됨"
                              });
                            }
                          }}
                        >
                          <IconPlus width={13} height={13} />
                          <span>속성 추가</span>
                        </button>
                      </div>
                    </div>

                    <div className="notion-peek-comments">
                      <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)" }}>토론</span>
                      {(calendarItemModal.comments || []).map((c) => (
                        <div key={c.id} style={{ fontSize: "13.5px", display: "flex", gap: "8px", alignItems: "center" }}>
                          <span className="assignee-avatar" style={{ width: "22px", height: "22px", fontSize: "11px" }}>영</span>
                          <span><strong>{c.author}</strong> {c.text}</span>
                        </div>
                      ))}
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span className="assignee-avatar" style={{ width: "24px", height: "24px", fontSize: "11px" }}>영</span>
                        <input
                          type="text"
                          className="notion-peek-prop-input"
                          placeholder="댓글 추가 (Enter로 등록)"
                          value={peekCommentInput}
                          onChange={(e) => setPeekCommentInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && peekCommentInput.trim()) {
                              e.preventDefault();
                              const nextC = {
                                id: `pc_${Date.now()}`,
                                author: "영호 노",
                                text: peekCommentInput.trim()
                              };
                              setCalendarItemModal((m) => ({
                                ...m,
                                comments: [...(m.comments || []), nextC]
                              }));
                              setPeekCommentInput("");
                            }
                          }}
                        />
                      </div>
                    </div>

                    <textarea
                      className="notion-peek-editor"
                      placeholder="'Enter' 키를 눌러 빈 페이지에 입력을 시작하거나 내용을 작성하세요."
                      value={calendarItemModal.body}
                      onChange={(e) =>
                        setCalendarItemModal((m) => ({ ...m, body: e.target.value }))
                      }
                    />
                  </div>
                </form>
              </div>
            )}
          </div>
        );
      })()}

      {!page.inlineDb && (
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
                {Object.entries(INLINE_LAYOUT_LABELS).map(([id, label]) => {
                  const LayoutIcon = INLINE_LAYOUT_ICONS[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      role="menuitem"
                      className="slash-item"
                      onClick={() => insertInlineDb(id)}
                    >
                      <LayoutIcon width={15} height={15} />
                      <span>{label}</span>
                    </button>
                  );
                })}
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
      )}
    </section>
  );
}
