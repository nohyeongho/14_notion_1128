import React, { useEffect, useRef, useState } from "react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconDownload,
  IconEdit,
  IconList,
  IconMoon,
  IconPenTool,
  IconPlus,
  IconRotateCcw,
  IconRotateCw,
  IconSun,
  IconTrash
} from "./Icons";

const HW_DARK_KEY = "rea_notion_hw_dark_v1";
const HW_DRAFT_KEY = "rea_notion_hw_draft_v1";

function readHwDraft() {
  try {
    const raw = localStorage.getItem(HW_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

const getPenColors = (isDarkNote) => [
  {
    id: "ink",
    label: isDarkNote ? "흰색" : "검정",
    color: isDarkNote ? "#f5f5f7" : "#1d1d1f"
  },
  { id: "blue", label: "파랑", color: isDarkNote ? "#4da3ff" : "#0071e3" },
  { id: "red", label: "빨강", color: isDarkNote ? "#ff6961" : "#d92d20" },
  { id: "green", label: "초록", color: isDarkNote ? "#32d74b" : "#248a3d" },
  {
    id: "highlighter",
    label: "형광펜",
    color: isDarkNote ? "rgba(255, 214, 10, 0.36)" : "rgba(255, 226, 102, 0.45)",
    isHighlighter: true
  }
];

const PEN_WIDTHS = [
  { id: "thin", label: "얇게", width: 2 },
  { id: "normal", label: "보통", width: 4 },
  { id: "thick", label: "굵게", width: 8 }
];

// 지우개 크기 2종: 세밀한 수정용(작게)과 넓은 영역 삭제용(크게)을 구분해 제공한다.
const ERASER_SIZES = [
  { id: "small", label: "작은 지우개", width: 20 },
  { id: "large", label: "큰 지우개", width: 52 }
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
  const strokeCanvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const activePointerIdRef = useRef(null);
  const lastPointRef = useRef(null);
  const strokePointsRef = useRef([]);
  const smoothedPressureRef = useRef(0.5);
  const undoStackRef = useRef([]);
  const redoStackRef = useRef([]);
  const [historyMeta, setHistoryMeta] = useState({ canUndo: false, canRedo: false });

  const initialDraftRef = useRef(readHwDraft());
  const draft = initialDraftRef.current;

  const [activeNoteId, setActiveNoteId] = useState(() =>
    draft ? draft.activeNoteId ?? null : notes[0]?.id || null
  );
  const [title, setTitle] = useState(() => draft?.title || notes[0]?.title || "새 필기 메모");
  const [isDarkNote, setIsDarkNote] = useState(() => {
    if (typeof draft?.darkMode === "boolean") return draft.darkMode;
    if (typeof notes[0]?.darkMode === "boolean") return notes[0].darkMode;
    try {
      return localStorage.getItem(HW_DARK_KEY) === "true";
    } catch {
      return false;
    }
  });
  const penColors = getPenColors(isDarkNote);
  const [selectedColorId, setSelectedColorId] = useState("ink");
  const penColor = penColors.find((c) => c.id === selectedColorId) || penColors[0];
  const [penWidth, setPenWidth] = useState(4);
  const [eraserSize, setEraserSize] = useState(null); // null | "small" | "large"
  const [paperStyle, setPaperStyle] = useState(
    () => draft?.paperStyle || notes[0]?.paperStyle || "lined"
  );
  const [penOnlyMode, setPenOnlyMode] = useState(false);
  // 저장된 필기 메모 목록은 평소 필기 공간을 가리지 않도록 모달(서랍)로 분리해 관리한다.
  const [isSavedModalOpen, setIsSavedModalOpen] = useState(false);
  // 다중 페이지 상태: 임시 기억(draft)이 있으면 우선 복원하고, 기존 단일 dataUrl 노트도 1페이지 배열로 호환 처리한다.
  const [pageImages, setPageImages] = useState(() => {
    if (Array.isArray(draft?.pages) && draft.pages.length > 0) return draft.pages;
    const first = notes[0];
    if (Array.isArray(first?.pages) && first.pages.length > 0) return first.pages;
    return [first?.dataUrl || ""];
  });
  const [currentPageIdx, setCurrentPageIdx] = useState(() => {
    const idx = Number(draft?.currentPageIdx || 0);
    return Number.isInteger(idx) && idx >= 0 ? idx : 0;
  });
  const pageImagesRef = useRef(pageImages);
  pageImagesRef.current = pageImages;
  // 비동기 Image.onload 경합(React StrictMode 2회 실행 등)으로 이전 이미지가 겹쳐 그려지는 현상을 막기 위한 시퀀스 토큰
  const canvasLoadSeqRef = useRef(0);
  const prevActiveNoteIdRef = useRef(activeNoteId);

  // 캔버스 높이가 확장되어도 기존 비율로 저장된 필기가 세로로 늘어지지 않도록 원본 비율을 유지해 상단 기준으로 배치한다.
  const drawImagePreserveRatio = (ctx, img, targetW, targetH) => {
    const imgW = img.naturalWidth || targetW;
    const imgH = img.naturalHeight || targetH;
    const scale = Math.min(targetW / imgW, targetH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const offsetX = (targetW - drawW) / 2;
    ctx.drawImage(img, offsetX, 0, drawW, drawH);
  };

  // 고해상도 메인 캔버스 + 스트로크 오버레이 캔버스 초기화 및 선택된 노트 복원
  const initCanvasFromDataUrl = (dataUrl) => {
    const canvas = canvasRef.current;
    const strokeCanvas = strokeCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(300, Math.round(rect.width * dpr));
    const targetH = Math.max(380, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    if (strokeCanvas && (strokeCanvas.width !== targetW || strokeCanvas.height !== targetH)) {
      strokeCanvas.width = targetW;
      strokeCanvas.height = targetH;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    if (strokeCanvas) {
      const sCtx = strokeCanvas.getContext("2d");
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sCtx.clearRect(0, 0, rect.width, rect.height);
    }
    undoStackRef.current = [];
    redoStackRef.current = [];
    setHistoryMeta({ canUndo: false, canRedo: false });

    const loadSeq = ++canvasLoadSeqRef.current;
    if (dataUrl) {
      const img = new Image();
      img.onload = () => {
        if (loadSeq !== canvasLoadSeqRef.current) return;
        ctx.clearRect(0, 0, rect.width, rect.height);
        drawImagePreserveRatio(ctx, img, rect.width, rect.height);
      };
      img.src = dataUrl;
    }
  };

  // '필기 저장' 전이라도 창이 내려가거나 이동할 때 잃어버리지 않도록 로컬 임시 기억에 저장한다.
  const persistHwDraft = (pagesOverride, pageIdxOverride) => {
    const canvas = canvasRef.current;
    const targetIdx = typeof pageIdxOverride === "number" ? pageIdxOverride : currentPageIdx;
    const nextPages = pagesOverride ? [...pagesOverride] : [...pageImagesRef.current];
    if (!pagesOverride && canvas) {
      try {
        nextPages[targetIdx] = canvas.toDataURL("image/png");
      } catch {
        // 캔버스 직렬화 실패 시 기존 페이지 유지
      }
    }
    const payload = {
      activeNoteId,
      title,
      paperStyle,
      darkMode: isDarkNote,
      currentPageIdx: targetIdx,
      pages: nextPages
    };
    try {
      localStorage.setItem(HW_DRAFT_KEY, JSON.stringify(payload));
    } catch {
      // 용량 초과 시 현재 보고 있는 페이지 1장만 임시 저장 시도
      try {
        localStorage.setItem(
          HW_DRAFT_KEY,
          JSON.stringify({
            ...payload,
            currentPageIdx: 0,
            pages: [nextPages[targetIdx] || ""]
          })
        );
      } catch {
        // 저장 불가 시 무시
      }
    }
  };

  const clearHwDraft = () => {
    try {
      localStorage.removeItem(HW_DRAFT_KEY);
    } catch {
      // 무시
    }
  };

  useEffect(() => {
    const isNoteChanged = prevActiveNoteIdRef.current !== activeNoteId;
    if (!isNoteChanged && initialDraftRef.current) {
      const targetIdx = Math.min(currentPageIdx, Math.max(0, pageImagesRef.current.length - 1));
      initCanvasFromDataUrl(pageImagesRef.current[targetIdx] || "");
      return;
    }
    prevActiveNoteIdRef.current = activeNoteId;
    initialDraftRef.current = null;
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
      if (typeof found.darkMode === "boolean") setIsDarkNote(found.darkMode);
    }
  }, [activeNoteId]);

  // 저장된 메모 모달이 열려 있을 때 ESC 키로 닫을 수 있도록 접근성을 보장한다.
  useEffect(() => {
    if (!isSavedModalOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsSavedModalOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSavedModalOpen]);

  // 창이 백그라운드로 내려갈 때 현재 필기 상태를 즉시 임시 기억한다.
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        persistHwDraft();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  });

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

  const syncHwHistoryMeta = () => {
    setHistoryMeta({
      canUndo: undoStackRef.current.length > 0,
      canRedo: redoStackRef.current.length > 0
    });
  };

  const restoreCanvasSnapshot = (snapUrl) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    const loadSeq = ++canvasLoadSeqRef.current;
    const img = new Image();
    img.onload = () => {
      if (loadSeq !== canvasLoadSeqRef.current) return;
      ctx.clearRect(0, 0, rect.width, rect.height);
      drawImagePreserveRatio(ctx, img, rect.width, rect.height);
    };
    img.src = snapUrl;
  };

  const pushUndoSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const snap = canvas.toDataURL("image/png");
      undoStackRef.current = [...undoStackRef.current.slice(-24), snap];
      redoStackRef.current = [];
      syncHwHistoryMeta();
    } catch {
      // 캔버스 스냅샷 실패 시 무시
    }
  };

  const handleUndo = () => {
    const prevSnap = undoStackRef.current.pop();
    if (!prevSnap) {
      onNotify?.("더 이상 되돌릴 필기 내역이 없습니다.");
      syncHwHistoryMeta();
      return;
    }
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        redoStackRef.current = [...redoStackRef.current.slice(-24), canvas.toDataURL("image/png")];
      } catch {
        // 스냅샷 실패 시 무시
      }
    }
    restoreCanvasSnapshot(prevSnap);
    syncHwHistoryMeta();
  };

  const handleRedo = () => {
    const nextSnap = redoStackRef.current.pop();
    if (!nextSnap) {
      onNotify?.("다시 실행할 필기 내역이 없습니다.");
      syncHwHistoryMeta();
      return;
    }
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        undoStackRef.current = [...undoStackRef.current.slice(-24), canvas.toDataURL("image/png")];
      } catch {
        // 스냅샷 실패 시 무시
      }
    }
    restoreCanvasSnapshot(nextSnap);
    syncHwHistoryMeta();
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
    const rawPressure = ev.pointerType === "pen" && ev.pressure > 0 ? ev.pressure : 0.5;
    // 필압 급변을 완화해 삼성노트처럼 자연스러운 굵기 변화를 만든다.
    const smoothed = smoothedPressureRef.current * 0.72 + rawPressure * 0.28;
    smoothedPressureRef.current = smoothed;
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top,
      pressure: smoothed
    };
  };

  // 지우개는 메인 캔버스에 직접 적용한다.
  const eraseSegment = (p1, p2) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const matchedEraser = ERASER_SIZES.find((item) => item.id === eraserSize);
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "rgba(0,0,0,1)";
    ctx.lineWidth = matchedEraser ? matchedEraser.width : 20;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.restore();
  };

  // 2차 베지어 곡선으로 현재 획 전체를 오버레이 캔버스에 매끄럽게 렌더링한다.
  const renderSmoothStrokeOverlay = () => {
    const strokeCanvas = strokeCanvasRef.current;
    if (!strokeCanvas) return;
    const rect = strokeCanvas.getBoundingClientRect();
    const ctx = strokeCanvas.getContext("2d");
    const pts = strokePointsRef.current;
    ctx.clearRect(0, 0, rect.width, rect.height);
    if (pts.length === 0) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = penColor.color;
    ctx.fillStyle = penColor.color;

    if (penColor.isHighlighter) {
      // 형광펜은 단일 패스로 그려 겹침 얼룩을 완전히 없앤다.
      ctx.lineWidth = Math.max(16, penWidth * 3.5);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      if (pts.length === 1) {
        ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
      } else {
        for (let i = 1; i < pts.length - 1; i++) {
          const midX = (pts[i].x + pts[i + 1].x) / 2;
          const midY = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    // 일반 펜: 중간점 기반 2차 베지어 곡선 + 부드러운 필압 굵기 보간
    if (pts.length === 1) {
      const r = Math.max(0.8, (penWidth * (0.65 + pts[0].pressure * 0.85)) / 2);
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    let prevMid = pts[0];
    for (let i = 1; i < pts.length; i++) {
      const curr = pts[i];
      const next = pts[i + 1];
      const endPoint = next ? { x: (curr.x + next.x) / 2, y: (curr.y + next.y) / 2 } : curr;
      const pressureFactor = 0.65 + curr.pressure * 0.85;
      ctx.lineWidth = Math.max(1, penWidth * pressureFactor);
      ctx.beginPath();
      ctx.moveTo(prevMid.x, prevMid.y);
      ctx.quadraticCurveTo(curr.x, curr.y, endPoint.x, endPoint.y);
      ctx.stroke();
      prevMid = endPoint;
    }
    ctx.restore();
  };

  // 한 획이 끝나면 오버레이 캔버스 내용을 메인 캔버스에 1회 합성한다.
  const commitStrokeOverlay = () => {
    const canvas = canvasRef.current;
    const strokeCanvas = strokeCanvasRef.current;
    if (!canvas || !strokeCanvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    ctx.drawImage(strokeCanvas, 0, 0, rect.width, rect.height);
    const sCtx = strokeCanvas.getContext("2d");
    sCtx.clearRect(0, 0, rect.width, rect.height);
  };

  const handlePointerDown = (e) => {
    if (penOnlyMode && e.pointerType !== "pen") return;
    // 멀티터치(두 손가락 이상 동시 터치) 시 두 지점이 선으로 이어지는 것을 막기 위해 첫 포인터만 추적한다.
    if (isDrawingRef.current && activePointerIdRef.current !== null && activePointerIdRef.current !== e.pointerId) {
      return;
    }
    e.preventDefault();
    activePointerIdRef.current = e.pointerId;
    canvasRef.current?.setPointerCapture?.(e.pointerId);
    pushUndoSnapshot();
    isDrawingRef.current = true;
    smoothedPressureRef.current = e.pointerType === "pen" && e.pressure > 0 ? e.pressure : 0.5;
    const pt = getLocalPoint(e);
    lastPointRef.current = pt;
    if (eraserSize) {
      eraseSegment(pt, { ...pt, x: pt.x + 0.1, y: pt.y + 0.1 });
    } else {
      strokePointsRef.current = [pt];
      renderSmoothStrokeOverlay();
    }
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || e.pointerId !== activePointerIdRef.current) return;
    if (penOnlyMode && e.pointerType !== "pen") return;
    e.preventDefault();
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    let added = false;
    for (const ev of events) {
      const pt = getLocalPoint(ev);
      if (eraserSize) {
        if (lastPointRef.current) {
          eraseSegment(lastPointRef.current, pt);
        }
        lastPointRef.current = pt;
      } else if (lastPointRef.current) {
        // 1.2px 미만의 미세 손떨림 좌표를 걸러 곡선을 매끄럽게 유지한다.
        const dx = pt.x - lastPointRef.current.x;
        const dy = pt.y - lastPointRef.current.y;
        if (dx * dx + dy * dy >= 1.44) {
          strokePointsRef.current.push(pt);
          lastPointRef.current = pt;
          added = true;
        }
      }
    }
    if (!eraserSize && added) {
      renderSmoothStrokeOverlay();
    }
  };

  const handlePointerUp = (e) => {
    if (!isDrawingRef.current || e.pointerId !== activePointerIdRef.current) return;
    if (!eraserSize && strokePointsRef.current.length > 0) {
      commitStrokeOverlay();
      strokePointsRef.current = [];
    }
    isDrawingRef.current = false;
    activePointerIdRef.current = null;
    lastPointRef.current = null;
    persistHwDraft();
    try {
      canvasRef.current?.releasePointerCapture?.(e.pointerId);
    } catch {
      // 캡처 해제 실패 시 무시
    }
  };

  // 투명 캔버스와 현재 노트 배경(라이트/다크)을 합성해 PNG DataURL을 만든다.
  const exportCompositeDataUrl = () => {
    const canvas = canvasRef.current;
    if (!canvas) return "";
    const out = document.createElement("canvas");
    out.width = canvas.width;
    out.height = canvas.height;
    const ctx = out.getContext("2d");
    ctx.fillStyle = isDarkNote ? "#1c1c1e" : "#ffffff";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, 0, 0);
    return out.toDataURL("image/png");
  };

  // 전체 페이지를 현재 노트 배경(라이트/다크)과 합성해 Notion 페이지 내보내기용 이미지 배열을 만든다.
  const exportAllCompositePages = async () => {
    const committed = commitCurrentCanvasToPages();
    const canvas = canvasRef.current;
    const w = canvas?.width || 800;
    const h = canvas?.height || 600;
    const bgColor = isDarkNote ? "#1c1c1e" : "#ffffff";

    const results = await Promise.all(
      committed.map(
        (rawUrl) =>
          new Promise((resolve) => {
            const out = document.createElement("canvas");
            out.width = w;
            out.height = h;
            const ctx = out.getContext("2d");
            ctx.fillStyle = bgColor;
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
      darkMode: isDarkNote,
      pages: committed,
      dataUrl: committed[0] || ""
    });
    if (savedId) setActiveNoteId(savedId);
    clearHwDraft();
    onNotify?.(`필기 메모(${committed.length}페이지)를 저장했습니다.`);
  };

  const handleToggleDarkNote = () => {
    const next = !isDarkNote;
    setIsDarkNote(next);
    try {
      localStorage.setItem(HW_DARK_KEY, String(next));
    } catch {
      // 로컬 저장 실패 시 무시
    }
    onNotify?.(next ? "메모장 다크 모드를 켰습니다." : "메모장 라이트 모드로 전환했습니다.");
  };

  const handleNewNote = () => {
    clearHwDraft();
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
          <button
            type="button"
            className="btn-ghost hw-compact-btn"
            onClick={() => setIsSavedModalOpen(true)}
            aria-expanded={isSavedModalOpen}
          >
            <IconList width={14} height={14} />
            <span>저장된 메모 ({notes.length})</span>
          </button>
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
          {penColors.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`hw-color-btn ${!eraserSize && selectedColorId === c.id ? "active" : ""}`}
              title={c.label}
              aria-label={c.label}
              style={{ background: c.color }}
              onClick={() => {
                setEraserSize(null);
                setSelectedColorId(c.id);
              }}
            />
          ))}
          {ERASER_SIZES.map((er) => (
            <button
              key={er.id}
              type="button"
              className={`format-btn ${eraserSize === er.id ? "hw-btn-active" : ""}`}
              onClick={() => setEraserSize((prev) => (prev === er.id ? null : er.id))}
              title={`${er.label} (${er.width}px)`}
              aria-pressed={eraserSize === er.id}
            >
              {er.label}
            </button>
          ))}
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
            className={`format-btn ${isDarkNote ? "hw-btn-active" : ""}`}
            onClick={handleToggleDarkNote}
            aria-pressed={isDarkNote}
            title="메모장 다크/라이트 모드 전환"
          >
            {isDarkNote ? <IconSun width={15} height={15} /> : <IconMoon width={15} height={15} />}
            <span style={{ marginLeft: "4px" }}>{isDarkNote ? "라이트 노트" : "다크 노트"}</span>
          </button>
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
          <button
            type="button"
            className="format-btn"
            onClick={handleUndo}
            disabled={!historyMeta.canUndo}
            title="이전으로 되돌리기"
            aria-label="이전으로 되돌리기"
          >
            <IconRotateCcw width={15} height={15} />
          </button>
          <button
            type="button"
            className="format-btn"
            onClick={handleRedo}
            disabled={!historyMeta.canRedo}
            title="앞으로 되돌리기"
            aria-label="앞으로 되돌리기"
          >
            <IconRotateCw width={15} height={15} />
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

      {/* 필기 캔버스 영역 (메인 캔버스 + 부드러운 획 오버레이 캔버스) */}
      <div className={`handwriting-canvas-wrap paper-${paperStyle} ${isDarkNote ? "hw-dark-paper" : ""}`}>
        <canvas
          ref={canvasRef}
          className="handwriting-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
        <canvas
          ref={strokeCanvasRef}
          className="handwriting-stroke-canvas"
          aria-hidden="true"
        />
      </div>

      {/* 저장된 필기 메모 모달 (평소에는 숨겨 캔버스를 화면 하단까지 확장) */}
      {isSavedModalOpen && (
        <div
          className="hw-saved-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hw-saved-modal-title"
          onClick={() => setIsSavedModalOpen(false)}
        >
          <div className="hw-saved-modal" onClick={(e) => e.stopPropagation()}>
            <div className="hw-saved-modal-header">
              <h2 id="hw-saved-modal-title" className="hw-saved-modal-title">
                저장된 필기 메모 ({notes.length})
              </h2>
              <button
                type="button"
                className="btn-ghost hw-saved-modal-close"
                onClick={() => setIsSavedModalOpen(false)}
                aria-label="저장된 메모 닫기"
              >
                ✕
              </button>
            </div>
            <div className="hw-saved-modal-body">
              {notes.length === 0 ? (
                <div className="card-box" style={{ color: "var(--text-muted)", fontSize: "14px" }}>
                  아직 저장된 필기 메모가 없습니다. 캔버스에 펜으로 필기한 뒤 '필기 저장'을 눌러보세요.
                </div>
              ) : (
                <div className="hw-notes-grid">
                  {notes.map((n) => (
                    <div
                      key={n.id}
                      className={`card-box hw-note-card ${activeNoteId === n.id ? "active" : ""}`}
                      onClick={() => {
                        setActiveNoteId(n.id);
                        setIsSavedModalOpen(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveNoteId(n.id);
                          setIsSavedModalOpen(false);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                        <strong className="hw-note-title">{n.title}</strong>
                        <button
                          type="button"
                          className="toolbar-icon-btn"
                          style={{ color: "#d92d20", minWidth: "36px", minHeight: "36px" }}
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
                          className={`hw-note-thumb ${n.darkMode ? "hw-dark-thumb" : ""}`}
                        />
                      )}
                      <div className="hw-note-date">
                        총 {Array.isArray(n.pages) && n.pages.length > 0 ? n.pages.length : 1}페이지 · 수정: {n.updatedAt}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
