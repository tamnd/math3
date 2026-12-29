Tales.start('crossing-board', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', LIMIT = 10n ** 15n;
  const START = { 2: [[3n, 2n]], 3: [[2n, 1n]], 61: [[8n, 1n], [39n, 5n], [164n, 21n]] }, D = [2, 3, 61];
  let i = 0, rows, a, b, last, count;
  const svg = el('svg', { viewBox: '0 0 360 250', role: 'img', 'aria-label': vi ? 'Hai hàng, dấu chéo và hàng mới' : 'Two rows, the cross and the new row' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const fmt = n => { const s = String(n < 0n ? -n : n).replace(/\B(?=(\d{3})+(?!\d))/g, vi ? '.' : ','); return s; };
  const sign = n => (n < 0n ? '−' : '+') + fmt(n);
  const miss = r => r[0] * r[0] - BigInt(D[i]) * r[1] * r[1];
  const put = (x, y, s, size, c, anchor) => el('text', { x, y, 'text-anchor': anchor || 'middle', 'font-size': size, 'font-weight': 700, fill: c || '#3b3a36' }, s);
  const fit = s => Math.min(24, 210 / Math.max(5, s.length)).toFixed(1);
  const rule = (d, c, dash) => el('path', { d, stroke: c, 'stroke-width': 3, fill: 'none', 'stroke-dasharray': dash || 'none' });
  function wipe() { rows = START[D[i]].map(r => r.slice()); a = 0; b = rows.length > 1 ? 1 : 0; last = null; count = 0; draw(); }
  function field(k) { i = (i + k + D.length) % D.length; wipe(); }
  function pick(first) { if (first) a = (a + 1) % rows.length; else b = (b + 1) % rows.length; last = null; draw(); }
  function cross() {
    const [x, y] = rows[a], [u, v] = rows[b], r = [x * u + BigInt(D[i]) * y * v, x * v + y * u];
    if (r[0] > LIMIT) { draw(vi ? 'Hàng mới dài quá, không viết vừa bảng. Bạn lau bảng rồi thử lại.' : 'The new row is too long for the board. Wipe the board and try again.'); return; }
    count += 1; last = r;
    if (!rows.some(s => s[0] === r[0] && s[1] === r[1])) rows.push(r);
    draw();
  }
  function draw(note) {
    const A = rows[a], B = rows[b], kids = [], line = (r, y, c) => { const p = fmt(r[0]), q = fmt(r[1]); kids.push(put(80, y, p, fit(p), c), put(222, y, q, fit(q), c), put(352, y, sign(miss(r)), Math.min(20, 118 / sign(miss(r)).length), miss(r) === 1n ? '#4d7c5a' : '#c2410c', 'end')); };
    kids.push(put(180, 28, vi ? `${D[i]} thửa bằng nhau` : `${D[i]} equal fields`, 20));
    line(A, 72); line(B, 144);
    kids.push(rule('M80 82 V120', '#8a857a'), rule('M222 82 V120', '#8a857a'), rule('M100 82 L202 120', '#c2410c'), rule('M202 82 L100 120', '#1d4ed8', '8 5'), rule('M10 164 H350', '#3b3a36'));
    if (last) line(last, 200); else kids.push(put(80, 200, '?', 26), put(222, 200, '?', 26), put(340, 200, '?', 24, '#c2410c'));
    svg.replaceChildren(...kids);
    let t;
    if (note) t = note;
    else if (!last) t = vi ? `Trên bảng có ${rows.length} hàng. Hàng trên lệch ${sign(miss(A))}, hàng dưới lệch ${sign(miss(B))}. Theo bạn, hàng mới sẽ lệch bao nhiêu?` : `There are ${rows.length} rows on the board. The upper one misses by ${sign(miss(A))}, the lower one by ${sign(miss(B))}. What will the new one miss by?`;
    else {
      const m = miss(last);
      t = vi ? `Hàng mới là ${fmt(last[0])} và ${fmt(last[1])}, lệch ${sign(m)}. ` : `The new row is ${fmt(last[0])} and ${fmt(last[1])}, and it misses by ${sign(m)}. `;
      if (D[i] === 61) t += vi ? 'Các phần lệch nhân với nhau, nên không bao giờ về lại một.' : 'The misses multiply, so they never come back to one.';
      else if (last[0] > 1000000n) t += (vi ? `Hơn một triệu mét, sau ${count} lần nhân chéo. ` : `More than a million metres, after ${count} crossings. `) + (D[i] !== 2 ? '' : count > 4 ? (vi ? 'Có thể nhanh hơn. Bạn thử nhân chéo một hàng với chính nó.' : 'It can be done faster. Try to cross a row with itself.') : (vi ? 'Không thể nhanh hơn được.' : 'It cannot be done faster.'));
      else t += vi ? `Vẫn thừa đúng một. Bạn đã nhân chéo ${count} lần.` : `Still exactly one too many. Crossings so far: ${count}.`;
    }
    say.textContent = t;
  }
  box.append(
    el('div', { class: 'row' }, btn(vi ? 'Số thửa khác' : 'Other number of fields', () => field(1)), btn(vi ? 'Lau bảng' : 'Wipe the board', wipe)),
    svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Đổi hàng trên' : 'Change upper row', () => pick(true)), btn(vi ? 'Đổi hàng dưới' : 'Change lower row', () => pick(false)), btn(vi ? 'Nhân chéo' : 'Cross', cross)));
  wipe();
});
