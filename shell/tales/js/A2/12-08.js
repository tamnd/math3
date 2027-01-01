Tales.start('turned-row', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#b5482e', GREEN = '#2f7a64', GREY = '#8a857a';
  const COLOURS = ['#e07a1f', '#3b76c4', '#398d76', '#b5482e', '#7a5ba6', '#8a6d3b', '#4f7f8f'];
  const MOST = 7, found = new Map();
  let n = 2, guess = 0;
  const svg = el('svg', { viewBox: '0 0 640 400', role: 'img', 'aria-label': vi ? 'Một hàng cạnh ở trên, chính hàng ấy quay ngược ở dưới, và các sợi chỉ nối hai hàng. Một tấm bìa che chỉ cho đến khi bạn đoán.' : 'A row of edges above, the same row turned round below, and the threads between them. A card covers the threads until you guess.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 18, fill = INK, weight = 'bold') => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', 'font-weight': weight, fill }, s);
  const dot = (x, y, r) => el('circle', { cx: x, cy: y, r, fill: INK });
  const names = vi ? ['dấu cộng', 'dấu trừ'] : ['plus', 'minus'];
  // the odd and the even places exchange their neighbours in turn, and after n rounds the row is turned
  function threads() {
    const gap = Math.min(80, 420 / (n - 1)), x0 = 320 - gap * (n - 1) / 2, y0 = 42, step = 240 / n;
    const place = Array.from({ length: n }, (_, k) => k), paths = place.map(k => [[x0 + gap * k, y0]]), marks = [];
    for (let r = 0; r < n; r++) {
      for (let i = r % 2; i < n - 1; i += 2) { [place[i], place[i + 1]] = [place[i + 1], place[i]]; marks.push([x0 + gap * (i + 0.5), y0 + step * (r + 0.5)]); }
      place.forEach((t, k) => paths[t].push([x0 + gap * k, y0 + step * (r + 1)]));
    }
    return { paths, marks };
  }
  const picks = Array.from({ length: MOST - 1 }, (_, k) => el('button', { type: 'button', 'aria-label': vi ? `${k + 2} cạnh` : `${k + 2} edges`, onclick: () => { n = k + 2; guess = 0; draw(); } }, String(k + 2)));
  const signs = [1, -1].map((s, k) => el('button', { type: 'button', onclick: () => { guess = s; draw(); } }, names[k]));
  function draw() {
    const { paths, marks } = threads(), kids = [], sign = marks.length % 2 ? -1 : 1;
    if (guess) found.set(n, sign);
    paths.forEach((p, t) => kids.push(el('path', { d: 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L'), fill: 'none', stroke: COLOURS[t], 'stroke-width': 4, 'stroke-linejoin': 'round' })));
    paths.forEach((p, t) => { const a = p[0], b = p[p.length - 1]; kids.push(dot(...a, 5), dot(...b, 5), text(a[0], a[1] - 13, String(t + 1)), text(b[0], b[1] + 27, String(t + 1))); });
    if (guess) marks.forEach(m => kids.push(dot(...m, 5.5)));
    else kids.push(el('rect', { x: 75, y: 62, width: 490, height: 200, rx: 9, fill: '#f5ecd7', stroke: INK, 'stroke-width': 2 }), text(320, 180, '?', 54));
    // the list of the signs that have been found
    kids.push(text(70, 374, vi ? 'đã biết' : 'found', 16, GREY, 'normal'));
    for (let k = 2; k <= MOST; k++) {
      const x = 90 + 74 * (k - 1), s = found.get(k);
      kids.push(el('rect', { x: x - 30, y: 342, width: 60, height: 50, rx: 7, fill: k === n ? '#f5ecd7' : 'none', stroke: GREY, 'stroke-width': 1.4 }), text(x, 361, String(k), 15, GREY, 'normal'), text(x, 384, s ? (s > 0 ? '+' : '−') : '·', 20, s ? (s > 0 ? GREEN : RED) : GREY));
    }
    svg.replaceChildren(...kids);
    picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k + 2 === n)));
    signs.forEach((b, k) => { b.setAttribute('aria-pressed', String(guess === [1, -1][k])); b.disabled = guess !== 0; });
    if (!guess) { say.textContent = vi ? `Một hàng ${n} cạnh quay ngược lại. Dấu cộng hay dấu trừ?` : `A row of ${n} edges is turned round. Plus or minus?`; return; }
    const c = marks.length, name = names[sign > 0 ? 0 : 1];
    const first = vi ? `Có ${c} chỗ cắt, vậy là ${name}. ` : `There ${c === 1 ? 'is 1 crossing' : `are ${c} crossings`}, so it is a ${name}. `;
    const second = guess === sign ? (vi ? 'Bạn đoán đúng.' : 'Your guess was right.') : (vi ? 'Lần này bạn đoán sai.' : 'This time your guess was wrong.');
    const all = found.size < MOST - 1 ? (vi ? ' Hãy chọn một hàng khác.' : ' Choose another row.') : (vi ? ' Bạn đã biết cả sáu hàng. Hàng tám cạnh thì sao?' : ' You know all six rows now. What about eight edges?');
    say.textContent = first + second + all;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, ...signs)); draw();
});
