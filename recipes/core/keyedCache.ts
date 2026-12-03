// 같은 키(예: 엔트리 + 정렬)의 요청을 한 번만 보내고 결과를 기억한다. 진행 중인 요청도 공유한다.
// 쓰임: 사용자가 다음에 누를 만한 것(반대 정렬, 다음 페이지)을 결과가 오자마자 미리 받아 둬서(prefetch) 토글이 서버를 기다리지 않게 한다.
// 실측(poketry-web): 미리 받아 두면 정렬 토글이 눌러서 줄이 바뀌기까지 약 0.2초(= 나가는 움직임 0.12초 + 그리기).
// 패턴 전체: docs/loading.md
export function createKeyedCache<T, K extends unknown[]>(fetcher: (...key: K) => Promise<T>, max = 24) {
  const map = new Map<string, Promise<T>>();
  const keyOf = (key: K) => JSON.stringify(key);

  function get(...key: K): Promise<T> {
    const k = keyOf(key);
    const hit = map.get(k);
    if (hit) return hit;
    const p = fetcher(...key);
    map.set(k, p);
    // 실패한 요청은 남겨 두지 않는다(다시 누르면 다시 받는다).
    p.catch(() => map.delete(k));
    // 오래된 것부터 버린다.
    while (map.size > max) map.delete(map.keys().next().value as string);
    return p;
  }
  /** 결과를 기다리지 않고 받아 두기만 한다. 실패해도 조용히 넘어간다. */
  function prefetch(...key: K): void {
    get(...key).catch(() => undefined);
  }
  return { get, prefetch, has: (...key: K) => map.has(keyOf(key)) };
}
