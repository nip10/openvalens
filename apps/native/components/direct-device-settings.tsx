import { Button } from "heroui-native";
import { Bluetooth, ShieldCheck } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Alert, AppState, Linking, Platform, Text, TextInput, View } from "react-native";
import { useFocusEffect } from "expo-router";
import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";

import { Details, Icon, Section, Sheet, StatusPill } from "@/components/bloom";
import { ListRow } from "@/components/list-row";
import { reportDirectDeviceFailure } from "@/lib/error-reporting";
import { getHuaweiModel } from "@/lib/direct-devices/models/huawei";
import type { HuaweiModel, HuaweiModelId } from "@/lib/direct-devices/models/huawei";
import { getGarminModel, garminUsesRfcommFileTransfer } from "@/lib/direct-devices/models/garmin";
import type { GarminModel, GarminModelId } from "@/lib/direct-devices/models/garmin";
import { getBleGattModel } from "@/lib/direct-devices/models/ble-gatt";
import type { BleGattModel, BleGattModelId } from "@/lib/direct-devices/models/ble-gatt";
import { getBangleJsModel } from "@/lib/direct-devices/models/bangle-js";
import type { BangleJsModel, BangleJsModelId } from "@/lib/direct-devices/models/bangle-js";
import { getMoyoungModel } from "@/lib/direct-devices/models/moyoung";
import type { MoyoungModel, MoyoungModelId } from "@/lib/direct-devices/models/moyoung";
import { getFitProModel } from "@/lib/direct-devices/models/fitpro";
import type { FitProModel, FitProModelId } from "@/lib/direct-devices/models/fitpro";
import { getBleScaleModel } from "@/lib/direct-devices/models/ble-scale";
import type { BleScaleModel, BleScaleModelId } from "@/lib/direct-devices/models/ble-scale";
import { describeArboleafCheck, type ArboleafCheck } from "@/lib/direct-devices/protocol/qn-scale";
import { getCasioModel } from "@/lib/direct-devices/models/casio";
import type { CasioModel, CasioModelId } from "@/lib/direct-devices/models/casio";
import { getPebbleModel } from "@/lib/direct-devices/models/pebble";
import { parseFossilAuthKey } from "@/lib/direct-devices/protocol/fossil-hr";
import type { PebbleModel, PebbleModelId } from "@/lib/direct-devices/models/pebble";
import { getColmiRingModel } from "@/lib/direct-devices/models/colmi-ring";
import type { ColmiRingModel, ColmiRingModelId } from "@/lib/direct-devices/models/colmi-ring";
import { getGloryFitModel } from "@/lib/direct-devices/models/gloryfit";
import type { GloryFitModel, GloryFitModelId } from "@/lib/direct-devices/models/gloryfit";
import { getHuamiLegacyModel } from "@/lib/direct-devices/models/huami-legacy";
import type {
  HuamiLegacyModel,
  HuamiLegacyModelId,
} from "@/lib/direct-devices/models/huami-legacy";
import { getXiaomiModel } from "@/lib/direct-devices/models/xiaomi";
import type { XiaomiModel, XiaomiModelId } from "@/lib/direct-devices/models/xiaomi";
import { getZeppOsModel } from "@/lib/direct-devices/models/zepp-os";
import type { ZeppOsModel, ZeppOsModelId } from "@/lib/direct-devices/models/zepp-os";
import {
  detectBluetoothLeHardware,
  isDirectBluetoothUnavailable,
} from "@/lib/direct-devices/setup/bluetooth-availability";
import {
  directDeviceIntroNotes,
  phonePlatform,
  platformSyncCaveat,
} from "@/lib/direct-devices/platform-notes";
import type { DirectDeviceFamily } from "@/lib/direct-devices/setup/types";
import { describeDeviceSupport } from "@/lib/direct-devices/support-status";
import type { OpenValensDeviceSupport } from "@/lib/direct-devices/support-status";
import type { PlatformCaveat } from "@openvalens/health-record/device-platform-support";
import { createHelioSyncController } from "@/lib/direct-devices/sync/controller";
import type {
  HelioSyncContext,
  HelioSyncController,
  HelioSyncSnapshot,
} from "@/lib/direct-devices/sync/types";

/** This phone's platform; fixed for the app's lifetime. */
const PHONE_PLATFORM = phonePlatform(Platform.OS);
/** How long a search runs before the panel says what to check. */
const NOTHING_FOUND_AFTER_MS = 20_000;
/** Platform-dependent clauses of the intro, from the shared iPhone/Android data. */
const INTRO_NOTES = directDeviceIntroNotes(PHONE_PLATFORM);

const initialSnapshot: HelioSyncSnapshot = Object.freeze({
  phase: "idle",
  bindings: Object.freeze([]),
  selectedBindingId: null,
  nearbyDevices: Object.freeze([]),
  connectedDeviceId: null,
  connectedModelId: null,
  connectedFamily: null,
  capabilities: Object.freeze({ stepsHistory: false, liveCapture: false, historySync: false }),
  bluetooth: "unknown",
  errorCode: null,
  capturedMinutes: 0,
  pendingEnvelopes: 0,
  blockedIdentityEnvelopes: 0,
  connectionGeneration: 0,
  acceptedEnvelopes: 0,
  queuedEnvelopes: 0,
  publication: null,
  isBusy: false,
  canSync: false,
});

type AnyDirectDeviceModel =
  | ZeppOsModel
  | XiaomiModel
  | HuaweiModel
  | GarminModel
  | BleGattModel
  | BangleJsModel
  | MoyoungModel
  | FitProModel
  | BleScaleModel
  | ColmiRingModel
  | GloryFitModel
  | HuamiLegacyModel
  | CasioModel
  | PebbleModel;

/**
 * Registry lookup for a snapshot model id across all eight device families.
 * The sync snapshot types the field as a plain string, so the casts live here
 * at the boundary. Zepp OS is checked first, matching the setup controller's
 * matcher order (one Xiaomi-named model also ships a Zepp OS coordinator);
 * Bangle.js sits between the generic GATT sensors and the scales for the same
 * reason.
 */
function lookupModel(
  modelId: string | null | undefined,
): { model: AnyDirectDeviceModel; family: DirectDeviceFamily } | undefined {
  if (!modelId) return undefined;
  const zepp = getZeppOsModel(modelId as ZeppOsModelId);
  if (zepp) return { model: zepp, family: "zepp_os" };
  const xiaomi = getXiaomiModel(modelId as XiaomiModelId);
  if (xiaomi) return { model: xiaomi, family: "xiaomi" };
  const huawei = getHuaweiModel(modelId as HuaweiModelId);
  if (huawei) return { model: huawei, family: "huawei" };
  const garmin = getGarminModel(modelId as GarminModelId);
  if (garmin) return { model: garmin, family: "garmin" };
  const bleGatt = getBleGattModel(modelId as BleGattModelId);
  if (bleGatt) return { model: bleGatt, family: "ble_gatt" };
  const bangleJs = getBangleJsModel(modelId as BangleJsModelId);
  if (bangleJs) return { model: bangleJs, family: "bangle_js" };
  const moyoung = getMoyoungModel(modelId as MoyoungModelId);
  if (moyoung) return { model: moyoung, family: "moyoung" };
  const fitpro = getFitProModel(modelId as FitProModelId);
  if (fitpro) return { model: fitpro, family: "fitpro" };
  const huamiLegacy = getHuamiLegacyModel(modelId as HuamiLegacyModelId);
  if (huamiLegacy) return { model: huamiLegacy, family: "huami_legacy" };
  const gloryFit = getGloryFitModel(modelId as GloryFitModelId);
  if (gloryFit) return { model: gloryFit, family: "gloryfit" };
  const bleScale = getBleScaleModel(modelId as BleScaleModelId);
  if (bleScale) return { model: bleScale, family: "ble_scale" };
  const colmiRing = getColmiRingModel(modelId as ColmiRingModelId);
  if (colmiRing) return { model: colmiRing, family: "colmi_ring" };
  const casio = getCasioModel(modelId as CasioModelId);
  if (casio) return { model: casio, family: "casio" };
  const pebble = getPebbleModel(modelId as PebbleModelId);
  if (pebble) return { model: pebble, family: "pebble" };
  return undefined;
}

