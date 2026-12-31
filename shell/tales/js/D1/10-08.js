// One play: five drawings, a bet, and a finger that uses each line once.
Tales.start('cross-once', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', PLAIN = '#b9b2a2';
  const PANES = { A: [0, 1], B: [0.75, 1], C: [1.5, 1], D: [0, 0], E: [0.75, 0], F: [1.5, 0] };
  const HOUSE = { A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1] };
  const MAPS = [
    { name: vi ? 'ngôi nhà' : 'the house', spots: { ...HOUSE, E: [0.5, 1.6] }, lines: 'AB BC CD DA AC BD DE EC', low: 0, high: 1.6 },
    { name: vi ? 'phong thư' : 'the letter', spots: HOUSE, lines: 'AB BC CD DA AC BD', low: 0, high: 1 },
    { name: vi ? 'ngôi nhà có hầm' : 'the house with a cellar', spots: { ...HOUSE, E: [0.5, 1.6], F: [0.5, -0.6] }, lines: 'AB BC CD DA AC BD DE EC AF FB', low: -0.6, high: 1.6 },
    { name: vi ? 'cửa sổ hai ô' : 'two window panes', spots: PANES, lines: 'AB BC DE EF AD BE CF', low: 0, high: 1 },
    { name: vi ? 'cửa sổ bốn ô' : 'four window panes', spots: { A: [0, 1.5], B: [0.75, 1.5], C: [1.5, 1.5], D: [0, 0.75], E: [0.75, 0.75], F: [1.5, 0.75], G: [0, 0], H: [0.75, 0], I: [1.5, 0] }, lines: 'AB BC DE EF GH HI AD DG BE EH CF FI', low: 0, high: 1.5 },
  ].map(m => ({ ...m, lines: m.lines.split(' ') }));
  let which = 0, bet = null, way = [], stuck = 0;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const dots = el('div', { class: 'row' });
  const map = () => MAPS[which];
  const other = (e, n) => (e[0] === n ? e[1] : e[0]);
  const used = () => way.slice(1).map((n, i) => map().lines.findIndex(e => e.includes(n) && e.includes(way[i])));
  const line = (a, b) => map().lines.findIndex(e => e.includes(a) && e.includes(b) && a !== b);
  const here = () => way[way.length - 1];
  const free = n => !way.length || (line(here(), n) >= 0 && !used().includes(line(here(), n)));
  const spot = n => {
    const m = map(), k = Math.min(130, 250 / (m.high - m.low)), wide = Math.max(...Object.values(m.spots).map(p => p[0]));
    return [320 + k * (m.spots[n][0] - wide / 2), 165 - k * (m.spots[n][1] - (m.low + m.high) / 2)];
  };
  function go(n) {
    if (bet === null || !free(n)) return;
    way.push(n);
    if (over() && way.length <= map().lines.length) stuck++;
    show();
  }
  const over = () => way.length > 0 && !Object.keys(map().spots).some(n => n !== here() && line(here(), n) >= 0 && free(n));
  function draw() {
    const m = map(), done = used(), kids = [];
    m.lines.forEach((e, i) => {
      const [x1, y1] = spot(e[0]), [x2, y2] = spot(e[1]), k = done.indexOf(i);
      kids.push(el('line', { x1, y1, x2, y2, stroke: k < 0 ? PLAIN : BLUE, 'stroke-width': k < 0 ? 4 : 8, 'stroke-linecap': 'round' }));
    });
    done.forEach((i, k) => {
      const [x1, y1] = spot(way[k]), [x2, y2] = spot(way[k + 1]), x = x1 + 0.36 * (x2 - x1), y = y1 + 0.36 * (y2 - y1);
      kids.push(el('circle', { cx: x, cy: y, r: 12, fill: '#fff', stroke: BLUE, 'stroke-width': 2 }), el('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 15, fill: INK }, String(k + 1)));
    });
    Object.keys(m.spots).forEach(n => {
      const [x, y] = spot(n);
      kids.push(el('g', { onclick: () => go(n), style: 'cursor:pointer' },
        el('circle', { cx: x, cy: y, r: 20, fill: n === here() ? ORANGE : INK }),
        el('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#fff' }, n)));
    });
    svg.setAttribute('aria-label', vi ? `Hình vẽ: ${m.name}. Các nét: ${m.lines.join(', ')}.` : `The drawing: ${m.name}. The lines: ${m.lines.join(', ')}.`);
    svg.replaceChildren(...kids);
  }
  function tell() {
    const m = map(), n = m.lines.length, k = Math.max(0, way.length - 1), left = n - k;
    let s = vi ? `Hình ${which + 1} trong 5, ${m.name}: ${n} nét. ` : `Drawing ${which + 1} of 5, ${m.name}: ${n} lines. `;
    if (bet === null) s += vi ? 'Có vẽ được mỗi nét đúng một lần không? Hãy đoán trước.' : 'Can one use each line exactly once? Make your bet first.';
    else if (!way.length) s += vi ? 'Hãy chọn chấm bắt đầu.' : 'Choose a dot to begin.';
    else if (!left) {
      const home = here() === way[0];
      s += vi ? `Xong! Đủ ${n} nét, mỗi nét một lần: ${way.join(', ')}. ` : `Done! All ${n} lines, each once: ${way.join(', ')}. `;
      s += bet ? (vi ? 'Bạn đoán đúng. ' : 'Your bet was right. ') : (vi ? 'Bạn đã đoán là không được, thế mà được. ' : 'You had bet against it, and it works. ');
      s += home ? (vi ? 'Bạn về lại chấm đầu tiên. Bắt đầu ở chấm khác thì sao?' : 'You are back at the first dot. What if you begin at another one?') : (vi ? `Bạn dừng ở ${here()}. Bắt đầu ở chấm khác thì sao?` : `You ended at ${here()}. What if you begin at another dot?`);
    } else if (over()) {
      s += vi ? `Mắc kẹt ở ${here()}, còn ${left} nét. ` : `Stuck at ${here()}, with ${left} ${left === 1 ? 'line' : 'lines'} left. `;
      if (stuck > 2) s += vi ? 'Hãy đếm số nét ở mỗi chấm.' : 'Count the lines at each dot.';
    } else s += vi ? `Đã đi ${k} nét, còn ${left}. Bạn đang ở ${here()}.` : `${k} used, ${left} left. You are at ${here()}.`;
    say.textContent = s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const yes = button('', vi ? 'Tôi đoán là được' : 'I bet that it can be done', () => { bet = true; show(); });
  const no = button('', vi ? 'Tôi đoán là không được' : 'I bet that it cannot be done', () => { bet = false; show(); });
  yes.textContent = vi ? 'Tôi đoán: được' : 'My bet: yes';
  no.textContent = vi ? 'Tôi đoán: không được' : 'My bet: no';
  let keys = {};
  function begin() {
    bet = null; way = []; stuck = 0;
    keys = Object.fromEntries(Object.keys(map().spots).map(n => [n, button(n, vi ? `Đi đến chấm ${n}` : `Go to dot ${n}`, () => go(n))]));
    dots.replaceChildren(...Object.values(keys));
    show();
  }
  const back = button(vi ? 'Lùi một nét' : 'One line back', vi ? 'Bỏ nét vừa đi' : 'Take back the last line', () => { way.pop(); show(); });
  const again = button(vi ? 'Làm lại' : 'Begin again', vi ? 'Bắt đầu lại hình này' : 'Begin this drawing again', () => { way = []; show(); });
  const next = button(vi ? 'Hình tiếp theo' : 'Next drawing', vi ? 'Sang hình tiếp theo' : 'Go to the next drawing', () => { which = (which + 1) % MAPS.length; begin(); });
  function show() {
    yes.disabled = no.disabled = bet !== null;
    back.disabled = again.disabled = !way.length;
    Object.entries(keys).forEach(([n, b]) => { b.setAttribute('aria-disabled', String(bet === null || n === here() || !free(n))); });
    draw(); tell();
  }
  box.append(svg, say, el('div', { class: 'row' }, yes, no), dots, el('div', { class: 'row' }, back, again, next));
  begin();
});
