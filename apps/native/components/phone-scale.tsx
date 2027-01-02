import { useLingui } from "@lingui/react/macro";
import { SCALE_CATALOG } from "@openvalens/api/presenters/scale-catalog";
import { deviceTimeZone } from "@openvalens/api/presenters/nutrition-diary";
import { useFocusEffect, useNavigation } from "expo-router";
import { Button } from "heroui-native";
import { Scale } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import { AppState, Text, TextInput, View } from "react-native";

import { Section, Sheet } from "@/components/bloom";
import {
  usesProfile,
  requiresConsent,
  type PhoneReading,
  type ScaleProfile,
} from "@/lib/direct-devices/protocol/phone-scale";
import { phoneScaleSession, type NearbyScale } from "@/lib/direct-devices/transport/phone-scale";
import type { HelioSyncContext } from "@/lib/direct-devices/sync/types";
import { requireServerUrl } from "@/lib/server/server-url";
import { client, orpc, queryClient } from "@/utils/orpc";

export function PhoneScale({ context, exit }: { context: HelioSyncContext; exit: () => void }) {
  const { t, i18n } = useLingui();
  const [devices, setDevices] = useState<NearbyScale[]>([]);
  const [selected, setSelected] = useState<NearbyScale>();
  const [reading, setReading] = useState<PhoneReading>();
  const [phase, setPhase] = useState<
    "scan" | "setup" | "connecting" | "review" | "saving" | "done" | "error"
  >("scan");
  const [message, setMessage] = useState("");
  const [previousWeight, setPreviousWeight] = useState("");
  const previousKg = Number(previousWeight.replace(",", "."));
  const huawei = selected?.protocol === "huawei";
  const [sendQnProfile, setSendQnProfile] = useState(false);
  const qn = selected?.protocol === "qn" && sendQnProfile;
  const [bindKey, setBindKey] = useState("");
  const [slot, setSlot] = useState("");
  const [code, setCode] = useState("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [sex, setSex] = useState<ScaleProfile["sex"]>();
  const navigation = useNavigation();
  const session = useRef<ReturnType<typeof phoneScaleSession> | null>(null);
  const saving = useRef(false);
  const strings = useRef({ radio: "", timeout: "", connection: "" });
  strings.current = {
    radio: t`Check Bluetooth and nearby device permissions, then try again.`,
    timeout: t`No weight received in time. Wake the scale, close its other apps and try again. Some models need BLE Scale Sync.`,
    connection: t`Could not read this scale. Try again or use BLE Scale Sync.`,
  };
  useFocusEffect(
    useCallback(() => {
      const scan = phoneScaleSession({
        discovered: (device) =>
          setDevices((list) => [...list.filter((item) => item.key !== device.key), device]),
        received: (value) => {
          setReading(value);
          setPhase("review");
        },
        failed: (reason) => {
          setBindKey("");
          setCode("");
          setMessage(strings.current[reason]);
          setPhase("error");
        },
      });
      const unsubscribe = navigation.addListener("blur", exit);
      session.current = scan;
      void scan.start();
      const listener = AppState.addEventListener("change", (state) => {
        if (state === "background") {
          void scan.close();
          exit();
        }
      });
      return () => {
        unsubscribe();
        listener.remove();
        void scan.close();
        session.current = null;
      };
    }, [exit, navigation]),
  );

  async function save() {
    if (!reading || saving.current) return;
    saving.current = true;
    setMessage("");
    setPhase("saving");
    try {
      if ((await requireServerUrl()) !== context.serverUrl || !session.current)
        throw new Error("SERVER_CHANGED");
      const result = await client.body.recordPhoneScale({
        expectedContext: { organizationId: context.organizationId, userId: context.userId },
        timeZone: deviceTimeZone(),
        reading: { weightKg: reading.weightKg, measuredAt: reading.measuredAt },
      });
      setMessage(
        result.conflicts
          ? t`Another weight is already saved at that time. Nothing changed.`
          : result.duplicates
            ? t`This reading was already saved.`
            : t`Weight saved to Body.`,
      );
      setPhase("done");
      void queryClient.invalidateQueries({ queryKey: orpc.body.key() });
    } catch {
      setMessage(
        t`Could not save your weight. Check your connection and try again before leaving this screen.`,
      );
      setPhase("review");
    } finally {
      saving.current = false;
    }
  }
  const needsKey = selected?.protocol === "s400" || selected?.protocol === "s800";
  const needsCode = qn || (selected && requiresConsent(selected.protocol));
  const needsSlot = selected && (needsCode || selected.protocol === "salter");
  const account =
    needsSlot &&
    /^\d{1,3}$/.test(slot) &&
    (qn
      ? +slot >= 1 && +slot <= 8 && /^\d{1,5}$/.test(code) && +code >= 1 && +code <= 65535
      : +slot <= (needsCode ? 254 : 7) && (!needsCode || /^\d{1,4}$/.test(code)))
      ? { slot: +slot, code: +code }
      : undefined;
  const needsProfile = qn || (selected && usesProfile(selected.protocol));
  const profile =
    needsProfile &&
    sex &&
    /^\d{1,3}$/.test(age) &&
    /^\d{2,3}$/.test(height) &&
    +age > 0 &&
    +age <= 120 &&
    +height >= 50 &&
    +height <= 250
      ? { age: +age, heightCm: +height, sex }
      : undefined;
  return (
    <Section title={t`Read a scale`} icon={Scale} tone="signal">
      <Sheet className="gap-3">
        {phase === "scan" && (
          <>
            <Text className="font-sans text-sm text-ink-2">{t`Looking for scales for one minute. Wake your scale and step on. Some scales appear only when your weight settles. Choose your own device.`}</Text>
            {devices.map((device) => (
              <Button
                variant="outline"
                key={device.key}
                onPress={() => {
                  setSelected(device);
                  if (device.reading) {
                    void session.current?.select(device.key);
                  } else {
                    session.current?.prepare(device.key);
                    setPhase("setup");
                  }
                }}
              >
                <Button.Label>
                  {device.name || SCALE_CATALOG[device.protocol][0].split(" · ")[0]} ·{" "}
                  {device.key + 1}
                </Button.Label>
              </Button>
            ))}
          </>
        )}
        {selected && (
          <Text className="font-sans text-base text-ink">
            {selected.name || SCALE_CATALOG[selected.protocol][0]}
          </Text>
        )}
        {phase === "setup" && selected && (
          <>
            <Text className="font-sans text-sm text-ink-2">{t`Experimental Bluetooth connection. Some scales change their clock or units to kg, or send old readings. Check the time and weight before saving.`}</Text>
            {selected.protocol === "qn" && (
              <Button
                variant="outline"
                onPress={() => {
                  setSendQnProfile(!sendQnProfile);
                  setCode("");
                  setSlot("");
                  setPreviousWeight("");
                }}
              >
                <Button.Label>
                  {qn ? t`Connect without a profile` : t`Use an existing QN profile`}
                </Button.Label>
              </Button>
            )}
            {huawei && (
              <View className="gap-2">
                <Text className="font-sans text-sm text-ink-2">{t`Use your existing 14-character binding token. The scale also needs your previous weight in kg. Use BLE Scale Sync if you don’t have a token.`}</Text>
                <TextInput
                  className="rounded-xl border border-ink-3 p-3 text-ink"
                  secureTextEntry
                  accessibilityLabel={t`Scale binding token`}
                  placeholder={t`Scale binding token`}
                  autoComplete="off"
                  autoCorrect={false}
                  autoCapitalize="none"
                  value={bindKey}
                  onChangeText={setBindKey}
                  maxLength={14}
                />
              </View>
            )}
            {(qn || huawei) && (
              <View>
                <TextInput
                  className="rounded-xl border border-ink-3 p-3 text-ink"
                  accessibilityLabel={t`Previous weight in kg`}
                  placeholder={t`Previous weight in kg`}
                  value={previousWeight}
                  onChangeText={setPreviousWeight}
                  keyboardType="decimal-pad"
                  maxLength={6}
                />
              </View>
            )}
            {needsKey && (
              <View className="gap-2">
                <Text className="font-sans text-sm text-ink-2">{t`Enter your scale’s 32-character Xiaomi bind key. It stays on this phone for the current scan.`}</Text>
                <TextInput
                  className="rounded-xl border border-ink-3 p-3 text-ink"
                  secureTextEntry
                  accessibilityLabel={t`Xiaomi bind key`}
                  placeholder={t`Xiaomi bind key`}
                  autoComplete="off"
                  autoCorrect={false}
                  autoCapitalize="none"
                  value={bindKey}
                  onChangeText={setBindKey}
                  maxLength={32}
                />
              </View>
            )}
            {needsSlot && (
              <View className="gap-2">
                <Text className="font-sans text-sm text-ink-2">
                  {qn
                    ? t`Only use your own QN slot (1–8) and user key (1–65535). The scale may update that slot with your profile and previous weight. If unsure, connect without a profile.`
                    : needsCode
                      ? t`Use your existing scale profile number and consent code. Only connect to your own scale. Your phone sends the code to the selected device.`
                      : t`Enter your own scale profile number from 0 to 7 to read its latest stored weight.`}
                </Text>
                <TextInput
                  className="rounded-xl border border-ink-3 p-3 text-ink"
                  accessibilityLabel={t`Scale profile number`}
                  placeholder={t`Scale profile number`}
                  value={slot}
                  onChangeText={setSlot}
                  keyboardType="number-pad"
                  maxLength={3}
                />
                {needsCode && (
                  <TextInput
                    className="rounded-xl border border-ink-3 p-3 text-ink"
                    secureTextEntry
                    accessibilityLabel={qn ? t`QN user key` : t`Scale consent code`}
                    placeholder={qn ? t`QN user key` : t`Scale consent code`}
                    autoComplete="off"
                    value={code}
                    onChangeText={setCode}
                    keyboardType="number-pad"
                    maxLength={qn ? 5 : 4}
                  />
                )}
              </View>
            )}
            {needsProfile && (
              <View className="gap-2">
                <Text className="font-sans text-sm text-ink-2">{t`This scale needs a profile. Connecting sends these details to the scale and may change its stored profile. Only your confirmed weight and time go to OpenValens.`}</Text>
                <TextInput
                  className="rounded-xl border border-ink-3 p-3 text-ink"
                  accessibilityLabel={t`Age in years`}
                  placeholder={t`Age in years`}
                  value={age}
                  onChangeText={setAge}
                  keyboardType="number-pad"
                  maxLength={3}
                />
                <TextInput
                  className="rounded-xl border border-ink-3 p-3 text-ink"
                  accessibilityLabel={t`Height in cm`}
                  placeholder={t`Height in cm`}
                  value={height}
                  onChangeText={setHeight}
                  keyboardType="number-pad"
                  maxLength={3}
                />
                <View className="flex-row gap-2">
                  {(["female", "male"] as const).map((value) => (
                    <Button
                      key={value}
                      variant={sex === value ? "primary" : "outline"}
                      onPress={() => setSex(value)}
                    >
                      <Button.Label>{value === "male" ? t`Male` : t`Female`}</Button.Label>
                    </Button>
                  ))}
                </View>
              </View>
            )}
            <Button
              isDisabled={
                (qn && !(previousKg >= 2 && previousKg <= 500)) ||
                (huawei &&
                  (!/^[a-fA-F0-9]{14}$/.test(bindKey) ||
                    !(previousKg >= 2 && previousKg <= 250))) ||
                (needsKey && !/^[a-fA-F0-9]{32}$/.test(bindKey)) ||
                (!!needsProfile && !profile) ||
                (!!needsSlot && !account)
              }
              onPress={() => {
                setPhase("connecting");
                void session.current?.select(selected.key, profile, account, bindKey, previousKg);
                setBindKey("");
                setCode("");
              }}
            >
              <Button.Label>
                {needsProfile ? t`Send profile and connect` : t`Connect to scale`}
              </Button.Label>
            </Button>
          </>
        )}
        {phase === "connecting" && (
          <Text className="font-sans text-base text-ink">{t`Waiting for your weight. Keep the scale awake and step on.`}</Text>
        )}
        {reading && phase !== "done" && (
          <>
            <Text className="font-sans text-xl text-ink">
              {i18n.number(reading.weightKg)} kg ·{" "}
              {i18n.date(new Date(reading.measuredAt), { dateStyle: "medium", timeStyle: "short" })}
            </Text>
            {reading.slot !== undefined && (
              <Text className="font-sans text-sm text-ink-2">{t`Scale profile ${reading.slot}`}</Text>
            )}
            <Text className="font-sans text-sm text-ink-2">{t`Only save your own weigh-in. Scales without a clock use the time your phone received it. A second sync through another app may create a duplicate.`}</Text>
            <Button isDisabled={phase === "saving"} onPress={() => void save()}>
              <Button.Label>{t`Save my weight`}</Button.Label>
            </Button>
          </>
        )}
        {!!message && (
          <Text accessibilityLiveRegion="polite" className="font-sans text-base text-ink">
            {message}
          </Text>
        )}
        <Button
          variant="outline"
          isDisabled={phase === "saving"}
          onPress={() => void session.current?.close().then(exit)}
        >
          <Button.Label>{phase === "done" ? t`Done` : t`Cancel`}</Button.Label>
        </Button>
      </Sheet>
    </Section>
  );
}
