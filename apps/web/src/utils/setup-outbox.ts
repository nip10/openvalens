import type { SetupWrite } from "@openvalens/api/presenters/save-entry";

// The setup form must never put a report, a reading, or a drink in
// localStorage. If key cloning, storage or encryption is unavailable, the
// form stays open for a retry. Each row owns a non-exportable browser key.
type Row = {
  scope: string;
  id: string;
  key: CryptoKey;
  iv: Uint8Array<ArrayBuffer>;
  data: ArrayBuffer;
};

function openStore(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("openvalens-setup-outbox", 1);
    request.onupgradeneeded = () => {
      const rows = request.result.createObjectStore("writes", { keyPath: ["scope", "id"] });
      rows.createIndex("scope", "scope");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function transaction<T>(op: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openStore();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction("writes", "readwrite");
      const request = op(tx.objectStore("writes"));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

const bytes = (text: string) => new TextEncoder().encode(text);
const algorithm = ({ scope, id, iv }: Pick<Row, "scope" | "id" | "iv">) => ({
  name: "AES-GCM",
  iv,
  additionalData: bytes(JSON.stringify([scope, id])),
});

let generation = 0;
export async function keepSetupWrite(write: SetupWrite, isCurrent: () => boolean) {
  const before = generation;
  try {
    const scope = write.input.expectedScope;
    const id = write.type === "water" ? write.input.clientMutationId : write.input.dedupeHash;
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, [
      "encrypt",
      "decrypt",
    ]);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt(
      algorithm({ scope, id, iv }),
      key,
      bytes(JSON.stringify(write)),
    );
    await transaction((store) => {
      if (!isCurrent() || generation !== before) throw new Error("Session changed");
      return store.put({ scope, id, key, iv, data } satisfies Row);
    });
    return before === generation && isCurrent();
  } catch {
    return false;
  }
}

export async function pendingSetupWrites(scope: string) {
  const rows: Row[] = await transaction((store) => store.index("scope").getAll(scope));
  return Promise.all(
    rows.map(async (row) => {
      const data = await crypto.subtle.decrypt(algorithm(row), row.key, row.data);
      const write = JSON.parse(new TextDecoder().decode(data)) as SetupWrite;
      if (write.input.expectedScope !== scope) throw new Error("Session changed");
      return { id: row.id, write };
    }),
  );
}

export async function acknowledgeSetupWrite(scope: string, id: string) {
  await transaction((store) => store.delete([scope, id]));
}

export async function clearSetupWrites() {
  generation++;
  await transaction((store) => store.clear());
}
