Tales.start('rope-drum', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 360, H = 286, CX = 180, CY = 112;
  const jobs = [
    { n: 35, a: 14, b: 21, name: vi ? 'Chỗ đau' : 'The sore spot' },
    { n: 35, a: 14, b: 20, name: vi ? 'Dòng chữ' : 'The writing' },
    { n: 12, a: 8, b: 4 }, { n: 12, a: 5, b: 7 }, { n: 10, a: 6, b: 4 }, { n: 10, a: 6, b: 5 }];
  const gcd = (x, y) => y ? gcd(y, x % y) : x;
  let j = 0, k = 0, timer = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Trống cuốn dây với các nấc, và tấm thẻ với các ô' : 'The drum with its notches, and the card with its boxes' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const modes = jobs.map((q, i) => btn(q.name || (vi ? `${q.n} nấc, kéo ${q.a}, tìm ${q.b}` : `${q.n} notches, pull ${q.a}, find ${q.b}`), () => { j = i; reset(); }));
  const hits = m => { const { n, a, b } = jobs[j], out = []; for (let x = 0; x <= Math.min(m, n - 1); x++) if (a * x % n === b) out.push(x); return out; };
  function reset() {
    clearInterval(timer); k = 0; modes.forEach((m, i) => m.setAttribute('aria-pressed', i === j)); draw(); const { n, a, b } = jobs[j];
    say.textContent = vi ? `Trống có ${n} nấc, mỗi lần kéo đi ${a} nấc. Kéo mấy lần thì nấc ${b} ra đến cửa sổ?` : `The drum has ${n} notches, and a pull is ${a} notches. After how many pulls does notch ${b} come to the window?`;
  }
  function pull() {
    clearInterval(timer); const { n, a, b } = jobs[j];
    if (k >= n - 1) { full(); return; }
    k++; draw(); const at = a * k % n, h = hits(k);
    if (at === b) say.textContent = h.length === 1 ? (vi ? `Nấc ${b}, sau ${k} lần kéo! Một dấu thập ở ô ${k}. Đó có phải là ô duy nhất không?` : `Notch ${b}, after ${k} ${k === 1 ? 'pull' : 'pulls'}! A cross in box ${k}. Is it the only one?`)
      : (vi ? `Lại là nấc ${b}, sau ${k} lần kéo. Cách dấu trước ${h.at(-1) - h.at(-2)} ô.` : `Notch ${b} again, after ${k} pulls. That is ${h.at(-1) - h.at(-2)} boxes after the last cross.`);
    else say.textContent = vi ? `Lần kéo ${k}: nấc ${at} ở cửa sổ.${at === 0 ? ' Trống đã về chỗ bắt đầu.' : ''}` : `Pull ${k}: notch ${at} is at the window.${at === 0 ? ' The drum is where it began.' : ''}`;
  }
  function fill() {
    clearInterval(timer); const { n } = jobs[j];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { k = n - 1; draw(); full(); return; }
    timer = setInterval(() => { if (k >= n - 1) { clearInterval(timer); full(); return; } k++; draw(); }, 110);
  }
  function full() {
    const { n, a, b } = jobs[j], h = hits(n - 1), d = gcd(a, n);
    say.textContent = h.length === 0 ? (vi ? `Tấm thẻ đã đầy, và không có dấu thập nào. Kéo thêm nữa thì trống chỉ làm lại từ đầu. Hãy nhìn các nấc màu vàng: chúng có chung điều gì?` : 'The card is full, and there is no cross. If you go on, the drum only does the same again. Look at the yellow notches. What do they have in common?')
      : h.length === 1 ? (vi ? `Tấm thẻ đã đầy: đúng một dấu thập, ở ô ${h[0]}. ${a} và ${n} không có ước chung nào ngoài 1.` : `The card is full: exactly one cross, in box ${h[0]}. ${a} and ${n} have no common factor but 1.`)
        : (vi ? `Tấm thẻ đã đầy: ${h.length} dấu thập, ở các ô ${h.join(', ')}. Ước chung lớn nhất của ${a} và ${n} cũng là ${d}.` : `The card is full: ${h.length} crosses, in the boxes ${h.join(', ')}. The greatest common factor of ${a} and ${n} is ${d} too.`);
  }
  function never() {
    clearInterval(timer); const { n, a, b } = jobs[j], d = gcd(a, n);
    if (b % d === 0) say.textContent = vi ? `Có đến đấy. Ước chung lớn nhất của ${a} và ${n} là ${d}, và ${b} cũng chia hết cho ${d}. Cứ kéo tiếp đi.` : d === 1 ? `It does come. ${a} and ${n} have no common factor, so each notch comes some time. Go on.` : `It does come. The greatest common factor of ${a} and ${n} is ${d}, and ${b} is a multiple of ${d} too. Go on.`;
    else say.textContent = vi ? `Đúng thế. Cả ${a} lẫn ${n} đều chia hết cho ${d}, nên trống chỉ dừng ở những bội của ${d}. Số ${b} không phải là bội của ${d}. Đợi đến bao giờ cũng thế.` : `You are right. ${a} and ${n} are both multiples of ${d}, so the drum stops only on multiples of ${d}, and ${b} is not one. Waiting does not help.`;
  }
  function draw() {
    const { n, a, b } = jobs[j], kids = [], big = n > 20, R = 90, seen = new Set(), at = a * k % n;
    for (let x = 0; x <= k; x++) seen.add(a * x % n);
    const t = (x, y, s, size, c, w) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c, 'font-weight': w || 400 }, String(s));
    const P = (i, r) => { const g = 2 * Math.PI * (i - at) / n; return [CX + r * Math.sin(g), CY - r * Math.cos(g)]; };
    kids.push(el('circle', { cx: CX, cy: CY, r: 103, fill: '#9a7147', stroke: '#3b3a36', 'stroke-width': 1.6 }), el('circle', { cx: CX, cy: CY, r: 76, fill: '#ecd9b8', stroke: '#6d4f30' }));
    for (let i = 0; i < n; i++) {
      const [x, y] = P(i, R), r = big ? 7.4 : 11, want = i === b;
      kids.push(el('circle', { cx: x, cy: y, r: want ? r + 1 : r, fill: seen.has(i) ? '#f6d97a' : want ? '#f2b8a0' : '#e4d3b4', stroke: want ? '#c2410c' : '#3b3a36', 'stroke-width': want ? 2.4 : .9 }), t(x, y + (big ? 3 : 4.5), i, big ? 8.5 : 13, '#3b3a36', want || i === at ? 700 : 400));
    }
    kids.push(el('circle', { cx: CX, cy: CY - R, r: big ? 11 : 15, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 3 }), t(CX, CY + 2, at, 38, at === b ? '#4d7c5a' : '#1d4ed8', 700), t(CX, CY + 26, `${k} × ${a}`, 15, '#6b675e'));
    const per = big ? 18 : n, w = 342 / per, h = hits(k);
    for (let i = 0; i < n; i++) {
      const x = 9 + (i % per) * w, y = 232 + Math.floor(i / per) * 25;
      kids.push(el('rect', { x: x + 1, y, width: w - 2, height: 22, fill: h.includes(i) ? '#d5e6d3' : i <= k ? '#f1ecdf' : '#fffdf7', stroke: '#b8b09c' }), t(x + w / 2, y + 15, h.includes(i) ? '×' : i, h.includes(i) ? 19 : big ? 9 : 12, h.includes(i) ? '#2f6b3a' : '#8b8472', h.includes(i) ? 700 : 400));
    }
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, el('div', { class: 'row' }, btn(vi ? 'Kéo một lần' : 'Pull once', pull), btn(vi ? 'Kéo đầy tấm thẻ' : 'Fill the card', fill), btn(vi ? 'Không bao giờ đến' : 'It will never come', never), btn(vi ? 'Thẻ mới' : 'New card', reset)), el('div', { class: 'row' }, ...modes)); reset();
});
