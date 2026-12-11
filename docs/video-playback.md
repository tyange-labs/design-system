# 영상 재생 화면 (실시간 변환·HLS)

netfile-cli 의 웹 화면(`tyange-labs` 가 아니라 `tyange/netfile-cli`, `web/src/components/VideoPlayer.vue`)을 폰·데스크톱으로 확인하며 겪은 실패와 해결.
영상 보기 화면을 만들거나 고칠 때 **새로 설계하기 전에** 이 문서를 읽는다. 참조 구현은 위 파일 하나다.

## 한눈에 (체크리스트)
1. 진행 바는 **끄는 동안 이동하지 않는다.** 손을 뗄 때 한 번만 `currentTime` 을 바꾼다 (`input` 은 표시만, `change` 에서 이동).
2. 기본 컨트롤은 **전부** 끈다: `controls` 속성 없음 + 사파리 전용 CSS + 영상 태그가 터치를 안 받게(`pointer-events: none`, 터치는 위에 덮은 투명 판) + `autoplay` 속성 대신 스크립트 `play()`.
3. **붙는 대로 걷어내는 장치**를 둔다: 마운트 직후 한 번, `play`·`timeupdate` 마다, `MutationObserver`. (아이폰 Firefox 가 `controls` 를 스스로 붙인다 — 아래.)
4. 컨트롤 글리프는 이모지(▶ ⏸ ⏪ ⏩)가 아니라 lucide 로 그린다(`Play`·`Pause`·`RotateCcw`·`RotateCw`·`Maximize`·`Minimize`, [icons.md](icons.md)). 이모지는 기기마다 모양·크기가 달라 컨트롤이 어긋난다.
5. 넓은 창에서 컨트롤이 화면 밖으로 밀리지 않게 영상 높이를 제한한다 (`max-h-[78vh] object-contain`).
6. 아이폰은 요소 전체 화면이 안 된다. "크게 보기"는 화면을 가득 채우는 방식(`fixed inset-0`)으로 직접 만든다.
7. **브라우저마다 확인한다.** 같은 엔진(아이폰 크롬·Firefox 는 둘 다 WebKit)이라도 앱이 영상 태그를 건드릴 수 있어 결과가 다르다.

## 유튜브 수준으로 만들 때 (2026-12-11, netfile-web)
기본 동작을 직접 그리면 아래를 같이 갖춘다. 참조 구현: `tyange/netfile-cli` 의 `web/src/components/VideoPlayer.vue`, `components/player/SeekBar.vue`·`SettingsMenu.vue`, `player/prefs.ts`.

| 기능 | 방식 |
|---|---|
| 두 번 탭 건너뛰기 | 화면을 왼쪽 35%·가운데·오른쪽 35% 로 나눈다. **한 번 탭은 300ms 기다렸다가** 처리하고(두 번째가 오면 취소), 같은 쪽을 두 번 누르면 ∓10초, 이어서 누르면 ∓10초씩 쌓이며(700ms 안에) "30초" 처럼 표시한다. 가운데 두 번 = 재생/멈춤 |
| 길게 눌러 2배속 | 터치만, 450ms 후 `playbackRate=2`(손 떼면 원래 속도로). 10px 넘게 움직이면 취소 |
| 마우스 | 한 번 = 재생/멈춤, 두 번 = 전체 화면, 움직이면 컨트롤, 가만히 두면 3초 뒤 숨김(커서도) |
| 진행 바 | 직접 만든 `pointer` 기반 바(`setPointerCapture`, `touch-action: none`). 받아 둔 곳(`buffered`) 표시, 끄는 동안 시간 + **그 시각의 장면** |
| 미리보기 장면 | 서버가 ffmpeg 한 장을 뽑아 준다(`-ss 시각 -frames:v 1`, 가로 240px), **10초 단위로 맞춰 캐시**해 같은 자리는 즉시. 스프라이트 시트보다 단순하고 첫 장면도 0.4초 |
| 설정 메뉴 | 재생 속도·화질을 플레이어 안 톱니 메뉴로(화질 선택을 화면 아래 따로 두지 않는다 — 한 정보는 한 곳). 작은 영상 안에 들어오게 최대 높이를 제한하고 스크롤, 현재 항목이 보이게 |
| 이어 보기 | 기기에 위치를 저장(3초마다·멈출 때·페이지를 떠날 때), 최근 200개. 처음·끝 가까이는 이어 보지 않음 |
| 그 밖에 | 소리 크기·음소거 기억(**아이폰은 웹에서 소리 크기를 못 바꾸므로 슬라이더를 뺀다**), 키보드, 잠금 화면 컨트롤(Media Session), 다음 영상 버튼, 끝나면 다시 보기, PiP(애플 터치 기기 제외) |

