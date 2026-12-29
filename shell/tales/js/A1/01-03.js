Tales.start('lamps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 196, full = 9;
  const names = vi ? { r: 'Đỏ', g: 'Xanh lá', y: 'Vàng', b: 'Xanh lam' } : { r: 'Red', g: 'Green', y: 'Yellow', b: 'Blue' };
  const arrows = { r: [1, 0, 0], g: [0, 1, 0], y: [1, 1, 0], b: [0, 0, 1] };
  const jobs = [
    { name: vi ? 'Màu cam' : 'Orange', goal: [6, 2, 0], bench: ['r', 'g', 'y'], ask: vi ? 'Khu vườn muốn màu cam.' : 'The garden wants orange.' },
    { name: vi ? 'Đèn đỏ hết dầu' : 'The red lamp is empty', goal: [3, 6, 0], bench: ['r', 'g', 'y'], out: 'r', ask: vi ? 'Đèn đỏ đã hết dầu. Khu vườn muốn màu quả táo non.' : 'The red lamp has no oil. The garden wants the green of a young apple.' },
    { name: vi ? 'Màu tím' : 'Violet', goal: [5, 0, 9], bench: ['r', 'g', 'y'], ask: vi ? 'Khu vườn muốn màu tím.' : 'The garden wants violet.' },
    { name: vi ? 'Màu trắng' : 'White', goal: [9, 9, 9], bench: ['r', 'g', 'b'], ask: vi ? 'Chiếc tách của Clara đứng trên ghế. Khu vườn muốn màu trắng.' : 'Clara\'s cup stands on the bench. The garden wants white.' }];
  let j = 0, open = {}, tries = 0, bench = [], known = false;
  const mix = () => [0, 1, 2].map(i => bench.reduce((s, l) => s + (open[l] || 0) * arrows[l][i], 0));
  const code = v => 'rgb(' + v.map(c => { const x = Math.min(1, c / full); return Math.round(255 * (x <= .0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - .055)); }).join(',') + ')';
  const list = v => `(${v.join(', ')})`;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Tấm vải có hai nửa: bên trái là màu của bạn, bên phải là màu khu vườn muốn' : 'The sheet with two halves: on the left your colour, on the right the colour that the garden wants' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  const show = el('button', { type: 'button', onclick: () => ask() }, vi ? 'Cho khu vườn xem' : 'Show it to the garden');
  const never = el('button', { type: 'button', onclick: () => refuse() }, vi ? 'Không thể làm được' : 'It cannot be done');
  const mine = () => vi ? `Màu của bạn: ${list(mix())}.` : `Your colour: ${list(mix())}.`;
  const wish = () => vi ? `Màu khu vườn muốn: ${list(jobs[j].goal)}.` : `The garden wants ${list(jobs[j].goal)}.`;
  function reset() { const q = jobs[j]; bench = [...q.bench]; open = {}; tries = 0; known = false; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); lamps(); draw(); say.textContent = `${q.ask} ${mine()}`; }
  function lamps() {
    rows.replaceChildren(...bench.map(l => {
      const count = el('span', {}, String(open[l] || 0)), dead = jobs[j].out === l;
      const input = el('input', { type: 'range', name: l, min: 0, max: 10, step: 1, value: open[l] || 0, 'aria-label': vi ? `Số lá chớp mở của đèn ${names[l].toLowerCase()}` : `Open slats of the ${names[l].toLowerCase()} lamp`, oninput: e => { open[l] = +e.target.value; count.textContent = e.target.value; draw(); say.textContent = known ? `${mine()} ${wish()}` : mine(); } });
      input.disabled = dead;
      const label = el('span', {}, names[l]); label.style.minWidth = '5em'; count.style.minWidth = '1.6em';
      return el('div', { class: 'row' }, label, input, count);
    }));
  }
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#26304a' }), el('rect', { x: 50, y: 22, width: 160, height: 122, fill: code(mix()) }), el('rect', { x: 210, y: 22, width: 160, height: 122, fill: code(jobs[j].goal) })];
    for (const x of [50, 370]) kids.push(el('line', { x1: x, x2: x, y1: 12, y2: 152, stroke: '#b08a5b', 'stroke-width': 7, 'stroke-linecap': 'round' }));
    const t = (x, s) => el('text', { x, y: 178, 'font-size': 17, 'text-anchor': 'middle', fill: '#fffdf7' }, s);
    kids.push(t(130, vi ? 'Của bạn' : 'Yours'), t(290, vi ? 'Của khu vườn' : 'The garden\'s'));
    svg.replaceChildren(...kids);
  }
  function ask() {
    tries++; known = true;
    const m = mix(), q = jobs[j].goal, d = m.map((c, i) => c - q[i]);
    if (d.every(c => c === 0)) { say.textContent = vi ? `Ngọn đèn gật đầu. ${list(m)} là đúng. Số lần thử: ${tries}.` : `The lamp nods. ${list(m)} is right. Tries: ${tries}.`; return; }
    const word = vi ? ['đỏ', 'xanh lá', 'xanh lam'] : ['red', 'green', 'blue'];
    const parts = d.map((c, i) => c && (vi ? `${c > 0 ? 'thừa' : 'thiếu'} ${Math.abs(c)} phần ${word[i]}` : `${Math.abs(c)} too ${c > 0 ? 'much' : 'little'} in ${word[i]}`)).filter(Boolean).join(', ');
    say.textContent = vi ? `Không gật. ${mine()} ${wish()} Như vậy là ${parts}.` : `No nod. ${mine()} ${wish()} That is ${parts}.`;
  }
  function refuse() {
    if (jobs[j].goal[2] && !bench.includes('b')) {
      bench = ['r', 'g', 'b']; open = {}; known = true; lamps(); draw();
      say.textContent = vi ? `Đúng thế. Số thứ ba của mỗi ngọn đèn trên ghế đều là 0, nên tổng nào cũng có số thứ ba là 0. Bây giờ chiếc tách của Clara thay cho đèn vàng. ${wish()}` : `You are right. The third number of each lamp on the bench is 0, so the third number of each sum is 0. Now Clara's cup takes the place of the yellow lamp. ${wish()}`;
    } else say.textContent = vi ? 'Làm được đấy. Hãy thử thêm.' : 'It can be done. Try again.';
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, show, never), el('div', { class: 'row' }, ...modes)); reset();
});
