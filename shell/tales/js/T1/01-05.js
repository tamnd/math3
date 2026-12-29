Tales.start('dinner-spoons', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 360, H = 300, CX = 180, CY = 150;
  const asks = [
    { k: 2, c: 1, name: vi ? 'nhân chính nó → 1' : 'times itself → 1' },
    { k: 3, c: 1, name: vi ? 'nhân chính nó hai lần → 1' : 'times itself twice → 1' },
    { k: 2, c: 0, name: vi ? 'nhân chính nó → 0' : 'times itself → 0' }];
  let n = 7, q = 0, inn = new Set(), out = new Set(), done = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': vi ? 'Bàn tròn với những chiếc ghế có số' : 'The round table with its numbered chairs' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const modes = asks.map((a, i) => btn(a.name, () => { q = i; reset(); }));
  const fits = x => (x ** asks[q].k - asks[q].c) % n === 0, all = () => [...Array(n).keys()].filter(fits);
  const prime = m => { for (let d = 2; d * d <= m; d++) if (m % d === 0) return false; return true; };
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (vi ? ' và ' : ' and ') + a.at(-1);
  function reset() {
    inn = new Set(); out = new Set(); done = false; modes.forEach((m, i) => m.setAttribute('aria-pressed', i === q)); draw(); const { k, c } = asks[q];
    say.textContent = vi ? `Có ${n} ghế và ${k} cái đĩa. Số nào nhân với chính nó${k === 3 ? ', rồi lại nhân với chính nó,' : ''} thì ngồi vào ghế ${c}?` : `There are ${n} chairs and ${k} plates. Which numbers, times themselves${k === 3 ? ' and times themselves again' : ''}, sit on chair ${c}?`;
  }
  function chairs(d) { n = Math.max(5, Math.min(16, n + d)); reset(); }
  function tap(x) {
    if (done) return; const { k, c } = asks[q], p = x ** k, sum = Array(k).fill(x).join(' × ');
    if (inn.has(x) || out.has(x)) return;
    (fits(x) ? inn : out).add(x); draw();
    say.textContent = `${sum} = ${p}. ` + (p < n ? '' : vi ? `Bỏ đi ${Math.floor(p / n)} vòng ${n}, còn ${p % n}. ` : `Throw away ${Math.floor(p / n)} ${p < 2 * n ? 'round' : 'rounds'} of ${n}, and ${p % n} is left. `)
      + (fits(x) ? (vi ? `Số ${x} được vào.` : `Number ${x} may come in.`) + (inn.size > k ? (vi ? ' Nhưng hết đĩa rồi!' : ' But there is no plate left!') : '') : vi ? `Không phải ghế ${c}. Số ${x} phải đứng ngoài.` : `That is not chair ${c}. Number ${x} stays outside.`);
  }
  function close() {
    const { k, c } = asks[q], a = all(), left = a.filter(x => !inn.has(x));
    if (left.length) { say.textContent = vi ? 'Khoan đã! Ngoài cửa vẫn còn người có số vừa.' : 'Wait! There is still somebody outside whose number fits.'; return; }
    done = true; draw(); const g = a.find(x => k === 2 && c === 1 && (x - 1) % n && (x + 1) % n);
    say.textContent = (vi ? `Đủ cả rồi: ${list(a)}. ${a.length} khách, ${k} đĩa. ` : `That is all: ${list(a)}. ${a.length} ${a.length === 1 ? 'guest' : 'guests'}, ${k} plates. `)
      + (a.length > k ? (g === undefined ? (vi ? `Quá nhiều khách. Số ${n} chia được, và nhiều người góp lại thì đủ trả nó.` : `Too many. ${n} can be divided, and several people together can pay for it.`)
        : (vi ? `Quá nhiều khách. Hãy nhìn hai bên số ${g}: ${g - 1} × ${g + 1} = ${g * g - 1}, là những vòng ${n} trọn, mà cả hai đều không phải là 0. Họ góp nhau.` : `Too many. Look beside number ${g}: ${g - 1} × ${g + 1} = ${g * g - 1}, and that is full rounds of ${n}, though neither of the two is 0. They have chipped in.`))
        : prime(n) ? (vi ? `Số ${n} không chia được, nên khách không bao giờ nhiều hơn đĩa.` : `${n} cannot be divided, so there are never more guests than plates.`)
          : (vi ? `Lần này đĩa vẫn đủ, dù ${n} chia được. Với câu hỏi khác thì chưa chắc.` : `This time the plates suffice, although ${n} can be divided. With another question this can change.`));
  }
  function draw() {
    const { k } = asks[q], kids = [el('circle', { cx: CX, cy: CY, r: 82, fill: '#f7efe0', stroke: '#a9743c', 'stroke-width': 6 })], R = 122, r = n > 13 ? 21 : 24;
    const t = (x, y, s, size, c, w) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c, 'font-weight': w || 400 }, String(s));
    const g = [...inn].sort((a, b) => a - b), m = Math.max(k, g.length), per = m > 4 ? 4 : m, gap = 36;
    for (let i = 0; i < m; i++) {
      const row = Math.floor(i / per), rows = Math.ceil(m / per), x = CX + (i % per - (per - 1) / 2) * gap, y = CY + (row - (rows - 1) / 2) * gap;
      if (i < k) kids.push(el('circle', { cx: x, cy: y, r: 16, fill: '#fff', stroke: '#9aa7b0', 'stroke-width': 2.4 }));
      else kids.push(el('circle', { cx: x, cy: y, r: 15, fill: 'none', stroke: '#c2410c', 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
      if (i < g.length) kids.push(t(x, y + 6, g[i], 17, i < k ? '#2f6b3a' : '#c2410c', 700));
    }
    for (let i = 0; i < n; i++) {
      const a = 2 * Math.PI * i / n, x = CX + R * Math.sin(a), y = CY - R * Math.cos(a), yes = inn.has(i), no = out.has(i) || (done && !yes);
      const c = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-label': (vi ? 'Ghế ' : 'Chair ') + i + (yes ? (vi ? ', được vào' : ', comes in') : no ? (vi ? ', đứng ngoài' : ', stays outside') : ''), onclick: () => tap(i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); svg.querySelectorAll('g')[i].focus(); } } },
        el('circle', { cx: x, cy: y, r, fill: yes ? '#d5e6d3' : no ? '#e4dfd1' : '#e3c79c', stroke: yes ? '#2f6b3a' : no ? '#b8b09c' : '#3b3a36', 'stroke-width': yes ? 3.4 : 1.8 }), t(x, y + 6.5, i, 19, no ? '#8b8472' : '#3b3a36', 700));
      kids.push(c);
    }
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, el('div', { class: 'row' }, btn(vi ? 'Bớt một ghế' : 'One chair less', () => chairs(-1)), btn(vi ? 'Thêm một ghế' : 'One chair more', () => chairs(1)), btn(vi ? 'Đủ khách rồi' : 'That is all', close)), el('div', { class: 'row' }, ...modes)); reset();
});
