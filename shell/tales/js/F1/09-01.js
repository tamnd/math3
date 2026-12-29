Tales.start('bell-and-bag', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', GOLD = '#d9a441', RED = '#c0392b';
  const BAGS = [6, 10, 7, 23], MAX = 30;
  let bag = 6, houses = 6;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Bốn phố với các bưu kiện, và cái chuông sau mỗi phố' : 'Four streets with parcels, and the bell after each street' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), bags = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (t, f, on) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t);
  const rings = s => (s * houses) % bag === 0;
  function draw() {
    const kids = [el('rect', { width: 420, height: 236, fill: '#e9e2d2' })], w = Math.min(32, 300 / houses);
    for (let s = 0; s < 4; s++) {
      const y = 40 + s * 46, on = rings(s + 1);
      kids.push(el('line', { x1: 20, y1: y + 20, x2: 330, y2: y + 20, stroke: INK, 'stroke-width': 2 }));
      for (let h = 0; h < houses; h++) kids.push(el('rect', { x: 22 + h * w, y, width: w * .82, height: 18, rx: 1.5, fill: Math.floor((s * houses + h) / bag) % 2 ? '#a9c8e8' : '#d9b27c', stroke: INK, 'stroke-width': houses > 16 ? .8 : 1.3 }));
      kids.push(el('rect', { x: 24 + houses * w, y: y - 4, width: 7, height: 24, fill: RED, stroke: INK, 'stroke-width': 1 }));
      kids.push(el('g', { transform: `translate(372 ${y + 8}) scale(.7)`, opacity: on ? 1 : .35 }, el('path', { d: 'M-15 12 Q-11 6 -10 -6 Q-8 -18 0 -18 Q8 -18 10 -6 Q11 6 15 12 Z', fill: GOLD, stroke: INK, 'stroke-width': 2 }), el('circle', { cy: 15, r: 4.4, fill: INK }), ...(on ? [el('path', { d: 'M-24 -10 q-7 10 0 20 M24 -10 q7 10 0 20 M-33 -16 q-10 16 0 32 M33 -16 q10 16 0 32', fill: 'none', stroke: RED, 'stroke-width': 2.6 })] : [])));
    }
    svg.replaceChildren(...kids);
    task.textContent = vi ? `Bao đựng ${bag} bưu kiện. Mỗi phố có ${houses} nhà. Chuông phải reo sau phố 4, mà không reo sau phố 1.` : `A bag takes ${bag} parcels. Each street has ${houses} houses. The bell shall ring after street 4, and not after street 1.`;
    bags.replaceChildren(el('span', {}, vi ? 'Bao đựng:' : 'Bag for:'), ...BAGS.map(n => btn(String(n), () => { bag = n; draw(); tell(); }, n === bag)));
    tools.replaceChildren(btn(vi ? 'Bớt một nhà' : 'One house fewer', () => { houses = Math.max(1, houses - 1); draw(); tell(); }), btn(vi ? 'Thêm một nhà' : 'One house more', () => { houses = Math.min(MAX, houses + 1); draw(); tell(); }), btn(vi ? 'Không làm được' : 'It cannot be done', no));
  }
  function tell() {
    const on = [1, 2, 3, 4].filter(rings), rest = (4 * houses) % bag;
    if (on.includes(4) && !on.includes(1)) { say.textContent = vi ? `Được rồi. ${4 * houses} bưu kiện làm đầy ${4 * houses / bag} bao, mà ${houses} thì không. Cái bao đã tách ra: một phần của nó nằm trong số 4, phần kia nằm trong ${houses}.` : `Done. ${4 * houses} parcels fill ${4 * houses / bag} bags, and ${houses} do not. The bag has split up: one part of it is in the 4, and the other part is in ${houses}.`; return; }
    if (on.includes(1)) { say.textContent = vi ? `Chuông reo sau phố nào cũng được, kể cả phố 1. ${houses} là bội của ${bag}.` : `The bell rings after each street, after the first one too. ${houses} is a multiple of ${bag}.`; return; }
    say.textContent = vi ? `Sau phố 4 còn ${rest} bưu kiện nằm trong một bao chưa đầy. Chuông im.` : `After street 4 there are ${rest} parcels in a bag that is not full. The bell is still.`;
  }
  // 7 and 23 are prime and do not divide 4, so 4 streets ring only if 1 street does.
  function no() {
    const h = Array.from({ length: MAX }, (_, i) => i + 1).find(n => (4 * n) % bag === 0 && n % bag);
    say.textContent = h ? (vi ? `Với bao ${bag} thì có cách. Hãy tìm một số nhà mà ${bag} không chia hết, nhưng chia hết bốn lần số ấy.` : `With the bag for ${bag} there is a way. Look for a number of houses into which ${bag} does not go, while it goes into four times as many.`) : (vi ? `Đúng, dù phố dài đến đâu. ${bag} là số nguyên tố và không chia hết 4. Nếu nó chia hết bốn lần số nhà thì nó phải chia hết số nhà, và chuông đã reo sau phố 1.` : `Right, however long the streets are. ${bag} is prime and does not go into 4. If it goes into four times the houses, it goes into the houses, and the bell has rung after street 1 already.`);
  }
  box.append(task, bags, svg, say, tools);
  draw(); say.textContent = vi ? 'Mỗi màu là một bao. Hãy đổi số nhà và lắng nghe.' : 'Each colour is one bag. Change the number of houses and listen.';
});
