import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    // Everything under /api goes on to the backend. Start that too: uv run uvicorn inbox_pilot.api:app
    // Not with --host: there is no sign-in yet, so everyone on the Wi-Fi could read the emails
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
});
