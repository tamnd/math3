// The clock of the tower: a thing begins, it needs some minutes, and the child pushes the long hand to the time when it is ready.
Tales.start('ready-when', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RUST = '#c2410c', CX = 190, CY = 180, R = 165;
  const THINGS = [
    { from: 70, need: 25, en: 'The soup', vi: 'Nồi canh', say: ['The soup goes on the fire', 'Nồi canh được bắc lên bếp'] },
    { from: 520, need: 35, en: 'The bread', vi: 'Ổ bánh mì', say: ['The bread goes into the oven', 'Ổ bánh mì vào lò'] },
    { from: 405, need: 20, en: 'The bath', vi: 'Tắm', say: ['Alice gets into the bath', 'Alice bắt đầu tắm'] },
    { from: 680, need: 50, en: 'The washing', vi: 'Giặt đồ', say: ['The washing goes into the tub', 'Quần áo được cho vào chậu giặt'] },
    { from: 295, need: 45, en: 'The donkey', vi: 'Chú lừa', say: ['Hanno the donkey begins to eat', 'Chú lừa Hanno bắt đầu ăn cỏ'] }];
  let turn = 0, now = 0, end = 0, timer = 0, told = false;
  const wrap = m => (m % 720 + 720) % 720, hour = m => Math.floor(wrap(m) / 60) || 12;
  const digits = m => `${hour(m)}:${String(wrap(m) % 60).padStart(2, '0')}`;
  const aloud = m => vi ? `${hour(m)} giờ${wrap(m) % 60 ? ` ${wrap(m) % 60} phút` : ' đúng'}` : digits(m);
  const at = (part, far) => [CX + R * far * Math.sin(2 * Math.PI * part), CY - R * far * Math.cos(2 * Math.PI * part)];
  const svg = el('svg', { viewBox: '0 0 640 360', role: 'img', 'aria-label': vi ? 'Đồng hồ trên tháp, bên cạnh là hai tấm biển: lúc bắt đầu và lúc xong' : 'The clock of the tower, and beside it two signs: when it begins and when it is ready' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, words, size, fill = INK) => el('text', { x, y, 'font-size': size, 'font-weight': 600, 'text-anchor': 'middle', fill }, words);
  function hand(part, far, width, colour) {
    const [x, y] = at(part, far);
    return el('line', { x1: CX, y1: CY, x2: x, y2: y, stroke: colour, 'stroke-width': width, 'stroke-linecap': 'round' });
  }
  function draw() {
    const { from, need, en, vi: name } = THINGS[turn], m = wrap(now), kids = [el('circle', { cx: CX, cy: CY, r: R, fill: '#fffaf0', stroke: '#8a6238', 'stroke-width': 12 })];
    for (let n = 0; n < 60; n++) {
      const [a, b] = at(n / 60, 0.94), [c, d] = at(n / 60, n % 5 ? 0.9 : 0.86);
      kids.push(el('line', { x1: a, y1: b, x2: c, y2: d, stroke: INK, 'stroke-width': n % 5 ? 2 : 4 }));
    }
    for (let n = 1; n <= 12; n++) { const [x, y] = at(n / 12, 0.71); kids.push(text(x, y + 12, String(n), 34)); }
    kids.push(hand(m / 720, 0.4, 13, RUST), hand(m % 60 / 60, 0.58, 7, INK), el('circle', { cx: CX, cy: CY, r: 10, fill: INK }));
    const sign = (y, words, label) => kids.push(text(505, y - 12, label, 25), el('rect', { x: 415, y, width: 180, height: 76, rx: 6, fill: '#fffaf0', stroke: INK, 'stroke-width': 3 }), text(505, y + 55, words, 50, RUST));
    sign(64, digits(from), vi ? `${name}: bắt đầu` : `${en}: begins`);
    kids.push(text(505, 192, vi ? `${need} phút sau` : `${need} minutes later`, 27), el('path', { d: 'M505 206 V226 M493 216 L505 230 L517 216', fill: 'none', stroke: INK, 'stroke-width': 4 }));
    sign(276, told && end - from === need ? digits(end) : '?', vi ? 'xong lúc' : 'ready at');
    svg.replaceChildren(...kids);
  }
  function tell() {
    const { from, need, say: begin } = THINGS[turn], gone = end - from, m = wrap(end), full = 60 - from % 60, long = m % 60 / 5 || 12;
    let s;
    if (!told && !gone) s = vi ? `${begin[1]} lúc ${aloud(from)} và cần ${need} phút. Em đoán xem kim dài sẽ tới số mấy, rồi hãy đẩy.` : `${begin[0]} at ${aloud(from)} and needs ${need} minutes. Guess where the long hand will be, and then push.`;
    else if (!told) s = (vi ? `Kim dài ở số ${long}. ` : `The long hand is at the ${long}. `) + (m % 60 ? (vi ? `Kim ngắn đã qua số ${hour(m)}.` : `The short hand has passed the ${hour(m)}.`) : (vi ? `Kim ngắn chỉ số ${hour(m)}.` : `The short hand is at the ${hour(m)}.`));
    else if (gone < need) s = vi ? `Chưa xong. Em đã đẩy được ${gone} phút, mà cần ${need} phút.` : `Not ready yet. You have pushed on by ${gone} minutes, and ${need} are needed.`;
    else if (gone > need) s = vi ? `Quá mất rồi. Em đã đẩy ${gone} phút, mà chỉ cần ${need} phút.` : `That is too late. You have pushed on by ${gone} minutes, and only ${need} are needed.`;
    else if (need > full) s = vi ? `Đúng ${aloud(end)} thì xong. Nhảy ${full} phút tới ${aloud(from + full)}, rồi nhảy tiếp ${need - full} phút: ${full} + ${need - full} = ${need}.` : `It is ready at ${aloud(end)}. Hop ${full} minutes to ${aloud(from + full)}, and then ${need - full} more: ${full} + ${need - full} = ${need}.`;
    else s = vi ? `Đúng ${aloud(end)} thì xong. Ở giữa không có giờ đúng nào, nên nhảy một bước là đủ.` : `It is ready at ${aloud(end)}. There is no o'clock between, so one hop is enough.`;
    say.textContent = s;
  }
  const stop = () => { clearInterval(timer); timer = 0; now = end; draw(); tell(); };
  function go(minute) {
    told = false;
    end = Math.max(THINGS[turn].from, Math.min(THINGS[turn].from + 120, minute));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return stop();
    draw();
    if (!timer) timer = setInterval(() => { now += Math.sign(end - now); if (now === end) stop(); else draw(); }, 30);
  }
  function begin(n) { clearInterval(timer); timer = 0; turn = n; told = false; now = end = THINGS[n].from; draw(); tell(); }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  box.append(svg, say,
    el('div', { class: 'row' },
      button(vi ? 'Lùi 5 phút' : '5 minutes back', vi ? 'Đẩy kim dài lùi 5 phút' : 'Push the long hand back by 5 minutes', () => go(end - 5)),
      button(vi ? 'Tới 5 phút' : '5 minutes on', vi ? 'Đẩy kim dài tới 5 phút' : 'Push the long hand on by 5 minutes', () => go(end + 5)),
      button(vi ? 'Tới giờ đúng' : "To the o'clock", vi ? 'Đẩy kim dài tới giờ đúng tiếp theo' : "Push the long hand on to the next o'clock", () => go((Math.floor(end / 60) + 1) * 60))),
    el('div', { class: 'row' },
      button(vi ? 'Xong chưa?' : 'Is it ready?', vi ? 'Hỏi xem đã xong chưa' : 'Ask if it is ready', () => { told = true; stop(); }),
      button(vi ? 'Việc khác' : 'Something else', vi ? 'Chuyển sang việc khác' : 'Go on to the next thing', () => begin((turn + 1) % THINGS.length))));
  begin(0);
});
