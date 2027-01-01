Tales.start('change-over', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', DARK = '#8a6233', RED = '#cf4a3c', BLUE = '#3f78b5';
  const LOW = 4, HIGH = 9, START = [7, 5];
  let people = [...START], full = 0, moved = 0, guess = null;               // full: the ferry that the child fills, 0 or 1
  const name = i => vi ? ['đò trước', 'đò sau'][i] : ['first ferry', 'second ferry'][i];
  const count = n => n === 1 ? '1 person' : `${n} people`;
  const svg = el('svg', { viewBox: '0 0 480 420', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const ask = el('p');
  const reset = () => { moved = 0; guess = null; };
  const button = (words, act, more = {}) => el('button', { type: 'button', onclick: () => { act(); draw(); }, ...more }, words);
  const change = (i, by) => button(by > 0 ? '+ 1' : '− 1', () => { people[i] += by; reset(); }, {
    'aria-label': vi ? `${by > 0 ? 'Thêm' : 'Bớt'} một người ở ${name(i)}` : `One person ${by > 0 ? 'more' : 'fewer'} in the ${name(i)}`,
  });
  const steps = [0, 1].map(i => [change(i, -1), change(i, 1)]);
  const guesses = Array.from({ length: 9 }, (_, n) => button(String(n), () => { if (moved === 0) guess = n; }));
  const over = button(vi ? 'Một người đổi chỗ' : 'One person changes over', () => { moved++; });
  const again = button(vi ? 'Làm lại' : 'Once more', reset);
  const fill = [0, 1].map(i => button(vi ? `Làm đầy ${name(i)}` : `Fill the ${name(i)}`, () => { full = i; reset(); }));

  function hat(x, y, from) {
    const g = el('g', {}, el('circle', { cx: x, cy: y, r: 19, fill: from ? BLUE : RED, stroke: INK, 'stroke-width': 1.6 }));
    g.append(from ? el('path', { d: `M${x - 9} ${y}h18M${x} ${y - 9}v18`, stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round' }) : el('circle', { cx: x, cy: y, r: 7, fill: '#fff' }));
    return g;
  }
  function ferry(y, seats) {
    const g = el('g', {}, el('path', { d: `M68 ${y + 9}H366Q424 ${y + 25} 424 ${y + 97}T366 ${y + 185}H68Z`, fill: '#b98f5e', stroke: DARK, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    for (const row of [0, 1]) g.append(el('rect', { x: 78, y: y + 100 - 64 * row, width: 306, height: 55, rx: 10, fill: '#d6b384', stroke: DARK, 'stroke-width': 1.8 }));
    for (let i = 0; i < 10; i++) {
      const a = 108 + 61 * (i % 5), b = y + 127.5 - 64 * Math.floor(i / 5);
      g.append(i < seats.length ? hat(a, b, seats[i]) : el('circle', { cx: a, cy: b, r: 20, fill: '#fffaf0', stroke: DARK, 'stroke-width': 1.8 }));
    }
    return g;
  }
  function draw() {
    const other = 1 - full, sits = people[full] + moved, left = people[other] - moved, all = people[0] + people[1];
    const now = full ? [left, sits] : [sits, left], ready = sits === 10, out = !ready && left === 0, done = ready || out;
    const seats = [0, 1].map(i => i === full ? [...Array(people[i]).fill(i), ...Array(moved).fill(other)] : Array(left).fill(i));
    svg.replaceChildren(el('rect', { width: 480, height: 420, fill: '#9dcbd8' }), el('path', { d: 'M240 190V228', stroke: '#e8cf9a', 'stroke-width': 7 }), ferry(8, seats[0]), ferry(212, seats[1]));
    svg.setAttribute('aria-label', vi ? `Đò trước có ${now[0]} người, đò sau có ${now[1]} người.` : `${count(now[0])} in the first ferry, ${count(now[1])} in the second.`);
    steps.forEach(([less, more], i) => { less.disabled = people[i] === LOW; more.disabled = people[i] === HIGH; });
    guesses.forEach((b, n) => { b.disabled = moved > 0; b.setAttribute('aria-pressed', String(guess === n)); });
    fill.forEach((b, i) => b.setAttribute('aria-pressed', String(i === full)));
    over.disabled = guess === null || done; again.disabled = guess === null;
    ask.textContent = vi ? `Khi ${name(full)} đầy, ${name(other)} còn lại mấy người?` : `How many people stay in the ${name(other)} when the ${name(full)} is full?`;
    const at = vi ? `Đò trước ${now[0]} người, đò sau ${now[1]} người. ` : `${count(now[0])} in the first ferry, ${now[1]} in the second. `;
    let then;
    if (guess === null) then = vi ? 'Em đoán trước đã, rồi mới cho khách đổi chỗ.' : 'Say a number first. Then they may change over.';
    else if (moved === 0) then = vi ? `Em đoán ${guess}. Bây giờ cho từng người một đổi chỗ.` : `You say ${guess}. Now let them change over, one at a time.`;
    else if (ready) then = (vi ? `Đầy rồi, bác Carla chèo! Mười với ${left} là ${all}. Vẫn là ${all} người như lúc đầu. ` : `It is full, and Carla rows! Ten and ${left} are ${all}. At the start there were ${all} people too. `)
      + (guess === left ? (vi ? `Em đã đoán ${guess}.` : `You said ${guess}.`) : (vi ? `Em đã đoán ${guess}, mà còn lại ${left}.` : `You said ${guess}, and ${left} stayed.`));
    else if (out) then = vi ? `Ai cũng sang hết rồi mà vẫn trống ${10 - sits} ghế. Bác Carla ngắm mây. Hôm nay khách ít quá.` : `All of them have changed over, and there ${10 - sits === 1 ? 'is 1 empty seat' : `are ${10 - sits} empty seats`}. Carla looks up at a cloud. There are too few people today.`;
    else then = vi ? `Chưa đầy. Còn trống ${10 - sits} ghế.` : `Not full yet. ${10 - sits === 1 ? '1 seat is' : `${10 - sits} seats are`} empty.`;
    say.textContent = at + then;
  }
  const row = (...kids) => el('div', { class: 'row' }, ...kids);
  box.append(svg, ask, row(...guesses), row(over, again), say,
    row(vi ? 'Đò trước:' : 'First ferry:', ...steps[0]), row(vi ? 'Đò sau:' : 'Second ferry:', ...steps[1]), row(...fill));
  draw();
});