/** Registry display name for a matched model, falling back to the raw label. */
function modelLabel(modelId: string | null | undefined, fallback: string): string {
  return lookupModel(modelId)?.model.displayName ?? fallback;
}

export function DirectDeviceSettings({
  context,
  scanRequest = 0,
}: {
  context: HelioSyncContext | null;
  /** Each new number starts one search for nearby devices. */
  scanRequest?: number;
}) {
  const scopeKey = context
    ? `${context.serverUrl}:${context.sessionId}:${context.userId}:${context.organizationId}`
    : null;
  const controller = useMemo(() => {
    if (!context) return null;
    return createHelioSyncController(context);
  }, [scopeKey]);

  useEffect(() => {
    if (!controller) return;
    const appState = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        void controller.cancel().catch(() => {});
      }
    });
    void controller.refreshBindings().catch(() => {});
    return () => {
      appState.remove();
      void controller.dispose().catch(() => {});
    };
  }, [controller]);
  useFocusEffect(
    useCallback(
      () => () => {
        if (controller) void controller.cancel().catch(() => {});
      },
      [controller],
    ),
  );

  return <HelioPanel controller={controller} scanRequest={scanRequest} />;
}

function ArboleafResult({ check }: { check: ArboleafCheck }) {
  const { t } = useLingui();
  const messages: Record<ArboleafCheck["status"], string> = {
    match: t`This scale matches a known CS10K Bluetooth format. Weight sync is still experimental and disabled.`,
    unconfirmed: t`The scale reported a known QN format. Its model could not be confirmed.`,
    conflict: t`The model and Bluetooth format disagree. Check the label underneath the scale.`,
    unsupported: t`This scale uses a different Bluetooth format.`,
    invalid: t`The scale sent incomplete or damaged device information. Try again.`,
    timeout: t`No device information arrived. Close the scale’s app, wake the scale and try again.`,
    failed: t`The Bluetooth check failed. Keep the scale awake and try again.`,
  };
  return (
    <View className="gap-1" accessibilityLiveRegion="polite">
      <Text className="font-sans text-base font-medium text-ink">{t`Arboleaf CS10K check`}</Text>
      <Text className="font-sans text-sm leading-relaxed text-ink-2">{messages[check.status]}</Text>
      <Text selectable className="font-sans text-sm text-ink-3">
        {describeArboleafCheck(check)}
      </Text>
    </View>
  );
}

