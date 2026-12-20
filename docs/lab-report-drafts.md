# Lab report drafts (#654)

An optional way to get a printed or PDF blood test into Labs: the member
scans the report, checks a draft of every result, and saves the ones they
keep. It follows the rules of the meal-photo drafts ([food-drafts.md](food-drafts.md)):
nothing is sent without a confirmation, the file is cleaned and dropped, and
nothing is stored until the member saves. It reads the report; it does not
interpret it.

## Where it is

"Scan a report" on the Labs screen, next to the sync status on the web and as
an icon next to "Log" in the app, and again on the empty state. It shows only
when an AI provider is configured. Without one, results are logged by hand
("Log a lab result"), which is also offered from the scan itself.

- **Web:** a photo (JPEG or PNG) or, where the provider reads them, a PDF, up
  to 10 MB.
- **Mobile:** a photo taken with the camera (the same camera code as meal
  photos, `components/camera-capture.tsx`). The app has no document picker,
  so PDFs are web only for now.

## Provider, consent and limits

`labs.reportScanProvider` names the provider and host, says whether it reads
PDFs, and whether the workspace and the member have AI processing on (#123).
With AI off, the scan explains it and offers manual entry.

Before each send, the screen names the provider and host and the member
confirms sending this one file. `labs.scanReport` requires that confirmation
(`sendToProvider`) and refuses anything that does not match the configured
provider and host (`consent_required`). It is the member's own session only:
an impersonated session is refused. The AI rate limit and the monthly AI cap
apply as for every AI call ([ai-providers.md](ai-providers.md#monthly-usage-cap)).
The procedure is class `ai` in the access policy, so an ended Cloud workspace
can't scan; saving is class `write`.

**PDFs** go only to Anthropic, whose API reads documents. OpenAI-compatible
servers (Ollama, vLLM, …) mostly don't, so with `AI_PROVIDER=openai-compatible`
the web offers photos only and a PDF returns `pdf_unsupported` before
anything is sent. PDFs are not rendered to images on the server: that needs a
native PDF renderer the server image does not ship.

## File handling and retention

- **Photo:** decoded and re-encoded (`sanitizeImage` in `@openvalens/body`),
  which drops EXIF, GPS location and every other metadata block, as for meal
  photos.
- **PDF:** rewritten to its pages only (`sanitizePdf` in `@openvalens/labs`,
  with `pdf-lib`). The pages are copied into a new, empty document, which
  leaves behind the document information (title, author, producer, dates),
  XMP metadata, attached files, forms, scripts, outlines and the file
  identifier. Before the copy, annotations and page actions are removed, and
  every embedded JPEG loses its EXIF, XMP, ICC and comment segments. An
  encrypted PDF, one of more than 10 pages, or one with an image this can't
  clean (JPEG 2000, or a JPEG behind another filter) is refused
  (`invalid_file` or `too_many_pages`) and nothing is sent.
- Only the cleaned bytes are sent, once. The file is not stored (not in
  object storage, not in the database), and neither is the draft. Logs carry
  the kind (`photo` or `pdf`), the outcome and the row count, never the file,
  names or values.

The integration test checks that the photo fixture's metadata canaries, the
PDF fixture's canaries and the file names never reach the (stubbed) provider,
and that a scan writes no rows.

## What the draft contains

The provider is asked for each result exactly as printed: the test name, the
value (keeping any `<` or `>`), the unit, the reference range (low and high,
and the range as printed) and the collection date, plus the lab's name. It is
told not to convert, interpret, flag or add a range that isn't printed.

The reply is validated row by row (`labReportDraftFromReply`): a row without
a name or value, or with a field of the wrong type, is dropped rather than
repaired. A range whose low is above its high loses its bounds (the printed
text stays). A date that isn't a real day, is in the future or is more than
ten years old is dropped. Values are read strictly: "5,4" and "5.4" are 5.4,
but "1.234" (a thousands group or a decimal?) is not a number.

Each row names its marker the way a connected AI app's results do
(`lab-marker-match.ts`, shared with `ai-app-writes.ts`): one of the member's
markers by code or name; otherwise a catalog marker named in English or pt-PT
("Glicose" is Glucose); otherwise a new marker named as printed.

## Review and saving

Every row shows the marker (with the printed name under it when they
differ), the value and unit, the range printed on the report and the date.
Each row opens on its own dialog (a sheet on phones) to change the marker,
value, range or date, and a switch skips it. A row starts skipped, with the
reason, when it can't be saved as it is:

| Reason          | Meaning                                                                    |
| --------------- | -------------------------------------------------------------------------- |
| `censored`      | Printed with `<` or `>`: not a number that can be stored. Can't be edited. |
| `not_a_number`  | The value isn't a plain number.                                            |
| `out_of_range`  | Outside 0 to 100,000, the Labs screen's own bounds.                        |
| `unit_mismatch` | The marker is kept in another unit. Nothing is converted.                  |
| `no_unit`       | No unit was printed; the member types the one on the report.               |
| `unmatched`     | No marker; the member picks one.                                           |
| `no_date`       | No collection date; the member adds it.                                    |

A unit printed on the report can't be edited: a marker keeps the one unit it
was added with (#642), and a result in another unit is refused, never
converted or relabelled. The member can skip it, or map it to another marker
kept in that unit.

"Save N results" (`labs.saveReport`) saves the kept rows, each on its own:

- an existing marker only in its own unit (`unit_mismatch` otherwise);
- a marker the member doesn't have yet is added first, in the unit printed
  (`addLabMarker`, a catalog marker under its English name like one added on
  the Labs screen); a second row for it in another unit is refused;
- the reading is written through the same repository as a manual result
  (`ingestMetricSample`, tagged `ingestedByUserId`) at midday on the report's
  date in the member's time zone, with the printed range under the clinical
  keys and `refRangeSource: "report"`;
- the same marker, day and value saved before is skipped (`duplicate`).

Each saved reading and each added marker is audited (`RECORD_CREATED`, `via:
lab_report`). Rows the server refused stay in the review with the reason;
when every kept row is saved the scan closes.

Nothing in the draft or the review calls a value high or low. The range is
shown as the range from the report, nothing more.

## Not done yet

- **Mobile PDFs:** needs a document picker (a native module and a new build).
- **Evaluation:** there is no held-out set of reports yet. Before recommending
  a provider, run it against representative reports (several labs, both
  languages, photos and PDFs) with hand-checked results, and report the error
  distribution by case (units, censored values, ranges, dates). Do not
  promise an accuracy figure.
