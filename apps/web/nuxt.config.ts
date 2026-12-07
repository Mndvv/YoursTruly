// https://nuxt.com/docs/api/configuration/nuxt-config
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
  vite: {
    server: {
      host: true,
      allowedHosts: true,
    },
  },
  css: ["~/assets/css/fonts.css", "~/assets/css/theme.css"],
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || "",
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