function HelioPanel({
  controller,
  scanRequest,
}: {
  controller: HelioSyncController | null;
  scanRequest: number;
}) {
  const snapshot = useSyncExternalStore(
    controller?.subscribe ?? (() => () => {}),
    controller?.getSnapshot ?? (() => initialSnapshot),
    () => initialSnapshot,
  );
  const { t, i18n } = useLingui();
  const [authKey, setAuthKey] = useState("");
  const [working, setWorking] = useState(false);
  // Read once: a phone without BLE hardware (#524) never starts a scan.
  const [hasBluetoothLe] = useState(() => detectBluetoothLeHardware());
  const bluetoothUnavailable = isDirectBluetoothUnavailable({
    hasBluetoothLe,
    bluetooth: snapshot.bluetooth,
  });
  // Fossil keys are parsed the upstream way (spaces and any "0x" allowed).
  const validKey =
    snapshot.connectedFamily === "fossil_hr"
      ? parseFossilAuthKey(authKey) !== null
      : /^(?:0x)?[0-9a-fA-F]{32}$/.test(authKey.trim());
  const busy = working || snapshot.isBusy;
  const run = (action: () => Promise<void>, allowWhileBusy = false) => {
    if (busy && !allowWhileBusy) return;
    setWorking(true);
    void action()
      .catch(() => {})
      .finally(() => setWorking(false));
  };
  // A search never ends by itself: after a while with no match, say what helps.
  const searchingWithoutMatch =
    snapshot.phase === "scanning" && snapshot.nearbyDevices.length === 0;
  const [nothingFound, setNothingFound] = useState(false);
  useEffect(() => {
    setNothingFound(false);
    if (!searchingWithoutMatch) return;
    const timer = setTimeout(() => {
      setNothingFound(true);
      reportDirectDeviceFailure({ step: "scan", family: null, code: "NO_DEVICE_FOUND" });
    }, NOTHING_FOUND_AFTER_MS);
    return () => clearTimeout(timer);
  }, [searchingWithoutMatch]);
  const handledScan = useRef(scanRequest);
  useEffect(() => {
    // Saved devices load when the screen opens: the search waits for them.
    if (handledScan.current === scanRequest || snapshot.phase === "loading_bindings") return;
    handledScan.current = scanRequest;
    // Already searching, syncing or connected: the panel shows that instead.
    if (!controller || busy || bluetoothUnavailable || snapshot.connectedDeviceId) return;
    run(() => controller.startScan());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanRequest, snapshot.phase]);
  const handoff = () => {
    if (!controller || !validKey || busy || !snapshot.canSync) return;
    const key = authKey.trim();
    setAuthKey("");
    if (working) return;
    setWorking(true);
    void controller
      .syncSteps(key)
      .catch(() => {})
      .finally(() => setWorking(false));
  };
  // Huawei auth is automatic, so its sync action carries no user key.
  const handoffWithoutKey = () => {
    if (!controller || busy || !snapshot.canSync) return;
    if (working) return;
    setWorking(true);
    void controller
      .syncSteps("")
      .catch(() => {})
      .finally(() => setWorking(false));
  };
  const phaseLabel: Record<HelioSyncSnapshot["phase"], string> = {
    idle: t`Ready`,
    loading_bindings: t`Loading saved devices…`,
    scanning: t`Finding nearby devices…`,
    connecting: t`Connecting…`,
    connected: t`Device connected`,
    authenticating: t`Authenticating…`,
    discovering_services: t`Checking device services…`,
    fetching: t`Reading step history…`,
    capturing: t`Saving captured minutes…`,
    uploading: t`Sending saved minutes…`,
    processing: t`Server is processing minutes…`,
    cancelled: t`Sync cancelled`,
    error: t`Sync needs attention`,
  };
  const selected = snapshot.bindings.find(
    (binding) => binding.deviceId === snapshot.selectedBindingId,
  );
  const statusTone =
    snapshot.phase === "error"
      ? "warn"
      : snapshot.phase === "connected" || snapshot.phase === "processing"
        ? "good"
        : "neutral";
  const policy = snapshot.publication;
  const connected = lookupModel(snapshot.connectedModelId);
  const connectedFamily = snapshot.connectedFamily;
  const isCompatibleBinding = Boolean(
    selected?.family &&
    selected.family === connectedFamily &&
    selected.modelId &&
    selected.modelId === snapshot.connectedModelId,
  );
  const needsIdentityConfirmation = Boolean(
    selected && !selected.family && snapshot.connectedDeviceId && connected && !busy,
  );
  const canSyncSelected = Boolean(
    selected &&
    snapshot.connectedDeviceId &&
    isCompatibleBinding &&
    snapshot.capabilities.stepsHistory &&
    snapshot.canSync &&
    !busy,
  );
  const openIdentityConfirmation = () => {
    const bindingId = selected?.deviceId;
    const connectedDeviceId = snapshot.connectedDeviceId;
    const family = snapshot.connectedFamily;
    const modelId = snapshot.connectedModelId;
    const connectionGeneration = snapshot.connectionGeneration;
    if (
      busy ||
      !controller ||
      !bindingId ||
      !connectedDeviceId ||
      !family ||
      !modelId ||
      !lookupModel(modelId)
    )
      return;
    const target = Object.freeze({ connectedDeviceId, family, modelId, connectionGeneration });
    const capturedModelLabel = lookupModel(modelId)?.model.displayName ?? modelId;
    Alert.alert(
      t`Confirm device identity`,
      t`Assign this saved binding to ${capturedModelLabel}? Only continue if its previous captures belong to this device. Otherwise create a new binding.`,
      [
        { text: t`Cancel`, style: "cancel" },
        {
          text: t`Assign to this device`,
          onPress: () => {
            if (!busy) run(() => controller.confirmBindingIdentity(bindingId, target));
          },
        },
      ],
    );
  };
  // A connected device wins; otherwise show the status of the selected saved
  // binding, so a saved device is not status-less before the next connection.
  const savedFocus =
    !snapshot.connectedDeviceId && selected?.family && selected.modelId
      ? lookupModel(selected.modelId)
      : undefined;
  const focus = connected ?? savedFocus;
  const focusName = connected
    ? connected.model.displayName
    : (selected?.displayName ??
      (selected?.modelId ? modelLabel(selected.modelId, t`Saved device`) : null));
  const focusSupport = focus
    ? describeDeviceSupport({
        family: focus.family,
        modelId: focus.model.id,
        transportValidated: focus.model.transportValidated,
        records: "records" in focus.model ? focus.model.records : undefined,
        sync: "sync" in focus.model ? focus.model.sync : undefined,
      })
    : null;
  // OpenValens status is the trust-relevant line and never claims more than the
  // family implements; the upstream rating below it is attributed reference data.
  const openValensStatusText: Record<OpenValensDeviceSupport, string> = {
    zepp_os_validated: t`Zepp OS transport, authentication and history are validated at source level for this model: per-minute steps, heart rate and sleep. Not hardware-verified.`,
    zepp_os_shared: t`Shared Zepp OS transport (per-minute steps, heart rate and sleep; older models' sleep is estimated from activity minutes); not validated for this model. Not hardware-verified.`,
    xiaomi_shared: t`Shared Xiaomi protobuf transport; not device-validated for this model. Not hardware-verified.`,
    huawei_history_sync: t`History sync on connection for exact-minute steps, heart rate and sleep (BLE models only); not hardware-verified.`,
    huawei_connection_only: t`Syncs over Bluetooth Classic on Android; the first sync may ask you to confirm pairing on the watch. Connection checks only on iPhone. Not hardware-verified.`,
    garmin_history_sync: t`FIT file sync on connection for exact-minute steps, heart rate and sleep; not hardware-verified.`,
    garmin_connection_only: t`Connection checks only; this model carries no health-monitoring FIT files. Not hardware-verified.`,
    garmin_edge_rfcomm_sync: t`Syncs recorded rides on Android, over Bluetooth Classic when the device lists no files over Bluetooth LE. Connection checks only on iPhone. Not hardware-verified.`,
    ble_gatt_live_capture: t`Live capture while connected; not hardware-verified. No history backfill. Samples are sent only when you tap “Retry upload”.`,
    ble_scale_live_capture: t`Live weight capture while connected; not hardware-verified. Some scales also report stored measurements on connection. Samples are sent only when you tap “Retry upload”.`,
    ble_scale_connection_only: t`Connection checks only; measurement capture is not implemented for this model yet. Not hardware-verified.`,
    colmi_ring_history_sync: t`History sync on connection for steps, heart rate and sleep; not hardware-verified.`,
    bangle_js_history_sync: t`History sync on connection for steps and heart rate, plus live heart rate while connected; not hardware-verified.`,
    gloryfit_history_sync: t`History sync on connection for steps, heart rate and sleep; not hardware-verified.`,
    huami_legacy_steps_history: t`History sync on connection for step-by-minute records, heart rate and sleep; not hardware-verified.`,
    moyoung_history_sync: t`History sync on connection for heart rate and sleep; steps are not supported because the watch only reports daily totals. Not hardware-verified.`,
    fitpro_history_sync: t`History sync on connection for 15-minute step buckets, staged sleep and realtime heart rate; not hardware-verified.`,
    casio_steps_history: t`History sync on connection for hourly step buckets only; the Casio protocol carries no heart rate or sleep data. Not hardware-verified.`,
    casio_connection_only: t`Connection checks only; the Casio protocol has no recorded-data path for this model. Not hardware-verified.`,
    pebble_history_sync: t`Steps, sleep and (where the watch has a sensor) heart rate sync when you tap “Sync steps”; each record is saved on the phone before the watch may delete it. Not hardware-verified.`,
    fossil_hr_history_sync: t`Per-minute steps and heart rate sync when you enter the watch's 16-byte key and tap “Sync steps”. The watch's activity file is saved on this phone before the watch is told to delete it. Sleep is not synced for these watches. Not hardware-verified.`,
    pebble_bt_classic_unsupported: t`Not supported: this Pebble talks to phones over Bluetooth Classic, which this Bluetooth LE stack does not implement. Not hardware-verified.`,
  };
  // iPhone limits on sync, from the shared platform data (see PLATFORM_CAVEATS).
  const platformCaveatText: Record<PlatformCaveat, string> = {
    mac_address_bonding: t`On iPhone, some Huawei/Honor watches can't finish pairing, because iPhone hides the Bluetooth address they need. Those watches sync on Android only.`,
    already_paired: t`On iPhone, pair the watch with the phone first, for example in the Pebble app. The app can start pairing on Android only.`,
  };
  const focusCaveat = focus
    ? platformSyncCaveat({ family: focus.family, modelId: focus.model.id }, PHONE_PLATFORM)
    : null;
  const huaweiIntroNote = [
    INTRO_NOTES.huaweiBtClassicSyncs
      ? t`Their Bluetooth Classic watches sync the same data; the first sync may ask you to confirm pairing on the watch.`
      : t`Their Bluetooth Classic watches sync on Android only; on this phone they support connection checks only.`,
    INTRO_NOTES.huaweiMacCaveat
      ? t`On iPhone, some of their Bluetooth LE watches can't finish pairing, because iPhone hides the Bluetooth address they need.`
      : null,
  ]
    .filter(Boolean)
    .join(" ");
  const garminIntroNote = INTRO_NOTES.garminEdgeSyncs
    ? t`Garmin Edge bike computers sync recorded rides; other Garmin devices support connection checks only.`
    : t`Garmin Edge bike computers sync recorded rides on Android only; on this phone they support connection checks only, like other Garmin devices.`;
  const upstreamLevelText = {
    high: t`high`,
    most: t`most`,
    partial: t`partial`,
    poor: t`poor`,
    unknown: t`unknown`,
  } as const;
  const upstreamStatus = (() => {
    if (!focusSupport) return null;
    if (!focusSupport.upstream.listed) return t`Not listed in the Gadgetbridge catalog.`;
    const level = upstreamLevelText[focusSupport.upstream.featureLevel];
    return focusSupport.upstream.experimental
      ? t`Gadgetbridge feature level: ${level} · experimental`
      : t`Gadgetbridge feature level: ${level}`;
  })();

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") setAuthKey("");
    });
    return () => sub.remove();
  }, []);
  useFocusEffect(useCallback(() => () => setAuthKey(""), []));
  useEffect(() => {
    setAuthKey("");
  }, [controller, snapshot.selectedBindingId, snapshot.connectedDeviceId]);

  const authKeyPanel = (
    <>
      <View className="gap-2">
        <Text className="font-sans text-sm font-medium text-ink-2">{t`Device authentication key`}</Text>
        <TextInput
          value={authKey}
          onChangeText={setAuthKey}
          // Fossil keys are often written with spaces or a 0x per byte.
          maxLength={connectedFamily === "fossil_hr" ? 96 : 34}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          textContentType="none"
          accessibilityLabel={t`Device authentication key`}
          placeholder={t`32 hexadecimal characters (16 bytes)`}
          className="rounded-xl border border-rule bg-paper px-3 py-2.5 font-sans text-base text-ink"
        />
        <Text className="font-sans text-sm text-ink-3">{t`Enter the 16-byte (32 hexadecimal character) key already configured for this device. Do not enter your vendor account password.`}</Text>
        <Text
          onPress={() =>
            void Linking.openURL(
              connectedFamily === "fossil_hr"
                ? "https://gadgetbridge.org/basics/pairing/fossil-server/"
                : "https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/",
            )
          }
          className="font-sans text-sm font-medium text-signal underline"
        >{t`Gadgetbridge pairing help`}</Text>
      </View>
      <View className="flex-row flex-wrap gap-2">
        <Button onPress={handoff} isDisabled={!validKey || !canSyncSelected}>
          <Button.Label>{t`Sync steps`}</Button.Label>
        </Button>
      </View>
    </>
  );

  return (
    <Section title={t`Direct devices`} icon={Bluetooth} tone="signal">
      <Sheet className="gap-3">
        <Details summary={t`How direct devices work`}>
          <Text className="font-sans text-sm leading-relaxed text-ink-2">
            {t`Experimental direct Bluetooth support for several kinds of devices. Zepp OS devices sync per-minute steps, heart rate and sleep in the foreground (older models' sleep is estimated from activity minutes); Xiaomi devices sync step history. BLE GATT health sensors (heart rate, blood pressure, temperature) record live while connected, and a PineTime running InfiniTime reports live heart rate the same way. Bluetooth smart scales record weight live, and some also report stored measurements on connection. Colmi and Yawell smart rings sync stored step, heart-rate and sleep history on connection. Bangle.js watches sync stored step and heart-rate history on connection and keep reporting live heart rate. Moyoung/Da Fit watches sync stored heart-rate and sleep history on connection; they report steps as daily totals only, so steps are not synced. FitPro bands sync 15-minute step buckets, staged sleep and realtime heart rate on connection. GloryFit watches sync stored step, heart-rate and sleep history on connection. Legacy Huami (Amazfit/Mi Band) watches sync exact-minute steps, heart rate and sleep when you enter their 16-byte key. Huawei/Honor BLE bands and watches sync exact-minute steps, heart rate and sleep automatically. ${huaweiIntroNote} Garmin wearables sync exact-minute steps, heart rate, sleep, nightly HRV, resting heart rate, blood oxygen, respiration and workouts from FIT files. ${garminIntroNote} Pebble Classic 2, Pebble 2 Duo and Pebble Time 2 sync stored steps, sleep and heart rate (the 2 Duo has no heart-rate sensor) when you tap “Sync steps”; on iPhone the watch must already be paired. Older Pebble models talk over Bluetooth Classic, which is not implemented here. Fossil Hybrid HR, Fossil Gen 6 Hybrid and Skagen Jorn Gen 6 sync per-minute steps and heart rate when you enter their 16-byte key; other Fossil hybrids are not supported. No hardware verification has been done. No vendor login is requested.`}
          </Text>
          <Text className="font-sans text-sm leading-relaxed text-ink-3">
            {t`Use the same saved device on both phones. Choose an existing binding to avoid duplicates, or add another only when you mean to create a separate binding. Nearby connection is a separate step.`}
          </Text>
        </Details>
        <StatusPill tone={statusTone}>{phaseLabel[snapshot.phase]}</StatusPill>
        {snapshot.arboleafCheck ? <ArboleafResult check={snapshot.arboleafCheck} /> : null}
        {snapshot.connectedDeviceId && !focus ? (
          <View className="gap-1">
            <Text className="font-sans text-base font-medium text-ink">{t`Connected device`}</Text>
            <Text className="font-sans text-sm leading-relaxed text-ink-2">
              {t`Not matched to a registered model. No OpenValens support is claimed.`}
            </Text>
          </View>
        ) : focus && focusSupport ? (
          <View className="gap-1">
            <Text className="font-sans text-base font-medium text-ink">{focusName}</Text>
            <Text className="font-sans text-sm leading-relaxed text-ink-2">
              {openValensStatusText[focusSupport.openValens]}
            </Text>
            {focusCaveat ? (
              <Text className="font-sans text-sm leading-relaxed text-ink-2">
                {platformCaveatText[focusCaveat]}
              </Text>
            ) : null}
            <Text className="font-sans text-xs text-ink-3">{upstreamStatus}</Text>
            {"pairingHint" in focus.model && focus.model.pairingHint ? (
              <Text className="font-sans text-xs text-ink-3">{focus.model.pairingHint}</Text>
            ) : null}
          </View>
        ) : null}

        {snapshot.bindings.map((binding) => (
          <ListRow
            key={binding.deviceId}
            icon={<Icon icon={Bluetooth} size={18} color="ink-2" />}
            title={
              binding.displayName ??
              (binding.family && binding.modelId
                ? modelLabel(binding.modelId, t`Saved device`)
                : t`Saved device — identity confirmation required`)
            }
            subtitle={t`Added ${new Date(binding.connectedAt).toLocaleDateString()}`}
            onPress={() => !busy && controller?.selectBinding(binding.deviceId)}
            trailing={
              <Text className="font-sans text-sm text-signal">
                {selected?.deviceId === binding.deviceId ? t`Selected` : t`Use existing`}
              </Text>
            }
          />
        ))}
        {controller && !busy && snapshot.connectedDeviceId && connected ? (
          <Button variant="outline" onPress={() => run(() => controller.createBinding())}>
            <Button.Label>{t`Save connected device as new binding`}</Button.Label>
          </Button>
        ) : null}

        {snapshot.nearbyDevices.map((device) =>
          device.modelId === "chipsea_qn_scale" ? (
            <View key={device.id} className="gap-2">
              <ListRow
                icon={<Icon icon={Bluetooth} size={18} color="ink-2" />}
                title={t`QN scale`}
                subtitle={t`Several brands use this Bluetooth name.`}
                onPress={() => controller && run(() => controller.connect(device.id))}
                trailing={<Text className="font-sans text-sm text-signal">{t`Connect`}</Text>}
              />
              {!snapshot.connectedDeviceId ? (
                <>
                  <Text className="font-sans text-sm text-ink-2">
                    {t`If the label says Arboleaf CS10K, try this experimental check. It reads device information on this phone, then disconnects. No weigh-ins or profiles are sent.`}
                  </Text>
                  <Button
                    variant="outline"
                    isDisabled={!controller || busy}
                    onPress={() =>
                      controller && run(() => controller.connect(device.id, "check_cs10k"))
                    }
                  >
                    <Button.Label>{t`Check my CS10K`}</Button.Label>
                  </Button>
                </>
              ) : null}
            </View>
          ) : (
            <ListRow
              key={device.id}
              icon={<Icon icon={Bluetooth} size={18} color="ink-2" />}
              title={modelLabel(device.modelId, device.name || t`Nearby device`)}
              subtitle={t`Nearby device`}
              onPress={() => controller && run(() => controller.connect(device.id))}
              trailing={<Text className="font-sans text-sm text-signal">{t`Connect`}</Text>}
            />
          ),
        )}
        {bluetoothUnavailable ? (
          <Text accessibilityLiveRegion="polite" className="font-sans text-sm text-ink-2">
            {t`Bluetooth isn't available on this device.`}
          </Text>
        ) : null}
        {nothingFound ? (
          <Text accessibilityLiveRegion="polite" className="font-sans text-sm text-ink-2">
            {Platform.OS === "ios"
              ? t`Nothing found yet. Keep the device close and awake, and close its own app: many watches hide while another app is connected. If that app shares with Apple Health, you don't need Bluetooth.`
              : t`Nothing found yet. Keep the device close and awake, and close its own app: many watches hide while another app is connected. If that app shares with Health Connect, you don't need Bluetooth.`}
          </Text>
        ) : null}
        <View className="flex-row flex-wrap gap-2">
          {bluetoothUnavailable ? null : snapshot.phase === "scanning" ? (
            <Button
              variant="outline"
              onPress={() => controller && run(() => controller.stopScan(), true)}
            >
              <Button.Label>{t`Stop finding`}</Button.Label>
            </Button>
          ) : busy && !snapshot.connectedDeviceId ? (
            <Button
              variant="outline"
              onPress={() => controller && run(() => controller.cancel(), true)}
            >
              <Button.Label>{t`Cancel`}</Button.Label>
            </Button>
          ) : !snapshot.connectedDeviceId ? (
            <Button
              onPress={() => controller && run(() => controller.startScan())}
              isDisabled={!controller || busy}
            >
              <Button.Label>{t`Find nearby device`}</Button.Label>
            </Button>
          ) : null}
        </View>
        {selected && snapshot.connectedDeviceId ? (
          needsIdentityConfirmation ? (
            <Button variant="outline" isDisabled={busy} onPress={openIdentityConfirmation}>
              <Button.Label>{t`Confirm saved device identity`}</Button.Label>
            </Button>
          ) : selected.family && selected.modelId && connected && !isCompatibleBinding ? (
            <Text className="font-sans text-sm text-ink-3">
              {t`This device does not match the selected saved binding. Select a compatible binding or save it as a new binding to sync.`}
            </Text>
          ) : snapshot.capabilities.liveCapture &&
            (connectedFamily === "ble_gatt" ||
              (connectedFamily === "ble_scale" &&
                !!connected &&
                "records" in connected.model &&
                connected.model.records.length > 0)) ? (
            <Text className="font-sans text-sm text-ink-3">
              {connectedFamily === "ble_scale"
                ? t`Live weight capture while connected. Samples are saved in short batches and sent only when you tap “Retry upload”.`
                : t`Live capture while connected. Samples are saved in short batches and sent only when you tap “Retry upload”. There is no history backfill.`}
            </Text>
          ) : connectedFamily === "colmi_ring" ? (
            <Text className="font-sans text-sm text-ink-3">
              {t`Ring history (steps, heart rate and sleep) syncs automatically while connected. Records are saved in batches and sent only when you tap “Retry upload”.`}
            </Text>
          ) : connectedFamily === "bangle_js" ? (
            <Text className="font-sans text-sm text-ink-3">
              {t`Bangle.js history (steps and heart rate) syncs automatically while connected, and heart rate keeps recording live. Records are saved in batches and sent only when you tap “Retry upload”.`}
            </Text>
          ) : connectedFamily === "casio" ? (
            <Text className="font-sans text-sm text-ink-3">
              {snapshot.capabilities.historySync
                ? t`Casio hourly step buckets sync automatically while connected. The watch reports hourly totals only, so there is no heart rate or sleep data. Records are saved in batches and sent only when you tap “Retry upload”.`
                : t`This Casio model is registered for connection checks only; the protocol has no recorded-data path for it.`}
            </Text>
          ) : connectedFamily === "moyoung" ? (
            <Text className="font-sans text-sm text-ink-3">
              {t`Moyoung history (heart rate and sleep) syncs automatically while connected. Steps are not synced because the watch only reports daily totals. Records are saved in batches and sent only when you tap “Retry upload”.`}
            </Text>
          ) : connectedFamily === "pebble" && canSyncSelected ? (
            <>
              <Text className="font-sans text-sm text-ink-3">
                {t`Pebble health history (steps, sleep and heart rate) downloads when you tap “Sync steps”. Each record is saved on this phone before the watch is told it can delete it, then uploaded. The watch disconnects when the sync ends; reconnect to sync again.`}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                <Button onPress={handoffWithoutKey} isDisabled={busy || !canSyncSelected}>
                  <Button.Label>{t`Sync steps`}</Button.Label>
                </Button>
              </View>
            </>
          ) : connectedFamily === "pebble" ? (
            <Text className="font-sans text-sm text-ink-3">
              {t`Save a binding for this watch to sync its Pebble health history.`}
            </Text>
          ) : connectedFamily === "fitpro" ? (
            <Text className="font-sans text-sm text-ink-3">
              {t`FitPro history (15-minute steps, sleep and realtime heart rate) syncs automatically while connected. Records are saved in batches and sent only when you tap “Retry upload”.`}
            </Text>
          ) : connectedFamily === "gloryfit" ? (
            <Text className="font-sans text-sm text-ink-3">
              {t`GloryFit history (steps, heart rate and sleep) syncs automatically while connected. Records are saved in batches and sent only when you tap “Retry upload”.`}
            </Text>
          ) : connectedFamily === "garmin" &&
            snapshot.capabilities.stepsHistory &&
            canSyncSelected ? (
            <>
              <Text className="font-sans text-sm text-ink-3">
                {t`Garmin FIT files (exact-minute steps, heart rate, sleep, nightly HRV, resting heart rate, blood oxygen, respiration and workouts) sync when the watch connects. Records are saved in batches and sent only when you tap “Retry upload”.`}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                <Button onPress={handoffWithoutKey} isDisabled={busy || !canSyncSelected}>
                  <Button.Label>{t`Sync steps`}</Button.Label>
                </Button>
              </View>
            </>
          ) : connectedFamily === "huawei" &&
            snapshot.capabilities.stepsHistory &&
            canSyncSelected ? (
            <>
              <Text className="font-sans text-sm text-ink-3">
                {t`Huawei/Honor history (exact-minute steps, heart rate and sleep) downloads when you tap “Sync steps”. Newer watches ask you to confirm pairing on the watch the first time: tap Confirm there within 30 seconds. Records are saved in batches and sent only when you tap “Retry upload”.`}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                <Button onPress={handoffWithoutKey} isDisabled={busy || !canSyncSelected}>
                  <Button.Label>{t`Sync steps`}</Button.Label>
                </Button>
              </View>
            </>
          ) : connectedFamily === "huawei" && !snapshot.capabilities.stepsHistory ? (
            <Text className="font-sans text-sm text-ink-3">
              {t`This Huawei/Honor model syncs over Bluetooth Classic, which works on Android only; here it supports connection checks only.`}
            </Text>
          ) : connectedFamily === "huawei" && !isCompatibleBinding ? (
            <Text className="font-sans text-sm text-ink-3">
              {t`Save a binding for this watch to sync its Huawei/Honor history.`}
            </Text>
          ) : connectedFamily === "huawei" ? null : connectedFamily === "fossil_hr" &&
            canSyncSelected ? (
            <>
              <Text className="font-sans text-sm text-ink-3">
                {t`Fossil activity (per-minute steps and heart rate) downloads when you enter the watch's 16-byte key and tap “Sync steps”. The activity file is saved on this phone before the watch is told to delete it, then uploaded. Sleep is not synced for these watches.`}
              </Text>
              {authKeyPanel}
            </>
          ) : connectedFamily === "fossil_hr" ? (
            <Text className="font-sans text-sm text-ink-3">
              {t`Save a binding for this watch to sync its Fossil activity.`}
            </Text>
          ) : connectedFamily === "huami_legacy" && canSyncSelected ? (
            <>
              <Text className="font-sans text-sm text-ink-3">
                {t`Legacy Huami history (exact-minute steps, heart rate and sleep) downloads when you enter the device key and tap “Sync steps”. Records are saved in batches and sent only when you tap “Retry upload”.`}
              </Text>
              {authKeyPanel}
            </>
          ) : connectedFamily === "huami_legacy" ? (
            <Text className="font-sans text-sm text-ink-3">
              {t`Save a binding for this device to sync its legacy Huami history.`}
            </Text>
          ) : !snapshot.capabilities.stepsHistory || !snapshot.canSync ? (
            <Text className="font-sans text-sm text-ink-3">
              {connectedFamily === "garmin" &&
              !snapshot.capabilities.stepsHistory &&
              snapshot.connectedModelId &&
              garminUsesRfcommFileTransfer(snapshot.connectedModelId)
                ? t`This Garmin Edge syncs recorded rides over Bluetooth Classic, which works on Android only; here it supports connection checks only.`
                : connectedFamily === "garmin"
                  ? t`This Garmin model is registered for connection checks only; it carries no health-monitoring FIT files.`
                  : t`Step sync is unavailable for this unrecognized device model.`}
            </Text>
          ) : canSyncSelected && (connectedFamily === "zepp_os" || connectedFamily === "xiaomi") ? (
            authKeyPanel
          ) : null
        ) : null}
        {snapshot.connectedDeviceId ? (
          <Button
            variant="outline"
            onPress={() => controller && run(() => controller.cancel(), true)}
          >
            <Button.Label>{t`Cancel / disconnect`}</Button.Label>
          </Button>
        ) : snapshot.isBusy && snapshot.phase !== "scanning" ? (
          <Button
            variant="outline"
            onPress={() => controller && run(() => controller.cancel(), true)}
          >
            <Button.Label>{t`Cancel`}</Button.Label>
          </Button>
        ) : null}
        {snapshot.pendingEnvelopes > 0 && snapshot.phase !== "uploading" ? (
          <Button
            variant="outline"
            onPress={() => controller && run(() => controller.retryUpload())}
          >
            <Button.Label>{t`Retry upload`}</Button.Label>
          </Button>
        ) : null}
        {snapshot.capturedMinutes > 0 ||
        snapshot.pendingEnvelopes > 0 ||
        snapshot.acceptedEnvelopes > 0 ||
        snapshot.queuedEnvelopes > 0 ? (
          <Text accessibilityLiveRegion="polite" className="font-sans text-sm text-ink-2">
            {t`Captured minutes: ${snapshot.capturedMinutes} · Pending: ${snapshot.pendingEnvelopes} · Accepted: ${snapshot.acceptedEnvelopes} · Queued for processing: ${snapshot.queuedEnvelopes}`}
          </Text>
        ) : null}
        {snapshot.blockedIdentityEnvelopes > 0 ? (
          <Text className="font-sans text-sm text-ink-3">
            {t`${snapshot.blockedIdentityEnvelopes} older capture(s) lack device identity and are being held back. Confirming a binding will not release them; a new sync can capture steps again.`}
          </Text>
        ) : null}
        {policy ? (
          <Text className="font-sans text-sm text-ink-3">
            {t`Published minute records: ${policy.publishedRecords} · Shadowed minute records (stored, not added to totals): ${policy.shadowedRecords}. Step publication follows UTC-day coverage: phone and cloud steps take priority for the whole day, including partial days. Of multiple direct devices, the earliest registered binding is used on uncovered days.`}
          </Text>
        ) : null}
        {snapshot.pairingPrompt === "confirm_on_watch" ? (
          <Text accessibilityLiveRegion="assertive" className="font-sans text-sm text-ink">
            {t`Confirm the pairing on your watch now. You have 30 seconds.`}
          </Text>
        ) : null}
        {snapshot.errorCode && snapshot.errorCode !== "BLUETOOTH_UNSUPPORTED" ? (
          <Text className="font-sans text-sm text-destructive">
            {Object.hasOwn(GARMIN_ERROR_COPY, snapshot.errorCode)
              ? i18n._(GARMIN_ERROR_COPY[snapshot.errorCode]!)
              : pairingErrorCopy(snapshot.errorCode)
                ? i18n._(pairingErrorCopy(snapshot.errorCode)!)
                : snapshot.errorCode === "SCALE_PERSISTENCE_FAILED"
                  ? t`Could not save this weigh-in on your phone. Check available storage and weigh again.`
                  : Object.hasOwn(HUAWEI_ERROR_COPY, snapshot.errorCode)
                    ? i18n._(HUAWEI_ERROR_COPY[snapshot.errorCode]!)
                    : friendlyError(snapshot.errorCode)}
          </Text>
        ) : null}
        <View className="flex-row items-center gap-2">
          <Icon icon={ShieldCheck} size={16} color="ink-2" />
          <Text className="font-sans text-xs text-ink-3">{t`Experimental; foreground use only. No model is hardware-verified.`}</Text>
        </View>
      </Sheet>
    </Section>
  );
}

