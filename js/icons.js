// 메뉴 아이콘 움직임: 회사소개서 폴더와 문의하기 편지.
// 마우스를 올리면 끝까지 재생하고, 떼면 그 자리에서 거꾸로 되감는다.
const REWIND = 1.8; // 되감는 속도(배)
const still = matchMedia('(prefers-reduced-motion: reduce)');

// 단계 목록을 움직임으로 바꾼다. ease는 다음 단계까지의 속도 변화
const frames = (steps, fn) => steps.map((s) => ({ offset: s.at, easing: s.ease || 'ease-in-out', ...fn(s) }));

// rest: '동작 줄이기'를 켰을 때 움직임 없이 보여 줄 단계(0~1)
function wire(icon, parts, duration, rest) {
  const link = icon.closest('a');
  parts.forEach((p) => p.pause());
  const update = () => {
    const on = link.matches(':hover, :focus-visible');
    parts.forEach((p) => {
      if (still.matches) { p.pause(); p.currentTime = on ? duration * rest : 0; return; }
      p.playbackRate = on ? 1 : -REWIND;
      if (on ? p.currentTime < duration : p.currentTime > 0) p.play();
    });
  };
  ['pointerenter', 'pointerleave', 'focus', 'blur'].forEach((e) => link.addEventListener(e, update));
}

/* ---------- 회사소개서 폴더 ----------
   피그마의 네 단계(off, hovering 1, hovering 2, on) 사이에 세 단계를 더했다 */
const FOLDER_TIME = 1200; // 전체 길이(ms)
// back, sheet, front: 처음 자리에서 세로로 움직인 거리(px)
// open: 앞판이 앞으로 기운 각도. 63.5도일 때 피그마 hovering 1의 앞판과 크기가 같다
const FOLDER = [
  { at: 0,    back: 0,    sheet: 0,    front: 0,    open: 0,    turn: 0 },  // 1 닫힘 (off)
  { at: 0.12, back: 0.5,  sheet: 0.5,  front: 0.5,  open: 24,   turn: 0 },  // 2 살짝 열림 (추가)
  { at: 0.32, back: 2,    sheet: 0.1,  front: 2,    open: 63.5, turn: 0 },  // 3 활짝 열림 (hovering 1)
  { at: 0.5,  back: 6,    sheet: -4,   front: 6,    open: 50,   turn: -4 }, // 4 종이가 먼저 올라옴 (추가)
  { at: 0.7,  back: 18.7, sheet: 1.8,  front: 18,   open: 0,    turn: 0 },  // 5 폴더가 내려감 (hovering 2)
  { at: 0.87, back: 45.7, sheet: -4.4, front: 45,   open: 0,    turn: 3 },  // 6 종이가 튀어 오름 (추가)
  { at: 1,    back: 45.7, sheet: -2.7, front: 45,   open: 0,    turn: 0 },  // 7 종이만 남음 (on)
];

for (const icon of document.querySelectorAll('.folder')) {
  const opt = { duration: FOLDER_TIME, fill: 'both' };
  const front = icon.querySelector('.folder-front');
  wire(icon, [
    icon.querySelector('.folder-back').animate(frames(FOLDER, (s) => ({ transform: `translateY(${s.back}px)` })), opt),
    icon.querySelector('.folder-sheet').animate(frames(FOLDER, (s) => ({ transform: `translateY(${s.sheet}px) rotate(${s.turn}deg)` })), opt),
    front.animate(frames(FOLDER, (s) => ({ transform: `translateY(${s.front}px) perspective(118px) rotateX(${-s.open}deg)` })), opt),
    // 앞판의 그늘과 윗면의 밝은 선은 기울었을 때만 보인다
    front.animate(frames(FOLDER, (s) => ({ opacity: Math.min(1, s.open / 50) })), { ...opt, pseudoElement: '::after' }),
  ], FOLDER_TIME, FOLDER[2].at);
}

/* ---------- 문의하기 편지 ----------
   뚜껑이 젖혀지고, 편지지가 튀어 올랐다가 자리를 잡는다 */
const ENVELOPE_TIME = 1100;

// body: 봉투 전체가 내려간 거리(px), flap: 뚜껑이 젖혀진 각도, letter: 봉투에서 편지지가 올라온 거리(px), turn: 편지지 기울기
const ENVELOPE = [
  { at: 0,    body: 0,   flap: 0,   letter: 0,     turn: 0 },                                    // 1 닫힘
  { at: 0.12, body: 1.2, flap: 12,  letter: 0,     turn: 0,  ease: 'ease-in' },                  // 2 살짝 눌리며 뚜껑이 들림
  { at: 0.27, body: 3,   flap: 90,  letter: 0,     turn: 0,  ease: 'ease-out' },                 // 3 뚜껑이 곧게 섬
  { at: 0.46, body: 5,   flap: 196, letter: 0.5,   turn: 0,  ease: 'cubic-bezier(.3,0,.2,1)' },  // 4 뚜껑이 뒤로 다 젖혀짐
  { at: 0.72, body: 5.6, flap: 196, letter: -11.5, turn: -5 },                                   // 5 편지지가 튀어 오름
  { at: 0.87, body: 4.8, flap: 196, letter: -8,    turn: 2 },                                    // 6 되돌아 내려옴
  { at: 1,    body: 5,   flap: 196, letter: -9,    turn: 0 },                                    // 7 자리를 잡음
];

for (const icon of document.querySelectorAll('.mail')) {
  const opt = { duration: ENVELOPE_TIME, fill: 'both' };
  const [back, letter, front, flap] = icon.children;
  const half = ENVELOPE[2].at;
  // 반쯤 넘어간 순간에 뚜껑의 안쪽 면으로 바뀌고 편지지 뒤로 간다
  const flip = (prop, before, after) => [{ [prop]: before }, { offset: half, [prop]: before }, { offset: half, [prop]: after }, { [prop]: after }];
  const body = frames(ENVELOPE, (s) => ({ transform: `translateY(${s.body}px)` }));
  wire(icon, [
    back.animate(body, opt),
    front.animate(body, opt),
    letter.animate(frames(ENVELOPE, (s) => ({ transform: `translateY(${s.body + s.letter}px) rotate(${s.turn}deg)` })), opt),
    flap.animate(frames(ENVELOPE, (s) => ({ transform: `translateY(${s.body}px) perspective(90px) rotateX(${s.flap}deg)` })), opt),
    flap.animate(flip('zIndex', 4, 1), opt),
    flap.lastElementChild.animate(flip('opacity', 0, 1), opt),
  ], ENVELOPE_TIME, 1);
}
