Tales.start('dancer-two', (box, lang) => {
  const { el, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8579';
  const SIZES = [13, 17, 19, 23, 31], X = 178, Y = 176, R = 150;
  let n = 13, guess = -1, beat = 0; const tried = new Set();
  const way = p => { const w = [1]; while (w.length < 2 || w[w.length - 1] !== 1) w.push(2 * w[w.length - 1] % p); return w; };
  // 0: all stones except 0, 1: just half of them, 2: fewer
  const kind = p => { const s = way(p).length - 1; return s === p - 1 ? 0 : 2 * s === p - 1 ? 1 : 2; };
  const at = k => [X + R * Math.sin(2 * Math.PI * k / n), Y - R * Math.cos(2 * Math.PI * k / n)];
  const text = (x, y, s, c = INK, size = 16, a = 'start') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a, 'font-weight': 700 }, s);
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Một mặt số và đường đi của vũ công số 2' : 'A dial and the way of dancer 2' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const sizes = SIZES.map(p => el('button', { type: 'button', onclick: () => { n = p; guess = -1; beat = 0; draw(); } }, vi ? `${p} phiến` : `${p} stones`));
  const names = vi ? ['mọi phiến trừ 0', 'đúng một nửa', 'ít hơn một nửa'] : ['all except 0', 'just half', 'fewer than half'];
  const picks = names.map((s, k) => el('button', { type: 'button', onclick: () => { if (beat === 0) { guess = k; draw(); } } }, s));
  const go = far => { if (guess < 0) return; const last = way(n).length - 1; beat = far ? last : Math.min(beat + 1, last); if (beat === last) tried.add(n); draw(); };
  const one = el('button', { type: 'button', onclick: () => go(false) }, vi ? 'Một bước' : 'One step');
  const home = el('button', { type: 'button', onclick: () => go(true) }, vi ? 'Nhảy đến khi về nhà' : 'Dance until home');
  function draw() {
    const w = way(n), last = w.length - 1, been = new Set(w.slice(0, beat + 1)), kids = [];
    kids.push(el('circle', { cx: X, cy: Y, r: R, fill: 'none', stroke: '#dcd6c6', 'stroke-width': 2 }));
    for (let k = 0; k < beat; k++) {
      const [a, b] = at(w[k]), [c, d] = at(w[k + 1]), L = Math.hypot(c - a, d - b), u = 15 * (c - a) / L, v = 15 * (d - b) / L;
      kids.push(arrow(a + u, b + v, c - u, d - v, BLUE, 1.8));
    }
    for (let k = 0; k < n; k++) {
      const [x, y] = at(k), here = k === w[beat], full = here ? ORANGE : been.has(k) ? BLUE : '#fff';
      kids.push(el('circle', { cx: x, cy: y, r: 13, fill: full, stroke: full === '#fff' ? GREY : full, 'stroke-width': 1.6 }), text(x, y + 5, String(k), full === '#fff' ? INK : '#fff', 14, 'middle'));
    }
    kids.push(text(370, 90, vi ? `nhịp ${beat}` : `beat ${beat}`, INK, 26), text(370, 128, vi ? `đang ở phiến ${w[beat]}` : `on stone ${w[beat]}`, '#a8520a', 20),
              text(370, 166, vi ? `đã ghé ${been.size} trên ${n - 1} phiến` : `${been.size} of ${n - 1} stones visited`, BLUE, 17));
    svg.replaceChildren(...kids);
    sizes.forEach((b, i) => b.setAttribute('aria-pressed', String(SIZES[i] === n)));
    picks.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === guess)); b.disabled = beat > 0; });
    one.disabled = home.disabled = guess < 0 || beat === last;
    if (guess < 0) say.textContent = vi ? `Trên ${n} phiến, vũ công số 2 sẽ ghé bao nhiêu phiến trước khi về lại phiến 1? Hãy đoán trước đã.` : `On ${n} stones, how many will dancer 2 visit before he is on stone 1 again? Guess first.`;
    else if (beat < last) say.textContent = vi ? `Bạn đoán: ${names[guess]}. Cho anh ấy nhảy đi.` : `Your guess: ${names[guess]}. Let him dance.`;
    else {
      const right = guess === kind(n);
      const told = vi ? `Anh ấy về đến nhà sau ${last} bước, và ${last} là ước của ${n - 1}. ${right ? 'Bạn đoán đúng.' : `Bạn đoán "${names[guess]}", nhưng kết quả là "${names[kind(n)]}".`}`
        : `He is home after ${last} steps, and ${last} divides ${n - 1}. ${right ? 'You were right.' : `You said "${names[guess]}", but it was "${names[kind(n)]}".`}`;
      const more = tried.size < SIZES.length ? '' : vi ? ' Bạn đã thử cả năm mặt số: mặt số lớn nhất có đường đi ngắn nhất.' : ' You have tried all five: the largest dial had the shortest way.';
      say.textContent = told + more;
    }
  }
  box.append(svg, say, el('div', { class: 'row' }, ...sizes), el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, one, home)); draw();
});