const couldNotConnect = msg`Could not connect. Keep the device close and awake, close its own app, then try again.`;

/** Failures while finding or connecting any device, localized. */
const PAIRING_ERROR_COPY: Record<string, MessageDescriptor> = {
  PERMISSION_DENIED: msg`OpenValens isn't allowed to look for nearby devices. Allow it in your phone's settings, then try again.`,
  SCAN_FAILED: msg`Your phone could not search for devices. Turn Bluetooth off and on, then try again.`,
  BLUETOOTH_STATE_TIMEOUT: msg`Bluetooth did not answer. Turn it off and on, then try again.`,
  DEVICE_NOT_DISCOVERED: msg`That device is no longer nearby. Search again.`,
  DEVICE_DISCONNECTED: msg`The device disconnected. Keep it close to the phone, then connect again.`,
  CONNECTION_FAILED: couldNotConnect,
};

/** Codes with their own text elsewhere keep it: Casio, Pebble and Fossil. */
const OWN_SERVICE_COPY = new Set([
  "CASIO_SERVICE_MISSING",
  "PEBBLE_SERVICE_MISSING",
  "FOSSIL_SERVICE_MISSING",
]);

function pairingErrorCopy(code: string): MessageDescriptor | undefined {
  if (Object.hasOwn(PAIRING_ERROR_COPY, code)) return PAIRING_ERROR_COPY[code];
  if (code.endsWith("_SERVICE_MISSING") && !OWN_SERVICE_COPY.has(code)) return couldNotConnect;
  return undefined;
}

