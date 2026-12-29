Tales.start('middle-saw', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36';
  const COLOUR = { 1: '#f0d9ae', 2: '#e2bf87', 4: '#cda468', 8: '#b48850', 16: '#97703f' }, NOTE = { 1: 784, 2: 659, 4: 523, 8: 392, 16: 262 };
  const ALL = { 4: 5, 8: 26, 16: 677 }, found = { 4: new Set(['4']), 8: new Set(['8']), 16: new Set(['16']) };
  let n = 4, p = [4], past = [], sound = null, walk = 0;
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), sizes = el('div', { class: 'row' }), row = el('div', { class: 'row' }), shelf = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin:.6em 0', 'aria-hidden': 'true' });
  const planks = el('div', { style: `display:flex;width:100%;border-bottom:10px solid #7f5c33;padding-bottom:4px;margin:.8em 0` });
  const button = (s, f, on) => el('button', { type: 'button', onclick: f, ...(on === undefined ? {} : { 'aria-pressed': String(on) }) }, s);
  const steps = k => t(k === 1 ? '1 step' : `${k} steps`, `${k} bước`);
  function start(k) { n = k; p = [k]; past = []; draw(); say.textContent = t(`A beam of ${k} steps in one piece. Tap on a plank to saw it in the middle.`, `Một cái dầm ${k} bước, còn nguyên. Hãy chạm vào một tấm ván để cưa nó ở chính giữa.`); }
  function cut(i) {
    if (p[i] === 1) { say.textContent = t('A plank of one step stays as it is. A shoe has to fit on it.', 'Ván một bước thì để nguyên. Phải vừa một chiếc giày chứ.'); return; }
    past.push(p); p = p.flatMap((k, j) => j === i ? [k / 2, k / 2] : [k]);
    tell();
  }
  function tell() {
    const s = found[n], key = p.join(' '), fresh = !s.has(key); s.add(key); draw();
    const m = s.size, all = ALL[n];
    say.textContent = (fresh ? t('A new pattern. ', 'Một kiểu mới. ') : t('You had this one already. ', 'Kiểu này bạn có rồi. '))
      + (m === all ? t(`That is all ${all} of them for ${n} steps.`, `Thế là đủ cả ${all} kiểu cho ${n} bước.`) : t(`You have ${m} for ${n} steps, and there are more.`, `Bạn đã có ${m} kiểu cho ${n} bước, và vẫn còn nữa.`));
  }
  function listen() {
    const now = ++walk;
    try {
      sound = sound || new (window.AudioContext || window.webkitAudioContext)();
      let at = sound.currentTime + .05;
      p.forEach((k, i) => {
        const o = sound.createOscillator(), g = sound.createGain(), long = .22 + .13 * Math.log2(k);
        o.type = 'triangle'; o.frequency.value = NOTE[k]; o.connect(g); g.connect(sound.destination);
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.22, at + .01); g.gain.exponentialRampToValueAtTime(.001, at + long + .3);
        o.start(at); o.stop(at + long + .35);
        const wait = (at - sound.currentTime) * 1000, b = planks.children[i];
        setTimeout(() => { if (now === walk) b.style.outline = '3px solid #c1440e'; }, wait);
        setTimeout(() => { b.style.outline = ''; }, wait + long * 1000);
        at += long;
      });
      say.textContent = t('The planks from left to right, in steps: ', 'Các tấm ván từ trái sang phải, tính theo bước: ') + p.join(', ') + '.';
    } catch { say.textContent = t('This device cannot play the sound.', 'Máy này không phát được tiếng.'); }
  }
  function draw() {
    walk++;
    sizes.replaceChildren(...[4, 8, 16].map(k => button(steps(k), () => start(k), k === n)));
    planks.replaceChildren(...p.map((k, i) => el('button', { type: 'button', onclick: () => cut(i), 'aria-label': t(`plank of ${steps(k)}`, `ván ${steps(k)}`), style: `flex:${k} 1 0;min-width:0;height:52px;margin:0 1px;padding:0;border:1.5px solid ${INK};border-radius:4px;background:${COLOUR[k]};color:${INK};font-size:${n === 16 ? 14 : 18}px` }, String(k))));
    row.replaceChildren(button(t('walk over it', 'bước qua'), listen), button(t('undo one cut', 'bỏ một nhát cưa'), () => { if (past.length) { p = past.pop(); tell(); } }), button(t('a new beam', 'dầm mới'), () => start(n)));
    shelf.replaceChildren(...(n === 16 ? [] : [...found[n]].map(s => el('span', { style: 'display:flex;width:92px' }, ...s.split(' ').map(k => el('span', { style: `flex:${k} 1 0;height:14px;margin:0 .5px;border:1px solid ${INK};background:${COLOUR[k]}` }))))));
  }
  box.append(sizes, planks, row, say, shelf);
  start(4);
});
