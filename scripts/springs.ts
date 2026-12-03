#!/usr/bin/env bun
// 스프링(강성·감쇠, 질량 1)을 CSS `linear()` 이징으로 풀어 출력한다. 값은 css/tokens.css의 --tl-spring-*에 그대로 옮긴다.
// `bun run springs`로 실행. recipes/vue-motion-v/motion.ts의 SPRING 프리셋과 같은 숫자를 쓴다(JS 스프링 ↔ CSS 스프링이 같은 느낌이도록).
// 이유: CSS에는 스프링이 없지만 linear()로 스텝 응답을 근사하면 Tailwind·모션 라이브러리 없이도 같은 움직임을 낼 수 있다.

const presets = {
  tap: { stiffness: 600, damping: 30 }, // 누르는 반응
  swap: { stiffness: 500, damping: 32 }, // 글자·숫자가 밀려 바뀔 때
  list: { stiffness: 420, damping: 34 }, // 목록 항목이 나타나고 자리를 옮길 때
  sheet: { stiffness: 380, damping: 38 }, // 시트·펼침 같은 큰 덩어리
  bounce: { stiffness: 600, damping: 22 }, // 작은 요소가 통통 튈 때
} as const;

/** 시간 t(초)에서 목표 1을 향한 스프링 위치. 부족감쇠·임계·과감쇠를 모두 다룬다. */
function position(t: number, k: number, c: number): number {
  const w0 = Math.sqrt(k);
  const zeta = c / (2 * w0);
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
  }
  if (zeta === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const s = w0 * Math.sqrt(zeta * zeta - 1);
  const r1 = -zeta * w0 + s;
  const r2 = -zeta * w0 - s;
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}

/** 오차가 0.1% 안에 들어오고 그대로 머무는 첫 시각(초). */
function settle(k: number, c: number): number {
  const step = 0.005;
  let last = 0;
  for (let t = 0; t < 5; t += step) if (Math.abs(1 - position(t, k, c)) > 0.001) last = t;
  return last + step;
}

for (const [name, { stiffness: k, damping: c }] of Object.entries(presets)) {
  const duration = settle(k, c);
  const n = 28;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const p = i / n;
    const v = i === n ? 1 : position(p * duration, k, c); // 마지막 점은 정확히 목표값
    pts.push(`${(Math.round(v * 1000) / 1000).toString()}${i === 0 || i === n ? "" : ` ${(Math.round(p * 1000) / 10).toString()}%`}`);
  }
  console.log(`--tl-spring-${name}: linear(${pts.join(", ")});`);
  console.log(`--tl-spring-${name}-duration: ${Math.round(duration * 1000)}ms;`);
}
