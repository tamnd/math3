Tales.start('plus-minus', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', ink = '#3b3a36', gold = '#c8992b', green = '#4d7c4a', red = '#c1440e', soft = '#b9b2a4';
  const divs = n => { const r = []; for (let d = 1; d <= n; d++) if (n % d === 0) r.push(d); return r; };
  const mu = n => { let s = 1; for (let p = 2; p <= n; p++) if (n % p === 0) { n /= p; if (n % p === 0) return 0; s = -s; } return s; };
  const num = n => String(n).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',');
  const W = s => s > 0 ? (vi ? 'cộng' : 'plus') : s < 0 ? (vi ? 'trừ' : 'minus') : (vi ? 'không gì cả' : 'nothing');
  let n = 4, sg = {}, help = false;
  const svg = el('svg', { viewBox: '0 0 360 262', role: 'img', 'aria-label': vi ? 'Các trang của quyển sổ đỏ, dấu của chúng và những ô còn lại' : 'The pages of the red book, their signs and the boxes that are left' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rowP = el('div', { class: 'row' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const nums = [4, 6, 8, 12, 30].map(m => btn(String(m), () => { n = m; fresh(); }, vi ? `Số ${m}` : `Number ${m}`));
  const left = e => divs(n).reduce((a, p) => a + (p % e === 0 ? sg[p] : 0), 0);
  function fresh() { sg = {}; divs(n).forEach(p => { sg[p] = 0; }); help = false; tell(); }
  function clerk() { divs(n).forEach(p => { sg[p] = mu(n / p); }); help = true; tell(); }
  function tell() {
    nums.forEach((q, i) => q.setAttribute('aria-pressed', [4, 6, 8, 12, 30][i] === n));
    const D = divs(n), bad = D.filter(e => left(e) !== (e === n ? 1 : 0)), used = D.some(p => sg[p]);
    rowP.replaceChildren(el('span', {}, vi ? 'Đổi dấu của trang: ' : 'Turn the sign of page: '), ...D.slice().reverse().map(p => btn(String(p), () => { sg[p] = sg[p] === 0 ? 1 : sg[p] === 1 ? -1 : 0; help = false; tell(); }, vi ? `Trang ${p}: ${W(sg[p])}` : `Page ${p}: ${W(sg[p])}`)));
    let t;
    if (!used) t = vi ? `Mọi trang đều chưa có dấu. Bạn cho trang ${n} dấu cộng trước đi.` : `No page has a sign yet. Give page ${n} a plus first.`;
    else if (!bad.length) {
      const sum = D.slice().reverse().filter(p => sg[p]).map((p, i) => (i ? (sg[p] > 0 ? ' + ' : ' − ') : '') + num(2 ** p)).join(''), v = D.reduce((a, p) => a + sg[p] * 2 ** p, 0);
      t = vi ? `Chỉ còn ô ${n}. Phần riêng của ${n} là ${sum} = ${num(v)}. ` : `Only the box of ${n} is left. The own amount of ${n} is ${sum} = ${num(v)}. `;
      t += help ? (vi ? 'Đó là các dấu của ông thư ký thứ sáu.' : 'These are the signs of the sixth clerk.') : (vi ? 'Ông thư ký thứ sáu cũng cho đúng các dấu ấy.' : 'The sixth clerk gives the same signs.');
    } else {
      const e = bad[bad.length - 1], v = left(e);
      t = e === n ? (vi ? `Ô ${n} phải còn đúng 1, mà bây giờ là ${v}.` : `The box of ${n} must keep 1, and now it shows ${v}.`)
        : v > 0 ? (vi ? `Phần của ${e} vẫn còn ở trong. Lấy ra đi.` : `The amount of ${e} is still in there. Take it out.`)
          : (vi ? `Phần của ${e} bị lấy ra quá tay. Trả lại bớt đi.` : `The amount of ${e} was taken out too often. Give some back.`);
    }
    draw(D); say.textContent = t;
  }
  function draw(D) {
    const T = (x, y, t, size, c = ink) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c }, String(t));
    const w = Math.min(38, 256 / D.length), h = 25, x0 = 88, kids = [];
    D.slice().reverse().forEach((p, r) => {
      const y = 10 + r * h, s = sg[p], c = s > 0 ? green : s < 0 ? red : soft;
      kids.push(el('circle', { cx: 24, cy: y + 10, r: 9.5, fill: '#fffdf6', stroke: c, 'stroke-width': 2.4 }));
      if (s) kids.push(el('path', { d: `M19 ${y + 10} H29${s > 0 ? ` M24 ${y + 5} V${y + 15}` : ''}`, stroke: c, 'stroke-width': 2.8 }));
      kids.push(T(58, y + 16, p, 17));
      D.forEach((e, i) => { if (p % e === 0) kids.push(el('rect', { x: x0 + i * w + 2, y, width: w - 4, height: 20, rx: 4, fill: s > 0 ? '#d5e6cd' : s < 0 ? '#f3cdb9' : '#ece5d6', stroke: c, 'stroke-width': 1.4 })); });
    });
    const y = 10 + D.length * h + 4;
    kids.push(el('path', { d: `M12 ${y} H348`, stroke: ink, 'stroke-width': 1.6 }));
    D.forEach((e, i) => {
      const v = left(e), ok = v === (e === n ? 1 : 0), x = x0 + i * w;
      kids.push(el('rect', { x: x + 2, y: y + 6, width: w - 4, height: 26, rx: 4, fill: ok ? '#fff3cf' : '#fffdf6', stroke: ok ? gold : ink, 'stroke-width': ok ? 2.6 : 1.2 }), T(x + w / 2, y + 25, v < 0 ? `−${-v}` : v, 16), T(x + w / 2, y + 46, e, 13, '#8d8571'));
    });
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, el('div', { class: 'row' }, el('span', {}, vi ? 'Số: ' : 'Number: '), ...nums), rowP,
    el('div', { class: 'row' }, btn(vi ? 'Bỏ hết dấu' : 'Clear the signs', fresh), btn(vi ? 'Hỏi quầy thứ sáu' : 'Ask the sixth counter', clerk)));
  fresh();
});
