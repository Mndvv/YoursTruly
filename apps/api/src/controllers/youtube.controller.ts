import { Readable } from "node:stream";
import { Ytdl } from "@distube/ytdl-core";
import { Elysia, t } from "elysia";
import type { IYouTubeGateway } from "../gateways/IYouTubeGateway";
import { InstrumentalFinderService } from "../services/InstrumentalFinderService";

const ytdl = new Ytdl();

export function createYouTubeController(
  gateway: IYouTubeGateway,
  finder = new InstrumentalFinderService(gateway),
) {
  return new Elysia({ prefix: "/api/youtube" })
    .get(
      "/audio",
      async ({ query, set }) => {
        const id = query.id?.trim();
        if (!id) {
          set.status = 400;
          return { error: "Missing required query parameter: 'id'" };
        }
        try {
          const stream = ytdl.download(id, { filter: "audioonly" });
          set.headers["content-type"] = "audio/webm";
          set.headers["cache-control"] = "public, max-age=3600";
          return new Response(Readable.toWeb(stream) as unknown as ReadableStream);
        } catch (err: unknown) {
          set.status = 500;
          const message = err instanceof Error ? err.message : "Failed to stream audio";
          return { error: message };
        }
      },
      {
        query: t.Object({ id: t.String() }),
      },
    )
    .get(
      "/metadata",
      async ({ query, set }) => {
        try {
          const input = query.url ?? query.id;
          if (!input) {
            set.status = 400;
            return { error: "Missing required parameter: 'url' or 'id'" };
          }

          return await gateway.fetchMetadata(input);
        } catch (err: unknown) {
          set.status = 400;
          const message = err instanceof Error ? err.message : "Failed to fetch YouTube metadata";
          return { error: message };
        }
      },
      {
        query: t.Object({
          url: t.Optional(t.String()),
          id: t.Optional(t.String()),
        }),
      },
    )
    .get(
      "/search",
      async ({ query, set }) => {
        try {
          const q = query.q?.trim();
          if (!q) {
            set.status = 400;
            return { error: "Missing required query parameter: 'q'" };
          }
          const limit = query.limit ? Math.min(Number(query.limit), 20) : 10;
          return await gateway.search(q, limit);
        } catch (err: unknown) {
          set.status = 500;
          const message = err instanceof Error ? err.message : "Failed to search YouTube";
          return { error: message };
        }
      },
      {
        query: t.Object({
          q: t.String(),
          limit: t.Optional(t.String()),
        }),
      },
    )
    .get(
      "/find-instrumental",
      async ({ query, set }) => {
        try {
          const title = query.title?.trim();
          const artist = query.artist?.trim() || "";
          if (!title) {
            set.status = 400;
            return { error: "Missing required query parameter: 'title'" };
          }
          const targetSec = query.durationSec ? Number(query.durationSec) : undefined;
          return await finder.findInstrumental(title, artist, targetSec);
        } catch (err: unknown) {
          set.status = 500;
          const message = err instanceof Error ? err.message : "Failed to find instrumental";
          return { error: message };
        }
      },
      {
        query: t.Object({
          title: t.String(),
          artist: t.Optional(t.String()),
          durationSec: t.Optional(t.String()),
        }),
      },
    );
}
