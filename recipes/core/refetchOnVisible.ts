// 탭을 열어 둔 채 돌아오면(폰에서 앱을 다시 열면) 그 사이 바뀐 데이터를 다시 받는다. 탭은 자동으로 새로고침되지 않아서
// 예: 결제를 하고 돌아왔는데 화면이 그대로인 것처럼 보인다.
//   const stop = refetchOnVisible(load, { skip: () => dirty.value || saving.value });  // 마운트에서
//   stop();                                                                            // 언마운트에서
// `skip`이 참이면 건너뛴다 — 고치던 값을 서버 값으로 덮어쓰면 안 되는 화면(편집 중)에 쓴다.
// 다시 받을 때 뼈대로 돌아가지 않게(`useBooted` 래치) 해 두어야 화면이 깜빡이지 않는다(docs/loading.md).
type Doc = Pick<Document, "addEventListener" | "removeEventListener" | "visibilityState">;

export function refetchOnVisible(run: () => void, opts: { skip?: () => boolean; doc?: Doc } = {}): () => void {
  const doc = opts.doc ?? document;
  const on = () => {
    if (doc.visibilityState === "visible" && !opts.skip?.()) run();
  };
  doc.addEventListener("visibilitychange", on);
  return () => doc.removeEventListener("visibilitychange", on);
}
