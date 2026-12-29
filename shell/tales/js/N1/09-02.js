Tales.start('sign-the-copy', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 480, H = 320, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4f7c', GOLD = '#8a6510';
  // t: the numbers of the copy, n: the first unknown floor, M: the stamp, x: the end. step and unit belong to the band
  const rounds = [
    { t: [2], n: 1, M: 1, x: 3, y: [-3, 7], step: 0.5, cap: 8 },
    { t: [0, 1], n: 2, M: 1, x: 2, y: [-3, 7], step: 0.5, cap: 8 },
    { t: [0, 1], n: 2, M: 3, x: 2, y: [-5, 9], step: 0.5, cap: 9 },
    { t: [1, 1, 1 / 2], n: 3, M: 3, x: 2, y: [-1, 11], step: 0.5, cap: 8 },
    { t: [0, 1, 0, -1 / 6], n: 5, M: 1, x: 2, y: [-0.2, 1.6], step: 0.01, cap: 0.6, way: true }];
  const F = [1, 1, 2, 6, 24, 120];
  let k = 0, w = 0, open = 0;                 // open: 0 not signed, 1 too little, 2 right, 3 too much
  const r = () => rounds[k], need = () => r().M * r().x ** r().n / F[r().n], T = x => r().t.reduce((s, c, j) => s + c * x ** j, 0), E = x => r().M * x ** r().n / F[r().n];
  const least = () => Math.ceil(need() / r().step - 1e-9) * r().step;
  const show = a => r().way ? `${Math.round(a * 100)} cm` : num(a, 1).replace(/[.,]0$/, '');
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bản sao màu đỏ và dải băng quanh nó' : 'The copy in red and the band around it' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), here = el('b', {});
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  function draw() {
    const [y0, y1] = r().y, X = x => 34 + (W - 90) * x / r().x, Y = y => H - 30 - (H - 48) * (y - y0) / (y1 - y0), s = [], pts = f => Array.from({ length: 61 }, (_, j) => { const x = r().x * j / 60; return `${X(x).toFixed(1)} ${Y(Math.min(y1, Math.max(y0, f(x)))).toFixed(1)}`; });
    const path = (f, col, z, more = {}) => s.push(el('path', { d: 'M' + pts(f).join(' L'), fill: 'none', stroke: col, 'stroke-width': z, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...more }));
    // the band that the reader signs is as wide at the end as the reader says, and it opens like the promise
    const g = x => w * (x / r().x) ** r().n;
    s.push(el('path', { d: 'M' + pts(x => T(x) + g(x)).concat(pts(x => T(x) - g(x)).reverse()).join(' L') + ' Z', fill: '#f3dcae', stroke: GOLD, 'stroke-width': 1.4 }));
    if (y0 < 0) s.push(el('line', { x1: X(0), y1: Y(0), x2: X(r().x), y2: Y(0), stroke: '#bdb6a6', 'stroke-width': 1.5 }));
    if (open === 1) { path(x => T(x) + E(x), BLUE, 4, { 'stroke-dasharray': '1 8' }); path(x => T(x) - E(x), BLUE, 4, { 'stroke-dasharray': '1 8' }); }
    path(T, RED, 4);
    s.push(el('circle', { cx: X(0), cy: Y(T(0)), r: 7, fill: INK }), el('line', { x1: X(r().x), y1: Y(Math.min(y1, T(r().x) + w)), x2: X(r().x), y2: Y(Math.max(y0, T(r().x) - w)), stroke: GOLD, 'stroke-width': 5 }));
    for (let x = 0; x <= r().x; x++) s.push(el('text', { x: X(x), y: H - 6, 'text-anchor': 'middle', 'font-size': 17, fill: INK }, r().way ? `${40 * x} m` : String(x)));
    svg.replaceChildren(...s);
    here.textContent = (vi ? 'Sai nhiều nhất: ' : 'Wrong by at most: ') + show(w);
  }
  const change = d => { w = Math.round(Math.min(r().cap, Math.max(0, w + d)) * 1000) / 1000; open = 0; say.textContent = ''; draw(); };
  function sign() {
    const n = need(), l = least();
    open = w < n - 1e-9 ? 1 : w > l + 1e-9 ? 3 : 2; draw();
    if (open === 1) say.textContent = w === 0
      ? (vi ? `Không ư? Đường cong chấm chấm có cùng góc giấy và cùng con dấu, mà ở cuối nó đi ra ngoài.` : `Nought? The dotted curves have the same corner and the same stamp, and at the end they are somewhere else.`)
      : (vi ? `Ít quá. Hai đường chấm chấm có cùng góc giấy và cùng con dấu, mà chúng đi ra khỏi dải băng của bạn. Chữ ký này sai.` : `Too little. The dotted curves have the same corner and the same stamp, and they walk out of your band. This signature is false.`);
    else if (open === 3) say.textContent = vi ? `Đúng, nhưng rộng tay quá. Đã có con dấu thì không cần đến ${show(w)}. Nhỏ hơn vẫn ký được.` : `True, but more than you need. With this stamp nobody has to allow ${show(w)}. Can you do with less?`;
    else say.textContent = [
      vi ? 'Ký được rồi. Dốc nhiều nhất 1, đi ba bước, vậy nhiều nhất là 3. Ít hơn thì không dám.' : 'Signed. At most 1 for each step, and three steps, so at most 3. Nobody may promise less.',
      vi ? 'Ký được rồi. Đi hai bước, độ cong nhiều nhất 1: một nửa của 2 · 2 là 2.' : 'Signed. Two steps, and a bend of at most 1. Half of 2 · 2 is 2.',
      vi ? 'Ký được rồi. Vẫn bản sao ấy, nhưng con dấu ghi 3 nên dải băng rộng gấp ba: 6.' : 'Signed. It is the same copy, but the stamp says 3, and so the band is three times as wide: 6.',
      vi ? 'Ký được rồi. 3 · 2 · 2 · 2 chia 6 là 4. Bản sao tốt hơn mà con dấu lớn thì vẫn phải hứa rộng.' : 'Signed. 3 · 2 · 2 · 2 by 6 is 4. A better copy with a large stamp still needs a wide band.',
      vi ? 'Ký được rồi. Năm số 2 nhân với nhau chia 120 là 26,7 xăng-ti-mét, và bà Quilsev luôn làm tròn lên: 27.' : 'Signed. Five twos multiplied, by 120, are 26.7 centimetres, and Quilsev always rounds up: 27.'][k];
  }
  function go(m) {
    k = (m + rounds.length) % rounds.length; w = 0; open = 0; say.textContent = '';
    ask.textContent = (vi ? `Lượt ${k + 1}. ` : `Round ${k + 1}. `) + [
      vi ? 'Bản sao nằm ngang ở độ cao 2. Con dấu ghi: độ dốc không quá 1. Đi đến bước thứ ba thì có thể sai nhiều nhất bao nhiêu?' : 'The copy is level at the height 2. The stamp says: slope not over 1. How wrong can it be at most after three steps?',
      vi ? 'Bản sao là một đường thẳng, đúng độ cao và độ dốc. Con dấu ghi: độ cong không quá 1. Sau hai bước thì sao?' : 'The copy is a straight line with the right height and slope. The stamp says: bend not over 1. How is it after two steps?',
      vi ? 'Vẫn đường thẳng ấy, nhưng con dấu ghi: độ cong không quá 3.' : 'The same line, but the stamp says: bend not over 3.',
      vi ? 'Bản sao đúng ba tầng. Con dấu ghi: tầng thứ ba phía dưới không quá 3. Sau hai bước thì sao?' : 'The copy has the height, the slope and the bend right. The stamp says: the next floor down is not over 3. How is it after two steps?',
      vi ? 'Con đường từ cổng lên, bản sao có hai số hạng. Con dấu ghi: không tầng nào quá 1, và tầng đầu tiên chưa biết là tầng năm. Ở mét thứ 80 thì sai nhiều nhất bao nhiêu xăng-ti-mét?' : 'The way from the gate, and the copy with two lines. The stamp says 1, and the first floor that the copy does not know is the fifth. How many centimetres can it be wrong at metre 80?'][k];
    draw();
  }
  box.append(ask, svg, here, el('div', { class: 'row' }, button(vi ? 'Hẹp hơn nhiều' : 'Much narrower', () => change(-(r().way ? 0.1 : 2))), button(vi ? 'Hẹp hơn' : 'Narrower', () => change(-r().step)), button(vi ? 'Rộng hơn' : 'Wider', () => change(r().step)), button(vi ? 'Rộng hơn nhiều' : 'Much wider', () => change(r().way ? 0.1 : 2)), button(vi ? 'Ký tên' : 'Sign', sign)), say,
    el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => go(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => go(k + 1))));
  go(0);
});
