Tales.start('horns', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 250, N = 160;
  const jobs = [
    { name: vi ? 'Tiếng ù đơn' : 'A plain hum', a: [4, 0], want: 0, ask: vi ? 'Loa thứ nhất kêu một âm. Hãy làm cho quảng trường im lặng.' : 'The first horn hums one tone. Make the square quiet.' },
    { name: vi ? 'Tiếng ù của máy phát' : 'The hum of the dynamo', a: [3, 2], want: 0, ask: vi ? 'Tiếng ù này có hai âm. Hãy làm cho quảng trường im lặng.' : 'This hum has two tones in it. Make the square quiet.' },
    { name: vi ? 'Tiếng của ông trưởng làng' : 'The voice of the mayor', a: [2, 2], want: 2, ask: vi ? 'Bây giờ là giọng ông trưởng làng, và ông muốn nó to gấp đôi.' : 'Now it is the voice of the mayor, and he wants it twice as loud.' }];
  let j = 0, loud = 0, late = 0, swap = false, sound = null;
  const wave = t => jobs[j].a[0] * Math.sin(t) + jobs[j].a[1] * Math.sin(2 * t);
  const size = () => { let m = 0; for (let i = 0; i < 720; i++) m = Math.max(m, Math.abs(wave(i * Math.PI / 360))); return m; };
  const second = t => (swap ? -1 : 1) * loud / 4 * wave(t - late * Math.PI / 6);
  const sum = t => wave(t) + second(t);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Ba đường cong: loa thứ nhất, loa thứ hai, và tổng của chúng trong không khí' : 'Three curves: the first horn, the second horn, and their sum in the air' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const tabs = jobs.map((q, i) => button(q.name, () => { j = i; reset(); }));
  const slider = (label, max, set, show) => { const out = el('span', {}, show(0)), input = el('input', { type: 'range', min: 0, max, step: 1, value: 0, 'aria-label': label, oninput: e => { set(+e.target.value); out.textContent = show(+e.target.value); draw(); tell(); } }), name = el('span', {}, label); name.style.minWidth = '6.5em'; out.style.minWidth = '4.5em'; return { row: el('div', { class: 'row' }, name, input, out), zero() { input.value = 0; out.textContent = show(0); } }; };
  const a = slider(vi ? 'Độ to' : 'Loudness', 8, v => { loud = v; }, v => `${num(v / 4, 2)} ×`), b = slider(vi ? 'Trễ hơn' : 'Later by', 11, v => { late = v; }, v => vi ? `${v}/12 vòng` : `${v}/12 turn`);
  const wires = button(vi ? 'Đổi hai dây' : 'Swap the wires', () => { swap = !swap; wires.setAttribute('aria-pressed', swap); draw(); tell(); });
  function draw() {
    const row = (f, y, c, s) => [el('line', { x1: 50, x2: 410, y1: y, y2: y, stroke: '#d8d2c2', 'stroke-width': 1.5 }), el('polyline', { fill: 'none', stroke: c, 'stroke-width': 3.5, points: Array.from({ length: N + 1 }, (_, i) => `${(50 + 360 * i / N).toFixed(1)},${(y - 6 * f(4 * Math.PI * i / N)).toFixed(1)}`).join(' ') }), el('text', { x: 24, y: y + 8, 'font-size': 24, 'text-anchor': 'middle', fill: c }, s)];
    svg.replaceChildren(el('rect', { width: W, height: H, fill: '#fffdf7' }), ...row(wave, 38, '#1d4ed8', '1'), ...row(second, 108, '#4d7c5a', '2'), el('line', { x1: 10, x2: 410, y1: 146, y2: 146, stroke: '#3b3a36', 'stroke-width': 1.5 }), ...row(sum, 200, '#c2410c', '+'));
  }
  function tell() {
    let m = 0, d = 0; for (let i = 0; i < 720; i++) { const t = i * Math.PI / 360; m = Math.max(m, Math.abs(sum(t))); d = Math.max(d, Math.abs(sum(t) - jobs[j].want * wave(t))); }
    const loudness = num(m / size(), 2), now = vi ? `Trong không khí bây giờ to bằng ${loudness} lần loa thứ nhất.` : `The air is now ${loudness} times as loud as the first horn.`;
    if (d < 1e-6 && jobs[j].want === 0) say.textContent = (vi ? 'Im lặng! Người ta nghe được cả tiếng chim sẻ. ' : 'Silence! One can hear the sparrows. ') + (swap ? (vi ? 'Loa thứ hai là phần tử đối của loa thứ nhất.' : 'The second horn is the opposite of the first one.') : (vi ? 'Với một âm đơn, trễ nửa vòng cũng chính là phần tử đối. Cách ấy có dùng được cho tiếng ù của máy phát không?' : 'For one tone, half a turn later is the opposite too. Does that work for the hum of the dynamo?'));
    else if (d < 1e-6) say.textContent = vi ? 'Đúng. Hai lần f là f + f. Nhưng tiếng ù cũng to gấp đôi.' : 'Right. Twice f is f + f. The hum is twice as loud as well.';
    else if (j === 1 && !swap && late === 6 && loud === 4) say.textContent = vi ? 'Âm trầm đã mất. Nhưng âm cao thì trễ đúng một vòng của nó, nên nó to gấp đôi.' : 'The low tone is gone. But the high one is late by a whole turn of its own, so it is twice as loud.';
    else say.textContent = now;
  }
  function listen() {
    try {
      sound = sound || new (window.AudioContext || window.webkitAudioContext)(); const n = Math.floor(sound.sampleRate * 1.2), buffer = sound.createBuffer(1, n, sound.sampleRate), data = buffer.getChannelData(0);
      for (let i = 0; i < n; i++) data[i] = sum(2 * Math.PI * 220 * i / sound.sampleRate) / 40 * Math.min(1, i / 2000, (n - i) / 2000);
      const s = sound.createBufferSource(); s.buffer = buffer; s.connect(sound.destination); s.start();
    } catch { say.textContent = vi ? 'Máy này không phát được tiếng.' : 'This device cannot play the sound.'; }
  }
  function reset() { loud = 0; late = 0; swap = false; a.zero(); b.zero(); wires.setAttribute('aria-pressed', false); tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === j)); draw(); say.textContent = jobs[j].ask; }
  box.append(el('div', { class: 'row' }, ...tabs), svg, say, a.row, b.row, el('div', { class: 'row' }, wires, button(vi ? 'Nghe thử' : 'Listen', listen)));
  reset();
});
