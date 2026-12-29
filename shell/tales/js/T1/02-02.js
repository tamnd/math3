Tales.start('hook-rows', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', dials = [7, 11, 19, 8];
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const order = (a, n) => { let k = 1, x = a % n; while (x !== 1) { x = x * a % n; k++; } return k; };
  let n = 7, units = [], rows = [], hooks = [], at = 0, open = false;
  const svg = el('svg', { viewBox: '0 0 360 262', role: 'img', 'aria-label': vi ? 'Các hàng móc trong phòng treo đồ, mỗi hàng dành cho một độ dài đường về' : 'Rows of hooks in a cloakroom, one row for each length of a way' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const total = () => hooks.reduce((s, h) => s + h, 0);
  const guests = d => units.filter(a => order(a, n) === d);
  function load(m) {
    n = m; units = [...Array(n).keys()].filter(a => gcd(a, n) === 1); rows = [...Array(units.length + 1).keys()].filter(d => d && units.length % d === 0);
    hooks = rows.map(() => 0); at = 0; open = false; picks.forEach((b, i) => b.setAttribute('aria-pressed', dials[i] === n)); draw();
    say.textContent = vi ? `Đếm theo ${n}, có ${units.length} vũ công quay lại được. Mỗi hàng cần mấy cái móc?` : `One counts by ${n}, and ${units.length} dancers can be undone. How many hooks does each row need?`;
  }
  function move(k) { at = (at + k + rows.length) % rows.length; draw(); tell(); }
  function hang(k) {
    open = false;
    hooks[at] = Math.max(0, Math.min(6, hooks[at] + k)); draw(); tell();
  }
  function tell() { say.textContent = vi ? `Hàng ${rows[at]} bước: ${hooks[at]} móc. Cả thảy ${total()} móc cho ${units.length} người.` : `Row for ${rows[at]} ${rows[at] === 1 ? 'step' : 'steps'}: ${hooks[at]} ${hooks[at] === 1 ? 'hook' : 'hooks'}. Together ${total()} hooks for ${units.length} dancers.`; }
  function door() {
    open = true; draw();
    const bad = rows.filter((d, i) => guests(d).length !== hooks[i]);
    if (!bad.length) {
      say.textContent = n === 8 ? (vi ? 'Đúng hết! Ba người 3, 5 và 7 chen nhau ở hàng hai bước, còn hàng bốn bước chẳng có ai. Tám không phải số nguyên tố, nên bảng của bà không dùng được ở đây.' : 'All right! The 3, the 5 and the 7 are crowded together in the row for two steps, and the row for four stays empty. Eight is not a prime, and the rule of the grandmother does not hold here.')
        : (vi ? `Vừa khít, không ai thiếu móc! Nhìn hàng cuối: ${guests(units.length).join(', ')} ghé thăm mọi phiến đá.` : `Everything fits! Look at the last row: ${guests(units.length).join(', ')} see every stone.`);
      return;
    }
    const d = bad[0], g = guests(d);
    say.textContent = (vi ? `Chưa vừa ở ${bad.length} hàng. Hàng ${d} bước có ${g.length} người${g.length ? ': ' + g.join(', ') : ''}.` : `${bad.length} ${bad.length === 1 ? 'row does' : 'rows do'} not fit yet. In the row for ${d} ${d === 1 ? 'step' : 'steps'} there ${g.length === 1 ? 'is' : 'are'} ${g.length || 'no'} ${g.length === 1 ? 'dancer' : 'dancers'}${g.length ? ': ' + g.join(', ') : ''}.`)
      + (n === 8 ? (vi ? ' Mặt số này không theo quy tắc cũ.' : ' This dial does not keep to the rule.') : '');
  }
  function draw() {
    const kids = [], t = (x, y, s, size, c) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c, 'font-weight': 700 }, String(s)), h = 252 / rows.length;
    rows.forEach((d, i) => {
      const y = 8 + i * h, g = guests(d), many = open ? Math.max(hooks[i], g.length) : hooks[i];
      kids.push(el('rect', { x: 8, y, width: 344, height: h - 6, rx: 6, fill: i === at ? '#f3e7c8' : '#fffdf7', stroke: i === at ? '#c79a2b' : '#d8d2c2', 'stroke-width': i === at ? 2.4 : 1.2 }), el('rect', { x: 14, y: y + h / 2 - 15, width: 40, height: 24, rx: 4, fill: '#b08a5b', stroke: '#3b3a36' }), t(34, y + h / 2 + 3, d, 17, '#fffdf7'));
      for (let j = 0; j < many; j++) {
        const x = 82 + j * 46, m = y + h / 2 - 3, has = j < hooks[i], who = open && j < g.length;
        if (has) kids.push(el('path', { d: `M${x} ${m - 13} v13 q0 8 7 8 q7 0 7 -7`, fill: 'none', stroke: '#3b3a36', 'stroke-width': 3.2, 'stroke-linecap': 'round' }));
        if (who) kids.push(el('circle', { cx: x + 8, cy: m, r: 13, fill: has ? '#c79a2b' : '#fff', stroke: has ? '#3b3a36' : '#c2410c', 'stroke-width': has ? 1.6 : 2.6 }), t(x + 8, m + 5, g[j], 14, has ? '#3b3a36' : '#c2410c'));
      }
    });
    svg.replaceChildren(...kids);
  }
  const picks = dials.map(m => btn(vi ? `Đếm theo ${m}` : `Count by ${m}`, () => load(m)));
  box.append(el('div', { class: 'row' }, ...picks), svg, say, el('div', { class: 'row' }, btn('↑', () => move(-1), vi ? 'Hàng trên' : 'The row above'), btn('↓', () => move(1), vi ? 'Hàng dưới' : 'The row below'), btn('−', () => hang(-1), vi ? 'Bớt một móc' : 'One hook less'), btn('+', () => hang(1), vi ? 'Thêm một móc' : 'One hook more'), btn(vi ? 'Mở cửa' : 'Open the door', door)));
  load(7);
});
