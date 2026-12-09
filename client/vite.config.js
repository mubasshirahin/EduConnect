import process from "node:process";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Override with API_PROXY_TARGET when port 5000 is taken (e.g. on Windows or macOS AirPlay).
      "/api": process.env.API_PROXY_TARGET || "http://localhost:5000",
    },
  },
});
