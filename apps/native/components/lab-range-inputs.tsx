import { useLingui } from "@lingui/react/macro";
import {
  LAB_RANGE_TEXT_MAX,
  type LabRangeError,
  type LabRangeFields,
} from "@openvalens/api/presenters/lab-range-input";
import { Text, TextInput, View } from "react-native";

import { useThemeColor } from "@/utils/theme";

const INPUT_CLASS =
  "min-h-11 rounded-xl border border-rule-2 bg-paper-2 px-3 font-sans text-base text-ink";

/**
 * The reference range printed on the member's report (#640), the twin of the
 * web fields: a low and a high side by side in the marker's unit, then the
 * range as printed for a report that writes it as text ("< 5.0"). All
 * optional.
 */
export function LabRangeInputs({
  value,
  onChange,
  unit,
  error,
  label,
}: {
  value: LabRangeFields;
  onChange: (value: LabRangeFields) => void;
  unit: string | null;
  error: LabRangeError | null;
  label?: string;
}) {
  const { t } = useLingui();
  const placeholderColor = useThemeColor("ink-3");
  const set = (key: keyof LabRangeFields) => (text: string) => onChange({ ...value, [key]: text });
  const unitSuffix = unit ? ` (${unit})` : "";
  const low = t({ message: "Low", context: "reference range" });
  const high = t({ message: "High", context: "reference range" });
  return (
    <View className="gap-2">
      <Text className="font-sans text-sm text-ink-3">
        {label ?? t`Reference range (optional)`}
        {unitSuffix}
      </Text>
      <View className="flex-row gap-3">
        <TextInput
          testID="lab-range-low-input"
          accessibilityLabel={`${low}${unitSuffix}`}
          value={value.low}
          onChangeText={set("low")}
          placeholder={low}
          keyboardType="decimal-pad"
          className={`${INPUT_CLASS} flex-1`}
          placeholderTextColor={placeholderColor}
        />
        <TextInput
          testID="lab-range-high-input"
          accessibilityLabel={`${high}${unitSuffix}`}
          value={value.high}
          onChangeText={set("high")}
          placeholder={high}
          keyboardType="decimal-pad"
          className={`${INPUT_CLASS} flex-1`}
          placeholderTextColor={placeholderColor}
        />
      </View>
      <TextInput
        testID="lab-range-text-input"
        accessibilityLabel={t`Range as printed`}
        value={value.text}
        onChangeText={set("text")}
        placeholder={t`Or as printed, e.g. < 5.0`}
        maxLength={LAB_RANGE_TEXT_MAX}
        autoCapitalize="none"
        className={INPUT_CLASS}
        placeholderTextColor={placeholderColor}
      />
      {error ? (
        <Text accessibilityRole="alert" className="font-sans text-sm text-destructive">
          {error === "order"
            ? t`The low is above the high.`
            : error === "text"
              ? t`The range is too long.`
              : t`Low and high must be numbers.`}
        </Text>
      ) : null}
    </View>
  );
}
