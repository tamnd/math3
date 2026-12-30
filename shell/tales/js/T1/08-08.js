Tales.start('three-windows', (box, lang) => {
  const { el, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', BLUE = '#2b6cb0', SAND = '#f3eee2';
  const TOP = 20, START = { 13: [4n, 1n, 3n], 61: [8n, 1n, 3n] }, FIRST = { 13: 4, 61: 8 }, BUILT = { 13: 5, 61: 13 };
  let d = 13, m, line, jam, marks = false;
  const abs = v => v < 0n ? -v : v;
  const show = v => {
    const s = String(abs(v)), short = vi ? s.length < 5 : s.length < 4;
    return (v < 0n ? '−' : '') + (short ? s : s.replace(/\B(?=(\d{3})+$)/g, vi ? '\u2009' : ','));
  };
  // a/b as a mixed number, for the moment when the wheel jams
  const mixed = (a, b) => {
    const minus = (a < 0n) !== (b < 0n) && a !== 0n; a = abs(a); b = abs(b);
    const whole = a / b, rest = a % b; let p = rest, q = b; while (q) [p, q] = [q, p % q];
    const part = rest ? `${rest / p}/${b / p}` : '';
    return (minus ? '−' : '') + (whole || !part ? show(whole) : '') + (whole && part ? ' + ' : '') + part;
  };
  const now = () => line[line.length - 1];
  const good = v => { const [x, y, k] = now(); return (x + y * BigInt(v)) % k === 0n; };
  const text = (x, y, s, c = INK, size = 16, more = {}) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': 'middle', ...more }, s);
  const svg = el('svg', { viewBox: '0 0 640 260', role: 'img', 'aria-label': vi ? 'Bánh xe có ba ô cửa sổ và một tay quay đặt được ở các số từ 1 đến 20.' : 'A wheel with three windows and a handle that can stand at the numbers from 1 to 20.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: () => { f(); draw(); } }, s);
  const start = v => { d = v; line = [START[v]]; m = FIRST[v]; jam = false; };
  const less = button(vi ? 'Tay quay bớt 1' : 'Handle down', () => { m = Math.max(1, m - 1); jam = false; });
  const more = button(vi ? 'Tay quay thêm 1' : 'Handle up', () => { m = Math.min(TOP, m + 1); jam = false; });
  const pull = button(vi ? 'Kéo' : 'Pull', () => {
    if (!good(m)) { jam = true; return; }
    const [x, y, k] = now(), M = BigInt(m), D = BigInt(d);
    line.push([(x * M + D * y) / abs(k), (x + y * M) / abs(k), (M * M - D) / k]); jam = false;
  });
  const back = button(vi ? 'Lùi một lượt' : 'One turn back', () => { if (line.length > 1) line.pop(); jam = false; });
  const again = button(vi ? 'Làm lại từ đầu' : 'Start again', () => start(d));
  const hint = button(vi ? 'Hiện các chỗ dùng được' : 'Show the good places', () => { marks = !marks; });
  const fields = [13, 61].map(v => button(vi ? `${v} thửa ruộng` : `${v} fields`, () => start(v)));
  function draw() {
    const [x, y, k] = now(), n = line.length - 1, M = BigInt(m), D = BigInt(d), won = n > 0 && k === 1n, full = String(x).length > 14;
    const lost = !Array.from({ length: TOP }, (_, i) => i + 1).some(good);
    const seen = jam ? [mixed(x * M + D * y, abs(k)), mixed(x + y * M, abs(k)), mixed(M * M - D, k)] : [show(x), show(y), show(k)];
    const names = vi ? ['cạnh lớn x', 'cạnh nhỏ y', 'độ lệch'] : ['large side x', 'small side y', 'miss'];
    const kids = [el('rect', { x: 8, y: 8, width: 624, height: 128, rx: 14, fill: SAND, stroke: INK, 'stroke-width': 2.5 })];
    [[20, 246], [274, 226], [508, 112]].forEach(([a, w], i) => {
      const hit = won && i === 2;
      kids.push(el('rect', { x: a, y: 40, width: w, height: 58, rx: 8, fill: '#fff', stroke: jam ? RED : INK, 'stroke-width': hit ? 5 : 2 }),
        text(a + w / 2, 78, seen[i], jam ? RED : BLUE, seen[i].length > 16 ? 17 : seen[i].length > 9 ? 21 : 27, { 'font-weight': 'bold' }), text(a + w / 2, 124, names[i]));
    });
    kids.push(el('line', { x1: 14, y1: 188, x2: 626, y2: 188, stroke: INK, 'stroke-width': 2 }));
    for (let v = 1; v <= TOP; v++) {
      const a = 25 + (v - 1) * 31;
      if (marks && good(v)) kids.push(el('rect', { x: a - 14, y: 157, width: 28, height: 26, rx: 6, fill: '#f6d7b0', stroke: INK, 'stroke-width': 1.5 }));
      kids.push(text(a, 176, String(v), v === m ? RED : INK, 17, v === m ? { 'font-weight': 'bold' } : {}));
    }
    kids.push(arrow(25 + (m - 1) * 31, 236, 25 + (m - 1) * 31, 196, RED, 4));
    svg.replaceChildren(...kids);
    fields.forEach((b, i) => b.setAttribute('aria-pressed', String([13, 61][i] === d)));
    hint.setAttribute('aria-pressed', String(marks));
    pull.disabled = won || full; back.disabled = n === 0; less.disabled = m === 1; more.disabled = m === TOP;
    const at = vi ? `Lượt ${n}. Ba ô: ${show(x)}; ${show(y)}; ${show(k)}. Tay quay ở số ${m}. ` : `Turn ${n}. The windows: ${show(x)}, ${show(y)} and ${show(k)}. The handle is at ${m}. `;
    let then;
    if (won) then = n <= BUILT[d] ? (vi ? `Được rồi, sau ${n} lượt! Nhanh bằng người làm ra bánh xe. Hãy thử lại với một số khác ở lượt đầu, hoặc đổi số thửa ruộng.` : `There is the 1, after ${n} turns! That is as fast as the builder of the wheel. Try again with another place at the first turn, or change the number of fields.`)
      : (vi ? `Được rồi, sau ${n} lượt! Người làm ra bánh xe cần ${BUILT[d]} lượt. Hãy làm lại, và chọn những số có bình phương gần ${d} hơn.` : `There is the 1, after ${n} turns! The builder of the wheel needed ${BUILT[d]}. Start again, and choose numbers whose square is nearer to ${d}.`);
    else if (jam) then = vi ? `Kẹt rồi: ${show(x)} + ${show(y)} · ${m} = ${show(x + y * M)} không phải bội của ${show(abs(k))}. Hãy đặt tay quay ở số khác rồi kéo lại.` : `It jams: ${show(x)} + ${show(y)} · ${m} = ${show(x + y * M)} is not a multiple of ${show(abs(k))}. Put the handle at another number and pull again.`;
    else if (full) then = vi ? 'Các ô đã đầy chữ số. Hãy lùi một lượt hoặc làm lại từ đầu.' : 'The windows are full of digits. Go one turn back, or start again.';
    else if (lost) then = vi ? `Từ 1 đến ${TOP} không còn chỗ nào dùng được, vì độ lệch lớn quá. Hãy lùi một lượt và chọn số có bình phương gần ${d} hơn.` : `No place from 1 to ${TOP} is good any more, because the miss is too large. Go one turn back and choose a number whose square is nearer to ${d}.`;
    else if (k === -1n) then = vi ? 'Thiếu một! Gần được rồi, nhưng ta cần số 1 dương. Lúc này chỗ nào cũng dùng được.' : 'One too few! That is near, but we need the 1 without a minus. At the moment every place is good.';
    else then = vi ? `Chọn m sao cho ${show(x)} + ${show(y)} · m là bội của ${show(abs(k))}, rồi kéo.` : `Choose m so that ${show(x)} + ${show(y)} · m is a multiple of ${show(abs(k))}, and pull.`;
    say.textContent = at + then;
  }
  start(13);
  box.append(svg, say, el('div', { class: 'row' }, less, more, pull), el('div', { class: 'row' }, back, again, hint), el('div', { class: 'row' }, ...fields)); draw();
});
