Tales.start('still-tea', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 480, H = 372, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4f7c';
  const rounds = [
    { v: 0, to: 200, g: [20, 20, 20, 20, 20, 20] },
    { v: 0, to: 200, max: 25, g: [0, 0, 0, 0, 0, 0] },
    { v: 0, to: 100, max: 15, g: [0, 0, 0, 0, 0, 0] },
    { v: 200, to: 0, g: [0, 0, 0, 0, 0, 0] },
    { v: 100, to: 100, by4: 150, g: [0, 0, 0, 0, 0, 0] }];
  let k = 0, i = 0, g = [], open = false;
  const show = x => num(x, 0).replace('-', '−'), r = () => rounds[k];
  const speeds = () => { const s = [r().v]; for (let j = 0; j < 5; j++) s.push(s[j] + g[j] + g[j + 1]); return s; };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Trên là tốc độ, dưới là mỗi giây nhanh thêm bao nhiêu' : 'Above, the speed. Below, how much faster it gets each second' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), here = el('b', {});
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const cm = x => vi ? `${show(x)} cm mỗi giây` : `${show(x)} cm a second`;
  function draw() {
    const s = speeds(), X = t => 78 + 32 * t, c = [], hi = Math.max(200, ...s), lo = Math.min(0, ...s), Y = v => 168 - 134 * (v - lo) / (hi - lo), Z = a => 280 - 1.3 * a;
    const l = (a, b, d, e, col, z, dash) => el('line', { x1: a, y1: b, x2: d, y2: e, stroke: col, 'stroke-width': z, 'stroke-linecap': 'round', ...(dash ? { 'stroke-dasharray': dash } : {}) });
    const word = (x, y, t, m = 'middle', col = INK, z = 17) => el('text', { x, y, 'text-anchor': m, 'font-size': z, fill: col }, t);
    const path = (p, col) => el('path', { d: 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L'), fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    c.push(word(12, 18, vi ? 'Tốc độ' : 'Speed', 'start'), word(12, 212, vi ? 'Mỗi giây nhanh thêm' : 'Faster each second', 'start'));
    c.push(l(X(-1), Y(0), X(11), Y(0), '#bdb6a6', 1.5), l(X(-1), Z(0), X(11), Z(0), '#bdb6a6', 1.5), word(X(-1) - 8, Y(0) + 6, '0', 'end'), word(X(-1) - 8, Z(0) + 6, '0', 'end'));
    c.push(l(X(9.4), Y(r().to), X(11.2), Y(r().to), '#2f7d4f', 3, '3 7'), word(X(11.2) + 8, Y(r().to) + 6, show(r().to), 'start', '#2f7d4f'));
    if (r().by4) c.push(l(X(3.3), Y(r().by4), X(4.7), Y(r().by4), '#2f7d4f', 3, '3 7'), word(X(3.3) - 8, Y(r().by4) - 4, show(r().by4), 'end', '#2f7d4f'));
    if (r().max) c.push(l(X(-1), Z(r().max), X(11), Z(r().max), '#2f7d4f', 2.4, '3 7'), word(X(11.2) + 8, Z(r().max) + 6, show(r().max), 'start', '#2f7d4f'));
    const p = [[X(-1), Y(s[0])]], q = [[X(-1), Z(0)], [X(0), Z(0)]];
    for (let j = 0; j <= 50; j++) { const a = Math.min(4, Math.floor(j / 10)), u = (j - 10 * a) / 5; p.push([X(j / 5), Y(s[a] + g[a] * u + (g[a + 1] - g[a]) * u * u / 4)]); }
    p.push([X(11), Y(s[5])]); g.forEach((a, j) => q.push([X(2 * j), Z(a)])); q.push([X(10), Z(0)], [X(11), Z(0)]);
    c.push(path(p, BLUE), path(q, '#8a6510'));
    if (open) [0, 5].forEach(j => { if (g[j]) c.push(el('circle', { cx: X(2 * j), cy: Y(s[j]), r: 13, fill: 'none', stroke: RED, 'stroke-width': 3 }), l(X(2 * j), Z(0), X(2 * j), Z(g[j]), RED, 6)); });
    g.forEach((a, j) => c.push(el('circle', { cx: X(2 * j), cy: Z(a), r: j === i ? 9 : 6, fill: j === i ? RED : '#8a6510', stroke: '#fff', 'stroke-width': 1.6 }), word(X(2 * j), H - 14, String(2 * j), 'middle', j === i ? RED : INK, j === i ? 22 : 17)));
    svg.replaceChildren(...c);
    here.textContent = vi ? `Tiếng đếm ${2 * i}: ${show(g[i])}` : `Count ${2 * i}: ${show(g[i])}`;
  }
  const pick = d => { i = Math.min(5, Math.max(0, i + d)); draw(); };
  const change = d => { g[i] = Math.min(40, Math.max(-40, g[i] + d)); open = false; say.textContent = ''; draw(); };
  function test() {
    open = true; draw();
    const s = speeds(), a = g[0], b = g[5], t = [];
    if (a && b) t.push(vi ? 'Trà sánh ra hai lần, ở 0 và ở 10. Ở đó cái nhanh lên nhảy.' : 'The tea slops over twice, at 0 and at 10. There the getting faster jumps.');
    else if (a || b) t.push(vi ? `Trà sánh ra ở ${a ? 0 : 10}. Ở đó cái nhanh lên nhảy.` : `The tea slops over at ${a ? 0 : 10}. There the getting faster jumps.`);
    else t.push(vi ? 'Trà không đổ giọt nào.' : 'Not a drop of tea is lost.');
    if (s[5] !== r().to) t.push(vi ? `Nhưng cuối cùng tốc độ là ${cm(s[5])}, mà phải là ${show(r().to)}.` : `But at the end the speed is ${cm(s[5])}, and it should be ${show(r().to)}.`);
    if (r().max && Math.max(...g) > r().max) t.push(vi ? `Có chỗ vượt quá giới hạn ${r().max}.` : `Somewhere it is above the limit of ${r().max}.`);
    if (r().by4 && s[2] < r().by4) t.push(vi ? `Lúc đếm 4 mới được ${show(s[2])}, mà phải ít nhất là ${r().by4}.` : `At 4 it is only ${show(s[2])}, and it should be at least ${r().by4}.`);
    if (t.length === 1 && !a && !b) t.push([
      vi ? 'Tốc độ cũng đúng. Bạn vừa làm ra một quả chanh.' : 'And the speed is right. You have made a lemon.',
      vi ? 'Tốc độ cũng đúng. Với giới hạn 25 thì chỉ có một cách này.' : 'And the speed is right. With a limit of 25 this is the only way.',
      vi ? 'Tốc độ cũng đúng, và không chỗ nào vượt quá 15.' : 'And the speed is right, and nowhere is it above 15.',
      vi ? 'Bánh xe dừng êm. Chậm lại tức là nhanh thêm một số âm.' : 'The wheel stops softly. Getting slower is getting faster by a negative number.',
      vi ? 'Lên rồi lại xuống. Tốc độ lớn nhất ở chỗ đường bên dưới đi từ trên số không xuống dưới số không.' : 'Up and down again. The speed is greatest where the lower line goes from above nought to below it.'][k]);
    say.textContent = t.join(' ');
  }
  function go(n) {
    k = (n + rounds.length) % rounds.length; i = 0; g = [...r().g]; open = false; say.textContent = '';
    ask.textContent = (vi ? `Lượt ${k + 1}. ` : `Round ${k + 1}. `) + [
      vi ? 'Đây là cái tang tròn. Hãy mở cửa máng và xem tách trà. Rồi sửa lại để đến 10 vẫn được 200 mà trà không đổ.' : 'This is the round drum. Open the gate and watch the tea. Then change it, so that you still get 200 at ten and the tea stays in.',
      vi ? 'Lại từ 0 đến 200, nhưng không lúc nào nhanh thêm quá 25.' : 'From 0 to 200 again, but it may never get faster by more than 25 a second.',
      vi ? 'Một bánh xe nhỏ. Từ 0 đến 100, và không lúc nào quá 15.' : 'A small wheel. From 0 to 100, and never by more than 15 a second.',
      vi ? 'Buổi tối. Bánh xe đang đi với 200 và phải dừng lại.' : 'It is evening. The wheel goes at 200, and it has to stop.',
      vi ? 'Bánh xe đang đi với 100. Lúc đếm 4 nó phải được ít nhất 150, đến 10 lại về 100.' : 'The wheel goes at 100. At 4 it must have at least 150, and at ten 100 again.'][k];
    draw();
  }
  box.append(ask, svg, el('div', { class: 'row' }, button(vi ? 'Trước đó' : 'Before', () => pick(-1)), here, button(vi ? 'Sau đó' : 'After', () => pick(1))),
    el('div', { class: 'row' }, button(vi ? 'Bớt đi' : 'Less', () => change(-5)), button(vi ? 'Thêm vào' : 'More', () => change(5)), button(vi ? 'Mở cửa máng' : 'Open the gate', test)), say,
    el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => go(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => go(k + 1))));
  go(0);
});
