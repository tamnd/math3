Tales.start('split-planks', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 270, INK = '#3b3a36', RED = '#c2410c', T = (en, v) => vi ? v : en, num = n => String(n).replace('-', '−'), yes = () => true;
  const split = n => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return 0; }, prime = n => n > 1 && !split(n), show = v => split(v) ? `${num(v)} = ${split(v)} · ${v / split(v)}` : num(v);
  const half = h => h % 2 ? (h < 0 ? '−' : '') + (Math.abs(h) > 1 ? Math.floor(Math.abs(h) / 2) + ' ' : '') + '½' : num(h / 2);
  // each sentence: if p, then q. low and top: the numbers that may come. note: what one sees at n. why: only the sentence that never breaks has it
  const S = [
    { p: [T('n is prime', 'n là số nguyên tố'), prime], q: [T('n is odd', 'n lẻ'), n => n % 2 !== 0], low: 0, at: 7, note: n => `n = ${show(n)}` },
    { p: ['n · n > 4', n => n * n > 4], q: ['n > 2', n => n > 2], low: -99, at: 5, note: n => `n · n = ${n * n}` },
    { p: [T('n is even', 'n chẵn'), n => n % 2 === 0], q: [T('4 divides n · n', '4 là ước của n · n'), n => n * n % 4 === 0], low: -99, at: 6, note: n => `n · n = ${n * n % 4 ? n * n : '4 · ' + n * n / 4}`, why: T('Right, and you know it for all of them. If n = 2 · k, then n · n = 4 · k · k. No plank can break any more.', 'Đúng, và bạn biết điều đó cho mọi số. Nếu n = 2 · k thì n · n = 4 · k · k. Không tấm nào gãy được nữa.') },
    { p: ['n = 0, 1, 2, ...', yes], q: [T('n · n + n + 41 is prime', 'n · n + n + 41 nguyên tố'), n => prime(n * n + n + 41)], low: 0, at: 0, note: n => `n · n + n + 41 = ${show(n * n + n + 41)}` },
    { p: [T('2 and 4 divide n', '2 và 4 là ước của n'), n => n % 4 === 0], q: [T('8 divides n', '8 là ước của n'), n => n % 8 === 0], low: 0, at: 8, note: n => `n = ${n % 8 ? `8 · ${Math.floor(n / 8)} + ${n % 8}` : `8 · ${n / 8}`}` },
    { p: ['x > 0', h => h > 0], q: ['x · x ≥ x', h => h * h >= 2 * h], low: -198, at: 6, half: true, note: h => `x · x = ${h % 2 ? (h * h - 1) / 4 ? (h * h - 1) / 4 + ' ¼' : '¼' : h * h / 4}` }];
  const st = S.map(s => ({ n: s.at, held: [], out: [], broke: null, done: false })); let at = 0, seen = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), menu = el('div', { class: 'row' }), move = el('div', { class: 'row' }), end = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), notes = el('p', {});
  const btn = (name, f, on) => { const b = el('button', { type: 'button', onclick: f }, name); if (on !== undefined) b.setAttribute('aria-pressed', on); return b; };
  const txt = (x, y, s, n = 16, c = INK) => el('text', { x, y, 'font-size': n, 'text-anchor': 'middle', fill: c }, s), name = n => S[at].half ? half(n) : num(n);
  function draw(words) {
    const q = S[at], s = st[at], P = q.p[1](s.n), Q = q.q[1](s.n), bad = seen && P && !Q, kids = [el('rect', { width: W, height: H, fill: '#e4ecef' })];
    [[108, T('IF', 'NẾU'), q.p[0], P], [312, T('THEN', 'THÌ'), q.q[0], Q]].forEach(([x, w, t, on]) => kids.push(el('rect', { x: x - 100, y: 8, width: 200, height: 92, rx: 6, fill: '#fffdf4', stroke: INK, 'stroke-width': 1.4 }), txt(x - 52, 38, w, 18), el('circle', { cx: x + 30, cy: 34, r: 16, fill: seen ? on ? '#ffd36b' : '#5b5a57' : '#dcdad2', stroke: INK, 'stroke-width': 2 }), txt(x, 84, t, 16.5)));
    kids.push(el('path', { d: `M24 ${H} V206 H92 V${H} Z M328 ${H} V206 H396 V${H} Z`, fill: '#a08f7b', stroke: INK, 'stroke-width': 1.5 }));
    if (bad) for (const [y, a] of [[180, 13], [189, 17], [198, 22]]) kids.push(...[[54, a, 54], [214, -a, 366]].map(([x, r, c]) => el('rect', { x, y, width: 152, height: 7, fill: '#c99f66', stroke: INK, 'stroke-width': 1.2, transform: `rotate(${r} ${c} ${y})` })));
    else kids.push(el('rect', { x: 54, y: 186, width: 312, height: 20, rx: 2, fill: seen && !P ? '#dcd6c8' : '#c99f66', stroke: INK, 'stroke-width': 1.4 }));
    kids.push(el('circle', { cx: 210, cy: 158, r: 27, fill: '#fffdf4', stroke: bad ? RED : INK, 'stroke-width': bad ? 4 : 1.8 }), txt(210, 165, name(s.n), 22, bad ? RED : INK));
    if (seen) kids.push(txt(210, 122, q.note(s.n), 17, bad ? RED : INK));
    svg.replaceChildren(...kids); svg.setAttribute('aria-label', T(`If ${q.p[0]}, then ${q.q[0]}. The number is ${name(s.n)}. `, `Nếu ${q.p[0]} thì ${q.q[0]}. Số đang chọn là ${name(s.n)}. `) + (seen ? bad ? T('The plank has split', 'Tấm ván đã nứt') : T('The plank is whole', 'Tấm ván còn nguyên') : T('Nobody has stepped on it', 'Chưa ai bước lên')));
    menu.replaceChildren(...S.map((z, i) => { const b = btn(String(i + 1) + (st[i].done ? ' ✓' : ''), () => { at = i; seen = false; draw(ask()); }, i === at); b.setAttribute('aria-label', T(`Sentence ${i + 1}`, `Câu ${i + 1}`)); return b; }));
    const step = d => { const b = btn(d < 0 ? num(d) : '+' + d, () => { s.n = Math.max(q.low, Math.min(q.half ? 198 : 99, s.n + d)); seen = false; draw(''); }); if (q.half) b.textContent = (d < 0 ? '−' : '+') + (Math.abs(d) === 1 ? '½' : '5'); return b; };
    move.replaceChildren(step(-10), step(-1), btn(T(`Step on ${name(s.n)}`, `Bước lên ${name(s.n)}`), tread), step(1), step(10));
    end.replaceChildren(btn(T('It never breaks', 'Câu này không bao giờ gãy'), never));
    say.textContent = words; notes.textContent = T(`Held: ${s.held.length}. Says nothing: ${s.out.length}. Broken: ${s.broke === null ? 'none' : name(s.broke)}. Sentences settled: ${st.filter(z => z.done).length} of ${S.length}.`, `Chịu được: ${s.held.length}. Không nói gì: ${s.out.length}. Bị gãy: ${s.broke === null ? 'chưa có' : name(s.broke)}. Số câu đã xong: ${st.filter(z => z.done).length} trên ${S.length}.`);
  }
  function tread() {
    const q = S[at], s = st[at], n = s.n, P = q.p[1](n), Q = q.q[1](n), put = a => { if (!a.includes(n)) a.push(n); }; seen = true;
    if (!P) { put(s.out); return draw(T(`The sentence says nothing about ${name(n)}. This is Vernaxa's breadboard.`, `Câu này không nói gì về ${name(n)}. Đây là cái thớt của cô Vernaxa.`)); }
    if (Q) { put(s.held); return draw(T(`It holds. ${s.held.length === 1 ? 'That is one good plank.' : `Those are ${s.held.length} good planks.`}`, `Chịu được. Vậy là ${s.held.length} tấm tốt.`)); }
    s.broke = n; s.done = true; draw(T(`Tock. ${name(n)} is a counterexample. The sentence is false, and one was enough.`, `Tóc. ${name(n)} là một phản ví dụ. Câu này sai, và một tấm là đủ.`));
  }
  function never() {
    const q = S[at], s = st[at];
    if (q.why) { s.done = true; return draw(q.why); }
    if (s.broke !== null) return draw(T(`It has broken already, at ${name(s.broke)}.`, `Nó đã gãy rồi, ở ${name(s.broke)}.`));
    draw(T(`How do you know? ${s.held.length ? `So far you have ${s.held.length} good ${s.held.length === 1 ? 'plank' : 'planks'}, and Oliver had forty.` : 'Nobody has stepped on it yet.'}`, `Sao bạn biết? ${s.held.length ? `Bạn mới có ${s.held.length} tấm tốt, mà Oliver có tới bốn mươi tấm.` : 'Đã có ai bước lên đâu.'}`));
  }
  const ask = () => T('Set the number and step on it.', 'Chọn một số rồi bước lên.');
  box.append(menu, svg, move, end, say, notes);
  draw(ask());
});