**함정 (직접 겪음)**
- **터치 뒤에 브라우저가 마우스 이동 이벤트를 따로 만든다.** 컨트롤을 `mousemove` 로 깨우면, 한 번 탭이 "먼저 보이고 → 내 처리가 다시 숨김" 이 된다. `pointermove` 의 `pointerType === 'mouse'` 일 때만 깨운다.
- **`relative` 와 `fixed` 를 같이 두지 않는다.** Tailwind 에서 `relative` 가 이겨 "화면 가득" 이 조용히 안 된다(아이콘·제목만 바뀌고 크기는 그대로). `:class="full ? 'fixed inset-0' : 'relative'"` 로 한쪽만 준다.
- 작은 영상 안의 메뉴는 위쪽이 잘린다 → `max-h-[calc(100%-5.5rem)]` + 안쪽 스크롤.
- 아이폰에는 요소 전체 화면이 없다(`document.fullscreenEnabled` 가 false) → 화면 가득 채우기로 대신하고, 그 밖에는 실제 전체 화면 + 가로 영상이면 안드로이드에서 가로 고정.
- **건너뛰기를 입력마다 이동하면 연속으로 눌렀을 때 버퍼링이 폭주한다.** 아이폰 재생기는 이동할 때마다 받아 둔 것을 버리고 다시 받는다(탭 8번 = 이동 7번). 입력(두 번 탭·J/L·방향키·잠금 화면)은 쌓아 두고 **마지막 입력 350ms 뒤 한 번만 이동**한다. 쌓이는 동안 가려는 자리는 시간·진행 바에 먼저 보여 준다(`seeking` 이벤트를 세어 확인: 8번 탭 = 1회).
- 한 번 탭을 바로 처리하면 두 번 탭이 안 된다. 터치만 300ms 지연하고 마우스는 즉시 처리한다.

**확인 방법**: playwright `hasTouch` 로 두 번 탭·연속 탭, **CDP `Input.dispatchTouchEvent`** 로 길게 누르기와 진행 바 터치 끌기, UA 를 아이폰으로 바꾸고 `document.fullscreenEnabled` 를 false 로 덮어 아이폰 경로(슬라이더·PiP 없음, 화면 가득)를 흉내 낸다. 실제 아이폰 확인은 따로 필요하다.

## 1. 드래그 중 중간 장면이 뜬다
- 아이폰 기본 진행 바는 손가락이 지나가는 자리마다 실제로 이동(seek)을 요청한다. 정적 파일이면 티가 안 나지만, 실시간 변환에서는 중간 자리의 조각이 만들어져 **그 장면이 잠깐 뜬 뒤** 최종 자리로 간다(0분 → 46분이면 9분 장면).
- 서버에서 막을 수 없다(플레이어가 요청한 것을 안 주면 멈춘다). **컨트롤을 직접 그려서** 해결한다.

```vue
<input type="range" :value="shown()" @input="onDrag" @change="onDrop" />  <!-- input: 표시만, change(손 뗄 때): 이동 -->
```

## 2. 기본 컨트롤이 겹쳐 뜬다 (아이폰)
`controls` 속성을 빼도 사파리 계열이 영상 위에 자기 컨트롤을 덧씌울 수 있다. 하나로 안 풀려서 모두 한다.

| 조치 | 이유 |
|---|---|
| `controls` 속성을 쓰지 않는다 | 기본 |
| CSS로 사파리 기본 요소를 숨긴다 | `video::-webkit-media-controls`, `-enclosure`, `-panel`, `-overlay-play-button`, `-start-playback-button` → `display:none !important` |
| 영상 태그에 `pointer-events: none`, 터치는 위의 투명 `div` 가 받는다 | 기본 컨트롤은 영상을 누를 때 뜬다 |
| `autoplay` 속성을 빼고 `loadedmetadata` 에서 `v.play()` | 속성으로 시작하면 재생 첫머리에 기본 컨트롤이 잠깐 뜬다 |
| `disablepictureinpicture` `disableremoteplayback` `x-webkit-airplay="deny"` `controlslist="nofullscreen nodownload noremoteplayback"` | 기본 버튼 제거 |
| 자동 재생이 막혔을 때를 위해 직접 그린 큰 ▶ 버튼 | 사파리 기본 재생 버튼 대신 |

