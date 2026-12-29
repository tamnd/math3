Tales.start('two-bills', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 214, INK = '#3b3a36', RED = '#c2410c', GOLD = '#c79a2b', BLUE = '#1d4ed8';
  let bill = 0, n = 0, step = 1, mine = 0, his = 0, seen = false, lines = [];
  const upper = k => bill ? 100 / k : 100 / (k * (k + 1)), big = x => x.toLocaleString(vi ? 'vi-VN' : 'en-US'), money = x => num(x, 2);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Hai thanh ngang: tổng của tờ ở trên và tổng của bạn, cùng vạch một trăm' : 'Two bars: the total of the bill above and your own total, with the mark one hundred' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const t = (x, y, s, size = 15, a = 'middle', fill = INK) => el('text', { x, y, 'font-size': size, 'text-anchor': a, fill }, s);
  function draw() {
    const max = Math.max(112, Math.ceil((his + 12) / 100) * 100), X = v => 12 + v / max * (W - 24), c = [];
    [[28, his, GOLD, bill ? (vi ? 'Hàng hôm qua' : 'Yesterday’s row') : (vi ? 'Ông hàng xóm' : 'The neighbour'), 0], [98, mine, BLUE, vi ? 'Của bạn' : 'Yours', 1]].forEach(([y, sum, fill, name, own]) => {
      c.push(t(12, y - 7, name + ': ' + money(sum), 16, 'start', fill));
      let a = 0;
      for (const l of lines) {                                                // the first lines as blocks, the rest in one piece
        const w = X(a + l[own]) - X(a);
        c.push(el('rect', { x: X(a), y, width: Math.max(w, 0), height: 28, fill, stroke: '#fffdf7', 'stroke-width': w > 3 ? 1.2 : 0 }));
        a += l[own];
      }
      c.push(el('rect', { x: X(a), y, width: Math.max(0, X(sum) - X(a)), height: 28, fill, opacity: .6 }));
    });
    c.push(el('line', { x1: X(100), x2: X(100), y1: 24, y2: 136, stroke: RED, 'stroke-width': 3, 'stroke-dasharray': bill ? '6 5' : 'none' }), t(X(100), 154, '100', 16, 'middle', RED));
    c.push(t(12, 180, (vi ? 'Đã viết ' : 'Lines written: ') + big(n) + (vi ? ' dòng' : ''), 15, 'start'), t(12, 203, (vi ? `Dòng ${big(n + 1)}: được đòi nhiều nhất ` : `Line ${big(n + 1)}: you may ask for at most `) + num(upper(n + 1), upper(n + 1) < .1 ? 6 : 2), 15, 'start'));
    svg.replaceChildren(...c);
  }
  function ask(part) {
    const was = mine;
    for (let i = 0; i < step; i++) {
      n++;
      const u = upper(n);
      his += u; mine += part * u;
      if (n <= 40) lines.push([u, part * u]);
    }
    if (!bill) his = 100 - 100 / (n + 1);
    draw();
    if (was < 100 && mine >= 100) { seen = true; say.textContent = vi ? `Bạn đã vượt 100, ở dòng ${big(n)}. Hàng ở trên không có trần, nên nó chẳng cản được ai.` : `You are over 100, in line ${big(n)}. The row above you has no ceiling, so it stops nobody.`; }
    else if (!bill && his - mine < 1e-9) say.textContent = vi ? `Bạn đòi hết mức. Còn thiếu ${num(100 - mine, 4)} đồng, đúng bằng số ông hàng xóm còn chờ.` : `You ask for all that you may. ${num(100 - mine, 4)} crowns are missing, exactly as much as the neighbour is still waiting for.`;
    else if (!bill) say.textContent = vi ? `Bạn đi sau ông hàng xóm ${money(his - mine)} đồng, và chỗ ấy không bao giờ lấy lại được.` : `You are ${money(his - mine)} crowns behind the neighbour, and you never get them back.`;
    else say.textContent = mine >= 100 ? (vi ? 'Cứ viết tiếp thì vạch nào bạn cũng vượt qua.' : 'If you go on, you pass every mark.') : (vi ? 'Dòng nào bạn cũng ở dưới. Điều ấy có giữ được bạn dưới 100 không?' : 'You are below it in each line. Does that keep you under 100?');
  }
  function never() {
    if (!bill) say.textContent = vi ? 'Đúng. Dòng nào bạn cũng không hơn ông hàng xóm, mà ông thì không bao giờ tới 100.' : 'Right. In no line do you get more than the neighbour, and he never gets to 100.';
    else say.textContent = seen ? (vi ? 'Nhưng bạn vừa vượt qua rồi mà.' : 'But you have just done it.') : (vi ? 'Ở đây thì chưa chắc. Hãy thử đòi nhiều nhất, và viết thật nhiều dòng.' : 'Here that is not so sure. Ask for the most, and write many lines.');
  }
  const top = [vi ? 'Dưới ông hàng xóm' : 'Under the neighbour', vi ? 'Dưới hàng hôm qua' : 'Under yesterday’s row'].map((s, i) => button(s, () => start(i)));
  const size = [1, 10, 1000].map(k => button(vi ? `${big(k)} dòng` : k === 1 ? '1 line' : `${big(k)} lines`, () => pace(k)));
  function pace(k) { step = k; size.forEach((b, i) => b.setAttribute('aria-pressed', [1, 10, 1000][i] === k)); }
  function start(i) {
    bill = i; n = mine = his = 0; seen = false; lines = []; top.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); pace(1); draw();
    say.textContent = i ? (vi ? 'Bây giờ tờ ở trên là 100, 50, 33,33, 25. Bạn có vượt nổi 100 không?' : 'Now the row above you is 100, 50, 33.33, 25. Can you get over 100?') : (vi ? 'Tờ ở trên là 50, 16,67, 8,33, 5. Bạn có vượt nổi 100 không?' : 'The bill above you is 50, 16.67, 8.33, 5. Can you get over 100?');
  }
  box.append(svg, say,
    el('div', { class: 'row' }, ...top),
    el('div', { class: 'row' }, button(vi ? 'Đòi hết mức' : 'Ask for the most', () => ask(1)), button(vi ? 'Đòi một nửa' : 'Ask for half', () => ask(.5)), button(vi ? 'Một mẩu vụn' : 'A crumb', () => ask(.01))),
    el('div', { class: 'row' }, ...size, button(vi ? 'Không thể được' : 'It can’t be done', never)));
  start(0);
});
