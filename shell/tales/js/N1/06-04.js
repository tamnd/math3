Tales.start('rope-length', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 330, T = 178;
  // the heights at the 65 poles of the path, one pole for each 32 metres
  const poles = [800, 805, 810, 815, 820, 827, 835, 843, 851, 862, 874, 887, 901, 915, 929, 941, 952, 962, 972, 981, 990, 999, 1007, 1014, 1020, 1024, 1026, 1024, 1020, 1014, 1007, 1000, 993, 986, 980, 976, 974, 975, 978, 982, 987, 992, 997, 1005, 1014, 1025, 1037, 1049, 1062, 1075, 1088, 1102, 1117, 1133, 1149, 1165, 1181, 1197, 1213, 1229, 1244, 1258, 1272, 1286, 1300];
  // name, height, first place, last place, staff, first rope, lowest and highest height of the picture
  const slopes = [
    [vi ? 'Con đường của mình' : 'Our path', x => { const i = Math.min(63, Math.floor(x / 32)); return poles[i] + (x - 32 * i) / 32 * (poles[i + 1] - poles[i]); }, 0, 2048, 4, 32, 760, 1330],
    [vi ? 'Vách Băng' : 'The Ice Wall', x => 1 / x, 0, 1, .5, .32, 0, 12],
    [vi ? 'Vách Băng, dừng ở 10 cm' : 'The Ice Wall, end at 10 cm', x => 1 / x, .1, 1, .5, .32, 0, 12],
    [vi ? 'Dốc ở chân' : 'Steep at the foot', x => Math.sqrt(x), 0, 1, .1, .32, 0, 1.15]];
  let k = 0, rope = 32, folds = 0, seen = null;
  const cut = (x, n) => num(x, Math.abs(x - Math.round(x)) < 1e-6 ? 0 : n), size = d => d >= 1 ? `${cut(d, 2)} m` : d >= .01 - 1e-9 ? `${cut(d * 100, 1)} cm` : `${cut(d * 1000, 1)} mm`;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Ở trên là cả sườn dốc. Ở dưới là kính lúp soi vào chỗ sợi dây lên cao nhất' : 'Above, the whole slope. Below, a magnifying glass at the place where the rope rises the most' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, g) => el('button', { type: 'button', onclick: g }, s);
  const text = (x, y, s, size = 16, c = '#3b3a36', a = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': a, fill: c }, s);
  const seg = (x1, y1, x2, y2, c, w = 2) => el('line', { x1, x2, y1, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' });
  // the place where a rope of length r rises or falls the most; at the wall there is always a worse one, so Edmund takes the place one rope from the wall
  function worst(r) {
    const [, f, a, b] = slopes[k];
    if (k === 1) return [r, Math.abs(f(2 * r) - f(r))];
    let best = [a, -1]; const n = k === 0 ? b - r : 2000;
    for (let i = 0; i <= n; i++) { const x = a + (b - r - a) * i / n, d = Math.abs(f(x + r) - f(x)); if (d > best[1] + 1e-9) best = [x, d]; }
    return best;
  }
  function draw() {
    const [, f, a, b, e, , lo, hi] = slopes[k], open = k === 1, X = x => 20 + (k === 0 ? x / b : x) * 380, Y = h => 168 - (h - lo) / (hi - lo) * 156;
    const c = [el('rect', { x: 0, y: 0, width: W, height: 172, fill: '#f3f6f8' })];
    if (k === 1 || k === 2) c.push(el('rect', { x: 0, y: 0, width: 20, height: 172, fill: '#a9cbe0' }));
    let d = '';
    for (let i = 0; i <= 512; i++) { const x = a + (b - a) * i / 512; if (open && i === 0 || f(x) > hi) continue; d += `${d ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`; }
    c.push(el('path', { d, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 3 }));
    if (k === 2) c.push(el('circle', { cx: X(a), cy: Y(f(a)), r: 5, fill: '#1d4ed8' }));
    c.push(seg(0, 172, W, 172, '#3b3a36'));
    if (!seen) c.push(text(W / 2, 260, vi ? `sợi dây: ${size(rope)}` : `rope: ${size(rope)}`, 20, '#c2410c'));
    else {
      const [x, rise] = seen, ok = rise <= e + 1e-9, m = x + rope / 2, mid = (f(x) + f(x + rope)) / 2, px = Math.min(X(m), W - 14), py = Math.max(16, Y(mid));
      c.push(el('circle', { cx: px, cy: py, r: 11, fill: 'none', stroke: ok ? '#15803d' : '#c2410c', 'stroke-width': 3 }), seg(px, py + 11, 210, T + 8, '#b9c3ca', 1.5));
      // the glass: three ropes wide, and high enough for the staff and for the rope
      const s = Math.max(e, rise), gx = u => 210 + (u - m) / rope * 110, gy = h => T + 78 - (h - mid) / s * 100;
      c.push(el('rect', { x: 45, y: T + 6, width: 330, height: 144, rx: 10, fill: '#fffdf7', stroke: '#3b3a36', 'stroke-width': 1.5 }));
      c.push(el('rect', { x: gx(x) - 26, y: gy(mid + e / 2), width: 162, height: 100 * e / s, fill: '#d9a514', opacity: .35 }));
      let g = '';
      for (let i = 0; i <= 300; i++) { const u = m + (i / 100 - 1.5) * rope; if (u < a || u > b || open && u <= 0) continue; const y = gy(f(u)); if (y < T + 8 || y > T + 148) { if (g && u > m) break; g = u > m ? g : ''; continue; } g += `${g ? 'L' : 'M'}${gx(u).toFixed(1)} ${y.toFixed(1)}`; }
      c.push(el('path', { d: g, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 3 }), seg(gx(x), gy(f(x)), gx(x + rope), gy(f(x + rope)), ok ? '#15803d' : '#c2410c', 4));
      c.push(text(64, T + 142, size(rope), 16, '#c2410c', 'start'));
    }
    svg.replaceChildren(...c);
  }
  function fold() {
    if (folds >= 12) { say.textContent = vi ? 'Sợi dây đã gấp mười hai lần. Nó dày hơn cả chiều dài rồi, không gấp được nữa.' : 'The rope has been folded twelve times. It is thicker than it is long, and it does not fold any more.'; return; }
    rope /= 2; folds++; seen = null;
    say.textContent = vi ? `Đã gấp ${folds} lần. Bây giờ sợi dây dài ${size(rope)}.` : `Folded ${folds} ${folds === 1 ? 'time' : 'times'}. The rope is now ${size(rope)} long.`; draw();
  }
  function ask() {
    const [, , a, b, e] = slopes[k]; seen = worst(rope);
    const [x, d] = seen, at = k === 0 ? (vi ? `giữa cọc ${Math.floor(x / 32)} và cọc ${Math.floor(x / 32) + 1}` : `between pole ${Math.floor(x / 32)} and pole ${Math.floor(x / 32) + 1}`) : k === 3 ? (vi ? 'ở ngay chân dốc' : 'at the foot') : (vi ? `cách vách ${size(x)}` : `${size(x)} from the wall`);
    if (d <= e + 1e-9) say.textContent = (vi ? `Edmund tìm khắp nơi mà không thấy gì. Chỗ tệ nhất là ${at}, và ở đó hai đầu dây chỉ chênh ${size(d)}. Một sợi dây ${size(rope)} vừa cho mọi chỗ!` : `Edmund looks everywhere and finds nothing. The worst place is ${at}, and there the two ends are only ${size(d)} apart in height. One rope of ${size(rope)} is right for all places!`)
      + (k === 2 ? (vi ? ' Vẫn vách băng ấy, nhưng bây giờ con đường có đầu thứ hai.' : ' It is the same wall, but now the path has its second end.') : k === 3 ? (vi ? ' Chân dốc dựng đứng như một bức tường, thế mà không sao.' : ' The foot is as steep as a wall, and it does no harm.') : '');
    else say.textContent = (vi ? `"Đây ạ!" Edmund nói. ${at[0].toUpperCase() + at.slice(1)}, hai đầu dây chênh nhau ${size(d)}. Cây thước chỉ dài ${size(e)}.` : `"Here, please!" says Edmund. ${at[0].toUpperCase() + at.slice(1)} the two ends are ${size(d)} apart in height. The staff has only ${size(e)}.`)
      + (k === 1 && folds >= 6 ? (vi ? ' Bạn càng gấp, ông ấy càng đến gần vách hơn. Ở đây không ai thắng được Edmund.' : ' The more you fold, the nearer to the wall he goes. Here nobody wins against Edmund.') : '');
    draw();
  }
  function start(i) {
    k = i; rope = slopes[k][5]; folds = 0; seen = null; tabs.forEach((x, j) => x.setAttribute('aria-pressed', i === j));
    say.textContent = vi ? `Cây thước dài ${size(slopes[k][4])}, sợi dây dài ${size(rope)}. Gấp dây, hoặc để Edmund tìm một chỗ tệ.` : `The staff is ${size(slopes[k][4])} long, the rope ${size(rope)}. Fold the rope, or let Edmund look for a bad place.`; draw();
  }
  const tabs = slopes.map(([s], i) => button(s, () => start(i)));
  box.append(el('div', { class: 'row' }, ...tabs), svg, say, el('div', { class: 'row' }, button(vi ? 'Gấp đôi sợi dây' : 'Fold the rope', fold), button(vi ? 'Để Edmund tìm' : 'Let Edmund look', ask), button(vi ? 'Làm lại' : 'Again', () => start(k))));
  start(0);
});
