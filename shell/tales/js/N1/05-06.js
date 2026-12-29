Tales.start('late-by-how-much', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 250, L = 34, R = 404, T = 16, B = 206, root = Math.SQRT1_2;
  const gcd = (a, b) => b ? gcd(b, a % b) : a, dots = [];                     // every fraction of the hour down to sixtieths
  for (let q = 1; q <= 60; q++) for (let p = 0; p <= q; p++) if (gcd(p, q) === 1) dots.push([p, q]);
  const rounds = [                                                            // a: the instant, eps: how near, f: the sheet at p/q, none: the value between the fractions, half: half the window in minutes
    { sheet: 2, a: root, eps: 1 / 5, near: '1/5', half: 12, tries: [10, 5, 3, 2, 1] },
    { sheet: 2, a: root, eps: 1 / 10, near: '1/10', half: 6, tries: [5, 3, 1, .4, .1] },
    { sheet: 2, a: 1 / 2, eps: 1 / 5, near: '1/5', half: 6, tries: [5, 2, 1, .1, .01], never: true },
    { sheet: 1, a: root, eps: 1 / 2, near: '1/2', half: 6, tries: [5, 2, 1, .1, .01], never: true },
    { sheet: 3, a: 0, eps: 1 / 10, near: '1/10', half: 20, tries: [20, 12, 9, 6, 3] }];
  let k = 0, late = null;
  const at = (s, p, q) => s === 1 ? 1 : s === 2 ? 1 / q : p / q, q0 = () => rounds[k], here = r => r.a === root ? 0 : r.a === 0 ? 0 : 1 / 2;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Một mảnh của tờ giấy, có dải độ cao cho phép và dải phút cho phép' : 'A piece of the sheet with the strip of heights and the strip of minutes' });
  const ask = el('p', {}), row = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (x, y, s, an = 'middle', c = '#3b3a36', size = 13) => el('text', { x, y, 'font-size': size, 'text-anchor': an, fill: c }, s);
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const min = m => num(m, m < .1 ? 2 : m < 1 ? 1 : 0) + (vi ? ' phút' : m === 1 ? ' minute' : ' minutes');
  const out = m => {                                                          // the lowest fraction that is too far away in height and less than m minutes from the instant
    const r = q0(); let best = null;
    for (const [p, q] of dots) {
      const d = Math.abs(p / q - r.a) * 60;
      if (d > 1e-9 && d <= m + 1e-9 && Math.abs(at(r.sheet, p, q) - here(r)) > r.eps + 1e-9 && (!best || q < best[1])) best = [p, q];
    }
    return best;
  };
  function draw(bad) {
    const r = q0(), top = r.sheet === 3 ? .4 : 1, lo = r.a === 0 ? 0 : r.a * 60 - r.half, hi = r.a * 60 + r.half, X = m => L + (R - L) * (m - lo) / (hi - lo), Y = v => B - (B - T - 10) * v / top, c = [];
    const cut = v => Math.max(T, Math.min(B, v)), y1 = cut(Y(here(r) + r.eps)), y2 = cut(Y(here(r) - r.eps));
    c.push(el('rect', { x: L, y: T, width: R - L, height: B - T, fill: '#fff', stroke: '#3b3a36', 'stroke-width': 1.4 }));
    c.push(el('rect', { x: L, y: y1, width: R - L, height: y2 - y1, fill: '#4d7c5a', opacity: .2 }));
    for (const y of [y1, y2]) if (y < B) c.push(el('path', { d: `M${L} ${y}H${R}`, stroke: '#4d7c5a', 'stroke-width': 1.6 }));
    if (late !== null) {
      const x1 = Math.max(L, X(r.a * 60 - late)), x2 = Math.min(R, X(r.a * 60 + late));
      c.push(el('rect', { x: x1, y: T, width: Math.max(1.5, x2 - x1), height: B - T, fill: '#d9a41c', opacity: .32, stroke: '#3b3a36', 'stroke-width': .8 }));
    }
    c.push(el('path', { d: `M${L} ${B}H${R}`, stroke: '#1d4ed8', 'stroke-width': 3, 'stroke-dasharray': '1.5 3' }));
    for (const [p, q] of dots) {
      const x = X(60 * p / q);
      if (x >= L && x <= R && Y(at(r.sheet, p, q)) >= T) c.push(el('circle', { cx: x, cy: Y(at(r.sheet, p, q)), r: q < 12 ? 3.4 : 2.2, fill: '#1d4ed8' }));
    }
    if (bad && X(60 * bad[0] / bad[1]) >= L && X(60 * bad[0] / bad[1]) <= R) c.push(el('circle', { cx: X(60 * bad[0] / bad[1]), cy: Y(at(r.sheet, ...bad)), r: 8, fill: 'none', stroke: '#c2410c', 'stroke-width': 3 }));
    const cx = X(r.a * 60), cy = Y(here(r));
    c.push(el('path', { d: `M${cx - 6} ${cy - 6}l12 12m0 -12l-12 12`, stroke: '#c2410c', 'stroke-width': 3 }));
    c.push(t(L - 6, Y(top) + 5, num(top, top === 1 ? 0 : 1), 'end'), t(L - 6, B + 4, '0', 'end'));
    const step = r.half > 11 ? 5 : 2;
    for (let m = Math.ceil(lo / step) * step; m <= hi; m += step) c.push(el('path', { d: `M${X(m)} ${B}v5`, stroke: '#3b3a36' }), t(X(m), B + 19, String(m)));
    c.push(t((L + R) / 2, H - 6, vi ? 'phút sau mười một giờ' : 'minutes after eleven')); svg.replaceChildren(...c);
  }
  const names = { en: { 1: 'Setting one: 1 at each fraction, 0 at all others.', 2: 'Setting two: the fraction p/q gets 1/q, all others get 0.', 3: 'Setting one times the hour: a fraction x gets x, all others get 0.' }, vi: { 1: 'Nấc một: phân số được 1, chỗ khác được 0.', 2: 'Nấc hai: phân số p/q được 1/q, chỗ khác được 0.', 3: 'Nấc một nhân với giờ: phân số x được x, chỗ khác được 0.' } };
  const where = () => q0().a === root ? (vi ? 'Khoảnh khắc là √½, tức 42 phút 25 giây và một chút.' : 'The instant is √½, which is 42 minutes 25 seconds and a bit.') : q0().a === 0 ? (vi ? 'Khoảnh khắc là đúng mười một giờ.' : "The instant is eleven o'clock.") : vi ? 'Khoảnh khắc là đúng mười một giờ rưỡi.' : 'The instant is half past eleven.';
  function go(n) {
    k = (n + rounds.length) % rounds.length; late = null; say.textContent = ''; const r = q0();
    ask.textContent = (vi ? `Tờ ${k + 1}. ` : `Sheet ${k + 1}. `) + names[vi ? 'vi' : 'en'][r.sheet] + ' ' + where() + (vi ? ` Cây bút không được lệch quá ${r.near}. Bạn được đến sớm hay muộn bao nhiêu?` : ` The pen must stay within ${r.near}. How early or late may you be?`);
    row.replaceChildren(...r.tries.map(m => button(min(m), () => bet(m))), button(vi ? 'Không lúc nào được' : 'No time will do', none)); draw(null);
  }
  function bet(m) {
    const r = q0(); late = m;
    if (r.never) {
      draw(null);
      say.textContent = r.sheet === 2 ? (vi ? `Hỏng. Trong ${min(m)} ấy có những khoảnh khắc không phải phân số, và ở đó bút viết 0. Từ ½ xuống 0 là quá xa.` : `Lost. Within ${min(m)} there are instants that are no fractions, and there the pen writes 0. From ½ to 0 is too far.`)
        : vi ? `Hỏng. Trong ${min(m)} ấy vẫn có phân số, và ở đó bút viết 1. Từ 0 lên 1 là quá xa.` : `Lost. Within ${min(m)} there are still fractions, and there the pen writes 1. From 0 to 1 is too far.`;
      return;
    }
    const bad = out(m); draw(bad);
    if (bad) { const v = r.sheet === 2 ? `1/${bad[1]}` : `${bad[0]}/${bad[1]}`; say.textContent = vi ? `Hỏng. Ở phân số ${bad[0]}/${bad[1]} bút viết ${v}, cao hơn ${r.near}. Phân số ấy chỉ cách bạn ${num(Math.abs(bad[0] / bad[1] - r.a) * 60, 2)} phút.` : `Lost. At the fraction ${bad[0]}/${bad[1]} the pen writes ${v}, and that is higher than ${r.near}. It is only ${num(Math.abs(bad[0] / bad[1] - r.a) * 60, 2)} minutes away.`; return; }
    const more = r.tries.some(x => x > m && !out(x));
    say.textContent = (vi ? `Được. Trong ${min(m)} không chấm nào cao hơn ${r.near}.` : `That holds. Within ${min(m)} no dot is higher than ${r.near}.`) + (more ? (vi ? ' Trong các số ở đây còn có một số lớn hơn cũng được.' : ' One of the larger numbers here holds too.') : vi ? ' Trong các số ở đây, đó là số lớn nhất.' : ' It is the largest of these numbers that holds.');
  }
  function none() {
    late = null; draw(null); const r = q0();
    say.textContent = !r.never ? (vi ? 'Có đấy. Chỉ có một danh sách hữu hạn những chấm cao quá, và không chấm nào nằm đúng chỗ dấu chéo.' : 'There is one. Only a finite list of dots is too high, and none of them stands on the cross.')
      : r.sheet === 2 ? (vi ? 'Đúng. Ở ½ bút viết ½, nhưng gần đến mấy vẫn có những khoảnh khắc được 0. Ở đây cần một giọt mực.' : 'Right. At ½ the pen writes ½, but as near as you like there are instants with 0. This place needs a drop of ink.')
        : vi ? 'Đúng. Gần đến mấy vẫn có cả 1 lẫn 0. Cây bút này không êm ở chỗ nào.' : 'Right. As near as you like there are both 1 and 0. This pen is calm at no place.';
  }
  box.append(ask, svg, row, say, el('div', { class: 'row' }, button(vi ? 'Tờ trước' : 'Sheet before', () => go(k - 1)), button(vi ? 'Tờ sau' : 'Next sheet', () => go(k + 1))));
  go(0);
});
