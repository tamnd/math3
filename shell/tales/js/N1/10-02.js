Tales.start('two-fences', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 330, river = x => 20 + x * x / 100, his = [20, 40, 60, 80];
  let mine = [10, 20, 30, 40], pick = 0, drag = false, all = false, best = Infinity;
  const X = x => 30 + x * 3.6, big = x => { const s = num(Math.round(x * 10) / 10, Math.round(x * 10) % 10 ? 1 : 0), [a, b] = s.split(vi ? ',' : '.'); return a.replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',') + (b ? (vi ? ',' : '.') + b : ''); };
  const cut = q => [0, ...new Set([...q].sort((a, b) => a - b)), 100], sum = (p, far) => p.slice(1).reduce((s, b, k) => s + (b - p[k]) * river(far ? b : p[k]), 0);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', style: 'touch-action:none;cursor:pointer', 'aria-label': vi ? 'Hai hàng rào bên cùng một cánh đồng' : 'Two fences by the same meadow' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('p', {});
  const slider = el('input', { type: 'range', min: 1, max: 99, step: 1, value: 10, style: 'flex:1 1 0;min-width:0;width:0', oninput: () => { mine[pick] = +slider.value; all = false; draw(); }, 'aria-label': vi ? 'Chỗ của cọc đang chọn' : 'Place of the chosen post' });
  const button = (s, g) => el('button', { type: 'button', onclick: g }, s);
  const posts = [0, 1, 2, 3].map(k => button(String(k + 1), () => { pick = k; draw(); }));
  posts.forEach((b, k) => b.setAttribute('aria-label', (vi ? 'Cọc ' : 'Post ') + (k + 1)));
  const join = button('', () => { all = !all; draw(); });
  const at = e => { const r = svg.getBoundingClientRect(); return Math.max(1, Math.min(99, Math.round(((e.clientX - r.left) / r.width * W - 30) / 3.6))); };
  svg.addEventListener('pointerdown', e => { const x = at(e); pick = mine.reduce((j, v, k) => Math.abs(v - x) < Math.abs(mine[j] - x) ? k : j, 0); mine[pick] = x; drag = true; all = false; svg.setPointerCapture(e.pointerId); draw(); });
  svg.addEventListener('pointermove', e => { if (drag) { mine[pick] = at(e); draw(); } });
  for (const k of ['pointerup', 'pointercancel']) svg.addEventListener(k, () => { drag = false; });
  function field(p, y0, c) {
    const Y = y => y0 - y * 1.05; let d = '';
    for (let k = 0; k + 1 < p.length; k++) for (const [far, f, s] of [[1, '#bfd0f4', '#1d4ed8'], [0, '#8fb57f', '#4d7c5a']]) { const h = river(p[k + far]); c.push(el('rect', { x: X(p[k]), y: Y(h), width: 3.6 * (p[k + 1] - p[k]), height: 1.05 * h, fill: f, stroke: s, 'stroke-width': 1.4 })); }
    for (let i = 0; i <= 50; i++) d += ` ${X(i * 2)} ${Y(river(i * 2)).toFixed(1)}`;
    c.push(el('path', { d: `M${d}`, fill: 'none', stroke: '#3b3a36', 'stroke-width': 3 }));
  }
  function draw() {
    const c = [], a = cut(his), b = cut(mine), r = cut([...his, ...mine]);
    field(all ? r : a, 140, c); field(all ? r : b, 304, c);
    const dot = (x, y, f, s) => c.push(el('circle', { cx: X(x), cy: y, r: s, fill: f, stroke: '#3b3a36', 'stroke-width': 2 }));
    for (const x of his) { dot(x, 140, '#fffdf7', 6); if (all) dot(x, 304, '#fffdf7', 6); }
    mine.forEach((x, k) => { if (all) dot(x, 140, '#f6d66b', 6); dot(x, 304, k === pick && !all ? '#c2410c' : '#f6d66b', k === pick && !all ? 9 : 7); });
    c.push(el('text', { x: X(mine[pick]), y: 327, 'font-size': 14, 'text-anchor': 'middle', fill: '#3b3a36' }, `${mine[pick]} m`)); svg.replaceChildren(...c);
    slider.value = mine[pick]; posts.forEach((q, k) => q.setAttribute('aria-pressed', k === pick)); join.textContent = all ? (vi ? 'Tách ra lại' : 'Two fences again') : (vi ? 'Dồn vào một hàng rào' : 'All in one fence');
    const La = sum(a, 0), Ua = sum(a, 1), Lb = sum(b, 0), Ub = sum(b, 1), D = Ub - Lb; if (!all) best = Math.min(best, D);
    if (all) {
      out.textContent = vi ? `Ván của bạn: ${big(Lb)}. Ván với mọi cọc: ${big(sum(r, 0))}. Vải với mọi cọc: ${big(sum(r, 1))}. Vải của hàng rào trên: ${big(Ua)}.` : `Your boards: ${big(Lb)}. Boards with all posts: ${big(sum(r, 0))}. Sheets with all posts: ${big(sum(r, 1))}. Sheets of the fence above: ${big(Ua)}.`;
      say.textContent = vi ? 'Từ trái sang phải, các số không bao giờ giảm. Hãy tách ra và thử làm hỏng điều đó bằng những cọc thật dở.' : 'From left to right the numbers never fall. Go back, and try to spoil that with four really bad posts.'; return;
    }
    out.textContent = vi ? `Hàng rào trên: ${big(La)} đến ${big(Ua)}, khoảng ngờ 2.000. Của bạn: ${big(Lb)} đến ${big(Ub)}, khoảng ngờ ${big(D)}. Tốt nhất đến giờ: ${big(best)}.` : `Fence above: ${big(La)} to ${big(Ua)}, doubt 2,000. Yours: ${big(Lb)} to ${big(Ub)}, doubt ${big(D)}. Best so far: ${big(best)}.`;
    if (D < 1822) say.textContent = vi ? 'Không thể tốt hơn nữa với bốn cọc đặt ở những mét tròn. Các dải ở đầu kia hẹp hơn, vì ở đó con sông chạy đi nhanh hơn.' : 'With four posts at whole metres nobody can do better. The strips at the far end are narrower, because there the river runs away faster.';
    else if (D < 1900) say.textContent = vi ? 'Dưới 1.900 rồi. Vẫn bốn cọc ấy, chỉ đứng chỗ khác. Còn sát hơn được một chút nữa, nhưng không bao giờ xuống dưới 1.800.' : 'Below 1,900, with no more posts than the fence above. There is a little room left, but it never gets below 1,800.';
    else if (D < 2000) say.textContent = vi ? 'Tốt hơn hàng rào trên. Dải nào của bạn còn nhiều màu xanh dương nhất?' : 'Better than the fence above. Which of your strips still has the most blue in it?';
    else if (D > 4000) say.textContent = vi ? 'Mấy cọc gần cổng gần như không làm gì cả. Một dải lớn ở bên phải gom hết khoảng ngờ.' : 'The posts by the gate have hardly anything to do. One wide strip on the right holds nearly all the doubt.';
    else say.textContent = vi ? 'Bốn cọc đứng cách đều còn tốt hơn thế. Hãy đi về phía có nhiều màu xanh dương nhất.' : 'Four posts at equal distances are still better than that. Go where the most blue is.';
  }
  box.append(svg, say, out, el('div', { class: 'row' }, ...posts, slider), el('div', { class: 'row' }, join)); draw();
});
