Tales.start('twelve-lamps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, N = 12, INK = '#3b3a36', GOLD = '#c79a2b', LIT = '#ffd36b';
  // match: the lamps that get a match; reach: how many steps up a hand goes; broken: lamps with a broken hand
  const ROUNDS = [
    { match: [0], reach: 1, broken: [], t: T('One match, for lamp 0. Each hand lights the next lamp.', 'Một que diêm, cho đèn 0. Bàn tay nào cũng thắp ngọn kế tiếp.'), s: T('Both lines of the rule are there, so all twelve burn.', 'Đủ cả hai điều, nên cả mười hai ngọn đều cháy.') },
    { match: [], reach: 1, broken: [], t: T('Each hand lights the next lamp. That is all we know.', 'Bàn tay nào cũng thắp ngọn kế tiếp. Ta chỉ biết có thế.'), s: T('This is the supper. Each promise is kept, and nobody brought a match.', 'Đây là bữa tối hôm ấy. Lời hứa nào cũng được giữ, mà chẳng ai mang diêm.') },
    { match: [0], reach: 1, broken: [6], t: T('A match for lamp 0. The hand of lamp 6 is broken.', 'Một que diêm cho đèn 0. Bàn tay của đèn 6 bị gãy.'), s: T('One hand is missing, and that is not one dark lamp. All the lamps after it are dark.', 'Thiếu một bàn tay thôi, nhưng không chỉ một ngọn tối. Mọi ngọn phía sau đều tối.') },
    { match: [4], reach: 1, broken: [], t: T('A match for lamp 4. Each hand lights the next lamp.', 'Một que diêm cho đèn 4. Bàn tay nào cũng thắp ngọn kế tiếp.'), s: T('From 4 on all burn. About the lamps below 4 the rule says nothing.', 'Từ đèn 4 trở lên đều cháy. Còn những ngọn dưới 4 thì quy tắc không nói gì.') },
    { match: [0], reach: 2, broken: [], t: T('Long hands: each one lights the lamp two steps up. One match, for lamp 0.', 'Tay dài: mỗi bàn tay thắp ngọn ở trên hai bậc. Một que diêm, cho đèn 0.'), s: T('The light jumps over every second lamp.', 'Ánh sáng nhảy cách một ngọn.') },
    { match: [0, 1], reach: 2, broken: [], t: T('The long hands again, and two matches, for lamp 0 and lamp 1.', 'Vẫn những bàn tay dài, nhưng hai que diêm, cho đèn 0 và đèn 1.'), s: T('A step of two needs two beginnings. Now all burn.', 'Bước hai bậc thì cần hai chỗ bắt đầu. Bây giờ ngọn nào cũng cháy.') }
  ];
  let r = 0, guess, lit, busy = 0, done;
  const svg = el('svg', { viewBox: '0 0 420 250', role: 'img' }), pick = el('div', { class: 'row' }), tools = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (name, f, more = {}) => el('button', { type: 'button', onclick: f, ...more }, name);
  const X = k => 18 + k * 35, Y = k => 226 - (k + 1) * 13;
  function burns() {
    const R = ROUNDS[r], on = new Set(R.match);
    for (let k = 0; k < N; k++) if (on.has(k) && !R.broken.includes(k)) on.add(k + R.reach);
    return [...on].filter(k => k < N).sort((a, b) => a - b);
  }
  function lampAt(k) {
    const R = ROUNDS[r], x = X(k), y = Y(k), on = lit.has(k), kids = [];
    if (on) kids.push(el('circle', { cx: x, cy: y - 20, r: 17, fill: LIT, opacity: .3 }));
    kids.push(el('path', { d: `M${x} ${y} V${y - 11}`, stroke: INK, 'stroke-width': 3 }), el('path', { d: `M${x - 6} ${y - 11} L${x - 7} ${y - 27} H${x + 7} L${x + 6} ${y - 11} Z M${x - 9} ${y - 27} L${x} ${y - 35} L${x + 9} ${y - 27} Z`, fill: on ? LIT : '#6b6a68', stroke: INK, 'stroke-width': 1.4 }));
    const up = k + R.reach < N, broken = R.broken.includes(k);
    if (broken) kids.push(el('path', { d: `M${x + 7} ${y - 18} l9 6 M${x + 20} ${y - 26} l8 -9`, stroke: '#e8762c', 'stroke-width': 3 }));
    else if (up) kids.push(el('path', { d: `M${x + 7} ${y - 18} Q${(x + X(k + R.reach)) / 2} ${y - (R.reach === 2 ? 74 : 34)} ${X(k + R.reach) - 7} ${Y(k + R.reach) - 21}`, fill: 'none', stroke: GOLD, 'stroke-width': 2.4 }));
    if (R.match.includes(k)) kids.push(el('path', { d: `M${x - 3} ${y - 42} L${x - 15} ${y - 62}`, stroke: '#d9b98a', 'stroke-width': 4 }), el('circle', { cx: x - 2, cy: y - 40, r: 5, fill: '#c2410c' }));
    if (guess.has(k)) kids.push(el('path', { d: `M${x - 7} ${y + 17} l5 6 l9 -12`, fill: 'none', stroke: '#9be38b', 'stroke-width': 3.6, 'stroke-linecap': 'round' }));
    const g = el('g', {}, ...kids);
    if (!done && !busy) { g.style.cursor = 'pointer'; g.addEventListener('click', () => turn(k)); }
    return g;
  }
  function draw() {
    let d = 'M0 250 V213';
    for (let k = 0; k < N; k++) d += ` H${k * 35} V${Y(k)} H${(k + 1) * 35}`;
    svg.replaceChildren(el('rect', { width: 420, height: 250, fill: '#2f3a55' }), el('path', { d: d + ' V250 Z', fill: '#5d5668', stroke: INK, 'stroke-width': 1.4 }), ...Array.from({ length: N }, (_, k) => lampAt(k)));
    svg.setAttribute('aria-label', T(`Twelve lamps, 0 to 11. Your guess: ${[...guess].sort((a, b) => a - b).join(', ') || 'none'}. Burning: ${[...lit].join(', ') || 'none'}.`, `Mười hai ngọn đèn, từ 0 đến 11. Bạn đoán: ${[...guess].sort((a, b) => a - b).join(', ') || 'không ngọn nào'}. Đang cháy: ${[...lit].join(', ') || 'không ngọn nào'}.`));
    pick.replaceChildren(...Array.from({ length: N }, (_, k) => btn(String(k), () => turn(k), { 'aria-pressed': guess.has(k) ? 'true' : 'false' })));
    [...pick.children].forEach(b => { b.disabled = !!(done || busy); });
    tools.replaceChildren(...(done ? [btn(r + 1 < ROUNDS.length ? T('Next round', 'Lượt sau') : T('From the start', 'Chơi lại từ đầu'), () => { r = (r + 1) % ROUNDS.length; start(); })] : [btn(T('All', 'Tất cả'), () => { if (!busy) { guess = new Set(Array(N).keys()); draw(); } }), btn(T('None', 'Không ngọn nào'), () => { if (!busy) { guess = new Set(); draw(); } }), btn(T('Now give them the light', 'Bây giờ châm lửa'), light)]));
  }
  function turn(k) { if (done || busy) return; if (guess.has(k)) guess.delete(k); else guess.add(k); draw(); }
  function light() {
    if (busy) return;
    const all = burns(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    busy = 1;
    const end = () => {
      busy = 0; done = true; lit = new Set(all); draw();
      const right = all.length === guess.size && all.every(k => guess.has(k)), wrong = Array.from({ length: N }, (_, k) => k).filter(k => guess.has(k) !== all.includes(k));
      say.textContent = (right ? T('You said it before you saw it. ', 'Bạn nói đúng trước khi nhìn thấy. ') : T(`Not so at ${wrong.join(', ')}. `, `Chưa đúng ở đèn ${wrong.join(', ')}. `)) + ROUNDS[r].s;
    };
    if (still || !all.length) return end();
    let i = 0;
    const tick = () => { if (!svg.isConnected) return; if (i === all.length) return end(); lit.add(all[i++]); draw(); setTimeout(tick, 170); };
    tick();
  }
  function start() { guess = new Set(); lit = new Set(); done = false; draw(); say.textContent = ROUNDS[r].t + T(' Which lamps will burn? Tap them.', ' Những ngọn nào sẽ cháy? Hãy chạm vào chúng.'); }
  box.append(svg, say, pick, tools);
  start();
});
