Tales.start('thrifty-caller', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', halls = [7, 11, 13];
  let p = 13, call = 0, calls = 0, opened = new Map(), done = false;
  const svg = el('svg', { viewBox: '0 0 360 260', role: 'img', 'aria-label': vi ? 'Gian hang tròn và các cổng' : 'The round hall and its gates' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), nums = el('div', { class: 'row' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const half = () => (p - 1) / 2;
  function hall(q) {
    p = q; call = 0; calls = 0; opened = new Map(); done = false;
    picks.forEach((b, i) => b.setAttribute('aria-pressed', halls[i] === p));
    nums.replaceChildren(...[...Array(p - 1).keys()].map(i => btn(String(i + 1), () => press(i + 1))));
    draw(0);
    say.textContent = vi ? `Hang ${p}, có ${p - 1} cổng. Bấm một số để chọn số bạn sẽ gọi.` : `The hall of ${p} has ${p - 1} gates. Press a number: this is what you will call.`;
  }
  const light = () => [...nums.children].forEach((b, i) => b.setAttribute('aria-pressed', call === i + 1));
  function press(k) {
    if (done) { say.textContent = vi ? 'Hang này xong rồi. Bạn chọn hang khác nhé.' : 'This hall is done. Choose another one.'; return; }
    if (!call) {
      call = k; light(); draw(0);
      say.textContent = vi ? `Bạn sẽ gọi ${k}. Theo bạn cổng nào mở? Bấm số của cổng ấy.` : `You will call ${k}. Which gate do you think will open? Press its number.`;
      return;
    }
    const x = call, g = x * x % p, had = opened.has(g), before = had && opened.get(g).includes(x);
    calls++; opened.set(g, [...(opened.get(g) || []), ...(before ? [] : [x])]); call = 0; light(); draw(x);
    say.textContent = (k === g ? (vi ? 'Đoán đúng! ' : 'You guessed it! ') : (vi ? `Bạn đoán cổng ${k}. ` : `You guessed gate ${k}. `))
      + (vi ? `Hang đáp ${g}. ` : `The cave says ${g}. `)
      + (before ? (vi ? 'Số này bạn đã gọi rồi.' : 'You have called this number before.') : had ? (vi ? `Cổng ${g} đã mở từ trước.` : `Gate ${g} was open already.`) : (vi ? `Cổng ${g} mở.` : `Gate ${g} opens.`))
      + (vi ? ` Số lần gọi: ${calls}.` : ` Calls so far: ${calls}.`);
  }
  function none() {
    if (done) return;
    call = 0; light();
    if (opened.size < half()) { draw(0); say.textContent = vi ? 'Vẫn còn cổng mở được. Bạn gọi tiếp đi.' : 'There is still a gate that can open. Go on calling.'; return; }
    done = true; draw(0);
    say.textContent = (vi ? `Đúng! ${half()} cổng mở, ${half()} cổng không bao giờ mở. Bạn gọi ${calls} lần. ` : `Right! ${half()} gates are open, and ${half()} never will be. You needed ${calls} ${calls === 1 ? 'call' : 'calls'}. `)
      + (calls === half() ? (vi ? 'Không thể ít hơn được.' : 'Nobody can do it with fewer.') : (vi ? `Người tiết kiệm nhất chỉ cần ${half()}.` : `The thriftiest caller needs only ${half()}.`));
  }
  function draw(x) {
    const kids = [el('circle', { cx: 180, cy: 130, r: 90, fill: 'none', stroke: '#d8d2c2', 'stroke-width': 2 })], n = p - 1;
    const put = (a, b, s, size, c) => el('text', { x: a, y: b, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c }, s);
    for (let k = 1; k <= n; k++) {
      const a = 2 * Math.PI * k / n, cx = 180 + 90 * Math.sin(a), cy = 130 - 90 * Math.cos(a), o = opened.get(k), shut = done && !o;
      kids.push(el('rect', { x: (cx - 16).toFixed(1), y: (cy - 17).toFixed(1), width: 32, height: 34, rx: 7, fill: o ? '#c79a2b' : shut ? '#b9b2a4' : '#fff', stroke: '#3b3a36', 'stroke-width': o ? 2.4 : 1.3 }), put(cx.toFixed(1), (cy + 7).toFixed(1), String(k), 19, '#3b3a36'));
      if (o) kids.push(put((180 + 126 * Math.sin(a)).toFixed(1), (136 - 118 * Math.cos(a)).toFixed(1), o.join(' '), 16, '#1d4ed8'));
    }
    if (x) {
      const s = x * x, t = s - s % p;
      kids.push(put(180, 124, `${x} · ${x} = ${s}`, 20, '#1d4ed8'));
      if (t) kids.push(put(180, 152, `${s} - ${t} = ${s % p}`, 20, '#3b3a36'));
    } else if (call) kids.push(put(180, 138, `${call} · ${call} = ?`, 22, '#1d4ed8'));
    svg.replaceChildren(...kids);
  }
  const picks = halls.map(q => btn(String(q), () => hall(q), vi ? `Hang ${q}` : `The hall of ${q}`));
  box.append(el('div', { class: 'row' }, ...picks), svg, say, nums, el('div', { class: 'row' }, btn(vi ? 'Không cổng nào mở thêm được nữa' : 'No other gate can open', none)));
  hall(13);
});
