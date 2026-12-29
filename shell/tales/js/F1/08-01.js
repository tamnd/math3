Tales.start('the-shortest', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, INK = '#3b3a36', X = 30, S = 360, COL = ['#c9c5ba', '#bdb8ab', '#d2cec3', '#b4afa4'];
  let a = 70, chain = [.7], tried = new Set(), grab = false; // a is in hundredths of a finger
  const svg = el('svg', { viewBox: '0 0 420 300', role: 'img', tabindex: '0' }), tools = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (name, f, more = {}) => el('button', { type: 'button', onclick: f, ...more }, name);
  const num = v => { let s = v === 0 || v === 1 ? String(v) : v >= .001 ? String(+v.toFixed(4)) : v.toPrecision(2).replace(/e-(\d+)/, ' : 10^$1'); return vi ? s.replace('.', ',') : s; };
  const keeps = () => a === 0 || a === 100;
  function draw() {
    const show = chain.slice(-5), from = chain.length - show.length, last = chain[chain.length - 1], kids = [];
    kids.push(el('path', { d: `M${X} 262 H${X + S} M${X} 254 v16 M${X + S} 254 v16`, stroke: INK, 'stroke-width': 2 }));
    [[0, X], [1, X + S]].forEach(([t, x]) => { const e = el('text', { x, y: 288, 'text-anchor': 'middle', 'font-size': 16, fill: INK }); e.textContent = t; kids.push(e); });
    show.forEach((v, k) => {
      const y = 26 + k * 46, w = Math.max(v * S, v ? 1.5 : 0), end = X + w;
      kids.push(el('path', { d: `M${end} ${y + 28} V262`, stroke: '#d8d2c2', 'stroke-width': 1.2, 'stroke-dasharray': '3 4' }), el('rect', { x: X, y, width: w, height: 28, rx: Math.min(2.5, w / 2), fill: COL[(from + k) % 4], stroke: INK, 'stroke-width': 1.4 }));
      const inside = w > 120, crown = k === show.length - 1, t = el('text', { x: inside ? end - 10 : end + (crown ? 46 : 8), y: y + 19, 'text-anchor': inside ? 'end' : 'start', 'font-size': 14, fill: INK });
      t.textContent = num(v); kids.push(t);
      if (crown) kids.push(el('path', { transform: `translate(${inside ? X + 26 : end + 22} ${y + 24})`, d: 'M-15 0 L-17 -16 L-7 -7 L0 -19 L7 -7 L17 -16 L15 0 Z', fill: '#c79a2b', stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
    });
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', T(`A stone of length ${num(chain[0])}, ordered ${chain.length - 1} times. The shortest one now has length ${num(last)}.`, `Hòn đá dài ${num(chain[0])}, đã đặt ${chain.length - 1} lần. Hòn ngắn nhất bây giờ dài ${num(last)}.`));
    tools.replaceChildren(btn(T('Shorter', 'Ngắn hơn'), () => move(-5)), btn(T('Longer', 'Dài hơn'), () => move(5)), btn(T('Order it that many times', 'Đặt ngần ấy lần hòn ấy'), order), btn(T('Begin again', 'Làm lại'), () => set(a)));
    tell();
  }
  function tell() {
    const n = chain.length - 1, v = chain[n], w = n && chain[n - 1];
    if (!n) say.textContent = T(`Your stone is ${num(v)} of a finger long, and it has the crown for the shortest. Order it ${num(v)} times. Will it keep the crown?`, `Hòn đá của bạn dài ${num(v)} ngón, và nó đội vương miện hòn ngắn nhất. Hãy đặt ${num(v)} lần hòn ấy. Nó có giữ được vương miện không?`);
    else if (a === 0) say.textContent = T('Nought times nought is nought. It keeps the crown, but it is no stone: it is not longer than nothing.', 'Không lần không là không. Nó giữ được vương miện, nhưng nó đâu phải hòn đá: nó không dài hơn số không.');
    else if (a === 100) say.textContent = T('Once one is one. It keeps the crown, but it is not shorter than a finger. In the yard this is the shortest stone there is.', 'Một lần một là một. Nó giữ được vương miện, nhưng nó không ngắn hơn một ngón. Trong bãi, đây là hòn đá ngắn nhất.');
    else if (n >= 5) say.textContent = T(`${n} orders, and the crown has moved ${n} times. The last stone is ${num(v)} long. It is hard to see, but it is not nothing. Is there any length between 0 and 1 that would stop this?`, `Đặt ${n} lần, và vương miện đã đổi chủ ${n} lần. Hòn cuối cùng dài ${num(v)}. Khó mà nhìn thấy, nhưng nó vẫn khác không. Có độ dài nào giữa 0 và 1 làm chuyện này dừng lại không?`);
    else say.textContent = T(`${num(w)} times ${num(w)} is ${num(v)}. That is longer than nothing and shorter than ${num(w)}, so the crown moves.${tried.size > 2 ? ` You have tried ${tried.size} lengths, and none has kept it.` : ''}`, `${num(w)} lần ${num(w)} là ${num(v)}. Số ấy lớn hơn không và nhỏ hơn ${num(w)}, nên vương miện đổi chủ.${tried.size > 2 ? ` Bạn đã thử ${tried.size} độ dài, chưa độ dài nào giữ được.` : ''}`);
  }
  function order() { if (chain.length > 8) return; if (!keeps()) tried.add(a); chain.push(chain[chain.length - 1] ** 2); draw(); }
  function set(v) { a = Math.max(0, Math.min(100, Math.round(v))); chain = [a / 100]; draw(); }
  function move(d) { set(a + d); }
  const at = e => { const r = svg.getBoundingClientRect(); return ((e.clientX - r.left) / r.width * 420 - X) / S * 100; };
  svg.style.touchAction = 'pan-y'; svg.style.cursor = 'ew-resize';
  svg.addEventListener('pointerdown', e => { grab = true; svg.setPointerCapture(e.pointerId); set(at(e)); });
  svg.addEventListener('pointermove', e => { if (grab) set(at(e)); });
  ['pointerup', 'pointercancel'].forEach(t => svg.addEventListener(t, () => { grab = false; }));
  svg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') move(-1); else if (e.key === 'ArrowRight') move(1); else if (e.key === 'Enter' || e.key === ' ') order(); else return;
    e.preventDefault();
  });
  box.append(svg, say, tools);
  draw();
});
