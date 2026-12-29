Tales.start('plank-yard', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 250, INK = '#3b3a36';
  // need: the planks from which this one follows. rock: it may lie on rock. The yards are the ones of sums.py.
  const yards = [
    { goal: 'B', planks: {
      A: { rock: true, need: '', s: vi ? 'Một tấm ván đi từ chân này sang chân kia thì số ván vẫn thế.' : 'If a plank walks from one leg to another, there are still as many planks.' },
      B: { need: 'DF', s: vi ? 'Ba chân dùng vừa hết những bó ba tấm.' : 'The three legs come out in bundles of three.' },
      C: { rock: true, need: '', s: vi ? 'Ba chân có n, n+1 và n+2 tấm.' : 'The legs have n, n+1 and n+2 planks.' },
      D: { rock: true, need: '', s: vi ? '"Vừa hết những bó ba" nghĩa là: ba lần một số nguyên.' : '"In bundles of three" means: three times a whole number.' },
      E: { need: 'C', s: vi ? 'Một tấm đi xong thì chân nào cũng có n+1 tấm.' : 'After one plank has walked, each leg has n+1.' },
      F: { need: 'AE', s: vi ? 'Tất cả là ba lần n+1 tấm.' : 'Together there are three times n+1 planks.' } } },
    { goal: 'B', planks: {
      A: { rock: true, need: '', s: vi ? 'Hai số liền nhau là n và n+1.' : 'Two numbers in a row are n and n+1.' },
      B: { need: 'CE', s: vi ? 'Hai số liền nhau cộng lại luôn ra số lẻ.' : 'Two numbers in a row always make an odd number together.' },
      C: { need: 'A', s: vi ? 'Cộng lại, chúng là 2n+1.' : 'Together they are 2n+1.' },
      D: { rock: true, need: '', s: vi ? '1+2, 2+3 và 3+4 là số lẻ. Đã tính rồi.' : '1+2, 2+3 and 3+4 are odd. We have counted.' },
      E: { rock: true, need: '', s: vi ? 'Số lẻ nghĩa là: hai lần một số nguyên, và thêm một.' : 'Odd means: two times a whole number, and one more.' } } }];
  let y = 0, on = {}, hand = null, free = false, up = new Set(), out = null;
  const names = () => Object.keys(yards[y].planks), P = k => yards[y].planks[k], list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (vi ? ' và ' : ' and ') + a[a.length - 1];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div', {}), pick = el('div', { class: 'row' }), menu = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (name, f, pressed, wide) => { const b = el('button', { type: 'button', onclick: f }, name); if (pressed !== undefined) b.setAttribute('aria-pressed', pressed); if (wide) b.setAttribute('style', 'display:block;width:100%;text-align:left;margin:3px 0'); return b; };
  // Which planks stay up: those on rock that may lie there, and those that have all they need and lie only on planks that stay up.
  function hold(gone) {
    const s = new Set(); let more = true;
    while (more) { more = false; for (const k of names()) if (!s.has(k) && k !== gone && (on[k].has('rock') ? P(k).rock : on[k].size && [...on[k]].every(j => s.has(j)) && [...P(k).need].every(j => on[k].has(j)))) { s.add(k); more = true; } }
    return s;
  }
  const circle = k => { const seen = new Set(), go = j => { for (const i of on[j]) if (i !== 'rock' && !seen.has(i)) { seen.add(i); go(i); } }; go(k); return seen.has(k); };
  function why() {
    const ks = names(), nothing = ks.find(k => !on[k].size), wrong = ks.find(k => on[k].has('rock') && !P(k).rock), ring = ks.filter(circle), less = ks.find(k => !on[k].has('rock') && ![...P(k).need].every(j => on[k].has(j)));
    if (ring.length) return vi ? `${list(ring)} nằm lên nhau theo vòng tròn. Chúng rơi cùng một lúc.` : `${list(ring)} lie on each other in a circle. They fall together.`;
    if (nothing) return vi ? `Tấm ${nothing} chưa nằm trên cái gì cả.` : `Plank ${nothing} lies on nothing.`;
    if (wrong) return vi ? `Tấm ${wrong} có phải là đá không? Chưa ai đồng ý như thế. Nó suy ra từ những tấm nào?` : `Is plank ${wrong} rock? Nobody has agreed to that. From which planks does it follow?`;
    if (y === 1 && less === 'B' && on.B.has('D')) return vi ? 'Tấm D đúng và nằm chắc. Nhưng nó chỉ nói về ba cặp, còn tấm B nói về mọi cặp.' : 'Plank D is true, and it holds. But it speaks of three pairs only, and plank B speaks of all of them.';
    return vi ? `Tấm ${less} nằm trên ${list([...on[less]].sort())}. Chừng ấy chưa đủ. Còn thiếu một chỗ tựa.` : `Plank ${less} lies on ${list([...on[less]].sort())}. This is not enough. Something is missing under it.`;
  }
  const start = k => { y = k; on = Object.fromEntries(names().map(n => [n, new Set()])); hand = null; free = false; out = null; draw(); say.textContent = vi ? 'Hãy bấm vào một tấm ván, rồi bấm vào chỗ nó nằm lên.' : 'Tap a plank, and then tap what it lies on.'; };
  const done = () => free && up.size === names().length;
  function take(k) {
    if (done() || out) {
      out = k; up = hold(); const s = hold(k), gone = names().filter(j => j !== k && up.has(j) && !s.has(j)); draw();
      say.textContent = gone.length ? (vi ? `Rút tấm ${k} ra thì ${list(gone)} rơi.` : `Without plank ${k}, ${list(gone)} ${gone.length > 1 ? 'fall' : 'falls'}.`) : (vi ? `Rút tấm ${k} ra mà không tấm nào rơi.` : `Without plank ${k}, nothing else falls.`); return;
    }
    free = false; hand = k; draw(); say.textContent = (vi ? `Tấm ${k}. Nó nằm trên cái gì?` : `Plank ${k}. What does it lie on?`);
  }
  function lay(j) {
    if (!hand || done()) return; free = false; const s = on[hand];
    if (j === 'rock') { const had = s.has('rock'); s.clear(); if (!had) s.add('rock'); } else { s.delete('rock'); s.has(j) ? s.delete(j) : s.add(j); }
    draw(); const a = [...s].sort(); say.textContent = !a.length ? (vi ? `Tấm ${hand} treo trên dây.` : `Plank ${hand} hangs on the rope.`) : a[0] === 'rock' ? (vi ? `Tấm ${hand} nằm trên đá.` : `Plank ${hand} lies on rock.`) : (vi ? `Tấm ${hand} nằm trên ${list(a)}.` : `Plank ${hand} lies on ${list(a)}.`);
  }
  function letgo() {
    free = true; hand = null; up = hold(); draw();
    say.textContent = done() ? (vi ? 'Tất cả đều nằm chắc. ' : 'All of them hold. ') + (y ? (vi ? 'Bây giờ bấm vào một tấm để rút nó ra. Rút tấm nào thì không có gì rơi?' : 'Now tap a plank to pull it out. Without which one does nothing fall?') : (vi ? 'Bây giờ bấm vào một tấm để rút nó ra, xem cái gì rơi.' : 'Now tap a plank to pull it out, and see what falls.')) : why();
  }
  function draw() {
    const ks = names(), now = out ? hold(out) : up, lvl = {}, at = {}, shown = k => !free || (now.has(k) && k !== out);
    ks.forEach(k => { lvl[k] = on[k].has('rock') ? 0 : -1; });
    for (let i = 0; i < 7; i++) ks.forEach(k => { if (on[k].size && !on[k].has('rock') && !circle(k)) { const a = [...on[k]].map(j => lvl[j]); lvl[k] = a.some(v => v < 0) ? -1 : Math.max(...a) + 1; } });
    const line = {}; ks.forEach(k => { const r = shown(k) ? lvl[k] : 'gone'; (line[r] ||= []).push(k); });
    const kids = [el('rect', { width: W, height: H, fill: '#e4ecef' }), el('path', { d: `M0 212 H322 L318 ${H} H0 Z`, fill: '#a08f7b', stroke: INK }), el('path', { d: 'M0 14 H322', stroke: '#b08a5b', 'stroke-width': 3 })];
    for (const [r, a] of Object.entries(line)) a.forEach((k, i) => {
      at[k] = r === 'gone' ? { x: 336 + i % 2 * 14, y: 74 + i * 26, t: 48 } : { x: 160 + (i - (a.length - 1) / 2) * 52 - 23, y: r === '-1' ? 26 : 188 - r * 38, t: 0 };
    });
    ks.forEach(k => { if (shown(k) && lvl[k] >= 0) for (const j of on[k]) if (at[j] && shown(j)) kids.push(el('line', { x1: at[k].x + 23, y1: at[k].y + 24, x2: at[j].x + 23, y2: at[j].y, stroke: '#4b5258', 'stroke-width': 2.6 })); if (at[k].y === 26 && shown(k)) kids.push(el('line', { x1: at[k].x + 23, y1: 14, x2: at[k].x + 23, y2: 26, stroke: '#b08a5b', 'stroke-width': 2 })); });
    ks.forEach(k => {
      const p = at[k], g = el('g', { transform: `translate(${p.x} ${p.y}) rotate(${p.t})`, onclick: () => take(k) }); g.style.cursor = 'pointer';
      g.append(el('rect', { width: 46, height: 24, fill: k === hand ? '#f3d58a' : k === yards[y].goal ? '#e3a35c' : '#c99f66', stroke: INK, 'stroke-width': k === hand ? 2.6 : 1.4 }), el('text', { x: 23, y: 18, 'font-size': 17, 'text-anchor': 'middle', fill: INK }, k)); kids.push(g);
    });
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', (vi ? 'Bãi ván. ' : 'The plank yard. ') + ks.map(k => `${k}: ${!shown(k) ? (vi ? 'rơi' : 'falls') : on[k].has('rock') ? (vi ? 'đá' : 'rock') : [...on[k]].sort().join('+') || (vi ? 'dây' : 'rope')}`).join(', '));
    menu.replaceChildren(...[0, 1].map(i => btn((vi ? 'Bãi ' : 'Yard ') + (i + 1), () => start(i), i === y)));
    rows.replaceChildren(...ks.map(k => btn(`${k}. ${P(k).s}`, () => take(k), k === (hand || out), true)));
    pick.replaceChildren(...(done() || out ? [] : [btn(vi ? 'đá' : 'rock', () => lay('rock'), !!hand && on[hand].has('rock')), ...ks.filter(k => k !== hand).map(k => btn(k, () => lay(k), !!hand && on[hand].has(k)))]));
    tools.replaceChildren(...(done() || out ? [] : [btn(vi ? 'Thả dây' : 'Let go of the rope', letgo)]), btn(vi ? 'Làm lại' : 'Again', () => start(y)));
  }
  box.append(menu, svg, rows, pick, say, tools);
  start(0);
});
