Tales.start('counting-steps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREEN = '#4d7c5a', RED = '#c2410c';
  const BLUES = ['#b9cdf0', '#5f82c4', '#8ba9dd'], GOLDS = ['#f3d98a', '#c79a2b', '#e0b84e'], LOW = 2, HIGH = 40, START = 8 * 3600 + 15 * 60, NOON = 12 * 3600;
  // the bill for a table with n goods and no noughts: elimination and the way back
  const bill = n => (n - 1) * n * (4 * n + 7) / 6 + n * n;
  const WHO = [[vi ? 'Oliver, 10 giây một bước' : 'Oliver, 10 seconds a step', 10], [vi ? 'Ông Percy, 5 giây một bước' : 'Percy, 5 seconds a step', 5], [vi ? 'Máy, một tỉ bước mỗi giây' : 'A machine, a billion steps a second', 1e-9]];
  const DAYS = vi ? ['thứ Bảy', 'Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu'] : ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  let n = 20, who = 1, cut = false;
  const svg = el('svg', { viewBox: '0 0 560 330', role: 'img', 'aria-label': vi ? 'Công việc xếp thành chồng giấy' : 'The work as a pile of sheets' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const big = v => String(v).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',');
  const text = (x, y, s, c = INK, size = 22) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': 'middle' }, s);
  const span = s => {
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, r = Math.round(s % 60);
    return (vi ? [[h, 'giờ'], [m, 'phút'], [r, 'giây']] : [[h, h === 1 ? 'hour' : 'hours'], [m, m === 1 ? 'minute' : 'minutes'], [r, r === 1 ? 'second' : 'seconds']]).filter(p => p[0]).map(p => p.join(' ')).join(' ');
  };
  const clock = s => {
    const t = START + s, d = Math.floor(t / 86400), hm = `${Math.floor(t / 3600) % 24}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;
    return vi ? `${hm} ${DAYS[d % 7]}` : `${hm} on ${DAYS[d % 7]}`;
  };
  // a sheet for m rows is m wide, m deep and one high; x and y are the front corner of the lowest sheet
  const pile = (x, y, k, c) => {
    const u = 5, v = 2.6, H = 4, kids = [], part = (d, fill) => kids.push(el('path', { d, fill, stroke: INK, 'stroke-width': .6 }));
    for (let i = 0, m = k - 1; m > 0; i++, m--) {
      const b = y - i * (H + v), w = m * u, d = m * v;
      part(`M${x} ${b} L${x - w} ${b - d} v${-H} L${x} ${b - H} Z`, c[1]);
      part(`M${x} ${b} L${x + w} ${b - d} v${-H} L${x} ${b - H} Z`, c[2]);
      part(`M${x} ${b - H} L${x - w} ${b - d - H} L${x} ${b - 2 * d - H} L${x + w} ${b - d - H} Z`, c[0]);
    }
    return el('g', {}, ...kids);
  };
  const button = (label, act, name) => el('button', { type: 'button', onclick: () => { act(); draw(); }, ...(name ? { 'aria-label': name } : {}) }, label);
  const move = d => button(d > 0 ? `+${d}` : `−${-d}`, () => { n += d; }, vi ? `${d > 0 ? 'thêm' : 'bớt'} ${Math.abs(d)} mặt hàng` : `${Math.abs(d)} goods ${d > 0 ? 'more' : 'fewer'}`);
  const steps = [-10, -1, 1, 10], size = steps.map(move), count = el('span', {});
  const people = WHO.map(([name], i) => button(name, () => { who = i; }));
  const scissors = button(vi ? 'Cắt bảng làm đôi' : 'Cut the table in two', () => { cut = !cut; });
  const again = button(vi ? 'Làm lại' : 'Start again', () => { n = 20; who = 1; cut = false; });
  function draw() {
    const a = Math.floor(n / 2), b = n - a, whole = bill(n), total = cut ? bill(a) + bill(b) : whole, s = total * WHO[who][1], kids = [];
    if (cut) kids.push(pile(160, 262, a, GOLDS), pile(400, 262, b, GOLDS), text(160, 290, big(bill(a)), '#8f6b12'), text(400, 290, big(bill(b)), '#8f6b12'), text(160, 316, String(a), INK, 18), text(400, 316, String(b), INK, 18));
    else kids.push(pile(280, 272, n, BLUES), text(280, 298, big(whole), '#1d4ed8'), text(280, 321, String(n), INK, 18));
    svg.replaceChildren(...kids);
    count.textContent = vi ? `${n} mặt hàng` : `${n} goods`;
    size.forEach((k, i) => { k.disabled = n + steps[i] < LOW || n + steps[i] > HIGH; });
    people.forEach((k, i) => k.setAttribute('aria-pressed', i === who));
    scissors.setAttribute('aria-pressed', cut);
    let t = cut ? (vi ? `Hai bảng, ${big(total)} bước thay vì ${big(whole)}.` : `Two tables, ${big(total)} steps and not ${big(whole)}.`) : (vi ? `Một bảng, ${big(total)} bước.` : `One table, ${big(total)} steps.`);
    if (who === 2) t += vi ? ' Máy xong ngay trong nháy mắt.' : ' The machine is ready at once.';
    else {
      const early = START + s < NOON;
      t += vi ? ` Mất ${span(s)}. Xong lúc ${clock(s)}, ${early ? 'kịp trước buổi trưa.' : 'không kịp phiên chợ buổi trưa.'}` : ` That takes ${span(s)}. Ready at ${clock(s)}, ${early ? 'before noon.' : 'too late for the market at noon.'}`;
      if (cut) { const h = bill(b) * WHO[who][1]; t += vi ? ` Nếu hai người mỗi người một nửa: ${span(h)}, xong lúc ${clock(h)}.` : ` If two people take one half each: ${span(h)}, ready at ${clock(h)}.`; }
      say.style.color = early ? GREEN : RED;
    }
    if (who === 2) say.style.color = '';
    say.textContent = t;
  }
  box.append(svg, say, el('div', { class: 'row' }, size[0], size[1], count, size[2], size[3]), el('div', { class: 'row' }, ...people), el('div', { class: 'row' }, scissors, again)); draw();
});
