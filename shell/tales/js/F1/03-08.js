// The bridge that one may ruin: pull out pieces of the proof about √2 and see which ones lose their reason.
Tales.start('ruined-bridge', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  // Middle, top and width of each piece, the pieces under it with the place of each leg, and the words on its flag.
  const P = {
    1: [400, 356, 140, {}, 'even, odd', 'chẵn, lẻ'], 2: [240, 356, 140, {}, 'arithmetic', 'số học'],
    3: [80, 356, 140, {}, 'no third sort', 'chỉ hai loại'], 4: [560, 356, 140, {}, 'lowest terms', 'tối giản'],
    5: [235, 274, 150, { 1: [298, 345], 2: [215, 215] }, 'odd · odd is odd', 'lẻ nhân lẻ ra lẻ'],
    6: [400, 274, 150, { 1: [415, 415], 2: [337, 298] }, 'never both', 'lẻ thì không chẵn'],
    7: [560, 274, 150, { 1: [497, 458], 4: [575, 575] }, 'not both even', 'không cùng chẵn'],
    8: [230, 208, 330, { 3: [82, 82], 5: [235, 235], 6: [372, 372] }, 'n² even, so n even', 'n² chẵn thì n chẵn'],
    9: [335, 142, 130, { 8: [350, 350] }, 'p is even', 'p chẵn'],
    10: [205, 76, 230, { 8: [140, 140], 9: [292, 292] }, 'q is even', 'q chẵn'],
    11: [370, 10, 480, { 7: [560, 560], 9: [372, 372], 10: [200, 200] }, '√2 is not a fraction', '√2 không phải là phân số']
  };
  const keys = Object.keys(P).map(Number), high = k => k < 5 ? 56 : k < 8 ? 54 : 36, name = k => P[k][vi ? 5 : 4];
  const out = new Set();
  const fallen = () => { const gone = new Set(out); for (const k of keys) if (Object.keys(P[k][3]).some(j => gone.has(+j))) gone.add(k); return keys.filter(k => gone.has(k) && !out.has(k)); };
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (vi ? ' và ' : ' and ') + a.at(-1);
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img', 'aria-label': vi ? 'Cây cầu bằng que diêm: mười một mảnh, mảnh nào nằm trên mảnh nào' : 'The matchstick bridge: eleven pieces and what each one lies on' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const buttons = keys.map(k => el('button', { type: 'button', 'aria-label': `${k}, ${name(k)}`, onclick: () => pull(k) }, String(k)));
  const back = el('button', { type: 'button', onclick: () => { out.clear(); draw(); } }, vi ? 'Đặt lại tất cả' : 'Put everything back');
  function pull(k) { if (out.has(k)) out.delete(k); else out.add(k); draw(); }
  function draw() {
    const down = fallen(), kids = [], stands = k => !out.has(k) && !down.includes(k);
    for (const k of keys) if (stands(k)) for (const [j, [a, b]] of Object.entries(P[k][3]))
      kids.push(el('line', { x1: a, y1: P[k][1] + high(k), x2: b, y2: P[j][1], stroke: '#9a7443', 'stroke-width': 6 }));
    for (const k of keys) {
      const [x, y, w] = P[k], h = high(k), drop = down.includes(k), gone = out.has(k), ink = gone ? '#6b7280' : '#1d1d28';
      const g = el('g', { onclick: () => pull(k), style: 'cursor:pointer', ...(drop ? { transform: `translate(0 12) rotate(${(k % 2 ? 1 : -1) * Math.min(9, 1400 / w)} ${x} ${y + h / 2})`, opacity: .75 } : {}) });
      g.append(el('rect', { x: x - w / 2, y, width: w, height: h, rx: k < 5 ? 26 : 5, fill: gone ? '#ffffff' : drop ? '#fbe3e0' : k < 5 ? '#d3cec5' : '#ecd9b6',
        stroke: gone ? '#6b7280' : drop ? '#c62828' : k < 5 ? '#a59e92' : '#9a7443', 'stroke-width': 2.5, ...(gone ? { 'stroke-dasharray': '7 6' } : {}) }));
      const put = (words, a, b, size) => g.append(el('text', { x: a, y: b, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 'bold', fill: ink }, words));
      if (k < 8) { put(String(k), x, y + 23, 20); if (!gone) put(name(k), x, y + 44, vi ? 16 : 17); } else put(gone ? String(k) : `${k}: ${name(k)}`, x, y + 25, 19);
      kids.push(g);
    }
    svg.replaceChildren(...kids);
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', out.has(keys[i])));
    const n = down.length, o = keys.filter(k => out.has(k));
    let words;
    if (!o.length) words = vi ? 'Cây cầu đang đứng. Bạn rút mảnh nào?' : 'The bridge stands. Which piece do you pull out?';
    else {
      words = vi ? `Đã rút: ${list(o)}. ` : `Pulled out: ${list(o)}. `;
      words += !n ? (vi ? 'Không mảnh nào đổ.' : 'Nothing falls.') : n === 1 ? (vi ? `Chỉ mảnh ${down[0]} đổ theo.` : `Only ${down[0]} falls.`)
        : vi ? `Đổ theo: ${list(down)}. Tất cả ${n} mảnh.` : `These fall: ${list(down)}. That makes ${n}.`;
      if (o.length === 1 && n === 7) words += vi ? ' Không mảnh nào khác làm đổ được nhiều như thế.' : ' No other single piece brings down so many.';
      if (o.length > 1 && stands(8)) words += o.length === 5 ? (vi ? ' Mảnh 8 vẫn đứng, và không thể bỏ thêm mảnh nào nữa.' : ' Piece 8 still stands, and no further piece can go.')
        : vi ? ' Mảnh 8 vẫn đứng.' : ' Piece 8 still stands.';
    }
    say.textContent = words;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...buttons, back));
  draw();
});
