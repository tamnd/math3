Tales.start('half-time', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', halls = [11, 17, 19];
  let p = 11, gate = 0, beat = 0, bet = 0, known = new Map(), right = 0;
  const svg = el('svg', { viewBox: '0 0 360 250', role: 'img', 'aria-label': vi ? 'Mặt số của dãy cổng' : 'The dial of the gallery' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), nums = el('div', { class: 'row' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const half = () => (p - 1) / 2, way = () => { const w = []; for (let k = 1, x = gate; k <= beat; k++, x = x * gate % p) w.push(x); return w; };
  function hall(q) {
    p = q; gate = beat = bet = right = 0; known = new Map();
    picks.forEach((b, i) => b.setAttribute('aria-pressed', halls[i] === p));
    nums.replaceChildren(...[...Array(p - 2).keys()].map(i => btn(String(i + 2), () => choose(i + 2), vi ? `Cổng ${i + 2}` : `Gate ${i + 2}`)));
    draw(); say.textContent = vi ? `Dãy ${p - 1} cổng, đếm theo ${p}. Bản nhạc có ${half()} nhịp. Bạn thử cổng nào?` : `A gallery with ${p - 1} gates, counted by ${p}. The tune has ${half()} beats. Which gate do you test?`;
  }
  function choose(a) {
    gate = a; beat = 0; bet = 0;
    [...nums.children].forEach((b, i) => b.setAttribute('aria-pressed', i + 2 === a));
    draw();
    say.textContent = known.has(a) ? (vi ? `Cổng ${a} bạn đã thử rồi. Muốn xem lại thì cứ cho nhạc chạy.` : `You have tested gate ${a}. Let the tune play if you want to see it again.`)
      : (vi ? `Cổng ${a}. Bạn đoán nó mở được, hay không bao giờ mở?` : `Gate ${a}. What do you think, does it open, or never?`);
  }
  const first = () => { say.textContent = vi ? 'Bạn chọn một cổng đã.' : 'Choose a gate first.'; };
  function guess(g) {
    if (!gate) return first();
    if (known.has(gate)) { say.textContent = vi ? 'Cổng này bạn biết rồi. Chọn cổng khác nhé.' : 'You know this gate already. Choose another one.'; return; }
    bet = g; say.textContent = (g > 0 ? (vi ? 'Bạn đoán: mở được.' : 'You say that it opens.') : (vi ? 'Bạn đoán: không bao giờ mở.' : 'You say that it never opens.')) + (vi ? ' Giờ cho nhạc chạy.' : ' Now let the tune play.');
  }
  function play() {
    if (!gate) return first();
    if (!bet && !known.has(gate)) { say.textContent = vi ? 'Đoán trước đã: mở được, hay không bao giờ mở?' : 'Say first what you think: does it open, or never?'; return; }
    if (beat === half()) beat = 0;
    beat++;
    const w = way(), x = w[w.length - 1];
    if (beat < half()) { draw(); say.textContent = vi ? `Nhịp ${beat} trên ${half()}: đang ở ${x}.` : `Beat ${beat} of ${half()}: it is on ${x}.`; return; }
    const open = x === 1;
    if (!known.has(gate)) { known.set(gate, open); if ((bet > 0) === open) right++; }
    draw(); bet = 0;
    say.textContent = (open ? (vi ? `Hết nhạc, và nó ở nhà. Cổng ${gate} mở được. ` : `The tune is over, and it is home. Gate ${gate} opens. `) : (vi ? `Hết nhạc, và nó ở ${p - 1}, ngay nhà bên. Cổng ${gate} không bao giờ mở. ` : `The tune is over, and it is on ${p - 1}, next door. Gate ${gate} never opens. `))
      + (vi ? `Bạn đoán đúng ${right} trên ${known.size} cổng.` : `Right guesses: ${right} of ${known.size}.`)
      + (known.size > 1 ? (vi ? ' Mẹo: biết hai cổng thì biết luôn cổng mang tích của chúng.' : ' A hint: if you know two gates, you also know the gate of their product.') : '');
  }
  function draw() {
    const n = p - 1, w = gate ? way() : [], now = w[w.length - 1], r = n > 10 ? 14.5 : 18, at = k => { const a = 2 * Math.PI * (k - 1) / n; return [180 + 100 * Math.sin(a), 124 - 100 * Math.cos(a)]; };
    const put = (x, y, s, size, c) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c }, s), kids = [el('circle', { cx: 180, cy: 124, r: 100, fill: 'none', stroke: '#d8d2c2', 'stroke-width': 1.5 })];
    if (w.length > 1) kids.push(el('path', { d: 'M' + w.map(k => at(k).map(v => v.toFixed(1)).join(' ')).join(' L'), fill: 'none', stroke: '#1d4ed8', 'stroke-width': 1.8, opacity: .45 }));
    for (let k = 1; k <= n; k++) {
      const [x, y] = at(k), t = known.get(k);
      kids.push(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r, fill: k === now ? '#c79a2b' : t === true ? '#cfe3c4' : t === false ? '#c9c2b4' : '#fff', stroke: k === gate ? '#1d4ed8' : '#3b3a36', 'stroke-width': k === now || k === gate ? 2.8 : 1.3 }), put(x.toFixed(1), (y + 6).toFixed(1), String(k), 17, '#3b3a36'));
    }
    if (gate) kids.push(el('rect', { x: 142, y: 90, width: 76, height: 66, rx: 9, fill: '#fffdf6', opacity: .9 }), put(180, 118, `× ${gate}`, 26, '#1d4ed8'), put(180, 146, `${beat} / ${half()}`, 20, '#3b3a36'));
    svg.replaceChildren(...kids);
  }
  const picks = halls.map(q => btn(String(q), () => hall(q), vi ? `Dãy đếm theo ${q}` : `The gallery of ${q}`));
  box.append(el('div', { class: 'row' }, ...picks), svg, say, nums, el('div', { class: 'row' }, btn(vi ? 'Mở được' : 'It opens', () => guess(1)), btn(vi ? 'Không bao giờ' : 'Never', () => guess(-1)), btn(vi ? 'Một nhịp' : 'One beat', play)));
  hall(11);
});
