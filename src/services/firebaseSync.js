import { initializeApp, getApps } from "firebase/app";
import { doc, getFirestore, onSnapshot, setDoc } from "firebase/firestore";
import { firebaseConfig, isFirebaseConfigured } from "../config/firebaseConfig";

let dbInstance = null;

function getDb() {
  if (!isFirebaseConfigured()) return null;
  if (dbInstance) return dbInstance;
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  dbInstance = getFirestore(app);
  return dbInstance;
}

// URL의 ?room= 파라미터로 공용 워크스페이스 공간을 구분한다. (기본값: l-hq-shared)
export function getWorkspaceRoomId() {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get("room") || "l-hq-shared").trim();
    return raw.replace(/[^a-zA-Z0-9_-]/g, "") || "l-hq-shared";
  } catch {
    return "l-hq-shared";
  }
}

function sanitizeForFirestore(value) {
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
}

function formatFirestoreError(err, fallbackMsg) {
  const code = err?.code || "";
  if (code === "permission-denied") {
    return "Firebase 쓰기 권한이 없습니다. Firestore 규칙을 확인해 주세요.";
  }
  if (code === "resource-exhausted" || code === "invalid-argument") {
    return `저장 데이터 크기(1MB) 초과 또는 형식 오류입니다. (${code})`;
  }
  return code ? `${fallbackMsg} (${code})` : fallbackMsg;
}

/**
 * [설계 의도]
 * Firestore 단일 문서 1MB 제한을 넘지 않도록 작업·페이지/필기/달력/TO-DO를
 * 분리된 문서에 저장하고 실시간으로 통합 구독한다.
 */
export function subscribeWorkspace(roomId, { onData, onStatus, onError }) {
  const db = getDb();
  if (!db) {
    onStatus?.("local");
    return () => {};
  }

  onStatus?.("connecting");

  const mainRef = doc(db, "workspaces", roomId);
  const hwRef = doc(db, "workspaces", `${roomId}_handwriting`);
  const calRef = doc(db, "workspaces", `${roomId}_calendar`);
  const todoRef = doc(db, "workspaces", `${roomId}_todos`);

  const state = {
    mainLoaded: false,
    mainData: null,
    hwData: null,
    calData: null,
    todoData: null
  };

  const emitMerged = () => {
    if (!state.mainLoaded) return;
    const base = state.mainData || {};
    const merged = {
      ...base,
      handwritingNotes: state.hwData?.handwritingNotes ?? base.handwritingNotes,
      calendarEvents: state.calData?.calendarEvents ?? base.calendarEvents,
      todoItems: state.todoData?.todoItems ?? base.todoItems
    };
    const hasAny =
      state.mainData !== null ||
      state.hwData !== null ||
      state.calData !== null ||
      state.todoData !== null;
    onData?.(hasAny ? merged : null);
  };

  const handleError = (err) => {
    console.error("Firestore 실시간 구독 오류:", err);
    onStatus?.("error");
    const msg =
      err?.code === "permission-denied"
        ? "Firebase 보안 규칙 권한이 거부되었습니다. Firestore Rules를 확인해 주세요."
        : "클라우드 동기화 연결에 실패하여 로컬 모드로 동작합니다.";
    onError?.(msg);
  };

  const unsubMain = onSnapshot(
    mainRef,
    (snapshot) => {
      onStatus?.("synced");
      state.mainLoaded = true;
      state.mainData = snapshot.exists() ? snapshot.data() : null;
      emitMerged();
    },
    handleError
  );

  const unsubHw = onSnapshot(
    hwRef,
    (snapshot) => {
      state.hwData = snapshot.exists() ? snapshot.data() : null;
      emitMerged();
    },
    (err) => console.warn("필기 노트 구독 경고:", err)
  );

  const unsubCal = onSnapshot(
    calRef,
    (snapshot) => {
      state.calData = snapshot.exists() ? snapshot.data() : null;
      emitMerged();
    },
    (err) => console.warn("달력 일정 구독 경고:", err)
  );

  const unsubTodo = onSnapshot(
    todoRef,
    (snapshot) => {
      state.todoData = snapshot.exists() ? snapshot.data() : null;
      emitMerged();
    },
    (err) => console.warn("TO-DO 구독 경고:", err)
  );

  return () => {
    unsubMain();
    unsubHw();
    unsubCal();
    unsubTodo();
  };
}

/**
 * [설계 의도]
 * 변경된 작업·페이지·필기·달력·TO-DO 상태를 각각의 Firestore 문서에 저장한다.
 * 기존 단일 문서 1MB 초과 문제를 방지하기 위해 용량이 큰 필기 노트와 신규 기능을 분리 저장한다.
 */
export async function pushWorkspaceToCloud(roomId, payload) {
  const db = getDb();
  if (!db) return { ok: false, reason: "not_configured" };

  try {
    const now = new Date().toISOString();
    const mainRef = doc(db, "workspaces", roomId);
    const hwRef = doc(db, "workspaces", `${roomId}_handwriting`);
    const calRef = doc(db, "workspaces", `${roomId}_calendar`);
    const todoRef = doc(db, "workspaces", `${roomId}_todos`);

    const hwPayload = sanitizeForFirestore({
      handwritingNotes: Array.isArray(payload.handwritingNotes) ? payload.handwritingNotes : [],
      updatedAt: now
    });
    const calPayload = sanitizeForFirestore({
      calendarEvents: Array.isArray(payload.calendarEvents) ? payload.calendarEvents : [],
      updatedAt: now
    });
    const todoPayload = sanitizeForFirestore({
      todoItems: Array.isArray(payload.todoItems) ? payload.todoItems : [],
      updatedAt: now
    });
    const mainPayload = sanitizeForFirestore({
      tasks: Array.isArray(payload.tasks) ? payload.tasks : [],
      pages: Array.isArray(payload.pages) ? payload.pages : [],
      chatMessages: Array.isArray(payload.chatMessages) ? payload.chatMessages : [],
      updatedAt: now
    });

    await Promise.all([
      setDoc(hwRef, hwPayload),
      setDoc(calRef, calPayload),
      setDoc(todoRef, todoPayload)
    ]);
    await setDoc(mainRef, mainPayload);

    return { ok: true };
  } catch (err) {
    console.error("Firestore 저장 실패:", err);
    return {
      ok: false,
      reason: err?.code || "unknown",
      message: formatFirestoreError(err, "클라우드 저장 중 오류가 발생했습니다.")
    };
  }
}
