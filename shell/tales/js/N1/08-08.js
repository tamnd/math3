Tales.start('bend-pieces', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 270;
  // the drive: minutes, metres and the speed in between (see sums.py of 8.3)
  const T = [[0, 0, 0], [4, 27, 900], [10, 27, 3600], [13, 0, 4275], [14, -13.5, 4162.5], [15, 0, 4050], [19, 27, 4950], [26, 27, 8100], [30, 0, 9000]];
  const pole = t => { let k = 0; while (k < T.length - 2 && T[k + 1][0] <= t) k++; const [a, u, s] = T[k], [b, v] = T[k + 1], w = u + (v - u) * (t - a) / (b - a); return (s + (u + w) / 2 * 1000 / 60 * (t - a)) / 75; };
  const r3 = Math.sqrt(3);
  const LIST = [                                                               // dots, function, right bend of each piece: 0 straight, 1 rope, 2 bridge
    { tag: vi ? 'Chuyến đi của Oliver' : "Oliver's drive", f: pole, at: T.map(r => r[0]), bend: [1, 0, 2, 2, 1, 1, 0, 2], mid: [10, 19], lo: 40, hi: 70,
      hint: vi ? 'Nhanh lên từ 0 đến 4. Đi đều đến 10. Chậm lại đến 13. Lùi, nhanh lên đến 14. Lùi, chậm lại đến 15. Nhanh lên đến 19. Đi đều đến 26. Chậm lại đến 30.' : 'Faster from 0 to 4. Even until 10. Slower until 13. Backwards and faster until 14. Backwards and slower until 15. Faster until 19. Even until 26. Slower until 30.' },
    { tag: 'x³ − 3x', f: x => x ** 3 - 3 * x, at: [-2, -1, 0, 1, 2], bend: [2, 2, 1, 1], hint: vi ? 'Đạo hàm cấp hai là 6x.' : 'The second derivative is 6x.' },
    { tag: 'x⁴ − 4x³', f: x => x ** 4 - 4 * x ** 3, at: [-1, 0, 2, 3, 4], bend: [1, 2, 1, 1], hint: vi ? 'Đạo hàm cấp hai là 12x(x − 2).' : 'The second derivative is 12x(x − 2).' },
    { tag: 'x : (1 + x²)', f: x => x / (1 + x * x), at: [-5, -r3, -1, 0, 1, r3, 5], bend: [2, 1, 1, 2, 2, 1], hint: vi ? 'Dấu của đạo hàm cấp hai là dấu của 2x(x² − 3). Chú ý hai điểm cách số không 1,73.' : 'The second derivative has the sign of 2x(x² − 3). Look out for the two dots that are 1.73 away from nought.' },
  ];
  let i = 0, zoom = false, pick = 0, set = LIST.map(L => L.bend.map(() => 0));
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Các chấm và những đoạn nối giữa chúng' : 'Dots and the pieces between them' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), hint = el('p', {});
  const t = (x, y, s, size = 14, c = '#3b3a36', q = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': q, fill: c }, s);
  const button = (s, g) => el('button', { type: 'button', onclick: g }, s);
  const NAME = vi ? ['thẳng', 'dây võng', 'cái cầu'] : ['straight', 'rope', 'bridge'], label = x => Number.isInteger(x) ? num(x, 0) : num(x, 2);
  // the piece k as it is chosen: the true curve, its mirror image in the chord, or a gentle bow
  const height = (L, k, x, how) => {
    const a = L.at[k], b = L.at[k + 1], y0 = L.f(a), y1 = L.f(b), chord = y0 + (y1 - y0) * (x - a) / (b - a), right = L.bend[k];
    if (!how) return chord;
    if (right) return how === right ? L.f(x) : 2 * chord - L.f(x);
    return chord + (how === 1 ? -1 : 1) * 24 * (x - a) * (b - x) / (b - a) ** 2;
  };
  const turn = k => { pick = k; set[i][k] = (set[i][k] + 1) % 3; draw(); };
  function draw() {
    const L = LIST[i], S = set[i], c = [], n = L.at.length, wide = L.mid && zoom;
    const a = wide ? L.mid[0] : L.at[0], b = wide ? L.mid[1] : L.at[n - 1], ys = L.at.map(L.f), low = wide ? L.lo : Math.min(...ys), top = wide ? L.hi : Math.max(...ys);
    const X = x => 30 + (x - a) / (b - a) * 360, Y = y => 226 - (y - low) / (top - low) * 190;
    if (low < 0) c.push(el('line', { x1: 20, y1: Y(0), x2: 400, y2: Y(0), stroke: '#d8d5cc', 'stroke-width': 1.6 }));
    for (let k = 0; k < n - 1; k++) {
      if (L.at[k] < a || L.at[k + 1] > b) continue;
      let d = ''; for (let j = 0; j <= 40; j++) { const x = L.at[k] + (L.at[k + 1] - L.at[k]) * j / 40; d += `${j ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(height(L, k, x, S[k])).toFixed(1)}`; }
      const col = ['#8d8a86', '#1d4ed8', '#c2410c'][S[k]];
      if (k === pick) c.push(el('path', { d, fill: 'none', stroke: '#f6d66b', 'stroke-width': 13, 'stroke-linecap': 'round' }));
      c.push(el('path', { d, fill: 'none', stroke: col, 'stroke-width': 4.5 }), el('path', { d, fill: 'none', stroke: '#000', 'stroke-opacity': 0, 'stroke-width': 26, style: 'cursor:pointer', onclick: () => turn(k) }));
    }
    L.at.forEach((x, k) => { if (x >= a && x <= b) c.push(el('circle', { cx: X(x), cy: Y(ys[k]), r: 5.5, fill: '#fffdf7', stroke: '#3b3a36', 'stroke-width': 2, 'pointer-events': 'none' }), ...(L.mid && !zoom && x === 14 ? [] : [t(X(x) + (L.mid && !zoom ? { 13: -5, 15: 5 }[x] || 0 : 0), 256, label(x), 13)])); });
    svg.replaceChildren(...c);
    const bad = S.filter((v, k) => v !== L.bend[k]).length, left = S.filter((v, k) => !v && L.bend[k]).length, corners = L.at.slice(1, -1).filter((x, k) => S[k] !== L.bend[k] || S[k + 1] !== L.bend[k + 1]).length;
    const from = label(L.at[pick]), to = label(L.at[pick + 1]);
    let s = vi ? `Đoạn từ ${from} đến ${to}: ${NAME[S[pick]]}. ` : `Piece from ${from} to ${to}: ${NAME[S[pick]]}. `;
    if (!bad) s += (vi ? 'Không còn chỗ gãy nào. Bức chân dung xong rồi!' : 'No corner is left. The portrait is ready!') + [vi ? ' Ở phút 14 cái cầu thành sợi dây.' : ' At minute 14 the bridge becomes a rope.', vi ? ' Điểm uốn ở số không.' : ' The inflection point is at nought.', vi ? ' Ở số không nó nằm phẳng, thế mà không có đồi cũng không có chỗ trũng.' : ' At nought it is flat, and still there is no hill and no hollow.', vi ? ' Có ba điểm uốn.' : ' There are three inflection points.'][i];
    else if (left) s += vi ? `Còn ${corners} chấm có thể bị gãy.` : `There may be a corner at ${corners} ${corners === 1 ? 'dot' : 'dots'}.`;
    else s += vi ? `Vẫn còn chỗ gãy. ${bad} đoạn chưa đúng.` : `There is still a corner. ${bad} ${bad === 1 ? 'piece is' : 'pieces are'} not right.`;
    say.textContent = s; hint.textContent = L.hint;
    tags.forEach((e, k) => e.setAttribute('aria-pressed', k === i));
    glass.hidden = !L.mid; glass.setAttribute('aria-pressed', zoom);
  }
  const tags = LIST.map((L, k) => button(L.tag, () => { i = k; pick = 0; zoom = false; draw(); }));
  const step = d => () => { const L = LIST[i], m = L.bend.length; do pick = (pick + d + m) % m; while (L.mid && zoom && (L.at[pick] < L.mid[0] || L.at[pick + 1] > L.mid[1])); draw(); };
  const glass = button(vi ? 'Kính lúp' : 'Strong glass', () => { zoom = !zoom; if (zoom && (pick < 2 || pick > 5)) pick = 2; draw(); });
  box.append(el('div', { class: 'row' }, ...tags), svg, say, hint, el('div', { class: 'row' }, button(vi ? '← Đoạn trước' : '← Piece before', step(-1)), button(vi ? 'Bẻ cong' : 'Bend it', () => turn(pick)), button(vi ? 'Đoạn sau →' : 'Next piece →', step(1)), glass, button(vi ? 'Làm lại' : 'Start again', () => { set[i] = LIST[i].bend.map(() => 0); pick = 0; draw(); })));
  draw();
});
