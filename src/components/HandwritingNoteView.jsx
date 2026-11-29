import React, { useEffect, useRef, useState } from "react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconDownload,
  IconEdit,
  IconPenTool,
  IconPlus,
  IconRotateCcw,
  IconTrash
} from "./Icons";

const PEN_COLORS = [
  { id: "black", label: "검정", color: "#1d1d1f" },
  { id: "blue", label: "파랑", color: "#0071e3" },
  { id: "red", label: "빨강", color: "#d92d20" },
  { id: "green", label: "초록", color: "#248a3d" },
  { id: "highlighter", label: "형광펜", color: "rgba(255, 226, 102, 0.48)", isHighlighter: true }
];

const PEN_WIDTHS = [
  { id: "thin", label: "얇게", width: 2 },
  { id: "normal", label: "보통", width: 4 },
  { id: "thick", label: "굵게", width: 8 }
];

const PAPER_STYLES = [
  { id: "blank", label: "백지" },
  { id: "lined", label: "줄노트" },
  { id: "grid", label: "모눈종이" }
];

/**
 * [설계 의도]
 * 갤럭시 탭·폴드의 S-Pen 필압(PointerEvent.pressure)과 고주사율(getCoalescedEvents)을
 * 지원하는 필기 메모장이다. 손바닥 오작동을 막는 'S-Pen 전용' 토글과
 * 로컬/클라우드 영구 저장, 이미지 다운로드, Notion 페이지 내보내기를 제공한다.
 */
