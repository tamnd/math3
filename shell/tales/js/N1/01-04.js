Tales.start('cat-steps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 232, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', TAR = '#26221f', E = 1e-9;
  const dot = s => vi ? s.replace('.', ',') : s, big = n => String(n).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',');
  // the patch goes from x to y; the unit is one length, that is 100 metres
  const JOBS = [
    { x: .71, y: .74, want: true, name: vi ? 'Giẫm vào' : 'Into the tar', ask: vi ? 'Vết nhựa nằm từ 71 đến 74 mét. Tìm một bước chân giẫm trúng nó.' : 'The patch lies from 71 to 74 metres. Find a step with which a paw lands in it.' },
    { x: .71, y: .74, want: false, name: vi ? 'Nhảy qua' : 'Over the tar', ask: vi ? 'Vẫn vết nhựa ấy, dài 3 mét. Tìm một bước chân qua được mà không giẫm phải. Bước càng ngắn càng giỏi.' : 'The same patch, 3 metres long. Find a step that gets over it with clean paws. The shorter the step, the better.' },
    { x: 1.4142, y: 1.4143, want: true, name: vi ? 'Gần bến' : 'Near the landing', ask: vi ? 'Vết nhựa dài 1 xăng ti mét, từ 141,42 đến 141,43 mét. Giẫm trúng nó, với càng ít bước mỗi đoạn càng tốt.' : 'The patch is 1 centimetre long, from 141.42 to 141.43 metres. Land in it, with as few steps in each length as you can.' },
  ];
  let at = 0, n = 4, best = 0, few = 0;
  const done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Dấu chân mèo trên dây và vết nhựa đen' : 'The prints of the cat on the rope and the black patch of tar' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const field = el('input', { type: 'number', min: 1, max: 20000, step: 1, value: 4, inputmode: 'numeric', 'aria-label': vi ? 'Số bước trong một đoạn' : 'Steps in one length', style: 'width:6em;min-height:44px;font:inherit;padding:0 .4em' });
  const tabs = JOBS.map((j, i) => button(j.name, () => { at = i; draw(); say.textContent = j.ask; why.style.display = 'none'; }));
  const never = button(vi ? 'Bước ngắn hơn vết nhựa thì sao?' : 'And a step shorter than the patch?', () => { why.style.display = ''; say.textContent = vi ? 'Oliver hỏi: bước ngắn hơn vết nhựa thì có khi nào nhảy qua được không?' : 'Oliver asks: can a step that is shorter than the patch ever get over it?'; });
  const why = el('div', { class: 'row' },
    button(vi ? 'Được, nếu may' : 'Yes, with luck', () => { say.textContent = vi ? 'Thử đi. Vết nhựa dài 3 mét, nên từ 34 bước mỗi đoạn trở lên là bước ngắn hơn nó. Đưa cho Oliver một số như thế.' : 'Try it. The patch is 3 metres long, so with 34 steps or more in a length the step is shorter. Show Oliver such a number.'; }),
    button(vi ? 'Không, vì mèo không biết đếm' : 'No, because cats cannot count', () => { say.textContent = vi ? 'Euclid nhìn bạn một lúc lâu.' : 'Euclid looks at you for some time.'; }),
    button(vi ? 'Không, dấu chân cuối cùng trước vết nhựa quyết định' : 'No, look at the last print before the patch', () => { done[1] = true; draw(); say.textContent = vi ? 'Đúng. Từ dấu cuối cùng còn ở trước vết nhựa, bước tiếp theo phải vượt qua mép trái, mà không đủ dài để qua mép phải. Vậy nó rơi vào nhựa.' : 'Right. From the last print before the patch, the next step must pass the left edge, and it is too short to pass the right edge. So it comes down in the tar.'; }));
  why.style.display = 'none';
  const inside = (k, j) => { const a = Math.ceil(j.x * k - E), b = Math.floor(j.y * k + E); return a <= b ? a : null; };
  const length = k => { const m = 100 / k; return m >= 1 ? `${dot(m.toFixed(2))} m` : `${dot((100 * m).toFixed(m >= .01 ? 2 : 3))} cm`; };
  function walk() {
    const v = +field.value, j = JOBS[at];
    if (!Number.isInteger(v) || v < 1) { say.textContent = vi ? 'Hãy viết một số nguyên từ 1 trở lên.' : 'Write a whole number from 1 up.'; return; }
    if (v > 20000) { say.textContent = vi ? 'Mèo gì mà chân ngắn thế. Nhiều nhất là 20.000.' : 'There is no cat with legs so short. At most 20,000.'; return; }
    n = v; const m = inside(n, j), hit = m !== null, step = vi ? `Mỗi bước ${length(n)}. ` : `Each step is ${length(n)}. `;
    let t = step + (hit ? (vi ? `Bước thứ ${big(m)} rơi vào nhựa, ở ${big(m)}/${big(n)}.` : `Step ${big(m)} comes down in the tar, at ${big(m)}/${big(n)}.`) : (vi ? `Bước ${big(Math.floor(j.x * n))} còn ở trước vết nhựa, bước ${big(Math.floor(j.x * n) + 1)} đã ở sau. Chân sạch.` : `Step ${big(Math.floor(j.x * n))} is still in front of the patch, and step ${big(Math.floor(j.x * n) + 1)} is behind it. Clean paws.`));
    if (hit === j.want) {
      if (at !== 1) done[at] = true;
      if (at === 1) { best = Math.max(best, n); t += n === 31 ? (vi ? ' Kỷ lục! Không bước nào ngắn hơn mà nhảy qua được.' : ' That is the record. No shorter step gets over it.') : (vi ? ` Ngắn nhất đến giờ: ${best} bước mỗi đoạn. Ngắn hơn được nữa không?` : ` The shortest so far: ${best} steps in a length. Can it be shorter?`); }
      if (at === 2) { few = few ? Math.min(few, n) : n; t += n === 70 ? (vi ? ' 70 là ít nhất. Đó là vạch 99/70 của Oliver hôm thứ Hai.' : ' 70 is the smallest number. It is the mark 99/70 that Oliver called on Monday.') : (vi ? ` Ít nhất đến giờ: ${big(few)}.` : ` The fewest so far: ${big(few)}.`); }
    } else if (at === 1 && n >= 34) t += vi ? ' Bước ngắn hơn vết nhựa rồi đấy.' : ' This step is shorter than the patch.';
    draw(); say.textContent = t;
  }
  const paw = (x, y, c) => el('g', { fill: c }, el('ellipse', { cx: x, cy: y + 2, rx: 4, ry: 3.3 }), ...[[-4.6, -2], [-1.7, -4.4], [1.7, -4.4], [4.6, -2]].map(([a, b]) => el('ellipse', { cx: x + a, cy: y + b, rx: 1.5, ry: 1.9 })));
  function draw() {
    const j = JOBS[at], L = j.y - j.x, lo = j.x - 1.7 * L, hi = j.y + 1.7 * L, X = v => 10 + 400 * (v - lo) / (hi - lo), U = v => 10 + 400 * v / 1.5, kids = [el('rect', { width: W, height: H, fill: '#fffdf7' })];
    kids.push(el('rect', { x: 10, y: 24, width: 400, height: 10, fill: '#d9c49a', stroke: '#8a7348' }), el('rect', { x: U(j.x) - 1, y: 22, width: Math.max(3, U(j.y) - U(j.x)), height: 14, fill: TAR }));
    if (n <= 120) for (let k = 0; k <= 1.5 * n; k++) kids.push(el('line', { x1: U(k / n), x2: U(k / n), y1: 14, y2: 22, stroke: BLUE, 'stroke-width': n > 50 ? 1 : 1.8 }));
    else kids.push(el('rect', { x: 10, y: 14, width: 400, height: 8, fill: BLUE, opacity: .5 }));
    kids.push(el('path', { d: `M${U(lo)} 38 L10 104 H410 L${U(hi)} 38 Z`, fill: BLUE, opacity: .08 }), el('rect', { x: 10, y: 130, width: 400, height: 30, fill: '#d9c49a', stroke: '#8a7348', 'stroke-width': 1.5 }), el('rect', { x: X(j.x), y: 126, width: X(j.y) - X(j.x), height: 38, rx: 4, fill: TAR }));
    const from = Math.max(0, Math.floor(lo * n) - 1), to = Math.ceil(hi * n) + 1;
    if (to - from < 90) for (let k = from; k <= to; k++) {
      const x = X(k / n), z = X((k + 1) / n), h = Math.min(44, 8 + (z - x) / 3), a = Math.max(2, x), b = Math.min(W - 2, z), wet = k / n >= j.x - E && k / n <= j.y + E;
      if (b > a) { const q = s => 124 - 4 * h * s * (1 - s) * .9, pts = Array.from({ length: 13 }, (_, i) => { const u = a + (b - a) * i / 12, s = (u - x) / (z - x); return `${u.toFixed(1)},${q(s).toFixed(1)}`; }); kids.push(el('polyline', { points: pts.join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 1.8 })); }
      if (x > 6 && x < W - 6) kids.push(...(wet ? [el('circle', { cx: x, cy: 145, r: to - from > 40 ? 4 : 9, fill: '#fffdf7' })] : []), to - from > 40 ? el('circle', { cx: x, cy: 145, r: 2, fill: wet ? RED : INK }) : paw(x, 145, wet ? RED : INK));
    } else kids.push(el('rect', { x: 10, y: 141, width: 400, height: 8, fill: RED, opacity: .7 }));
    const t = v => dot((100 * v).toFixed(at === 2 ? 2 : 0)) + ' m';
    kids.push(el('text', { x: X(j.x) - 4, y: 186, 'font-size': 14, 'text-anchor': 'end', fill: INK }, t(j.x)), el('text', { x: X(j.y) + 4, y: 186, 'font-size': 14, 'text-anchor': 'start', fill: INK }, t(j.y)));
    const s = Math.min(400, 400 / n / (hi - lo));
    kids.push(el('line', { x1: 210 - s / 2, x2: 210 + s / 2, y1: 206, y2: 206, stroke: BLUE, 'stroke-width': 3 }), el('text', { x: 210, y: 225, 'font-size': 14, 'text-anchor': 'middle', fill: BLUE }, length(n)));
    svg.replaceChildren(...kids);
    tabs.forEach((b, i) => { b.textContent = (done[i] ? '✓ ' : '') + JOBS[i].name; b.setAttribute('aria-pressed', i === at); });
    never.style.display = at === 1 ? '' : 'none';
  }
  field.addEventListener('keydown', e => { if (e.key === 'Enter') walk(); });
  box.append(svg, el('div', { class: 'row' }, ...tabs), say, el('div', { class: 'row' }, el('label', {}, vi ? 'Số bước mỗi đoạn: ' : 'Steps in one length: ', field), button(vi ? 'Đi' : 'Walk', walk), never), why);
  draw(); say.textContent = JOBS[0].ask;
});
