Tales.start('four-floors', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', loads = [7, 15, 23, 43, 48, 79, 96], C = ['#d98a5b', '#7fa8c4', '#e8c25a', '#a9c48a'];
  let n = 23, floors = [], found = {}, first = true;
  const svg = el('svg', { viewBox: '0 0 360 250', role: 'img', 'aria-label': vi ? 'Các mặt sàn và số gạch còn lại' : 'The floors and the tiles that are left' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const left = () => n - floors.reduce((s, a) => s + a * a, 0), sum = f => f.map(a => a * a).join(' + ');
  function ways(m) {
    let k = 0;
    for (let a = 0; a * a <= m; a++) for (let b = 0; b <= a; b++) for (let c = 0; c <= b; c++) for (let d = 0; d <= c; d++) if (a * a + b * b + c * c + d * d === m) k++;
    return k;
  }
  function lay(a) {
    if (floors.length === 4 || a * a > left()) return;
    floors.push(a); draw();
    const r = left();
    if (r === 0) {
      const key = [...floors].sort((p, q) => q - p).join(), set = found[n] = found[n] || new Set(); set.add(key);
      const k = ways(n), empty = 4 - floors.length;
      say.textContent = (vi ? `Xong! ${n} = ${sum(floors)}` : `Done! ${n} = ${sum(floors)}`) + (empty ? (vi ? `, còn thừa ${empty} mặt sàn trống. ` : `, and ${empty === 1 ? 'one floor stays' : empty + ' floors stay'} empty. `) : '. ')
        + (k === 1 ? (vi ? 'Đó là cách duy nhất cho xe này.' : 'It is the only way for this load.') : (vi ? `Bạn đã tìm được ${set.size} trong ${k} cách.` : `You have found ${set.size} of ${k} ways.`));
    } else if (floors.length === 4) {
      say.textContent = vi ? `Đã đủ bốn mặt sàn mà còn thừa ${r} viên. Có lẽ hình vuông đầu tiên to quá. Bạn nhấc lên một sàn rồi thử lại.` : `Four floors are laid, and ${r === 1 ? 'one tile is' : r + ' tiles are'} left over. Perhaps the first square was too large. Pick up a floor and try again.`;
    } else say.textContent = vi ? `Còn ${r} viên và ${4 - floors.length} mặt sàn.` : `${r === 1 ? 'One tile' : r + ' tiles'} and ${4 - floors.length === 1 ? 'one floor' : 4 - floors.length + ' floors'} to go.`;
  }
  function start(m) {
    n = m; floors = []; draw();
    say.textContent = first ? (vi ? 'Xe có 23 viên. Hình vuông to nhất vừa được là 4 nhân 4. Bạn thử bắt đầu bằng nó xem.' : 'The load has 23 tiles. The largest square that fits is 4 by 4. Try to begin with it.') : (vi ? `Xe có ${n} viên và bốn mặt sàn.` : `The load has ${n} tiles, and there are four floors.`);
    first = false;
  }
  function draw() {
    const kids = [], U = 15, r = left(); let x = 8;
    floors.forEach((a, k) => {
      for (let i = 0; i < a; i++) for (let j = 0; j < a; j++) kids.push(el('rect', { x: x + i * U, y: 146 - (j + 1) * U, width: U, height: U, fill: C[k], stroke: INK }));
      kids.push(el('text', { x: x + a * U / 2, y: 166, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: INK }, String(a * a))); x += Math.max(a * U, 22) + 8;
    });
    for (let i = 0; i < r; i++) kids.push(el('rect', { x: 12 + (i % 28) * 12, y: 182 + Math.floor(i / 28) * 12, width: 11, height: 11, fill: '#cbbd9f', stroke: INK, 'stroke-width': 0.8 }));
    kids.push(el('text', { x: 352, y: 246, 'text-anchor': 'end', 'font-size': 18, 'font-weight': 700, fill: INK }, r ? (vi ? `còn ${r}` : `${r} left`) : ''));
    svg.replaceChildren(...kids);
    picks.forEach((b, i) => b.setAttribute('aria-pressed', loads[i] === n));
    sizes.forEach((b, i) => { b.disabled = floors.length === 4 || (i + 1) * (i + 1) > r; b.style.opacity = b.disabled ? 0.4 : 1; });
  }
  const picks = loads.map(m => btn(String(m), () => start(m), vi ? `Xe ${m} viên` : `The load of ${m}`));
  const sizes = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(a => btn(`${a}×${a}`, () => lay(a), vi ? `Lát một sàn ${a} nhân ${a}` : `Lay a floor of ${a} by ${a}`));
  box.append(el('div', { class: 'row' }, ...picks), svg, say, el('div', { class: 'row' }, ...sizes),
    el('div', { class: 'row' }, btn(vi ? 'Nhấc sàn cuối' : 'Pick up the last floor', () => { floors.pop(); draw(); say.textContent = vi ? `Còn ${left()} viên và ${4 - floors.length} mặt sàn.` : `${left()} tiles and ${4 - floors.length} floors to go.`; }), btn(vi ? 'Làm lại' : 'Start again', () => start(n))));
  start(23);
});
