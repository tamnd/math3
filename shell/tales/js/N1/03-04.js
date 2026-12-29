Tales.start('one-fork', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 620, H = 270, X = 20, END = 20000;
  const FORKS = [[.1, '10 cm', '10 cm'], [.01, '1 cm', '1 cm'], [.001, '1 mm', '1 mm']];
  const BELLS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
  let lock = 5, fork = 1, at = 3, marks, state, coins;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Các vạch nước quanh cái chạc, trước và sau khi vặn chạc' : 'The marks of the water near the fork, before and after it is bolted' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (x, y, s, size = 14, fill = '#3b3a36', anchor = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': anchor, fill }, s);
  const button = (s, f) => { const b = el('button', { type: 'button' }, s); b.addEventListener('click', f); return b; };
  const long = d => d === 0 ? (vi ? 'không chút nào' : 'not at all') : d >= .995 ? num(d, 2) + ' m' : d >= .00995 ? num(d * 100, 1) + ' cm' : d >= .000995 ? num(d * 1000, 1) + ' mm' : (vi ? 'chưa đến 1 mm' : 'less than 1 mm');
  function fill(from = 1) {
    if (from === 1) { marks = [0]; coins = []; }
    for (let n = from, s = marks[from - 1]; n <= END; n++) {
      if (lock === 5) s = 4 - 2 / 2 ** Math.floor(Math.log2(n) + 1e-9);
      else if (lock === 8) { const head = n === 1 || Math.random() < .5; s += (head ? 1 : -1) / (n * n); if (n <= 12) coins[n - 1] = head ? (vi ? 'N' : 'H') : (vi ? 'S' : 'T'); }
      else s = Math.sqrt(n);
      marks[n] = s;
    }
    state = null;
  }
  const bell = () => BELLS[at], room = () => FORKS[fork][0];
  function run() {
    const N = bell(), c = marks[N]; let m = N + 1;
    if (lock === 8) fill(m);
    while (m <= END && Math.abs(marks[m] - c) <= room() + 1e-12) m++;
    state = m > END ? { ok: 1 } : { m }; tell(); draw();
  }
  function tell() {
    const N = bell(), step = N > 1 ? Math.abs(marks[N] - marks[N - 1]) : null, f = FORKS[fork][vi ? 2 : 1];
    let s = vi ? `Chạc vặn ở hồi chuông ${num(N, 0)}, chừa ${f} ở trên và ở dưới. ` : `The fork is bolted at bell ${num(N, 0)}, with ${f} of room above and below. `;
    if (step !== null) s += vi ? `Bước cuối cùng của nước: ${long(step)}. ` : `The last step of the water: ${long(step)}. `;
    if (!state) s += vi ? 'Nó có giữ được không?' : 'Will it hold?';
    else if (state.m) s += (vi ? `Gãy ở hồi chuông ${num(state.m, 0)}.` : `It breaks at bell ${num(state.m, 0)}.`) + (lock === 0 ? (vi ? ' Trên đồi, chạc nào vặn lúc nào rồi cũng gãy.' : ' On the hill each fork breaks some day, whenever you bolt it.') : (vi ? ' Hãy thử một hồi chuông muộn hơn.' : ' Try a later bell.'));
    else {
      const rest = lock === 5 ? 4 - marks[N] : 1 / N, sure = rest <= room() + 1e-12;
      s += vi ? `Nó giữ được qua ${num(END, 0)} hồi chuông. ` : `It holds through ${num(END, 0)} bells. `;
      s += sure ? (vi ? `Và nó giữ mãi: tất cả những gì còn đến, cộng lại, nhiều nhất là ${long(rest)}.` : `And it holds for ever: all that is still to come is together at most ${long(rest)}.`)
        : (vi ? 'Lần này là nhờ may mắn. Với những đồng xu khác nó có thể gãy.' : 'This time it was luck. With other coins it can break.');
    }
    if (lock === 8) s += vi ? ` Các đồng xu đầu tiên: ${coins.join(' ')} (N là ngửa, S là sấp).` : ` The first coins: ${coins.join(' ')}.`;
    say.textContent = s;
  }
  function draw() {
    const N = bell(), c = marks[N], r = room(), mid = 130, scale = 44 / r, y = v => Math.max(14, Math.min(246, mid - (v - c) * scale));
    const till = !state ? N : state.m || END, xN = X + 230, z = n => n <= N ? X + 14 + (xN - X - 14) * Math.log(n) / Math.log(Math.max(N, 2)) : xN + (W - 44 - xN) * Math.log(n / N) / Math.log(Math.max(till / N, 1.0001));
    const o = [el('rect', { x: 0, y: 0, width: W, height: H, fill: '#e3e0d8' }), el('rect', { x: xN, y: mid - 44, width: W - 20 - xN, height: 88, fill: '#d3a637', 'fill-opacity': state && state.m ? .12 : .28 })];
    for (const d of [-44, 44]) o.push(el('line', { x1: xN, x2: W - 20, y1: mid + d, y2: mid + d, stroke: '#d3a637', 'stroke-width': 8 }));
    const list = []; for (let n = 1; n <= till; n = n < 40 || n === N - 1 ? n + 1 : Math.min(n < N ? N : till, Math.ceil(n * 1.012)) + (n === till ? 1 : 0)) list.push(n);
    if (list[list.length - 1] !== till) list.push(till);
    let d = ''; for (const n of list) d += (d ? ` H${z(n).toFixed(1)} V` : `M${z(n).toFixed(1)} `) + y(marks[n]).toFixed(1);
    o.push(el('path', { d, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2 }), el('circle', { cx: xN, cy: mid, r: 6, fill: '#d3a637', stroke: '#3b3a36', 'stroke-width': 2 }));
    o.push(t(X + 14, 264, '1'), t(xN, 264, num(N, 0)), t(W - 24, mid - 54, '+' + FORKS[fork][1], 14, '#3b3a36', 'end'), t(W - 24, mid + 66, '\u2212' + FORKS[fork][1], 14, '#3b3a36', 'end'));
    if (state) o.push(t(W - 44, 264, num(till, 0)));
    if (state && state.m) o.push(el('circle', { cx: W - 44, cy: y(marks[state.m]), r: 8, fill: '#c2410c', stroke: '#3b3a36', 'stroke-width': 1.5 }));
    svg.replaceChildren(...o);
  }
  const set = f => () => { f(); state = null; tell(); draw(); };
  const row = (...b) => el('div', { class: 'row' }, ...b);
  const pick = n => set(() => { lock = n; fill(); });
  box.append(svg, row(button(vi ? 'Âu 5' : 'Lock five', pick(5)), button(vi ? 'Âu 8' : 'Lock eight', pick(8)), button(vi ? 'Ngọn đồi' : 'The hill', pick(0))),
    row(...FORKS.map((f, i) => button((vi ? 'Chạc ' : 'Fork ') + f[1], set(() => { fork = i; })))),
    row(button(vi ? 'Hồi chuông sớm hơn' : 'Earlier bell', set(() => { at = Math.max(0, at - 1); })), button(vi ? 'Hồi chuông muộn hơn' : 'Later bell', set(() => { at = Math.min(BELLS.length - 1, at + 1); })), button(vi ? 'Cho nước chạy' : 'Let the water run', run)), say);
  fill(); tell(); draw();
});
