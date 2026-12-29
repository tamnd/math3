Tales.start('calm-crossing', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', GREEN = '#4c7a56', WOOD = '#6b5230', GRID = '#cfc8b6';
  // every four seconds the wind makes the swing WIND times as big, and each bucket makes it 0.9 times as big
  const WIND = [1.05, 1.1, 1.2], NEED = [2, 3, 4], MINUTE = 60, RUN = 11;
  let day = 0, tight = 0, buckets = 0, now = 0, ran = false, frame = 0;
  const done = [false, false, false];
  const rate = () => Math.log(WIND[day] * 0.9 ** buckets) / 4;
  const size = t => 10 * Math.exp(rate() * t);
  const turn = () => 2 * Math.PI / (tight ? 3 : 4);
  const place = t => size(t) * Math.cos(turn() * t);
  const speed = t => size(t) * (rate() / turn() * Math.cos(turn() * t) - Math.sin(turn() * t));
  // Rowan lets the bridge down as soon as a swing reaches one metre
  const end = () => rate() > 0 ? Math.min(MINUTE, Math.log(10) / rate()) : MINUTE;
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img', 'aria-label': vi ? 'Cây cầu thừng đung đưa trong gió. Bên phải là đường đi của chỗ đứng và tốc độ, bên dưới là một phút đung đưa.' : 'The rope bridge swings in the wind. On the right is the path of its place and its speed, and below it one minute of the swing.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, stroke, w) => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round' });
  const curve = (p, stroke, w) => el('path', { d: 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L'), fill: 'none', stroke, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const word = (x, y, s, anchor = 'middle', size = 17, fill = INK) => el('text', { x, y, 'text-anchor': anchor, 'font-size': size, fill }, s);
  function bucket(x, y, s) {
    return el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})` }, el('path', { d: 'M-13 14 Q0 -14 13 14', fill: 'none', stroke: INK, 'stroke-width': 2.4 }), el('path', { d: 'M-14 13 H14 L10 38 H-10 Z', fill: '#a9743f', stroke: INK, 'stroke-width': 2 }), el('path', { d: 'M-13 20 H13 M-11 32 H11', stroke: '#5b6b73', 'stroke-width': 3 }));
  }
  function gust(x, y, n) {
    return el('path', { d: `M${x} ${y} h${n} q16 0 14 -11 q-3 -10 -12 -5`, fill: 'none', stroke: '#fff', 'stroke-width': 3.4, 'stroke-linecap': 'round' });
  }
  // the bridge from its near end, with its middle s to the side
  function bridge(s, sag) {
    const at = (t, side) => { const u = 1.9 * t / (1 + 0.9 * t), h = 4 * u * (1 - u); return [200 + s * h * (1 - 0.35 * u) + side * (56 - 43 * u), 272 - 172 * u + sag * h]; };
    const g = [];
    for (let k = 0; k < buckets; k++) { const j = k >> 1, t = [0.3, 0.45, 0.65][j], side = k % 2 ? 1 : -1, [x0, y] = at(t, side), x = x0 + side * [40, 32, 25][j]; g.push(line(x0, y, x, y, WOOD, 4), line(x, y, x, y + 8, INK, 2), bucket(x, y + 8, [0.8, 0.62, 0.48][j])); }
    for (let i = 0; i < 15; i++) g.push(el('path', { d: 'M' + [at(i / 15, -1), at(i / 15, 1), at((i + 0.72) / 15, 1), at((i + 0.72) / 15, -1)].map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L') + ' Z', fill: '#b98d5e', stroke: INK, 'stroke-width': 1.3 }));
    for (const side of [-1.04, 1.04]) {
      const up = t => { const [x, y] = at(t, side); return [x, y - 56 + 42 * t]; };
      g.push(curve(Array.from({ length: 31 }, (_, i) => up(i / 30)), WOOD, tight ? 6 : 4.5));
      for (const t of [0, 0.1, 0.2, 0.32, 0.46, 0.62, 0.8, 1]) g.push(line(...at(t, side), ...up(t), WOOD, t ? 2 : 7));
    }
    return g;
  }
  function draw() {
    const last = end(), down = ran && now >= last && last < MINUTE, y = ran ? place(now) : 10, v = ran ? speed(now) : 0;
    const top = Math.max(12, ran ? Math.max(10, size(last)) : 10), k = 92 / top, m = 42 / top, X = 522, Y = 118, Y2 = 336, tx = t => 422 + 200 * t / MINUTE;
    const kids = [el('rect', { width: 400, height: 420, fill: '#b9c9d2' }), el('rect', { y: 98, width: 400, height: 322, fill: '#6f98aa' }), el('path', { d: 'M70 106 Q200 76 330 106 Q200 120 70 106 Z', fill: '#8fae7d' })];
    kids.push(gust(26, 44, 44 + 30 * day), gust(250, 30, 30 + 34 * day));
    if (day > 0) kids.push(gust(150, 66, 60));
    if (day > 1) kids.push(gust(60, 84, 50), gust(290, 78, 46));
    kids.push(...bridge(down ? 0 : 160 * Math.tanh(y * 2.6 / 160), down ? 66 : (tight ? 6 : 20) + 5 * buckets));
    kids.push(el('path', { d: 'M0 420 V312 Q60 276 130 270 H270 Q340 276 400 312 V420 Z', fill: '#b9ae98' }));
    if (!down) kids.push(word(200, 340, `${num(Math.abs(y), 1)} cm`, 'middle', 30, ran && now >= last && size(MINUTE) <= 1 ? GREEN : INK));
    kids.push(el('rect', { x: 400, width: 240, height: 420, fill: '#fffdf7' }), line(X - 104, Y, X + 104, Y, GRID, 2), line(X, Y - 104, X, Y + 104, GRID, 2), word(638, Y - 6, vi ? 'chỗ' : 'place', 'end', 15), word(X + 6, 16, vi ? 'tốc độ' : 'speed', 'start', 15));
    kids.push(line(422, Y2, 622, Y2, GRID, 2));
    for (let s = 0; s <= 60; s += 10) kids.push(line(tx(s), Y2 - 5, tx(s), Y2 + 5, GRID, 2));
    kids.push(word(422, 406, '0', 'middle', 15), word(622, 406, vi ? '60 giây' : '60 s', 'end', 15));
    const colour = rate() > 0 ? RED : GREEN;
    if (ran && now > 0) {
      const n = Math.max(2, Math.ceil(now * 12)), ts = Array.from({ length: n + 1 }, (_, i) => now * i / n);
      kids.push(curve(ts.map(t => [X + k * place(t), Y - k * speed(t)]), colour, 2.4), curve(ts.map(t => [tx(t), Y2 - m * place(t)]), colour, 2));
    }
    kids.push(el('circle', { cx: X + k * y, cy: Y - k * v, r: 7, fill: RED, stroke: INK, 'stroke-width': 2 }));
    svg.replaceChildren(...kids);
  }
  function stop() { cancelAnimationFrame(frame); frame = 0; }
  const many = n => vi ? `${n} cái xô` : `${n} bucket${n === 1 ? '' : 's'}`;
  function morning() {
    const name = vi ? ['gió nhẹ', 'gió như hôm thứ Bảy', 'gió giật mạnh'][day] : ['a light wind', 'the wind of that Saturday', 'a hard wind'][day];
    return vi ? `Buổi sáng thứ ${['nhất', 'hai', 'ba'][day]}, ${name}: cứ bốn giây cầu văng xa gấp ${num(WIND[day], 2)} lần.` : `Morning ${day + 1}, ${name}: every four seconds it makes the swing ${num(WIND[day], 2)} times as big.`;
  }
  function verdict() {
    const last = end(), left = size(MINUTE), hurry = tight ? (vi ? ' Thừng căng chỉ làm cầu vội hơn, chứ không êm hơn.' : ' Tight ropes only make the bridge quicker, not calmer.') : '';
    if (last < MINUTE) return (vi ? `Sau ${Math.round(last)} giây cầu đã văng xa một mét. Chú Rowan quay tời hạ cầu xuống nước.` : `After ${Math.round(last)} seconds it swings a whole metre. Rowan turns the crank and lets the bridge down.`) + hurry;
    const cm = num(left, left < 10 ? 2 : 0);
    if (left > 1) return (rate() > 0 ? (vi ? `Sau một phút cầu văng ${cm} phân, xa hơn lúc đầu. Ông Thomas lắc đầu.` : `After a minute it swings ${cm} cm, more than at the start. Thomas shakes his head.`)
      : (vi ? `Cầu có lặng dần, nhưng sau một phút vẫn còn ${cm} phân. Ông Thomas đợi thêm.` : `It does get calmer, but after a minute it is still ${cm} cm. Thomas waits.`)) + hurry;
    if (buckets > NEED[day]) return (vi ? `Còn ${cm} phân. Cầu lặng rồi, nhưng ${many(buckets)} kéo nó trĩu xuống. Ít hơn cũng đủ.` : `Only ${cm} cm. It is calm, but ${many(buckets)} pull it down a lot. Fewer would do.`) + hurry;
    done[day] = true;
    const all = done.every(Boolean);
    return (vi ? `Còn ${cm} phân, chỉ với ${many(buckets)}. Ông Thomas đi qua được rồi!` : `Only ${cm} cm, and with only ${many(buckets)}. Thomas walks across!`) + (all ? (vi ? ' Cả ba buổi sáng đều xong. Gió càng mạnh thì càng cần nhiều xô, còn thừng căng hay chùng thì không quan trọng.' : ' That was the last of the three mornings. A stronger wind needs more buckets, and it does not matter whether the ropes are slack or tight.') : (vi ? ' Buổi sáng khác thì gió khác.' : ' Another morning has another wind.'));
  }
  function ready(text) { stop(); ran = false; now = 0; say.textContent = text; draw(); }
  function go() {
    stop();
    ran = true;
    const last = end(), finish = () => { now = last; frame = 0; draw(); say.textContent = verdict(); };
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    say.textContent = vi ? 'Buông ra rồi. Một phút trôi qua, nhanh gấp mấy lần bình thường.' : 'The bridge swings. A minute goes by, a little faster than a real one.';
    let begin = 0;
    const step = ms => {
      if (!svg.isConnected) return;
      begin = begin || ms;
      now = (ms - begin) / 1000 * MINUTE / RUN;
      if (now >= last) return finish();
      draw();
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }
  const pick = (label, list, set) => el('label', {}, `${label} `, el('select', { onchange: e => { set(Number(e.target.value)); ready(vi ? `${tight ? 'Thừng căng' : 'Thừng chùng'}, ${many(buckets)}. Cầu bị kéo lệch mười phân.` : `${tight ? 'Tight' : 'Slack'} ropes, ${many(buckets)}. The bridge is pulled ten centimetres to the side.`); } }, ...list.map((s, i) => el('option', i ? { value: i } : { value: i, selected: '' }, s))));
  box.append(svg, say, el('div', { class: 'row' },
    pick(vi ? 'Thừng:' : 'Ropes:', vi ? ['chùng', 'căng'] : ['slack', 'tight'], v => { tight = v; }),
    pick(vi ? 'Số xô:' : 'Buckets:', ['0', '1', '2', '3', '4', '5', '6'], v => { buckets = v; }),
    el('button', { type: 'button', onclick: go }, vi ? 'Buông ra' : 'Let go'),
    el('button', { type: 'button', onclick: () => { day = (day + 1) % 3; ready(morning()); } }, vi ? 'Buổi sáng sau' : 'Next morning')));
  ready(morning());
});
