Tales.start('pea-heap', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', PEA = '#7f9a4a', LINE = '#c2410c', SAND = '#f4efe4';
  const RULES = [(u, v) => u * u, u => Math.sqrt(u), (u, v) => (u + v) / 2, (u, v) => Math.max(u, v)], FIT = [1, 3];
  const NAMES = vi ? ['u · u', '√u', 'chính giữa u và v', 'số lớn hơn trong u và v'] : ['u · u', '√u', 'middle of u and v', 'larger of u and v'];
  let rule = -1, last = null, boxes = Array(10).fill(0); const full = new Set();
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Mười ô từ 0 đến 1, một đường dốc cần tìm và đống đậu của bạn' : 'Ten boxes from 0 to 1, a wanted slope and your heap of peas' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, c = INK, size = 16, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const X = x => 60 + 520 * x, Y = p => 300 - 760 * p, total = () => boxes.reduce((s, n) => s + n, 0);
  const picks = NAMES.map((s, i) => el('button', { type: 'button', onclick: () => { rule = i; last = null; boxes = Array(10).fill(0); draw(); } }, s));
  const push = n => {
    for (let i = 0; i < n; i++) {
      const u = Math.random(), v = Math.random(), x = RULES[rule](u, v);
      last = { u, v, x }; boxes[Math.min(9, Math.floor(10 * x))]++;
    }
    if (total() >= 500) full.add(rule);
    draw();
  };
  const once = el('button', { type: 'button', onclick: () => push(1) }, vi ? 'Quay một lần' : 'Push once');
  const many = el('button', { type: 'button', onclick: () => push(500) }, vi ? 'Quay 500 lần' : 'Push 500 times');
  function draw() {
    const n = total(), kids = [];
    boxes.forEach((c, k) => {
      kids.push(el('rect', { x: X(k / 10), y: 300, width: 52, height: 12, fill: SAND, stroke: INK, 'stroke-width': 1.2 }));
      // after a few pushes the parts jump about, so the first peas lie as single peas
      if (n && n < 40) for (let j = 0; j < c; j++) kids.push(el('circle', { cx: X(k / 10) + 26, cy: 292 - 14 * j, r: 6.5, fill: PEA }));
      else if (c) kids.push(el('rect', { x: X(k / 10) + 3, y: Y(c / n), width: 46, height: 300 - Y(c / n), fill: PEA, 'fill-opacity': 0.75 }));
    });
    kids.push(el('line', { x1: X(0), y1: Y(0), x2: X(1), y2: Y(0.2), stroke: LINE, 'stroke-width': 4, 'stroke-dasharray': '10 7' }));
    kids.push(text(X(0), 335, '0'), text(X(1), 335, '1'));
    svg.replaceChildren(...kids);
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String(i === rule)));
    once.disabled = many.disabled = rule < 0;
    if (rule < 0) { say.textContent = vi ? 'Đống đậu nào sẽ đi theo đường dốc? Hãy chọn một quy tắc rồi quay bánh lái.' : 'Which heap will follow the slope? Choose a rule, then push the wheel.'; return; }
    if (!n) { say.textContent = (vi ? 'Quy tắc: ' : 'The rule: ') + NAMES[rule] + (vi ? '. Chưa có hạt đậu nào.' : '. No pea yet.'); return; }
    if (n < 40) {
      const two = rule > 1 ? `, v = ${num(last.v, 2)}` : '';
      say.textContent = (vi ? `Số hạt đậu: ${n}. Lần cuối u = ${num(last.u, 2)}${two}, hạt đậu nằm ở ${num(last.x, 2)}.` : `Peas: ${n}. Last push u = ${num(last.u, 2)}${two}, and the pea lies at ${num(last.x, 2)}.`); return;
    }
    const low = num(100 * boxes[0] / n, 0), high = num(100 * boxes[9] / n, 0);
    let s = vi ? `Số hạt đậu: ${n}. Trong mỗi 100 hạt, ô thấp nhất có ${low} hạt, ô cao nhất có ${high} hạt. Đường dốc cần 1 và 19.` : `Peas: ${n}. Of each 100 peas the lowest box has ${low} and the highest has ${high}. The slope needs 1 and 19.`;
    if (FIT.every(i => full.has(i))) s += vi ? ' Hai quy tắc khác nhau làm ra cùng một đống.' : ' Two different rules make the same heap.';
    say.textContent = s;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, once, many)); draw();
});
