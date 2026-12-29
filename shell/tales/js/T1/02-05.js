Tales.start('push-roll', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', way = [1, 2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [stone, beat]
  const wishes = [[7, 0], [10, 0], [9, 3], [8, 3], [4, 11], [11, 2]];
  let push = 0, at = 0, now = -1, timer = 0, done = new Set(), audio = null, loud = false;
  const svg = el('svg', { viewBox: '0 0 360 300', role: 'img', 'aria-label': vi ? 'Vòng giấy với mười hai phiến đá, bên ngoài là số nhịp' : 'The paper ring with the twelve stones, and the beats outside' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), ask = el('p', {});
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const comes = s => (way.indexOf(s) - push + 12) % 12, stone = b => way[(b + push) % 12];
  function wish(i) {
    stop(); at = i; const [s, b] = wishes[i];
    picks.forEach((q, j) => q.setAttribute('aria-pressed', j === i));
    ask.textContent = b === 0 ? (vi ? `Đá ${s} muốn đứng đầu, ở nhịp 0.` : `Stone ${s} wants to be first, at beat 0.`) : b === 11 ? (vi ? `Đá ${s} muốn đứng cuối, ở nhịp 11. Nhà ấy dậy muộn.` : `Stone ${s} wants to be last, at beat 11. They get up late there.`) : (vi ? `Đá ${s} muốn vũ công đến ở nhịp ${b}.` : `Stone ${s} wants the dancer at beat ${b}.`);
    draw(); show();
  }
  function show() { say.textContent = vi ? `Giấy được đẩy đi ${push} hàng. Bài hát bắt đầu ở đá ${stone(0)}.` : `The paper is pushed on by ${push}. The song begins on stone ${stone(0)}.`; }
  function move(k) { stop(); push = (push + k + 12) % 12; draw(); show(); }
  function stop() { clearInterval(timer); now = -1; }
  function tone(s) {
    if (!loud) return;
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = s === 7 ? 'sawtooth' : 'triangle'; o.frequency.value = 262 * 2 ** (s / 12);
    g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .28);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .3);
  }
  function play() {
    stop();
    if (still) { now = wishes[at][1]; draw(); judge(); return; }
    const step = () => { now++; if (now > 11) { stop(); draw(); judge(); return; } draw(); tone(stone(now)); };
    step(); timer = setInterval(step, 330);
  }
  function judge() {
    const [s, b] = wishes[at], c = comes(s), from = way.indexOf(s);
    if (c !== b) {
      const off = (c - b + 12) % 12;
      say.textContent = vi ? `Đá ${s} đến ở nhịp ${c}, chưa phải nhịp ${b}. ` + (off > 6 ? 'Bạn đã đẩy quá tay.' : 'Phải đẩy thêm nữa.') : `Stone ${s} comes at beat ${c}, not at beat ${b}. ` + (off > 6 ? 'That was pushed too far.' : 'Push it on some more.');
      return;
    }
    done.add(at); picks[at].textContent = `${at + 1} ✓`;
    const f = pow2(push), all = done.size === wishes.length;
    say.textContent = (push === 0 ? (vi ? `Đúng rồi! Chẳng phải đẩy gì cả, đá ${s} vốn đã đến ở nhịp ${b}. ` : `Right! Nothing had to be pushed. Stone ${s} comes at beat ${b} anyway. `)
      : (vi ? `Đúng rồi! ${from} bớt ${b} là ${push}${from < b ? ', đếm theo mười hai' : ''}. Đẩy đi ${push} hàng là nhân mọi phiến đá với ${f}. ` : `Right! ${from} less ${b} is ${push}${from < b ? ', if one counts by twelve' : ''}. To push on by ${push} is to take each stone times ${f}. `))
      + (all ? (vi ? 'Sáu điều ước, một cuộn giấy.' : 'Six wishes, one roll.') : '');
  }
  const pow2 = k => way[k];
  function draw() {
    const kids = [el('circle', { cx: 180, cy: 150, r: 132, fill: '#fffdf7', stroke: '#3b3a36', 'stroke-width': 1.4 }), el('circle', { cx: 180, cy: 150, r: 74, fill: '#f1eadb', stroke: '#3b3a36', 'stroke-width': 1.2 })];
    const [s, b] = wishes[at];
    for (let k = 0; k < 12; k++) {
      const a = Math.PI * k / 6, x = 180 + 104 * Math.sin(a), y = 150 - 104 * Math.cos(a), v = stone(k), here = k === now;
      kids.push(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 20, fill: v === s ? '#c79a2b' : here ? '#bcd0f5' : '#fff', stroke: here ? '#1d4ed8' : '#3b3a36', 'stroke-width': here ? 4 : 1.3 }), el('text', { x: x.toFixed(1), y: (y + 7).toFixed(1), 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#3b3a36' }, String(v)));
      const u = 180 + 62 * Math.sin(a), w = 150 - 62 * Math.cos(a);
      kids.push(el('text', { x: u.toFixed(1), y: (w + 5).toFixed(1), 'text-anchor': 'middle', 'font-size': 14, 'font-weight': k === b ? 700 : 400, fill: k === b ? '#c2410c' : '#6f6a5d' }, String(k)));
    }
    kids.push(el('text', { x: 180, y: 161, 'text-anchor': 'middle', 'font-size': 32, 'font-weight': 700, fill: '#c2410c' }, `+ ${push}`));
    svg.replaceChildren(...kids);
  }
  const picks = wishes.map((w, i) => btn(String(i + 1), () => wish(i), vi ? `Điều ước ${i + 1}` : `Wish ${i + 1}`));
  const horn = btn(vi ? 'Bật tiếng' : 'With sound', () => { loud = !loud; horn.setAttribute('aria-pressed', loud); });
  horn.setAttribute('aria-pressed', false);
  box.append(el('div', { class: 'row' }, ...picks), ask, svg, say, el('div', { class: 'row' }, btn('−', () => move(-1), vi ? 'Lùi một hàng' : 'Back by one row'), btn('+', () => move(1), vi ? 'Đẩy một hàng' : 'On by one row'), btn(vi ? 'Quay đàn' : 'Play the song', play), horn));
  wish(0);
});
