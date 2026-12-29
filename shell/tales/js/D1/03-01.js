Tales.start('hop-down', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', GOALS = [[3, 1], [4, 2], [5, 2]], X0 = 209, Y0 = 26, W = 64, H = 44;
  const at = (n, k) => [X0 + (k - n / 2) * W, Y0 + n * H], many = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - i + 1) / i; return c; };
  let turn = 0, way = [], found = new Set();
  const svg = el('svg', { viewBox: '0 0 418 320', role: 'group', 'aria-label': vi ? 'Bậc thang, con mèo và các lối đã nhảy' : 'The stair, the cat and the ways that you have hopped' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), stones = el('g'), lines = el('g'), you = el('g'), counter = el('text', { x: 12, y: 30, 'font-size': 17, fill: '#3b3a36' });
  svg.append(el('rect', { width: 418, height: 320, fill: '#e6f1f5' }), stones, lines, you, counter);
  const pts = w => { let k = 0; return [at(0, 0), ...w.map((d, i) => at(i + 1, k += d))].map(p => p.map(z => z.toFixed(1)).join(',')).join(' '); };
  const arrows = w => w.map(d => d ? '↘' : '↙').join(' ');
  function draw() {
    const [n, k] = GOALS[turn], here = way.reduce((a, d) => a + d, 0);
    stones.replaceChildren(); lines.replaceChildren(); you.replaceChildren();
    for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) {
      const [x, y] = at(i, j); stones.append(el('rect', { x: x - W / 2 + 2, y: y - 19, width: W - 4, height: 38, rx: 7, fill: i === n && j === k ? '#f3dfa6' : '#ded5c2', stroke: '#8c8274', 'stroke-width': 1.6 }));
    }
    const [cx, cy] = at(n, k);
    stones.append(el('path', { d: `M${cx - 9} ${cy + 17} C${cx - 13} ${cy + 3} ${cx - 5} ${cy - 5} ${cx} ${cy - 6} C${cx + 6} ${cy - 5} ${cx + 12} ${cy + 5} ${cx + 9} ${cy + 17} Z M${cx - 5} ${cy - 8} L${cx - 4} ${cy - 18} L${cx + 1} ${cy - 13} L${cx + 7} ${cy - 18} L${cx + 7} ${cy - 7} C${cx + 5} ${cy - 1} ${cx - 3} ${cy - 1} ${cx - 5} ${cy - 8} Z`, fill: '#3b3a36' }));
    for (const f of found) lines.append(el('polyline', { points: pts([...f].map(Number)), fill: 'none', stroke: '#1d4ed8', 'stroke-width': 9, opacity: .16, 'stroke-linejoin': 'round' }));
    lines.append(el('polyline', { points: pts(way), fill: 'none', stroke: '#c2410c', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    const [x, y] = at(way.length, here); you.append(el('circle', { cx: x, cy: y, r: 9, fill: '#c2410c', stroke: '#fff', 'stroke-width': 2 }));
    counter.textContent = vi ? `Số lối: ${found.size}` : `Ways: ${found.size}`;
    const all = found.size === many(n, k);
    left.style.display = right.style.display = up.style.display = all ? 'none' : ''; next.style.display = all && turn < GOALS.length - 1 ? '' : 'none';
  }
  function hop(d) {
    const [n, k] = GOALS[turn]; way.push(d);
    if (way.length < n) { say.textContent = vi ? `Bạn đã nhảy: ${arrows(way)}. Còn ${n - way.length} bước nữa.` : `Your hops: ${arrows(way)}. There ${n - way.length === 1 ? 'is 1 hop' : `are ${n - way.length} hops`} left.`; draw(); return; }
    const got = way.reduce((a, b) => a + b, 0), key = way.join(''), done = arrows(way);
    if (got !== k) {
      say.textContent = (vi ? `${done}. Viên đá này nằm ${got > k ? 'quá về bên phải' : 'quá về bên trái'}, Euclid không ở đây. ` : `${done}. This stone is too far to the ${got > k ? 'right' : 'left'}. Euclid is not here. `) + (vi ? 'Bạn cần bao nhiêu bước sang phải?' : 'How many hops to the right do you need?');
    } else if (found.has(key)) {
      say.textContent = vi ? `${done}. Euclid nhìn bạn. Bạn đã đến bằng lối này rồi.` : `${done}. Euclid looks at you. You have come this way before.`;
    } else {
      found.add(key); const m = many(n, k);
      if (found.size < m) say.textContent = vi ? `${done}. Một lối mới! Bạn đã có ${found.size} lối.` : `${done}. A new way! ${found.size === 1 ? 'You have 1.' : `You have ${found.size} of them.`}`;
      else {
        const a = many(n - 1, k - 1), b = many(n - 1, k);
        say.textContent = vi ? `${done}. Hết rồi: ${m} lối. Trong đó ${a} lối đi qua viên đá phía trên bên trái, ${b} lối đi qua viên phía trên bên phải. ${a} + ${b} = ${m}. Và lối nào cũng có đúng ${k} bước sang phải.`
          : `${done}. That is all: ${m} ways. ${a} of them came over the stone at the left above, and ${b} over the one at the right. ${a} + ${b} = ${m}. And each way has exactly ${k === 1 ? '1 hop' : `${k} hops`} to the right.`;
      }
    }
    way = []; draw();
  }
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const left = button(vi ? '↙ Sang trái' : '↙ Left', () => hop(0)), right = button(vi ? '↘ Sang phải' : '↘ Right', () => hop(1));
  const start = () => { const n = GOALS[turn][0]; way = []; found = new Set(); draw(); say.textContent = vi ? `Euclid nằm ở bậc ${n}. Hãy nhảy xuống chỗ nó, mỗi lối một lần.` : `Euclid lies on step ${n}. Hop down to him, and take each way once.`; };
  const up = button(vi ? 'Về lại viên đá trên cùng' : 'Back to the top stone', () => { way = []; draw(); say.textContent = vi ? 'Bạn lại đứng trên viên đá trên cùng.' : 'You are on the top stone again.'; });
  const next = button(vi ? 'Viên đá tiếp theo' : 'The next stone', () => { turn += 1; start(); });
  box.append(svg, say, el('div', { class: 'row' }, left, right, up, next, button(vi ? 'Làm lại từ đầu' : 'Start again', () => { turn = 0; start(); })));
  start();
});
