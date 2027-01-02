# Arboleaf CS10K Bluetooth check

OpenValens can check which QN format an Arboleaf CS10K advertises. We have
only tested this with synthetic sessions. **The check never saves a weigh-in.**
The check leaves saved device bindings, settings, profiles and history alone.

For CS10K weigh-ins, use [automatic bridge sync or file import](ble-scale-sync.md).
The separate **Read a scale** action can receive live QN weight frames.
Try it without a profile first. On extended firmware, **Use an existing QN
profile** lets the phone send your profile and previous weight to a specific
slot. Only do this if you know your own slot and numeric user key. It can
update a profile on a shared scale. See the [QN setup guide](https://github.com/KristianP26/ble-scale-sync/blob/ad8cb8aed3b9d2250e37351f326bed61fa0103a7/docs/guide/scales/qn.md).
Revisions requiring additional startup commands may time out. Composition,
history and unattended uploads are unavailable in this foreground reader.

## Try it on a phone

1. Confirm the label underneath the scale says CS10K. Close the scale's app.
   Keep other nearby QN scales asleep.
2. In a native build with Bluetooth enabled, open **Settings → Devices**.
   Search for **Arboleaf CS10K**. Tap **Find it nearby** and wake the scale.
3. Under **QN scale**, tap **Check my CS10K**. The ordinary **Connect** button
   uses the generic QN binding flow. The check requires no saved binding.
4. Keep the scale awake. Once connected, the check listens for up to eight
   seconds and disconnects. Tap **Cancel** to stop early.
5. For feedback, copy only the selectable summary, phone OS and app build.
   A new scan clears the result. Keep Bluetooth addresses, raw packets,
   measurements, account information and screenshots of other devices private.

An example using synthetic data follows.

```text
QN · 134 · FFF0 · fixed · match
info/20B @230ms
```

The first line gives the advertising hint, service, format and outcome.
A question mark means the field was unavailable. The second line lists at
most six recent notification types, lengths and elapsed times since service
inspection began. The app keeps this summary in memory. It sends no
application commands to the scale and creates no measurement or upload.

| Outcome               | Meaning                                                                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `match`               | Advertising hint and information flag agree with a reported CS10K variant. Other products can share these traits.               |
| `unconfirmed`         | A valid format arrived without a recognized model hint.                                                                         |
| `conflict`            | The advertising hint and format point to different variants. Check the physical label and repeat with only one scale awake.     |
| `unsupported`         | The characteristic roles or information format differ from the expected ones.                                                   |
| `invalid`             | Information arrived with a bad length or checksum and no valid repeat.                                                          |
| `timeout` or `failed` | The check did not receive usable information in time or Bluetooth failed. Retry with the scale awake and the vendor app closed. |

## Evidence and limits

Both [model 134](https://github.com/KristianP26/ble-scale-sync/issues/530)
and [model 152](https://github.com/KristianP26/ble-scale-sync/issues/331#issuecomment-7241328212)
have been reported as CS10K. The first uses fixed result parts and the
second uses dynamic parts. See the [BLE Scale Sync reference revision](https://github.com/KristianP26/ble-scale-sync/tree/ad8cb8aed3b9d2250e37351f326bed61fa0103a7)
and [QN setup notes](https://blescalesync.dev/guide/scales/qn). OpenValens
uses its own BLE PLX transport, parser and synthetic fixtures.

- A QN-Scale name triggers the offer to check. For company IDs `FFFF` or
  `01A8`, manufacturer payload byte 11 (offset 13 with the company bytes)
  gives a tentative hint. Values `51` or `52` in hex suggest 134 and
  `67` or `69` suggest 152.
- Inspect service `FFF0` or `FFE0`. Require notifications or indications
  on `FFF1` and write capability on `FFF2`. Subscribe only to `FFF1`.
  Lefu can share the service UUID with different characteristic roles.
- Require a 20-byte `12` information frame with matching declared length
  and additive checksum. Bit `20` in hex at offset 18 selects the dynamic
  layout when set and the fixed layout when clear. Ignore result packets.

| Variant      | iOS      | Android  | Upload from the read-only check |
| ------------ | -------- | -------- | ------------------------------- |
| 134, fixed   | Untested | Untested | Disabled                        |
| 152, dynamic | Untested | Untested | Disabled                        |

Before relying on the experimental reader, verify the specific hardware revision, pairing
requirements, profile slot, units, ownership, stability and repeated results
against the display. Exercise reconnects and stored records independently.
A successful information check alone cannot establish those facts. Never
substitute segment readings for whole-body resistance.

## Existing direct scales and Body

Apply the [additive migration](../packages/db/src/migrations/20270102120000_scale_composition/migration.sql)
before deploying the server or ingestion worker. It adds a nullable,
organization-scoped link to the original weight sample, a validated foreign
key and a partial unique index. It performs no backfill or cleanup. Existing
markers keep a null link. Deleting a linked sample deletes its marker.
Superseded or differently owned samples hide the marker. In a deployment
rehearsal, compare marker counts before and after migration and verify that
all pre-existing markers have null links.

New direct weigh-ins use the phone time zone and queue promptly. On devices
that already support capture, use **Retry upload** to send queued records.
The v1 contract accepts weight and optional whole-body resistance. Body
shows the latest eligible estimates on mobile and web, separately from
DEXA. Missing profile or unsuitable impedance leaves the weight intact.
The independent OpenValens calculation and scale-reported percentages
have separate fields. Only synthetic tests currently supply scale-reported
percentages. Neither the CS10K check nor the v1 contract can supply them.
