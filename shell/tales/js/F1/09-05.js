Tales.start('tin-tag', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c0392b', BLUE = '#2f6fb0', GOLD = '#d9a441', PAPER = '#fffdf7';
  // Each tin: the number on the lid, how many times to multiply, the secret number, and after how many tags one holds it.
  const TINS = [[11, 3, 7, 7], [7, 5, 3, 5], [13, 5, 6, 5], [15, 3, 2, 3]];
  let at = 0, count = 1, over = false;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Vòng tròn các bến và một cái hộp thiếc có thẻ' : 'A ring of stops and a tin with a tag' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), pages = el('div', { class: 'row' }), acts = el('div', { class: 'row' });
  const btn = (t, f, on) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t);
  const power = (a, k, n) => { let r = 1; for (let i = 0; i < k; i++) r = r * a % n; return r; };
  const tag = () => power(TINS[at][2], TINS[at][1], TINS[at][0]), hand = (c = count) => power(tag(), c, TINS[at][0]), stop = (c = count) => (TINS[at][1] * c - 1) % (TINS[at][0] - 1) + 1;
  const word = (x, y, s, size, c) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill: c || INK }, s);
  function draw() {
    const [n, e] = TINS[at], m = n - 1, spot = (k, r) => [122 + r * Math.sin(2 * Math.PI * k / m), 118 - r * Math.cos(2 * Math.PI * k / m)];
    const kids = [el('rect', { width: 420, height: 236, fill: '#e9e2d2' }), el('circle', { cx: 122, cy: 118, r: 78, fill: PAPER, stroke: INK, 'stroke-width': 2 })];
    for (let c = 1; c < count; c++) { const p = spot(stop(c), 66), q = spot(stop(c + 1), 66); kids.push(el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: BLUE, 'stroke-width': c === count - 1 ? 3 : 1.4, opacity: c === count - 1 ? 1 : .5 })); }
    for (let k = 1; k <= m; k++) { const p = spot(k, 78), q = spot(k, 102), here = k === stop(); kids.push(el('circle', { cx: p[0], cy: p[1], r: here ? 14 : 8, fill: k === 1 ? GOLD : PAPER, stroke: here ? BLUE : INK, 'stroke-width': here ? 3 : 1.5 }), word(q[0], q[1] + 5, String(k), 14)); if (here) kids.push(word(p[0], p[1] + 5, String(hand()), 16, RED)); }
    kids.push(word(122, 124, `${count} ×`, 20, BLUE));
    kids.push(el('rect', { x: 256, y: 92, width: 104, height: 86, rx: 6, fill: '#9fb0b8', stroke: INK, 'stroke-width': 2 }), el('rect', { x: 250, y: over ? 52 : 74, width: 116, height: 24, rx: 5, fill: '#b9c6cc', stroke: INK, 'stroke-width': 2 }), word(284, over ? 70 : 92, String(n), 18), word(332, over ? 70 : 92, `× ${e}`, 17), el('circle', { cx: 308, cy: 136, r: 19, fill: GOLD, stroke: INK, 'stroke-width': 2 }), word(308, 142, over ? String(TINS[at][2]) : '?', 17), el('path', { d: 'M360 118 q18 0 24 14', fill: 'none', stroke: INK, 'stroke-width': 1.5 }), el('rect', { x: 370, y: 132, width: 34, height: 40, fill: PAPER, stroke: INK, 'stroke-width': 1.6 }), word(387, 160, String(tag()), 22, RED), el('rect', { x: 226, y: 178, width: 184, height: 8, rx: 3, fill: '#b98a55' }));
    svg.replaceChildren(...kids);
    task.textContent = vi ? 'Việc của bạn: nhân các số trên thẻ với nhau cho đến khi trong tay bạn là số bí mật, rồi mở hộp.' : 'Your job: multiply tags together until you hold the secret number in your hand, and then open the tin.';
    pages.replaceChildren(el('span', {}, vi ? 'Hộp:' : 'Tin:'), ...TINS.map((t, i) => btn(String(t[0]), () => open(i), i === at)));
    acts.replaceChildren(btn(vi ? `Nhân thêm một lần với ${tag()}` : `Multiply by ${tag()} once more`, more), btn(vi ? `Mở bằng số ${hand()}` : `Open with ${hand()}`, attempt), btn(vi ? 'Làm lại' : 'Start again', () => open(at)));
  }
  function open(i) {
    at = i; count = 1; over = false; draw(); const [n, e] = TINS[at];
    say.textContent = vi ? `Trên nắp ghi ${n}, nhân ${e} lần. Nếu ${n} là số nguyên tố thì vòng có ${n - 1} bến. Số bí mật ở bến 1, còn tấm thẻ ở bến ${e}.` : `The lid says ${n}, multiply ${e} times. If ${n} is a prime, the ring has ${n - 1} stops. The secret number lives at stop 1, and the tag stands at stop ${e}.`;
  }
  function more() {
    if (over) { say.textContent = vi ? 'Hộp này mở rồi. Hãy lấy hộp khác.' : 'This tin is open already. Take another one.'; return; }
    count = count >= 2 * TINS[at][0] ? 1 : count + 1; draw();
    say.textContent = vi ? `Bạn đã lấy số trên thẻ ${count} lần. Trên vòng bạn ở bến ${stop()}, trong tay bạn là số ${hand()}.` : `You have taken the tag ${count} times. On the ring you are at stop ${stop()}, and in your hand there is a ${hand()}.`;
  }
  function attempt() {
    const [n, e, x, best] = TINS[at], v = hand();
    if (over) { say.textContent = vi ? 'Hộp này mở rồi.' : 'This tin is open already.'; return; }
    if (v === x) {
      over = true; draw();
      say.textContent = n === 15 ? (vi ? `Mở được! Số ấy là 2. 15 chịu tách thành 3 và 5, nên cái vòng nói sai: số 2 về nhà ngay sau bốn bước, và bến 9 cũng là bến 1.` : 'It opens! It was the 2. 15 splits into 3 and 5, so the ring was wrong: the 2 is home after only four steps, and stop 9 is stop 1 as well.') : (vi ? `Mở được! Số ấy là ${x}. Lấy số trên thẻ ${count} lần, vì ${e} · ${best} = ${e * best} = ${(e * best - 1) / (n - 1)} · ${n - 1} + 1.` : `It opens! It was the ${x}. You took the tag ${count} times, for ${e} · ${best} = ${e * best} = ${(e * best - 1) / (n - 1)} · ${n - 1} + 1.`);
    } else if (n === 15 && stop() === 1) say.textContent = vi ? 'Không mở. Trên vòng bạn đứng ở bến 1, mà số trong tay vẫn sai. Hãy nhìn các số trong tay bạn: bao lâu thì chúng lặp lại? Bấm Làm lại rồi thử tiếp.' : 'It stays shut. On the ring you are at stop 1, and the number is wrong all the same. Look at the numbers in your hand: when do they begin again? Press Start again and try once more.';
    else say.textContent = vi ? `Không mở. Bạn đứng ở bến ${stop()}, mà số bí mật ở bến 1. Lượt thử này mất rồi, hãy bấm Làm lại.` : `It stays shut. You are at stop ${stop()}, and the secret number lives at stop 1. That was your one try, so press Start again.`;
  }
  box.append(task, pages, svg, acts, say);
  open(0);
});
