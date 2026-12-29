Tales.start('let-it-go', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 480, H = 310, INK = '#3b3a36', RED = '#c2410c', GREEN = '#3f7d4f', BLUE = '#1d4f7c', F = [1, 1, 2, 6, 24, 120, 720];
  // each card: height, slope, bend, floor 3 ... floor 6. z: the height scale of the picture
  const cards = [
    { c: [0, 0, -2, 0, 0, 0, 0], z: 95 }, { c: [0, 0, 0, 6, 0, 0, 0], z: 95 }, { c: [5, 0, 3, -6, 0, 0, 0], z: 45 }, { c: [0, 1, 4, 0, 0, 0, 0], z: 35 },
    { c: [0, 0, 0, 0, 24, 0, 0], z: 95 }, { c: [2, 0, 0, 0, 0, -120, 720], z: 60 }, { c: [0, 0, 0, 0, -24, 0, 720], z: 260 }];
  const names = vi ? { hollow: 'Chỗ trũng', hill: 'Ngọn đồi', shelf: 'Bậc thềm', tilt: 'Không phẳng' } : { hollow: 'Hollow', hill: 'Hill', shelf: 'Shelf', tilt: 'Not level' };
  const floor = j => vi ? ['độ cao', 'độ dốc', 'độ cong', 'tầng 3', 'tầng 4', 'tầng 5', 'tầng 6'][j] : ['height', 'slope', 'bend', 'floor 3', 'floor 4', 'floor 5', 'floor 6'][j];
  let k = 0, said = null;
  const card = () => cards[k].c, first = () => card().findIndex((a, j) => j > 0 && a !== 0), show = a => String(a).replace('-', '−');
  const right = () => { const n = first(); return n === 1 ? 'tilt' : n % 2 ? 'shelf' : card()[n] > 0 ? 'hollow' : 'hill'; };
  const G = x => card().reduce((s, a, j) => s + (j ? a * x ** j / F[j] : 0), 0);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Tấm thẻ và mặt đất dưới tuyết' : 'The card and the ground under the snow' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  function sledge(x, y, turn, col, dash) {
    const more = dash ? { 'stroke-dasharray': '4 4' } : {};
    return el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})` }, el('path', { d: 'M-32 0 H26 Q38 0 36 -11 M-22 0 V-12 M20 0 V-12', fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round', ...more }), el('rect', { x: -38, y: -27, width: 74, height: 15, rx: 4, fill: dash ? 'none' : '#c9a26b', stroke: col, 'stroke-width': 1.8, ...more }));
  }
  function draw() {
    const s = [], n = first(), X = x => W / 2 + 200 * x, lim = y => Math.max(84, Math.min(H - 8, y)), Y = y => lim(206 - cards[k].z * y);
    card().forEach((a, j) => {
      const hot = said && j === n;
      s.push(el('rect', { x: 12 + 66 * j, y: 6, width: 60, height: 34, fill: hot ? '#f3dcae' : '#fffdf6', stroke: INK, 'stroke-width': hot ? 2.4 : 1.2 }), el('text', { x: 42 + 66 * j, y: 30, 'text-anchor': 'middle', 'font-size': 20, fill: hot ? RED : INK }, show(a)), el('text', { x: 42 + 66 * j, y: 58, 'text-anchor': 'middle', 'font-size': 14, fill: INK }, floor(j)));
    });
    if (!said) {
      s.push(el('path', { d: `M20 176 C90 150 130 196 200 200 H280 C340 200 380 150 460 184 V${H - 6} H20 Z`, fill: '#f6f8fa', stroke: '#b9c9d6', 'stroke-width': 2 }), sledge(X(0), 199, 0, INK));
    } else {
      const pts = Array.from({ length: 81 }, (_, j) => { const x = -1.05 + 2.1 * j / 80; return `${X(x).toFixed(1)} ${Y(G(x)).toFixed(1)}`; });
      s.push(el('path', { d: `M${pts.join(' L')} L${X(1.05)} ${H - 4} L${X(-1.05)} ${H - 4} Z`, fill: '#dfe9f1' }), el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
      const at = x => sledge(X(x), Y(G(x)) - 2, 0, RED, true), goes = { hill: [-1, 1], shelf: [G(0.3) < 0 ? 1 : -1], tilt: [-1], hollow: [] }[right()];
      for (const d of goes) s.push(at(0.62 * d), el('path', { d: `M${X(0.24 * d)} 100 H${X(0.6 * d)}`, stroke: RED, 'stroke-width': 4, 'stroke-linecap': 'round' }), el('path', { d: `M${X(0.68 * d)} 100 l${-14 * d} -9 v18 Z`, fill: RED }));
      if (!goes.length) for (const d of [-1, 1]) s.push(el('path', { d: `M${X(0.6 * d)} 100 H${X(0.24 * d)}`, stroke: GREEN, 'stroke-width': 4, 'stroke-linecap': 'round' }), el('path', { d: `M${X(0.16 * d)} 100 l${14 * d} -9 v18 Z`, fill: GREEN }));
      s.push(sledge(X(0), Y(0) - 2, right() === 'tilt' ? -14 : 0, INK));
    }
    svg.replaceChildren(...s);
  }
  function guess(w) {
    said = w; draw();
    const n = first(), a = show(card()[n]), t = right(), ok = w === t;
    const why = vi ? {
      hill: `Số đầu tiên khác không, sau độ cao, là ${a} ở ${n === 2 ? 'độ cong, tức là tầng 2' : floor(n)}. ${n} là số chẵn, mang dấu trừ: hai bên đều đi xuống.`,
      hollow: `Số đầu tiên khác không, sau độ cao, là ${a} ở ${n === 2 ? 'độ cong, tức là tầng 2' : floor(n)}. ${n} là số chẵn, mang dấu cộng: hai bên đều đi lên, và xe tự quay về.`,
      shelf: `Số đầu tiên khác không, sau độ cao, là ${a} ở ${n === 2 ? 'độ cong, tức là tầng 2' : floor(n)}. ${n} là số lẻ: một bên đi lên, một bên đi xuống.`,
      tilt: `Độ dốc đã là ${a} rồi. Chỗ này không phẳng, và xe đi ngay, không cần ai va vào.` }[t] : {
      hill: `After the height, the first number that is not nought is ${a}, on ${n === 2 ? 'the bend, that is floor 2' : floor(n)}. ${n} is even, and the sign is minus. So it goes down on both sides.`,
      hollow: `After the height, the first number that is not nought is ${a}, on ${n === 2 ? 'the bend, that is floor 2' : floor(n)}. ${n} is even, and the sign is plus. So it goes up on both sides, and the sledge comes back.`,
      shelf: `After the height, the first number that is not nought is ${a}, on ${floor(n)}. ${n} is odd. So it goes up on one side and down on the other.`,
      tilt: `The slope is ${a} already. This place is not level at all, and the sledge goes before anybody has touched it.` }[t];
    const extra = k === 2 ? (vi ? ' Số 5 chỉ là độ cao, còn số −6 đến sau.' : ' The 5 is only the height, and the −6 comes too late.') : k === 5 ? (vi ? ' Số 720 đến sau.' : ' The 720 comes too late.') : k === 6 ? (vi ? ' Ra thật xa thì số 720 mới thắng, nhưng xe đứng ở giữa.' : ' Far out the 720 wins, but the sledge stands in the middle.') : '';
    say.textContent = (ok ? (vi ? 'Đúng rồi. ' : 'Right. ') : (vi ? 'Không phải. ' : 'No. ')) + why + extra;
  }
  function go(m) {
    k = (m + cards.length) % cards.length; said = null; say.textContent = '';
    ask.textContent = vi ? `Tấm thẻ ${k + 1} trong ${cards.length}. Dưới tuyết là gì? Bạn có buông dây không?` : `Card ${k + 1} of ${cards.length}. What is under the snow? Would you let go?`;
    draw();
  }
  box.append(ask, svg, el('div', { class: 'row' }, ...['hollow', 'hill', 'shelf', 'tilt'].map(w => button(names[w], () => guess(w)))), say,
    el('div', { class: 'row' }, button(vi ? 'Tấm thẻ trước' : 'Card before', () => go(k - 1)), button(vi ? 'Tấm thẻ sau' : 'Next card', () => go(k + 1))));
  go(0);
});
