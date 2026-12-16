import React, { useEffect, useRef, useState } from "react";
import {
  DEFAULT_EVENTS,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_PAGES,
  DEFAULT_TASKS,
  deriveCreatedAt,
  formatDateTime,
  generateLocalAiReply
} from "./data/initialData";
import Sidebar from "./components/Sidebar";
import { TaskDetailModal, TasksDatabaseView } from "./components/TasksDatabaseView";
import PageEditorView from "./components/PageEditorView";
import { ChatView, HomeView, LibraryView, MeetingsView } from "./components/WorkspaceViews";
import HandwritingNoteView from "./components/HandwritingNoteView";
import CalendarView from "./components/CalendarView";
import { CommandSearchModal, FloatingAiWidget, InboxModal } from "./components/Overlays";
import { IconLock, IconMaximize, IconMenu, IconPin, IconShare, IconStar } from "./components/Icons";
import {
  getWorkspaceRoomId,
  pushCalendarToCloud,
  pushTodosToCloud,
  pushWorkspaceToCloud,
  subscribeWorkspace
} from "./services/firebaseSync";
import { isFirebaseConfigured } from "./config/firebaseConfig";

const TASKS_KEY = "rea_notion_tasks_v2";
const PAGES_KEY = "rea_notion_pages_v2";
const CHAT_KEY = "rea_notion_chat_v2";
const COLS_KEY = "rea_notion_cols_v2";
const HANDWRITING_KEY = "rea_notion_handwriting_v1";
const CALENDAR_KEY = "rea_notion_calendar_v1";
const TODOS_KEY = "rea_notion_todos_v1";
const UNSYNCED_KEY = "rea_notion_unsynced_v1";

function safeReadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : structuredClone(fallback);
  } catch (err) {
    console.warn(`${key} 읽기 실패, 기본 데이터를 사용합니다.`, err);
    return structuredClone(fallback);
  }
}

