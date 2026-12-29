Tales.start('two-shares', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 300;
  const wild = m => 10 * Math.sin(2 * Math.PI * Math.log2(Math.abs(m) / 60));
  const rounds = [                                                            // f, g: the two arms, m minutes from noon; K, M: their places; e: the finger
    { f: m => 150 + 3 * m / 60, g: m => 88 + 5 * m / 60, K: 150, M: 88, e: 2 },
    { f: m => 140 + 2 * m / 60, g: m => 96 + 24 * m / 60, K: 140, M: 96, e: 2 },
    { f: m => 150 + 6 * m / 60, g: m => 88 + 6 * m / 60, K: 150, M: 88, e: .5 },
    { f: m => 140 + wild(m), g: m => 100 - wild(m), K: 140, M: 100, e: 2 }];
  const minutes = [60, 40, 30, 24, 20, 12, 10, 7, 5, 4, 3, 2, 1];
  let k = 0, a = 4, b = 4, i = 0, bad = null;                                 // a, b: quarters of a half of e
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Hai nhánh sông và tổng của chúng quanh giờ trưa' : 'The two arms and their sum near noon' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), outs = [el('b', {}), el('b', {}), el('b', {})];
  const t = (x, y, s, size = 13, fill = '#3b3a36', an = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': an, fill }, s);
  const button = (s, f, l) => el('button', { type: 'button', onclick: f, ...(l ? { 'aria-label': l } : {}) }, s);
  const q = () => rounds[k], share = n => n * q().e / 8, cm = x => num(x, x === Math.round(x) ? 0 : x * 10 === Math.round(x * 10) ? 1 : 2);
  function late(f, L, near) {                                                 // the first moment in the time at which this line is not near enough
    for (let j = 1; j < 600; j++) for (const s of [-1, 1]) { const m = s * minutes[i] * j / 600; if (Math.abs(f(m) - L) >= near - 1e-9) return m; }
    return null;
  }
  function draw() {
    const { f, g, K, M, e } = q(), wide = Math.max(4, minutes[i] * 1.6), X = m => W / 2 + 12 + m / wide * 178, c = [];
    [[f, K, share(a), '#1d4ed8', 52], [g, M, share(b), '#2f6f4f', 148], [m => f(m) + g(m), K + M, e, '#c2410c', 244]].forEach(([h, L, near, col, y0]) => {
      const zoom = 26 / e, Y = v => y0 - (v - L) * zoom;
      c.push(el('rect', { x: 44, y: y0 - 42, width: 356, height: 84, fill: '#fff', stroke: '#3b3a36' }), el('rect', { x: 44, y: Y(L + near), width: 356, height: 2 * near * zoom, fill: col, opacity: .18 }));
      c.push(el('rect', { x: X(-minutes[i]), y: y0 - 42, width: X(minutes[i]) - X(-minutes[i]), height: 84, fill: '#c79a2b', opacity: .22 }), t(39, y0 + 5, String(L), 13, col, 'end'));
      let p = '', on = false;
      for (let j = 0; j <= 700; j++) {
        const m = -wide + 2 * wide * j / 700, y = Y(h(m));
        if (Math.abs(m) < wide / 60 || y < y0 - 41 || y > y0 + 41) { on = false; continue; }
        p += `${on ? 'L' : 'M'}${X(m).toFixed(1)} ${y.toFixed(1)}`; on = true;
      }
      c.push(el('path', { d: p || 'M0 0', fill: 'none', stroke: col, 'stroke-width': 2.4 }));
      if (bad !== null) c.push(el('circle', { cx: X(bad), cy: Math.max(y0 - 36, Math.min(y0 + 36, Y(h(bad)))), r: 7, fill: 'none', stroke: '#3b3a36', 'stroke-width': 2.4 }));
    });
    c.push(el('line', { x1: X(0), x2: X(0), y1: 6, y2: 290, stroke: '#c79a2b', 'stroke-width': 3 }), t(27, 104, '+', 18), t(27, 201, '=', 18), t(X(0) + 26, 298, '12:00', 12));
    svg.replaceChildren(...c); outs[0].textContent = cm(share(a)) + ' cm'; outs[1].textContent = cm(share(b)) + ' cm'; outs[2].textContent = minutes[i] + (vi ? ' phút' : ' min');
  }
  function show(n) {
    k = (n + rounds.length) % rounds.length; a = b = 8; i = 0; bad = null; say.textContent = '';
    ask.textContent = vi ? `Lượt ${k + 1}. Oliver nói: "Tổng phải gần đến ${cm(q().e)} xăng-ti-mét." Bạn cho mỗi nhánh bao nhiêu, và từ mấy phút trở vào?` : `Round ${k + 1}. Oliver says: "The sum within ${cm(q().e)} centimetres." What do you give to each arm, and from how many minutes on?`; draw();
  }
  const set = f => () => { f(); bad = null; say.textContent = ''; draw(); };
  function check() {
    const { f, g, K, M, e } = q(), one = late(f, K, share(a)), two = late(g, M, share(b));
    if (share(a) + share(b) > e + 1e-9) {
      const m = late(x => f(x) + g(x), K + M, e); bad = m; draw();
      say.textContent = (vi ? `Bạn chia ra ${cm(share(a) + share(b))}, mà chỉ có ${cm(e)}. ` : `You have given away ${cm(share(a) + share(b))}, and there are only ${cm(e)}. `) + (m !== null ? (vi ? 'Đây là lúc cả hai cùng trễ, và tổng ra khỏi dải của nó.' : 'Here both are late, and the sum leaves its strip.') : vi ? 'Lần này còn may, nhưng chẳng ai hứa trước được.' : 'This time you were lucky, but nobody can promise it.');
    } else if (one !== null || two !== null) {
      bad = one ?? two; draw();
      say.textContent = one !== null ? (vi ? 'Nhánh bắc ra khỏi phần của nó. Hãy lấy ít phút hơn, hoặc cho nó phần rộng hơn.' : 'The north arm leaves its share. Take fewer minutes, or give it more.') : vi ? 'Nhánh nam ra khỏi phần của nó. Hãy lấy ít phút hơn, hoặc cho nó phần rộng hơn.' : 'The south arm leaves its share. Take fewer minutes, or give it more.';
    } else { bad = null; draw(); say.textContent = vi ? 'Oliver chịu thua. Hai nhánh ở trong phần của mình, nên tổng không ra ngoài được. Bạn chẳng cần nhìn tổng nữa.' : 'Oliver gives up. Both arms stay in their shares, so the sum cannot get out. You need not even look at it.'; }
  }
  function never() {
    say.textContent = k === 3 ? (vi ? 'Đúng. Hai nhánh không đi về đâu cả, nên quy tắc im lặng. Vậy mà tổng vẫn đứng yên ở 240, vì nhánh này được bao nhiêu thì nhánh kia mất bấy nhiêu.' : 'Right. The arms go nowhere, so the rule is silent. And still the sum lies at 240, because one arm wins what the other one loses.')
      : vi ? 'Được đấy. Hai nhánh đều đi về chỗ của mình.' : 'It can be done. Both arms go to their places.';
  }
  const more = (n, d) => set(() => { if (n) b = Math.max(1, Math.min(8, b + d)); else a = Math.max(1, Math.min(8, a + d)); });
  const L = vi ? ['bớt phần nhánh bắc', 'thêm phần nhánh bắc', 'bớt phần nhánh nam', 'thêm phần nhánh nam', 'ít phút hơn', 'nhiều phút hơn'] : ['less for the north arm', 'more for the north arm', 'less for the south arm', 'more for the south arm', 'fewer minutes', 'more minutes'];
  box.append(ask, svg, el('div', { class: 'row' }, vi ? 'Bắc' : 'North', button('−', more(0, -1), L[0]), outs[0], button('+', more(0, 1), L[1])), el('div', { class: 'row' }, vi ? 'Nam' : 'South', button('−', more(1, -1), L[2]), outs[1], button('+', more(1, 1), L[3])),
    el('div', { class: 'row' }, button('−', set(() => { i = Math.min(minutes.length - 1, i + 1); }), L[4]), outs[2], button('+', set(() => { i = Math.max(0, i - 1); }), L[5]), button(vi ? 'Cá!' : 'I bet', check), button(vi ? 'Hai nhánh này không làm được' : 'These arms cannot do it', never)), say,
    el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => show(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => show(k + 1))));
  show(0);
});
