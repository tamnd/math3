Tales.start('the-club', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 360, H = 206, C = '#f7e3a8 #6fa3bf #d98a6a #8fb487 #b9a4cf #d8b765 #8fc4c0 #d59ab0'.split(' ');
  const jobs = [[12, 4, 2], [10, 4, 1], [7, 3, 1], [9, 4, 0], [15, 8, 2]];  // chairs, members wanted, fewest invitations (0 = never)
  let j = 0, guests = [], members = [1];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': vi ? 'Các ghế quanh bàn, và bảng nhân của hội' : 'The chairs around the table, and the table of the club' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const modes = jobs.map(([n, k], i) => btn(vi ? `${n} ghế: ${k} hội viên` : `${n} chairs: ${k} members`, () => { j = i; reset(); }));
  const gcd = (a, b) => b ? gcd(b, a % b) : a, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (vi ? ' và ' : ' and ') + a[a.length - 1];
  function club() {
    const n = jobs[j][0], m = [1];
    for (const g of guests) { const old = m.slice(); let p = g; while (!m.includes(p)) { m.push(...old.map(c => c * p % n)); p = p * g % n; } }
    members = m;
  }
  function reset() {
    guests = []; club(); modes.forEach((m, i) => m.setAttribute('aria-pressed', i === j)); draw();
    const [n, k] = jobs[j]; say.textContent = vi ? `Bàn có ${n} ghế. Hãy lập một hội có đúng ${k} hội viên, mời càng ít người càng tốt. Số 1 đã ngồi sẵn ở đó.` : `A table with ${n} chairs. Make a club with exactly ${k} members, and invite as few as you can. The 1 is there already.`;
  }
  function tap(a) {
    const [n, k, best] = jobs[j];
    if (a === 0) { say.textContent = vi ? 'Số 0 nhân với số nào cũng ra 0. Từ đó không ai tìm được đường về.' : '0 times anything is 0. From there nobody finds the way back.'; return; }
    if (a === 1) { say.textContent = vi ? 'Số 1 lúc nào cũng có mặt. Nó không đổi gì cả.' : 'The 1 is always there. It changes nothing.'; return; }
    const d = gcd(a, n); if (d > 1) { say.textContent = vi ? `${a} × ${n / d} = ${a * n / d}, tức là 0. Số ${a} có lỗ thủng và quên mất ai là ai, nên không được vào.` : `${a} × ${n / d} = ${a * n / d}, and that is 0. The ${a} has a hole and forgets who was who. It is not let in.`; return; }
    if (guests.includes(a)) { guests = guests.filter(g => g !== a); club(); draw(); say.textContent = vi ? `Bạn không mời số ${a} nữa. Trong hội còn ${list(members)}.` : `You take back the invitation of ${a}. In the club there ${members.length === 1 ? 'is' : 'are'} now ${list(members)}.`; return; }
    if (members.includes(a)) { const b = members.find(x => x !== 1 && x !== a && members.includes(a * inv(x, n) % n)), c = a * inv(b, n) % n; say.textContent = vi ? `Số ${a} vào từ trước rồi, vì ${b} × ${c} = ${b * c}${b * c === a ? '' : `, tức là ${a}`}.` : `The ${a} is in already, because ${b} × ${c} = ${b * c}${b * c === a ? '' : `, and that is ${a}`}.`; return; }
    const before = members; guests.push(a); club(); draw();
    const fresh = members.filter(x => !before.includes(x) && x !== a), m = members.length;
    let s = vi ? `Bạn mời số ${a}.` : `You invite the ${a}.`;
    if (fresh.length) {
      const b = before.length > 1 ? before[1] : a, p = a * b, r = p % n;
      s += vi ? ` ${b} × ${a} = ${p}${p === r ? '' : `, tức là ${r}`}, nên số ${r} cũng vào.` : ` ${b} × ${a} = ${p}${p === r ? '' : `, and that is ${r}`}, so the ${r} comes too.`;
      const rest = fresh.filter(x => x !== r); if (rest.length) s += vi ? ` Cứ thế, số ${list(rest)} vào theo.` : ` And so on. In the same way ${list(rest)} ${rest.length === 1 ? 'comes' : 'come'} along.`;
    } else s += vi ? ` ${a} × ${a} = ${a * a}, tức là 1. Nó chẳng kéo thêm ai.` : ` ${a} × ${a} = ${a * a}, and that is 1. It brings nobody along.`;
    if (m === k) s += guests.length === best ? (vi ? ` Hội có đúng ${k} hội viên, và không thể mời ít hơn!` : ` The club has exactly ${k} members, and fewer invitations are not possible!`) : (vi ? ` Hội có đúng ${k} hội viên, sau ${guests.length} lời mời. Có cách mời ít hơn.` : ` The club has exactly ${k} members, with ${guests.length} invitations. It can be done with fewer.`);
    else s += m > k ? (vi ? ` Giờ là ${m} hội viên, nhiều quá rồi.` : ` Now there are ${m} members, and that is too many.`) : (vi ? ` Giờ có ${m} hội viên.` : ` Now there are ${m} members.`);
    say.textContent = s;
  }
  function inv(a, n) { let b = 1; while (a * b % n !== 1) b++; return b; }
  function never() {
    const best = jobs[j][2];
    say.textContent = best === 0 ? (vi ? 'Đúng thế. Trên chín ghế có sáu số quay lại được, và ở đó chỉ có hội 1, 2, 3 hoặc 6 người. Số hội viên bao giờ cũng là ước của 6, mà 4 thì không. Vì sao thế thì tập A3 sẽ kể.' : 'You are right. On nine chairs six numbers can be undone, and the clubs there have 1, 2, 3 or 6 members. The size always divides the 6, and 4 does not. The volume A3 tells why.')
      : (vi ? `Làm được đấy. Chỉ cần ${best} lời mời.` : `It can be done. ${best === 1 ? 'One invitation is' : best + ' invitations are'} enough.`);
  }
  function draw() {
    const n = jobs[j][0], kids = [], R = n > 12 ? 13 : 15, m = members.length, t = (x, y, s, size, c, w) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c, 'font-weight': w || 400 }, String(s));
    for (let i = 0; i < n; i++) {
      const x = 98 + 80 * Math.sin(2 * Math.PI * i / n), y = 103 - 80 * Math.cos(2 * Math.PI * i / n), at = members.indexOf(i), ok = gcd(i, n) === 1, inn = guests.includes(i), f = () => tap(i);
      const name = (vi ? `Ghế ${i}` : `Chair ${i}`) + (inn ? (vi ? ', được mời' : ', invited') : at >= 0 ? (vi ? ', trong hội' : ', in the club') : '');
      kids.push(el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-label': name, onclick: f, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } },
        el('circle', { cx: x, cy: y, r: R, fill: at >= 0 ? C[at] : '#fffdf7', stroke: inn ? '#b3412b' : ok ? '#3b3a36' : '#c9c2b2', 'stroke-width': inn ? 3.6 : ok ? 2 : 1.2 }), t(x, y + 5.5, i, 16, ok || at >= 0 ? '#3b3a36' : '#8d8676', 700)));
    }
    kids.push(t(98, 113, m, 30, '#6b675e', 700));
    const S = Math.min(56, 156 / m), x0 = 278 - S * m / 2, y0 = 103 - S * m / 2;
    members.forEach((a, r) => members.forEach((b, q) => { const v = a * b % n; kids.push(el('rect', { x: x0 + q * S + 1, y: y0 + r * S + 1, width: S - 2, height: S - 2, rx: Math.min(6, S / 6), fill: C[members.indexOf(v)], stroke: '#3b3a36', 'stroke-width': 1 })); if (m < 7) kids.push(t(x0 + q * S + S / 2, y0 + r * S + S / 2 + S * .14, v, Math.max(13, S * .4), '#3b3a36')); }));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, el('div', { class: 'row' }, btn(vi ? 'Không lập được' : 'It cannot be done', never), btn(vi ? 'Làm lại' : 'Start again', reset)), el('div', { class: 'row' }, ...modes)); reset();
});
