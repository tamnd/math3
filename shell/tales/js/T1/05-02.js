Tales.start('strange-parts', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', jobs = [72, 90, 32], ink = '#3b3a36';
  let n = 72, cut = null;
  const found = {}, over = {};
  const svg = el('svg', { viewBox: '0 0 360 250', role: 'img', 'aria-label': vi ? 'Bảng nhân các ước của hai phần' : 'The table of the divisors of the two parts' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), cuts = el('div', { class: 'row' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const divs = k => [...Array(k).keys()].map(i => i + 1).filter(d => k % d === 0);
  const all = k => divs(k).filter(a => a > 1 && a * a <= k).map(a => [a, k / a]);
  const twins = ([a, b]) => { const t = divs(a).flatMap(d => divs(b).map(e => d * e)); return [...new Set(t.filter((x, i) => t.indexOf(x) !== i))]; };
  const good = k => all(k).filter(c => !twins(c).length);
  const picks = jobs.map(j => btn(String(j), () => take(j), vi ? `Số ${j}` : `The number ${j}`));
  function take(j) {
    n = j; cut = null; found[n] = found[n] || [];
    picks.forEach((b, i) => b.setAttribute('aria-pressed', jobs[i] === n));
    cuts.replaceChildren(...all(n).map(c => btn(`${c[0]} · ${c[1]}`, () => show(c))));
    draw();
    say.textContent = vi ? `Số ${n}. Cắt thế nào thì hai phần là người lạ? Bạn đoán trước rồi hãy bấm.` : `The number ${n}. Which cut gives two strangers? Guess first, then press.`;
  }
  function show(c) {
    cut = c;
    const t = twins(c), k = divs(c[0]).length, m = divs(c[1]).length;
    let s = vi ? `Bảng có ${k} nhân ${m}, là ${k * m} ô. ` : `The table has ${k} times ${m}, so ${k * m} boxes. `;
    if (t.length) s += vi ? `${t.length} số có mặt hơn một lần. Hai phần này có quen nhau.` : `${t.length} ${t.length === 1 ? 'number comes' : 'numbers come'} more than once. These two know each other.`;
    else {
      if (!found[n].includes(c[0])) found[n].push(c[0]);
      s += vi ? `Mỗi số chỉ có mặt một lần! Vậy ${n} có ${k * m} ước. Còn cách cắt nào tốt nữa không?` : `Each number comes once! So ${n} has ${k * m} divisors. Is there another good cut?`;
    }
    draw(); say.textContent = s;
  }
  function none() {
    const g = good(n), list = g.map(c => c.join(' · ')).join(', ');
    if (g.length > found[n].length) { say.textContent = vi ? 'Vẫn còn một cách cắt tốt. Bạn tìm tiếp đi.' : 'There is still a good cut. Go on looking.'; return; }
    over[n] = true; draw();
    if (!g.length) say.textContent = vi ? `Đúng! ${n} chỉ làm bằng một loại, là năm số 2. Cắt chỗ nào thì hai bên cũng quen nhau. Số này phải hỏi thẳng: 5 cộng 1 là 6 ước.` : `Right! ${n} is made of one sort only, five twos. Wherever you cut, both sides know each other. This one you must ask itself: 5 plus 1, so 6 divisors.`;
    else say.textContent = vi ? `Đúng, hết rồi. Cách cắt tốt của ${n}: ${list}. Cách nào cũng cho ${divs(n).length} ước.` : `Right, that is all. The good cuts of ${n}: ${list}. Each one gives ${divs(n).length} divisors.`;
  }
  function draw() {
    [...cuts.children].forEach((b, i) => b.setAttribute('aria-pressed', !!cut && all(n)[i][0] === cut[0]));
    picks.forEach((b, i) => { b.textContent = over[jobs[i]] ? `${jobs[i]} ✓` : String(jobs[i]); });
    const T = (x, y, s, size, c) => el('text', { x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c }, s), kids = [];
    if (!cut) kids.push(T(180, 148, String(n), 64, ink));
    else {
      const A = divs(cut[0]), B = divs(cut[1]), t = twins(cut), w = Math.min(64, 316 / B.length), h = Math.min(46, 200 / A.length), x0 = 36 + (316 - w * B.length) / 2, y0 = 36, z = w < 40 ? 17 : 20;
      B.forEach((e, j) => kids.push(T(x0 + w * (j + .5), y0 - 10, String(e), z, '#1d4ed8')));
      A.forEach((d, i) => {
        kids.push(T(x0 - 16, y0 + h * (i + .5) + 7, String(d), z, '#c2410c'));
        B.forEach((e, j) => {
          const two = t.includes(d * e);
          kids.push(el('rect', { x: (x0 + w * j).toFixed(1), y: (y0 + h * i).toFixed(1), width: w.toFixed(1), height: h.toFixed(1), fill: two ? '#f0b9a4' : '#fff', stroke: ink, 'stroke-width': two ? 2.2 : 1.2 }), T(x0 + w * (j + .5), y0 + h * (i + .5) + 7, String(d * e), z, ink));
        });
      });
    }
    svg.replaceChildren(...kids);
  }
  box.append(el('div', { class: 'row' }, ...picks), svg, say, cuts, el('div', { class: 'row' }, btn(vi ? 'Không còn cách cắt tốt nào' : 'There is no other good cut', none)));
  take(72);
});
