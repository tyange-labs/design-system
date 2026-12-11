import { describe, expect, it } from "bun:test";
import { refetchOnVisible } from "./refetchOnVisible";

function fakeDoc() {
  const listeners = new Set<() => void>();
  const doc = {
    visibilityState: "hidden" as DocumentVisibilityState,
    addEventListener: (_: string, f: () => void) => void listeners.add(f),
    removeEventListener: (_: string, f: () => void) => void listeners.delete(f),
  };
  return { doc: doc as unknown as Document, set: (v: DocumentVisibilityState) => { doc.visibilityState = v; listeners.forEach((f) => f()); }, size: () => listeners.size };
}

describe("refetchOnVisible", () => {
  it("보이게 될 때만 다시 받는다", () => {
    const f = fakeDoc();
    let n = 0;
    refetchOnVisible(() => n++, { doc: f.doc });
    f.set("hidden");
    expect(n).toBe(0);
    f.set("visible");
    expect(n).toBe(1);
  });
  it("skip이 참이면(고치는 중) 건너뛴다", () => {
    const f = fakeDoc();
    let n = 0, dirty = true;
    refetchOnVisible(() => n++, { doc: f.doc, skip: () => dirty });
    f.set("visible");
    expect(n).toBe(0);
    dirty = false;
    f.set("visible");
    expect(n).toBe(1);
  });
  it("돌려받은 함수로 해제한다", () => {
    const f = fakeDoc();
    let n = 0;
    const stop = refetchOnVisible(() => n++, { doc: f.doc });
    stop();
    f.set("visible");
    expect(n).toBe(0);
    expect(f.size()).toBe(0);
  });
});
