/**
 * Whether to try the camera. `CameraView.isAvailableAsync()` exists only on
 * the web build of expo-camera: on iOS and Android it throws. A throw means
 * "can't tell", so the camera is tried and reports problems through
 * `onMountError` instead. Only an explicit `false` means unavailable.
 */
export async function cameraAvailable(check: () => Promise<boolean>): Promise<boolean> {
  try {
    return await check();
  } catch {
    return true;
  }
}
