import { defineEventHandler, getRequestHeader, sendRedirect } from "h3";

const NUMERICAL_IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;

function isRedirectableIp(hostname: string): boolean {
  return NUMERICAL_IPV4_REGEX.test(hostname) && hostname !== "127.0.0.1" && hostname !== "0.0.0.0";
}

export default defineEventHandler((event) => {
  const hostHeader = getRequestHeader(event, "host");
  if (!hostHeader) return;

  const [hostname, port] = hostHeader.split(":");
  if (isRedirectableIp(hostname)) {
    const protocol = getRequestHeader(event, "x-forwarded-proto") || "http";
    const portSuffix = port ? `:${port}` : "";
    const target = `${protocol}://${hostname}.sslip.io${portSuffix}${event.path || "/"}`;
    return sendRedirect(event, target, 302);
  }
});
