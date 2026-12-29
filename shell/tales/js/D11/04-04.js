Tales.start('two-flags', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', PAPER = '#f2efe4', RED = '#c2410c', BLUE = '#3d8fb0', GOLD = '#c79a2b';
  const MASTS = [[30, 8, 32], [240, 27, 250], [112, 30, 120], [418, 112, 430]], X = 209, Y0 = 350, HIGH = 320;       // red, blue, height of the mast
  let which = 0, at = [30, 8], held = 0, moves = 0, k = 4;
  const svg = el('svg', { viewBox: '0 0 418 380', role: 'group', style: 'cursor:pointer;touch-action:manipulation', 'aria-label': t('A mast with two signal flags', 'Cột buồm với hai lá cờ hiệu') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), sum = el('p', { class: 'say' }), top = () => MASTS[which][2], y = n => Y0 - HIGH * n / top();
  const num = n => vi && n >= 10000 ? String(n).replace(/\B(?=(\d{3})+$)/g, ' ') : n >= 1000 && !vi ? n.toLocaleString('en') : String(n);
  const colour = i => i ? t('blue', 'xanh') : t('red', 'đỏ'), up = () => at[0] ** 2 + at[1] ** 2, low = () => at[0] * at[1] + 1, reads = () => up() % low() === 0 ? up() / low() : 0;
  function flag(i) {
    const n = at[i], d = i ? -1 : 1, v = y(n) - (n ? 0 : 12), x = X + 13 * d;
    const g = el('g', { role: 'button', tabindex: 0, 'data-f': i, 'aria-pressed': String(i === held), 'aria-label': t(`The ${colour(i)} flag, rung ${n}. Move with the arrow keys.`, `Cờ ${colour(i)}, nấc ${n}. Dời bằng các phím mũi tên.`) },
      i === held ? el('rect', { x: i ? x - 60 : x - 5, y: v - 25, width: 65, height: 50, rx: 8, fill: 'none', stroke: GOLD, 'stroke-width': 3, 'stroke-dasharray': '4 5' }) : '',
      el('path', { transform: `translate(${x} ${v}) scale(${d} 1)`, d: 'M0 -14 C16 -20 30 -8 52 -14 L46 0 L52 14 C30 20 16 8 0 14 Z', fill: i ? BLUE : RED, stroke: INK, 'stroke-width': 1.8 }),
      el('text', { x: X + 98 * d, y: v + 7, 'text-anchor': 'middle', 'font-size': 20, fill: PAPER }, String(n)), el('rect', { x: i ? x - 110 : x, y: v - 24, width: 110, height: 48, fill: 'transparent' }));
    g.addEventListener('click', e => { e.stopPropagation(); choose(i); });
    g.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); held = i; put(at[i] + (e.key === 'ArrowUp' ? 1 : -1)); } else return;
      box.querySelector(`[data-f="${i}"]`)?.focus();
    });
    return g;
  }
  function draw(message) {
    const step = top() < 40 ? 1 : 10, r = reads();
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: 410, height: 372, rx: 8, fill: '#1f2f4d', stroke: '#8a5a2b', 'stroke-width': 3 }), el('rect', { x: 6, y: Y0, width: 406, height: 24, fill: '#7d5c3e' }), el('path', { d: `M${X - 6} ${Y0 + 4} L${X - 3} 20 H${X + 3} L${X + 6} ${Y0 + 4} Z`, fill: '#a97c4b', stroke: INK, 'stroke-width': 1.6 }));
    for (let n = step; n <= top(); n += step) { const w = n % (10 * step) ? 9 : 13; svg.append(el('path', { d: `M${X - w} ${y(n)} H${X + w}`, stroke: '#e2c28e', 'stroke-width': w > 9 ? 2.4 : 1.4 })); }
    if (r === k) svg.append(el('circle', { cx: 376, cy: 330, r: 8, fill: '#f4d35e' }), el('circle', { cx: 376, cy: 330, r: 15, fill: 'none', stroke: '#f4d35e', 'stroke-width': 2, opacity: .6 }));
    svg.append(flag(1 - held), flag(held));
    const [a, b] = at;
    sum.textContent = `${a} · ${a} + ${b} · ${b} = ${num(up())} = ` + (r ? `${r} · ${num(low())}` : `${Math.floor(up() / low())} · ${num(low())} + ${num(up() % low())}`);
    say.textContent = message ?? (r === k ? a && b ? t(`The harbour reads ${k}. Good.`, `Bến cảng đọc được số ${k}. Tốt lắm.`) : t(`One flag is on the deck, the other at ${a + b}, and ${a + b} times ${a + b} is ${k}. Moves: ${moves}.`, `Một lá cờ nằm trên sàn, lá kia ở nấc ${a + b}, và ${a + b} nhân ${a + b} bằng ${k}. Số lần dời: ${moves}.`)
      : !a && !b ? t('Both flags are on the deck. That is no signal at all.', 'Cả hai lá cờ đều nằm trên sàn. Thế thì chẳng còn tín hiệu gì.') : r ? t(`This is a signal, but it says ${r} and not ${k}. They send the doctor.`, `Đây là một tín hiệu, nhưng nó báo ${r} chứ không phải ${k}. Bên kia cho bác sĩ sang.`) : t('It does not come out whole. They get the doctor ready.', 'Chia không hết. Bên kia đang gọi bác sĩ.'));
  }
  function choose(i) { held = i; draw(t(`The ${colour(i)} flag. To which rung?`, `Lá cờ ${colour(i)}. Dời đến nấc nào?`)); }
  function put(n) { n = Math.max(0, Math.min(top(), n)); if (n === at[held]) return; at[held] = n; moves++; draw(); }
  svg.addEventListener('click', e => { const m = svg.getScreenCTM(); put(Math.round((Y0 - (e.clientY - m.f) / m.d) * top() / HIGH)); });
  function jump() {
    if (reads() !== k) return draw(t(`First the harbour must read ${k} again.`, `Trước hết bến cảng phải đọc lại được số ${k} đã.`));
    const other = at[1 - held], n = k * other - at[held];
    if (n < 0) return draw(t('Its other place would be below the deck. There is nothing there.', 'Chỗ kia của nó nằm dưới sàn. Ở đó chẳng có gì.'));
    if (n > top()) return draw(t(`Its other place is rung ${num(n)}. The mast is not so high.`, `Chỗ kia của nó là nấc ${num(n)}. Cột buồm không cao đến thế.`));
    put(n);
  }
  function begin() { at = MASTS[which].slice(0, 2); held = 0; moves = 0; k = reads(); draw(t(`The signal says ${k}. Bring one flag to the deck, and let it always say ${k}.`, `Tín hiệu báo số ${k}. Hãy đưa một lá cờ xuống sàn, mà lúc nào cũng báo số ${k}.`)); }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  box.append(svg, say, sum, el('div', { class: 'row' }, button(t('Jump', 'Nhảy'), jump), button(t('Start again', 'Làm lại'), begin), button(t('Next mast', 'Cột khác'), () => { which = (which + 1) % MASTS.length; begin(); })));
  begin();
});
