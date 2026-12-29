Tales.start('herring-goose', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, INK = '#3b3a36', N = 24, REACH = 4;
  const can = n => { for (let b = 0; 5 * b <= n; b++) if ((n - 5 * b) % 4 === 0) return true; return false; };
  const all = Array.from({ length: N }, (_, i) => i + 1), goal = all.filter(can);
  let h = 0, g = 0, own = [], on = new Set(), note = '', run = null;
  const svg = el('svg', { viewBox: '0 0 420 330', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), r1 = el('div', { class: 'row' }), r2 = el('div', { class: 'row' });
  const btn = (name, f, off) => { const b = el('button', { type: 'button', onclick: f }, name); b.disabled = !!off; return b; };
  const label = (x, y, s, size, c = INK) => { const t = el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c }); t.textContent = s; return t; };
  // the doors stand in four rows of six; a row further up is further up the stairs
  const at = n => [40 + ((n - 1) % 6) * 68, 300 - Math.floor((n - 1) / 6) * 58];
  function stop() { if (run) clearInterval(run); run = null; }
  function draw() {
    const kids = [el('rect', { x: 0, y: 0, width: 420, height: 330, fill: '#fffdf7' })], total = 4 * h + 5 * g;
    kids.push(el('rect', { x: 30, y: 6, width: 360, height: 58, fill: '#fff', stroke: INK, 'stroke-width': 1.6 }));
    const many = h + g, w = Math.min(44, 350 / Math.max(1, many));
    for (let i = 0; i < many; i++) {
      const x = 36 + i * w, fish = i < h;
      kids.push(el('rect', { x, y: 12, width: Math.min(38, w - 3), height: 46, rx: 2, fill: fish ? '#2f5597' : '#c0392b' }), label(x + Math.min(38, w - 3) / 2, 42, fish ? '4' : '5', 20, '#fff'));
    }
    if (!many) kids.push(label(210, 41, T('an envelope without stamps', 'phong bì chưa dán tem'), 16, '#6d6a62'));
    all.forEach(n => {
      const [x, y] = at(n), lit = on.has(n), mine = own.includes(n);
      if (lit) kids.push(el('circle', { cx: x, cy: y - 14, r: 22, fill: '#ffd36b', opacity: .55 }));
      kids.push(el('rect', { x: x - 13, y: y - 32, width: 26, height: 34, fill: lit ? '#f2c665' : '#5b5a57', stroke: mine ? '#c2410c' : INK, 'stroke-width': mine ? 4 : 1.5 }));
      kids.push(label(x, y - 9, n, 16, lit ? INK : '#fff'), el('path', { d: `M${x - 30} ${y + 4} h60`, stroke: '#a9a294', 'stroke-width': 3 }));
      if (n === total) kids.push(el('path', { d: `M${x - 5} ${y - 44} h10 l-5 8 Z`, fill: '#1d4ed8' }));
    });
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', T(`The envelope has ${h} herrings and ${g} geese and goes to door ${total}. There is light at the doors ${[...on].sort((a, b) => a - b).join(', ') || 'none'}.`, `Phong bì có ${h} con cá trích và ${g} con ngỗng, đi đến cửa ${total}. Có đèn ở các cửa: ${[...on].sort((a, b) => a - b).join(', ') || 'chưa có'}.`));
    r1.replaceChildren(btn(T('+ herring (4)', '+ cá trích (4)'), () => put(1, 0), run || total + 4 > N), btn(T('+ goose (5)', '+ con ngỗng (5)'), () => put(0, 1), run || total + 5 > N), btn(T('Tear them off', 'Bóc tem ra'), () => { h = g = 0; note = ''; draw(); }, run || !many), btn(T('Send it', 'Gửi đi'), send, run || !many));
    r2.replaceChildren(btn(T('Each letter goes on with one more herring', 'Mỗi lá thư đi tiếp với thêm một con cá trích'), go, run || !own.length), btn(T('Begin again', 'Làm lại'), () => { stop(); h = g = 0; own = []; on = new Set(); note = ''; draw(); }));
    say.textContent = note || T(`This letter goes to door ${total}. Doors with light: ${on.size} of ${goal.length} that can get a letter. Letters written by you: ${own.length}.`, `Lá thư này đi đến cửa ${total}. Đã sáng ${on.size} trong ${goal.length} cửa có thể nhận thư. Số thư bạn tự viết: ${own.length}.`);
  }
  function put(a, b) { h += a; g += b; note = ''; draw(); }
  function send() {
    const n = 4 * h + 5 * g;
    if (on.has(n)) note = T(`Door ${n} has a light already. This letter was not needed.`, `Cửa ${n} sáng đèn rồi. Lá thư này không cần nữa.`);
    else { on.add(n); own.push(n); note = ''; }
    h = g = 0; draw(); if (on.size === goal.length) end();
  }
  function go() {
    note = T('The postmistress puts on her skis.', 'Cô bưu tá xỏ ván trượt tuyết.');
    let n = 0;
    run = setInterval(() => {
      do n++; while (n <= N && !(on.has(n) && n + REACH <= N && !on.has(n + REACH)));
      if (n > N) { stop(); note = ''; draw(); end(); return; }
      on.add(n + REACH); draw();
    }, 160);
    draw();
  }
  function end() {
    const dark = goal.filter(n => !on.has(n)), k = own.length;
    if (dark.length) note = T(`Still dark: ${dark.join(', ')}. The herring always jumps over three doors. Which door does the first dark one need, and why has nobody been there?`, `Còn tối: ${dark.join(', ')}. Con cá trích lúc nào cũng nhảy qua ba cửa. Cửa tối đầu tiên cần đến cửa nào, và vì sao chưa ai đến đó?`);
    else if (k > 4) note = T(`All ${goal.length} doors have a light, and you wrote ${k} letters yourself. It can be done with fewer.`, `Cả ${goal.length} cửa đều sáng, và bạn đã tự viết ${k} lá thư. Có thể viết ít hơn.`);
    else note = T(`All ${goal.length} doors have a light, with four letters: ${[...own].sort((a, b) => a - b).join(', ')}. Fewer are not enough, for none of these four has a door with a letter four doors below it. The doors 1, 2, 3, 6, 7 and 11 stay dark. There one has to shout.`, `Cả ${goal.length} cửa đều sáng, chỉ với bốn lá thư: ${[...own].sort((a, b) => a - b).join(', ')}. Ít hơn thì không đủ, vì dưới mỗi cửa ấy bốn bậc không có cửa nào nhận được thư. Các cửa 1, 2, 3, 6, 7 và 11 vẫn tối. Ở đó thì phải gọi to.`);
    draw();
  }
  box.append(svg, say, r1, r2);
  draw();
});
