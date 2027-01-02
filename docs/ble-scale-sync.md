# Bring BLE Scale Sync readings into Body

| Goal                                     | Start here                                     | What reaches Body                                       |
| ---------------------------------------- | ---------------------------------------------- | ------------------------------------------------------- |
| Automatic sync with your phone away      | Web → Body → Sync a scale                      | Weight and optional BLE Scale Sync estimates            |
| One weigh-in using the phone's Bluetooth | Native app → Settings → Devices → Read a scale | A weight you review and save                            |
| Import existing history                  | Web → Body → Import scale readings             | Selected weights and optional fat and water percentages |

Choose one route per weigh-in. Times can differ across devices. A second
route, including Apple Health or Health Connect, may create a duplicate.

## Set up automatic sync

This works with the whole [BLE Scale Sync catalog](https://github.com/KristianP26/ble-scale-sync/blob/ad8cb8aed3b9d2250e37351f326bed61fa0103a7/docs/guide/supported-scales.md).
BLE Scale Sync handles the Bluetooth protocols on its host. OpenValens
receives its per-person [HealthLog exporter](https://github.com/KristianP26/ble-scale-sync/blob/ad8cb8aed3b9d2250e37351f326bed61fa0103a7/src/exporters/healthlog.ts)
format directly. You don't need a HealthLog account or an additional script.
The integration was tested against BLE Scale Sync 1.46.1.

1. [Install BLE Scale Sync](https://github.com/KristianP26/ble-scale-sync)
   on a computer or Raspberry Pi near the scale. Configure your scale and
   check that weigh-ins match the right profile. If two people have
   overlapping weight ranges, resolve ambiguous matches before enabling
   automatic export or use the file picker to review individual readings.
2. In your own OpenValens workspace, open **Body → Sync a scale**.
   Check the time zone, decide whether to include composition, and select
   **Create scale key**. Store the key as `OPENVALENS_SCALE_TOKEN` in the
   bridge's private environment. Closing the dialog hides the key.
3. Add the configuration shown in the dialog to **your profile's**
   `exporters` list under `users` in the BLE Scale Sync configuration.
   Preserve your other exporters. Use different environment variables and
   keys for different people. A key writes to one member in one workspace.
   Never add it as a global exporter.

   ```yaml
   # Inside the matching user entry. Use the URL from the dialog.
   exporters:
     - type: healthlog
       base_url: "https://api.example.org/api/integrations/ble-scale-sync"
       token: "${OPENVALENS_SCALE_TOKEN}"
       sync_measurements: false
   ```

4. Restart BLE Scale Sync with the new environment and configuration.
   Use HTTPS unless both services are on the same host's loopback interface.
   After a weigh-in, reopen **Sync a scale** to check the last successful
   weight delivery. The version probe checks reachability only.
5. To stop sending, remove the exporter and choose **Disconnect scale bridge**.
   This revokes the key and keeps earlier readings. To change the time zone
   or composition choice, disconnect and create a new key.

Weight arrives first. With composition enabled in both places, the exporter
can then send body fat, water, muscle mass, bone mass and a visceral fat rating.
Each is optional. The integration stores these estimates separately from
OpenValens calculations. Body shows the available fat and water percentages.
Water mass is converted to a percentage using that weigh-in's weight.
A missing estimate does not undo the weight. A second submission cannot
overwrite a value or add estimates to a manual entry, file import or another
key's weight.

## Read a scale with the phone

The [search catalog](../packages/api/src/presenters/scale-catalog.ts) covers
43 adapters and the Bluetooth SIG fallback. These are **experimental
readers**. Synthetic packets exercise each family. No physical scale has
been verified in this work. A brand name alone does not establish that a
particular revision advertises the expected service or accepts a connection.

1. Close any other app connected to the scale. Open **Read a scale** in a
   native build and allow Bluetooth access. Wake the scale. Keep this screen
   open. Some models first appear when your weight settles.
2. Choose your scale. Broadcast models only need the scan. For connected
   devices, confirm the connection. Some models set the clock or display
   unit. Others ask you to send a profile to the scale. Only do this on
   your own device. The native app does not save these credentials.
3. Review the weight, time and user slot when available. Choose **Save my
   weight** only for your own reading. The phone sends the time and kg to
   the current workspace with its time zone. If the save fails, retry before
   leaving. This foreground reader has no background or offline queue.

| Family                                                                                                                                              | Phone behavior and limits                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bluetooth SIG, A&D                                                                                                                                  | Weight Scale or Body Composition indications. Stored timestamps and profile numbers can appear. Some devices require prior OS pairing.                                                                                                                                                                                                                                                               |
| Xiaomi Mi scales, Eufy P2/P2 Pro/C20/P3, Silvergear, Grifema, OKOK, Fit 8S, PICOOC                                                                  | Broadcast weight. Repeated advertisements keep the first result until a new scan.                                                                                                                                                                                                                                                                                                                    |
| Xiaomi S400 / S800                                                                                                                                  | Encrypted MiBeacon v5 with the owner's existing bind key and an advertised device address.                                                                                                                                                                                                                                                                                                           |
| QN, including Arboleaf and some Renpho revisions                                                                                                    | Broadcast or live weight. For extended QN firmware, optionally select **Use an existing QN profile**. Only supply your own slot, user key, profile and previous weight. This may update the slot. The reader waits for confirmation of that slot before starting a measurement. It ignores history. Use the bridge for extra startup steps or composition. See the [CS10K notes](arboleaf-cs10k.md). |
| Renpho ES-WBE28, ES-26BB-B, ES-CS20M, R-MSC04                                                                                                       | Live weight only. R-MSC04 uses the clock-only startup. Use the bridge for models needing a guest profile or vendor-specific consent.                                                                                                                                                                                                                                                                 |
| Beurer and Sanitas                                                                                                                                  | Existing user slot and consent code on UCP models. No enrollment.                                                                                                                                                                                                                                                                                                                                    |
| Salter, Medisana, Soehnle                                                                                                                           | Salter reads the latest weight for one selected slot. Medisana accepts only a fresh record. Soehnle uses existing slot 1.                                                                                                                                                                                                                                                                            |
| Huawei CH100 / AH100                                                                                                                                | Android only. Requires your existing binding token, profile and previous weight. New bindings and iPhone use the bridge.                                                                                                                                                                                                                                                                             |
| Senssun Fat, Robi S9 / Healthkeep S11, Speediance                                                                                                   | Listen only. Firmware requiring an initialization command or a captured session sequence needs the bridge.                                                                                                                                                                                                                                                                                           |
| Senssun IF_B2, Yunmai, Koogeek, ESF-551, Trisa/ADE, 1byone, Eufy C1/P1, Digoo, Excelvan, Exingtech, Inlife, MGB, Hutbit, Hoffen, Hesley, Active Era | Foreground notifications. Some use a profile or report a repeated weight instead of a final flag. Check the displayed value.                                                                                                                                                                                                                                                                         |

The phone implementation uses the existing BLE PLX radio, independent
packet readers and [Bluetooth Weight Scale Service](https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/WSS_v1.0.1/out/en/index-en.html)
fields. The [upstream adapter registry](https://github.com/KristianP26/ble-scale-sync/blob/ad8cb8aed3b9d2250e37351f326bed61fa0103a7/src/scales/index.ts)
is the reference for device names and wire formats. The BLE Scale Sync
program runs separately from OpenValens.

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

## How the file importer handles your data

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
and the [bridge grant migration](../packages/db/src/migrations/20270102130000_scale_bridge/migration.sql)
before deploying the updated API, web and native builds. Expose the
`/api/integrations/ble-scale-sync/api/version` GET and
`/api/integrations/ble-scale-sync/api/measurements` POST on the API host.
Forward the Authorization header without logging it. The API stores only
the key digest and checks current membership and write access on delivery.
