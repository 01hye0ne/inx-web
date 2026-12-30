// 회사소개서 폴더: 피그마의 네 단계(off, hovering 1, hovering 2, on) 사이에 세 단계를 더했다.
// 마우스를 올리면 끝까지 재생하고, 떼면 그 자리에서 거꾸로 되감는다.
const DURATION = 1200; // 전체 길이(ms)
const REWIND = 1.8;    // 되감는 속도(배)

// back, sheet, front: 처음 자리에서 세로로 움직인 거리(px)
// open: 앞판이 앞으로 기운 각도. 63.5도일 때 피그마 hovering 1의 앞판과 크기가 같다
const STEPS = [
  { at: 0,    back: 0,    sheet: 0,    front: 0,    open: 0,    turn: 0 },  // 1 닫힘 (off)
  { at: 0.12, back: 0.5,  sheet: 0.5,  front: 0.5,  open: 24,   turn: 0 },  // 2 살짝 열림 (추가)
  { at: 0.32, back: 2,    sheet: 0.1,  front: 2,    open: 63.5, turn: 0 },  // 3 활짝 열림 (hovering 1)
  { at: 0.5,  back: 6,    sheet: -4,   front: 6,    open: 50,   turn: -4 }, // 4 종이가 먼저 올라옴 (추가)
  { at: 0.7,  back: 18.7, sheet: 1.8,  front: 18,   open: 0,    turn: 0 },  // 5 폴더가 내려감 (hovering 2)
  { at: 0.87, back: 45.7, sheet: -4.4, front: 45,   open: 0,    turn: 3 },  // 6 종이가 튀어 오름 (추가)
  { at: 1,    back: 45.7, sheet: -2.7, front: 45,   open: 0,    turn: 0 },  // 7 종이만 남음 (on)
];

const frames = (fn) => STEPS.map((s) => ({ offset: s.at, easing: 'ease-in-out', ...fn(s) }));

for (const icon of document.querySelectorAll('.folder')) {
  const link = icon.closest('a');
  const opt = { duration: DURATION, fill: 'both' };
  const parts = [
    icon.querySelector('.folder-back').animate(frames((s) => ({ transform: `translateY(${s.back}px)` })), opt),
    icon.querySelector('.folder-sheet').animate(frames((s) => ({ transform: `translateY(${s.sheet}px) rotate(${s.turn}deg)` })), opt),
    icon.querySelector('.folder-front').animate(frames((s) => ({ transform: `translateY(${s.front}px) perspective(118px) rotateX(${-s.open}deg)` })), opt),
    // 앞판 윗면의 밝은 선은 기울었을 때만 보인다
    icon.querySelector('.folder-front').animate(frames((s) => ({ opacity: Math.min(1, s.open / 50) })), { ...opt, pseudoElement: '::after' }),
  ];
  parts.forEach((p) => p.pause());

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const play = (on) => parts.forEach((p) => {
    if (still.matches) { p.pause(); p.currentTime = on ? DURATION * STEPS[2].at : 0; return; }
    p.playbackRate = on ? 1 : -REWIND;
    if (on ? p.currentTime < DURATION : p.currentTime > 0) p.play();
  });
  const update = () => play(link.matches(':hover, :focus-visible'));
  ['pointerenter', 'pointerleave', 'focus', 'blur'].forEach((e) => link.addEventListener(e, update));
}
