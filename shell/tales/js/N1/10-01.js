Tales.start('boards-and-cloths', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 300, river = x => 20 + x * x / 100;
  let n = 5, layer = 0, pick = 0, set = [Array(5).fill(10), Array(5).fill(30)], drag = false, sawn = false;      // layer 0: boards, 1: cloths
  const X = x => 46 + x * 3.5, Y = y => 272 - y * 2.05, big = x => { const s = num(x, x % 1 ? 1 : 0), [a, b] = s.split(vi ? ',' : '.'); return a.replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',') + (b ? (vi ? ',' : '.') + b : ''); };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', style: 'touch-action:none;cursor:pointer', 'aria-label': vi ? 'Cánh đồng với các tấm ván và các tấm vải' : 'The meadow with boards and cloths' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('p', {});
  const slider = el('input', { type: 'range', min: 0, max: 125, step: 1, value: 10, style: 'flex:1 1 0;min-width:0;width:0', oninput: () => { set[layer][pick] = +slider.value; draw(); }, 'aria-label': vi ? 'Độ sâu của dải đang chọn' : 'Depth of the chosen strip' });
  const button = (s, g) => el('button', { type: 'button', onclick: g }, s);
  const tab = [vi ? 'Ván' : 'Boards', vi ? 'Vải' : 'Cloths'].map((s, k) => button(s, () => { layer = k; draw(); }));
  const prev = button('◀', () => { pick = (pick + n - 1) % n; draw(); }), next = button('▶', () => { pick = (pick + 1) % n; draw(); });
  prev.setAttribute('aria-label', vi ? 'Dải bên trái' : 'Strip to the left'); next.setAttribute('aria-label', vi ? 'Dải bên phải' : 'Strip to the right');
  const saw = button('', () => { if (n === 5) { set = set.map(s => s.flatMap(h => [h, h])); pick *= 2; n = 10; sawn = true; } else { n = 5; set = [Array(5).fill(10), Array(5).fill(30)]; pick = 0; layer = 0; sawn = false; } draw(); });
  const at = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; return [Math.max(0, Math.min(n - 1, Math.floor((x - 46) / 350 * n))), Math.max(0, Math.min(125, Math.round((272 - y) / 2.05)))]; };
  svg.addEventListener('pointerdown', e => { [pick] = at(e); drag = true; svg.setPointerCapture(e.pointerId); draw(); });
  svg.addEventListener('pointermove', e => { if (drag) { const [, y] = at(e); set[layer][pick] = y; draw(); } });
  for (const k of ['pointerup', 'pointercancel']) svg.addEventListener(k, () => { drag = false; });
  function draw() {
    const w = 100 / n, c = [], near = k => river(k * w), far = k => river((k + 1) * w);
    let d = ''; for (let i = 0; i <= 60; i++) d += ` ${X(i / .6).toFixed(1)} ${Y(river(i / .6)).toFixed(1)}`;
    c.push(el('path', { d: `M${d} L${X(100)} 6 L${X(0)} 6 Z`, fill: '#a9cfdd' }), el('path', { d: `M${d} L${X(100)} ${Y(0)} L${X(0)} ${Y(0)} Z`, fill: '#cfdcae' }));
    const badB = [], badC = [];
    for (let k = 0; k < n; k++) {
      const bad = set[1][k] < far(k) - 1e-9; if (bad) badC.push(k);
      c.push(el('rect', { x: X(k * w), y: Y(set[1][k]), width: 3.5 * w, height: 2.05 * set[1][k], fill: '#fffdf7', 'fill-opacity': .55, stroke: bad ? '#c2410c' : '#1d4ed8', 'stroke-width': 2, 'stroke-dasharray': bad ? '5 4' : 'none' }));
    }
    for (let k = 0; k < n; k++) {
      const bad = set[0][k] > near(k) + 1e-9; if (bad) badB.push(k);
      c.push(el('rect', { x: X(k * w) + 2, y: Y(set[0][k]), width: 3.5 * w - 4, height: 2.05 * set[0][k], fill: bad ? '#e9a98c' : '#cdb084', 'fill-opacity': .9, stroke: bad ? '#c2410c' : '#8a6a42', 'stroke-width': 1.5 }));
    }
    c.push(el('path', { d: `M${d}`, fill: 'none', stroke: '#3b3a36', 'stroke-width': 3 }), el('line', { x1: X(0), y1: Y(0), x2: X(100), y2: Y(0), stroke: '#3b3a36', 'stroke-width': 3 }),
      el('circle', { cx: X((pick + .5) * w), cy: Y(set[layer][pick]), r: 8, fill: '#f6d66b', stroke: '#3b3a36', 'stroke-width': 2 }), el('text', { x: X((pick + .5) * w), y: 292, 'font-size': 14, 'text-anchor': 'middle', fill: '#3b3a36' }, `${set[layer][pick]} m`));
    svg.replaceChildren(...c); slider.value = set[layer][pick]; tab.forEach((b, k) => b.setAttribute('aria-pressed', k === layer));
    saw.textContent = n === 5 ? (vi ? 'Cưa đôi mọi dải' : 'Saw all strips in two') : (vi ? 'Làm lại từ đầu' : 'Begin again');
    const sum = s => s.reduce((a, b) => a + b, 0) * w, A = sum(set[0]), B = sum(set[1]), best = n === 5 ? 2000 : 1000;
    out.textContent = vi ? `Ván: ${big(A)} m². Vải: ${big(B)} m². Khoảng ngờ: ${big(B - A)} m².` : `Boards: ${big(A)} m². Cloths: ${big(B)} m². Doubt: ${big(B - A)} m².`;
    if (badB.length) say.textContent = vi ? `Tấm ván ${badB[0] + 1} thò xuống nước. Thị trấn không trả tiền mua nước. Chỗ nông nhất của dải ấy ở đâu?` : `Board ${badB[0] + 1} lies in the water, and the town does not pay for water. Where is this strip shallowest?`;
    else if (badC.length) say.textContent = vi ? `Ở dải ${badC[0] + 1} cỏ còn thò ra khỏi tấm vải. Bà Ulsemm không cho không.` : `In strip ${badC[0] + 1} some grass looks out from under the cloth. Ulsemm gives nothing away.`;
    else if (B - A <= best) say.textContent = n === 5 ? (vi ? 'Không ai lừa ai. Với năm dải thì không thể sát hơn nữa. Bây giờ hãy cưa đôi.' : 'Nobody cheats anybody, and with five strips one cannot do better. Now saw them in two.') : (vi ? 'Khoảng ngờ chỉ còn một nửa. Cánh đồng vẫn nằm yên một chỗ.' : 'Half of the doubt is gone. The meadow has not moved at all.');
    else if (sawn && A === 4400 && B === 6400) say.textContent = vi ? 'Cưa xong mà chưa có gì đổi cả. Nhưng bây giờ một nửa số ván có thể dài ra, và một nửa số vải có thể ngắn lại. Nửa nào?' : 'Sawing alone has changed nothing. But now half of the boards may get longer, and half of the cloths may get shorter. Which half?';
    else say.textContent = vi ? 'Ai cũng thật thà rồi, nhưng vẫn còn chỗ. Ván có thể dài thêm, hoặc vải có thể ngắn lại.' : 'Both are honest, but there is room left. Some board can still get longer, or some cloth shorter.';
  }
  box.append(svg, say, out, el('div', { class: 'row' }, ...tab, prev, slider, next), el('div', { class: 'row' }, saw)); draw();
});
