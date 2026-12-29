Tales.start('mill-dance', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', loads = [13, 17, 29, 41, 53, 21];
  let n = 13, m = [1, 1, 3], flip = false, next = 'swap', seen = [], done = false;
  const svg = el('svg', { viewBox: '0 0 360 300', role: 'img', 'aria-label': vi ? 'Cối xay gió đang nhảy' : 'The windmill that is dancing' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const name = q => `${q[0]}: ${q[1]} × ${q[2]}`;
  const same = ([x, y, z]) => x < y - z ? [x + 2 * z, z, y - x - z] : x < 2 * y ? [2 * y - x, y, x - y + z] : [x - 2 * y, x - y + z, y];
  const eq = (a, b) => a.every((v, i) => v === b[i]);
  function start(q) {
    n = q; m = [1, 1, (q - 1) / 4]; flip = false; next = 'swap'; seen = [m]; done = false;
    picks.forEach((b, i) => b.setAttribute('aria-pressed', loads[i] === n)); draw();
    say.textContent = vi ? `Xe ${n} viên. Cối mảnh ${name(m)} bắt đầu. Bây giờ là điệu nhanh: hai chiều của cánh đổi chỗ cho nhau.` : `The load of ${n}. The thin mill ${name(m)} begins. Now comes the quick tune: turn the sails the other way round.`;
  }
  function step(tune) {
    if (done) { say.textContent = vi ? 'Điệu này xong rồi. Bạn chọn xe khác nhé.' : 'This dance is over. Choose another load.'; return; }
    if (tune !== next) { say.textContent = vi ? 'Bạn vừa nhảy điệu ấy xong, nhảy nữa thì lại quay về chỗ cũ. Bạn đổi sang điệu kia đi.' : 'You have just come from this dance, and it would take you back. Take the other tune.'; return; }
    const old = m, w = tune === 'swap' ? [m[0], m[2], m[1]] : same(m);
    if (eq(old, w)) {
      done = true; draw();
      const [x, y, z] = m;
      say.textContent = tune === 'swap'
        ? (vi ? `Cối ${name(m)} không có bạn, vì cánh của nó là hình vuông. Gộp bốn cánh lại: ${n} = ${x * x} + ${4 * y * y}. Hai mặt sàn! ${seen.length} cối đã nhảy.` : `The mill ${name(m)} finds nobody, because its sails are squares. Push the four together: ${n} = ${x * x} + ${4 * y * y}. Two floors! ${seen.length} mills have danced.`)
        : (vi ? `Cối ${name(m)} đứng một mình trong điệu chậm: cánh rộng đúng bằng phần giữa. Vậy cả xe là một dải ${x} nhân ${x + 4 * z}, và ${n} chia được. Không có hai mặt sàn nào ở cuối đường.` : `The mill ${name(m)} is alone in the slow dance: its sail is just as wide as its middle. So the load is a strip of ${x} by ${x + 4 * z}, and ${n} can be divided. No two floors at the end of this walk.`);
      return;
    }
    if (tune === 'same' && old[0] > old[1] - old[2] && old[0] < 2 * old[1]) flip = !flip;
    m = w; seen.push(m); next = tune === 'swap' ? 'same' : 'swap'; draw();
    say.textContent = tune === 'swap'
      ? (vi ? `${name(old)} nhảy với ${name(m)}. Bây giờ là điệu chậm: tìm cối có cùng cái bóng.` : `${name(old)} dances with ${name(m)}. Now the slow tune: look for the same shadow.`)
      : (vi ? `${name(old)} và ${name(m)} có cùng một cái bóng. Bây giờ là điệu nhanh.` : `${name(old)} and ${name(m)} have the same shadow. Now the quick tune.`);
  }
  function draw() {
    const [x, y, z] = m, kids = [], u = 230 / ((n - 1) / 2 + 1), f = flip ? -1 : 1, sq = [];
    const put = (i, j, c) => sq.push(el('rect', { x: (i * u).toFixed(2), y: (j * u).toFixed(2), width: u.toFixed(2), height: u.toFixed(2), fill: c, stroke: '#3b3a36', 'stroke-width': u > 12 ? 1.2 : .8 }));
    for (let i = 0; i < x; i++) for (let j = 0; j < x; j++) put(i - x / 2, j - x / 2, '#d98a5b');
    for (let i = 0; i < y; i++) for (let j = 0; j < z; j++) {
      let a = i - x / 2 + .5, b = -x / 2 - z + j + .5;
      for (let k = 0; k < 4; k++) { put(a - .5, b - .5, '#7fa8c4'); [a, b] = [-b, a]; }
    }
    kids.push(el('g', { transform: `translate(180 136) scale(${f} 1)` }, ...sq));
    kids.push(el('text', { x: 180, y: 288, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#3b3a36' }, `${n} = ${x * x} + 4 · ${y} · ${z}`));
    svg.replaceChildren(...kids);
  }
  const picks = loads.map(q => btn(String(q), () => start(q), vi ? `Xe ${q} viên` : `The load of ${q}`));
  box.append(el('div', { class: 'row' }, ...picks), svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Điệu nhanh: xoay cánh' : 'Quick: turn the sails', () => step('swap')), btn(vi ? 'Điệu chậm: cùng bóng' : 'Slow: same shadow', () => step('same'))));
  start(13);
});
