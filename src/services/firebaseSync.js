import { initializeApp, getApps } from "firebase/app";
import { doc, getDoc, getFirestore, onSnapshot, setDoc } from "firebase/firestore";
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

const HW_CHUNK_MAX_LEN = 700000;

function sanitizeDocKeyPart(value) {
  return String(value || "").replace(/[^a-zA-Z0-9_-]/g, "_") || "item";
}

function splitStringIntoChunks(str, maxLen = HW_CHUNK_MAX_LEN) {
  const text = typeof str === "string" ? str : "";
  if (text.length <= maxLen) return [text];
  const chunks = [];
  for (let i = 0; i < text.length; i += maxLen) {
    chunks.push(text.slice(i, i + maxLen));
  }
  return chunks;
}

async function loadChunkedHandwritingNotes(db, roomId, manifestNotes) {
  const reconstructed = await Promise.all(
    manifestNotes.map(async (meta) => {
      const safeId = sanitizeDocKeyPart(meta.id);
      const counts = Array.isArray(meta.pageChunkCounts) ? meta.pageChunkCounts : [];
      const pages = await Promise.all(
        counts.map(async (chunkCount, pageIdx) => {
          const total = Number(chunkCount) > 0 ? Number(chunkCount) : 1;
          const chunkDocs = await Promise.all(
            Array.from({ length: total }, (_, chunkIdx) =>
              getDoc(doc(db, "workspaces", `${roomId}_hw_${safeId}_p${pageIdx}_c${chunkIdx}`))
            )
          );
          return chunkDocs.map((snap) => (snap.exists() ? snap.data()?.data || "" : "")).join("");
        })
      );
      return {
        id: meta.id,
        title: meta.title || "",
        paperStyle: meta.paperStyle || "blank",
        darkMode: Boolean(meta.darkMode),
        createdAt: meta.createdAt || "",
        updatedAt: meta.updatedAt || "",
        pages: pages.length > 0 ? pages : [""],
        dataUrl: pages[0] || ""
      };
    })
  );
  return reconstructed;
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

  let hwLoadVersion = 0;

  const unsubHw = onSnapshot(
    hwRef,
    async (snapshot) => {
      const version = ++hwLoadVersion;
      if (!snapshot.exists()) {
        state.hwData = null;
        emitMerged();
        return;
      }
      const raw = snapshot.data();
      if (raw?.chunked && Array.isArray(raw.notes)) {
        try {
          const notes = await loadChunkedHandwritingNotes(db, roomId, raw.notes);
          if (version !== hwLoadVersion) return;
          state.hwData = { handwritingNotes: notes };
          emitMerged();
        } catch (err) {
          console.error("분할 필기 노트 불러오기 실패:", err);
          onError?.(formatFirestoreError(err, "필기 노트를 불러오는 중 오류가 발생했습니다."));
        }
        return;
      }
      state.hwData = raw;
      emitMerged();
    },
    (err) => {
      console.warn("필기 노트 구독 경고:", err);
      if (err?.code === "permission-denied") {
        onError?.("필기 노트 클라우드 읽기 권한이 거부되었습니다. Firestore Rules를 확인해 주세요.");
      }
    }
  );

  const unsubCal = onSnapshot(
    calRef,
    (snapshot) => {
      state.calData = snapshot.exists() ? snapshot.data() : null;
      emitMerged();
    },
    (err) => {
      console.warn("달력 일정 구독 경고:", err);
      if (err?.code === "permission-denied") {
        onError?.("달력 일정 클라우드 읽기 권한이 거부되었습니다. Firestore Rules를 확인해 주세요.");
      }
    }
  );

  const unsubTodo = onSnapshot(
    todoRef,
    (snapshot) => {
      state.todoData = snapshot.exists() ? snapshot.data() : null;
      emitMerged();
    },
    (err) => {
      console.warn("TO-DO 구독 경고:", err);
      if (err?.code === "permission-denied") {
        onError?.("TO-DO 클라우드 읽기 권한이 거부되었습니다. Firestore Rules를 확인해 주세요.");
      }
    }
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

    const rawNotes = Array.isArray(payload.handwritingNotes) ? payload.handwritingNotes : [];
    const chunkWrites = [];
    const manifestNotes = rawNotes.map((note) => {
      const safeId = sanitizeDocKeyPart(note?.id);
      const notePages =
        Array.isArray(note?.pages) && note.pages.length > 0
          ? note.pages
          : [note?.dataUrl || ""];
      const pageChunkCounts = notePages.map((pageStr, pageIdx) => {
        const chunks = splitStringIntoChunks(pageStr, HW_CHUNK_MAX_LEN);
        chunks.forEach((chunkData, chunkIdx) => {
          const chunkRef = doc(db, "workspaces", `${roomId}_hw_${safeId}_p${pageIdx}_c${chunkIdx}`);
          chunkWrites.push(
            setDoc(
              chunkRef,
              sanitizeForFirestore({
                noteId: note?.id || safeId,
                pageIdx,
                chunkIdx,
                data: chunkData,
                updatedAt: now
              })
            )
          );
        });
        return chunks.length;
      });
      return {
        id: note?.id || safeId,
        title: note?.title || "",
        paperStyle: note?.paperStyle || "blank",
        darkMode: Boolean(note?.darkMode),
        createdAt: note?.createdAt || "",
        updatedAt: note?.updatedAt || "",
        pageChunkCounts
      };
    });

    const hwPayload = sanitizeForFirestore({
      chunked: true,
      notes: manifestNotes,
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
      ...chunkWrites,
      setDoc(calRef, calPayload),
      setDoc(todoRef, todoPayload)
    ]);
    await setDoc(hwRef, hwPayload);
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

async function pushCollectionDoc(roomId, suffix, fieldName, items, fallbackMsg) {
  const db = getDb();
  if (!db) return { ok: false, reason: "not_configured" };

  try {
    const targetRef = doc(db, "workspaces", `${roomId}_${suffix}`);
    const payload = sanitizeForFirestore({
      [fieldName]: Array.isArray(items) ? items : [],
      updatedAt: new Date().toISOString()
    });
    await setDoc(targetRef, payload);
    return { ok: true };
  } catch (err) {
    console.error(`${suffix} Firestore 저장 실패:`, err);
    return {
      ok: false,
      reason: err?.code || "unknown",
      message: formatFirestoreError(err, fallbackMsg)
    };
  }
}

/**
 * [설계 의도]
 * TO-DO 리스트 변경 시 전체 워크스페이스를 다시 쓰지 않고
 * 전용 문서(`workspaces/${roomId}_todos`)만 즉시 클라우드에 동기화한다.
 */
export function pushTodosToCloud(roomId, todoItems) {
  return pushCollectionDoc(
    roomId,
    "todos",
    "todoItems",
    todoItems,
    "TO-DO 클라우드 저장 중 오류가 발생했습니다."
  );
}

/**
 * [설계 의도]
 * 달력 일정 변경 시 전체 워크스페이스를 다시 쓰지 않고
 * 전용 문서(`workspaces/${roomId}_calendar`)만 즉시 클라우드에 동기화한다.
 */
export function pushCalendarToCloud(roomId, calendarEvents) {
  return pushCollectionDoc(
    roomId,
    "calendar",
    "calendarEvents",
    calendarEvents,
    "달력 일정 클라우드 저장 중 오류가 발생했습니다."
  );
}
