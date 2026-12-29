Tales.start('shadow', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 460, H = 300, X = 230, Y = 98, R = 160;
  const rad = d => d * Math.PI / 180, pull = 500, others = 450, need = 600;
  const jobs = [
    { name: vi ? 'Kéo xe ra' : 'Get the cart out', ask: vi ? `Oliver góp 250, Alice góp 200. Chiếc xe cần ${need}. Bác Ivo phải đi đến đâu? Càng ít bước càng tốt.` : `Oliver adds 250 and Alice adds 200. The cart needs ${need}. How far must Ivo walk? The fewer steps, the better.` },
    { name: vi ? 'Đúng một nửa' : 'Exactly half', ask: vi ? 'Tìm chỗ mà đúng một nửa sức kéo của bác Ivo đi dọc theo con đường.' : 'Find the place where exactly half of Ivo\'s pull goes along the road.' },
    { name: vi ? 'Giữ xe lại' : 'Hold it back', ask: vi ? 'Chiếc xe đã ra khỏi rãnh và muốn lăn tới với 300 newton. Oliver và Alice đã buông dây. Hãy để bác Ivo giữ nó đứng yên.' : 'The cart is out and wants to roll forwards with 300 newtons. Oliver and Alice have let go. Let Ivo hold it still.' }];
  let j = 0, deg = 90, done = false;
  const along = () => pull * Math.cos(rad(deg)), whole = x => num(Math.round(x) || 0, 0);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Con đường nhìn từ trên xuống, với bức tường trắng ở trên và bờ cỏ ở dưới' : 'The road from above, with the white wall at the top and the bank at the bottom' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slider = el('input', { type: 'range', name: 'ivo', min: 0, max: 180, step: 1, value: 90, 'aria-label': vi ? 'Góc giữa sợi dây của Ivo và con đường, tính bằng độ' : 'Angle between the rope of Ivo and the road, in degrees', oninput: e => { deg = +e.target.value; done = false; draw(); tell(); } });
  slider.style.direction = 'rtl'; slider.style.flex = '1';
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  const go = el('button', { type: 'button', onclick: () => heave() }, vi ? 'Kéo!' : 'Pull!');
  const tell = () => { say.textContent = vi ? `Góc ${deg} độ. Bóng của sợi dây dài ${num(10 * Math.cos(rad(deg)), 1)} bước, và ${whole(along())} trong ${pull} newton đi dọc theo con đường.` : `Angle ${deg} degrees. The shadow of the rope is ${num(10 * Math.cos(rad(deg)), 1)} paces long, and ${whole(along())} of the ${pull} newtons go along the road.`; };
  function reset() { deg = 90; slider.value = 90; done = false; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); draw(); say.textContent = jobs[j].ask; }
  function draw() {
    const x = X + R * Math.cos(rad(deg)), y = Y + R * Math.sin(rad(deg)), cx = X;
    const L = (a, b, c, d, s, w, dash) => el('line', { x1: a, y1: b, x2: c, y2: d, stroke: s, 'stroke-width': w, 'stroke-linecap': 'round', ...(dash ? { 'stroke-dasharray': dash } : {}) });
    const kids = [el('rect', { width: W, height: H, fill: '#c9ae8a' }), el('rect', { width: W, height: 70, fill: '#f6f3ea' }), el('rect', { y: 126, width: W, height: H - 126, fill: '#b9cf9f' }), L(0, 70, W, 70, '#d8d2c2', 4)];
    if (!done) kids.push(L(0, 88, W, 88, '#a88c67', 4), L(0, 112, W, 112, '#a88c67', 4));
    kids.push(el('path', { d: `M${X - R} ${Y} A${R} ${R} 0 0 0 ${X + R} ${Y}`, fill: 'none', stroke: '#fffdf7', 'stroke-width': 3, 'stroke-dasharray': '4 7' }));
    kids.push(el('rect', { x: cx - 60, y: Y - 20, width: 60, height: 40, fill: '#a87c4c', stroke: '#3b3a36', 'stroke-width': 1.6 }));
    kids.push(L(cx, 50, x, 50, Math.cos(rad(deg)) < -.001 ? '#c2410c' : '#7d7a72', 10), L(x, 58, x, y, '#3b3a36', 1.4, '4 6'), L(cx, Y, x, y, '#3b3a36', 3.4));
    kids.push(el('circle', { cx, cy: Y, r: 5, fill: '#fffdf7', stroke: '#3b3a36', 'stroke-width': 2.4 }), el('circle', { cx: x, cy: y, r: 15, fill: '#4d7c5a', stroke: '#3b3a36', 'stroke-width': 1.6 }), el('circle', { cx: x, cy: y, r: 8, fill: '#3a2a20' }));
    kids.push(el('text', { x: X + (Math.cos(rad(deg)) < 0 ? -1 : 1) * 12, y: 34, 'font-size': 18, 'text-anchor': Math.cos(rad(deg)) < 0 ? 'end' : 'start', fill: '#3b3a36' }, whole(along())));
    kids.push(Tales.arrow(392, Y, 444, Y, '#3b3a36', 2.6));
    svg.replaceChildren(...kids);
  }
  function heave() {
    const f = along();
    if (j === 0) {
      const sum = others + f, steps = num(10 * rad(90 - deg), 1); done = sum >= need; draw();
      if (!done) say.textContent = vi ? `250 + 200 ${f < 0 ? '−' : '+'} ${whole(Math.abs(f))} = ${whole(sum)}. Còn thiếu ${whole(need - sum)}. Chiếc xe im lặng.` : `250 + 200 ${f < 0 ? '−' : '+'} ${whole(Math.abs(f))} = ${whole(sum)}. That is ${whole(need - sum)} too little. The cart says nothing.`;
      else say.textContent = (vi ? `250 + 200 + ${whole(f)} = ${whole(sum)}. Chiếc xe chép miệng một cái và nhảy lên. Bác Ivo đã đi ${steps} bước. ` : `250 + 200 + ${whole(f)} = ${whole(sum)}. The cart smacks its lips and comes out. Ivo walked ${steps} paces. `) + (deg >= 72 ? (vi ? 'Ít hơn thế thì không được.' : 'Fewer would not be enough.') : (vi ? 'Đi ít hơn có được không?' : 'Would fewer do?'));
    } else if (j === 1) {
      done = deg === 60; draw();
      if (done) say.textContent = vi ? 'Đúng 250, ở góc 60 độ. Từ chỗ kéo thẳng, phải lệch đến hai phần ba góc vuông mới mất một nửa sức kéo.' : 'Exactly 250, at 60 degrees. From straight ahead one may swing by two thirds of a right angle before half of the pull is lost.';
      else say.textContent = vi ? `${whole(f)}. Một nửa của ${pull} là 250.` : `${whole(f)}. Half of ${pull} is 250.`;
    } else {
      const left = 300 + f; done = Math.abs(left) < 5; draw();
      if (done) say.textContent = vi ? 'Nó đứng yên. Bóng của sợi dây chỉ về phía sau, nên con số là số âm, và ở đây ta cần đúng một số âm.' : 'It stands still. The shadow points backwards, so the number is negative, and a negative number is what one needs here.';
      else say.textContent = left > 0 ? (vi ? `300 ${f < 0 ? '−' : '+'} ${whole(Math.abs(f))} = ${whole(left)}. Nó vẫn lăn tới.` : `300 ${f < 0 ? '−' : '+'} ${whole(Math.abs(f))} = ${whole(left)}. It still rolls forwards.`) : (vi ? `300 − ${whole(-f)} = −${whole(-left)}. Bây giờ nó lăn lùi xuống dốc.` : `300 − ${whole(-f)} = −${whole(-left)}. Now it rolls back down the hill.`);
    }
  }
  box.append(svg, say, el('div', { class: 'row' }, slider, go), el('div', { class: 'row' }, ...modes)); reset();
});
