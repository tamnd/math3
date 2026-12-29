Tales.start('brass-wheels', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 360, H = 250;
  const jobs = [{ p: 7, c: 2, last: 3 }, { p: 5, c: 6, last: 0 }, { p: 3, c: 7, last: 0 }, { p: 7, c: 7, last: 0 }, { p: 2, c: 5, last: 0 }];
  let j = 0, w = [0, 0, 0, 0], turns = 0, open = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': vi ? 'Cái rương với bốn bánh xe, và bên dưới là số ấy nhân với chính nó' : 'The chest with four wheels, and below them the number times itself' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const modes = jobs.map((q, i) => btn(vi ? `Đếm theo ${q.p}: ra ${q.c}` : `By ${q.p}s: ${q.c}`, () => { j = i; reset(); }));
  const digits = (x, p) => [3, 2, 1, 0].map(i => Math.floor(x / p ** i) % p), value = () => w.reduce((s, d) => s * jobs[j].p + d, 0);
  const good = x => { const { p, c } = jobs[j]; let k = 0; while (k < 4 && (x * x - c) % p ** (k + 1) === 0) k++; return k; };
  const best = () => { const { p } = jobs[j]; let b = 0; for (let x = 0; x < p ** 4; x++) b = Math.max(b, good(x)); return b; };
  function reset() {
    const { p, c, last } = jobs[j]; w = [0, 0, 0, last]; turns = 0; open = false; modes.forEach((m, i) => m.setAttribute('aria-pressed', i === j)); draw();
    say.textContent = vi ? `Rương này đếm theo số ${p}. Số của nó nhân với chính nó phải ra ${c}, tức là hàng dưới phải thành ${digits(c, p).join(' ')}. Hãy chạm vào bánh xe, bắt đầu từ bên phải.`
      : `This chest counts by ${p}s. Its number times itself must be ${c}, so the lower row must become ${digits(c, p).join(' ')}. Tap on a wheel, and begin on the right.`;
  }
  function turn(i) {
    const { p, c } = jobs[j]; if (open) return;
    const before = good(value()); w[i] = (w[i] + 1) % p; turns++; const x = value(), k = good(x); draw();
    if (k === 4) {
      open = true; draw(); const y = p ** 4 - x;
      say.textContent = vi ? `Rương mở, sau ${turns} lần vặn! Số ấy là ${x}, và ${x} × ${x} = ${x * x}. Còn một số nữa cũng mở được, bắt đầu bằng ${y % p} ở bên phải.` : `It opens, after ${turns} turns! The number is ${x}, and ${x} × ${x} = ${x * x}. One more number opens it, and it has ${y % p} on the right.`; return;
    }
    const sq = vi ? `Số ${x}, nhân với chính nó là ${x * x}. ` : `Number ${x}, times itself ${x * x}. `;
    say.textContent = sq + (k > before ? (vi ? `${k} bánh bên phải đã đúng. Đừng vặn chúng nữa, sang bánh tiếp theo.` : `${k === 1 ? 'The wheel on the right is' : `The ${k} wheels on the right are`} right. Leave ${k === 1 ? 'it' : 'them'} alone and go on to the next one.`)
      : 3 - i < before ? (vi ? 'Bánh ấy đang đúng mà. Vặn nó thì mọi thứ bên trái cũng hỏng theo.' : 'That wheel was right. If you turn it, all that you have found on the left is lost too.')
        : 3 - i > before ? (vi ? 'Bánh ở bên phải nó còn chưa đúng. Hãy làm bánh ấy trước.' : 'A wheel to the right of it is not right yet. Do that one first.')
          : (vi ? `Chưa đúng. Chỗ này còn dư ${digits(x * x % p ** 4, p)[3 - before]}, mà phải là ${digits(c, p)[3 - before]}.` : `Not yet. This place shows ${digits(x * x % p ** 4, p)[3 - before]}, and it must be ${digits(c, p)[3 - before]}.`));
  }
  function never() {
    const { p, c } = jobs[j], b = best();
    if (b === 4) { say.textContent = vi ? 'Rương này mở được. Với bánh xe bên phải đã đúng, bánh nào cũng có đúng một chỗ vừa.' : 'This one can be opened. When the last wheel is right, each other wheel has exactly one place that fits.'; return; }
    say.textContent = p === 2 ? (vi ? `Đúng thế. Hai bánh bên phải thì được, bánh thứ ba thì không. Số lẻ nào nhân với chính nó cũng dư 1 khi chia cho 8, mà ${c} thì không. Ở hàng này bánh xe có vặn cũng chẳng dời đi đâu, vì hai lần của số nào cũng là chẵn.`
      : `You are right. Two wheels can be right, and the third cannot. An odd number times itself always leaves 1 with eights, and ${c} does not. Turning does not help here, because two times each number is even.`)
      : (vi ? `Đúng thế. Bánh bên phải phải là 0. Khi ấy số này là bội của ${p}, bình phương của nó là bội của ${p * p}, nên bánh thứ hai lúc nào cũng ra 0. Nó phải là 1.` : `You are right. The wheel on the right must be 0. Then the number is a multiple of ${p}, its square is a multiple of ${p * p}, and the next place always shows 0. It must be 1.`);
  }
  function draw() {
    const { p, c } = jobs[j], x = value(), k = good(x), low = digits(x * x % p ** 4, p), want = digits(c, p), kids = [];
    const t = (tx, y, s, size, col, wt) => el('text', { x: tx, y, 'font-size': size, 'text-anchor': 'middle', fill: col, 'font-weight': wt || 400 }, String(s));
    kids.push(el('rect', { x: 6, y: 6, width: 348, height: 238, rx: 10, fill: '#7a5636', stroke: '#3b3a36', 'stroke-width': 2 }), el('rect', { x: 22, y: 18, width: 316, height: 112, rx: 8, fill: open ? '#4d7c5a' : '#6d6a62', stroke: '#3b3a36' }));
    for (let i = 0; i < 4; i++) {
      const X = 34 + i * 75, m = X + 33, ok = 3 - i < k, a = vi ? `Bánh xe ${i + 1}, đang ở số ${w[i]}` : `Wheel ${i + 1}, on ${w[i]}`;
      kids.push(el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-label': a, onclick: () => turn(i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(i); svg.querySelectorAll('g')[i].focus(); } } },
        el('rect', { x: X, y: 26, width: 66, height: 96, rx: 10, fill: '#d9a92e', stroke: ok ? '#a8dcb0' : '#3b3a36', 'stroke-width': ok ? 5 : 2 }), el('line', { x1: X + 4, y1: 50, x2: X + 62, y2: 50, stroke: '#8a6a20' }), el('line', { x1: X + 4, y1: 98, x2: X + 62, y2: 98, stroke: '#8a6a20' }),
        t(m, 45, (w[i] + 1) % p, 17, '#7a5c12'), t(m, 89, w[i], 42, '#3b3a36', 700), t(m, 115, (w[i] + p - 1) % p, 17, '#7a5c12')));
      kids.push(el('rect', { x: X, y: 144, width: 66, height: 44, rx: 6, fill: ok ? '#d5e6d3' : '#fffdf7', stroke: ok ? '#2f6b3a' : '#3b3a36', 'stroke-width': ok ? 3 : 1.6 }), t(m, 176, low[i], 28, ok ? '#2f6b3a' : '#3b3a36', 700), t(m, 222, want[i], 24, '#f3e3b8', 700));
    }
    kids.push(el('line', { x1: 34, y1: 198, x2: 325, y2: 198, stroke: '#f3e3b8', 'stroke-width': 1.4 }));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, el('div', { class: 'row' }, btn(vi ? 'Không bao giờ mở' : 'It will never open', never), btn(vi ? 'Làm lại' : 'Start again', reset)), el('div', { class: 'row' }, ...modes)); reset();
});
