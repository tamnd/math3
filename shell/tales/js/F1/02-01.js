Tales.start('number-street', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 150;
  const half = n => { const m = Math.abs(n), s = n < 0 ? '−' : ''; return m % 2 ? `${s}${m === 1 ? '' : Math.floor(m / 2)}½` : `${s}${m / 2}`; };
  // Each number is kept as twice its value, so that a half is exact.
  const streets = [
    { name: vi ? '0 đến 7' : '0 to 7', who: [0, 2, 4, 6, 8, 10, 12, 14] },
    { name: vi ? '−3 đến 4' : '−3 to 4', who: [-6, -4, -2, 0, 2, 4, 6, 8] },
    { name: vi ? 'Những bước ½' : 'Steps of ½', who: [-3, -2, -1, 0, 1, 2, 3, 4] }];
  const sentences = [
    { name: '2 · x = 1', ok: n => 2 * n === 2 },
    { name: 'x · x = 4', ok: n => n * n === 16 },
    { name: 'x · x = x', ok: n => n * n === 2 * n },
    { name: 'x · x ≥ x', ok: n => n * n >= 2 * n },
    { name: 'x · x < 0', ok: n => n * n < 0 }];
  const wishes = [
    { n: 0, text: vi ? 'không cửa nào sáng' : 'no door lights up' }, { n: 1, text: vi ? 'đúng một cửa sáng' : 'exactly one door lights up' },
    { n: 2, text: vi ? 'đúng hai cửa sáng' : 'exactly two doors light up' }, { n: 8, text: vi ? 'cả tám cửa sáng' : 'all eight doors light up' },
    { n: 7, text: vi ? 'bảy cửa sáng, một cửa không' : 'seven doors light up and one does not' }];
  let s = 0, d = 0, guess = 0, lit = false, wish = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const pick = (list, set) => list.map((q, i) => el('button', { type: 'button', onclick: () => { set(i); lit = false; draw(); tell(); } }, q.name));
  const sb = pick(sentences, i => { s = i; }), db = pick(streets, i => { d = i; });
  const count = el('span', {}, '0'); count.style.minWidth = '1.4em'; count.style.textAlign = 'center';
  const step = (by, name) => el('button', { type: 'button', 'aria-label': name, onclick: () => { guess = Math.max(0, Math.min(8, guess + by)); count.textContent = guess; lit = false; draw(); tell(); } }, by > 0 ? '+' : '−');
  const knock = el('button', { type: 'button', onclick: () => answer() }, vi ? 'Gõ cửa' : 'Knock');
  const right = () => streets[d].who.filter(sentences[s].ok);
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#e9e2d0' }), el('rect', { y: 122, width: W, height: 28, fill: '#b9b1a0' })];
    streets[d].who.forEach((n, i) => {
      const x = 10 + i * 51, on = lit && sentences[s].ok(n);
      kids.push(el('rect', { x, y: 26, width: 42, height: 96, rx: 3, fill: lit ? (on ? '#ffd36b' : '#5b6472') : '#7a4a2b', stroke: '#3b3a36', 'stroke-width': 2 }));
      kids.push(el('circle', { cx: x + 34, cy: 86, r: 3, fill: '#c79a2b' }));
      kids.push(el('text', { x: x + 21, y: 64, 'font-size': 20, 'text-anchor': 'middle', fill: on ? '#3b3a36' : '#fffdf7' }, half(n)));
    });
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', (vi ? 'Tám cánh cửa: ' : 'Eight doors: ') + streets[d].who.map(half).join(', '));
    sb.forEach((b, i) => b.setAttribute('aria-pressed', i === s)); db.forEach((b, i) => b.setAttribute('aria-pressed', i === d));
  }
  function goal() { return wish < wishes.length ? (vi ? `Điều ước ${wish + 1} của thị trưởng: ${wishes[wish].text}.` : `Wish ${wish + 1} of the mayor: ${wishes[wish].text}.`) : (vi ? 'Cả năm điều ước đã xong.' : 'All five wishes are done.'); }
  function tell() { say.textContent = `${goal()} ${vi ? `Bạn đoán ${guess} cửa sẽ sáng.` : `Your guess: ${guess}.`}`; }
  function answer() {
    lit = true; draw();
    const r = right(), n = r.length, who = n && n < 5 ? ` (${r.map(half).join(vi ? ' và ' : ' and ')})` : '';
    const seen = vi ? `Có ${n} cửa sáng${who}. ${n === guess ? 'Bạn đoán đúng.' : `Bạn đã đoán ${guess}.`}` : `${n} of 8 light up${who}. ${n === guess ? 'You guessed right.' : `You guessed ${guess}.`}`;
    if (wish < wishes.length && n === wishes[wish].n) { wish++; say.textContent = `${seen} ${vi ? 'Đúng ý thị trưởng.' : 'That was the wish.'} ${goal()}`; } else say.textContent = `${seen} ${goal()}`;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...sb), el('div', { class: 'row' }, ...db),
    el('div', { class: 'row' }, el('span', {}, vi ? 'Số cửa sẽ sáng:' : 'Doors that will light up:'), step(-1, vi ? 'Bớt một' : 'One less'), count, step(1, vi ? 'Thêm một' : 'One more'), knock));
  draw(); tell();
});
