import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: "0.0.0.0",
    port: 3002,
    strictPort: true,
    hmr: {
      port: 3002,
    },
    proxy: {
      "/api": "http://localhost:3000",
    },
    watch: {
      // O backend regrava server/data.json a cada alteração. Sem isso, o
      // watcher dispara full-reload e a sessão em memória volta ao login.
      ignored: ["**/server/**"],
    },
  },
});
