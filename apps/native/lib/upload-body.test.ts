import { describe, expect, test } from "bun:test";

import { requestBody, uploadBlob } from "./upload-body";

describe("uploadBlob", () => {
  const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
  const loads: string[] = [];
  const load = async (uri: string) => {
    loads.push(uri);
    return new Response(new Blob([bytes], { type: "application/octet-stream" }));
  };

  test("reads the photo at its uri into a real Blob of the photo's type", async () => {
    const blob = await uploadBlob({ uri: "file:///cache/Camera/a.jpg", type: "image/jpeg" }, load);
    expect(loads).toContain("file:///cache/Camera/a.jpg");
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe("image/jpeg");
    expect(new Uint8Array(await blob.arrayBuffer())).toEqual(bytes);
  });

  test("keeps the loaded type when the photo has none", async () => {
    const blob = await uploadBlob({ uri: "file:///cache/Camera/b.jpg", type: "" }, load);
    expect(blob.type).toBe("application/octet-stream");
  });
});

describe("requestBody", () => {
  test("a JSON call is read as a Blob, exactly as before", async () => {
    const json = JSON.stringify({ json: { recentLimit: 10 } });
    const body = await requestBody(
      new Request("http://localhost/rpc/labs/latest", { method: "POST", body: json }),
    );
    expect(body).toBeInstanceOf(Blob);
    expect(await (body as Blob).text()).toBe(json);
  });

  test("a call without a body is read as an empty Blob, as before", async () => {
    const body = await requestBody(new Request("http://localhost/rpc/labs/latest"));
    expect(body).toBeInstanceOf(Blob);
    expect((body as Blob).size).toBe(0);
  });

  test("React Native's Request hands over its multipart FormData as it is", async () => {
    const form = new FormData();
    form.set("data", "{}");
    form.set("0", new Blob([new Uint8Array([1, 2, 3])], { type: "image/jpeg" }));
    // whatwg-fetch's Request: the FormData is kept, and blob() throws.
    const polyfilled = {
      _bodyFormData: form,
      blob: () => Promise.reject(new Error("could not read FormData body as blob")),
    } as unknown as Request;
    expect(await requestBody(polyfilled)).toBe(form);
  });
});
