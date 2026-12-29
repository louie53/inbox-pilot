import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  // The key of the backend, from .env in the folder above. Only this server knows it, it never goes to the browser
  const { API_KEY = "" } = loadEnv(mode, "..", "API_KEY");

  return {
    plugins: [react()],
    server: {
      // Everything under /api goes on to the backend. Start that too: uv run uvicorn inbox_pilot.api:app
      // Not with --host: this server puts the key on every request, so everyone on the Wi-Fi could read the emails
      proxy: {
        "/api": {
          target: "http://127.0.0.1:8000",
          headers: { "X-API-Key": API_KEY },
        },
      },
    },
  };
});
