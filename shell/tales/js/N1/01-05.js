Tales.start('hedge-move', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 300, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', GOLD = '#d99a1c', GREEN = '#5d7d4c', TWO = 2e14, ROOT = Math.sqrt(TWO);
  // sides are whole numbers of thousandths of a centimetre, so all squares are exact; null stands for the root itself
  const SIDES = [14000000, 14200000, 14140000, 14143000, null], NAMES = ['140 m', '142 m', '141.4 m', '141.43 m', '√2'];
  const dot = s => vi ? s.replace(/[.,]/g, c => c === '.' ? ',' : '.') : s, name = i => dot(NAMES[i]) + (i === 4 && !vi ? ' lengths' : i === 4 ? ' đoạn' : '');
  const area = a => { const m = Math.abs(a) / 1e10, d = m >= 1 ? 2 : m >= .01 ? 4 : 6; return dot(String(+m.toFixed(d)).replace(/\B(?=(\d{3})+(?!\d))/g, m >= 1000 ? ',' : '')) + ' m²'; };
  let at = 0, move = 0;
  const done = SIDES.map(() => false), tried = { in: false, out: false };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Khu vườn vuông nhìn từ trên xuống, có hàng rào và hình vuông đã giẫm' : 'The square garden from above, with the hedge and the trampled square' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const tabs = SIDES.map((_, i) => button(NAMES[i], () => { at = i; move = 0; tried.in = tried.out = false; draw(); say.textContent = intro(); }));
  const field = el('input', { type: 'text', value: vi ? '10' : '10', inputmode: 'decimal', 'aria-label': vi ? 'Dời bao nhiêu xăng ti mét' : 'How many centimetres', style: 'width:5.5em;min-height:44px;font:inherit;padding:0 .4em' });
  const over = h => { const s = SIDES[at]; return s === null ? 2 * ROOT * h + h * h : (s + h) * (s + h) - TWO; };
  function intro() {
    if (at === 4) return vi ? 'Khách này nói: cạnh dài √2 đoạn. Không thừa tuyết, cũng không lấn rào. Thử thắng người ấy xem.' : 'This customer says: the side is √2 lengths. No snow is left, and nothing sticks out. Try to beat this one.';
    const a = over(0);
    return a < 0 ? (vi ? `Khách nói ${name(at)}. Còn thừa ${area(a)} tuyết. Dời mép đi bao nhiêu thì vẫn còn trong vườn?` : `The customer says ${name(at)}. There is ${area(a)} of snow left. How far can you move the edge and still stay in the garden?`) : (vi ? `Khách nói ${name(at)}. Hình vuông lấn qua rào ${area(a)}. Dời mép đi bao nhiêu thì vẫn phủ kín vườn?` : `The customer says ${name(at)}. The square is ${area(a)} too big. How far can you move the edge and still cover the garden?`);
  }
  function go(sign) {
    const v = +field.value.trim().replace(',', '.'), h = Math.round(v * 1000);
    if (!field.value.trim() || !Number.isFinite(v) || v <= 0) { say.textContent = vi ? 'Hãy viết một số lớn hơn 0. Dời đi 0 thì chưa phải là dời.' : 'Write a number above 0. To move by 0 is not to move.'; return; }
    if (h < 1 || v > 500) { say.textContent = vi ? 'Thước của bà Fenoth đo được từ 0,001 đến 500 xăng ti mét.' : 'The tape of Fenoth goes from 0.001 to 500 centimetres.'; return; }
    move = sign * h; tried[sign > 0 ? 'out' : 'in'] = true;
    const a = over(move), small = at !== 4 && over(0) < 0, t = dot(String(h / 1000)) + ' cm';
    let s;
    if (at === 4) {
      s = sign > 0 ? (vi ? `Ra thêm ${t}: lấn qua rào ${area(a)}. Vậy cạnh dài hơn không còn là quá ngắn.` : `Out by ${t}: now it is ${area(a)} too big. So the longer side is not too small.`) : (vi ? `Vào ${t}: thừa ra ${area(a)} tuyết. Vậy cạnh ngắn hơn không đủ.` : `In by ${t}: now ${area(a)} of snow is left. So the shorter side is not enough.`);
      s += tried.in && tried.out ? (vi ? ' Cả hai phía đều không được. Thử số nhỏ hơn nữa, hoặc nói rằng không thắng được.' : ' Both ways fail. Try an even smaller number, or say that this one cannot be beaten.') : (vi ? ' Thử phía kia xem.' : ' Try the other way.');
    } else if (small && sign < 0) s = vi ? 'Vốn đã thừa tuyết, giờ thừa thêm. Điều đó chẳng chứng tỏ gì cả.' : 'There was snow left, and now there is more. That shows nothing.';
    else if (!small && sign > 0) s = vi ? 'Vốn đã lấn qua rào, giờ lấn thêm. Bụi cây kêu răng rắc.' : 'It was in the hedge, and now it is deeper in the hedge. The hedge complains.';
    else if (small && a < 0) { done[at] = true; s = vi ? `Bạn thắng. Dài thêm ${t} mà vẫn thừa ${area(a)}. Có một cạnh dài hơn vẫn còn quá ngắn, nên ${name(at)} không phải là chỗ của con dao.` : `You win. It is ${t} longer, and ${area(a)} is still left. A longer side is still too small, so ${name(at)} is not the place of the knife.`; }
    else if (!small && a >= 0) { done[at] = true; s = vi ? `Bạn thắng. Ngắn đi ${t} mà vẫn phủ kín, còn dư ${area(a)}. Ngắn hơn cũng được mà, nên ${name(at)} không phải là chỗ của con dao.` : `You win. It is ${t} shorter, and the garden is still covered, with ${area(a)} to spare. It could have been shorter, so ${name(at)} is not the place of the knife.`; }
    else s = small ? (vi ? `Quá tay rồi: lấn qua rào ${area(a)}. Dời ít hơn.` : `Too far: now it is ${area(a)} too big. Move it less.`) : (vi ? `Quá tay rồi: thừa ra ${area(a)} tuyết. Dời ít hơn.` : `Too far: now ${area(a)} of snow is left. Move it less.`);
    draw(); say.textContent = s + (done.every(Boolean) ? (vi ? ' Xong cả năm khách.' : ' That was the last of the five.') : '');
  }
  function never() {
    if (at !== 4) { say.textContent = vi ? 'Thắng được đấy. Vẫn còn chỗ để dời, có điều phải dời đủ ít.' : 'This one can be beaten. There is room for a move, but it must be small enough.'; return; }
    if (!tried.in || !tried.out) { say.textContent = vi ? 'Có thể lắm. Nhưng trước hết hãy thử dời ra một lần và dời vào một lần.' : 'Perhaps. But first try to move it out once and in once.'; return; }
    done[4] = true; draw(); say.textContent = vi ? 'Đúng. Dài hơn chút nào cũng lấn qua rào, ngắn hơn chút nào cũng thừa tuyết. Không thể ít hơn, không thể nhiều hơn, vậy bình phương của nó đúng bằng 2.' : 'Right. Each longer side goes over the hedge, and each shorter side leaves snow. It cannot be less and it cannot be more, so its square is exactly 2.';
  }
  function draw() {
    const X = 40, Y = 262, S = 210, unit = at === 4 ? Math.max(1, Math.abs(move)) : Math.abs(SIDES[at] - ROOT);
    const px = s => S + Math.max(-60, Math.min(34, 28 * (s - ROOT) / unit)), old = px(SIDES[at] === null ? ROOT : SIDES[at]), now = px((SIDES[at] === null ? ROOT : SIDES[at]) + move);
    const sq = (s, a) => el('rect', { x: X, y: Y - s, width: s, height: s, ...a }), kids = [el('rect', { width: W, height: H, fill: '#fffdf7' }), sq(S, { fill: '#fff' })];
    if (move) kids.push(sq(Math.max(old, now), { fill: move > 0 ? GOLD : RED, opacity: .4 }));
    kids.push(sq(Math.min(old, now), { fill: '#c9d0d2' }), sq(S, { fill: 'none', stroke: GREEN, 'stroke-width': 7 }), sq(old, { fill: 'none', stroke: INK, 'stroke-width': 1.8 }));
    if (move) kids.push(sq(now, { fill: 'none', stroke: BLUE, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }));
    const a = over(move), zero = at === 4 && !move, T = (y, t, c, z) => el('text', { x: 304, y, 'font-size': z || 16, fill: c }, t);
    kids.push(T(70, dot(NAMES[at]), INK, 20));
    if (move) kids.push(T(98, (move > 0 ? '+ ' : '− ') + dot(String(Math.abs(move) / 1000)) + ' cm', BLUE));
    kids.push(T(140, zero ? '0 m²' : (a < 0 ? (vi ? 'thừa tuyết' : 'snow left') : (vi ? 'lấn rào' : 'too big')), a < 0 ? BLUE : zero ? INK : RED));
    if (!zero) kids.push(T(162, area(a), a < 0 ? BLUE : RED));
    svg.replaceChildren(...kids);
    tabs.forEach((b, i) => { b.textContent = (done[i] ? '✓ ' : '') + dot(NAMES[i]); b.setAttribute('aria-pressed', i === at); });
  }
  field.addEventListener('keydown', e => { if (e.key === 'Enter') go(at !== 4 && over(0) > 0 ? -1 : 1); });
  box.append(svg, el('div', { class: 'row' }, ...tabs), say, el('div', { class: 'row' }, el('label', {}, vi ? 'Dời mép (cm): ' : 'Move the edge (cm): ', field), button(vi ? 'Vào trong' : 'Pull in', () => go(-1)), button(vi ? 'Ra ngoài' : 'Push out', () => go(1)), button(vi ? 'Không thắng được' : 'Cannot be beaten', never)));
  draw(); say.textContent = intro();
});
