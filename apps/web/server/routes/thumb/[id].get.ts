import { createError, defineEventHandler, getRouterParam, setResponseHeader } from "h3";

const VIDEO_ID = /^[\w-]{11}$/;

// 1x1 transparent PNG: cards keep their gradient sleeve instead of logging a failed request.
const BLANK_COVER = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id") ?? "";
  if (!VIDEO_ID.test(id)) {
    throw createError({ statusCode: 404, statusMessage: "Unknown video" });
  }

  setResponseHeader(event, "Cache-Control", "public, max-age=86400, immutable");
  try {
    const image = await $fetch<ArrayBuffer>(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`, {
      responseType: "arrayBuffer",
      retry: 0,
    });
    setResponseHeader(event, "Content-Type", "image/jpeg");
    return new Uint8Array(image);
  } catch {
    setResponseHeader(event, "Content-Type", "image/png");
    return BLANK_COVER;
  }
});
