Tales.start('far', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#2e2d29', RED = '#c2410c', BLUE = '#1d4ed8', GOLD = '#c79a2b', NET = '#7d9cc0', FIELD = '#dfe6cf', rad = Math.PI / 180;
  const big = n => n.toLocaleString(vi ? 'vi-VN' : 'en-GB'), btn = (s, f) => el('button', { type: 'button', onclick: () => { f(); draw(); } }, s);
  // the ball is one step tall and stands on the ground at 0, the lamp is at (0, 0, 1); we look from the front and 30 degrees from above
  const S = 170, sin = .5, cos = Math.sqrt(3) / 2, glass = (x, y) => { const n = 1 + x * x + y * y; return [x / n, y / n, 1 - 1 / n]; };
  const at = ([x, y, z]) => [116 + S * x, 200 - S * (y * sin + z * cos)], front = ([, y, z]) => -y * cos + (z - .5) * sin > 0;
  const PX = 412, PY = 124, PR = 104, f = p => p.map(v => v.toFixed(1)).join(','), line = (p, stroke, w, more = {}) => el('polyline', { points: p.map(f).join(' '), fill: 'none', stroke, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...more });
  function onGlass(p, col, w, back) {
    const out = []; let run = [p[0]];
    for (let i = 1; i < p.length; i++) { run.push(p[i]); if (front(p[i - 1]) !== front(p[i]) || i === p.length - 1) { out.push(line(run.map(at), col, w, front(p[i - 1]) ? {} : { opacity: back })); run = [p[i]]; } }
    return out;
  }
  const net = []; for (let m = -6; m <= 6; m++) for (const flip of [0, 1]) net.push(...onGlass(Array.from({ length: 121 }, (_, i) => { const u = Math.tan((i - 60) / 60 * .4985 * Math.PI); return flip ? glass(m / 2, u) : glass(u, m / 2); }), NET, 1, .3));
  const angle = el('input', { type: 'range', min: 0, max: 345, step: 15, value: 135, oninput: () => { go(); draw(); } }), way = el('input', { type: 'range', min: 0, max: 100, step: 1, value: 0, oninput: () => { go(); draw(); } }), size = el('input', { type: 'range', min: 0, max: 100, step: 1, value: 23, oninput: () => draw() });
  const steps = () => { const d = 10 ** (+way.value / 100 * Math.log10(1001)) - 1; return d < 9.95 ? Math.round(d * 10) / 10 : Math.round(d); }, fence = () => { const r = 20 ** (+size.value / 100); return Math.round(r * 10) / 10; };
  let mode = 'walk', trail = [[0, 0]];
  const go = () => { const a = +angle.value * rad, d = steps(), [x, y] = trail.at(-1), q = [d * Math.sin(a), d * Math.cos(a)], turn = Math.abs(Math.hypot(x, y) - d) < 1e-9 && d > 0, a0 = Math.atan2(x, y); let da = a - a0; da -= Math.round(da / 2 / Math.PI) * 2 * Math.PI;
    if (turn) for (let i = 1; i < 12; i++) { const b = a0 + da * i / 12; trail.push([d * Math.sin(b), d * Math.cos(b)]); } else for (let i = 1; i < 12; i++) { const s = i / 12, r0 = Math.hypot(x, y), r = (1 + r0) * ((1 + d) / (1 + r0)) ** s - 1; trail.push([r * Math.sin(a), r * Math.cos(a)]); }
    trail.push(q); if (trail.length > 1500) trail = trail.slice(-1500); };
  const names = vi ? ['bắc', 'đông bắc', 'đông', 'đông nam', 'nam', 'tây nam', 'tây', 'tây bắc'] : ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  const svg = el('svg', { viewBox: '0 0 540 248', role: 'img', 'aria-label': vi ? 'Quả cầu thủy tinh và mặt đất nhìn từ trên xuống' : 'The ball of glass, and the ground from above' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const mb = ['walk', 'rug'].map((m, i) => btn((vi ? ['Đi dạo', 'Tấm thảm ở ngọn đèn'] : ['Walk', 'The rug at the lamp'])[i], () => { mode = m; }));
  const over = btn(vi ? 'Sang phía đối diện' : 'To the opposite side', () => { const a = +angle.value; for (const k of [90, 180]) { angle.value = (a + k) % 360; go(); } }), again = btn(vi ? 'Về thư viện' : 'Back to the library', () => { way.value = 0; trail = [[0, 0]]; });
  const row = (s, input) => el('label', { class: 'row' }, s, input), rows = [row(vi ? 'Hướng' : 'Direction', angle), row(vi ? 'Quãng đường' : 'Distance', way), el('div', { class: 'row' }, over, again)], rowR = row(vi ? 'Hàng rào' : 'Fence', size);
  const label = (x, y, s, size = 14, fill = INK, anchor = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': anchor, fill }, s), dot = ([x, y], r = 5.5, fill = RED) => el('circle', { cx: x, cy: y, r, fill, stroke: '#fff', 'stroke-width': 1.6 });
  const lamp = () => { const [x, y] = at([0, 0, 1]); return [el('circle', { cx: x, cy: y, r: 20, fill: '#ffd45e', opacity: .3 }), el('ellipse', { cx: x, cy: y + 1, rx: 8, ry: 4, fill: 'none', stroke: GOLD, 'stroke-width': 2.4 }), el('circle', { cx: x, cy: y - 1, r: 3.6, fill: '#fff', stroke: GOLD, 'stroke-width': 1.3 })]; };
  const ball = (...inside) => { const [x, y] = at([0, 0, .5]); return [el('circle', { cx: x, cy: y, r: S / 2, fill: '#fff' }), ...inside, ...net, el('circle', { cx: x, cy: y, r: S / 2, fill: 'none', stroke: INK, 'stroke-width': 2 })]; };
  const plan = (u, fill, ...inside) => {
    const lines = [], gap = [1, 5, 10, 50, 100, 500].find(g => g * u >= 14), k = Math.floor(PR / u / gap);
    for (let m = -k; m <= k; m++) { const h = m * gap * u, c = Math.sqrt(PR * PR - h * h); lines.push(line([[PX + h, PY - c], [PX + h, PY + c]], NET, 1), line([[PX - c, PY + h], [PX + c, PY + h]], NET, 1)); }
    return [el('defs', {}, el('clipPath', { id: 'far-plan' }, el('circle', { cx: PX, cy: PY, r: PR }))), el('circle', { cx: PX, cy: PY, r: PR, fill }), el('g', { 'clip-path': 'url(#far-plan)' }, ...lines, ...inside), el('circle', { cx: PX, cy: PY, r: PR, fill: 'none', stroke: INK, 'stroke-width': 2 }), dot([PX, PY], 4.5, INK)];
  };
  function walk() {
    const d = steps(), a = +angle.value, p = trail.at(-1), g = glass(...p), u = PR / Math.max(3, d * 1.2), dir = names[Math.round(a / 45) % 8], kids = ball(), path = trail.length > 1;
    if (path) kids.push(...onGlass(trail.map(q => glass(...q)), RED, 3.2, .4));
    const spot = dot(at(g)); if (!front(g)) spot.setAttribute('opacity', .55);
    kids.push(...lamp(), spot, ...plan(u, FIELD, ...(path ? [line(trail.map(([x, y]) => [PX + u * x, PY - u * y]), RED, 3.2)] : [])), dot([PX + u * p[0], PY - u * p[1]]), label(PX, 15, vi ? 'bắc' : 'north'));
    const far = 1 / Math.hypot(1, d), hi = 1 - far * far, w = n => num(n, Number.isInteger(n) ? 0 : 1), n = d < 10 ? w(d) : big(d);
    const m = d === 0 ? (vi ? 'Bạn đang đứng ở thư viện, dưới chân quả cầu. Hãy chọn hướng rồi đi.' : 'You are at the library, at the foot of the ball. Choose a direction and walk.')
      : vi ? `Bạn đang ở phía ${dir}, cách thư viện ${n} bước. Trên kính, bạn ở độ cao ${num(hi, d < 10 ? 3 : 6)} và chỉ cách ngọn đèn ${num(far, 3)} bước.` : `You are ${n} ${d === 1 ? 'step' : 'steps'} from the library, to the ${dir}. On the glass you are at the height ${num(hi, d < 10 ? 3 : 6)}, and it is ${num(far, 3)} of a step to the lamp.`;
    return [kids, m];
  }
  function rug() {
    const R = fence(), h = R / (1 + R * R), z = 1 - 1 / (1 + R * R), [tx, ty] = at([0, 0, 1]), edge = [];
    for (let i = 0; i < 180; i++) {
      const c = Math.cos(2 * i * rad), s = Math.sin(2 * i * rad), q = [h * c, h * s, z], limb = [c / 2, s * sin / 2, .5 + s * cos / 2];   // the fence on the glass, and the outline of the ball
      if (front(q)) edge.push(at(q)); if (limb[2] >= z) edge.push(at(limb));
    }
    edge.sort((p, q) => Math.atan2(p[1] - ty, p[0] - tx) - Math.atan2(q[1] - ty, q[0] - tx));
    const kids = ball(el('polygon', { points: edge.map(f).join(' '), fill: RED, opacity: .55 })); kids.push(...onGlass(Array.from({ length: 181 }, (_, i) => [h * Math.cos(2 * i * rad), h * Math.sin(2 * i * rad), z]), INK, 2.2, .35), ...lamp());
    const u = PR / (R * 1.35 + .3), inside = [el('circle', { cx: PX, cy: PY, r: R * u, fill: '#fffdf7' })], s = 1.4, m = Math.ceil(R) + 1, near = k => Math.max(0, Math.abs(k * s) - s / 2); let n = 0;
    for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) if (Math.hypot(near(i), near(j)) <= R) { n++; inside.push(el('circle', { cx: PX + i * s * u, cy: PY + j * s * u, r: u, fill: BLUE, 'fill-opacity': .16, stroke: BLUE, 'stroke-width': Math.min(1.4, .3 + u / 20) })); }
    inside.push(el('circle', { cx: PX, cy: PY, r: R * u, fill: 'none', stroke: INK, 'stroke-width': 2.6 })); kids.push(...plan(u, '#eab8a2', ...inside));
    const w = num(R, Number.isInteger(R) ? 0 : 1);
    return [kids, vi ? `Tấm thảm ở ngọn đèn che mọi thứ cách thư viện hơn ${w} bước. Phần trong hàng rào chỉ cần ${big(n)} tấm thảm thường. Tất cả là ${big(n + 1)} tấm, và Topolia kín hết.` : `The rug at the lamp covers everything that is more than ${w} ${R === 1 ? 'step' : 'steps'} from the library. For the part inside the fence, ${big(n)} ordinary rugs are enough. That makes ${big(n + 1)}, and all of Topolia is covered.`];
  }
  function draw() {
    const w = mode === 'walk', [kids, m] = w ? walk() : rug();
    svg.replaceChildren(...kids); say.textContent = m; rows.forEach(r => { r.style.display = w ? '' : 'none'; }); rowR.style.display = w ? 'none' : ''; over.disabled = steps() === 0;
    angle.setAttribute('aria-valuetext', names[Math.round(+angle.value / 45) % 8]); way.setAttribute('aria-valuetext', String(steps())); size.setAttribute('aria-valuetext', String(fence()));
    mb.forEach((b, i) => b.setAttribute('aria-pressed', (i === 0) === w));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...mb), ...rows, rowR); draw();
});
