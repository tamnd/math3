Tales.start('dark-post', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', GREEN = '#4d7c5a', RED = '#c2410c';
  let a = [1, 2, 3, 4], pick = -1, found = [], n = 4, nights = 0, none = 0;
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), shelf = el('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px' });
  const list = el('div', { style: 'display:grid;grid-template-columns:repeat(9,1fr);gap:4px;margin:8px 0' });
  const right = p => p.filter((v, i) => v === i + 1).length;
  function draw() {
    shelf.replaceChildren(...a.map((v, i) => {
      const ok = v === i + 1, b = el('button', { type: 'button', 'aria-pressed': String(pick === i), 'aria-label': vi ? `phong bì ${i + 1}, thư ${v}` : `envelope ${i + 1}, letter ${v}`, onclick: () => tap(i) });
      b.style.cssText = `padding:4px;line-height:1.2;background:${pick === i ? '#ffe58a' : '#fffdf7'};border-width:${pick === i ? 3 : 1.5}px`;
      const s = el('svg', { viewBox: '0 0 70 74', width: '100%', 'aria-hidden': 'true' });
      const t = (x, y, size, c, w) => { const e = el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c, 'font-family': 'Georgia, serif' }); e.textContent = w; return e; };
      s.append(el('rect', { x: 17, y: 3, width: 36, height: 44, fill: ok ? '#cfe3d2' : '#fff', stroke: ok ? GREEN : '#333', 'stroke-width': 1.6 }), t(35, 28, 24, ok ? GREEN : RED, v), el('path', { d: 'M3 34 L35 52 L67 34 V71 H3 Z', fill: '#efe0c0', stroke: '#333', 'stroke-width': 1.4 }), t(35, 68, 15, '#333', i + 1));
      b.append(s); return b;
    }));
    list.replaceChildren(...Array.from({ length: 9 }, (_, k) => {
      const d = el('div', { style: `text-align:center;font-size:.74em;padding:3px 0;border:1px dashed #a89878;background:${found[k] ? '#ffe58a' : 'transparent'}` });
      d.textContent = found[k] || '·'; return d;
    }));
    sum.textContent = nights ? (vi ? `${n} lá thư, ${nights} đêm: ${none} đêm không lá nào đúng chỗ, tức ${Math.round(100 * none / nights)}%.` : `${n} letters, ${nights} ${nights === 1 ? 'night' : 'nights'}: ${none} with not one right, that is ${Math.round(100 * none / nights)}%.`)
      : (vi ? `Người gác đêm có ${n} lá thư và chưa làm đêm nào.` : `The night watch has ${n} letters and has not worked yet.`);
    sizes.forEach(b => b.setAttribute('aria-pressed', String(+b.textContent === n)));
  }
  function tap(i) {
    if (pick < 0) { pick = i; say.textContent = vi ? `Thư ${a[i]}. Đổi chỗ với lá nào?` : `Letter ${a[i]}. Which one does it change places with?`; }
    else if (pick === i) { pick = -1; say.textContent = task(); }
    else {
      [a[pick], a[i]] = [a[i], a[pick]]; pick = -1;
      const r = right(a), key = a.join('');
      if (r) say.textContent = vi ? `${r} lá đúng chỗ.` : `${r} ${r === 1 ? 'is' : 'are'} right.`;
      else if (found.includes(key)) say.textContent = vi ? `Không lá nào đúng, nhưng cách ${key} bạn đã có rồi.` : `Not one is right, but you already have ${key}.`;
      else {
        found.push(key);
        say.textContent = found.length === 9 ? (vi ? 'Đủ cả chín cách. Không còn cách thứ mười.' : 'All nine. There is no tenth one.') : (vi ? `Không lá nào đúng chỗ: ${key}. Bạn có ${found.length} trên 9.` : `Not one is right: ${key}. You have ${found.length} of 9.`);
      }
    }
    draw();
  }
  function night() {
    const p = Array.from({ length: n }, (_, i) => i + 1);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    nights += 1; if (!right(p)) none += 1;
  }
  const task = () => vi ? 'Chạm vào hai lá thư để đổi chỗ chúng.' : 'Tap two letters, and they change places.';
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const sizes = [4, 10, 160].map(k => button(String(k), () => { n = k; nights = none = 0; draw(); }));
  const sum = el('p', { 'aria-live': 'polite' });
  box.append(shelf, say, list, el('div', { class: 'row' }, button(vi ? 'Làm lại từ đầu' : 'Start again', () => { a = [1, 2, 3, 4]; pick = -1; found = []; say.textContent = task(); draw(); })),
    el('div', { class: 'row' }, ...sizes, button(vi ? 'Một đêm' : 'One night', () => { night(); draw(); }), button(vi ? 'Một trăm đêm' : 'A hundred nights', () => { for (let i = 0; i < 100; i++) night(); draw(); })), sum);
  say.textContent = task(); draw();
});