export default function App() {
  const [tasks, setTasks] = useState(() => safeReadStorage(TASKS_KEY, DEFAULT_TASKS));
  const [pages, setPages] = useState(() => safeReadStorage(PAGES_KEY, DEFAULT_PAGES));
  const [customColumns, setCustomColumns] = useState(() => safeReadStorage(COLS_KEY, []));
  const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS);
  const [chatMessages, setChatMessages] = useState(() =>
    safeReadStorage(CHAT_KEY, [
      {
        id: "memo-welcome",
        role: "ai",
        time: "안내",
        text: "메모하고 싶은 내용을 자유롭게 적고 '메모 저장'을 누르세요. 필요할 때만 '✨ AI 질문'으로 요약을 받을 수 있습니다."
      }
    ])
  );
  const [handwritingNotes, setHandwritingNotes] = useState(() =>
    safeReadStorage(HANDWRITING_KEY, [])
  );
  const [calendarEvents, setCalendarEvents] = useState(() =>
    safeReadStorage(CALENDAR_KEY, [])
  );
  const [todoItems, setTodoItems] = useState(() =>
    safeReadStorage(TODOS_KEY, [])
  );
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(document.fullscreenElement));

  // 기본 진입 화면: 로그인 페이지 없이 바로 'L HQ / 작업'으로 진입
  const [activeRoute, setActiveRoute] = useState({ type: "tasks" });
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
  const [sidebarCollapsedDesktop, setSidebarCollapsedDesktop] = useState(false);
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));
  // 편집 도구 상단 고정(핀) 여부: 기본 고정(true), 다시 누르면 고정 해제
  const [isToolbarPinned, setIsToolbarPinned] = useState(() => {
    try {
      const saved = localStorage.getItem("rea_notion_toolbar_pinned");
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });
  const [modalState, setModalState] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isInboxOpen, setIsInboxOpen] = useState(false);
  const [isFloatingAiOpen, setIsFloatingAiOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [syncStatus, setSyncStatus] = useState(() =>
    isFirebaseConfigured() ? "connecting" : "local"
  );
  const [hasUnsyncedChanges, setHasUnsyncedChanges] = useState(() => {
    try {
      localStorage.removeItem(UNSYNCED_KEY);
    } catch {
      // 로컬 저장소 접근 실패 시 무시
    }
    return false;
  });
  const [isSavingCloud, setIsSavingCloud] = useState(false);
  const roomIdRef = useRef(getWorkspaceRoomId());
  const isRemoteUpdateRef = useRef(false);
  const cloudInitializedRef = useRef(false);
  const hasUnsyncedRef = useRef(hasUnsyncedChanges);
  const warnedUnsyncedOverrideRef = useRef(false);
  const todoItemsRef = useRef(todoItems);
  const calendarEventsRef = useRef(calendarEvents);
  hasUnsyncedRef.current = hasUnsyncedChanges;
  todoItemsRef.current = todoItems;
  calendarEventsRef.current = calendarEvents;

  const showToast = (msg) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(""), 2600);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error("작업 저장 실패:", err);
      showToast("브라우저 저장 공간에 작업을 저장하지 못했습니다.");
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(PAGES_KEY, JSON.stringify(pages));
    } catch (err) {
      console.error("페이지 저장 실패:", err);
      showToast("브라우저 저장 공간에 페이지를 저장하지 못했습니다.");
    }
  }, [pages]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify(chatMessages));
    } catch (err) {
      console.error("메모 채팅 저장 실패:", err);
      showToast("브라우저 저장 공간에 메모를 저장하지 못했습니다.");
    }
  }, [chatMessages]);

  useEffect(() => {
    try {
      localStorage.setItem(HANDWRITING_KEY, JSON.stringify(handwritingNotes));
    } catch (err) {
      console.error("필기 노트 저장 실패:", err);
      showToast("브라우저 저장 공간에 필기 노트를 저장하지 못했습니다.");
    }
  }, [handwritingNotes]);

  useEffect(() => {
    try {
      localStorage.setItem(CALENDAR_KEY, JSON.stringify(calendarEvents));
    } catch (err) {
      console.error("달력 일정 저장 실패:", err);
      showToast("브라우저 저장 공간에 달력 일정을 저장하지 못했습니다.");
    }
  }, [calendarEvents]);

  useEffect(() => {
    try {
      localStorage.setItem(TODOS_KEY, JSON.stringify(todoItems));
    } catch (err) {
      console.error("TO-DO 리스트 저장 실패:", err);
      showToast("브라우저 저장 공간에 TO-DO 리스트를 저장하지 못했습니다.");
    }
  }, [todoItems]);

  // 모바일/데스크톱 전체화면 상태 동기화 (ESC 또는 시스템 제스처로 해제 시 반영)
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(COLS_KEY, JSON.stringify(customColumns));
    } catch (err) {
      console.error("속성 저장 실패:", err);
    }
  }, [customColumns]);

  const handleAddColumn = (name) => {
    setCustomColumns((prev) => [...prev, { id: `col_${Date.now()}`, name }]);
    showToast(`'${name}' 속성을 추가했습니다.`);
  };

  const handleUpdateTaskCustomField = (taskId, colId, value) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, customFields: { ...(t.customFields || {}), [colId]: value } } : t
      )
    );
  };

  // Firebase Firestore 실시간 구독: 다른 사용자의 저장된 변경 사항을 받아오고,
  // 내가 타이핑할 때는 자동 전송하지 않고 '클라우드 저장' 버튼을 누를 때만 전송한다.
  useEffect(() => {
    const unsubscribe = subscribeWorkspace(roomIdRef.current, {
      onStatus: setSyncStatus,
      onError: (msg) => showToast(msg),
      onData: (remoteData) => {
        cloudInitializedRef.current = true;
        if (!remoteData) {
          return;
        }
        // TO-DO 리스트와 달력 일정은 전용 문서로 즉시 자동 동기화되므로 미저장 잠금 상태와 무관하게 항상 최신 목록을 반영한다.
        if (Array.isArray(remoteData.todoItems)) {
          setTodoItems(remoteData.todoItems);
        }
        if (Array.isArray(remoteData.calendarEvents)) {
          setCalendarEvents(remoteData.calendarEvents);
        }
        // 사용자가 '클라우드 저장'을 누르기 전의 임시 메모가 있으면, 재연결 시 예전 클라우드 데이터로 덮어쓰지 않는다.
        if (hasUnsyncedRef.current) {
          if (!warnedUnsyncedOverrideRef.current) {
            warnedUnsyncedOverrideRef.current = true;
            showToast("임시 기억 중인 메모를 유지했습니다. 클라우드에 올리려면 '클라우드 저장'을 누르세요.");
          }
          return;
        }
        const hasMainUpdates =
          Array.isArray(remoteData.tasks) ||
          Array.isArray(remoteData.pages) ||
          Array.isArray(remoteData.chatMessages) ||
          Array.isArray(remoteData.handwritingNotes);
        if (hasMainUpdates) {
          isRemoteUpdateRef.current = true;
          if (Array.isArray(remoteData.tasks)) setTasks(remoteData.tasks);
          if (Array.isArray(remoteData.pages)) setPages(remoteData.pages);
          if (Array.isArray(remoteData.chatMessages)) setChatMessages(remoteData.chatMessages);
          if (Array.isArray(remoteData.handwritingNotes)) {
            setHandwritingNotes(remoteData.handwritingNotes);
          }
        }
        setHasUnsyncedChanges(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // 로컬에서 데이터를 수정하면 Firebase로 바로 쏘지 않고 '미저장 변경 있음' 표시만 켠다.
  // (TO-DO 리스트와 달력 일정은 변경 즉시 전용 문서로 자동 저장되므로 제외한다.)
  useEffect(() => {
    if (!isFirebaseConfigured() || !cloudInitializedRef.current) {
      return;
    }
    if (isRemoteUpdateRef.current) {
      isRemoteUpdateRef.current = false;
      return;
    }
    setHasUnsyncedChanges(true);
  }, [tasks, pages, chatMessages, handwritingNotes]);

  useEffect(() => {
    try {
      localStorage.setItem(UNSYNCED_KEY, String(hasUnsyncedChanges));
    } catch {
      // 로컬 저장 실패 시 무시
    }
  }, [hasUnsyncedChanges]);

  const handleManualCloudSave = async () => {
    if (!isFirebaseConfigured()) {
      showToast("Firebase 설정이 없어 로컬 브라우저에만 저장됩니다.");
      return;
    }
    setIsSavingCloud(true);
    const res = await pushWorkspaceToCloud(roomIdRef.current, {
      tasks,
      pages,
      chatMessages,
      handwritingNotes,
      calendarEvents,
      todoItems
    });
    setIsSavingCloud(false);
    if (res.ok) {
      warnedUnsyncedOverrideRef.current = false;
      setSyncStatus("synced");
      setHasUnsyncedChanges(false);
      showToast("클라우드(Firebase)에 저장했습니다.");
    } else {
      setSyncStatus("error");
      showToast(res.message || "클라우드 저장 중 오류가 발생했습니다.");
    }
  };

  // Ctrl+K / ESC 단축키
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((v) => !v);
      } else if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsInboxOpen(false);
        setModalState(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleNavigate = (route) => {
    setActiveRoute(route);
    setSidebarOpenMobile(false);
  };

  const formatNowDateTime = () => formatDateTime(new Date());

  const handleCreateNewPage = () => {
    // 아직 아무것도 적지 않은 빈 새 페이지가 이미 있으면 중복 생성하지 않고 바로 이어서 작성한다.
    const existingEmpty = pages.find(
      (p) =>
        p.space === "Private" &&
        !(p.title || "").trim() &&
        !(p.plainText || "").trim() &&
        !p.inlineDb &&
        !(p.htmlContent || "").includes("<table") &&
        (p.blocks || []).every((b) => !(b.text || "").trim())
    );
    if (existingEmpty) {
      handleNavigate({ type: "page", id: existingEmpty.id });
      return;
    }

    const nowStr = formatNowDateTime();
    const newPage = {
      id: `pg_${Date.now()}`,
      space: "Private",
      icon: "",
      title: "",
      cover: "",
      favorite: false,
      createdAt: nowStr,
      updatedAt: nowStr,
      comments: [],
      htmlContent: "",
      plainText: "",
      blocks: []
    };
    setPages((prev) => [newPage, ...prev]);
    handleNavigate({ type: "page", id: newPage.id });
  };

  const handleCreateNewChat = () => {
    setChatMessages([
      {
        id: `memo_${Date.now()}`,
        role: "ai",
        time: "새 메모",
        text: "새 메모 공간이 열렸습니다. 떠올린 아이디어나 할 일을 바로 적어보세요."
      }
    ]);
    handleNavigate({ type: "chat" });
  };

  const getNowTime = () => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  };

  const handleAddMemo = (text) => {
    setChatMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, role: "user", time: getNowTime(), text }
    ]);
    showToast("메모를 기록했습니다.");
  };

  const handleAskAiInChat = (text) => {
    const t = getNowTime();
    const userMsg = { id: `u_${Date.now()}`, role: "user", time: t, text };
    const aiMsg = {
      id: `a_${Date.now() + 1}`,
      role: "ai",
      time: t,
      text: generateLocalAiReply(text, tasks, pages)
    };
    setChatMessages((prev) => [...prev, userMsg, aiMsg]);
  };

  const handleSaveChatToPage = () => {
    const userMemos = chatMessages.filter((m) => m.role === "user");
    if (userMemos.length === 0) {
      showToast("페이지로 저장할 메모 내용이 아직 없습니다.");
      return;
    }
    const htmlContent = userMemos
      .map((m) => `<p><strong>[${m.time || ""}]</strong> ${m.text.replace(/</g, "&lt;")}</p>`)
      .join("");
    const plainText = userMemos.map((m) => m.text).join("\n");
    const nowStr = formatNowDateTime();
    const newPage = {
      id: `pg_${Date.now()}`,
      space: "Private",
      icon: "📝",
      title: "빠른 메모 모음",
      cover: "",
      favorite: false,
      createdAt: nowStr,
      updatedAt: nowStr,
      comments: [],
      htmlContent,
      plainText,
      blocks: []
    };
    setPages((prev) => [newPage, ...prev]);
    handleNavigate({ type: "page", id: newPage.id });
    showToast("메모 내용을 개인 페이지로 저장했습니다.");
  };

  const handleUpdatePage = (pageId, patch) => {
    const nowStr = formatNowDateTime();
    setPages((prev) =>
      prev.map((p) => {
        if (p.id !== pageId) return p;
        return {
          ...p,
          ...patch,
          createdAt: deriveCreatedAt(p),
          updatedAt: nowStr
        };
      })
    );
  };

  const handleDeletePage = (pageId) => {
    setPages((prev) => prev.filter((p) => p.id !== pageId));
    handleNavigate({ type: "tasks" });
    showToast("페이지를 삭제했습니다.");
  };

  const handleApplyTemplate = (tpl) => {
    const nowStr = formatNowDateTime();
    const newPage = {
      id: `pg_${Date.now()}`,
      space: "Private",
      icon: tpl.icon,
      title: tpl.title,
      cover: "",
      favorite: false,
      createdAt: nowStr,
      updatedAt: nowStr,
      comments: [],
      blocks: tpl.blocks.map((b, i) => ({ ...b, id: `tpl_${Date.now()}_${i}` }))
    };
    setPages((prev) => [newPage, ...prev]);
    handleNavigate({ type: "page", id: newPage.id });
    showToast(`'${tpl.name}' 템플릿으로 새 페이지를 만들었습니다.`);
  };

  const handleCreateMeetingNote = (transcript) => {
    const safe = transcript.replace(/</g, "&lt;");
    const nowStr = formatNowDateTime();
    const newPage = {
      id: `pg_${Date.now()}`,
      space: "Private",
      icon: "🗒️",
      title: "회의 음성 전사 노트",
      cover: "",
      favorite: false,
      createdAt: nowStr,
      updatedAt: nowStr,
      comments: [],
      htmlContent: `<h2>전사 내용</h2><p>${safe}</p>`,
      plainText: transcript,
      blocks: []
    };
    setPages((prev) => [newPage, ...prev]);
    handleNavigate({ type: "page", id: newPage.id });
    showToast("회의록 페이지를 저장했습니다.");
  };

  const handleExportData = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        tasks,
        pages,
        chatMessages,
        calendarEvents,
        todoItems
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `notion-workspace-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("워크스페이스 백업 파일을 다운로드했습니다.");
    } catch (err) {
      console.error("백업 내보내기 실패:", err);
      showToast("백업 파일을 생성하지 못했습니다.");
    }
  };

  const handleImportData = async (file) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed.tasks) || !Array.isArray(parsed.pages)) {
        throw new Error("올바른 Notion 백업 JSON 형식이 아닙니다.");
      }
      setTasks(parsed.tasks);
      setPages(parsed.pages);
      if (Array.isArray(parsed.chatMessages)) {
        setChatMessages(parsed.chatMessages);
      }
      if (Array.isArray(parsed.calendarEvents)) {
        setCalendarEvents(parsed.calendarEvents);
      }
      if (Array.isArray(parsed.todoItems)) {
        setTodoItems(parsed.todoItems);
      }
      showToast("백업 데이터를 성공적으로 복원했습니다.");
    } catch (err) {
      console.error("백업 불러오기 실패:", err);
      showToast(err?.message || "백업 파일을 읽지 못했습니다.");
    }
  };

  const handleSaveTask = (payload) => {
    if (payload.id) {
      setTasks((prev) => prev.map((t) => (t.id === payload.id ? { ...t, ...payload } : t)));
      showToast("작업을 수정했습니다.");
    } else {
      setTasks((prev) => [{ ...payload, id: `t_${Date.now()}` }, ...prev]);
      showToast("새 작업을 추가했습니다.");
    }
    setModalState(null);
  };

  const handleDeleteTask = (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setModalState(null);
    showToast("작업을 삭제했습니다.");
  };

  const handleCycleStatus = (taskId) => {
    const order = ["시작 전", "진행 중", "완료"];
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const nextStatus = order[(order.indexOf(t.status) + 1) % order.length];
        showToast(`'${t.title}' → '${nextStatus}'`);
        return { ...t, status: nextStatus };
      })
    );
  };

  const handleToggleTheme = () => {
    const nextDark = document.documentElement.classList.toggle("dark");
    setIsDark(nextDark);
    try {
      localStorage.setItem("rea_notion_theme", nextDark ? "dark" : "light");
    } catch (err) {
      console.warn("테마 저장 실패:", err);
    }
  };

  const handleToggleToolbarPin = () => {
    const next = !isToolbarPinned;
    setIsToolbarPinned(next);
    try {
      localStorage.setItem("rea_notion_toolbar_pinned", String(next));
    } catch (err) {
      console.warn("핀 상태 저장 실패:", err);
    }
    showToast(next ? "편집 도구 창을 상단에 고정했습니다." : "편집 도구 창 고정을 해제했습니다.");
  };

  const handleResetAll = () => {
    setTasks(structuredClone(DEFAULT_TASKS));
    setPages(structuredClone(DEFAULT_PAGES));
    showToast("초기 샘플 데이터로 복원했습니다.");
  };

  const handleAiAutofill = () => {
    setTasks((prev) =>
      prev.map((t) => ({
        ...t,
        priority: t.priority || (t.status === "진행 중" ? "높음" : "중간"),
        summary:
          t.summary && t.summary.trim()
            ? t.summary
            : `'${t.title}' 작업의 실행 계획 및 완료 기준을 정리한 자동 요약입니다.`
      }))
    );
    showToast("비어 있는 우선순위와 요약을 AI로 자동 채웠습니다.");
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (!document.documentElement.requestFullscreen) {
          showToast("이 브라우저는 전체화면 버튼을 지원하지 않습니다. '홈 화면에 추가'로 설치하면 전체화면으로 실행됩니다.");
          return;
        }
        await document.documentElement.requestFullscreen({ navigationUI: "hide" });
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen?.();
        setIsFullscreen(false);
      }
    } catch (err) {
      console.warn("전체화면 전환 실패:", err);
      showToast("전체화면 전환이 제한되었습니다. 브라우저 메뉴에서 '홈 화면에 추가'를 이용하면 주소창 없이 볼 수 있습니다.");
    }
  };

  const handleSaveHandwritingNote = ({ id, title, paperStyle, darkMode, pages: notePages, dataUrl }) => {
    const nowStr = formatNowDateTime();
    const noteId = id || `hw_${Date.now()}`;
    const normalizedPages =
      Array.isArray(notePages) && notePages.length > 0 ? notePages : [dataUrl || ""];
    const thumbUrl = dataUrl || normalizedPages[0] || "";
    setHandwritingNotes((prev) => {
      const exists = prev.some((n) => n.id === noteId);
      if (exists) {
        return prev.map((n) =>
          n.id === noteId
            ? {
                ...n,
                title,
                paperStyle,
                darkMode: Boolean(darkMode),
                pages: normalizedPages,
                dataUrl: thumbUrl,
                updatedAt: nowStr
              }
            : n
        );
      }
      return [
        {
          id: noteId,
          title,
          paperStyle,
          darkMode: Boolean(darkMode),
          pages: normalizedPages,
          dataUrl: thumbUrl,
          createdAt: nowStr,
          updatedAt: nowStr
        },
        ...prev
      ];
    });
    return noteId;
  };

  const handleDeleteHandwritingNote = (noteId) => {
    setHandwritingNotes((prev) => prev.filter((n) => n.id !== noteId));
    showToast("필기 노트를 삭제했습니다.");
  };

  const syncCalendarToCloud = async (nextEvents) => {
    if (!isFirebaseConfigured()) return;
    const res = await pushCalendarToCloud(roomIdRef.current, nextEvents);
    if (!res.ok) {
      showToast(res.message || "달력 일정 클라우드 저장 중 오류가 발생했습니다.");
    }
  };

  const handleAddCalendarEvent = ({ date, title, time, memo, color }) => {
    const newEvent = {
      id: `cal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date,
      title,
      time: time || "",
      memo: memo || "",
      color: color || "blue",
      createdAt: new Date().toISOString()
    };
    const next = [...calendarEventsRef.current, newEvent];
    setCalendarEvents(next);
    syncCalendarToCloud(next);
    showToast("일정을 추가했습니다.");
  };

  const handleUpdateCalendarEvent = ({ id, date, title, time, memo, color }) => {
    const next = calendarEventsRef.current.map((ev) =>
      ev.id === id
        ? { ...ev, date, title, time: time || "", memo: memo || "", color: color || "blue" }
        : ev
    );
    setCalendarEvents(next);
    syncCalendarToCloud(next);
    showToast("일정을 수정했습니다.");
  };

  const handleDeleteCalendarEvent = (eventId) => {
    const next = calendarEventsRef.current.filter((ev) => ev.id !== eventId);
    setCalendarEvents(next);
    syncCalendarToCloud(next);
    showToast("일정을 삭제했습니다.");
  };

  const syncTodosToCloud = async (nextTodos) => {
    if (!isFirebaseConfigured()) return;
    const res = await pushTodosToCloud(roomIdRef.current, nextTodos);
    if (!res.ok) {
      showToast(res.message || "TO-DO 클라우드 저장 중 오류가 발생했습니다.");
    }
  };

  const handleAddTodo = (text) => {
    const newTodo = {
      id: `todo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text,
      done: false,
      createdAt: new Date().toISOString()
    };
    const next = [newTodo, ...todoItemsRef.current];
    setTodoItems(next);
    syncTodosToCloud(next);
    showToast("할 일을 추가했습니다.");
  };

  const handleToggleTodo = (todoId) => {
    const next = todoItemsRef.current.map((item) =>
      item.id === todoId ? { ...item, done: !item.done } : item
    );
    setTodoItems(next);
    syncTodosToCloud(next);
  };

  const handleUpdateTodo = (todoId, text) => {
    const next = todoItemsRef.current.map((item) =>
      item.id === todoId ? { ...item, text } : item
    );
    setTodoItems(next);
    syncTodosToCloud(next);
    showToast("할 일을 수정했습니다.");
  };

  const handleDeleteTodo = (todoId) => {
    const next = todoItemsRef.current.filter((item) => item.id !== todoId);
    setTodoItems(next);
    syncTodosToCloud(next);
    showToast("할 일을 삭제했습니다.");
  };

  const handleClearCompletedTodos = () => {
    const next = todoItemsRef.current.filter((item) => !item.done);
    setTodoItems(next);
    syncTodosToCloud(next);
    showToast("완료된 할 일을 비웠습니다.");
  };

  const handleExportHandwritingToPage = (title, compositeInput) => {
    const nowStr = formatNowDateTime();
    const safeTitle = (title || "필기 메모").replace(/</g, "&lt;");
    const imageList = Array.isArray(compositeInput)
      ? compositeInput.filter(Boolean)
      : [compositeInput].filter(Boolean);
    const blocks = [
      {
        id: `hw_title_${Date.now()}`,
        type: "paragraph",
        html: `<p><strong>${safeTitle}</strong> (총 ${imageList.length}페이지)</p>`
      },
      ...imageList.map((src, idx) => ({
        id: `hw_blk_${Date.now()}_${idx}`,
        type: "paragraph",
        html: `<p style="font-size:12px;color:#6e6e73;margin-bottom:4px;">${idx + 1}페이지</p><p><img src="${src}" alt="${safeTitle} ${idx + 1}페이지" style="max-width:100%;border-radius:8px;border:1px solid rgba(0,0,0,0.08);" /></p>`
      }))
    ];
    const newPage = {
      id: `pg_${Date.now()}`,
      space: "Private",
      icon: "✍️",
      title: title || "필기 메모",
      cover: "",
      favorite: false,
      createdAt: nowStr,
      updatedAt: nowStr,
      comments: [],
      blocks
    };
    setPages((prev) => [newPage, ...prev]);
    handleNavigate({ type: "page", id: newPage.id });
    showToast(`필기 노트(${imageList.length}페이지)를 새 페이지로 내보냈습니다.`);
  };

  const handleSidebarToggle = () => {
    if (window.innerWidth >= 1024) {
      setSidebarCollapsedDesktop((v) => !v);
    } else {
      setSidebarOpenMobile((v) => !v);
    }
  };

  const currentPage =
    activeRoute.type === "page" ? pages.find((p) => p.id === activeRoute.id) : null;

  const breadcrumbLabel = (() => {
    if (activeRoute.type === "tasks") return "작업";
    if (activeRoute.type === "home") return "홈";
    if (activeRoute.type === "chat") return "채팅";
    if (activeRoute.type === "meetings") return "회의";
    if (activeRoute.type === "library") return "라이브러리";
    if (activeRoute.type === "notepad") return "필기 메모장";
    if (activeRoute.type === "calendar") return "달력";
    if (currentPage) return `${currentPage.icon ? `${currentPage.icon} ` : ""}${currentPage.title || "새 페이지"}`;
    return "Notion";
  })();

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpenMobile}
        isCollapsed={sidebarCollapsedDesktop}
        activeRoute={activeRoute}
        pages={pages}
        unreadCount={unreadCount}
        isDark={isDark}
        onCloseMobile={() => {
          if (window.innerWidth >= 1024) setSidebarCollapsedDesktop(true);
          else setSidebarOpenMobile(false);
        }}
        onNavigate={handleNavigate}
        onCreateNewPage={handleCreateNewPage}
        onCreateNewChat={handleCreateNewChat}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenInbox={() => setIsInboxOpen(true)}
        onToggleTheme={handleToggleTheme}
        onResetAll={handleResetAll}
      />

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn"
              onClick={handleSidebarToggle}
              aria-label="사이드바 열기/닫기"
            >
              <IconMenu />
            </button>
            <div className="breadcrumb" aria-label="현재 위치">
              <span>{currentPage ? currentPage.space : "L HQ"}</span>
              <span aria-hidden="true">/</span>
              <strong>{breadcrumbLabel}</strong>
              {currentPage?.space === "Private" && (
                <span className="privacy-pill">
                  <IconLock />
                  <span>비공개</span>
                </span>
              )}
            </div>
          </div>

          <div className="topbar-right">
            {isFirebaseConfigured() ? (
              <button
                type="button"
                className={`${hasUnsyncedChanges ? "btn-primary" : "btn-ghost"} cloud-save-btn`}
                onClick={handleManualCloudSave}
                disabled={isSavingCloud}
                title="클릭하여 현재 변경 사항을 Firebase에 저장"
              >
                <span className="cloud-save-label-full">
                  {isSavingCloud
                    ? "저장 중..."
                    : hasUnsyncedChanges
                    ? "☁️ 클라우드 저장"
                    : syncStatus === "error"
                    ? "⚠️ 다시 저장"
                    : "🟢 클라우드 저장됨"}
                </span>
                <span className="cloud-save-label-short">
                  {isSavingCloud
                    ? "저장중"
                    : hasUnsyncedChanges
                    ? "☁️ 저장"
                    : syncStatus === "error"
                    ? "⚠️ 재시도"
                    : "🟢 저장됨"}
                </span>
              </button>
            ) : (
              <span className="topbar-meta">로컬 저장</span>
            )}
            {currentPage && (
              <button
                type="button"
                className="icon-btn"
                aria-label="즐겨찾기 토글"
                title="즐겨찾기"
                onClick={() => {
                  handleUpdatePage(currentPage.id, { favorite: !currentPage.favorite });
                  showToast(
                    !currentPage.favorite ? "즐겨찾기에 추가했습니다." : "즐겨찾기에서 해제했습니다."
                  );
                }}
              >
                <IconStar filled={currentPage.favorite} />
              </button>
            )}
            <button
              type="button"
              className="btn-ghost share-btn"
              aria-label="현재 링크 공유"
              title="현재 링크 복사"
              onClick={async () => {
                try {
                  await navigator.clipboard?.writeText(window.location.href);
                  showToast("현재 링크를 복사했습니다.");
                } catch (err) {
                  console.warn("클립보드 복사 실패:", err);
                  showToast("이 환경에서는 자동 복사가 제한됩니다.");
                }
              }}
            >
              <IconShare width={15} height={15} />
              <span className="share-label">공유</span>
            </button>
            <button
              type="button"
              className={`icon-btn ${isFullscreen ? "pin-active" : ""}`}
              onClick={handleToggleFullscreen}
              aria-pressed={isFullscreen}
              aria-label={isFullscreen ? "전체화면 종료" : "전체화면 보기"}
              title={isFullscreen ? "전체화면 종료" : "전체화면 보기 (주소창 숨기기)"}
            >
              <IconMaximize active={isFullscreen} />
            </button>
            <button
              type="button"
              className={`icon-btn ${isToolbarPinned ? "pin-active" : ""}`}
              onClick={handleToggleToolbarPin}
              aria-pressed={isToolbarPinned}
              aria-label={isToolbarPinned ? "편집 도구 고정 해제" : "편집 도구 상단 고정"}
              title={isToolbarPinned ? "편집 도구 고정됨 (클릭 시 고정 해제)" : "편집 도구 고정 해제됨 (클릭 시 고정)"}
            >
              <IconPin filled={isToolbarPinned} />
            </button>
          </div>
        </header>

        <main className="page-container">
          {activeRoute.type === "tasks" && (
            <TasksDatabaseView
              tasks={tasks}
              customColumns={customColumns}
              onAddColumn={handleAddColumn}
              onUpdateTaskCustomField={handleUpdateTaskCustomField}
              onOpenModal={(cfg) => setModalState(cfg)}
              onCycleStatus={handleCycleStatus}
              onAiAutofill={handleAiAutofill}
              onNotify={showToast}
            />
          )}

          {activeRoute.type === "page" && (
            <PageEditorView
              page={currentPage}
              isToolbarPinned={isToolbarPinned}
              onUpdatePage={handleUpdatePage}
              onDeletePage={handleDeletePage}
              onOpenAi={() => setIsFloatingAiOpen(true)}
              onNavigateTasks={() => handleNavigate({ type: "tasks" })}
              onNotify={showToast}
            />
          )}

          {activeRoute.type === "home" && (
            <HomeView
              tasks={tasks}
              pages={pages}
              events={DEFAULT_EVENTS}
              onNavigate={handleNavigate}
              onCreateNewPage={handleCreateNewPage}
              onCreateNewChat={handleCreateNewChat}
            />
          )}

          {activeRoute.type === "chat" && (
            <ChatView
              messages={chatMessages}
              onAddMemo={handleAddMemo}
              onAskAi={handleAskAiInChat}
              onClearChat={handleCreateNewChat}
              onSaveToPage={handleSaveChatToPage}
            />
          )}

          {activeRoute.type === "meetings" && (
            <MeetingsView
              events={DEFAULT_EVENTS}
              onCreateMeetingNote={handleCreateMeetingNote}
            />
          )}

          {activeRoute.type === "library" && (
            <LibraryView
              pages={pages}
              onNavigate={handleNavigate}
              onApplyTemplate={handleApplyTemplate}
              onExportData={handleExportData}
              onImportData={handleImportData}
            />
          )}
          {activeRoute.type === "notepad" && (
            <HandwritingNoteView
              notes={handwritingNotes}
              onSaveNote={handleSaveHandwritingNote}
              onDeleteNote={handleDeleteHandwritingNote}
              onExportToPage={handleExportHandwritingToPage}
              onNotify={showToast}
            />
          )}
          {activeRoute.type === "calendar" && (
            <CalendarView
              events={calendarEvents}
              onAddEvent={handleAddCalendarEvent}
              onUpdateEvent={handleUpdateCalendarEvent}
              onDeleteEvent={handleDeleteCalendarEvent}
              todos={todoItems}
              onAddTodo={handleAddTodo}
              onToggleTodo={handleToggleTodo}
              onUpdateTodo={handleUpdateTodo}
              onDeleteTodo={handleDeleteTodo}
              onClearCompletedTodos={handleClearCompletedTodos}
            />
          )}
        </main>
      </div>

      {modalState && (
        <TaskDetailModal
          key={modalState.task?.id || modalState.defaultDueDate || "new"}
          modalState={modalState}
          onClose={() => setModalState(null)}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      )}

      <CommandSearchModal
        isOpen={isSearchOpen}
        tasks={tasks}
        pages={pages}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={handleNavigate}
        onOpenTask={(task) => setModalState({ task })}
      />

      <InboxModal
        isOpen={isInboxOpen}
        notifications={notifications}
        onClose={() => setIsInboxOpen(false)}
        onMarkAllRead={() => {
          setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
          showToast("모든 알림을 읽음 처리했습니다.");
        }}
      />

      <FloatingAiWidget
        tasks={tasks}
        pages={pages}
        isOpen={isFloatingAiOpen}
        onToggle={() => setIsFloatingAiOpen((v) => !v)}
      />

      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
