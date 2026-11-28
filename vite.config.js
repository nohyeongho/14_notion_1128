import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// [설계 의도]
// GitHub Pages(https://<user>.github.io/<repo>/) 하위 경로에서 정적 에셋(CSS/JS) 경로가
// 깨지지 않도록 상대 경로('./')를 기본 base로 사용한다.
export default defineConfig({
  base: "./",
  plugins: [react()]
});
