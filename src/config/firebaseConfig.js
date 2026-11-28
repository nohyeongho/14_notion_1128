// [설계 의도]
// 사용자 Firebase 프로젝트('noti0n')의 웹 앱 설정값을 보관한다.
// 브라우저 클라이언트용 공개 식별자이며, 데이터 접근 제어는 Firestore 보안 규칙으로 관리한다.
export const firebaseConfig = {
  apiKey: "AIzaSyAboCQ8UTAkoRUJ5-tjn3QcdcSGRsyTXxI",
  authDomain: "noti0n.firebaseapp.com",
  projectId: "noti0n",
  storageBucket: "noti0n.firebasestorage.app",
  messagingSenderId: "120951816774",
  appId: "1:120951816774:web:732de19c678c3a02dc0047",
  measurementId: "G-D3LX99HW1V"
};

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}
