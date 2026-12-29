Tales.start('night-queue', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', LIT = '#ffe08a';
  let n = 60, here = [], calls = [], ask = 0, last = [];
  const grid = el('div', { style: 'display:grid;grid-template-columns:repeat(12,1fr);gap:3px;max-width:480px' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), sum = el('p', {}), quiz = el('div', { class: 'row' });
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const range = k => Array.from({ length: k }, (_, i) => i + 1), gcd = (a, b) => b ? gcd(b, a % b) : a;
  function reset(k) {
    n = k; here = range(n); calls = []; ask = 0; last = [];
    say.textContent = vi ? `${n} người đang đứng trên sân, ai cũng có đèn. Gọi ai về ngủ trước?` : `${n} people stand on the square, each with a lamp. Whom do you send to bed first?`;
    draw();
  }
  function draw() {
    grid.replaceChildren(...range(n).map(m => {
      const on = here.includes(m), twice = calls.filter(d => m % d === 0).length > 1, d = el('div', {});
      d.style.cssText = `text-align:center;font-size:.8em;line-height:1.9;border-radius:6px;border:${last.includes(m) ? 2 : 1}px solid ${last.includes(m) ? '#c2410c' : '#a89878'};background:${on ? LIT : twice ? '#d9c9c0' : 'transparent'};color:${on ? '#222' : '#6b665c'};text-decoration:${on ? 'none' : 'line-through'}`;
      d.textContent = m; return d;
    }));
    who.forEach((b, i) => { b.disabled = !!ask || calls.includes(i + 2); });
    sizes.forEach((b, i) => b.setAttribute('aria-pressed', String(n === 60 * (i + 1))));
    sum.textContent = vi ? `Còn trên sân: ${here.length}. Đã gọi: ${calls.length ? calls.join(', ') : 'chưa ai'}.` : `Still on the square: ${here.length}. Called so far: ${calls.length ? calls.join(', ') : 'nobody'}.`;
    quiz.replaceChildren();
    if (ask) {
      const list = n / ask, go = here.filter(m => m % ask === 0).length;
      const opts = [...new Set([list, go, Math.round(list / 2), 0])].sort((a, b) => b - a);
      quiz.append(...opts.map(v => button(String(v), () => answer(v, go))));
    }
  }
  function choose(d) {
    ask = d; last = [];
    say.textContent = vi ? `Trong danh sách của số ${d} có ${n / d} người. Bao nhiêu người trong số ấy còn đang đứng đây?` : `The list of the ${d} has ${n / d} people on it. How many of them are still here?`;
    draw();
  }
  function answer(v, go) {
    const before = here.length, d = ask; ask = 0;
    last = here.filter(m => m % d === 0); here = here.filter(m => m % d); calls.push(d);
    const g = gcd(before, here.length), a = here.length / g, b = before / g;
    let t = (vi ? (v === go ? 'Đúng. ' : 'Không phải. ') : (v === go ? 'Right. ' : 'No. ')) + (go
      ? (vi ? `${go} người đi về. ${before} · ${a}/${b} = ${here.length}.` : `${go} ${go === 1 ? 'person goes' : 'people go'}. ${before} · ${a}/${b} = ${here.length}.`)
      : (vi ? 'Không ai nhúc nhích. Họ đã về ngủ cả rồi.' : 'Nobody moves. They are all in bed already.'));
    if (go && here.length === n * 4 / 15) t += vi ? ' Những người lạ ở lại.' : ' The strangers stay.';
    say.textContent = t; draw();
  }
  const who = [2, 3, 4, 5, 6].map(d => button(vi ? `chia hết cho ${d}` : `each ${d === 2 ? '2nd' : d === 3 ? '3rd' : d + 'th'}`, () => choose(d)));
  const sizes = [60, 120].map(k => button(vi ? `${k} người` : `${k} people`, () => reset(k)));
  box.append(say, quiz, el('div', { class: 'row' }, ...who), grid, sum, el('div', { class: 'row' }, ...sizes));
  reset(60);
});
