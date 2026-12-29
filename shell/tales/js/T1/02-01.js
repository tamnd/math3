Tales.start('dancer-home', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', C = [180, 122], R = 96, song = 6;
  const jobs = [
    { name: vi ? 'Bốn bước' : 'Four steps', q: vi ? 'Ai về đến nhà sau đúng bốn bước?' : 'Who is home after exactly four steps?', ok: (a, d) => d === 4 },
    { name: vi ? 'Sáu bước' : 'Six steps', q: vi ? 'Ai về đến nhà sau đúng sáu bước?' : 'Who is home after exactly six steps?', ok: (a, d) => d === 6 },
    { name: vi ? 'Năm bước' : 'Five steps', q: vi ? 'Ai về đến nhà sau đúng năm bước?' : 'Who is home after exactly five steps?', ok: (a, d) => d === 5 },
    { name: vi ? 'Một nghìn bước' : 'A thousand steps', q: vi ? 'Ai đứng ở đá 9 sau một nghìn bước, nếu cứ nhảy mãi không dừng?' : 'Who stands on stone 9 after a thousand steps, if nobody bows and all go on?', far: 1, ok: a => power(a, 1000) === 9 }];
  let j = 0, a = 3, shown = 0, timer = 0;
  const power = (b, m) => { let x = 1; for (let i = 0; i < m; i++) x = x * b % 13; return x; };
  const order = b => { let k = 1, x = b; while (x !== 1) { x = x * b % 13; k++; } return k; };
  const svg = el('svg', { viewBox: '0 0 360 250', role: 'img', 'aria-label': vi ? 'Mặt số có mười hai phiến đá và đường đi của vũ công' : 'A dial with twelve stones and the way of the dancer' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const modes = jobs.map((q, i) => btn(q.name, () => { j = i; modes.forEach((m, n) => m.setAttribute('aria-pressed', n === j)); stop(); shown = 0; draw(); say.textContent = q.q; }));
  const stop = () => clearInterval(timer);
  const spot = i => [C[0] + R * Math.sin(i * Math.PI / 6), C[1] - R * Math.cos(i * Math.PI / 6)];
  function step(d) { stop(); a = (a - 1 + d + 12) % 12 + 1; shown = 0; draw(); say.textContent = vi ? `Vũ công số ${a} đứng ở đá 1 và chờ nhạc.` : `Dancer ${a} stands on stone 1 and waits for the music.`; }
  function dance() {
    stop(); const last = Math.min(order(a), song);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { shown = last; draw(); judge(); return; }
    shown = 0; draw(); timer = setInterval(() => { shown++; draw(); if (shown >= last) { stop(); judge(); } }, 420);
  }
  function judge() {
    const d = order(a), q = jobs[j], way = [...Array(Math.min(d, song) + 1).keys()].map(i => power(a, i)).join(', ');
    if (d > song) { say.textContent = vi ? `${way}. Hết bài, và số ${a} đứng ở đá 12. Đường về của số này còn dài bao nhiêu thì hôm nay chưa ai biết.` : `${way}. The song is over, and dancer ${a} stands on stone 12. Today nobody knows how long this way is.`; return; }
    let t = `${way}. ` + (vi ? `Số ${a} về nhà sau ${d} bước.` : `Dancer ${a} is home after ${d} ${d === 1 ? 'step' : 'steps'}.`);
    if (q.far) { const r = 1000 % d; t += vi ? ` 1000 bỏ các bộ ${d} còn ${r}, vậy người ấy đứng ở đá ${power(a, r)}.` : ` 1000 without the ${d}s leaves ${r}, so the dancer stands on stone ${power(a, r)}.`; }
    if (q.ok(a, d)) t += vi ? ' Đúng người cần tìm! Còn một người nữa cũng thế.' : ' That is the one! There is one more like this.';
    say.textContent = t;
  }
  function never() {
    say.textContent = j === 2 ? (vi ? 'Đúng thế. Sau mười hai bước thì ai cũng ở nhà. Người về nhà sau mỗi năm bước sẽ ở nhà ở bước 10, và ở bước 12 thì không.' : 'You are right. After twelve steps everybody is home. Somebody with a way of five would be home at step 10, and not at step 12.')
      : (vi ? 'Có đấy. Cứ thử lần lượt từng người.' : 'There is somebody. Try one after the other.');
  }
  function draw() {
    const kids = [el('circle', { cx: C[0], cy: C[1], r: R, fill: 'none', stroke: '#d8d2c2', 'stroke-width': 1.5 })];
    const t = (x, y, s, size, c) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c, 'font-weight': 700 }, String(s));
    const w = [...Array(shown + 1).keys()].map(i => power(a, i));
    for (let i = 1; i <= shown; i++) { const p = spot(w[i - 1]), q = spot(w[i]); kids.push(el('path', { d: `M${p[0]} ${p[1]} L${q[0]} ${q[1]}`, stroke: '#1d4ed8', 'stroke-width': 2.6, opacity: i === shown ? 1 : .55 })); }
    for (let i = 1; i <= 12; i++) { const [x, y] = spot(i), here = w[shown] === i; kids.push(el('circle', { cx: x, cy: y, r: here ? 17 : 14, fill: here ? '#c79a2b' : w.includes(i) ? '#ead7b6' : '#fff', stroke: '#3b3a36', 'stroke-width': here ? 2.6 : 1.4 }), t(x, y + 5, i, 15, '#3b3a36')); }
    kids.push(t(C[0], C[1] + 2, `× ${a}`, 24, '#1d4ed8'), t(C[0], C[1] + 24, (vi ? 'nhịp ' : 'beat ') + shown, 14, '#3b3a36'));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, el('div', { class: 'row' }, btn('−', () => step(-1), vi ? 'Vũ công trước' : 'The dancer before'), btn('+', () => step(1), vi ? 'Vũ công sau' : 'The next dancer'), btn(vi ? 'Cho đàn chơi' : 'Play the song', dance), btn(vi ? 'Không ai cả' : 'Nobody can', never)), el('div', { class: 'row' }, ...modes));
  modes[0].click();
});
