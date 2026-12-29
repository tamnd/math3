Tales.start('ticket-box', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', RED = '#c2410c', GOLD = '#ffe58a', C = ['#c2410c', '#2f5d8c', '#4d7c5a'];
  let n = 4, all = [], out = [], done = [], guess = null, wait = -1, fresh = [];
  const grid = el('div', { style: 'display:grid;gap:3px;max-width:520px' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), sum = el('p', {});
  const ask = el('div', { class: 'row' });
  const dot = c => { const s = el('span', { 'aria-hidden': 'true' }); s.style.cssText = `display:inline-block;width:12px;height:12px;border-radius:50%;margin:0 4px;background:${C[c]}`; return s; };
  const lists = t => done.filter(i => !t.includes(i)).length;
  function reset(k) {
    n = k; out = []; done = []; fresh = []; wait = -1;
    all = Array.from({ length: 3 ** n }, (_, i) => Array.from({ length: n }, (_, j) => Math.floor(i / 3 ** (n - 1 - j)) % 3));
    say.textContent = vi ? `${all.length} lá thăm. Mỗi lá là một cách chia ${n} lá thư, mỗi chấm là một lá thư về tay ai. Ai không được gì trước tiên?` : `${all.length} tickets. Each is one way to give out ${n} letters, and each dot is a letter and says who gets it. Who gets nothing first?`;
    draw();
  }
  function draw() {
    const left = all.length - out.length, twice = all.filter(t => lists(t) > 1).length, w = n === 2 ? 3 : 9;
    grid.style.gridTemplateColumns = `repeat(${w},1fr)`;
    grid.replaceChildren(...all.map((t, i) => {
      const gone = out.includes(i), k = lists(t), s = el('svg', { viewBox: '0 0 48 24', width: '100%', 'aria-hidden': 'true' });
      s.append(el('rect', { x: 1, y: 1, width: 46, height: 22, rx: 3, fill: k > 1 ? GOLD : gone ? '#ddd6c8' : '#fffdf7', stroke: fresh.includes(i) ? RED : '#a89878', 'stroke-width': fresh.includes(i) ? 2.6 : 1 }));
      t.forEach((c, j) => s.append(el('circle', { cx: 24 + (j - (n - 1) / 2) * 10.5, cy: 12, r: 4.3, fill: C[c], opacity: gone && k < 2 ? .3 : 1 })));
      return s;
    }));
    who.forEach((b, i) => { b.disabled = done.includes(i) || wait >= 0; b.setAttribute('aria-pressed', String(done.includes(i))); });
    sizes.forEach((b, i) => b.setAttribute('aria-pressed', String(n === 4 - i)));
    sum.textContent = vi ? `Trong hộp: ${left}. Đã bỏ ra: ${out.length}. Có tên trong hai danh sách: ${twice}.` : `In the box: ${left}. Taken out: ${out.length}. On two lists: ${twice}.`;
    ask.replaceChildren();
    if (wait >= 0) {
      const f = 2 ** n, opts = [f, f - 1, f - 2].filter(v => v >= 0);
      ask.append(...opts.map(v => el('button', { type: 'button', onclick: () => find(v) }, String(v))));
    }
  }
  function choose(i) {
    wait = i;
    say.textContent = vi ? `Danh sách của người ${i + 1} có ${2 ** n} lá thăm. Trong hộp còn tìm được bao nhiêu lá?` : `The list of brother ${i + 1} has ${2 ** n} tickets. How many of them will be found in the box?`;
    draw();
  }
  function find(v) {
    const i = wait; wait = -1; guess = v;
    fresh = all.map((t, k) => k).filter(k => !out.includes(k) && !all[k].includes(i));
    out = out.concat(fresh); done.push(i);
    const f = fresh.length, miss = 2 ** n - f, ok = guess === f;
    let m = vi ? `${ok ? 'Đúng' : 'Không phải'}: tìm được ${f}. ` : `${ok ? 'Right' : 'No'}: ${f} ${f === 1 ? 'was' : 'were'} found. `;
    if (miss) m += vi ? `Thiếu ${miss}, vì ${miss} lá (màu vàng) đã bỏ ra từ trước. ` : `${miss} ${miss === 1 ? 'is' : 'are'} missing, for ${miss === 1 ? 'one was' : 'they were'} taken out before (yellow). `;
    if (done.length === 3) {
      const a = 3 ** n, b = 2 ** n, r = a - out.length;
      m += `${a} - 3 · ${b} + 3 = ${r}. `;
      if (!r) m += vi ? 'Hai lá thư thì không đủ cho ba người.' : 'Two letters are not enough for three brothers.';
    }
    say.textContent = m; draw();
  }
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const who = [0, 1, 2].map(i => { const b = button('', () => choose(i)); b.append(dot(i), vi ? `người ${i + 1} không được gì` : `nothing for brother ${i + 1}`); return b; });
  const sizes = [4, 3, 2].map(k => button(vi ? `${k} lá thư` : `${k} letters`, () => reset(k)));
  box.append(say, ask, el('div', { class: 'row' }, ...who), grid, sum, el('div', { class: 'row' }, ...sizes));
  reset(4);
});
