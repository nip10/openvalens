/**
 * The built site's no-third-party-requests audit (Issue #66, kept for the
 * Astro build in #576).
 *
 * Every attribute that can make the browser fetch something must be
 * same-origin; only `<a href>` and crawler metadata may point elsewhere. Every
 * local reference must resolve inside the build. JavaScript is allowed, but
 * same-origin only: `<script src>` must be local, and an inline `<script>` or
 * `<style>` must have its hash in the page's CSP (Astro adds the hashes of what
 * it inlines), so the CSP never needs `'unsafe-inline'`. A
 * `<script type="application/ld+json">` is a data block the browser never
 * runs; it may not have a `src`, and its JSON is checked by `postbuild.ts`.
 * Inline event handlers and `style` attributes are refused.
 */
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { dirname, extname, join, normalize, relative, resolve } from "node:path";

export type Finding = { file: string; problem: string };

type Tag = { name: string; attributes: Map<string, string> };

/** A parsed Content-Security-Policy: directive name → its sources. */
export type CspPolicy = Map<string, string[]>;

export function parseCsp(policy: string): CspPolicy {
  const directives: CspPolicy = new Map();
  for (const part of policy.split(";")) {
    const [name, ...sources] = part.trim().split(/\s+/);
    if (name) directives.set(name.toLowerCase(), sources);
  }
  return directives;
}

/** The sources that apply to `<script>` or `<style>` elements under a policy. */
function elementSources(csp: CspPolicy, kind: "script" | "style"): string[] {
  return csp.get(`${kind}-src-elem`) ?? csp.get(`${kind}-src`) ?? csp.get("default-src") ?? [];
}

/** `'sha256-…'` of an inline script or style body, as a CSP source. */
export function cspHash(content: string): string {
  return `'sha256-${createHash("sha256").update(content, "utf8").digest("base64")}'`;
}

/** The CSP `<meta>` policy of a page, if it has one. */
export function metaCsp(markup: string): string | undefined {
  for (const tag of tagsOf(markup)) {
    if (
      tag.name === "meta" &&
      tag.attributes.get("http-equiv")?.toLowerCase() === "content-security-policy"
    ) {
      return decodeEntities(tag.attributes.get("content") ?? "");
    }
  }
  return undefined;
}

function decodeEntities(text: string): string {
  return text
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&#x27;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

/**
 * Attributes whose value is a namespace, a navigation or metadata for crawlers
 * (Open Graph / Twitter `<meta>`, `<link rel=canonical>` and `hreflang`
 * alternates), not something the browser fetches.
 */
function isNonFetchingAttribute(tag: Tag, attribute: string): boolean {
  if (attribute === "xmlns" || attribute.startsWith("xmlns:")) return true;
  // <meta> never fetches (a refresh redirect is refused separately).
  if (tag.name === "meta") return true;
  if (tag.name === "link" && attribute === "href") {
    const rel = tag.attributes.get("rel")?.trim().toLowerCase();
    return rel === "canonical" || (rel === "alternate" && tag.attributes.has("hreflang"));
  }
  return tag.name === "a" && attribute === "href";
}

/** True for `https://…`, `http://…`, `//host/…` and any other `scheme:` except `data:`. */
function isExternalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.startsWith("//")) return true;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(trimmed)?.[1]?.toLowerCase();
  return scheme !== undefined && scheme !== "data";
}

/** Splits a `srcset` value into its URLs. */
function srcsetUrls(value: string): string[] {
  return value
    .split(",")
    .map((candidate) => candidate.trim().split(/\s+/)[0] ?? "")
    .filter(Boolean);
}

