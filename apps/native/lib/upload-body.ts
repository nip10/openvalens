/**
 * Photo uploads from the app (meal photos #71, lab reports #654).
 *
 * oRPC sends an input as multipart only when it holds a real `Blob`
 * (`instanceof Blob`). The camera hands over an expo-file-system `File`, which
 * only implements the Blob interface, so oRPC wrote its fields as JSON and the
 * server refused the input. `uploadBlob` reads the photo into a real Blob.
 *
 * React Native's `Request` (whatwg-fetch) then keeps a multipart body as
 * FormData and cannot read it back: `request.blob()` throws. `requestBody`
 * hands that FormData to `expo/fetch` as it is, which encodes it, and reads
 * every other body exactly as before.
 */

type Loader = (uri: string) => Promise<{ blob(): Promise<Blob> }>;

/** The photo at `file.uri` as a real Blob of `file.type`, for an oRPC input. */
export async function uploadBlob(
  file: { uri: string; type: string },
  load: Loader = (uri) => fetch(uri),
): Promise<Blob> {
  const blob = await (await load(file.uri)).blob();
  if (!file.type || blob.type === file.type) return blob;
  return new Blob([blob], { type: file.type });
}

/** whatwg-fetch keeps a FormData body here; it has no way to read it back. */
type PolyfilledRequest = Request & { _bodyFormData?: unknown };

/** The body to hand to `expo/fetch` for an oRPC request. */
export async function requestBody(request: Request): Promise<Blob | FormData> {
  const form = (request as PolyfilledRequest)._bodyFormData;
  if (typeof FormData !== "undefined" && form instanceof FormData) return form;
  return request.blob();
}
