Tales.start('last-trip', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  let n = 11, gone = 0, told = false;
  const svg = el('svg', { viewBox: '0 0 360 230', role: 'img', 'aria-label': vi ? 'Xe gạch và hai mặt sàn' : 'The load of tiles and the two floors' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const pairs = m => { const r = []; for (let a = 0; 2 * a * a <= m; a++) { const b = Math.round(Math.sqrt(m - a * a)); if (a * a + b * b === m) r.push([b, a]); } return r; };
  const prime = m => { if (m < 2) return false; for (let d = 2; d * d <= m; d++) if (m % d === 0) return false; return true; };
  const put = (x, y, s, size, c) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c || '#3b3a36' }, s);
  const tile = (x, y, u, c, faint) => el('rect', { x, y, width: u, height: u, fill: c, stroke: '#3b3a36', 'stroke-width': 1.2, ...(faint ? { opacity: .18 } : {}) });
  function change(d) {
    n = Math.min(60, Math.max(1, n + d)); gone = 0; told = false; draw();
    say.textContent = vi ? `Xe này có ${n} viên. Bạn mang từng bốn viên đi, rồi đoán.` : `This load has ${n} ${n === 1 ? 'tile' : 'tiles'}. Carry it off by fours, and then make your guess.`;
  }
  function carry(all) {
    if (told) return change(0);
    const left = n - gone;
    if (left < 4) { say.textContent = vi ? `Chuyến cuối: trên tay còn ${left}. Xe này có nằm xuống được không?` : `The last trip: ${left} in the hand. Can this load lie down?`; return; }
    gone += all ? left - left % 4 : 4; draw();
    const now = n - gone;
    say.textContent = now < 4 ? (vi ? `Chuyến cuối: trên tay còn ${now}. Xe này có nằm xuống được không?` : `The last trip: ${now} in the hand. Can this load lie down?`) : (vi ? `Còn ${now} viên.` : `${now} tiles are still there.`);
  }
  function guess(yes) {
    if (told) return;
    told = true; gone = n - n % 4;
    const p = pairs(n), ok = p.length > 0, r = n % 4; draw();
    let t = yes === ok ? (vi ? 'Đúng rồi. ' : 'You are right. ') : (vi ? 'Không phải. ' : 'No. ');
    if (ok) t += (vi ? 'Xe này nằm xuống được: ' : 'It lies down: ') + p.map(([a, b]) => `${n} = ${a * a} + ${b * b}`).join(vi ? ', và cũng là ' : ', and also ') + '.';
    else if (r === 3) t += vi ? 'Trên tay còn ba viên, mà hai mặt sàn không bao giờ để lại ba.' : 'There are three in the hand, and two floors never leave three.';
    else t += vi ? `Trên tay còn ${r}, cái khay không nói gì, vậy mà xe này vẫn không nằm được.` : `There ${r === 1 ? 'is' : 'are'} ${r} in the hand, and the tray says nothing. Still this load cannot be laid.`;
    if (!ok && r === 1) t += n === 21 ? (vi ? ' Đây là xe nhỏ nhất như thế!' : ' It is the smallest load of this kind!') : (vi ? ' Có xe nào nhỏ hơn mà cũng như thế không?' : ' Is there a smaller one like it?');
    if (ok && r === 1 && prime(n)) t += vi ? ` Số ${n} có trên hàng rào của Oliver.` : ` The ${n} belongs on Oliver's fence.`;
    say.textContent = t;
  }
  function draw() {
    const kids = [], p = pairs(n);
    if (told && p.length) {
      const [a, b] = p[p.length - 1], u = Math.min(30, 290 / (a + b), 160 / a), x0 = (360 - (a + b) * u - (b ? 24 : 0)) / 2, y0 = 206;
      for (let i = 0; i < a; i++) for (let j = 0; j < a; j++) kids.push(tile((x0 + i * u).toFixed(1), (y0 - (j + 1) * u).toFixed(1), u.toFixed(1), '#d98a5b'));
      for (let i = 0; i < b; i++) for (let j = 0; j < b; j++) kids.push(tile((x0 + a * u + 24 + i * u).toFixed(1), (y0 - (j + 1) * u).toFixed(1), u.toFixed(1), '#7fa8c4'));
      kids.push(put(180, 30, `${n} = ${a * a} + ${b * b}`, 24));
    } else {
      const left = n - gone, last = left < 4;
      for (let k = 0; k < n; k++) {
        const q = Math.floor(k / 4), i = k % 4, x = 28 + (q % 5) * 63 + (i % 2) * 25, y = 48 + Math.floor(q / 5) * 60 + (i > 1 ? 25 : 0);
        kids.push(tile(x, y, 23, k < gone ? '#d8d2c2' : last ? '#c2410c' : '#d98a5b', k < gone));
      }
      kids.push(put(180, 30, gone ? `${n} = 4 · ${gone / 4} + ${left}` : String(n), 24));
    }
    svg.replaceChildren(...kids);
  }
  box.append(
    el('div', { class: 'row' }, ...[-10, -1, 1, 10].map(d => btn(d > 0 ? `+${d}` : `-${-d}`, () => change(d), vi ? (d > 0 ? `Thêm ${d} viên` : `Bớt ${-d} viên`) : (d > 0 ? `${d} more` : `${-d} fewer`)))),
    svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Mang bốn viên đi' : 'Carry off four', () => carry(false)), btn(vi ? 'Mang hết các số bốn' : 'Carry off all fours', () => carry(true))),
    el('div', { class: 'row' }, btn(vi ? 'Nằm được' : 'It lies down', () => guess(true)), btn(vi ? 'Không nằm được' : 'It cannot', () => guess(false))));
  change(0);
});
