Tales.start('ten-crews', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', FILL = ['#8f9a3c', '#b8372e', '#1f7a70', '#2f6f8f', '#6b5b8c'], NAME = 'ABCDE';
  let boat = [], log = [], done = false;
  const svg = el('svg', { viewBox: '0 0 418 372', role: 'group', 'aria-label': vi ? 'Năm người, chiếc thuyền ba chỗ và danh sách các đội' : 'Five people, the boat with three seats and the list of crews' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  svg.append(el('rect', { width: 418, height: 250, fill: '#a9cfdd' }), el('rect', { width: 418, height: 92, fill: '#c79a63' }), el('path', { d: 'M0 92 H418', stroke: '#6d4f30', 'stroke-width': 4 }),
    el('path', { d: 'M66 134 C140 116 300 116 376 170 C300 224 140 224 66 206 Z', fill: '#c79a2b', stroke: '#3b3a36', 'stroke-width': 3 }), el('rect', { y: 250, width: 418, height: 122, fill: '#fffdf6' }));
  for (let i = 0; i < 5; i++) svg.append(el('circle', { cx: 49 + 80 * i, cy: 46, r: 27, fill: 'none', stroke: '#fffdf6', 'stroke-width': 3, 'stroke-dasharray': '6 6' }));
  for (let i = 0; i < 3; i++) svg.append(el('circle', { cx: 118 + 76 * i, cy: 170, r: 27, fill: '#fffdf6', stroke: '#3b3a36', 'stroke-width': 2, 'stroke-dasharray': '6 6' }));
  const list = el('g', {});
  svg.append(list);
  const press = (g, f) => { g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); };
  const people = [...NAME].map((n, i) => {
    const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer' }, el('circle', { r: 27, fill: FILL[i], stroke: '#3b3a36', 'stroke-width': 2.4 }), el('text', { y: 10, 'text-anchor': 'middle', 'font-size': 28, fill: '#fff' }, n));
    press(g, () => move(i)); svg.append(g); return g;
  });
  const key = a => [...a].sort().map(i => NAME[i]).join(''), rest = k => [...NAME].filter(n => !k.includes(n)).join('');
  const names = k => [...k].join(', ');
  const t = n => n === 1 ? 'once' : `${n} times`;
  function draw() {
    people.forEach((g, i) => {
      const s = boat.indexOf(i);
      g.setAttribute('transform', s < 0 ? `translate(${49 + 80 * i} 46)` : `translate(${118 + 76 * s} 170)`);
      g.setAttribute('aria-label', vi ? `${NAME[i]}, ${s < 0 ? 'đang đứng trên bến' : 'đang ngồi trong thuyền'}` : `${NAME[i]}, ${s < 0 ? 'on the landing' : 'in the boat'}`);
    });
    list.replaceChildren(...log.map((k, j) => {
      const x = 42 + 83.5 * (j % 5), y = 290 + 56 * Math.floor(j / 5), g = el('g', {}, el('text', { x, y, 'text-anchor': 'middle', 'font-size': 26, fill: '#3b3a36' }, k));
      if (done) g.append(el('text', { x, y: y + 23, 'text-anchor': 'middle', 'font-size': 21, fill: '#b8372e' }, rest(k)));
      return g;
    }));
    send.style.display = all.style.display = done ? 'none' : '';
  }
  function move(i) {
    if (done) return;
    if (boat.includes(i)) boat = boat.filter(j => j !== i);
    else if (boat.length === 3) { say.textContent = vi ? 'Thuyền chỉ có ba chỗ. Hãy cho một người lên bến trước.' : 'The boat has only three seats. Let somebody out first.'; return; }
    else boat = [...boat, i];
    draw();
    say.textContent = boat.length === 3 ? (vi ? `${names(key(boat))} đã ngồi vào chỗ. Cho thuyền đi thôi.` : `${names(key(boat))} are in the boat. Send them off.`)
      : (vi ? `Trong thuyền có ${boat.length} người, còn ${3 - boat.length} chỗ trống.` : boat.length === 2 ? 'Two people are in the boat, and one seat is free.' : boat.length === 1 ? 'One person is in the boat, and two seats are free.' : 'The boat is empty.');
  }
  function go() {
    if (boat.length < 3) { say.textContent = vi ? 'Thuyền còn chỗ trống. Phải đủ ba người mới đi được.' : 'There is a free seat. Three people must row.'; return; }
    const k = key(boat);
    if (log.includes(k)) { say.textContent = vi ? `${names(k)} đã đi rồi. Có đổi chỗ thì vẫn là ba người ấy.` : `${names(k)} have rowed already. They only sit somewhere else.`; return; }
    log.push(k); boat = []; draw();
    say.textContent = vi ? `Đã nhận! ${names(k)} đã vào danh sách. Đến giờ có ${log.length} đội.` : `Received! ${names(k)} are in the list. So far there ${log.length === 1 ? 'is 1 crew' : `are ${log.length} crews`}.`;
  }
  function claim() {
    if (!log.length) { say.textContent = vi ? 'Danh sách còn trống. Hãy cho một đội đi thử đã.' : 'The list is empty. Send off a crew first.'; return; }
    if (log.length === 10) {
      done = true; boat = []; draw();
      say.textContent = vi ? 'Đúng rồi, có mười đội, và mỗi người chèo sáu lần. Chữ đỏ là hai người ở lại. Mười đội ra đi, và mười cặp ở lại, không cặp nào lặp lại.' : 'That is right, there are ten crews, and each person rows six times. The red letters are the two who stayed. Ten crews went, and ten pairs stayed, and no pair came twice.';
      return;
    }
    const n = [...NAME].map(c => log.filter(k => k.includes(c)).length), lo = Math.min(...n), hi = Math.max(...n), a = NAME[n.indexOf(lo)], z = NAME[n.indexOf(hi)];
    say.textContent = lo === hi ? (vi ? `Chưa hết. Mỗi người đã chèo ${lo} lần, thế là công bằng, nhưng vẫn còn đội chưa đi.` : `Not yet. Each person has rowed ${t(lo)}. That is fair, but a crew is still missing.`)
      : (vi ? `Chưa hết. ${z} đã chèo ${hi} lần, còn ${a} mới chèo ${lo} lần. Vì sao ${a} lại được ít hơn?` : `Not yet. ${z} has rowed ${t(hi)}, and ${a} only ${t(lo)}. Why should ${a} row less?`);
  }
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const send = button(vi ? 'Cho thuyền đi' : 'Send them off', go), all = button(vi ? 'Hết rồi' : 'That is all', claim);
  const reset = () => { boat = []; log = []; done = false; draw(); say.textContent = vi ? 'Hãy chọn ba người và cho thuyền đi. Bạn tìm được bao nhiêu đội khác nhau?' : 'Choose three people and send them off. How many different crews can you find?'; };
  box.append(svg, say, el('div', { class: 'row' }, send, all, button(vi ? 'Làm lại từ đầu' : 'Start again', reset)));
  reset();
});