/** Markup without comments and without the bodies of `<script>` and `<style>`. */
function withoutRawText(markup: string): string {
  return markup
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/(<(script|style)\b(?:[^>"']|"[^"]*"|'[^']*')*>)[\s\S]*?(<\/\2\s*>)/gi, "$1$3");
}

function parseAttributes(source: string): Map<string, string> {
  const attributes = new Map<string, string>();
  for (const attribute of source.matchAll(
    /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g,
  )) {
    attributes.set(attribute[1]!.toLowerCase(), attribute[2] ?? attribute[3] ?? attribute[4] ?? "");
  }
  return attributes;
}

function* tagsOf(markup: string): Generator<Tag> {
  for (const match of withoutRawText(markup).matchAll(
    /<([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g,
  )) {
    yield { name: match[1]!.toLowerCase(), attributes: parseAttributes(match[2]!) };
  }
}

type RawElement = { name: "script" | "style"; attributes: Map<string, string>; body: string };

function* rawElementsOf(markup: string): Generator<RawElement> {
  const withoutComments = markup.replace(/<!--[\s\S]*?-->/g, "");
  for (const match of withoutComments.matchAll(
    /<(script|style)\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/\1\s*>/gi,
  )) {
    yield {
      name: match[1]!.toLowerCase() as "script" | "style",
      attributes: parseAttributes(match[2]!),
      body: match[3]!,
    };
  }
}

/** `type` values that make a `<script>` a data block the browser never runs. */
const DATA_BLOCK_TYPES = new Set(["application/ld+json"]);

/** `url(...)` and `@import` targets in a stylesheet. */
function cssUrls(css: string): string[] {
  const urls: string[] = [];
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const match of withoutComments.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)/gi)) {
    urls.push((match[1] ?? match[2] ?? match[3] ?? "").trim());
  }
  for (const match of withoutComments.matchAll(/@import\s+(?:"([^"]*)"|'([^']*)')/gi)) {
    urls.push(match[1] ?? match[2] ?? "");
  }
  return urls;
}

/**
 * Audits one markup file (HTML or SVG) and returns the local URLs it
 * references. Inline scripts and styles pass only when the page's CSP `<meta>`
 * lists their hash.
 */
export function auditMarkup(file: string, markup: string, findings: Finding[]): string[] {
  const local: string[] = [];
  const policy = metaCsp(markup);
  const csp = policy === undefined ? new Map<string, string[]>() : parseCsp(policy);

  for (const element of rawElementsOf(markup)) {
    const type = element.attributes.get("type")?.trim().toLowerCase() ?? "";
    if (element.name === "script" && DATA_BLOCK_TYPES.has(type)) {
      if (element.attributes.has("src")) {
        findings.push({ file, problem: `<script type="${type}"> must not have a src` });
      }
      continue;
    }
    if (element.name === "script" && element.attributes.has("src")) {
      if (element.body.trim()) {
        findings.push({ file, problem: "<script src> must not also have inline code" });
      }
      continue;
    }
    if (!element.body.trim()) continue;
    if (!elementSources(csp, element.name).includes(cspHash(element.body))) {
      findings.push({
        file,
        problem: `inline <${element.name}> without its hash in the page CSP: ${element.body.trim().slice(0, 60)}`,
      });
    }
  }

  for (const tag of tagsOf(markup)) {
    if (["iframe", "frame", "embed", "object", "portal"].includes(tag.name)) {
      findings.push({ file, problem: `<${tag.name}> is not allowed` });
    }
    if (tag.name === "meta" && tag.attributes.get("http-equiv")?.toLowerCase() === "refresh") {
      findings.push({ file, problem: "<meta http-equiv=refresh> is not allowed" });
    }
    for (const [attribute, value] of tag.attributes) {
      if (attribute.startsWith("on")) {
        findings.push({ file, problem: `inline event handler ${attribute} on <${tag.name}>` });
        continue;
      }
      if (attribute === "style") {
        findings.push({ file, problem: `inline style attribute on <${tag.name}>` });
        continue;
      }
      if (isNonFetchingAttribute(tag, attribute)) {
        // A link within the site must lead to a built page or file.
        if (tag.name === "a" && value && !isExternalUrl(value) && !value.startsWith("#")) {
          local.push(value);
        }
        continue;
      }
      const urls = attribute.endsWith("srcset") ? srcsetUrls(value) : [value];
      for (const url of urls) {
        if (isExternalUrl(url)) {
          findings.push({
            file,
            problem: `third-party resource in <${tag.name} ${attribute}>: ${url}`,
          });
        } else if (
          ["src", "href", "poster", "data", "srcset", "action", "formaction"].includes(attribute) ||
          attribute.endsWith("srcset") ||
          attribute === "xlink:href"
        ) {
          if (url && !url.startsWith("#") && !url.startsWith("data:")) local.push(url);
        }
      }
    }
  }
  return local;
}

/** Audits one stylesheet; returns the local URLs it references. */
export function auditCss(file: string, css: string, findings: Finding[]): string[] {
  const local: string[] = [];
  for (const url of cssUrls(css)) {
    if (isExternalUrl(url)) findings.push({ file, problem: `third-party resource in CSS: ${url}` });
    else if (url && !url.startsWith("#") && !url.startsWith("data:")) local.push(url);
  }
  return local;
}

/**
 * `import` and `import()` specifiers in a built script: only relative or
 * root-relative modules, never another origin.
 */
export function auditScript(file: string, code: string, findings: Finding[]): void {
  for (const match of code.matchAll(
    /\bimport\s*(?:\(\s*|[\w*{}\s,$]*\bfrom\s*|)["'`]([^"'`]+)["'`]/g,
  )) {
    if (isExternalUrl(match[1]!)) {
      findings.push({ file, problem: `third-party module import: ${match[1]}` });
    }
  }
}

export async function filesUnder(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)))
    .sort();
}

/** The CSP a page must start from: no source of its own beyond the site. */
export const REQUIRED_CSP = ["default-src 'none'", "base-uri 'none'", "form-action 'none'"];

/**
 * Audits a built site directory: no third-party resource anywhere, every local
 * reference resolves inside the directory (a page path such as `/devices`
 * resolves to `devices.html`), and every page carries a strict CSP `<meta>`.
 */
export async function auditSite(dir: string): Promise<Finding[]> {
  const findings: Finding[] = [];
  const files = await filesUnder(dir);
  const available = new Set(files.map((file) => normalize(file)));
  for (const file of files) {
    const extension = extname(file).toLowerCase();
    if (extension === ".js" || extension === ".mjs") {
      auditScript(file, await readFile(join(dir, file), "utf8"), findings);
      continue;
    }
    if (![".html", ".svg", ".css"].includes(extension)) continue;
    const text = await readFile(join(dir, file), "utf8");
    const references =
      extension === ".css" ? auditCss(file, text, findings) : auditMarkup(file, text, findings);
    if (extension === ".html") {
      const policy = metaCsp(text);
      if (policy === undefined) {
        findings.push({ file, problem: "missing the site Content-Security-Policy <meta>" });
      } else {
        const csp = parseCsp(policy);
        for (const required of REQUIRED_CSP) {
          const [name, ...sources] = required.split(" ");
          if (csp.get(name!)?.join(" ") !== sources.join(" ")) {
            findings.push({ file, problem: `the CSP <meta> must have ${required}` });
          }
        }
        if (/'unsafe-|\*|https?:/.test(policy)) {
          findings.push({ file, problem: `the CSP <meta> allows too much: ${policy}` });
        }
      }
    }
    for (const reference of references) {
      const path = decodeURIComponent(reference.split(/[?#]/)[0]!);
      if (!path) continue;
      const target = path.startsWith("/") ? join(dir, path) : resolve(dir, dirname(file), path);
      const inside = normalize(relative(dir, target));
      const resolves =
        !inside.startsWith("..") &&
        (available.has(inside) ||
          available.has(`${inside}.html`) ||
          available.has(join(inside, "index.html")) ||
          (inside === "." && available.has("index.html")));
      if (!resolves) {
        findings.push({ file, problem: `local reference does not resolve: ${reference}` });
      }
    }
  }
  return findings;
}
