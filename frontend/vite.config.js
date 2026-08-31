import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// Offline-first config: precache the whole app shell so it boots with
// zero network after first load — required for the "no reliable internet"
// constraint in the problem statement.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,mp3}"],
      },
      manifest: {
        name: "PALASH Vernacular Teaching Assistant",
        short_name: "PALASH",
        start_url: "/",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#0f5132",
        icons: [],
      },
    }),
  ],
  server: { port: 5173 },
});