/** Garmin failure codes (`lib/direct-devices/transport/garmin.ts`), localized. */
const GARMIN_ERROR_COPY: Record<string, MessageDescriptor> = {
  GARMIN_HISTORY_UNSUPPORTED: msg`Garmin connection checks are available, but step history sync is not implemented.`,
  GARMIN_ML_REQUIRED: msg`This Garmin watch uses an older Bluetooth protocol that sync does not support.`,
  GARMIN_ML_CLOSE_TIMEOUT: msg`The Garmin watch did not open its data link. Keep it near the phone, restart it if this repeats, then sync again.`,
  GARMIN_ML_REGISTER_TIMEOUT: msg`The Garmin watch did not open its data link. Keep it near the phone, restart it if this repeats, then sync again.`,
  GARMIN_ML_REGISTER_FAILED: msg`The Garmin watch refused to open its data link. Close other apps connected to it, restart the watch, then sync again.`,
  GARMIN_MLR_HANDLE: msg`The Garmin watch offered a reliable link this app cannot use. Restart the watch, then sync again.`,
  GARMIN_MLR_QUEUE_FULL: msg`The Garmin watch stopped acknowledging data. Move it closer to the phone, then sync again.`,
  GARMIN_PROTOBUF_TIMEOUT: msg`The Garmin watch did not send its file list. Keep it near the phone, then sync again.`,
};

