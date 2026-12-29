Tales.start('sugar-floor', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', ink = '#3b3a36', red = '#c1440e';
  const sizes = [10, 20, 30, 40];
  let n = 20, k = 0, mir = false, once = false;
  const svg = el('svg', { viewBox: '0 0 360 250', role: 'img', 'aria-label': vi ? 'Cầu thang bằng đường và những hàng đã đếm' : 'The staircase of sugar and the rows that are counted' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const nums = sizes.map(m => btn(String(m), () => { n = m; k = 0; mir = once = false; tell(); }, vi ? `${m} cánh cửa` : `${m} doors`));
  const total = m => { let s = 0; for (let d = 1; d <= m; d++) s += Math.floor(m / d); return s; };
  const rows = () => { let s = 0; for (let d = 1; d <= k; d++) s += Math.floor(n / d); return s; };
  const next = btn(vi ? 'Đếm hàng tiếp theo' : 'Count the next row', () => { if (k < n) k++; once = false; tell(); });
  const mirror = btn(vi ? 'Soi gương' : 'Use the mirror', () => { mir = !mir; once = false; tell(); });
  const corner = btn(vi ? 'Bớt góc vuông một lần' : 'Take the corner away once', () => { once = !once; tell(); });
  const cell = (d, e) => { const r = d <= k, c = mir && e <= k; return r && c ? 2 : r ? 1 : c ? 3 : 0; };
  function tell() {
    nums.forEach((q, i) => q.setAttribute('aria-pressed', sizes[i] === n));
    mirror.setAttribute('aria-pressed', mir); corner.setAttribute('aria-pressed', once);
    corner.disabled = !mir || !k; next.disabled = k >= n;
    let left = 0, both = 0;
    for (let d = 1; d <= n; d++) for (let e = 1; d * e <= n; e++) { const c = cell(d, e); if (!c) left++; if (c === 2) both++; }
    const S = rows(), sum = mir ? 2 * S - (once ? both : 0) : S, T = total(n), R = vi ? `${k} phép chia` : k === 1 ? '1 division' : `${k} divisions`;
    let t;
    if (!k) t = vi ? `${n} cánh cửa. Hàng thứ nhất có ${n} viên đường. Bạn đếm đi.` : `${n} doors. The first row has ${n} lumps. Start counting.`;
    else if (left) t = vi ? `Đã làm ${R}. Còn ${left} viên chưa ai đếm.` : `${R} so far. ${left} ${left === 1 ? 'lump is' : 'lumps are'} still not counted.`;
    else if (!mir) t = vi ? `${sum} viên. Đúng rồi, nhưng bạn phải làm tới ${R}. Lần sau thử soi gương xem.` : `${sum} lumps. That is right, but it took you ${R}. Next time try the mirror.`;
    else if (!once) t = vi ? `Đếm hết rồi, được ${sum}. Nhưng ${both} viên ở góc bị đếm hai lần.` : `All are counted, and you have ${sum}. But the ${both} lumps in the corner are counted twice.`;
    else if (sum === T) {
      t = vi ? `2 · ${S} − ${both} = ${T}. Chỉ ${R} thay vì ${n}. ` : `2 · ${S} − ${both} = ${T}. Only ${R} in place of ${n}. `;
      t += Math.floor(Math.sqrt(n)) === k ? (vi ? 'Ít hơn nữa thì không được.' : 'With fewer it does not work.') : (vi ? 'Ít hơn một chút vẫn được đấy.' : 'You can do it with a few less.');
    }
    draw(sum, both, left); say.textContent = t;
  }
  function draw(sum, both, left) {
    const u = 226 / n, x0 = 14, y0 = 12, kids = [], fill = ['#fffdf6', '#9db9d9', '#9cc493', '#ffd76a'];
    kids.push(el('rect', { x: x0, y: y0, width: 226, height: 226, fill: '#cdb992', stroke: ink, 'stroke-width': 1.2 }));
    for (let d = 1; d <= n; d++) for (let e = 1; d * e <= n; e++) kids.push(el('rect', { x: x0 + (e - 1) * u + u * .12, y: y0 + (d - 1) * u + u * .12, width: u * .76, height: u * .76, rx: u * .1, fill: fill[cell(d, e)], stroke: ink, 'stroke-width': n > 20 ? .6 : 1 }));
    if (mir && both) {
      const m = Math.min(k, n);
      kids.push(el('rect', { x: x0, y: y0, width: m * u, height: m * u, fill: 'none', stroke: red, 'stroke-width': 2.2, 'stroke-dasharray': once ? '5 4' : 'none' }));
    }
    const T = (y, t, size, c = ink) => el('text', { x: 346, y, 'text-anchor': 'end', 'font-size': size, 'font-weight': 700, fill: c }, String(t));
    const S = rows();
    if (k) kids.push(T(70, S, 26, '#44678f'));
    if (k && mir) kids.push(T(104, `+ ${S}`, 26, '#8a6412'));
    if (k && mir && once) kids.push(T(138, `− ${both}`, 26, '#4d7c4a'));
    if (k) kids.push(el('path', { d: 'M262 152 H348', stroke: ink, 'stroke-width': 1.8 }), T(186, sum, 32, left ? '#8d8571' : ink));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, el('div', { class: 'row' }, el('span', {}, vi ? 'Số cửa: ' : 'Doors: '), ...nums), el('div', { class: 'row' }, next, mirror, corner),
    el('div', { class: 'row' }, btn(vi ? 'Đếm lại từ đầu' : 'Start again', () => { k = 0; mir = once = false; tell(); })));
  tell();
});
