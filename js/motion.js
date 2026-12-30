// 스크롤 움직임. 모양은 css/motion.css에 있고, 여기서는 "언제, 얼마나"만 정한다.
if (document.documentElement.classList.contains('motion')) {
  const $$ = (s) => [...document.querySelectorAll(s)];
  const clamp = (n) => Math.min(1, Math.max(0, n));

  // 제목을 <br> 기준으로 줄마다 감싼다
  const titles = $$('.t-display-xl, .t-display-md');
  for (const t of titles) {
    const lines = [[]];
    for (const n of [...t.childNodes]) n.nodeName === 'BR' ? lines.push([]) : lines.at(-1).push(n);
    t.replaceChildren(...lines.map((nodes, i) => {
      const line = document.createElement('span');
      const inner = document.createElement('span');
      line.className = 'line';
      line.style.setProperty('--i', i);
      inner.append(...nodes, ' ');
      line.append(inner);
      return line;
    }));
  }

  // 화면에 들어오면 한 번만 나타난다. 이미 지나친 것은 바로 보인다
  const io = new IntersectionObserver((list) => {
    for (const e of list) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
  [...titles, ...$$('.step')].forEach((el) => io.observe(el));

  // 고객사: 움직일 때 빈칸이 보이지 않도록 끝에 두 칸을 더한다(읽기 프로그램에는 숨김)
  const rows = document.querySelector('.client-rows');
  rows?.querySelectorAll('ul').forEach((ul) => {
    [...ul.children].slice(0, 2).forEach((li) => {
      const c = li.cloneNode(true);
      c.className = 'copy-tile';
      c.setAttribute('aria-hidden', 'true');
      ul.append(c);
    });
  });

  const gnb = document.querySelector('.gnb');
  const cards = $$('.project');
  const list = cards[0]?.parentElement;

  let queued = false;
  const draw = () => {
    queued = false;
    const vh = innerHeight;
    gnb?.classList.toggle('small', scrollY > 80);
    const tops = cards.map((c) => c.getBoundingClientRect().top);
    cards.slice(0, -1).forEach((c, i) => {
      const p = clamp(1 - (tops[i + 1] - tops[i]) / c.offsetHeight);
      c.style.setProperty('--p', p.toFixed(3));
      c.classList.toggle('covered', p > 0.995); // 다 덮이면 숨겨서 다음 카드가 흐려질 때 비치지 않게 한다
    });
    if (rows) {
      const r = rows.getBoundingClientRect();
      rows.style.setProperty('--x', clamp((vh - r.top) / (vh + r.height)).toFixed(4));
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  draw();

  // 키보드로 덮인 카드에 들어가면 그 카드가 보이는 자리로 옮긴다
  list?.addEventListener('focusin', (e) => {
    const i = cards.indexOf(e.target.closest('.project'));
    if (i < 0 || !e.target.matches(':focus-visible') || getComputedStyle(cards[i]).position !== 'sticky') return;
    const gap = parseFloat(getComputedStyle(list).rowGap);
    scrollTo({ top: scrollY + list.getBoundingClientRect().top + i * (cards[i].offsetHeight + gap) - 84 });
  });
}
