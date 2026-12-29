Tales.start('better-place', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 240, L = 512;
  const hump = [952, 962, 972, 981, 990, 999, 1007, 1014, 1020, 1024, 1026, 1024, 1020, 1014, 1007, 1000, 993];
  // each path goes from place 0 to place 512; null means that there is no path at this place
  const paths = [
    [vi ? 'Mép Đường Gãy' : 'The Broken Edge', x => x < L ? 900 + x * 100 / L : null],
    [vi ? 'Hòn Đá Sụt' : 'The Sunk Stone', x => x < L ? 900 + x * 100 / L : 960],
    [vi ? 'Mũi Kim' : 'The Needle', x => x < L ? 900 + 12 * Math.log2(L / (L - x)) : null],
    [vi ? 'Cọc 16 đến 32' : 'Pole 16 to 32', x => { const i = Math.min(15, Math.floor(x / 32)); return hump[i] + (x - 32 * i) / 32 * (hump[i + 1] - hump[i]); }]];
  let k = 0, pos = 200, flags = [], won = false, open = false;
  const f = x => paths[k][1](x), X = x => 24 + x * 372 / L, Y = h => 206 - (h - (k === 3 ? 945 : 895)) * (k === 2 ? 1.2 : k === 3 ? 2 : 1.6);
  const size = d => d >= 1 ? `${num(d, 1)} m` : d >= .01 ? `${num(d * 100, 1)} cm` : d >= .001 ? `${num(d * 1000, 1)} mm` : (vi ? 'chưa đến một mi-li-mét' : 'less than a millimetre');
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Con đường trong sương mù. Chỉ nhìn thấy những chỗ đã cắm cờ' : 'The path in the fog. Only the places with a flag can be seen' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const input = el('input', { type: 'range', min: 0, max: L, step: 1, value: pos, 'aria-label': vi ? 'Chỗ cắm cờ' : 'Place of the flag', oninput: () => { pos = Number(input.value); draw(); } });
  const button = (s, g) => el('button', { type: 'button', onclick: g }, s);
  const text = (x, y, s, size = 15, c = '#3b3a36') => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c }, s);
  function draw() {
    const c = [el('rect', { x: 0, y: 0, width: W, height: 212, fill: open ? '#f3f6f8' : '#dfe6ea' }), el('line', { x1: X(0), x2: X(L), y1: 212, y2: 212, stroke: '#3b3a36', 'stroke-width': 2 })];
    if (open) {
      let d = '';
      for (let x = 0; x < L; x += k === 2 && x >= 504 ? .125 : 4) { const y = Y(f(x)); if (y < -20) break; d += `${d ? 'L' : 'M'}${X(x).toFixed(1)} ${y.toFixed(1)}`; }
      if (k === 3) d += `L${X(L)} ${Y(f(L))}`; else if (k < 2) d += `L${X(L)} ${Y(1000)}`;
      c.push(el('path', { d, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 3 }));
      if (k < 2) c.push(el('circle', { cx: X(L), cy: Y(1000), r: 5, fill: '#fffdf7', stroke: '#1d4ed8', 'stroke-width': 2 }));
      if (k === 1) c.push(el('circle', { cx: X(L), cy: Y(960), r: 5, fill: '#1d4ed8' }));
    }
    flags.forEach(([x, h], i) => {
      const y = Math.max(34, Y(h)), last = i === flags.length - 1;
      c.push(el('line', { x1: X(x), x2: X(x), y1: 212, y2: y, stroke: '#b9c3ca', 'stroke-width': 2 }), el('line', { x1: X(x), x2: X(x), y1: y, y2: y - 24, stroke: '#8a5a2b', 'stroke-width': 3 }), el('path', { d: `M${X(x)} ${y - 24} h${x > 440 ? -15 : 15} v10 h${x > 440 ? 15 : -15} Z`, fill: last ? '#c2410c' : '#e3a79b' }));
    });
    c.push(el('path', { d: `M${X(pos)} 214 l7 12 h-14 Z`, fill: '#c2410c' }));
    svg.replaceChildren(...c); input.value = pos;
  }
  function plant() {
    if (won || open) return start(k);
    const h = f(pos);
    if (h === null) { say.textContent = vi ? 'Chỗ này không còn đường. Hòn đá cuối cùng bị mất rồi. Bạn không cắm cờ được ở đây.' : 'There is no path here. The last stone is missing. You cannot put a flag here.'; return; }
    flags.push([pos, h]);
    const n = flags.length, at = `${num(h, 2)} m`;
    if (k === 3) {
      const left = f(Math.max(0, pos - 1)), right = f(Math.min(L, pos + 1));
      if (pos === 320) { won = true; open = true; say.textContent = vi ? `${at}, lá cờ thứ ${n}. Không ai tìm được chỗ nào cao hơn. Con đường này có hai đầu và không có chỗ hẫng, nên chỗ cao nhất phải có, và bạn đã tìm ra nó.` : `${at}, flag number ${n}. Nobody finds a higher place. This path has two ends and no step, so there had to be a highest place, and you have found it.`; }
      else { const d = Math.max(left, right) - h; say.textContent = vi ? `${at}. Có tiếng gọi trong sương: bước một mét sang ${right > left ? 'phải' : 'trái'} thì cao thêm ${size(d)}!` : `${at}. Somebody calls from the fog: one metre to the ${right > left ? 'right' : 'left'} it is ${size(d)} higher!`; }
    } else {
      const x = pos === L ? (L - 1) : (pos + L) / 2, d = f(x) - h;
      say.textContent = pos === L ? (vi ? `${at}. Hòn đá cuối cùng đã sụt. Một bước trước đó còn cao hơn ${size(d)}!` : `${at}. The last stone has sunk. One step before it, it is ${size(d)} higher!`) : vi ? `${at}. Có tiếng gọi trong sương: đi nửa đoạn còn lại thì cao thêm ${size(d)}!` : `${at}. Somebody calls from the fog: half of the rest further on it is ${size(d)} higher!`;
    }
    if (n >= 10 && !won) { open = true; say.textContent += k === 3 ? (vi ? ' Đấy là lá cờ thứ mười. Sương đã tan. Có một chỗ cao nhất, chỉ là bạn chưa trúng.' : ' That was the tenth flag. The fog lifts. There is a highest place, you only did not hit it.') : (vi ? ' Đấy là lá cờ thứ mười. Sương đã tan. Ở đây không có chỗ cao nhất, nên chẳng ai thắng được.' : ' That was the tenth flag. The fog lifts. There is no highest place here, so nobody can win.'); }
    draw();
  }
  function half() { if (!open && pos < L) { pos = (pos + L) / 2; draw(); } }
  function start(i) {
    k = i; pos = 200; flags = []; won = open = false; tabs.forEach((x, j) => x.setAttribute('aria-pressed', i === j));
    say.textContent = vi ? 'Kéo thanh trượt rồi cắm cờ. Bạn có mười lá cờ.' : 'Move the slider and plant the flag. You have ten flags.'; draw();
  }
  const tabs = paths.map(([s], i) => button(s, () => start(i)));
  box.append(el('div', { class: 'row' }, ...tabs), svg, input, say, el('div', { class: 'row' }, button(vi ? 'Cắm cờ' : 'Plant the flag', plant), button(vi ? 'Đi nửa đoạn còn lại' : 'Go half of the rest', half), button(vi ? 'Làm lại' : 'Again', () => start(k))));
  start(3);
});
