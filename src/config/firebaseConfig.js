// [설계 의도]
// Firebase 콘솔(프로젝트 설정 > 일반 > 내 앱 > 웹 앱)에서 발급받은 설정값을 여기에 입력한다.
// 값이 비어 있으면 앱은 오류 없이 자동으로 브라우저 localStorage 모드로 동작한다.
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}
