import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/notion.css";
import App from "./App";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("앱을 마운트할 #root 요소를 찾을 수 없습니다.");
}

createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
