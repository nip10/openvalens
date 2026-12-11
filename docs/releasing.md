# Releasing

Last updated: 2026-11-12

How a version of OpenValens is cut: the version bump, the tag, the GitHub
Release with its notes and self-host upgrade notes, and the store builds of
the mobile app (Issue #306). Deploying a server is a separate, authorised
procedure: [release.md](release.md) (artifacts, migration plan, rollback) and
[Upgrading](self-hosting/upgrading.md) for self-hosters.

## The rules

- **One version.** The root `package.json` `version` is the release. The
  mobile app's store version (`apps/native/app.json` → `expo.version`) and the
  version the server reports at `GET /.well-known/openvalens` (`serverVersion`,
  `SERVER_VERSION` in `packages/api/src/server-meta.ts`) always equal it. A
  test fails when they disagree (`scripts/release-version.test.ts`).
- **One tag per release:** `vMAJOR.MINOR.PATCH`, on a commit of `main` whose
  CI is green. No pre-release suffixes: App Store Connect only accepts plain
  numbers as a version.
- **Build numbers are EAS's.** `eas.json` sets `appVersionSource: remote`, and
  the `production` profile auto-increments, so every store build gets a new
  build number without a commit.
- **Store builds come only from a release tag** in `nip10/openvalens`. That is
  what lets them carry the OpenValens name ([TRADEMARK.md](../TRADEMARK.md)), and
  the tag is the exact source that [LICENSE-APP-STORE](../LICENSE-APP-STORE)
  requires to be public. The app's About screen links to it:
  `https://github.com/nip10/openvalens/tree/v<version>`.
- **`apiVersion` is not the release version.** Bump `SERVER_API_VERSION` only
  for a change an older app cannot follow, and widen `APP_API_RANGE` in
  `apps/native/lib/server/server-meta.ts` in the same release when the app
  learns the new API. The store app talks to self-hosted servers of many
  versions; see [Connecting the mobile app](self-hosting/mobile-app.md).

## Cut a release

### 1. Bump the version (pull request)

```bash
git fetch origin && git switch -c release/vX.Y.Z origin/main
bun run release:version X.Y.Z
```

This sets `package.json`, `apps/native/app.json`, `SERVER_VERSION` and the MCP
Registry `server.json`, and the
**Applies to** line of every page in `docs/self-hosting` and `docs/reference`,
and "The current version is" in the root `README.md`. It lists those files: read the ones the release changed and update what no
longer holds. `bun run release:version --check` (or `--check vX.Y.Z`) checks
that everything agrees.

In the same pull request, write the notes in `docs/releases/vX.Y.Z.md` (template
below). Merge when CI is green.

The notes are required (Issue #446). Their `## Highlights` section is what
people see: the public [changelog](https://openvalens.com/changelog) and its
Atom feed (`/changelog.xml`), built from `docs/releases` by the site build
(`apps/site/src/lib/changelog.ts`), and the in-app "What's new" card. Write the
Highlights for members, in plain words, within the site's wording rules
(`apps/site/scripts/wording-rules.ts`; the site test checks the changelog page).
Optionally add a translation in `docs/releases/vX.Y.Z.pt-PT.md` with only the
Highlights (heading `## Highlights` or `## Destaques`); members using pt-PT see
it in the app. A translation is never required.

**In the app**, the Highlights of the root `package.json` version are compiled
into the server build (`virtual:openvalens/release-notes`, filled by
`scripts/release-notes.ts` through the tsdown plugin and, for `bun run` and
tests, a Bun preload). Each server shows the notes of the version it runs,
as plain text: a "What's new in X.Y" card on Today (web) and the Cockpit
(mobile), once per version per member, until they dismiss it or turn it off
in Settings. The state is two columns of the member's `user_preference` row.
A version without notes shows no card; a test fails when the notes for the
root `package.json` version are missing.

**The release date** is the first line of the notes,
`<!-- released: YYYY-MM-DD -->` (UTC; GitHub does not render the comment). The
site is built without the repository history, so the date cannot come from the
tag: write the day you plan to tag. The release workflow warns when it differs
from the tag's date; fix it with a pull request to `main`, and the next site
deploy shows the corrected date. `bun scripts/release-notes.ts --check vX.Y.Z`
checks the notes the way the workflow does.

The changelog lists every notes file on `main`, so push the tag right after
the pull request merges.

### 2. Tag

```bash
git switch main && git pull --ff-only
bun run release:version --check vX.Y.Z
git tag -a vX.Y.Z -m "OpenValens vX.Y.Z"   # or -s to sign it
git push origin vX.Y.Z
```

Pushing the tag starts two workflows:

| Workflow                                                        | Does                                                                                                                                                                                                             |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`release.yml`](../.github/workflows/release.yml)               | Checks the versions equal the tag and that `docs/releases/vX.Y.Z.md` exists with a release date and a `## Highlights` section (it **fails** otherwise), then creates a **draft** GitHub Release with those notes |
| [`release-mobile.yml`](../.github/workflows/release-mobile.yml) | Runs the checks at the tag, then starts `eas build --profile production --platform all`, with `--auto-submit` when submit is configured                                                                          |

Both can be re-run for an existing tag from the Actions tab (**Run
workflow**, with the tag). The mobile one also takes a platform and whether to
submit.

### 3. Publish the GitHub Release

Open the draft on the Releases page, check the notes, and publish it. The tag
is already public, so the source is available as soon as the tag is pushed;
publishing only announces it.

### 4. Mobile builds and review

The builds run on EAS, not on the GitHub runner (`--no-wait`); follow them on
expo.dev. With submit configured, each finished build goes to **TestFlight**
(iOS) and the **internal testing** track (Google Play). From there:

1. Test the build from TestFlight and Play internal testing (the
   [pre-submission checklist](mobile-release.md#pre-submission-checklist)).
2. iOS: in App Store Connect, add the build to the version `X.Y.Z`, fill in
   What's New, and submit for review.
3. Android: promote the release in the Play Console, internal → closed →
   production (a personal developer account needs a 14-day closed test with
   testers before production).

Without submit configured, or for a re-run:

```bash
cd apps/native
bunx eas-cli submit --profile production --platform ios --latest
bunx eas-cli submit --profile production --platform android --latest
```

### Release notes template

`docs/releases/vX.Y.Z.md`:

```markdown
<!-- released: YYYY-MM-DD -->

## Highlights

- <what people will notice, in plain words>

OpenValens is a personal record-keeping and general-wellness app. It is not a
medical device and does not give medical advice.

## Self-hosting: upgrade notes

- Upgrade: `git fetch --tags && git checkout vX.Y.Z && deploy/setup.sh upgrade`
  ([Upgrading](https://github.com/nip10/openvalens/blob/vX.Y.Z/docs/self-hosting/upgrading.md)).
- Migrations: <none | list; the upgrade takes a pre-migrate backup first>
- New or changed settings: <none | names, defaults, whether you must act>
- Breaking changes and manual steps: <none | what and how>
- Mobile app: server API version <n>. The store app <version> works with
  servers from <version> on.

## Mobile app

- iOS and Android <X.Y.Z> (build numbers from EAS). Native change: <yes | no>.

## Source

https://github.com/nip10/openvalens/tree/vX.Y.Z — AGPL-3.0-or-later with the
app-store permission (LICENSE-APP-STORE).
```

## Over-the-air updates: not for now

`expo-updates` (EAS Update) could ship JavaScript-only fixes to installed
apps without a store review. **The recommendation is not to use it for the
launch**, and to revisit once the store apps are live:

- **Source for every update.** Each update is a new conveyed version of the
  app, so under LICENSE-APP-STORE its exact source must be public and the app
  must point to it. Updates would need their own tags, and the About screen
  would have to show the update, not only the binary version.
- **One more third party.** The app would ask Expo's update service on launch,
  from every install, including those connected to a self-hosted server. That
  would have to go into the privacy policy, the subprocessor list (#300) and
  the store privacy answers (#307).
- **Silent compatibility changes.** The range of server API versions the app
  accepts (`APP_API_RANGE`) lives in JavaScript. An update could change which
  self-hosted servers the app works with, without a store release or a tag.
- **Small gain at launch.** Play internal testing is immediate, App Review
  usually takes a day or two, and Apple offers expedited review for urgent
  fixes. Adding a native module also adds risk to the first review.

If it is adopted later: add `expo-updates`, set `runtimeVersion` to
`{ "policy": "fingerprint" }` (a JS update then only reaches binaries with the
same native fingerprint), set `updates.url` from the EAS project, give each
build profile a `channel` (`preview`, `production`), publish only from a
release tag with `eas update --channel production`, and show the update id in
About. **Native changes always need a store build**: a new or upgraded native
module, a config plugin, a permission or entitlement, `app.json` native
settings, or an Expo SDK upgrade.

## The first release: v0.9.0

`v0.9.0` is a beta that proves the pipeline end to end: it goes to TestFlight
and Play internal testing only. `v1.0.0` follows for the public store launch,
once #304, #305 and #307 are done. The version bump and the notes
(`docs/releases/v0.9.0.md`) are already on `main`, and the install guides
already tell self-hosters to `git checkout v0.9.0`, so **push the tag right
after that pull request merges** (step 2 above):

```bash
git switch main && git pull --ff-only
bun run release:version --check v0.9.0
git tag -a v0.9.0 -m "OpenValens v0.9.0"
git push origin v0.9.0
```

The tag does not need the store setup. `release.yml` creates the draft
GitHub Release either way, as long as the notes are complete. Without `EXPO_TOKEN`, `release-mobile.yml` writes
"Mobile release skipped" and what is missing, and ends green. Once the setup
below is done, start the store builds for the existing tag from the Actions
tab: **Release mobile** → **Run workflow** → tag `v0.9.0`. Use platform
`ios` until the first Android build has been uploaded to Play by hand
(step 6 below).

## One-time setup (owner)

Nothing below is in the repository; each item needs the owner's accounts.
Until the first two exist, `release-mobile.yml` reports what is missing and
stops without failing.

1. **Expo account and EAS project.** `cd apps/native && bunx eas-cli login &&
bunx eas-cli init` creates the project; copy its id (a UUID).
2. **GitHub:** repository **secret** `EXPO_TOKEN` (expo.dev → Account settings
   → Access tokens; a robot user's token is best) and repository **variable**
   `EXPO_PUBLIC_EAS_PROJECT_ID` (the UUID; not a secret, the app embeds it).
3. **EAS environment variables** (expo.dev → project → Environment variables),
   for `production` and `preview`:
   - `EXPO_PUBLIC_EAS_PROJECT_ID` (plain text): the same UUID; push needs it.
   - `GOOGLE_SERVICES_JSON` (**file**, secret): the Firebase
     `google-services.json` for `com.openvalens.app` (#305). EAS writes the
     file on the build machine and sets the variable to its path, which
     `app.config.ts` passes to Android.
4. **Credentials on EAS, created once by hand.** Run the first production
   build of each platform from a machine, interactively
   (`bunx eas-cli build --profile production --platform ios`, then
   `--platform android`): EAS creates and stores the iOS
   distribution certificate, provisioning profile and APNs key, and the
   Android upload keystore. CI builds with `--non-interactive` and can only
   reuse stored credentials. Upload the FCM v1 service account key with
   `eas credentials` → Android (#305).
5. **App Store Connect (#304).** Done on 2026-11-01: the first `eas submit`
   created the app record for `com.openvalens.app` (Apple ID `6829515766`,
   now in `apps/native/eas.json` at `submit.production.ios.ascAppId`) and an
   App Store Connect API key (App Manager role) stored on EAS, so `eas submit`
   uploads without an Apple ID login. Build 3 of 0.9.0 went to TestFlight.
6. **Google Play (#305).** Create the app for `com.openvalens.app`, and upload
   the **first** Android build by hand in the Play Console (Google requires
   it; until then, dispatch the workflow with platform `ios`, or with submit
   off). Create a Google Cloud service account with release permission in the
   Play Console, and add its JSON key to EAS with `eas credentials` → Android
   → Google Service Account (for submissions). `eas.json` submits to the
   `internal` track with release status `completed`.
7. **Optional:** a GitHub environment with required reviewers, if store builds
   should wait for an approval after the tag is pushed.

`scripts/eas-submit-config.ts` is what the workflow asks before submitting;
run `bun scripts/eas-submit-config.ts all` to see what is still missing.

## Container images per tag

Pushing the tag also runs `publish-images.yml`. It builds `openvalens-server`,
`openvalens-web` and `openvalens-backup` at the tag on native `linux/amd64` and
`linux/arm64` runners, and pushes them to `ghcr.io/nip10` as one multi-arch
image each, tagged `vX.Y.Z`, `X.Y.Z` and `X.Y`, plus `latest` when the tag is
the newest release. Each image gets a signed build-provenance attestation.
`deploy/setup.sh` pulls these on a release tag, so check that the workflow
went green before you publish the Release. To re-run it for an existing tag,
use **Run workflow** with the tag.

The web image is built with a placeholder API origin, and the container
replaces it at start from `OPENVALENS_SERVER_URL`
(`apps/web/docker-entrypoint.d/30-server-url.sh`). The hosted service's
`main` images come from `registry-images.yml` and have the Cloud origin
compiled in, so self-hosters must not use the `main` tag.

A new package on GHCR starts **private**. After the first release that pushes
it, open the package settings
(`https://github.com/users/nip10/packages/container/openvalens-<name>/settings`)
and set its visibility to public, or `setup.sh` pulls fail and fall back to
building.
