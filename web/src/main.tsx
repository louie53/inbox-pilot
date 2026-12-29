import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { connect } from "./api";
import { App } from "./App";
import "./style.css";

// The backend is at the same address as the page: Vite passes everything under /api on to it (vite.config.ts)
connect(location.origin);

// While developing, StrictMode runs every effect twice to catch mistakes, so requests are sent twice too.
// The built page sends them once.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
