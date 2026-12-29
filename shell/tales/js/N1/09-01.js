Tales.start('grow-a-copy', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 480, H = 330, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4f7c';
  // corner: the numbers floor by floor. a: the place, x and y: the frame, f: the true curve
  const rounds = [
    { corner: [1, 3, 6, 6], a: 1, x: [-1, 3], y: [-3, 12], f: x => x ** 3 },
    { corner: [1, 1, 2, 6], a: 0, x: [-1.5, 0.95], y: [-3, 12], f: x => 1 / (1 - x) },
    { corner: [1, 0, -1, 0], a: 0, x: [-4, 4], y: [-4, 3], f: Math.cos },
    { corner: [0, 1, 0, -1], a: 0, x: [0, 4.7], y: [-4, 3], f: Math.sin, way: true }];
  const part = [1, 1, 2, 6];
  let k = 0, i = 0, n = [], open = false;      // n[j] counts in parts: the number before u^j is n[j] / part[j]
  const r = () => rounds[k], c = j => n[j] / part[j], P = x => n.reduce((s, _, j) => s + c(j) * (x - r().a) ** j, 0);
  const frac = (p, q) => { let a = Math.abs(p), b = q; while (b) [a, b] = [b, a % b]; const s = p < 0 ? '−' : ''; p = Math.abs(p) / (a || 1); q /= (a || 1); return s + (q === 1 ? p : `${p}/${q}`); };
  const POW = ['', 'u', 'u²', 'u³'];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Đường cong màu xanh và bản sao màu đỏ' : 'The curve in blue and your copy in red' });
  const ask = el('p', {}), corner = el('p', {}), sum = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), here = el('b', {});
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const FLOOR = vi ? ['độ cao', 'độ dốc', 'độ cong', 'tầng thứ tư'] : ['height', 'slope', 'bend', 'fourth floor'];
  function draw() {
    const [x0, x1] = r().x, [y0, y1] = r().y, X = x => 24 + (W - 48) * (x - x0) / (x1 - x0), Y = y => H - 34 - (H - 50) * (y - y0) / (y1 - y0), s = [];
    const path = (f, col, w) => { let d = '', pen = false; for (let j = 0; j <= 240; j++) { const x = x0 + (x1 - x0) * j / 240, y = f(x); if (y < y0 || y > y1) { pen = false; continue; } d += (pen ? ' L' : ' M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); pen = true; } if (d) s.push(el('path', { d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })); };
    s.push(el('line', { x1: X(x0), y1: Y(0), x2: X(x1), y2: Y(0), stroke: '#bdb6a6', 'stroke-width': 1.5 }));
    if (open) path(r().f, BLUE, 8);
    path(P, RED, 3.4);
    const aHere = r().corner[0];
    s.push(el('circle', { cx: X(r().a), cy: Y(aHere), r: 7, fill: INK }));
    for (let x = Math.ceil(x0); x <= x1; x++) s.push(el('text', { x: X(x), y: H - 10, 'text-anchor': 'middle', 'font-size': 17, fill: INK }, r().way ? `${40 * x} m` : String(x).replace('-', '−')));
    svg.replaceChildren(...s);
    const t = n.map((a, j) => a ? (Math.abs(a) === part[j] && j ? (a < 0 ? '−' : '') : frac(a, part[j]) + (j && a % part[j] ? ' ' : '')) + POW[j] : '').filter(Boolean);
    sum.textContent = (vi ? 'Bản sao của bạn: ' : 'Your copy: ') + (t.length ? t.join(' + ').replace(/\+ −/g, '− ') : '0');
    here.textContent = `${j2()}: ${frac(n[i], part[i])}`;
  }
  const j2 = () => i ? (vi ? `Trước ${POW[i]}` : `Before ${POW[i]}`) : (vi ? 'Số đầu tiên' : 'First number');
  const pick = d => { i = Math.min(3, Math.max(0, i + d)); draw(); };
  const change = d => { n[i] = Math.min(8 * part[i], Math.max(-8 * part[i], n[i] + d)); open = false; say.textContent = ''; draw(); };
  function lay() {
    open = true; draw();
    const bad = n.findIndex((a, j) => a / part[j] * [1, 1, 2, 6][j] !== r().corner[j]), show = x => String(x).replace('-', '−');
    if (bad >= 0) {
      const got = n[bad], want = r().corner[bad];
      say.textContent = (vi ? `Tầng đầu tiên chưa khớp là ${FLOOR[bad]}. Bản sao của bạn có ${show(got)}, còn góc giấy ghi ${show(want)}.` : `The first floor that does not fit is the ${FLOOR[bad]}. Your copy has ${show(got)}, and the corner says ${show(want)}.`)
        + (bad >= 2 && got === want * part[bad] ? (vi ? ` Bạn viết y nguyên con số ${show(want)}. Nhưng đi xuống ${bad} tầng thì có một số ${part[bad]} rơi ra.` : ` You have written the ${show(want)} as it stands. But on the way down ${bad} floors a ${part[bad]} falls out.`) : '');
      return;
    }
    let far = r().x[1];
    for (let x = r().a; x <= r().x[1]; x += 0.001) if (Math.abs(P(x) - r().f(x)) > 0.05) { far = x; break; }
    say.textContent = [
      vi ? 'Khớp cả bốn tầng, và bản sao nằm đè lên đường cong ở mọi chỗ. Đó là x · x · x, vì dưới tầng thứ tư toàn là số không.' : 'All four floors fit, and the copy lies on the curve everywhere. It is x · x · x, because below the fourth floor there are only noughts.',
      vi ? `Khớp cả bốn tầng. Cả bốn số đều là 1. Sang bên phải, bản sao đi cùng đường cong đến ${num(far, 2)} thì lệch quá 0,05. Đến 1 thì đường cong lên trời, còn bản sao thì không hay biết gì.` : `All four floors fit, and all four numbers are 1. To the right the copy goes along until ${num(far, 2)}, and from there it is wrong by more than 0.05. At 1 the curve goes into the sky, and the copy knows nothing about it.`,
      vi ? `Khớp cả bốn tầng. Bản sao là một cái cầu, và nó đi cùng đường cong đến ${num(far, 2)}. Rồi đường cong quay lên, còn cái cầu thì cứ rơi mãi.` : `All four floors fit. The copy is a bridge, and it goes along until ${num(far, 2)}. Then the curve turns up again, and the bridge goes on falling.`,
      vi ? `Khớp cả bốn tầng. Bản sao đúng trong khoảng 5 xăng-ti-mét cho đến mét thứ ${Math.floor(far * 40)}. Nó thấy ngọn đồi, nhưng thấp quá và sớm quá.` : `All four floors fit. The copy is right within 5 centimetres until metre ${Math.floor(far * 40)}. It sees the hill, but too low and too early.`][k];
  }
  function go(m) {
    k = (m + rounds.length) % rounds.length; i = 0; n = [0, 0, 0, 0]; open = false; say.textContent = '';
    ask.textContent = (vi ? `Lượt ${k + 1}. ` : `Round ${k + 1}. `) + [
      vi ? 'Đường đi bí mật của Oliver, đứng ở chỗ 1.' : "Oliver's secret curve, and you stand at 1.",
      vi ? 'Một đường cong lạ, đứng ở chỗ 0.' : 'A strange curve, and you stand at 0.',
      vi ? 'Bạn đang đứng trên đỉnh một ngọn đồi, ở chỗ 0.' : 'You stand on top of a hill, at 0.',
      vi ? 'Con đường từ cổng lên. Mỗi bước là một dây, 40 mét.' : 'The way from the gate. One step is a rope, 40 metres.'][k];
    corner.textContent = (vi ? 'Góc giấy ghi: ' : 'The corner says: ') + r().corner.map((d, j) => `${FLOOR[j]} ${String(d).replace('-', '−')}`).join(', ') + '.';
    draw();
  }
  box.append(ask, corner, svg, sum, el('div', { class: 'row' }, button(vi ? 'Số trước' : 'Number before', () => pick(-1)), here, button(vi ? 'Số sau' : 'Next number', () => pick(1))),
    el('div', { class: 'row' }, button(vi ? 'Bớt đi' : 'Less', () => change(-1)), button(vi ? 'Thêm vào' : 'More', () => change(1)), button(vi ? 'Đặt lên đường cong' : 'Lay it on the curve', lay)), say,
    el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => go(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => go(k + 1))));
  go(0);
});
