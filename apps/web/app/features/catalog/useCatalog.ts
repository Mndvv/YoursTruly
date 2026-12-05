import type { SongSummaryDto } from "@yourstruly/contracts";
import { onMounted, ref } from "vue";

export function useCatalog() {
  const config = useRuntimeConfig();
  const songs = ref<SongSummaryDto[]>([]);
  const isLoading = ref(true);
  const error = ref<string | null>(null);
  const notice = ref<string | null>(null);
  const isDeletingId = ref<string | null>(null);
  const isImporting = ref(false);
  const isExporting = ref(false);

  async function loadSongs() {
    isLoading.value = true;
    error.value = null;
    try {
      const res = await fetch(`${config.public.apiBase}/api/songs`);
      if (!res.ok) throw new Error("The server answered with an error.");
      songs.value = await res.json();
    } catch {
      error.value = "We could not reach the catalog. Check your connection and try again.";
    } finally {
      isLoading.value = false;
    }
  }

  async function exportCatalogue() {
    isExporting.value = true;
    try {
      const res = await fetch(`${config.public.apiBase}/api/songs/export`);
      if (!res.ok) throw new Error("Export failed.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const date = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `yourstruly-catalogue-${date}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showNotice("Catalogue exported.");
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : "Export failed.";
    } finally {
      isExporting.value = false;
    }
  }

  async function importCatalogue(file: File) {
    isImporting.value = true;
    error.value = null;
    try {
      const parsed = JSON.parse(await file.text());
      const res = await fetch(`${config.public.apiBase}/api/songs/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Import failed.");
      }
      const result = await res.json();
      showNotice(`Import complete: ${result.importedCount} added, ${result.skippedCount} skipped.`);
      await loadSongs();
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : "Could not read that file.";
    } finally {
      isImporting.value = false;
    }
  }

  function showNotice(msg: string) {
    notice.value = msg;
    setTimeout(() => {
      notice.value = null;
    }, 4000);
  }

  async function onDeleteSong(songId: string, songTitle: string) {
    if (typeof window !== "undefined" && !window.confirm(`Delete "${songTitle}"?`)) return;

    isDeletingId.value = songId;
    try {
      const token = localStorage.getItem(`yourstruly:editToken:${songId}`) || "";
      const res = await fetch(`${config.public.apiBase}/api/songs/${songId}`, {
        method: "DELETE",
        headers: token ? { "x-edit-token": token } : {},
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not delete that track.");
      }
      songs.value = songs.value.filter((s) => s.id !== songId);
      localStorage.removeItem(`yourstruly:editToken:${songId}`);
      showNotice(`Deleted "${songTitle}".`);
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : "Could not delete that track.";
    } finally {
      isDeletingId.value = null;
    }
  }

  onMounted(() => loadSongs());

  return {
    songs,
    isLoading,
    error,
    notice,
    isDeletingId,
    isImporting,
    isExporting,
    loadSongs,
    importCatalogue,
    exportCatalogue,
    onDeleteSong,
  };
}
