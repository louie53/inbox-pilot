import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./style.css";

// While developing, StrictMode runs every effect twice to catch mistakes, so requests are sent twice too.
// The built page sends them once.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
