import { describe, expect, it } from "bun:test";
import { stableKey } from "./stableKey";

describe("stableKey", () => {
  it("같은 객체는 항상 같은 키, 다른 객체는 다른 키", () => {
    const a = { title: "가" };
    const b = { title: "가" };
    expect(stableKey(a)).toBe(stableKey(a));
    expect(stableKey(a)).not.toBe(stableKey(b));
  });
  it("값을 고쳐도 키가 바뀌지 않는다(입력 중 칸이 다시 만들어지지 않는다)", () => {
    const item = { title: "", date: "2026-12-10" };
    const before = stableKey(item);
    item.title = "가나다";
    expect(stableKey(item)).toBe(before);
  });
  it("unwrap으로 프록시와 원본이 같은 키를 가진다", () => {
    const raw = { title: "x" };
    const proxy = { __raw: raw };
    const unwrap = (o: object) => (o as { __raw?: object }).__raw ?? o;
    expect(stableKey(proxy, unwrap)).toBe(stableKey(raw, unwrap));
  });
});
