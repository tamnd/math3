Tales.start('coat-rules', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 360, H = 208;
  const wool = ['#8b94a3', '#b08d57', '#7c9a86', '#a9736a', '#8f86ad', '#c0a24f', '#6f9bb0', '#b57f9a', '#94a05f', '#a5887a', '#7b88b8', '#c08c5a'];
  const jobs = [
    { name: vi ? 'Treo áo' : 'Hang them up', n: 12 },
    { name: vi ? 'Lối về, 10 móc' : 'Way back, 10 hooks', n: 10, k: 3 },
    { name: vi ? 'Lối về, 9 móc' : 'Way back, 9 hooks', n: 9, k: 6 },
    { name: vi ? 'Lối về, 11 móc' : 'Way back, 11 hooks', n: 11, k: 4 }];
  let j = 0, k = 1, shown = 0, timer = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Một hàng móc áo có đánh số' : 'A row of coat hooks with numbers' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const modes = jobs.map((q, i) => btn(q.name, () => { j = i; reset(); }));
  const place = x => { const { n, k: a } = jobs[j]; return a ? (k * a * x) % n : (k * x) % n; };
  const plus = vi ? 'Số lớn hơn một' : 'One larger', minus = vi ? 'Số nhỏ hơn một' : 'One smaller';
  function reset() {
    k = 1; modes.forEach((m, i) => m.setAttribute('aria-pressed', i === j)); const { n, k: a } = jobs[j];
    const r = el('div', { class: 'row' }, btn('−', () => step(-1), minus), btn('+', () => step(1), plus), btn(a ? (vi ? 'Đưa áo về ghế' : 'Send them back') : (vi ? 'Treo lên' : 'Hang them up now'), hang));
    rows.replaceChildren(r);
    if (a) rows.append(el('div', { class: 'row' }, btn(vi ? 'Không số nào làm được' : 'No number can do it', never)));
    shown = 0; draw();
    say.textContent = a ? (vi ? `Áo đã treo theo câu "nhân ${a}" trên ${n} móc. Nhân thêm số nào thì áo nào cũng về đúng ghế của mình?` : `The coats hang by "times ${a}" on ${n} hooks. Which second number brings each coat back to the number of its own chair?`)
      : (vi ? 'Chọn một số cho câu quy tắc. Mỗi móc phải có đúng một áo, và hai ghế cạnh nhau không được treo áo cạnh nhau.' : 'Choose the number of the sentence. Each hook must get one coat, and neighbours at the table must hang apart.');
  }
  function step(d) { const { n } = jobs[j]; k = Math.min(n - 1, Math.max(1, k + d)); shown = 0; clearInterval(timer); draw(); say.textContent = vi ? `Câu quy tắc: ghế nhân ${k}, bỏ các vòng ${n}.` : `The sentence: the chair times ${k}, without the full rounds of ${n}.`; }
  function hang() {
    clearInterval(timer);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { shown = jobs[j].n; draw(); judge(); return; }
    shown = 0; timer = setInterval(() => { shown++; draw(); if (shown >= jobs[j].n) { clearInterval(timer); judge(); } }, 130);
  }
  function judge() {
    const { n, k: a } = jobs[j], at = [...Array(n).keys()].map(place), heap = at.findIndex((p, x) => x && p === 0);
    if (a) {
      const home = at.filter((p, x) => p === x).length, f = (a * k) % n;
      say.textContent = home === n ? (vi ? `Tất cả về nhà. ${a} × ${k} = ${a * k}, và bỏ các vòng ${n} thì còn 1.` : `All are home. ${a} × ${k} = ${a * k}, and without the rounds of ${n} that is 1.`)
        : (vi ? `${home} trong ${n} áo đúng ghế. Hai câu gộp lại là "nhân ${f}", mà ta cần "nhân 1".` : `${home} of ${n} coats are right. The two sentences together are "times ${f}", and you need "times 1".`);
      return;
    }
    if (heap > 0) say.textContent = vi ? `Thành đống! ${heap} × ${k} = ${heap * k}, là những vòng trọn, nên áo ghế ${heap} rơi xuống móc 0. Rồi mọi thứ lặp lại.` : `Heaps! ${heap} × ${k} = ${heap * k}, and these are full rounds. So the coat of chair ${heap} lands on hook 0, and then everything repeats.`;
    else if (k === 1 || k === n - 1) say.textContent = vi ? 'Mỗi móc một áo. Nhưng hai người ngồi cạnh nhau lại treo áo cạnh nhau, và bà Domgrun sưởi cả quả đồi.' : 'One coat on each hook. But neighbours hang side by side, and Mistress Domgrun heats the hill.';
    else say.textContent = vi ? `Được rồi! Mỗi móc một áo, hai ghế cạnh nhau thì áo cách nhau 5 hoặc 7 móc. Còn một số nữa cũng tốt như thế.` : `Well done! One coat on each hook, and neighbours are 5 or 7 hooks apart. There is one more number that is as good.`;
  }
  function never() {
    const { n, k: a } = jobs[j];
    say.textContent = n === 9 ? (vi ? 'Đúng thế. 3 × 6 = 18, nên ghế 0, 3 và 6 cùng nằm ở móc 0. Không câu nào biết được chiếc nào của ai.' : 'You are right. 3 × 6 = 18, so the chairs 0, 3 and 6 are all on hook 0. No sentence can say which is which.')
      : (vi ? `Có đấy. ${a} và ${n} không có thừa số chung, nên móc nào cũng có áo, kể cả móc 1.` : `There is one. ${a} and ${n} have no common factor, so each hook has its coat, and hook 1 has one too.`);
  }
  function draw() {
    const { n, k: a } = jobs[j], u = 342 / n, X = h => 9 + u * (h + .5), kids = [], rail = 58;
    const t = (x, y, s, size, c, w) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c, 'font-weight': w || 700 }, String(s));
    kids.push(t(180, 24, a ? `× ${a}  × ${k}` : `× ${k}`, 21, '#1d4ed8'), el('rect', { x: 8, y: rail, width: 344, height: 11, rx: 3, fill: '#b08a5b', stroke: '#3b3a36' }));
    const pile = Array(n).fill(0), at = x => shown ? place(x) : a ? (a * x) % n : null;
    for (let h = 0; h < n; h++) kids.push(t(X(h), rail - 7, h, 14, '#3b3a36'), el('path', { d: `M${X(h)} ${rail + 4} v7 q0 5 -5 5`, fill: 'none', stroke: '#c79a2b', 'stroke-width': 3 }));
    const m = shown || (a ? n : 0);
    for (let x = 0; x < m; x++) {
      const h = at(x), y = rail + 15 + 21 * pile[h]++, c = X(h), home = a && shown && h === x;
      kids.push(el('path', { d: `M${c - 3} ${y} h6 l7 5 l1 21 h-4 l1 10 h-16 l1 -10 h-4 l1 -21 Z`, fill: wool[x], stroke: home ? '#2f6b3a' : '#3b3a36', 'stroke-width': home ? 2.6 : 1.2, 'stroke-linejoin': 'round' }), t(c, y + 19, x, 12.5, '#fffdf7'));
    }
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, ...modes)); reset();
});
