// 목록 항목의 안정된 키. v-for/map의 key를 이름·날짜처럼 사용자가 고칠 수 있는 값으로 만들면, 글자를 한 자 칠 때마다 키가 바뀌어
// 그 줄이 통째로 다시 만들어진다 → 입력칸이 포커스를 잃고 키패드가 내려간다(폰에서 한 글자 이상 못 친다).
// 항목 객체마다 번호를 한 번만 정해 두고 그 번호를 키로 쓴다. 항목의 값이 바뀌어도 번호는 그대로다.
//
// Vue: stableKey(item, toRaw)  — 반응형 프록시와 원본이 같은 번호를 갖게 한다. React/Solid: stableKey(item).
// 서버에서 받은 id가 있으면 그 id가 가장 좋다. 이 함수는 id가 없는 편집 중 항목(새로 추가한 줄 포함)용이다.
const ids = new WeakMap<object, number>();
let next = 1;

export function stableKey(item: object, unwrap: (o: object) => object = (o) => o): number {
  const raw = unwrap(item);
  let id = ids.get(raw);
  if (id === undefined) {
    id = next++;
    ids.set(raw, id);
  }
  return id;
}
