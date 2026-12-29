Tales.start('ferry-lever', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', W = 420, H = 300, R = Math.SQRT2, INK = '#3b3a36';
  let a = 1, b = 1, at = 0, calls = 0, best = null, frame = 0, asked = false, solved = false;
  const past = (p, q) => 100 * (p * p - 2 * q * q) / (q * q * (p / q + R));   // metres past the landing, without a loss of digits
  const long = m => { const d = Math.abs(m); return d >= 1 ? `${num(d, 2)} m` : d >= .01 ? `${num(100 * d, 1)} cm` : `${num(1000 * d, d >= 1e-4 ? 1 : d >= 1e-6 ? 3 : 5)} mm`; };
  const big = n => String(n).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',');
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Con đò trên sợi dây, và một chiếc kính lúp soi vào chỗ bến đò' : 'The ferry on its rope, and a magnifying glass over the landing' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const field = (v, label) => el('input', { type: 'number', min: 1, max: 9999, step: 1, value: v, inputmode: 'numeric', 'aria-label': label, style: 'width:5.2em;min-height:44px;font:inherit;padding:0 .4em' });
  const top = field(1, vi ? 'Tử số' : 'Top of the fraction'), bottom = field(1, vi ? 'Mẫu số' : 'Bottom of the fraction');
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const go = button(vi ? 'Thả cần' : 'Set the lever', () => call(+top.value, +bottom.value));
  const next = button(vi ? 'Công thức của Oliver' : 'Oliver\'s recipe', () => call(a + 2 * b, a + b));
  const none = button(vi ? 'Không phân số nào mở được cửa' : 'No fraction opens the door', () => { asked = !asked; none.setAttribute('aria-pressed', asked); why.style.display = asked ? '' : 'none'; if (asked) say.textContent = vi ? 'Bà Fenoth hỏi: "Vì sao?"' : 'Fenoth asks: "Why not?"'; });
  const why = el('div', { class: 'row' },
    button(vi ? 'Cháu thử nhiều lần rồi' : 'I have tried so many', () => { say.textContent = vi ? `Bà Fenoth nói: "Cháu gọi ${calls} lần. Mười một người trước cháu cũng thử rồi. Thế chưa phải là lý do."` : `Fenoth says: "You have called ${calls} time${calls === 1 ? '' : 's'}. Eleven people before you have tried too. That is not a reason."`; }),
    button(vi ? 'Các vạch ở đấy thưa quá' : 'The marks are too far apart there', () => { say.textContent = vi ? 'Không phải. Giữa hai vạch bất kỳ luôn có vạch nữa: lấy tử cộng tử, mẫu cộng mẫu mà xem.' : 'No. Between any two marks there is one more. Add the tops, add the bottoms, and there it is.'; }),
    button(vi ? 'Tử × tử không bao giờ bằng đúng 2 × mẫu × mẫu' : 'Top × top is never exactly 2 × bottom × bottom', () => {
      solved = true; draw();
      say.textContent = vi ? `Bà Fenoth gật đầu. Lần vừa rồi là ${big(a * a)} và ${big(2 * b * b)}, lệch ${Math.abs(a * a - 2 * b * b)}. Độ lệch ấy không bao giờ là 0. Cửa vẫn đóng, nhưng bây giờ ta biết vì sao.`
        : `Fenoth nods. In your last call it was ${big(a * a)} and ${big(2 * b * b)}, a miss of ${Math.abs(a * a - 2 * b * b)}. This miss is never 0. The door stays shut, but now we know why.`; }));
  why.style.display = 'none';
  function call(p, q) {
    cancelAnimationFrame(frame);
    if (!(Number.isInteger(p) && Number.isInteger(q) && p > 0 && q > 0)) { say.textContent = vi ? 'Hãy cho hai số nguyên lớn hơn 0.' : 'Give two whole numbers above 0.'; return; }
    if (p > 9999 || q > 9999) { say.textContent = vi ? 'Số ấy dài quá, cái cần không ghi vừa. Sợi dây thì vẫn còn vạch.' : 'That number is too long for the lever. The rope would still have the mark.'; return; }
    if (p > 2 * q) { say.textContent = vi ? 'Sợi dây hết ở số 2.' : 'The rope ends at 2.'; return; }
    a = p; b = q; top.value = p; bottom.value = q; calls++; solved = false;
    const from = at, to = p / q;
    const stop = () => { at = to; draw(); tell(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return stop();
    let t0; const step = now => { t0 ??= now; const u = Math.min(1, (now - t0) / 900); at = from + (to - from) * (1 - (1 - u) ** 3); if (u < 1) { draw(true); frame = requestAnimationFrame(step); } else stop(); };
    frame = requestAnimationFrame(step);
  }
  function tell() {
    const m = past(a, b), side = m < 0 ? (vi ? 'Thiếu' : 'Too short by') : (vi ? 'Quá' : 'Too far by'), better = best === null || Math.abs(m) < Math.abs(past(...best));
    if (better) best = [a, b];
    const record = vi ? `Gần nhất đến giờ: ${best[0]}/${best[1]}, sau ${calls} lần gọi.` : `Nearest so far: ${best[0]}/${best[1]}, after ${calls} call${calls === 1 ? '' : 's'}.`;
    say.textContent = `${side} ${long(m)}. ${Math.abs(m) < 5e-5 ? (vi ? 'Mỏng hơn sợi tóc, mà then vẫn trượt ra. ' : 'That is less than a hair, and still the bolt slides off. ') : ''}${record}`;
  }
  const P = v => [18 + 192 * v, 262 - 92 * v];
  function draw(moving) {
    const kids = [el('rect', { width: W, height: H, fill: '#cfe4ec' }), el('path', { d: `M0 0 H${W} V74 H0 Z`, fill: '#eef3ee' }), el('path', { d: `M0 278 H${W} V${H} H0 Z`, fill: '#eef3ee' })];
    const [x0, y0] = P(0), [x1, y1] = P(2), [lx, ly] = P(R), [x, y] = P(at);
    kids.push(el('line', { x1: x0, y1: y0, x2: x1, y2: y1, stroke: '#8a7348', 'stroke-width': 6 }), el('line', { x1: x0, y1: y0, x2: x1, y2: y1, stroke: '#d9c49a', 'stroke-width': 3.5 }));
    for (let i = 0; i <= 24; i++) { const [u, v] = P(i / 12); kids.push(el('line', { x1: u, x2: u, y1: v - (i % 12 ? 4 : 8), y2: v + (i % 12 ? 4 : 8), stroke: INK, 'stroke-width': i % 12 ? 1.2 : 2.5 })); }
    for (const i of [0, 1, 2]) { const [u, v] = P(i); kids.push(el('text', { x: u - (i === 2 ? 8 : 0), y: v + 27, 'font-size': 15, 'text-anchor': 'middle', fill: INK }, String(i))); }
    kids.push(el('line', { x1: lx, x2: lx, y1: ly - 13, y2: ly + 13, stroke: '#c2410c', 'stroke-width': 3.5 }));
    kids.push(el('path', { d: `M${x - 15} ${y + 3} V${y + 20} H${x + 15} V${y + 3} Z`, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.4 }), el('path', { d: `M${x - 20} ${y + 4} L${x - 13} ${y - 5} H${x + 13} L${x + 20} ${y + 4} Z`, fill: '#9aa6ad', stroke: INK, 'stroke-width': 1.4 }), el('path', { d: `M${x - 18} ${y + 20} H${x + 18} L${x + 14} ${y + 27} H${x - 14} Z`, fill: '#b08a5b', stroke: INK, 'stroke-width': 1.2 }));
    // the glass: its scale is a power of ten, and it follows the size of the miss
    const cx = 116, cy = 92, r = 84, m = past(a, b), show = calls > 0 && !moving;
    kids.push(el('circle', { cx, cy, r, fill: '#fffdf7', stroke: INK, 'stroke-width': 4 }), el('line', { x1: cx + 60, y1: cy + 60, x2: cx + 84, y2: cy + 84, stroke: '#b08a5b', 'stroke-width': 9, 'stroke-linecap': 'round' }));
    kids.push(el('line', { x1: cx - 80, x2: cx + 80, y1: cy, y2: cy, stroke: '#8a7348', 'stroke-width': 11 }), el('line', { x1: cx - 80, x2: cx + 80, y1: cy, y2: cy, stroke: '#d9c49a', 'stroke-width': 8 }), el('line', { x1: cx, x2: cx, y1: cy - 26, y2: cy + 26, stroke: '#c2410c', 'stroke-width': 3.5 }));
    if (show) {
      let unit = 10 ** Math.floor(Math.log10(Math.abs(m))), px = 34; if (Math.abs(m) / unit > 5) { unit *= 10; px = 60; } if (Math.abs(m) / unit * px > 66) px = 66 * unit / Math.abs(m);
      const u = cx + m / unit * px, c = m < 0 ? '#1d4ed8' : '#4d7c5a', size = unit >= 1 ? `${num(unit, 0)} m` : unit >= .009 ? `${num(100 * unit, 0)} cm` : `${num(1000 * unit, Math.max(0, Math.round(-3 - Math.log10(unit))))} mm`;
      kids.push(el('line', { x1: u, x2: u, y1: cy - 18, y2: cy + 18, stroke: c, 'stroke-width': 4.5 }), el('text', { x: Math.max(cx - 34, Math.min(cx + 34, u)), y: cy - 34, 'font-size': 16, 'text-anchor': 'middle', fill: c }, `${a}/${b}`));
      if (Math.abs(u - cx) > 12) kids.push(arrow(u, cy + 32, cx, cy + 32, INK, 1.6));
      kids.push(el('line', { x1: cx - px / 2, x2: cx + px / 2, y1: cy + 47, y2: cy + 47, stroke: INK, 'stroke-width': 2 }), el('text', { x: cx, y: cy + 63, 'font-size': 13, 'text-anchor': 'middle', fill: INK }, size));
    }
    if (solved) kids.push(el('text', { x: 300, y: 48, 'font-size': 17, 'text-anchor': 'middle', fill: '#c2410c' }, 'a·a ≠ 2·b·b'));
    svg.replaceChildren(...kids);
  }
  for (const f of [top, bottom]) f.addEventListener('keydown', e => { if (e.key === 'Enter') go.click(); });
  box.append(svg, say, el('div', { class: 'row' }, top, el('span', {}, '/'), bottom, go), el('div', { class: 'row' }, next, none), why);
  draw(); say.textContent = vi ? 'Bến đò là vạch đỏ, ở đâu đó giữa 1 và 2. Hãy gọi một phân số.' : 'The landing is the red line, somewhere between 1 and 2. Say a fraction.';
});
