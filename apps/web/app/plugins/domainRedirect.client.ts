const NUMERICAL_IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;

function isRedirectableIp(hostname: string): boolean {
  return NUMERICAL_IPV4_REGEX.test(hostname) && hostname !== "127.0.0.1" && hostname !== "0.0.0.0";
}

export default defineNuxtPlugin(() => {
  if (typeof window === "undefined") return;

  const host = window.location.hostname;

  if (isRedirectableIp(host)) {
    const port = window.location.port ? `:${window.location.port}` : "";
    const target = `${window.location.protocol}//${host}.sslip.io${port}${window.location.pathname}${window.location.search}${window.location.hash}`;
    window.location.replace(target);
  }
});
