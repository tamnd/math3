Tales.start('two-planks', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 236, LAST = 40;
  const boats = [
    n => 14 + 8 * (-.5) ** (n - 1),
    n => 16 + 9 * (n % 2 ? -1 : 1) / n,
    n => n % 2 ? 11 : 19,
    n => 20 - 12 * .7 ** (n - 1)];
  const rests = [14, 16, null, 20], x = m => 18 + (m - 4) * 17.4;
  let k = 0, bells = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bến tàu nhìn từ trên xuống, hai tấm ván, hai dải màu và cửa thuyền' : 'The quay from above, two planks, two coloured strips and the door of the boat' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), head = el('p', {});
  const t = (a, b, s, size = 13, fill = '#3b3a36') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': 'middle', fill }, s);
  const mark = m => num(m, m === Math.round(m) ? 0 : m * 2 === Math.round(m * 2) ? 1 : 2);
  function slider(name, value) {
    const out = el('b', {}, mark(value)), input = el('input', { type: 'range', min: 4, max: 26, step: .5, value, 'aria-label': name });
    input.addEventListener('input', () => { out.textContent = mark(+input.value); say.textContent = ''; draw(); });
    return { input, out, row: el('label', {}, name, ' ', input, ' ', out) };
  }
  const a = slider(vi ? 'Ván xanh' : 'Blue plank', 12), b = slider(vi ? 'Ván đỏ' : 'Red plank', 18);
  const lo = slider(vi ? 'Rơm từ' : 'Straw from', 12), hi = slider(vi ? 'đến' : 'to', 16);
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s), v = s => +s.input.value;
  function draw() {
    const c = [], p = v(a), q = v(b), d = Math.abs(p - q) / 2, f = boats[k];
    for (const [m, col] of [[p, '#1d4ed8'], [q, '#c2410c']]) {
      const l = Math.max(4, m - d), r = Math.min(26, m + d);
      c.push(el('rect', { x: x(l), y: 30, width: x(r) - x(l), height: 84, fill: col, opacity: .17 }), el('rect', { x: x(m) - 7, y: 114, width: 14, height: 34, fill: '#b08a5b', stroke: col, 'stroke-width': 2.4 }));
    }
    if (d) c.push(el('line', { x1: x((p + q) / 2), x2: x((p + q) / 2), y1: 18, y2: 128, stroke: '#3b3a36', 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
    c.push(el('line', { x1: x(4), x2: x(26), y1: 114, y2: 114, stroke: '#3b3a36', 'stroke-width': 2 }));
    for (let m = 4; m <= 26; m++) { c.push(el('line', { x1: x(m), x2: x(m), y1: 114, y2: m % 2 ? 120 : 125, stroke: '#3b3a36' })); if (m % 2 === 0) c.push(t(x(m), 166, String(m), 12)); }
    if (v(hi) > v(lo)) c.push(el('rect', { x: x(v(lo)), y: 178, width: x(v(hi)) - x(v(lo)), height: 13, fill: '#e6c65a', stroke: '#a16207' }));
    for (let n = Math.max(1, bells - 5); n <= bells; n++) {
      const last = n === bells, y = 100 - (bells - n) * 13;
      c.push(el('circle', { cx: x(f(n)), cy: y, r: last ? 9 : 5, fill: '#f2b632', stroke: '#3b3a36', opacity: last ? 1 : .6 }));
      if (last) c.push(el('path', { d: `M${x(f(n)) - 24} 206 h48 l-9 18 h-30 Z`, fill: '#c2410c' }), t(x(f(n)), 220, num(n, 0), 13, '#fffdf7'));
    }
    svg.replaceChildren(...c);
    head.textContent = (vi ? `Thuyền số ${k + 1}. ` : `Boat ${k + 1}. `) + (bells ? (vi ? `Tiếng chuông thứ ${bells}: cửa thuyền ở ${mark(f(bells))}.` : `Bell ${bells}: the door is at ${mark(f(bells))}.`) : (vi ? 'Chưa có tiếng chuông nào.' : 'No bell yet.'));
  }
  function ring(n) { bells = Math.min(LAST, bells + n); say.textContent = bells === LAST ? (vi ? 'Trời sáng rồi, chuông nghỉ. Hãy xem ai đúng.' : 'It is light now and the bell rests. See who is right.') : ''; draw(); }
  function from(m, d) { let n = LAST; if (Math.abs(boats[k](n) - m) >= d || Math.abs(boats[k](n - 1) - m) >= d) return 0; while (n > 1 && Math.abs(boats[k](n - 1) - m) < d) n--; return n; }
  function judge() {
    const p = v(a), q = v(b), d = Math.abs(p - q) / 2;
    if (!d) { say.textContent = vi ? 'Hai tấm ván ở cùng một chỗ thì chỉ là một tấm ván.' : 'Two planks at the same place are one plank.'; return; }
    if (bells < 6) { say.textContent = vi ? 'Hãy nghe ít nhất sáu tiếng chuông đã.' : 'Listen to at least six bells first.'; return; }
    const i = from(p, d), j = from(q, d), n = i || j, m = i ? p : q, L = rests[k];
    let s = n ? (vi ? `Từ tiếng chuông ${n} trở đi, cửa thuyền luôn cách ván ${i ? 'xanh' : 'đỏ'} chưa đến ${mark(d)} mét. Vậy ván kia không thể đúng.` : `From bell ${n} on the door is always nearer than ${mark(d)} metres to the ${i ? 'blue' : 'red'} plank. So the other one cannot be right.`)
      : (vi ? `Không có tiếng chuông nào mà từ đấy trở đi thuyền cứ ở trong một dải. Cả hai cùng sai.` : `There is no bell from which on she stays in one strip. Both are wrong.`);
    if (n) s += L === m ? (vi ? ' Và ván này nằm đúng chỗ thuyền nghỉ.' : ' And this plank is just where she comes to rest.') : (vi ? ' Nhưng ván này cũng chưa đúng chỗ. Hãy dời nó lại gần thuyền hơn.' : ' But this plank is not at the right place either. Move it nearer to the boat.');
    say.textContent = s;
  }
  function straw() {
    const l = v(lo), r = v(hi), f = boats[k];
    let bad = 0; for (let n = 1; n <= LAST; n++) if (f(n) < l || f(n) > r) { bad = n; break; }
    if (bad) { say.textContent = bad > bells ? (vi ? `Chưa đủ rơm. Có một tiếng chuông bạn chưa nghe, tiếng thứ ${bad}, mà cửa thuyền nằm ngoài lớp rơm.` : `Not enough straw. There is a bell that you have not heard, bell ${bad}, at which the door is outside.`) : (vi ? `Chưa đủ rơm. Ở tiếng chuông ${bad}, cửa thuyền nằm ở ${mark(f(bad))}.` : `Not enough straw. At bell ${bad} the door was at ${mark(f(bad))}.`); return; }
    say.textContent = (vi ? `Đủ rơm cho mọi tiếng chuông, mãi mãi: ${mark(r - l)} mét.` : `This is enough for every bell, for ever: ${mark(r - l)} metres.`) + (rests[k] === null ? (vi ? ' Vậy mà con thuyền này không bao giờ nghỉ.' : ' And yet this boat never comes to rest.') : '');
  }
  function next() { k = (k + 1) % boats.length; bells = 0; say.textContent = ''; draw(); }
  box.append(head, svg, el('div', { class: 'row' }, a.row, b.row),
    el('div', { class: 'row' }, button(vi ? 'Rung chuông' : 'Ring the bell', () => ring(1)), button(vi ? 'Rung năm lần' : 'Ring five times', () => ring(5)), button(vi ? 'Ai đúng?' : 'Who is right?', judge)),
    el('div', { class: 'row' }, lo.row, hi.row, button(vi ? 'Trải rơm' : 'Lay the straw', straw)), say,
    el('div', { class: 'row' }, button(vi ? 'Thuyền khác' : 'Another boat', next)));
  draw();
});