const huaweiPairingFailed = msg`Pairing with the watch failed. Restart the watch, then sync again.`;
const huaweiRejected = msg`The watch rejected pairing. If it is paired with the Huawei Health app or another phone, unpair it there first, then sync again.`;
const honorRejected = msg`The watch rejected pairing. If it is paired with the Honor Health app or another phone, unpair it there first, then sync again.`;
const huaweiClassicOnly = msg`This Huawei/Honor model syncs over Bluetooth Classic, which works on Android only.`;

/** Huawei/Honor failures by error code (localized; the rest fall back to `friendlyError`). */
const HUAWEI_ERROR_COPY: Partial<Record<string, MessageDescriptor>> = {
  HUAWEI_HISTORY_UNSUPPORTED: huaweiClassicOnly,
  HUAWEI_BR_UNSUPPORTED: huaweiClassicOnly,
  HUAWEI_BR_PAIRING_FAILED: msg`Pairing with the watch did not finish. Accept the pairing prompt on the phone and the watch, then sync again.`,
  HUAWEI_DEVICE_STATUS_UNSUPPORTED: msg`The watch reported a state this app cannot handle yet (it may need setting up in the Huawei Health app first).`,
  HUAWEI_PAKE_REBIND_REQUIRED: msg`The watch no longer recognises this phone. Sync again to pair it again.`,
  HUAWEI_PAKE_REJECTED: honorRejected,
  HUAWEI_PAKE_FAILED: huaweiPairingFailed,
  HUAWEI_PAKE_PROTOCOL: huaweiPairingFailed,
  HUAWEI_HICHAIN_CONFIRM_TIMEOUT: msg`The watch did not confirm pairing in time. Unlock it, keep it near the phone, sync again and tap Confirm on the watch.`,
  HUAWEI_HICHAIN_AUTH_TIMEOUT: msg`The watch did not answer the pairing check. Keep it unlocked and near the phone, then sync again.`,
  HUAWEI_HICHAIN_REJECTED: huaweiRejected,
  HUAWEI_HICHAIN_TOKEN_MISMATCH: huaweiRejected,
  HUAWEI_HICHAIN_REBIND_REQUIRED: msg`The watch no longer recognises this phone. Sync again to pair: you will confirm on the watch.`,
  HUAWEI_AUTH_NEGOTIATION_FAILED: huaweiPairingFailed,
  HUAWEI_HICHAIN_PIN_FAILED: huaweiPairingFailed,
  HUAWEI_HICHAIN_PROTOCOL: huaweiPairingFailed,
  HUAWEI_MAC_UNAVAILABLE: msg`Huawei authentication needs the device MAC address, which this platform does not expose. Sync is only available on Android.`,
  HUAWEI_AUTH_FAILED: msg`The Huawei/Honor device rejected the authentication exchange. Reconnect and try again.`,
};

