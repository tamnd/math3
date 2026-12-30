Tales.start('own-hall', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', C = 200, R = 158, BLUE = '#2a6fbb', ORANGE = '#d9730d', INK = '#2b2b2b';
  let n = 13, goat = 5, four = false, eight = false;
  const spot = (k, r) => { const a = 2 * Math.PI * k / n; return [C + r * Math.sin(a), C - r * Math.cos(a)]; };
  const callers = g => [...Array(n).keys()].filter(x => x * x % n === g);
  const list = v => v.length < 2 ? v.join('') : `${v.slice(0, -1).join(', ')} ${vi ? 'và' : 'and'} ${v[v.length - 1]}`;
  const svg = el('svg', { viewBox: '0 0 400 400', role: 'img', 'aria-label': vi ? 'Các số của gian xếp thành vòng tròn. Mũi tên đi từ mỗi người gọi đến cánh cổng mở ra.' : 'The numbers of the hall in a circle. An arrow goes from each caller to the gate that opens.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function arrow(from, to, wide) {
    const [x1, y1] = spot(from, R - 20), [x2, y2] = spot(to, R - 20), d = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / d, v = (y2 - y1) / d;
    return el('g', {}, el('line', { x1, y1, x2: x2 - 9 * u, y2: y2 - 9 * v, stroke: ORANGE, 'stroke-width': wide ? 3.5 : 1.8 }),
      el('path', { d: `M${x2} ${y2}L${x2 - 12 * u - 6 * v} ${y2 - 12 * v + 6 * u}L${x2 - 12 * u + 6 * v} ${y2 - 12 * v - 6 * u}Z`, fill: ORANGE }));
  }
  function show() {
    const gate = goat * goat % n, all = callers(gate), kids = [];
    if (gate) for (const x of all) if (x !== gate) kids.push(arrow(x, gate, x === goat));
    for (let k = 0; k < n; k++) {
      const [x, y] = spot(k, R), full = k && callers(k).length > 0;
      if (gate && all.includes(k) || k === goat) kids.push(el('circle', { cx: x, cy: y, r: 18, fill: 'none', stroke: ORANGE, 'stroke-width': k === goat ? 4 : 2 }));
      if (k) kids.push(el('circle', { cx: x, cy: y, r: 14, fill: full ? BLUE : '#fff', stroke: full ? BLUE : INK, 'stroke-width': 1.6 }));
      kids.push(el('text', { x, y: y + 5.8, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': k === goat || k === gate ? 700 : 400, fill: full ? '#fff' : INK }, String(k)));
    }
    svg.replaceChildren(...kids);
    const open = [...Array(n).keys()].filter(k => k && callers(k).length).length, words = [];
    words.push(vi ? `Gian ${n}: ${open} trong ${n - 1} cổng mở được.` : `The hall of ${n}: ${open} of its ${n - 1} gates can open.`);
    if (!gate) words.push(vi ? `Dê ${goat} gọi, ${goat} · ${goat} = ${goat * goat} chia hết cho ${n}. Số 0 không có cổng.` : `Goat ${goat} calls, ${goat} · ${goat} = ${goat * goat} leaves 0. The number 0 has no gate.`);
    else {
      words.push(vi ? `Dê ${goat} gọi, ${goat} · ${goat} = ${goat * goat} chia cho ${n} dư ${gate}, và cổng ${gate} mở. Người gọi được cổng này: ${list(all)}.` : `Goat ${goat} calls, ${goat} · ${goat} = ${goat * goat} leaves ${gate} by ${n}, and gate ${gate} opens. Its callers: ${list(all)}.`);
      if (all.length >= 8 && !eight) { eight = four = true; words.push(vi ? 'Tám người gọi! Không gian nào đến cỡ 30 có cổng đông hơn thế.' : 'Eight callers! No hall up to size 30 has a gate with more.'); }
      else if (all.length >= 4 && !four) { four = true; words.push(vi ? `Bạn đã tìm được ${all.length} người gọi. Hãy xem ${n} là tích của những số nào. Giờ hãy tìm tám.` : `You have found ${all.length} callers. Look at the factors of ${n}. Now find eight.`); }
      else if (!eight) words.push(four ? (vi ? 'Mục tiêu: tám người gọi.' : 'Goal: eight callers.') : (vi ? 'Mục tiêu: bốn người gọi.' : 'Goal: four callers.'));
    }
    say.textContent = words.join(' ');
    size.textContent = n; bell.textContent = goat; pick.max = n - 1; pick.value = goat;
  }
  const size = el('span', {}), bell = el('span', {});
  const pick = el('input', { type: 'range', name: 'goat', min: 1, max: n - 1, step: 1, value: goat, 'aria-label': vi ? 'Số của con dê' : 'Number of the goat', oninput: e => { goat = +e.target.value; show(); } });
  const hall = el('input', { type: 'range', name: 'size', min: 5, max: 30, step: 1, value: n, 'aria-label': vi ? 'Cỡ của gian' : 'Size of the hall', oninput: e => { n = +e.target.value; goat = Math.min(goat, n - 1); show(); } });
  const row = (words, input, count) => { const label = el('span', {}, words); label.style.minWidth = '6em'; count.style.minWidth = '1.8em'; return el('div', { class: 'row' }, label, input, count); };
  const step = (name, words, f) => el('button', { type: 'button', 'aria-label': name, onclick: () => { f(); show(); } }, words);
  box.append(svg, say, row(vi ? 'Cỡ của gian' : 'Size of hall', hall, size), row(vi ? 'Con dê số' : 'Goat', pick, bell),
    el('div', { class: 'row' }, step(vi ? 'Con dê tiếp theo' : 'Next goat', vi ? 'Con dê tiếp theo' : 'Next goat', () => { goat = goat % (n - 1) + 1; }),
      step(vi ? 'Gian tiếp theo' : 'Next hall', vi ? 'Gian tiếp theo' : 'Next hall', () => { n = n < 30 ? n + 1 : 5; hall.value = n; goat = Math.min(goat, n - 1); })));
  show();
});
