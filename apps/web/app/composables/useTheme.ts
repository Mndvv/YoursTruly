import { computed, onMounted, ref } from "vue";

const STORAGE_KEY = "yt-theme";

// Module-level reactive state shared across all useTheme() calls.
// The class on <html> is set by an inline script before first paint, so this
// ref only mirrors it instead of deciding the theme after hydration.
const isDark = ref(true);

function readDomTheme() {
  if (typeof document === "undefined") return true;
  return !document.documentElement.classList.contains("light");
}

function applyTheme(dark: boolean) {
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("light", !dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }
  isDark.value = dark;
}

function resolveInitialTheme(): boolean {
  if (typeof window === "undefined") return true;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "light") return false;
  if (stored === "dark") return true;
  return !window.matchMedia("(prefers-color-scheme: light)").matches;
}

let systemListener: MediaQueryList | null = null;
const onSystemChange = () => {
  if (!localStorage.getItem(STORAGE_KEY)) applyTheme(resolveInitialTheme());
};

export function useTheme() {
  onMounted(() => {
    isDark.value = readDomTheme();
    if (!systemListener) {
      systemListener = window.matchMedia("(prefers-color-scheme: light)");
      systemListener.addEventListener("change", onSystemChange);
    }
  });

  function toggle() {
    const next = !isDark.value;
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // localStorage unavailable in some privacy browsers
    }
  }

  return { isDark: computed(() => isDark.value), toggle };
}
