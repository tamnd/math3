Tales.start('name-doubts', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 190, T = 16000 / 3, L = 70, R = 350;
  const cand = [5000, 5300, 5350, 5330, 5333, T], first = [15, 150, 301, 1500, 15000, Infinity], out = [0, 0, 0, 0, 0, 0];
  const steps = [5, 10, 15, 20, 30, 50, 70, 100, 150, 200, 300, 500, 700, 1000, 1500, 2000, 3000, 5000, 7000, 10000, 15000, 20000, 30000, 50000, 100000];
  let pick = 0, si = 1, shown = 10, said = '', tries = 0;
  const big = (x, d = 0) => { const [a, b] = x.toFixed(d).split('.'); return a.replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',') + (b ? (vi ? ',' : '.') + b : ''); };
  const name = k => k === 5 ? big(5333) + '⅓' : big(cand[k]), low = n => T - 5000 / n + 5000 / (3 * n * n), high = n => T + 5000 / n + 5000 / (3 * n * n), inn = (v, n) => v >= low(n) && v <= high(n);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Mẩu nằm giữa ván và vải, với các con số' : 'The piece between the boards and the sheets, with the numbers' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), info = el('p', {});
  const nums = cand.map((_, k) => el('button', { type: 'button', onclick: () => { pick = k; said = ''; draw(); } }, name(k)));
  const slider = el('input', { type: 'range', min: 0, max: steps.length - 1, step: 1, value: si, style: 'flex:1 1 0;min-width:0;width:0', oninput: () => { si = +slider.value; draw(); }, 'aria-label': vi ? 'Số dải' : 'Number of strips' });
  const label = el('span', { style: 'min-width:7.5em' }), go = el('button', { type: 'button', onclick: attempt }, vi ? 'Thử' : 'Try');
  function attempt() {
    const n = steps[si], v = cand[pick]; shown = n; tries++;
    if (inn(v, n)) said = pick === 5 ? (vi ? `Vẫn còn trong. Thêm bao nhiêu dải thì ${name(5)} cũng ở lại, vì ván luôn thấp hơn nó một chút và vải luôn cao hơn nó một chút.` : `Still in. However many strips you take, ${name(5)} stays, because the boards always end a little below it and the sheets a little above it.`)
      : (vi ? `${name(pick)} vẫn còn chỗ. Nó cách một bức tường ${big(Math.min(v - low(n), high(n) - v), 2)}. Cần nhiều dải hơn.` : `There is still room for ${name(pick)}. The nearer wall is ${big(Math.min(v - low(n), high(n) - v), 2)} away from it. It takes more strips.`);
    else {
      const best = out[pick] ? Math.min(out[pick], n) : n, least = steps.find(s => s >= first[pick]); out[pick] = best;
      said = n === least ? (vi ? `${name(pick)} văng ra, và ra hẳn. Dùng ít dải hơn trên thanh trượt này thì không đủ.` : `${name(pick)} is out, and out for good. No smaller number on the slider would have done it.`) : (vi ? `${name(pick)} văng ra. Nhưng ít dải hơn cũng đủ. Bạn thử xem.` : `${name(pick)} is out. But fewer strips would have done it too. Try that.`);
    }
    if (out.slice(0, 5).every(Boolean) && pick !== 5) said += vi ? ` Cả năm số đã ra. Bây giờ hãy thử ${name(5)}.` : ` All five are out. Now try ${name(5)}.`;
    draw();
  }
  function draw() {
    const c = [], n = shown, lo = low(n), hi = high(n), X = v => L + (R - L) * (v - lo) / (hi - lo);
    c.push(el('rect', { x: L, y: 44, width: R - L, height: 76, fill: '#f3ead2' }), el('path', { d: `M8 88 H${W - 8}`, stroke: '#3b3a36', 'stroke-width': 2.4 }));
    for (const [x, f, s, a] of [[L - 12, '#4d7c5a', big(lo, n < 10000 ? 2 : 6), 'start'], [R, '#1d4ed8', big(hi, n < 10000 ? 2 : 6), 'end']]) c.push(el('rect', { x, y: 44, width: 12, height: 76, fill: f, stroke: '#3b3a36', 'stroke-width': 1.6 }), el('text', { x: a === 'start' ? 8 : W - 8, y: 30, 'font-size': 17, 'text-anchor': a, fill: f }, s));
    let l = +(cand[pick] < lo), r = +(cand[pick] > hi); const order = cand.map((v, k) => k).sort((a, b) => a === pick ? 1 : b === pick ? -1 : 0);
    for (const k of order) {
      const v = cand[k], on = inn(v, n), x = on ? X(v) : k === pick ? (v < lo ? 42 : R + 28) : v < lo ? 42 - 9 * l++ : R + 28 + 9 * r++;
      c.push(el('circle', { cx: x, cy: 88, r: k === pick ? 10 : 7, fill: on ? (k === pick ? '#f6d66b' : '#fffdf7') : '#fffdf7', stroke: on ? '#3b3a36' : '#c2410c', 'stroke-width': k === pick ? 3 : 2 }));
      if (k === pick) c.push(el('text', { x: Math.max(40, Math.min(W - 40, x)), y: 148, 'font-size': 17, 'text-anchor': 'middle', fill: on ? '#3b3a36' : '#c2410c' }, name(k)));
    }
    c.push(el('text', { x: W / 2, y: 178, 'font-size': 15, 'text-anchor': 'middle', fill: '#3b3a36' }, vi ? `${big(n)} dải, khoảng ngờ ${big(10000 / n, n > 10000 ? 2 : 10000 % n ? 1 : 0)}` : `${big(n)} strips, doubt ${big(10000 / n, n > 10000 ? 2 : 10000 % n ? 1 : 0)}`)); svg.replaceChildren(...c);
    nums.forEach((b, k) => { b.setAttribute('aria-pressed', k === pick); b.style.textDecoration = out[k] ? 'line-through' : ''; });
    label.textContent = vi ? `${big(steps[si])} dải` : `${big(steps[si])} strips`; slider.setAttribute('aria-valuetext', label.textContent);
    say.textContent = said || (vi ? `Bạn chọn ${name(pick)}. Đoán xem cần bao nhiêu dải thì nó phải ra, rồi bấm "Thử".` : `You chose ${name(pick)}. Guess how many strips it takes to get rid of it, and press "Try".`);
    const done = out.map((s, k) => s ? `${name(k)}: ${big(s)}` : '').filter(Boolean); info.textContent = (vi ? 'Số dải ít nhất đã dùng. ' : 'Fewest strips so far. ') + (done.length ? done.join('; ') : (vi ? 'Chưa số nào ra' : 'Nobody is out yet')) + (vi ? `. Đã thử ${tries} lần.` : `. ${tries} ${tries === 1 ? 'try' : 'tries'}.`);
  }
  box.append(svg, say, info, el('div', { class: 'row' }, ...nums), el('div', { class: 'row' }, label, slider, go)); draw();
});
