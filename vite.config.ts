import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { VitePWA } from "vite-plugin-pwa"

import { cloudflare } from "@cloudflare/vite-plugin"

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: "generateSW",
      injectRegister: "script-defer",
      registerType: "prompt",
      includeAssets: ["favicon.svg", "apple-touch-icon.png", "offline.html", "offline-clock.svg"],
      manifest: {
        id: "/",
        name: "时间记录器",
        short_name: "时间记录",
        description: "记录时间线事件与年假休息安排。",
        lang: "zh-CN",
        start_url: "/#/",
        scope: "/",
        display: "standalone",
        background_color: "#f8fbf7",
        theme_color: "#1f5b48",
        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // Let navigation requests reach the network first so an offline launch
        // gets the dedicated fallback instead of a partially working auth UI.
        navigateFallback: null,
        globPatterns: ["**/*.{js,css,svg,woff,woff2}"],
        runtimeCaching: [
          {
            urlPattern: ({ sameOrigin, url }) => sameOrigin && url.pathname.startsWith("/api/"),
            handler: "NetworkOnly",
          },
          {
            urlPattern: ({ request }) => request.mode === "navigate",
            handler: "NetworkOnly",
            options: {
              precacheFallback: {
                fallbackURL: "/offline.html",
              },
            },
          },
        ],
      },
    }),
    cloudflare(),
  ],
  resolve: {
    dedupe: ["react", "react-dom"],
  },
})
