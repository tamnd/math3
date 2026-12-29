Tales.start('straight-first', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, M = 120, N = 160, MOST = 30, SQ = [24, 60, 92, 128];
  const range = n => Array.from({ length: n }, (_, i) => i), dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const dice = (i, j) => { const h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) >>> 0; return (Math.imul(h ^ h >>> 13, 1274126177) >>> 16) % 97; };
  // The same rules as in sums.py: the brightness of row i and column j, from 0 for black to 255 for white.
  function garden(i, j) {
    const half = q => Math.floor(q / 2), between = (x, a, b) => x >= a && x < b;
    let v = 208 - half(i);
    if ([[20, 24, 17], [22, 50, 12], [21, 142, 18], [23, 118, 9]].some(([a, b, r]) => (i - a) ** 2 + (j - b) ** 2 < r * r)) v = 66 + Math.floor(dice(i, j) * 70 / 96);
    if (i >= 20) v = i < 22 ? 118 : 174;
    if (i >= 46) v = Math.floor((i - 46) / 5) % 2 ? 132 : 106;
    if (between(i, 80, 90) && between(j, 6, 154)) v = 40 + Math.floor(dice(i, j) * 110 / 96);
    if (i >= 100) v = i < 102 ? 236 : between(j, 75, 85) ? 62 : 192;
    if (i >= 109) v = i % 4 === 1 ? 98 : 74;
    const x = Math.abs(j - 118), y = Math.abs(i - 36);
    if (between(i, 28, 46) && x <= 8 && (i >= 36 || x * x + y * y <= 70)) v = x === y ? 118 : 62;
    if (between(i, 56, 76) && between(j, 78, 82) || between(i, 54, 56) && between(j, 75, 85) || between(i, 57, 70) && between(j - 82 - half(i - 57), 0, 2)) v = 48;
    if (i === 38 && between(j, 98, 106) || between(i, 36, 38) && between(j, 100, 104)) v = 214;
    if (between(i, 39, 42) && between(j, 100, 104)) v = 196;
    if (between(i, 42, 54) && Math.abs(2 * j - 203) <= 3 + half(i - 42) || between(i, 44, 46) && between(j, 103, 107)) v = 62;
    if (between(i, 45, 50) && between(j, 106, 110) || between(i, 43, 48) && j === 157 - i) v = 180;
    return v;
  }
  const PICTURES = {
    garden: garden,
    slant: (i, j) => Math.abs(j - 20 - i) <= 1 ? 235 : 45,
    dice: (i, j) => 20 + Math.floor(dice(i + 300, j + 500) * 215 / 96),
  };
  // The heaviest pieces by the recipe of the tale: there and back, and in between the rows are made square to each other.
  function takeApart(a) {
    const k = MOST + 10, square = a.map(r => a.map(s => dot(r, s)));
    let b = range(k).map(i => Float64Array.from(range(M), j => i ? dice(i, j) - 48 : 1)), last = b;
    const straighten = v => { for (let p = 0; p < k; p++) { for (let twice = 0; twice < 2; twice++) for (let q = 0; q < p; q++) { const d = dot(v[p], v[q]); for (let i = 0; i < M; i++) v[p][i] -= d * v[q][i]; } const d = Math.sqrt(dot(v[p], v[p])) || 1; for (let i = 0; i < M; i++) v[p][i] /= d; } return v; };
    for (let t = 0; t < 14; t++) { last = straighten(b); b = last.map(v => Float64Array.from(square, r => dot(r, v))); }
    const cols = last, rows = cols.map(v => { const w = new Float64Array(N); for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) w[j] += v[i] * a[i][j]; return w; });
    for (let t = 0; t < 12; t++) for (let p = 0; p < k; p++) for (let q = p + 1; q < k; q++) {
      const g = dot(rows[p], rows[q]), x = dot(rows[p], rows[p]), y = dot(rows[q], rows[q]);
      if (g * g <= 1e-20 * x * y || g === 0) continue;
      const z = (y - x) / (2 * g), tan = (z >= 0 ? 1 : -1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + tan * tan), s = tan * c;
      for (const w of [rows, cols]) for (let i = 0; i < w[p].length; i++) { const e = w[p][i], f = w[q][i]; w[p][i] = c * e - s * f; w[q][i] = s * e + c * f; }
    }
    return range(k).map(i => ({ w: dot(rows[i], rows[i]), row: rows[i], col: cols[i] })).sort((p, q) => q.w - p.w).slice(0, MOST);
  }
  const store = {};
  const get = key => store[key] ??= (() => { const a = range(M).map(i => Float64Array.from(range(N), j => PICTURES[key](i, j))); return { a, pieces: takeApart(a), all: a.reduce((s, r) => s + dot(r, r), 0) }; })();
  let key = 'garden', k = 1, small = false;
  const canvas = el('canvas', { width: N, height: M, role: 'img', style: 'width:100%;height:auto;display:block;image-rendering:pixelated' }), pen = canvas.getContext('2d');
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('span'), how = el('span');
  const slider = el('input', { type: 'range', name: 'pieces', min: 0, max: MOST, step: 1, value: 1, 'aria-label': T('Number of pieces', 'Số mảnh'), oninput: e => { k = +e.target.value; draw(); } });
  const names = { garden: T('The garden', 'Khu vườn'), slant: T('A slanting line', 'Một nét xiên'), dice: T('Dots thrown with dice', 'Chấm gieo bằng xúc xắc') };
  const picks = Object.keys(names).map(n => el('button', { type: 'button', onclick: () => { key = n; small = false; draw(); } }, names[n]));
  const send = el('button', { type: 'button', onclick: () => { small = !small; draw(); } }, T('The small square, dot for dot', 'Ô vuông nhỏ, gửi từng chấm'));
  const whole = x => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',');
  const sum = (pieces, n) => { const g = range(M).map(() => new Float64Array(N)); for (const { row, col } of pieces.slice(0, n)) for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) g[i][j] += col[i] * row[j]; return g; };
  function words() {
    if (key === 'slant') return k < MOST ? T('Slowly it gets a little better, and it never jumps. All the pieces of a slanting line are nearly equal, so there is no heavy one that could come first.', 'Cứ tốt lên từng chút, không lần nào vọt lên. Các mảnh của một nét xiên nặng gần như nhau, nên chẳng có mảnh nặng nào để đi trước.') : T('Thirty pieces, and the line is still a smear. Put this one line along a row, and it would need one piece.', 'Ba mươi mảnh rồi mà nét ấy vẫn nhòe. Nếu nó nằm dọc theo một hàng thì chỉ cần một mảnh.');
    if (key === 'dice') return T('No row has anything to do with any other row, so no small number of pieces can describe them. Now go back to the garden and compare.', 'Chẳng hàng nào dính dáng đến hàng nào, nên vài mảnh không tả nổi chúng. Giờ hãy quay lại khu vườn mà so.');
    if (small) return k < 20 ? T('Now the corner is exact and the rest is not. For the small square alone one does not need many pieces.', 'Giờ góc ấy thì đúng từng chấm, chỗ khác thì chưa. Chỉ để xem ô vuông nhỏ thì không cần nhiều mảnh.') : T('Two lines that cross, a hat and a watering can. The handle of the pump is still missing, because nobody has asked for that corner.', 'Hai nét cắt nhau, một cái mũ và một bình tưới. Cần bơm thì vẫn thiếu, vì chưa ai xin góc ấy.');
    if (k === 0) return T('Nothing has arrived yet.', 'Chưa có gì đến cả.');
    if (k === 1) return T('One piece is only stripes along and stripes down. No garden can be seen yet.', 'Một mảnh chỉ là những sọc ngang và sọc dọc. Chưa thấy vườn đâu cả.');
    if (k < 5) return T('What lies straight along the rows and columns comes first: stripes, a wall, a dark square.', 'Cái gì nằm thẳng theo hàng, theo cột thì đến trước: các sọc, bức tường, một ô tối.');
    if (k < 10) return T('The pump is there. Something small begins to appear beside the dark square.', 'Cái bơm đã đến. Bên cạnh ô tối có cái gì nho nhỏ bắt đầu hiện ra.');
    if (k < 20) return T('The arch is round now, and the bed has its crumbs. Where is the handle of the pump?', 'Vòm cổng đã tròn, luống đất đã có những hạt vụn. Cái cần bơm đâu rồi?');
    return T('The slanting things are still missing: the handle of the pump and the two lines on the arch. Ask for the small square.', 'Vẫn thiếu những cái xiên: cần bơm và hai nét trên vòm cổng. Hãy xin ô vuông nhỏ.');
  }
  function draw() {
    const { a, pieces } = get(key), g = sum(pieces, k), dots = pen.createImageData(N, M);
    if (small) for (let i = SQ[0]; i < SQ[1]; i++) for (let j = SQ[2]; j < SQ[3]; j++) g[i][j] = a[i][j];
    let wrong = 0;
    for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const v = Math.max(0, Math.min(255, Math.round(g[i][j]))), p = 4 * (i * N + j); wrong += Math.abs(v - a[i][j]); dots.data[p] = dots.data[p + 1] = dots.data[p + 2] = v; dots.data[p + 3] = 255; }
    pen.putImageData(dots, 0, 0);
    if (small) { pen.strokeStyle = '#c2410c'; pen.strokeRect(SQ[2] - .5, SQ[0] - .5, SQ[3] - SQ[2] + 1, SQ[1] - SQ[0] + 1); }
    canvas.setAttribute('aria-label', T(`${names[key]}, made of ${k} pieces`, `${names[key]}, ghép từ ${k} mảnh`));
    slider.value = k; send.hidden = key !== 'garden'; send.setAttribute('aria-pressed', small);
    picks.forEach((b, i) => b.setAttribute('aria-pressed', Object.keys(names)[i] === key));
    const sent = k * (M + N + 1) + (small ? (SQ[1] - SQ[0]) * (SQ[3] - SQ[2]) : 0);
    how.textContent = T(`Pieces: ${k}`, `Số mảnh: ${k}`);
    out.textContent = T(`Sent: ${whole(sent)} of ${whole(M * N)} numbers. A dot is wrong by ${num(wrong / (M * N), 1)} of 255 on average.`, `Đã gửi: ${whole(sent)} trong ${whole(M * N)} con số. Trung bình mỗi chấm lệch ${num(wrong / (M * N), 1)} trên 255.`);
    say.textContent = words();
  }
  box.append(el('div', { class: 'row' }, ...picks), canvas, el('div', { class: 'row' }, how, slider), el('div', { class: 'row' }, send), el('div', { class: 'row' }, out), say);
  draw();
});
