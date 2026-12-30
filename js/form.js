// 문의 양식: 서버가 정해지기 전까지 방문자의 메일 앱에 내용을 채워 연다.
const form = document.querySelector('.form');
const status = form.querySelector('.status');
const MAIL = 'inx@i-nx.com';

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const fields = [...form.querySelectorAll('[required]')];
  fields.forEach((f) => f.setAttribute('aria-invalid', String(!f.checkValidity())));
  const bad = fields.find((f) => !f.checkValidity());
  status.classList.toggle('bad', Boolean(bad));
  if (bad) {
    status.textContent = bad.dataset.error;
    bad.focus();
    return;
  }
  const d = new FormData(form);
  const body = `이름: ${d.get('name')}\n이메일: ${d.get('email')}\n연락처: ${d.get('phone') || '-'}\n\n${d.get('message')}`;
  status.textContent = `메일 앱에서 보내기를 눌러 주세요. 열리지 않으면 ${MAIL}로 보내 주세요.`;
  location.href = `mailto:${MAIL}?subject=${encodeURIComponent(`[프로젝트 문의] ${d.get('name')}`)}&body=${encodeURIComponent(body)}`;
});

form.addEventListener('input', (e) => {
  if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) {
    e.target.setAttribute('aria-invalid', 'false');
    status.textContent = '';
  }
});
