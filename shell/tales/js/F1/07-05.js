Tales.start('ask-again', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, INK = '#3b3a36';
  const F = [0, 1, 1]; for (let k = 3; k < 13; k++) F[k] = F[k - 1] + F[k - 2];
  const LEVELS = [4, 5, 6, 8, 10], GUESS = { 4: [4, 5, 7], 5: [5, 7, 9], 6: [11, 15, 21], 8: [21, 41, 64], 10: [55, 89, 109] };
  let n = 5, guess = null, tally = {}, path = [], at = 0, timer = null, done = false, alice = false, note = '';
  const svg = el('svg', { viewBox: '0 0 420 330', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), r1 = el('div', { class: 'row' }), r2 = el('div', { class: 'row' }), r3 = el('div', { class: 'row' });
  const btn = (name, f, off, on) => { const b = el('button', { type: 'button', onclick: f }, name); b.disabled = !!off; if (on !== undefined) b.setAttribute('aria-pressed', String(on)); return b; };
  function walk(k) { path.push(k); if (k > 2) { walk(k - 1); walk(k - 2); } }
  const txt = (x, y, s, size, fill, anchor) => { const t = el('text', { x, y, 'font-size': size, 'text-anchor': anchor || 'middle', fill: fill || INK }); t.textContent = s; return t; };
  function reset(m) { clearInterval(timer); timer = null; n = m; guess = null; tally = {}; path = []; at = 0; done = false; alice = false; note = ''; draw(); }
  function draw() {
    const h = Math.min(30, 300 / n), kids = [el('rect', { x: 0, y: 0, width: 420, height: 330, fill: '#fffdf7' })];
    for (let k = n; k >= 1; k--) {
      const y = 14 + (n - k) * h + h / 2, now = timer && path[at - 1] === k, c = tally[k] || 0;
      kids.push(el('rect', { x: 14, y: y - h / 2 + 2, width: 44, height: h - 4, rx: 3, fill: now ? '#ffd36b' : '#f3e3bd', stroke: INK, 'stroke-width': now ? 3 : 1.6 }), txt(36, y + 6, String(k), 17));
      const step = Math.min(9, 270 / Math.max(1, F[n]));
      for (let j = 0; j < c; j++) kids.push(el('rect', { x: 70 + j * step, y: y - 7, width: Math.max(2, step - 2), height: 14, fill: '#c2410c' }));
      if (c) kids.push(txt(78 + c * step, y + 6, String(c), 17, '#c2410c', 'start'));
      if (alice) kids.push(txt(400, y + 6, String(F[k]), 17, '#1d5fa8', 'end'));
    }
    svg.replaceChildren(...kids);
    const read = path.slice(0, at).length;
    svg.setAttribute('aria-label', T(`Letters ${n} down to 1. Oliver has read ${read} letters. `, `Các lá thư từ số ${n} xuống số 1. Oliver đã đọc ${read} lá. `) + (done ? T('How often each one was read, from the top: ', 'Số lần đọc mỗi lá, từ trên xuống: ') + Array.from({ length: n }, (_, i) => tally[n - i]).join(', ') : ''));
    r1.replaceChildren(...LEVELS.map(m => btn(T(`Letter ${m}`, `Lá số ${m}`), () => reset(m), false, m === n)));
    r2.replaceChildren(...GUESS[n].map(g => btn(T(`${g} letters`, `${g} lá`), () => { guess = g; go(); }, guess !== null, guess === g)));
    r3.replaceChildren(btn(T('Finish the walk', 'Đi nốt cho xong'), () => { while (at < path.length) one(); end(); }, !timer), btn(T('Now let Alice go', 'Giờ cho Alice đi'), () => { alice = true; note = T(`Alice begins at the bottom and writes each number down. She has read ${n} letters, and letter ${n} says ${F[n]}. Oliver got the same number from ${path.length} letters.`, `Alice bắt đầu từ dưới cùng và ghi lại từng số. Cô đọc ${n} lá, và lá số ${n} cho số ${F[n]}. Oliver cũng ra số ấy, sau khi đọc ${path.length} lá.`); draw(); }, !done || alice));
    say.textContent = note || (timer ? T(`Oliver has read ${read} letters.`, `Oliver đã đọc ${read} lá thư.`) : T(`Oliver wants to know what letter ${n} says as a number. How many letters does he read on the way, if he counts a letter each time he reads it?`, `Oliver muốn biết lá số ${n} cho con số nào. Dọc đường cậu đọc bao nhiêu lá, nếu lần nào đọc cũng tính?`));
  }
  function one() { const k = path[at++]; tally[k] = (tally[k] || 0) + 1; }
  function end() {
    clearInterval(timer); timer = null; done = true;
    const all = path.length;
    note = (guess === all ? T(`Right, ${all} letters. `, `Đúng, ${all} lá. `) : T(`You said ${guess}, and it was ${all}. `, `Bạn đoán ${guess}, còn thật ra là ${all}. `)) + T('Now read the red numbers from the top down to letter 2. ', 'Giờ hãy đọc các số màu đỏ từ trên xuống đến lá số 2. ') + (n > 5 ? T('They are the Fibonacci numbers again.', 'Lại là các số Fibonacci.') : T('Do you know them?', 'Bạn có nhận ra chúng không?'));
    draw();
  }
  function go() { walk(n); timer = setInterval(() => { one(); if (at >= path.length) end(); else draw(); }, Math.max(60, Math.min(550, 6000 / (2 * F[n])))); draw(); }
  box.append(r1, svg, say, r2, r3);
  draw();
});
