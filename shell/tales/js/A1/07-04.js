Tales.start('party', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 440, H = 262, T = (e, v) => vi ? v : e;
  const wool = ['#e0a21b', '#7c6a45', '#c0392b', '#2b7394', '#6b4fa0', '#9a9486', '#9a9486'];
  const guest = [T('Alice', 'Alice'), 'Gregory', 'Queenie', 'Oliver'], start4 = [3, 1, 4, 2];
  let mode = 0, p, turns, sel, hide, streak = 0, stools;
  const inv = q => q.reduce((s, a, i) => s + q.slice(i + 1).filter(b => b < a).length, 0);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T('Guests above, chairs below, and a thread from each guest to the right chair', 'Khách ở trên, ghế ở dưới, và sợi len nối mỗi vị khách với đúng ghế của mình') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), seats = el('div', { class: 'row' }), extra = el('div', { class: 'row' });
  const name = v => mode === 2 ? String(v) : guest[v - 1], X = (i, n) => W / 2 + (i - (n - 1) / 2) * Math.min(92, 400 / n);
  const people = () => p.length;
  function draw() {
    const n = people(), all = stools ? n + 2 : n, g = [el('rect', { width: W, height: H, fill: '#ecdcc0' })], way = p.map((v, i) => [i, v - 1]);
    if (!hide) {
      way.forEach(([i, j]) => g.push(el('line', { x1: X(i, all), y1: 62, x2: X(j, all), y2: 176, stroke: wool[j], 'stroke-width': 4 })));
      way.forEach(([a, b], s) => way.slice(s + 1).forEach(([c, d]) => {
        if (b < d) return;
        const t = (c - a) / ((b - a) - (d - c)); g.push(el('circle', { cx: X(a + t * (b - a), all), cy: 62 + t * 114, r: 6, fill: '#1f2430' }));
      }));
    }
    p.forEach((v, i) => {
      g.push(el('circle', { cx: X(i, all), cy: 40, r: 23, fill: sel === i ? '#f6e3b0' : '#fffdf7', stroke: wool[v - 1], 'stroke-width': 3.4, style: 'cursor:pointer', onclick: () => choose(i) }),
        el('text', { x: X(i, all), y: 47, 'font-size': 21, 'text-anchor': 'middle', fill: '#1f2430', 'pointer-events': 'none' }, String(v)),
        el('rect', { x: X(i, all) - 22, y: 176, width: 44, height: 40, rx: 6, fill: '#fffdf7', stroke: wool[i], 'stroke-width': 3.4 }), el('text', { x: X(i, all), y: 203, 'font-size': 21, 'text-anchor': 'middle', fill: '#1f2430' }, String(i + 1)));
    });
    if (stools) [n, n + 1].forEach(i => g.push(el('path', { d: `M${X(i, all) - 19} 178 h38 v8 h-38 Z M${X(i, all) - 13} 186 l-4 30 M${X(i, all) + 13} 186 l4 30`, fill: '#c99a63', stroke: '#7a4a22', 'stroke-width': 3 })));
    g.push(el('text', { x: W / 2, y: 247, 'font-size': 17, 'text-anchor': 'middle', fill: '#1f2430' }, hide ? '?' : `${T('Crossings', 'Số chỗ cắt')}: ${inv(p)}`));
    svg.replaceChildren(...g);
    seats.replaceChildren(...(mode === 2 ? [] : p.map((v, i) => el('button', { type: 'button', 'aria-pressed': String(sel === i), onclick: () => choose(i) }, name(v)))));
  }
  const right = () => inv(p) === 0;
  function count() {
    const a = Math.ceil(turns / 2), b = Math.floor(turns / 2);
    return mode === 1 ? T(`Gregory has called ${a}, Queenie ${b}.`, `Ông Gregory đã gọi ${a} lần, bà Queenie ${b} lần.`) : T(`Exchanges: ${turns}.`, `Số lần đổi: ${turns}.`);
  }
  function verdict(first) {
    let s = `${first} ${count()}`;
    if (right() && mode === 0) s += ' ' + (turns > 3 ? T('Everybody sits right. It can be done with three.', 'Ai cũng ngồi đúng. Ba lần là đủ đấy.') : T('Everybody sits right, and it cannot be done with fewer.', 'Ai cũng ngồi đúng, và không thể ít lần hơn.'));
    if (right() && mode === 1) s += ' ' + (turns % 2 ? T('Everybody sits right, but Queenie has one to come. Up!', 'Ai cũng ngồi đúng, nhưng bà Queenie còn một lượt. Đứng dậy!') : T('Everybody sits right, and both have called equally often. Supper!', 'Ai cũng ngồi đúng, và hai người đã gọi số lần bằng nhau. Ăn thôi!'));
    if (!right() && mode === 1 && turns >= 8 && !stools) s += ' ' + T('The soup is getting cold. Look at the crossings after each round, or fetch the stools.', 'Súp nguội dần rồi. Hãy nhìn số chỗ cắt sau mỗi vòng, hoặc đi lấy hai cái ghế đẩu.');
    say.textContent = s;
  }
  function choose(i) {
    if (mode === 2) return;
    if (sel === null) { sel = i; draw(); say.textContent = T(`${name(p[i])} gets up. Who else?`, `${name(p[i])} đứng dậy. Ai nữa?`); return; }
    if (sel === i) { sel = null; draw(); verdict(T('Nobody has moved.', 'Chưa ai đổi chỗ.')); return; }
    const a = p[sel], b = p[i]; [p[sel], p[i]] = [b, a]; sel = null; turns++; draw(); verdict(T(`${name(a)} and ${name(b)} have changed places.`, `${name(a)} và ${name(b)} đã đổi chỗ.`));
  }
  function same() { turns++; draw(); verdict(T('The two stools have changed places. Can you see it?', 'Hai cái ghế đẩu đã đổi chỗ. Bạn có thấy không?')); }
  function deal() {
    p = [1, 2, 3, 4, 5]; for (let i = 4; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    hide = true; draw(); guess.forEach(b => { b.disabled = false; }); more.disabled = true; say.textContent = T('Is this row odd or even? Count the pairs that stand the wrong way round.', 'Hàng này lẻ hay chẵn? Hãy đếm những cặp đứng ngược thứ tự.');
  }
  function bet(odd) {
    const k = inv(p), ok = k % 2 === odd; hide = false; streak = ok ? streak + 1 : 0; draw(); guess.forEach(b => { b.disabled = true; }); more.disabled = false;
    say.textContent = `${ok ? T('Right.', 'Đúng.') : T('No.', 'Chưa đúng.')} ${T(`There are ${k} crossings, so the row is ${k % 2 ? 'odd and its sign is −1' : 'even and its sign is +1'}. In a row right: ${streak}.`, `Có ${k} chỗ cắt, vậy hàng này ${k % 2 ? 'lẻ và có dấu −1' : 'chẵn và có dấu +1'}. Số lần đúng liền nhau: ${streak}.`)}`;
  }
  const B = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const guess = [B(T('Odd', 'Lẻ'), () => bet(1)), B(T('Even', 'Chẵn'), () => bet(0))], more = B(T('Next row', 'Hàng khác'), deal);
  const fetch2 = B(T('Fetch two equal stools', 'Lấy hai ghế đẩu giống hệt nhau'), () => { stools = true; fetch2.disabled = true; swap2.disabled = false; draw(); verdict(T('Two stools stand at the end of the table.', 'Hai ghế đẩu đứng ở cuối bàn.')); });
  const swap2 = B(T('Exchange the stools', 'Đổi chỗ hai ghế đẩu'), same), again = B(T('Start again', 'Làm lại'), () => go(mode));
  const modes = [T('Supper', 'Bữa tối'), T('Fair is fair', 'Công bằng'), T('Odd or even', 'Chẵn hay lẻ')].map((t, i) => B(t, () => go(i)));
  function go(m) {
    mode = m; turns = 0; sel = null; stools = false; hide = false; modes.forEach((b, i) => b.setAttribute('aria-pressed', String(i === m)));
    if (m === 2) { extra.replaceChildren(...guess, more); deal(); return; }
    p = [...start4]; fetch2.disabled = false; swap2.disabled = true; extra.replaceChildren(...(m ? [fetch2, swap2] : []), again); draw();
    say.textContent = m ? T('Gregory begins. Both must have called equally often when everybody sits right.', 'Ông Gregory gọi trước. Khi ai cũng ngồi đúng, hai người phải có số lần gọi bằng nhau.') : T('Choose two guests. They change places.', 'Chọn hai vị khách. Họ sẽ đổi chỗ cho nhau.');
  }
  box.append(svg, say, el('div', { class: 'row' }, ...modes), seats, extra); go(0);
});