export default function HandwritingNoteView({
  notes = [],
  onSaveNote,
  onDeleteNote,
  onExportToPage,
  onNotify
}) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const undoStackRef = useRef([]);

  const [activeNoteId, setActiveNoteId] = useState(() => notes[0]?.id || null);
  const [title, setTitle] = useState(() => notes[0]?.title || "새 필기 메모");
  const [penColor, setPenColor] = useState(PEN_COLORS[0]);
  const [penWidth, setPenWidth] = useState(4);
  const [isEraser, setIsEraser] = useState(false);
  const [paperStyle, setPaperStyle] = useState(() => notes[0]?.paperStyle || "lined");
  const [penOnlyMode, setPenOnlyMode] = useState(false);
  // 다중 페이지 상태: 기존 단일 dataUrl 노트도 1페이지 배열로 호환 처리한다.
  const [pageImages, setPageImages] = useState(() => {
    const first = notes[0];
    if (Array.isArray(first?.pages) && first.pages.length > 0) return first.pages;
    return [first?.dataUrl || ""];
  });
  const [currentPageIdx, setCurrentPageIdx] = useState(0);
  const pageImagesRef = useRef(pageImages);
  pageImagesRef.current = pageImages;

  // 고해상도 캔버스 초기화 및 선택된 노트 이미지 복원
  const initCanvasFromDataUrl = (dataUrl) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(300, Math.round(rect.width * dpr));
    const targetH = Math.max(380, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    undoStackRef.current = [];

    if (dataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      };
      img.src = dataUrl;
    }
  };

  useEffect(() => {
    const found = notes.find((n) => n.id === activeNoteId);
    const initialPages =
      Array.isArray(found?.pages) && found.pages.length > 0
        ? found.pages
        : [found?.dataUrl || ""];
    setPageImages(initialPages);
    pageImagesRef.current = initialPages;
    setCurrentPageIdx(0);
    initCanvasFromDataUrl(initialPages[0] || "");
    if (found) {
      setTitle(found.title || "새 필기 메모");
      setPaperStyle(found.paperStyle || "lined");
    }
  }, [activeNoteId]);

  // 페이지 전환·추가·저장 전에 현재 캔버스 내용을 해당 페이지 슬롯에 반영한다.
  const commitCurrentCanvasToPages = () => {
    const canvas = canvasRef.current;
    const nextPages = [...pageImagesRef.current];
    if (canvas) {
      nextPages[currentPageIdx] = canvas.toDataURL("image/png");
    }
    setPageImages(nextPages);
    pageImagesRef.current = nextPages;
    return nextPages;
  };

  const handleGoToPage = (targetIdx) => {
    const committed = commitCurrentCanvasToPages();
    if (targetIdx < 0 || targetIdx >= committed.length || targetIdx === currentPageIdx) return;
    setCurrentPageIdx(targetIdx);
    initCanvasFromDataUrl(committed[targetIdx] || "");
  };

  const handleAddPage = () => {
    const committed = commitCurrentCanvasToPages();
    const nextPages = [...committed, ""];
    const newIdx = nextPages.length - 1;
    setPageImages(nextPages);
    pageImagesRef.current = nextPages;
    setCurrentPageIdx(newIdx);
    initCanvasFromDataUrl("");
    onNotify?.(`${nextPages.length}페이지를 추가했습니다.`);
  };

  const handleDeleteCurrentPage = () => {
    const committed = commitCurrentCanvasToPages();
    if (committed.length <= 1) {
      onNotify?.("최소 1페이지는 유지되어야 합니다.");
      return;
    }
    const nextPages = committed.filter((_, idx) => idx !== currentPageIdx);
    const nextIdx = Math.min(currentPageIdx, nextPages.length - 1);
    setPageImages(nextPages);
    pageImagesRef.current = nextPages;
    setCurrentPageIdx(nextIdx);
    initCanvasFromDataUrl(nextPages[nextIdx] || "");
    onNotify?.(`${currentPageIdx + 1}페이지를 삭제했습니다.`);
  };

  const pushUndoSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const snap = canvas.toDataURL("image/png");
      undoStackRef.current = [...undoStackRef.current.slice(-24), snap];
    } catch {
      // 캔버스 스냅샷 실패 시 무시
    }
  };

  const handleUndo = () => {
    const prevSnap = undoStackRef.current.pop();
    if (!prevSnap) {
      onNotify?.("더 이상 되돌릴 필기 내역이 없습니다.");
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.drawImage(img, 0, 0, rect.width, rect.height);
    };
    img.src = prevSnap;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    pushUndoSnapshot();
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, rect.width, rect.height);
    onNotify?.("캔버스를 비웠습니다.");
  };

  const getLocalPoint = (ev) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top,
      pressure: ev.pointerType === "pen" && ev.pressure > 0 ? ev.pressure : 0.5
    };
  };

  const drawSegment = (p1, p2) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (isEraser) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
      ctx.lineWidth = Math.max(14, penWidth * 4);
    } else if (penColor.isHighlighter) {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = penColor.color;
      ctx.lineWidth = Math.max(16, penWidth * 3.5);
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = penColor.color;
      // S-Pen 필압(0~1)에 따라 선 굵기를 자연스럽게 변화시킨다.
      const pressureFactor = 0.65 + p2.pressure * 0.85;
      ctx.lineWidth = Math.max(1, penWidth * pressureFactor);
    }

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.restore();
  };

  const handlePointerDown = (e) => {
    if (penOnlyMode && e.pointerType !== "pen") return;
    e.preventDefault();
    canvasRef.current?.setPointerCapture?.(e.pointerId);
    pushUndoSnapshot();
    isDrawingRef.current = true;
    const pt = getLocalPoint(e);
    lastPointRef.current = pt;
    drawSegment(pt, { ...pt, x: pt.x + 0.1, y: pt.y + 0.1 });
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current) return;
    if (penOnlyMode && e.pointerType !== "pen") return;
    e.preventDefault();
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of events) {
      const pt = getLocalPoint(ev);
      if (lastPointRef.current) {
        drawSegment(lastPointRef.current, pt);
      }
      lastPointRef.current = pt;
    }
  };

  const handlePointerUp = (e) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    try {
      canvasRef.current?.releasePointerCapture?.(e.pointerId);
    } catch {
      // 캡처 해제 실패 시 무시
    }
  };

  // 투명 캔버스와 흰색 배경을 합성해 깔끔한 PNG DataURL을 만든다.
  const exportCompositeDataUrl = () => {
    const canvas = canvasRef.current;
    if (!canvas) return "";
    const out = document.createElement("canvas");
    out.width = canvas.width;
    out.height = canvas.height;
    const ctx = out.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, 0, 0);
    return out.toDataURL("image/png");
  };

  // 전체 페이지를 흰색 배경과 합성해 Notion 페이지 내보내기용 이미지 배열을 만든다.
  const exportAllCompositePages = async () => {
    const committed = commitCurrentCanvasToPages();
    const canvas = canvasRef.current;
    const w = canvas?.width || 800;
    const h = canvas?.height || 600;

    const results = await Promise.all(
      committed.map(
        (rawUrl) =>
          new Promise((resolve) => {
            const out = document.createElement("canvas");
            out.width = w;
            out.height = h;
            const ctx = out.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
            if (!rawUrl) {
              resolve(out.toDataURL("image/png"));
              return;
            }
            const img = new Image();
            img.onload = () => {
              ctx.drawImage(img, 0, 0, w, h);
              resolve(out.toDataURL("image/png"));
            };
            img.onerror = () => resolve(out.toDataURL("image/png"));
            img.src = rawUrl;
          })
      )
    );
    return results;
  };

  const handleSave = () => {
    const committed = commitCurrentCanvasToPages();
    const savedId = onSaveNote({
      id: activeNoteId,
      title: title.trim() || "새 필기 메모",
      paperStyle,
      pages: committed,
      dataUrl: committed[0] || ""
    });
    if (savedId) setActiveNoteId(savedId);
    onNotify?.(`필기 메모(${committed.length}페이지)를 저장했습니다.`);
  };

  const handleNewNote = () => {
    setActiveNoteId(null);
    setTitle("새 필기 메모");
    setPageImages([""]);
    pageImagesRef.current = [""];
    setCurrentPageIdx(0);
    initCanvasFromDataUrl("");
  };

  const handleDownloadPng = () => {
    const url = exportCompositeDataUrl();
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(title || "handwriting").trim()}.png`;
    a.click();
    onNotify?.("필기 메모를 PNG 이미지로 저장했습니다.");
  };

  return (
    <section className="handwriting-shell">
      <div className="page-title-row" style={{ justifyContent: "space-between", flexWrap: "wrap", marginBottom: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1, minWidth: "200px" }}>
          <span className="page-icon" aria-hidden="true">
            <IconPenTool width={20} height={20} />
          </span>
          <input
            type="text"
            className="control-input"
            style={{ fontWeight: 700, fontSize: "18px", border: "none", background: "transparent", padding: "0 4px" }}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="필기 메모 제목"
            aria-label="필기 메모 제목"
          />
        </div>
        <div className="hw-header-actions">
          <button type="button" className="btn-ghost hw-compact-btn" onClick={handleNewNote}>
            <IconPlus width={14} height={14} />
            <span>새 메모</span>
          </button>
          <button type="button" className="btn-primary hw-compact-btn" onClick={handleSave}>
            <span>필기 저장</span>
          </button>
        </div>
      </div>

      {/* S-Pen · 터치 필기 도구 모음 */}
      <div className="handwriting-toolbar" role="toolbar" aria-label="필기 도구">
        <div className="hw-tool-group">
          {PEN_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`hw-color-btn ${!isEraser && penColor.id === c.id ? "active" : ""}`}
              title={c.label}
              aria-label={c.label}
              style={{ background: c.color }}
              onClick={() => {
                setIsEraser(false);
                setPenColor(c);
              }}
            />
          ))}
          <button
            type="button"
            className={`format-btn ${isEraser ? "hw-btn-active" : ""}`}
            onClick={() => setIsEraser((v) => !v)}
            title="지우개"
          >
            지우개
          </button>
        </div>

        <div className="hw-tool-group">
          {PEN_WIDTHS.map((w) => (
            <button
              key={w.id}
              type="button"
              className={`format-btn ${penWidth === w.width ? "hw-btn-active" : ""}`}
              onClick={() => setPenWidth(w.width)}
            >
              {w.label}
            </button>
          ))}
        </div>

        <div className="hw-tool-group">
          {PAPER_STYLES.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`format-btn ${paperStyle === p.id ? "hw-btn-active" : ""}`}
              onClick={() => setPaperStyle(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="hw-tool-group">
          <button
            type="button"
            className={`format-btn ${penOnlyMode ? "hw-btn-active" : ""}`}
            onClick={() => {
              const next = !penOnlyMode;
              setPenOnlyMode(next);
              onNotify?.(next ? "S-Pen 전용 모드 (손 터치 무시)를 켰습니다." : "펜과 손가락 터치 모두 필기됩니다.");
            }}
            title="갤럭시 탭·폴드에서 손바닥 닿음 방지"
          >
            {penOnlyMode ? "✒️ S-Pen 전용" : "✋ 펜+터치"}
          </button>
          <button type="button" className="format-btn" onClick={handleUndo} title="실행 취소">
            <IconRotateCcw width={15} height={15} />
          </button>
          <button type="button" className="format-btn" onClick={handleClear} title="전체 지우기">
            <IconTrash width={15} height={15} />
          </button>
          <button type="button" className="format-btn" onClick={handleDownloadPng} title="PNG 다운로드">
            <IconDownload width={15} height={15} />
          </button>
          <button
            type="button"
            className="format-btn"
            onClick={async () => {
              try {
                const pagesUrls = await exportAllCompositePages();
                if (pagesUrls.length > 0) {
                  onExportToPage?.(title.trim() || "필기 메모", pagesUrls);
                }
              } catch (err) {
                console.error("페이지 내보내기 실패:", err);
                onNotify?.("페이지 내보내기 중 오류가 발생했습니다.");
              }
            }}
            title="Notion 페이지로 저장"
          >
            <IconEdit width={15} height={15} />
            <span style={{ marginLeft: "4px" }}>페이지화</span>
          </button>
        </div>
      </div>

      {/* 다중 페이지 이동 및 추가 바 (1페이지 / 2페이지 ...) */}
      <div className="hw-page-bar" role="navigation" aria-label="필기 페이지 이동">
        <div className="hw-page-nav-group">
          <button
            type="button"
            className="hw-page-btn"
            onClick={() => handleGoToPage(currentPageIdx - 1)}
            disabled={currentPageIdx === 0}
            aria-label="이전 페이지"
          >
            <IconChevronLeft width={16} height={16} />
            <span>이전</span>
          </button>
          <span className="hw-page-indicator" aria-live="polite">
            {currentPageIdx + 1} / {pageImages.length} 페이지
          </span>
          <button
            type="button"
            className="hw-page-btn"
            onClick={() => handleGoToPage(currentPageIdx + 1)}
            disabled={currentPageIdx >= pageImages.length - 1}
            aria-label="다음 페이지"
          >
            <span>다음</span>
            <IconChevronRight width={16} height={16} />
          </button>
        </div>
        <div className="hw-page-nav-group">
          <button
            type="button"
            className="hw-page-btn hw-page-add-btn"
            onClick={handleAddPage}
          >
            <IconPlus width={15} height={15} />
            <span>페이지 추가</span>
          </button>
          {pageImages.length > 1 && (
            <button
              type="button"
              className="hw-page-btn hw-page-del-btn"
              onClick={handleDeleteCurrentPage}
              title="현재 페이지 삭제"
              aria-label="현재 페이지 삭제"
            >
              <IconTrash width={14} height={14} />
            </button>
          )}
        </div>
      </div>

      {/* 필기 캔버스 영역 */}
      <div className={`handwriting-canvas-wrap paper-${paperStyle}`}>
        <canvas
          ref={canvasRef}
          className="handwriting-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>

      {/* 저장된 필기 메모 목록 */}
      <div style={{ marginTop: "20px" }}>
        <h2 style={{ fontSize: "15px", color: "var(--text-muted)", marginBottom: "10px" }}>
          저장된 필기 메모 ({notes.length})
        </h2>
        {notes.length === 0 ? (
          <div className="card-box" style={{ color: "var(--text-muted)", fontSize: "14px" }}>
            아직 저장된 필기 메모가 없습니다. 위 캔버스에 펜으로 필기한 뒤 '필기 저장'을 눌러보세요.
          </div>
        ) : (
          <div className="cards-grid">
            {notes.map((n) => (
              <div
                key={n.id}
                className={`card-box hw-note-card ${activeNoteId === n.id ? "active" : ""}`}
                onClick={() => setActiveNoteId(n.id)}
                role="button"
                tabIndex={0}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                  <strong style={{ fontSize: "15px" }}>{n.title}</strong>
                  <button
                    type="button"
                    className="toolbar-icon-btn"
                    style={{ color: "#d92d20" }}
                    aria-label="필기 메모 삭제"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteNote(n.id);
                      if (activeNoteId === n.id) handleNewNote();
                    }}
                  >
                    <IconTrash width={14} height={14} />
                  </button>
                </div>
                {n.dataUrl && (
                  <img
                    src={n.dataUrl}
                    alt={n.title}
                    className="hw-note-thumb"
                  />
                )}
                <div style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>
                  총 {Array.isArray(n.pages) && n.pages.length > 0 ? n.pages.length : 1}페이지 · 수정: {n.updatedAt}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
