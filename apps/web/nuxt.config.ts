// https://nuxt.com/docs/api/configuration/nuxt-config
// In dev the browser reaches the API through the same-origin proxy below,
// so a localhost API base would point at the visitor's own machine.
const devApiBase = process.env.NODE_ENV === "development" ? "" : undefined;

export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  future: {
    compatibilityVersion: 4,
  },
  modules: ["@nuxtjs/tailwindcss"],
  devtools: { enabled: false },
  nitro: {
    devProxy: {
      "/api": { target: "http://localhost:4000/api", changeOrigin: true },
    },
  },
  // The built server proxies /api to the Bun API so the app is same-origin in production.
  routeRules: {
    "/api/**": {
      proxy: `${process.env.API_PROXY_TARGET || "http://127.0.0.1:4000"}/api/**`,
    },
  },
  vite: {
    server: {
      host: true,
      allowedHosts: true,
    },
  },
  css: ["~/assets/css/fonts.css", "~/assets/css/theme.css"],
  runtimeConfig: {
    public: {
      apiBase: devApiBase ?? (process.env.NUXT_PUBLIC_API_BASE || ""),
      turnstileSiteKey: process.env.NUXT_PUBLIC_TURNSTILE_SITE_KEY || "",
    },
  },
  app: {
    head: {
      title: "YoursTruly — OSS LingoClip",
      htmlAttrs: { lang: "en" },
      meta: [
        { charset: "utf-8" },
        {
          name: "viewport",
          content:
            "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content",
        },
        {
          name: "description",
          content:
            "Learn languages by listening to your favorite YouTube music videos with word-synced lyrics.",
        },
      ],
      link: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
      script: [
        {
          key: "theme-init",
          tagPosition: "head",
          innerHTML: `(function(){try{var s=localStorage.getItem("yt-theme");var d=s?s==="dark":!window.matchMedia("(prefers-color-scheme: light)").matches;document.documentElement.classList.toggle("light",!d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`,
        },
      ],
    },
  },
});
