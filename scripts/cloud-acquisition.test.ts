import { expect, test } from "bun:test";
import { report, taggedArrivals, weeklyQuery } from "./cloud-acquisition";

const start = "2026-12-26";
const header = "surface|entry|device|locale|target|events|all_events";
const rows = `${header}
devices|home|Mobile|pt|views|9|16
devices|home|Mobile|pt|signup|2|16
devices|home|Mobile|pt|demo|1|16
devices|home|Mobile|pt|sign_in|1|16
devices|home|Mobile|pt|app_store|1|16
devices|home|Mobile|pt|play_store|1|16
unknown|other|unknown|unknown|other|1|16`;

test("uses actual pages for actions, session entry separately and bounded dates", () => {
  const q = weeklyQuery(start);
  expect(q).toContain("2027-01-02");
  expect(q).toContain("session.$entry_pathname");
  expect(q).toContain("properties.$pathname");
  expect(q).not.toMatch(/section|distinct_id|person_id|utm_|\$current_url/i);
  expect(() => weeklyQuery("2026-02-31")).toThrow();
  const text = report(start, [], rows);
  expect(text).toContain("9 page views · 7 clicks");
  for (const family of ["devices", "home"])
    expect(text).toContain(`${family} | Mobile | pt | 9 | 2 | 1 | 1 | 1 | 1 | 0`);
  expect(text).toContain("Tagged /signup requests · unavailable");
});
test("reject truncated, duplicate and user supplied raw fields", () => {
  for (const bad of [
    rows.slice(0, rows.lastIndexOf("\n")),
    rows + "\n" + rows.split("\n")[1],
    rows.replace("Mobile", "user@example.com"),
    rows.replace("devices", "/tools/secret"),
  ])
    expect(() => report(start, [], bad)).toThrow();
  const row = {
    platform: "android",
    language: "pt",
    release: "1.5.3",
    sessions: 6,
    crashFreeSessions: 6,
    launchErrors: 0,
    registrationErrors: 1,
    verificationErrors: null,
    firstSaveErrors: 3,
  };
  expect(report(start, [row])).toContain("6 | 6 | 0 | 1 | unavailable | 3");
  for (const extra of [
    { user: "x" },
    { release: "private" },
    { sessions: 4 },
    { launchErrors: -1 },
    { registrationErrors: "message" },
  ])
    expect(() => report(start, [{ ...row, ...extra } as typeof row])).toThrow();
});
test("only dated, successful, tagged app requests survive the nginx reduction", () => {
  const line =
    '127.0.0.1 - - [29/Dec/2026:12:34:56 +0000] "GET /signup?src=site-header&email=secret HTTP/1.1" 200 200 "-" "Mozilla/5.0"';
  const log = [
    line,
    line.replace("/signup", "/login"),
    line.replace("Mozilla", "Googlebot"),
    line.replace("src", "other"),
    line.replace("200", "404"),
    line.replace("29/Dec", "24/Dec"),
  ].join("\n");
  expect(taggedArrivals(log, start)).toBe(1);
  expect(taggedArrivals("", start)).toBeNull();
  expect(report(start, [], undefined, taggedArrivals(log, start))).not.toContain("secret");
});
