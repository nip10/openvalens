/**
 * Facts on the self-hosting page (`/self-hosting`, #588), read at build time
 * from the files that define them, so the page never states a number by hand:
 * the latest release (`docs/releases`), the image architectures (the GHCR
 * publish workflow), the database (`deploy/compose.yml`) and the resources to
 * plan for (`docs/self-hosting/install.md`). Each reader throws when its
 * source no longer has the shape it expects, which fails the build.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { DOCS_REPO_ROOT } from "./docs";

export const PUBLISH_IMAGES_WORKFLOW = ".github/workflows/publish-images.yml";
export const SELF_HOST_COMPOSE = "deploy/compose.yml";
export const INSTALL_GUIDE = "docs/self-hosting/install.md";
export const SELF_HOSTING_README = "docs/self-hosting/README.md";

/**
 * The install commands, as the home page and `install.md` give them; the
 * tests hold all three to the same text.
 */
export const INSTALL_COMMAND = `git clone https://github.com/nip10/openvalens.git
cd openvalens
git checkout "$(git tag -l 'v*' --sort=-v:refname | head -n 1)"  # the newest release tag
deploy/setup.sh install`;

/** The upgrade commands of `upgrading.md`. */
export const UPGRADE_COMMAND = `git fetch --tags origin
git checkout vX.Y.Z          # the new release tag
deploy/setup.sh upgrade`;

/** The images every release publishes (`ghcr.io/nip10/openvalens-<name>`). */
export const IMAGE_REGISTRY = "ghcr.io/nip10";

function read(file: string, root: string): string {
  return readFileSync(join(root, file), "utf8");
}

function match(text: string, pattern: RegExp, source: string): RegExpExecArray {
  const found = pattern.exec(text);
  if (!found) throw new Error(`${source} no longer matches ${pattern}; update lib/selfHosting.ts`);
  return found;
}

/** `["amd64", "arm64"]`: the architectures each release image is built for. */
export function imageArchitectures(root = DOCS_REPO_ROOT): string[] {
  const workflow = read(PUBLISH_IMAGES_WORKFLOW, root);
  const arch = match(workflow, /^\s+arch: \[([^\]]+)\]/m, PUBLISH_IMAGES_WORKFLOW)[1]!;
  return arch.split(",").map((value) => value.trim());
}

/** `["server", "web", "backup"]`: the images each release publishes. */
export function imageNames(root = DOCS_REPO_ROOT): string[] {
  const workflow = read(PUBLISH_IMAGES_WORKFLOW, root);
  const images = match(workflow, /^\s+image: \[([^\]]+)\]/m, PUBLISH_IMAGES_WORKFLOW)[1]!;
  return images.split(",").map((value) => value.trim());
}

/** The PostgreSQL major version the Compose stack pins, such as `18`. */
export function postgresMajor(root = DOCS_REPO_ROOT): string {
  return match(read(SELF_HOST_COMPOSE, root), /image: postgres:(\d+)\./, SELF_HOST_COMPOSE)[1]!;
}

/** What the install guide says to plan for: `{ vcpu: "2", ramGb: "4", diskGb: "40" }`. */
export function plannedResources(root = DOCS_REPO_ROOT): {
  vcpu: string;
  ramGb: string;
  diskGb: string;
} {
  const guide = read(INSTALL_GUIDE, root);
  const [, vcpu, ramGb] = match(guide, /\*\*(\d+) vCPU and (\d+) GB RAM\.\*\*/, INSTALL_GUIDE);
  const [, diskGb] = match(guide, /\*\*(\d+) GB free disk\.\*\*/, INSTALL_GUIDE);
  return { vcpu: vcpu!, ramGb: ramGb!, diskGb: diskGb! };
}

/**
 * The guides as the self-hosting README lists them (its "Guides" table): the
 * file and what it covers, in the order the docs chose.
 */
export function readmeGuides(root = DOCS_REPO_ROOT): { file: string; covers: string }[] {
  const readme = read(SELF_HOSTING_README, root);
  const table = match(readme, /## Guides\n([\s\S]*?)\n## /, SELF_HOSTING_README)[1]!;
  return [...table.matchAll(/^\| \[[^\]]+\]\(([a-z0-9-]+\.md)\) +\| (.+?) +\|$/gm)].map(
    (found) => ({ file: found[1]!, covers: found[2]!.replace(/`/g, "") }),
  );
}
