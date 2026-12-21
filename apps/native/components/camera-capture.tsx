import { FOOD_LOGGER_CAPTURE_COPY as COPY } from "@openvalens/api/presenters/food-logger-capture";
import { photoUploadProblem } from "@openvalens/api/photo-upload";
import { useLingui } from "@lingui/react/macro";
import { Camera, CameraView, type CameraView as CameraViewType } from "expo-camera";
import { File } from "expo-file-system";
import { Button } from "heroui-native";
import { useEffect, useRef, useState } from "react";
import { Linking, Text, View } from "react-native";

import { cameraAvailable } from "@/lib/camera-available";

type CameraState = "idle" | "asking" | "ready" | "denied" | "unavailable" | "failed";

/**
 * Takes one photo with the back camera and hands it over as a file: a meal
 * photo (#71) or a lab report (#654). It asks for camera permission only when
 * the member taps, says plainly when the camera is off or unavailable, and
 * hands over only a JPEG or PNG within the upload limit. Nothing is sent from
 * here; the caller asks for consent before any upload.
 *
 * Unmounting or disabling it drops whatever was in flight, so a photo taken
 * for one screen state never lands in another.
 */
export function CameraCapture({
  disabled = false,
  startLabel,
  onPhoto,
  onInvalid,
  height = 280,
}: {
  disabled?: boolean;
  /** The button that opens the camera ("Take a meal photo"). */
  startLabel: string;
  onPhoto: (file: File) => void;
  /** The photo is not a JPEG or PNG within the limit. */
  onInvalid: () => void;
  height?: number;
}) {
  const { i18n } = useLingui();
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<CameraState>("idle");
  const cameraRef = useRef<CameraViewType>(null);
  const sequence = useRef(0);
  const enabled = useRef(!disabled);
  enabled.current = !disabled;
  const isCurrent = (id: number) => sequence.current === id && enabled.current;

  useEffect(() => {
    sequence.current += 1;
    setActive(false);
    setReady(false);
    setState("idle");
  }, [disabled]);
  useEffect(
    () => () => {
      sequence.current += 1;
    },
    [],
  );

  const open = async () => {
    if (!enabled.current) return;
    const id = ++sequence.current;
    setState("asking");
    try {
      if (!(await cameraAvailable(() => CameraView.isAvailableAsync()))) {
        if (isCurrent(id)) setState("unavailable");
        return;
      }
      if (!isCurrent(id)) return;
      const permission = await Camera.requestCameraPermissionsAsync();
      if (!isCurrent(id)) return;
      if (!permission.granted) {
        setState("denied");
        return;
      }
      setReady(false);
      setActive(true);
      setState("ready");
    } catch {
      if (isCurrent(id)) setState("unavailable");
    }
  };

  const take = async () => {
    if (!enabled.current || !ready || !cameraRef.current) return;
    const id = sequence.current;
    const camera = cameraRef.current;
    try {
      const result = await camera.takePictureAsync({ quality: 0.8 });
      if (!isCurrent(id)) return;
      setActive(false);
      if (!result?.uri) {
        setState("failed");
        return;
      }
      const file = new File(result.uri);
      const extension = result.uri
        .split(/[?#]/, 1)[0]
        ?.toLowerCase()
        .match(/\.([a-z0-9]+)$/)?.[1];
      const inferredType =
        extension === "png"
          ? "image/png"
          : extension === "jpg" || extension === "jpeg"
            ? "image/jpeg"
            : "";
      const type = file.type || inferredType;
      if (photoUploadProblem({ size: file.size, type })) {
        onInvalid();
        return;
      }
      setState("idle");
      onPhoto(file);
    } catch {
      if (isCurrent(id)) {
        setActive(false);
        setState("failed");
      }
    }
  };

  return (
    <View className="gap-3">
      {active ? (
        <View className="gap-3">
          <CameraView
            ref={cameraRef}
            style={{ height, borderRadius: 16, overflow: "hidden" }}
            facing="back"
            onCameraReady={() => {
              if (enabled.current) setReady(true);
            }}
            onMountError={() => {
              if (enabled.current) {
                setActive(false);
                setState("failed");
              }
            }}
          />
          <Button isDisabled={!ready || disabled} onPress={() => void take()}>
            <Button.Label>{i18n._(COPY.takePhotoAction)}</Button.Label>
          </Button>
        </View>
      ) : (
        <Button isDisabled={disabled || state === "asking"} onPress={() => void open()}>
          <Button.Label>
            {state === "asking" ? i18n._(COPY.cameraOpening) : startLabel}
          </Button.Label>
        </Button>
      )}
      {state === "denied" ? (
        <View className="gap-2">
          <Text accessibilityLiveRegion="polite">{i18n._(COPY.cameraDenied)}</Text>
          <Button
            isDisabled={disabled}
            onPress={() => {
              if (enabled.current) void Linking.openSettings();
            }}
          >
            <Button.Label>{i18n._(COPY.openSettings)}</Button.Label>
          </Button>
        </View>
      ) : null}
      {state === "unavailable" || state === "failed" ? (
        <Text accessibilityLiveRegion="polite">{i18n._(COPY.cameraUnavailable)}</Text>
      ) : null}
    </View>
  );
}
