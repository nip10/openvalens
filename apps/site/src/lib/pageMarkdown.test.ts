import { describe, expect, test } from "bun:test";

import { markdownPath, pageMarkdown } from "./pageMarkdown";

const page = (main: string) =>
  `<!doctype html><html><head><title>T</title></head><body><header><nav><a href="/">Home</a></nav></header><main id="top">${main}</main><footer>Footer</footer></body></html>`;

describe("pageMarkdown (#594)", () => {
  test("the copy is the page's <main>, nothing else", () => {
    expect(pageMarkdown(page("<h1>Title</h1><p>Body text.</p>"), "/x")).toBe(
      "# Title\n\nBody text.\n",
    );
  });

  test("leaves out the breadcrumb trail, decorative marks and scripts", () => {
    const markdown = pageMarkdown(
      page(
        '<nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li></ol></nav><p>Read on <span aria-hidden="true">→</span></p><script>x()</script>',
      ),
      "/x",
    );
    expect(markdown).toBe("Read on\n");
  });

  test("links become absolute, resolved against the page", () => {
    const markdown = pageMarkdown(
      page(
        '<p><a href="/devices#garmin">Garmin</a> <a href="#faq">FAQ</a> <img src="shot.webp" alt="A shot"></p>',
      ),
      "/self-hosting/install",
    );
    expect(markdown).toContain("[Garmin](https://openvalens.com/devices#garmin)");
    expect(markdown).toContain("[FAQ](https://openvalens.com/self-hosting/install#faq)");
    expect(markdown).toContain("![A shot](https://openvalens.com/self-hosting/shot.webp)");
  });

  test("touching inline elements stay apart, and emphasis never ends in a space", () => {
    const markdown = pageMarkdown(
      page(
        '<ul><li><span>Garmin CIRQA</span><span class="status">Experimental</span></li></ul><p><strong>Continue with </strong>on the page.</p>',
      ),
      "/x",
    );
    expect(markdown).toContain("- Garmin CIRQA Experimental");
    expect(markdown).toContain("**Continue with** on the page.");
  });

  test("tables are GitHub-flavoured Markdown tables", () => {
    const markdown = pageMarkdown(
      page(
        "<table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>",
      ),
      "/x",
    );
    expect(markdown).toBe("| A | B |\n| - | - |\n| 1 | 2 |\n");
  });

  test("a page without <main> fails", () => {
    expect(() => pageMarkdown("<p>No main</p>", "/x")).toThrow(/no <main>/);
  });

  test("the twin of / is /index.md", () => {
    expect(markdownPath("/")).toBe("/index.md");
    expect(markdownPath("/devices/garmin")).toBe("/devices/garmin.md");
  });
});
