# Bring BLE Scale Sync readings into Body

If you already use BLE Scale Sync, you can import its weight history in the
OpenValens web app. The phone app can display the imported measurements
after they sync. This is a one-time import each time you choose a file.
Direct Bluetooth support for a particular model is a separate feature.
See the [Arboleaf CS10K check](arboleaf-cs10k.md).

## Import a file

1. In BLE Scale Sync, configure the [File exporter](https://github.com/KristianP26/ble-scale-sync/blob/ad8cb8aed3b9d2250e37351f326bed61fa0103a7/src/exporters/file.ts)
   to use **JSONL**. Use a per-person file where possible. Keep the export
   private because it may include everyone who uses the scale.
2. On the web, open **Body → Import scale readings**. Choose a file of up to
   4 MB and 10,000 readings. CSV and webhook payloads are unsupported.
3. Choose your profile. If the file contains unassigned readings, review them
   individually. Nothing is selected initially. Profile names and the file
   stay in the browser. Switching profiles clears the selection.
4. Review the times in the browser's time zone and the weights in kilograms.
   That time zone determines the calendar day in Body, including for older
   readings. Select only your weigh-ins.
5. Optionally include body fat and water percentages. The preview shows the
   available values. Choose this before the first import. Retrying an existing
   weight does not add or replace estimates.
6. Select **Import selected**. The app sends up to 100 readings at a time.
   You can stop after a batch and repeat the same selection later.

## How OpenValens handles your data

The export uses a UTC timestamp with milliseconds, weight in kg and an
optional user label. Only the time, weight, and any selected percentages
are sent as reading data. OpenValens checks the active member and workspace
for each batch. No Bluetooth addresses, impedance values or profile names
are imported.

The import preserves existing manual corrections. It skips an existing
weigh-in at the same timestamp and reports a conflict if the weight differs.
Within one profile, conflicting file entries at the same time are left out.
Separate measurements on the same day remain separate. The importer cannot
identify a copy with a different timestamp or prevent a later import by a
different provider. Check for overlap with phone health sync before selecting
your readings.

The [exported percentages](https://github.com/KristianP26/ble-scale-sync/blob/ad8cb8aed3b9d2250e37351f326bed61fa0103a7/src/exporters/metrics.ts)
may use different formulas. Body labels them **BLE Scale Sync**. The file
does not establish which sensor path produced an impedance value, so the
import never uses it to calculate an OpenValens estimate.

For self-hosting, apply the [scale composition migration](../packages/db/src/migrations/20270102120000_scale_composition/migration.sql)
before deploying the updated server. The web importer needs the new
`body.importBleScaleSync` procedure.
