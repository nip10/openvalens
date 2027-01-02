/** This server's address as the phone app should store it. */
export function serverAddress(configured: string, origin: string): string {
  try {
    const url = new URL(configured, origin);
    if (!["http:", "https:"].includes(url.protocol)) return origin;
    return url.origin + url.pathname.replace(/\/+$/, "");
  } catch {
    return origin;
  }
}