function friendlyError(code: string) {
  if (code === "BLUETOOTH_UNAUTHORIZED") return "Allow Bluetooth access in device settings.";
  if (code === "BLUETOOTH_POWERED_OFF") return "Turn on Bluetooth and try again.";
  if (code === "INVALID_INPUT")
    return "The device key or captured data was not accepted. Check the key and try again.";
  if (code === "MINUTE_CONFLICT")
    return "This device reported different steps for a minute already stored. No duplicate was added.";
  if (code === "HUAWEI_BR_PERMISSION" || code === "BT_CLASSIC_PERMISSION")
    return "Allow Nearby devices (Bluetooth) access for this app, then sync again.";
  if (code === "BT_CLASSIC_DISABLED") return "Turn on Bluetooth and try again.";
  if (code === "BT_CLASSIC_CONNECT_FAILED" || code === "BT_CLASSIC_CONNECT_TIMEOUT")
    return "Could not open the watch's Bluetooth Classic connection. Keep it close to the phone, close the Huawei Health app if it is connected, then sync again.";
  if (code === "IDENTITY_REQUIRED")
    return "This older capture has no device identity and cannot be assigned automatically.";
  if (code === "IDENTITY_MISMATCH")
    return "The saved device identity does not match this device. Select a compatible binding or create a new one.";
  if (code === "BANGLE_JS_HISTORY_UNSUPPORTED")
    return "This Bangle.js watch connected, but its history syncs on connection rather than through a step sync action.";
  if (code === "HUAMI_AUTH_FAILED")
    return "The device rejected the authentication key. Check the 16-byte key and try again.";
  if (code === "HUAMI_LEGACY_HISTORY_FAILED")
    return "The legacy Huami history transfer did not complete. Reconnect and try again.";
  if (code === "CASIO_SERVICE_MISSING")
    return "The Casio watch did not expose its Watch Features service. Move it away from the phone, then reconnect.";
  if (code === "CASIO_STEPS_UNSUPPORTED")
    return "This Casio model is registered for connection checks only; the protocol has no recorded-data path for it.";
  if (code === "ZEPP_SLEEP_SYNC_FAILED")
    return "Steps and heart rate were saved, but this watch's sleep sessions could not be fetched. They stay on the watch; sync again later.";
  if (code === "FOSSIL_AUTH_FAILED")
    return "The Fossil watch rejected the key. Check the 16-byte key and try again.";
  if (code === "FOSSIL_FILE_UNREADABLE")
    return "The watch's activity file could not be read, so it was left on the watch and kept on this phone. Nothing was deleted.";
  if (code === "FOSSIL_DELETE_FAILED")
    return "Activity was saved on this phone, but the watch did not confirm deleting its copy. Syncing again is safe: nothing is sent twice.";
  if (code === "FOSSIL_MODEL_UNSUPPORTED")
    return "This Fossil watch is not supported. Only Fossil Hybrid HR, Fossil Gen 6 Hybrid and Skagen Jorn Gen 6 can sync.";
  if (code === "FOSSIL_NATIVE_ID_IMMUTABLE")
    return "This binding belongs to a different Fossil watch. Create a new binding for this watch.";
  if (code === "FOSSIL_NATIVE_ID_IN_USE")
    return "This Fossil watch already syncs into another binding on this phone. Select that binding instead.";
  if (code === "FOSSIL_FILE_HANDLE_MISMATCH")
    return "The watch answered for a different file, so nothing was saved and the watch kept its data. Try again.";
  if (code === "FOSSIL_PEER_MISMATCH")
    return "This watch's model does not match the selected binding. Select a matching binding or create a new one.";
  if (code === "FOSSIL_INBOX_FULL")
    return "This phone's Fossil queue is full, so the watch kept its data. Sync again later; if it keeps happening, contact support.";
  if (
    code === "FOSSIL_FILE_CRC_MISMATCH" ||
    code === "FOSSIL_FILE_INCOMPLETE" ||
    code === "FOSSIL_FILE_COUNTER_UNKNOWN" ||
    code === "FOSSIL_FILE_SIZE_MISMATCH" ||
    code === "FOSSIL_FILE_OVERFLOW"
  )
    return "The activity download was corrupted, so nothing was saved and the watch kept its data. Try again.";
  if (
    code === "FOSSIL_RESPONSE_TIMEOUT" ||
    code === "FOSSIL_DOWNLOAD_TIMEOUT" ||
    code === "FOSSIL_WRITE_FAILED" ||
    code === "FOSSIL_MONITOR_FAILED" ||
    code === "FOSSIL_LOOKUP_FAILED" ||
    code === "FOSSIL_FILE_GET_FAILED"
  )
    return "The Fossil watch stopped responding. The watch kept its data; keep it close and try again.";
  if (code === "FOSSIL_SERVICE_MISSING" || code === "FOSSIL_DEVICE_INFO_UNAVAILABLE")
    return "This watch did not offer the Fossil services needed to sync. Reconnect and try again.";
  if (code === "PEBBLE_NO_DATA_OFFERED")
    return "The Pebble did not start sending health data within 30 seconds, so nothing was transferred. Anything still on the watch stays there; reconnect and try again.";
  if (code === "PEBBLE_SYNC_INCOMPLETE")
    return "Some Pebble data was saved and uploaded, but the watch kept some records. Sync again to fetch the rest.";
  if (code === "PEBBLE_SLEEP_RECONCILIATION_REQUIRED")
    return "A Pebble sleep night changed shape after it was uploaded, so that night was left as first uploaded. Later nights still sync.";
  if (code === "PEBBLE_CAPTURE_STALLED")
    return "The Pebble stopped sending during the sync. Nothing it sent was lost; reconnect and try again.";
  if (code === "PEBBLE_CAPTURE_TIMEOUT")
    return "The Pebble did not answer the sync request. Reconnect and try again.";
  if (code === "PEBBLE_PERSISTENCE_FAILED" || code === "PEBBLE_DURABILITY_UNCONFIRMED")
    return "Pebble data could not be saved on this phone, so the watch kept it. Free some storage and try again.";
  if (code === "PEBBLE_INBOX_FULL")
    return "This phone's Pebble queue is full, so the watch kept its data. Sync again later; if it keeps happening, contact support.";
  if (code === "PEBBLE_PAIRING_UNSUPPORTED")
    return "This Pebble is not paired with this phone yet. Pairing from the app works on Android only; on iPhone the watch must already be paired, for example by the Pebble app.";
  if (
    code === "PEBBLE_PAIRING_INCOMPLETE" ||
    code === "PEBBLE_PAIRING_TIMEOUT" ||
    code === "PEBBLE_PAIRING_FAILED" ||
    code === "PEBBLE_PAIRING_CANCELLED"
  )
    return "Pairing with the Pebble did not finish. Accept the pairing prompt on the phone and the watch, then reconnect.";
  if (code === "PEBBLE_PAIRING_PERMISSION")
    return "Allow Nearby devices (Bluetooth) access for this app, then reconnect the Pebble.";
  if (code === "PEBBLE_IDENTITY_UNSUPPORTED")
    return "This Pebble reported a hardware model that cannot sync here. Only Pebble Classic 2, Pebble 2 Duo and Pebble Time 2 are supported.";
  if (code === "PEBBLE_IDENTITY_CONFLICT" || code === "PEBBLE_PEER_MISMATCH")
    return "The watch's reported model does not match this binding. Select a matching binding or create a new one.";
  if (code === "PEBBLE_NATIVE_ID_IMMUTABLE")
    return "This binding belongs to a different Pebble. Create a new binding for this watch.";
  if (code === "PEBBLE_NATIVE_ID_IN_USE")
    return "This Pebble already syncs into another binding on this phone. Select that binding instead.";
  if (code === "PEBBLE_UNREADABLE_SKIPPED")
    return "Some saved Pebble records could not be read and were skipped. Everything else was uploaded.";
  if (code === "PEBBLE_LINK_LOST")
    return "The Pebble disconnected during the sync. Everything it sent was saved on this phone; reconnect to fetch the rest.";
  if (
    code === "PEBBLE_SERVICE_MISSING" ||
    code === "PEBBLE_PPOGATT_MISSING" ||
    code === "PEBBLE_BT_CLASSIC_UNSUPPORTED"
  )
    return "This Pebble did not offer its Bluetooth LE data service. Older Pebble models use Bluetooth Classic, which is not supported here.";
  if (
    code === "PEBBLE_PREPARE_TIMEOUT" ||
    code === "PEBBLE_NOT_CONNECTED" ||
    code === "PEBBLE_CONNECTIVITY_STALE" ||
    code === "PEBBLE_CONNECTIVITY_INCONSISTENT" ||
    code === "PEBBLE_MONITOR_FAILED" ||
    code === "PEBBLE_WRITE_FAILED"
  )
    return "The Pebble connection was not ready or dropped. Keep the watch close, then reconnect.";
  if (code === "HISTORY_UNSUPPORTED")
    return "This device connected, but step history sync is not supported for it.";
  return "Could not sync device steps. Try again.";
}
