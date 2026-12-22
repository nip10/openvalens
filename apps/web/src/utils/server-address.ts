/** This server's address as the phone app should store it. */
export function serverAddress(configured: string, origin: string): string {
  try {
    return new URL(configured, origin).toString().replace(/\/+$/, "");
  } catch {
    return configured.replace(/\/+$/, "");
  }
}
