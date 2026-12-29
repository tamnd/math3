Tales.start('one-speed-or-none', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 300, L = 40, S = 340, CY = 150, HH = 138;
  const wob = p => x => x === 0 ? 0 : x ** p * Math.sin(1 / x);
  const rounds = [
    { f: x => x < 0 ? 0 : 2 * x, one: false, k: 2.4, n: ['The old wheel with one paddle, at the count of ten.', 'Bánh xe cũ với một chiếc cánh, lúc đếm đến mười.'],
      w: ['Before ten all averages are 0, after ten they are all 2. A corner looks the same in each glass.', 'Trước mười mọi tốc độ trung bình đều là 0, sau mười đều là 2. Chỗ gãy thì kính nào nhìn cũng thế.'] },
    { f: x => x < 0 ? 2 * x + x * x : 2 * x, one: true, k: 2.6, n: ['Two pieces that are sewn together: a bend on the left, a straight stick on the right.', 'Hai đoạn khâu lại với nhau: bên trái cong, bên phải thẳng.'],
      w: ['From the left the averages go to 2, from the right they are 2. The seam cannot be seen.', 'Bên trái các tốc độ trung bình đi về 2, bên phải chúng bằng 2. Không ai thấy đường khâu.'] },
    { f: x => Math.sqrt(x * x + .0004), one: true, k: 1.4, n: ['This one looks like a corner.', 'Đường này trông như bị gãy.'],
      w: ['It was only a narrow bend. In a glass that is strong enough it lies flat, and the speed is 0.', 'Đó chỉ là một chỗ cong rất hẹp. Kính đủ mạnh thì nó nằm ngang, và tốc độ là 0.'] },
    { f: x => Math.cbrt(x), one: false, k: 1.4, n: ['The third root, at the place 0.', 'Căn bậc ba, ở chỗ 0.'],
      w: ['Both sides agree, but they do not settle on a number. The averages grow without end, and the line stands upright.', 'Hai bên giống nhau, nhưng chẳng dừng ở con số nào. Tốc độ trung bình lớn mãi, và đường dựng đứng.'] },
    { f: wob(1), one: false, k: 1.4, n: ['A line that trembles.', 'Một đường run.'],
      w: ['Its averages run to and fro between −1 and 1 in each glass. No number stays.', 'Kính nào cũng thấy tốc độ trung bình chạy đi chạy lại giữa −1 và 1. Không số nào ở lại.'] },
    { f: wob(2), one: true, k: 1.4, n: ['One more that trembles.', 'Lại một đường run.'],
      w: ['It trembles just as often, but the averages are smaller than the time itself. They go to 0, so the speed is 0.', 'Nó cũng run nhiều như thế, nhưng tốc độ trung bình còn nhỏ hơn cả quãng thời gian. Chúng đi về 0, nên tốc độ là 0.'] }];
  let k = 0, z = 0, seen = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Một đường có chỗ đánh dấu, nhìn qua kính' : 'A line with a marked place, seen through the glass' });
  const ask = el('p', {}), power = el('b', {}), before = el('b', {}), after = el('b', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f, l) => el('button', { type: 'button', onclick: f, ...(l ? { 'aria-label': l } : {}) }, s);
  const show = x => num(Math.abs(x) < 5e-4 ? 0 : x, Math.abs(x) >= 100 ? 0 : 3);
  function draw() {
    const { f, k: s, n } = rounds[k], h = 10 ** -z, X = x => L + S / 2 + x / h * S / 2, Y = y => CY - y / (s * h) * HH, N = 2400;
    let p = ''; for (let j = 0; j <= N; j++) { const x = -h + 2 * h * j / N; p += `${j ? 'L' : 'M'}${X(x).toFixed(1)} ${Math.max(-400, Math.min(700, Y(f(x) - f(0)))).toFixed(1)}`; }
    svg.replaceChildren(el('defs', {}, el('clipPath', { id: 'corner-clip' }, el('rect', { x: L, y: CY - HH, width: S, height: 2 * HH }))),
      el('rect', { x: L, y: CY - HH, width: S, height: 2 * HH, fill: '#fff', stroke: '#c79a2b', 'stroke-width': 3 + 2 * z }),
      el('g', { 'clip-path': 'url(#corner-clip)' }, el('path', { d: p, fill: 'none', stroke: '#1d4ed8', 'stroke-width': k > 3 ? 1.6 : 5, 'stroke-linejoin': 'round' })),
      el('circle', { cx: X(0), cy: Y(0), r: 6, fill: '#c2410c' }));
    ask.textContent = (vi ? `Lượt ${k + 1}. ` : `Round ${k + 1}. `) + n[vi ? 1 : 0];
    power.textContent = z ? `× ${num(10 ** z, 0)}` : (vi ? 'không kính' : 'no glass');
    const t = num(h, z); before.textContent = (vi ? `${t} trước đó: ` : `${t} before: `) + show((f(-h) - f(0)) / -h); after.textContent = (vi ? `${t} sau đó: ` : `${t} after: `) + show((f(h) - f(0)) / h);
  }
  const zoom = d => () => { z = Math.max(0, Math.min(4, z + d)); seen = Math.max(seen, z); draw(); };
  const claim = one => () => {
    const r = rounds[k], why = r.w[vi ? 1 : 0];
    if (one === r.one) say.textContent = (vi ? 'Đúng. ' : 'Yes. ') + why;
    else if (seen < 3) say.textContent = vi ? 'Chưa đúng. Bạn hãy lấy kính mạnh hơn rồi so lại hai con số.' : 'Not so. Take a stronger glass and compare the two numbers again.';
    else say.textContent = (vi ? 'Chưa đúng. ' : 'Not so. ') + why;
  };
  function go(n) { k = (n + rounds.length) % rounds.length; z = seen = 0; say.textContent = ''; draw(); }
  box.append(ask, svg, el('div', { class: 'row' }, button(vi ? 'Kính yếu hơn' : 'Weaker glass', zoom(-1)), power, button(vi ? 'Kính mạnh hơn' : 'Stronger glass', zoom(1))),
    el('div', { class: 'row' }, before, after),
    el('div', { class: 'row' }, button(vi ? 'Có đúng một tốc độ' : 'There is one speed', claim(true)), button(vi ? 'Không có tốc độ' : 'There is none', claim(false))), say,
    el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => go(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => go(k + 1))));
  go(0);
});
