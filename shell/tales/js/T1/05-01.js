Tales.start('busy-waistcoat', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', jobs = [12, 7, 11], TOP = 100, ink = '#3b3a36';
  let job = 0, n = 10, open = false, done = [false, false, false], tries = 0;
  const svg = el('svg', { viewBox: '0 0 360 270', role: 'img', 'aria-label': vi ? 'Chiếc áo ghi lê với các cặp khuy' : 'The waistcoat with its pairs of buttons' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const pairs = k => { const out = []; for (let d = 1; d * d <= k; d++) if (k % d === 0) out.push([d, k / d]); return out; };
  const count = k => pairs(k).reduce((s, [a, b]) => s + (a === b ? 1 : 2), 0);
  const pcs = k => vi ? `${k} khuy` : `${k} ${k === 1 ? 'button' : 'buttons'}`;
  const picks = jobs.map((j, i) => btn(String(j), () => take(i), vi ? `Đơn hàng ${j} khuy` : `The order for ${j} buttons`));
  function take(i) {
    job = i; open = false; tries = 0; draw();
    say.textContent = vi ? `Đơn hàng: một chiếc áo ${jobs[i]} khuy. Bạn chọn một vị khách từ 1 đến ${TOP}, rồi bấm "Cài khuy".` : `The order: a waistcoat with ${jobs[i]} buttons. Choose a visitor from 1 to ${TOP} and press "Button up".`;
  }
  function step(d) {
    n = Math.min(TOP, Math.max(1, n + d)); open = false; draw();
    say.textContent = vi ? `Khách số ${n}. Theo bạn thì mấy khuy?` : `The visitor ${n}. How many buttons do you expect?`;
  }
  function up() {
    if (!open) tries++;
    open = true; const c = count(n), want = jobs[job], mid = pairs(n).some(([a, b]) => a === b);
    let s = vi ? `Khách số ${n} có ${pcs(c)}. ` : `The visitor ${n} has ${pcs(c)}. `;
    if (mid) s += vi ? 'Một chiếc nằm một mình ở giữa. ' : 'One of them sits alone in the middle. ';
    if (c === want) {
      done[job] = true;
      s += vi ? `Vừa in! Bạn đã thử ${tries} người.` : `It fits! You have tried ${tries} ${tries === 1 ? 'visitor' : 'visitors'}.`;
      s += want === 12 ? (vi ? ' Còn bốn người khác mặc cũng vừa.' : ' It would fit four others as well.') : (vi ? ' Đến 100 thì chỉ có một người như thế.' : ' Up to 100 there is only this one.');
    } else s += vi ? `Đơn hàng cần ${want}.` : `The order says ${want}.`;
    draw(); say.textContent = s;
  }
  function none() {
    const want = jobs[job];
    if (want !== 11) { say.textContent = vi ? 'Có người mặc vừa đấy. Bạn tìm tiếp đi.' : 'There is somebody whom it fits. Go on looking.'; return; }
    done[job] = true; draw();
    say.textContent = vi ? 'Đúng! Áo 11 khuy có một chiếc ở giữa, nên khách phải là số chính phương. Đến 100 chỉ có mười số như thế, và không số nào có 11 khuy. Người đầu tiên mặc vừa là 1024.' : 'Right! With 11 buttons one sits in the middle, so the visitor is a square. Up to 100 there are only ten squares, and none of them has 11. The first whom it fits is 1024.';
  }
  function draw() {
    picks.forEach((b, i) => { b.setAttribute('aria-pressed', i === job); b.textContent = done[i] ? `${jobs[i]} ✓` : String(jobs[i]); });
    const T = (x, y, s, size, c) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c }, s);
    const kids = [el('path', { d: 'M58 26 L140 6 L180 34 L220 6 L302 26 L308 218 L180 234 L52 218 Z', fill: '#a33a35', stroke: ink, 'stroke-width': 2.4, 'stroke-linejoin': 'round' })];
    const put = (x, y, k, gold) => kids.push(el('ellipse', { cx: x, cy: y, rx: 29, ry: 13, fill: gold ? '#c79a2b' : '#f0d78f', stroke: ink, 'stroke-width': 1.4 }), T(x, y + 7, String(k), 20, ink));
    if (open) pairs(n).forEach(([a, b], i) => {
      const y = 56 + i * 29;
      if (a === b) put(180, y, a, true);
      else { kids.push(el('path', { d: `M130 ${y} H230`, stroke: '#e8c9a0', 'stroke-width': 3 })); put(112, y, a); put(248, y, b); }
    }); else kids.push(T(180, 138, '?', 54, '#f0d78f'));
    kids.push(el('rect', { x: 146, y: 230, width: 68, height: 34, rx: 7, fill: '#e3e0d8', stroke: ink, 'stroke-width': 1.8 }), T(180, 256, String(n), 24, ink));
    svg.replaceChildren(...kids);
  }
  const by = d => btn(d > 0 ? `+${d}` : `−${-d}`, () => step(d), d > 0 ? (vi ? `Thêm ${d}` : `${d} more`) : (vi ? `Bớt ${-d}` : `${-d} fewer`));
  box.append(el('div', { class: 'row' }, ...picks), svg, say, el('div', { class: 'row' }, by(-10), by(-1), by(1), by(10)), el('div', { class: 'row' }, btn(vi ? 'Cài khuy' : 'Button up', up), btn(vi ? 'Không ai mặc vừa' : 'It fits nobody', none)));
  take(0);
});
