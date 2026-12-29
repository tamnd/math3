Tales.start('empty-frame', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', primes = [2, 3, 5, 7, 11, 13, 31, 127], ink = '#3b3a36', gold = '#c8992b', MAX = 20000;
  let bag = [], tried = new Set(), full = [], over = [];
  const svg = el('svg', { viewBox: '0 0 360 250', role: 'img', 'aria-label': vi ? 'Khung hình, con số trong túi và tổng các ước bé hơn của nó' : 'The frame, the number in the bag and the sum of its smaller divisors' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), mine = el('div', { class: 'row' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const num = n => String(n).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',');
  const value = () => bag.reduce((a, p) => a * p, 1);
  const sum = n => { let s = 0; for (let d = 1; d < n; d++) if (n % d === 0) s += d; return s; };
  function put(p) {
    if (value() * p > MAX) { say.textContent = vi ? `Túi chỉ chứa được số đến ${num(MAX)}. Bạn lấy bớt ra đã.` : `The bag holds numbers up to ${num(MAX)}. Take something out first.`; return; }
    bag.push(p); bag.sort((a, b) => a - b); tell();
  }
  function out(p) { bag.splice(bag.indexOf(p), 1); tell(); }
  function tell() {
    const n = value(), s = sum(n), odd = n % 2 === 1;
    if (odd && n > 1) tried.add(n);
    let t = vi ? `${num(n)}: các ước bé hơn cộng lại được ${num(s)}. ` : `${num(n)}: the smaller divisors add up to ${num(s)}. `;
    if (!bag.length) t = vi ? 'Túi đang rỗng. Bạn bỏ vào một số nguyên tố đi.' : 'The bag is empty. Put a prime into it.';
    else if (s === n) { if (!full.includes(n)) full.push(n); t += vi ? 'Vừa khít! Treo hình lên.' : 'Just right! Hang up the picture.'; }
    else if (s < n) t += vi ? `Thiếu ${num(n - s)}.` : `Too little, by ${num(n - s)}.`;
    else {
      t += vi ? `Thừa ${num(s - n)}.` : `Too much, by ${num(s - n)}.`;
      if (odd) { if (!over.includes(n)) over.push(n); t += vi ? ' Mà nó là số lẻ!' : ' And it is odd!'; }
    }
    mine.replaceChildren(el('span', {}, bag.length ? (vi ? 'Lấy ra: ' : 'Take out: ') : ''), ...bag.map(p => btn(String(p), () => out(p), vi ? `Lấy ra số ${p}` : `Take out ${p}`)));
    draw(n, s); say.textContent = t;
  }
  function empty() {
    const k = tried.size;
    say.textContent = k < 3 ? (vi ? 'Khung này dành cho một số lẻ. Bạn thử ít nhất ba số lẻ đã.' : 'This frame is for an odd number. Try at least three odd ones first.')
      : (vi ? `Bạn đã thử ${k} số lẻ, không số nào vừa. Chưa có ai trên đời tìm được, cũng chưa có ai chứng minh là không có. Khung vẫn để trống, đèn vẫn thắp.` : `You have tried ${k} odd numbers, and none fits. Nobody in the world has found one yet, and nobody has proved that there is none. The frame stays empty, and the lamp stays lit.`);
  }
  function draw(n, s) {
    const T = (x, y, t, size, c, a = 'middle') => el('text', { x, y, 'text-anchor': a, 'font-size': size, 'font-weight': 700, fill: c }, t);
    const R = (x, y, w, h, fill, stroke = ink, sw = 1.6) => el('rect', { x, y, width: w, height: h, fill, stroke, 'stroke-width': sw });
    const unit = 130, w = Math.min(326, unit * s / n), fit = s === n && bag.length, c = fit ? '#5f9a5a' : s > n ? '#d0673f' : '#6fa6cc';
    const kids = [R(118, 14, 124, 74, fit ? '#fff3cf' : '#e9e4d8', gold, 9), T(180, 62, num(n), n > 9999 ? 29 : 34, ink)];
    kids.push(R(16, 112, unit, 24, '#d9d2c3'), R(16, 144, w.toFixed(1), 24, c), el('path', { d: `M${16 + unit} 104 V176`, stroke: ink, 'stroke-width': 2, 'stroke-dasharray': '5 4' }), T(16 + unit + 10, 131, num(n), 19, ink, 'start'));
    kids.push(w > 90 ? T(24, 163, num(s), 19, '#fff', 'start') : T(16 + w + 8, 163, num(s), 19, ink, 'start'));
    [6, 28, 496, 8128].forEach((m, i) => { const ok = full.includes(m); kids.push(R(18 + i * 58, 192, 50, 40, ok ? '#fff3cf' : '#e9e4d8', gold, 5), T(43 + i * 58, 218, ok ? num(m) : '?', 16, ink)); });
    kids.push(R(270, 192, 74, 40, over.length ? '#f3cdb9' : '#e9e4d8', '#d0673f', 3), T(307, 218, over.length ? num(over[0]) : '?', 16, ink));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, el('div', { class: 'row' }, el('span', {}, vi ? 'Bỏ vào: ' : 'Put in: '), ...primes.map(p => btn(String(p), () => put(p), vi ? `Bỏ vào số ${p}` : `Put in ${p}`))), mine,
    el('div', { class: 'row' }, btn(vi ? 'Đổ hết túi ra' : 'Empty the bag', () => { bag = []; tell(); }), btn(vi ? 'Khung trống thì sao?' : 'What about the empty frame?', empty)));
  tell();
});
