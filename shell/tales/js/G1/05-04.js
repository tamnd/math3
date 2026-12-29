Tales.start('cricket', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#2e2d29', RED = '#c2410c', BLUE = '#1d4ed8', GOLD = '#c79a2b', N = 100000, G = (Math.sqrt(5) - 1) / 2, L = 36, W = 468, X = t => L + W * t;
  const big = n => n.toLocaleString(vi ? 'vi-VN' : 'en-GB'), btn = (s, f) => el('button', { type: 'button', onclick: () => { f(); draw(); } }, s);
  // the three walkers: a hop, and the number of hops in the closed piece [a, b], Infinity if there is no end to them
  const walk = [
    { en: 'to and fro', vi: 'đi đi lại lại', at: n => n % 2, ever: (a, b) => a === 0 || b === 1, few: () => [0, 0] },
    { en: 'creeping', vi: 'bò dần', at: n => 1 / n, ever: a => a === 0, few: (a, b) => { const l = Math.floor(1 / a + 1e-9); return [Math.max(0, l - Math.ceil(1 / b - 1e-9) + 1), l]; } },
    { en: 'without any order', vi: 'nhảy lung tung', at: n => (n * G) % 1, ever: () => true, few: () => [0, 0] },
  ];
  let mode = 'string', w = 2, piece = [[0, 1]], c = [1, 0, 0, 0, 0, 0], rank = 0, back = 0;
  const svg = el('svg', { viewBox: '0 0 540 220', role: 'img', 'aria-label': vi ? 'Con dế trên sợi dây hoặc trên con đường' : 'The cricket on the string or on the road' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const mb = ['string', 'road'].map((m, i) => btn((vi ? ['Sợi dây', 'Con đường'] : ['The string', 'The road'])[i], () => { mode = m; }));
  const wb = walk.map((o, i) => btn(o[lang], () => { w = i; piece = [[0, 1]]; }));
  const half = k => { const [a, b] = piece.at(-1), m = (a + b) / 2; piece.push(k ? [m, b] : [a, m]); };
  const left = btn(vi ? 'Giữ nửa trái' : 'Keep the left half', () => half(0)), right = btn(vi ? 'Giữ nửa phải' : 'Keep the right half', () => half(1)), undo = btn(vi ? 'Quay lại một bước' : 'One step back', () => piece.pop());
  const next = btn(vi ? 'Nhà kế tiếp' : 'Next house', () => { c[0]++; rank = 0; back = 0; });
  const ever = btn(vi ? 'Cứ thế mãi' : 'And so on for ever', () => { rank++; c[rank]++; c.fill(0, 0, rank); back = 0; });
  const hopBack = btn(vi ? 'Nhảy lùi' : 'Hop back', () => { const k = c.findIndex(d => d > 0); c[k]--; if (k) c[k - 1] = 4; rank = 0; back++; });
  const home = btn(vi ? 'Về nhà số 1' : 'Back to number 1', () => { c = [1, 0, 0, 0, 0, 0]; rank = 0; back = 0; });
  const rowW = el('div', { class: 'row' }, ...wb), rowS = el('div', { class: 'row' }, left, right, undo), rowR = el('div', { class: 'row' }, next, ever, hopBack, home);
  const cricket = (x, y, s = .8) => {
    const g = el('g', { transform: `translate(${x} ${y}) scale(${s})`, stroke: INK, 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }), p = (d, a = {}) => g.append(el('path', { d, ...a }));
    p('M-5 -8 L-17 -23 L-23 0 M3 -6 L6 0 M9 -7 L13 0', { 'stroke-width': 2.4 }); p('M-20 -7 C-10 -19 6 -19 15 -13 C15 -6 4 -3 -20 -7 Z', { fill: '#aeb8bd' });
    g.append(el('circle', { cx: 17, cy: -13, r: 6, fill: '#aeb8bd' })); p('M20 -18 C26 -28 31 -28 35 -25 M17 -19 C20 -31 25 -34 30 -34'); p('M-2 -16 L-2 -23 C-12 -23 -12 -32 -2 -25 C8 -32 8 -23 -2 -23', { fill: GOLD });
    return g;
  };
  const tick = (x, y, h, col = INK, sw = 1.6) => el('line', { x1: x, y1: y - h, x2: x, y2: y + h, stroke: col, 'stroke-width': sw }), knob = (x, y) => el('circle', { cx: x, cy: y, r: 7, fill: GOLD, stroke: INK, 'stroke-width': 1.5 });
  const label = (x, y, s, size = 15, anchor = 'middle', fill = INK) => el('text', { x, y, 'font-size': size, 'text-anchor': anchor, fill }, s);
  function string() {
    const o = walk[w], [a, b] = piece.at(-1), step = piece.length - 1, inf = o.ever(a, b), Y = 62, Z = 172, kids = [], hops = Array.from({ length: 60 }, (_, i) => o.at(i + 1));
    let d = ''; for (let i = 0; i < 14; i++) { const p = X(hops[i]), q = X(hops[i + 1]); d += `M${p} ${Y} Q${(p + q) / 2} ${Y - 14 - Math.abs(p - q) * .19} ${q} ${Y} `; }
    kids.push(el('path', { d, stroke: '#8d8a80', 'stroke-width': 1.3, fill: 'none', opacity: .65 }), el('line', { x1: X(0), y1: Y, x2: X(1), y2: Y, stroke: RED, 'stroke-width': 4 }), ...hops.map(t => tick(X(t), Y, 5)), knob(X(0), Y), knob(X(1), Y), label(X(0) - 17, Y + 5, '0'), label(X(1) + 17, Y + 5, '1'));
    // the piece, and the same piece under the glass
    const p = X(a), q = Math.max(X(b), p + 2), col = inf ? BLUE : RED;
    kids.push(el('polygon', { points: `${p},${Y + 20} ${q},${Y + 20} ${X(1)},${Z - 24} ${X(0)},${Z - 24}`, fill: col, opacity: .1 }), el('rect', { x: p, y: Y + 11, width: q - p, height: 9, fill: col, opacity: .8 }), el('rect', { x: X(0), y: Z - 24, width: W, height: 48, fill: '#fffdf7', stroke: col, 'stroke-width': 2 }), el('line', { x1: X(0), y1: Z, x2: X(1), y2: Z, stroke: RED, 'stroke-width': 4 }));
    let seen = 0, count = 0; const cols = new Set();
    for (let n = 1; n <= N; n++) { const t = o.at(n); if (t < a || t > b) continue; count++; if (seen < 150) { const x = Math.round((t - a) / (b - a) * W * 2) / 2; if (!cols.has(x)) { cols.add(x); seen++; } } }
    cols.forEach(x => kids.push(tick(L + x, Z, 11, INK, 1.5)));
    const dig = Math.min(5, step); kids.push(label(X(0), Z + 41, num(a, a === 0 ? 0 : dig), 15, 'start'), label(X(1), Z + 41, num(b, b === 1 ? 0 : dig), 15, 'end'));
    if (cols.size) { const xs = [...cols], x = xs.at(-1); kids.push(cricket(Math.min(L + x, 500), Z - 9, .72)); }
    let m;
    if (!inf) { const [f, l] = o.few(a, b); m = f ? (vi ? `Chỉ ${f} bước nhảy rơi vào đây. Sau bước thứ ${l}, nó không bao giờ về nữa. Hãy quay lại và giữ nửa kia.` : `Only ${f} ${f === 1 ? 'hop lands' : 'hops land'} here. After hop number ${l} he never comes back. Go back and keep the other half.`) : (vi ? 'Không bước nào rơi vào đây. Hãy quay lại và giữ nửa kia.' : 'No hop ever lands here. Go back and keep the other half.'); }
    else {
      m = vi ? `Trong ${big(N)} bước đầu, có ${big(count)} bước rơi vào khúc này, và nó sẽ còn về mãi.` : `Of the first ${big(N)} hops, ${big(count)} land in this piece, and he will come back for ever.`;
      m += step >= 10 ? (vi ? ` Bắt được rồi! Khúc này chưa bằng một phần nghìn sợi dây.` : ' Caught! The piece is shorter than a thousandth of the string.') : step ? (vi ? ` Đã chia đôi ${step} lần.` : ` Halved so far: ${step}.`) : (vi ? ' Giờ hãy chọn một nửa.' : ' Now choose a half.');
    }
    left.disabled = right.disabled = !inf || step >= 10; undo.disabled = !step;
    return [kids, m];
  }
  function name() {
    const s = c.map((d, k) => !d ? '' : k === 0 ? String(d) : 'ω' + (k > 1 ? '⁰¹²³⁴⁵'[k] : '') + (d > 1 ? '·' + d : '')).filter(Boolean).reverse().join(' + ');
    return s;
  }
  function road() {
    const Y = 128, kids = [], top = c.findLastIndex(d => d > 0), Q = Math.max(.6, 1 - 1 / (1 + Math.max(...c))), sticks = [];
    // [0, ω^k) fills the width: ω blocks, each one Q times as wide as the one before
    (function lay(x, wide, k, r) {
      sticks.push([x, wide, r]); if (!k) return;
      for (let i = 0, y = x, u = wide * (1 - Q); u > (k > 1 ? 1.6 : .8); i++, y += u, u *= Q) i ? lay(y, u, k - 1, k - 1) : lay(y, u, k - 1, -1);
    })(0, W, top + 1, -1);
    let x = 0, u = W; for (let k = top; k >= 0; k--) { x += u * (1 - Q ** c[k]); u *= Q ** c[k] * (1 - Q); }
    for (const [t, wide, r] of sticks) if (r >= 0 && t > 0) kids.push(el('line', { x1: L + t, y1: Y, x2: L + t, y2: Y - (12 + 13 * r) * Math.max(.45, Math.min(1, (wide / 26) ** .3)), stroke: r ? RED : INK, 'stroke-width': Math.max(.6, Math.min(3, .8 + wide / 26 + r * .25)) }));
    kids.push(el('line', { x1: L, y1: Y, x2: L + W, y2: Y, stroke: INK, 'stroke-width': 2 }), el('rect', { x: L, y: Y + 10, width: Math.max(0, x - 3), height: 12, fill: BLUE, opacity: .75 }));
    const h = L + x; kids.push(el('path', { d: `M${h - 9} ${Y} v-14 h18 v14 Z`, fill: '#fff', stroke: INK, 'stroke-width': 1.6 }), el('path', { d: `M${h - 13} ${Y - 13} L${h} ${Y - 26} L${h + 13} ${Y - 13} Z`, fill: c[0] ? GOLD : INK, stroke: INK, 'stroke-width': 1.6 }), cricket(h - 2, Y - 27, .72));
    kids.push(el('path', { d: `M${Math.min(h + 10, L + W - 14)} ${Y + 16} H${L + W + 12} m-9 -6 l9 6 l-9 6`, fill: 'none', stroke: INK, 'stroke-width': 2.4 }), label(Math.min(Math.max(h, 70), 470), Y + 52, name(), 22));
    const who = c[1] === 1 && top === 1 && !c[0] ? (vi ? ' Đây là nhà bác thợ rèn.' : ' This is the blacksmith\'s.') : c[1] === 2 && top === 1 && !c[0] ? (vi ? ' Đây là nhà bác thợ xay.' : ' This is the miller\'s.') : '', first = top === 0 && c[0] === 1;
    let m;
    if (back) m = (first ? (vi ? 'Về tới nhà số 1. Hết đường. ' : 'Number 1, and no way on. ') : (vi ? `Nhà ${name()}.${who} ` : `House ${name()}.${who} `)) + (vi ? `Đã nhảy lùi ${back} bước.` : `Hops back: ${back}.`) + (first ? '' : c[0] ? '' : (vi ? ' Từ đây con dế phải chọn: nhà ngay trước thì không có.' : ' From here the cricket has to choose, because there is no house just before this one.'));
    else m = (vi ? `Nhà ${name()}.${who} ` : `House ${name()}.${who} `) + (first ? (vi ? 'Chưa có ai ở phía sau. Hãy lên đường.' : 'There is nobody behind you yet. Set out.') : (vi ? 'Tấm thảm của nhà này che mọi nhà phía sau, còn chính nó thì trơ ra. Trước mặt bạn, con đường vẫn dài đúng như lúc bắt đầu.' : 'The rug of this house covers all the houses behind you, and the house itself is bare. In front of you the road is exactly as long as at the start.'));
    next.disabled = c[0] >= 25; ever.disabled = rank >= 5 || c[rank + 1] >= 25; hopBack.disabled = home.disabled = first;
    return [kids, m];
  }
  function draw() {
    const s = mode === 'string', [kids, m] = s ? string() : road();
    svg.replaceChildren(...kids); say.textContent = m; rowW.style.display = rowS.style.display = s ? '' : 'none'; rowR.style.display = s ? 'none' : '';
    mb.forEach((b, i) => b.setAttribute('aria-pressed', (i === 0) === s)); wb.forEach((b, i) => b.setAttribute('aria-pressed', i === w));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...mb), rowW, rowS, rowR); draw();
});
