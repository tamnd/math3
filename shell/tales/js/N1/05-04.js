Tales.start('wheel-and-finger', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 270, L = 48, R = 404, T = 14, B = 232;
  const pond = x => 10 * Math.sqrt(x), bill = t => 2 * Math.ceil(t / 30);
  const rounds = [                                                            // a: the place, e: the finger, d: what one can choose, lo and hi: the window
    { f: pond, a: 100, e: 2, d: [12, 8, 5, 4, 3, 2, 1], lo: 84, hi: 116 },
    { f: pond, a: 576, e: 2, d: [24, 15, 12, 10, 9, 6, 3], lo: 545, hi: 607 },
    { f: pond, a: 0, e: 2, d: [3, 1, .5, .2, .1, .04, .02], lo: 0, hi: 3.4 },
    { f: pond, a: 0, e: .5, d: [.2, .1, .04, .02, .01, .0025, .001], lo: 0, hi: .24 },
    { f: bill, a: 90, e: 1, d: [30, 10, 5, 1, .1, .01, .001], lo: 55, hi: 125, boots: true }];
  let k = 0, i = 0, bad = null, shown = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Nét vẽ trong một khung cửa sổ gồm hai dải' : 'The line in a window made of two strips' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('b', {});
  const t = (x, y, s, an = 'middle', size = 13) => el('text', { x, y, 'font-size': size, 'text-anchor': an, fill: '#3b3a36' }, s);
  const button = (s, f, l) => el('button', { type: 'button', onclick: f, ...(l ? { 'aria-label': l } : {}) }, s);
  const q = () => rounds[k], d = () => q().d[i], places = x => (String(x).split('.')[1] || '').length, show1 = x => num(x, places(x));
  const unit = () => q().boots ? (vi ? ' phút' : ' min') : vi ? ' nấc' : d() === 1 ? ' notch' : ' notches';
  function outside() {                                                        // the first place in the window at which the line has left the strip
    const { f, a, e } = q();
    for (let j = 1; j < 1000; j++) for (const s of [1, -1]) { const x = a + s * d() * j / 1000; if (x >= 0 && Math.abs(f(x) - f(a)) >= e - 1e-9) return x; }
    return null;
  }
  function draw() {
    const { f, a, e, lo, hi, boots } = q(), h = 4 * e, base = f(a), low = a ? base - h : base - .4 * e, high = a ? base + h : base + 6 * e, c = [];
    const X = x => L + (R - L) * (x - lo) / (hi - lo), Y = v => B - (B - T) * (v - low) / (high - low), cut = y => Math.max(T, Math.min(B, y));
    c.push(el('rect', { x: L, y: T, width: R - L, height: B - T, fill: '#fff', stroke: '#3b3a36', 'stroke-width': 1.4 }));
    c.push(el('rect', { x: L, y: cut(Y(base + e)), width: R - L, height: cut(Y(base - e)) - cut(Y(base + e)), fill: '#1d4ed8', opacity: .17 }));
    if (shown) { const x1 = Math.max(L, X(Math.max(0, a - d()))), x2 = Math.min(R, X(a + d())); c.push(el('rect', { x: x1, y: T, width: Math.max(1.5, x2 - x1), height: B - T, fill: '#c79a2b', opacity: .42 })); }
    let p = '', last = null;
    for (let j = 0; j <= 900; j++) {
      const x = lo + (hi - lo) * (j / 900) ** (a ? 1 : 2), v = f(x), y = Y(v), on = y >= T && y <= B;
      if (on) p += `${last === null || (boots && Math.abs(v - last) > .5) ? 'M' : 'L'}${X(x).toFixed(1)} ${y.toFixed(1)}`;
      last = on ? v : null;
    }
    c.push(el('path', { d: p, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 3 }), el('circle', { cx: X(a), cy: Y(base), r: 5.5, fill: '#3b3a36' }), t(X(a), B + 18, num(a, 0)), t(L - 7, Y(base) + 5, num(base, 0), 'end'));
    if (boots) c.push(el('circle', { cx: X(a), cy: Y(base + 2), r: 5.5, fill: '#fff', stroke: '#1d4ed8', 'stroke-width': 2.4 }));
    if (bad !== null) c.push(el('circle', { cx: X(bad), cy: cut(Y(f(bad))), r: 9, fill: 'none', stroke: '#c2410c', 'stroke-width': 3 }));
    c.push(t((L + R) / 2, H - 4, boots ? (vi ? 'phút' : 'minutes') : vi ? 'nấc' : 'notches')); svg.replaceChildren(...c);
    out.textContent = show1(d()) + unit();
  }
  function go(n) {
    k = (n + rounds.length) % rounds.length; i = 0; bad = null; shown = false; say.textContent = '';
    const { a, e, boots } = q(), r = vi ? `Lượt ${k + 1}. ` : `Round ${k + 1}. `;
    ask.textContent = r + (boots ? (vi ? `Tiền ủng ở phút ${a}. Alice nói: "Lệch chưa đến một cu-ron." Được sớm hay trễ mấy phút?` : `The bill for the boots at ${a} minutes. Alice says: "By less than one crown." How many minutes earlier or later may it be?`)
      : vi ? `Cửa cống mở ${a} nấc. Alice nói: "Lệch chưa đến ${show1(e)} xăng-ti-mét." Oliver được vặn mấy nấc?` : `The gate is open by ${a} notches. Alice says: "By less than ${show1(e)} centimetres." How many notches may Oliver turn?`); draw();
  }
  const move = n => () => { i = Math.max(0, Math.min(q().d.length - 1, i + n)); bad = null; shown = false; say.textContent = ''; draw(); };
  function bet() {
    shown = true; bad = outside(); draw(); const { f, a, boots } = q();
    if (bad === null) say.textContent = (vi ? `Được. Trong vòng ${show1(d())}${unit()}, nét vẽ không chạm mép trên cũng không chạm mép dưới. ` : `It holds. Within ${show1(d())}${unit()} the line touches neither the upper edge nor the lower one. `) + (i && k < 4 ? (vi ? 'Ít hơn nữa thì càng được.' : 'Less would be good too.') : '');
    else if (boots) say.textContent = vi ? `Mới trễ một chút, ${show1(Math.round((bad - a) * 1e6) / 1e6)} phút, mà tiền đã là ${num(f(bad), 0)} cu-ron.` : `Only ${show1(Math.round((bad - a) * 1e6) / 1e6)} minutes late, and the bill is ${num(f(bad), 0)} crowns.`;
    else {
      const far = num(Math.max(f(a + d()) - f(a), f(a) - f(Math.max(0, a - d()))), 1);
      say.textContent = vi ? `Ra ngoài rồi, ở chỗ khoanh đỏ. Vặn đủ ${show1(d())}${unit()} thì nước lệch đến ${far} xăng-ti-mét. Vặn ít hơn đi.` : `Out, at the red ring. If he turns all of the ${show1(d())}${unit()}, the water is ${far} centimetres away. Turn it less.`;
    }
  }
  function none() {
    say.textContent = q().boots ? (vi ? 'Đúng. Trễ nửa giây cũng tám cu-ron. Ở đây không số nào được, và đó là một bước nhảy.' : 'Right. Half a second late, and it is eight crowns. No number will do here, and that is a jump.')
      : vi ? 'Có đấy. Cứ vặn ít đi nữa mà xem.' : 'There is one. Go on and turn it less.';
  }
  box.append(ask, svg, el('div', { class: 'row' }, button('−', move(1), vi ? 'vặn ít hơn' : 'turn less'), out, button('+', move(-1), vi ? 'vặn nhiều hơn' : 'turn more'), button(vi ? 'Cá!' : 'I bet', bet), button(vi ? 'Không số nào được' : 'No number will do', none)), say,
    el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => go(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => go(k + 1))));
  go(0);
});