## 3. 아이폰 Firefox 는 `controls` 속성을 스스로 붙인다
- 증상: 위 조치를 다 해도 **Firefox 에서만** 영상 초반에 기본 컨트롤이 보였다 사라진다. 크롬(같은 WebKit)은 정상.
- 원인 확인: 영상 태그 상태를 **화면에 글자로 찍어** 봤다(`hasAttribute('controls')` / `v.controls` / 재생 방식). `controls` 가 실제로 붙어 있었다. (코드는 같고 앱만 다르다.)
- 해결: 붙은 걸 보는 대로 걷어낸다. **감시를 시작하기 전에 이미 붙어 있을 수 있어** 마운트 직후 한 번 걷어내는 게 핵심이다(`MutationObserver` 만으로는 못 잡았다).

```ts
function strip(v: HTMLVideoElement) {
  if (v.hasAttribute('controls') || v.controls) { v.removeAttribute('controls'); v.controls = false }
}
function watchControls(v: HTMLVideoElement) {
  strip(v)  // 감시 전에 이미 붙어 있을 수 있다
  new MutationObserver(() => strip(v)).observe(v, { attributes: true, attributeFilter: ['controls'] })
}
// 그리고 play / timeupdate 마다 strip(v)
```
- 한계: **왜·언제** 붙이는지는 모른다(앱 안 스크립트인지 설정인지). 붙은 뒤 걷어내기 전 짧은 순간 번쩍일 수 있고, Firefox 가 바뀌면 재발할 수 있다. 재발하면 상태를 다시 화면에 찍어 본다.

## 4. 확인 방법 (이번에 통한 것)
- **폰에서만 생기는 일은 폰 스크린샷이 필요하다.** 가상 브라우저로는 아이폰 사파리·Firefox 를 재현하지 못한다. 못 했으면 못 했다고 보고한다.
- **진단 글자 + 빌드 시각을 화면에 임시로 찍는다.** 어느 버전의 화면인지(서비스 워커가 배포 직후 옛 화면을 먼저 보여 준다), 어떤 속성이 붙었는지를 사용자가 스크린샷으로 알려 줄 수 있다. 끝나면 지운다.
- 데스크톱은 가상 브라우저(playwright + 설치된 크롬)로: 진행 바를 **실제 마우스로 끌어** 드래그 중 조각 요청이 0 인지, 손 뗀 뒤 한 번만 가는지 센다. `controls` 를 계속 붙이는 스크립트를 주입해 걷어내는지도 본다.
- Firefox 데스크톱은 playwright 가 없어도 `firefox --headless --remote-debugging-port` 의 WebDriver BiDi 로 조작할 수 있다.

## 5. 서버 쪽 교훈 (HLS 실시간 변환)
- **하드웨어 탓하기 전에 잰다.** 2초 조각 하나 인코딩은 0.4초였다(고정 비용 0.36초는 ffmpeg 를 새로 띄우는 값). 느린 건 서버 로직이었다.
- 건너뛰면 플레이어가 옛 위치 요청을 취소하지만 **서버는 모른다.** 옛·새 위치 요청이 번갈아 ffmpeg 를 재시작시켜 30초에 1,500회 재시작·504 가 났다. 요청에 **도착 순번**을 붙여 더 나중 요청과 멀리 떨어진 옛 요청은 바로 접는다(409).
- 끝까지 미리 만들어 두면 건너뛰기가 바로 된다(변환은 재생의 약 16배). 단, **안 보는 화질의 변환이 그래픽을 나눠 쓰므로** 한동안 요청이 없는 화질은 멈춘다.
- 조각을 2초 → 1초로 줄이면 건너뛴 뒤 첫 조각이 반(약 575KB → 315KB)이라 밖에서 받는 시간이 준다.
- 테스트용으로 띄운 서버를 `kill` 하면 ffmpeg 자식이 고아로 남아 다음 측정에 섞인다 — 끄고 나서 자식도 정리한다. `pkill -f` 에 자기 명령줄이 걸리지 않게 주의한다.
