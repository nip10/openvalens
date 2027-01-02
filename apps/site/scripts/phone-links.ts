/** Use the Play app signing certificate, never an upload or debug key. */
export function androidAssetLinks(fingerprint: string | undefined) {
  const sha256 = fingerprint?.trim();
  if (!sha256) return [];
  if (!/^(?:[0-9a-f]{2}:){31}[0-9a-f]{2}$/i.test(sha256)) {
    throw new Error("Invalid PLAY_APP_SIGNING_SHA256");
  }
  return [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.openvalens.app",
        sha256_cert_fingerprints: [sha256.toUpperCase()],
      },
    },
  ];
}
