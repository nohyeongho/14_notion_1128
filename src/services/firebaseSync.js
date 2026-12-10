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

/**
 * [설계 의도]
 * Firestore의 'workspaces/{roomId}' 문서를 실시간 구독해,
 * 다른 사용자가 작성한 메모·작업을 새로고침 없이 즉시 반영한다.
 */
export function subscribeWorkspace(roomId, { onData, onStatus, onError }) {
  const db = getDb();
  if (!db) {
    onStatus?.("local");
    return () => {};
  }

  onStatus?.("connecting");
  const ref = doc(db, "workspaces", roomId);

  const unsubscribe = onSnapshot(
    ref,
    (snapshot) => {
      onStatus?.("synced");
      if (snapshot.exists()) {
        onData?.(snapshot.data());
      } else {
        onData?.(null);
      }
    },
    (err) => {
      console.error("Firestore 실시간 구독 오류:", err);
      onStatus?.("error");
      const msg =
        err?.code === "permission-denied"
          ? "Firebase 보안 규칙 권한이 거부되었습니다. Firestore Rules를 확인해 주세요."
          : "클라우드 동기화 연결에 실패하여 로컬 모드로 동작합니다.";
      onError?.(msg);
    }
  );

  return unsubscribe;
}

/**
 * [설계 의도]
 * 변경된 작업·페이지·메모 상태를 Firestore에 저장한다.
 * 네트워크 오류나 권한 오류가 발생해도 조용히 무시하지 않고 사용자에게 원인을 알린다.
 */
export async function pushWorkspaceToCloud(roomId, payload) {
  const db = getDb();
  if (!db) return { ok: false, reason: "not_configured" };

  try {
    const ref = doc(db, "workspaces", roomId);
    await setDoc(
      ref,
      {
        tasks: payload.tasks,
        pages: payload.pages,
        chatMessages: payload.chatMessages,
        handwritingNotes: Array.isArray(payload.handwritingNotes) ? payload.handwritingNotes : [],
        calendarEvents: Array.isArray(payload.calendarEvents) ? payload.calendarEvents : [],
        todoItems: Array.isArray(payload.todoItems) ? payload.todoItems : [],
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
    return { ok: true };
  } catch (err) {
    console.error("Firestore 저장 실패:", err);
    return {
      ok: false,
      reason: err?.code || "unknown",
      message:
        err?.code === "permission-denied"
          ? "Firebase 쓰기 권한이 없습니다. Firestore 규칙을 확인해 주세요."
          : "클라우드 저장 중 네트워크 오류가 발생했습니다."
    };
  }
}
