// bun test로 돈다(`bun run test`). vitest를 쓰는 앱으로 복사했다면 첫 줄을 `import { describe, expect, it, vi } from "vitest"`로 바꾸고 mock → vi.fn.
import { describe, expect, it, mock } from "bun:test";
import { createKeyedCache } from "./keyedCache";

describe("keyedCache", () => {
  it("같은 키는 한 번만 요청하고, 진행 중인 요청도 같이 쓴다", async () => {
    const fetcher = mock(async (ids: number[], sort: string) => `${ids.join()}:${sort}`);
    const cache = createKeyedCache(fetcher);
    const [a, b] = await Promise.all([cache.get([1, 2], "weak"), cache.get([1, 2], "weak")]);
    expect(a).toBe("1,2:weak");
    expect(b).toBe(a);
    await cache.get([1, 2], "weak");
    expect(fetcher).toHaveBeenCalledTimes(1);
    await cache.get([1, 2], "strong");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("prefetch로 받아 두면 이어지는 get은 기다리지 않는다", async () => {
    const fetcher = mock(async () => "ok");
    const cache = createKeyedCache(fetcher);
    cache.prefetch([1], "strong");
    expect(cache.has([1], "strong")).toBe(true);
    await cache.get([1], "strong");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("실패한 요청은 남기지 않아 다시 받을 수 있다", async () => {
    let n = 0;
    const cache = createKeyedCache(async () => {
      if (n++ === 0) throw new Error("x");
      return "ok";
    });
    await expect(cache.get("k")).rejects.toThrow("x");
    await Promise.resolve();
    expect(cache.has("k")).toBe(false);
    await expect(cache.get("k")).resolves.toBe("ok");
  });

  it("실패한 prefetch는 조용히 넘어간다", async () => {
    const cache = createKeyedCache(async () => {
      throw new Error("x");
    });
    cache.prefetch("k");
    await Promise.resolve();
    await Promise.resolve();
    expect(cache.has("k")).toBe(false);
  });

  it("가득 차면 오래된 것부터 버린다", async () => {
    const cache = createKeyedCache(async () => "v", 2);
    await cache.get(1);
    await cache.get(2);
    await cache.get(3);
    expect(cache.has(1)).toBe(false);
    expect(cache.has(3)).toBe(true);
  });
});
