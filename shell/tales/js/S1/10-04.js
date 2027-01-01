// The pictures of the things are the ones of loft.py: cube, can, can_lying, ball, cone, cone_lying, each standing at (0, 0).
Tales.start('sand-prints', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#2b2b2b', EDGE = '#a98a4c';
  const DRAWN = {
    'crate-up': '<ellipse cx="20.0" cy="-4.0" rx="66.0" ry="13.0" fill="#8a6f3c" fill-opacity=".30"/><g transform="translate(-15.0 0) scale(1)" stroke="#3b3a36" stroke-width="2.4" stroke-linejoin="round"><path d="M-35.0 0 V-70 H35.0 V0 Z" fill="#cfa26b"/><path d="M-35.0 -70 l30 -24 h70 l-30 24 Z" fill="#e58a76"/><path d="M35.0 0 V-70 l30 -24 V-24 Z" fill="#9c7143"/><g fill="none" stroke-width="1.3" stroke-opacity=".6"><path d="M-35.0 -23.3 h70 M-35.0 -46.7 h70"/><path d="M35.0 -23.3 l30 -24 M35.0 -46.7 l30 -24"/><path d="M-25.0 -78.0 h70 M-15.0 -86.0 h70"/></g></g>',
    'crate-down': '<ellipse cx="20.0" cy="-4.0" rx="66.0" ry="13.0" fill="#8a6f3c" fill-opacity=".30"/><g transform="translate(-15.0 0) scale(1)" stroke="#3b3a36" stroke-width="2.4" stroke-linejoin="round"><path d="M-35.0 0 V-70 H35.0 V0 Z" fill="#cfa26b"/><path d="M-35.0 -70 l30 -24 h70 l-30 24 Z" fill="#e8c795"/><path d="M35.0 0 V-70 l30 -24 V-24 Z" fill="#a94636"/><g fill="none" stroke-width="1.3" stroke-opacity=".6"><path d="M-35.0 -23.3 h70 M-35.0 -46.7 h70"/><path d="M35.0 -23.3 l30 -24 M35.0 -46.7 l30 -24"/><path d="M-25.0 -78.0 h70 M-15.0 -86.0 h70"/></g></g>',
    'can-up': '<ellipse cx="12.0" cy="-2.0" rx="48.0" ry="13.0" fill="#8a6f3c" fill-opacity=".30"/><g transform="translate(0 -11.0) scale(1.0)" stroke="#3b3a36" stroke-width="2.4" stroke-linejoin="round"><path d="M-32 -84 V0 A32 11 0 0 0 32 0 V-84 Z" fill="#c9ced2"/><path d="M-32 -70 V-12 A32 11 0 0 0 32 -12 V-70 A32 11 0 0 1 -32 -70 Z" fill="#4f86ba" stroke-width="1.4"/><path d="M-32 -34 q8 1 16 8 t16 1 t16 2 t16 -9" fill="none" stroke="#fff" stroke-width="4"/><path d="M14.4 -74 V9.7 A32 11 0 0 0 32 0 V-84 Z" fill="#000" fill-opacity=".20" stroke="none"/><path d="M-23.0 -75 V7.5 L-14.7 9.5 V-73 Z" fill="#fff" fill-opacity=".38" stroke="none"/><ellipse cy="-84" rx="32" ry="11" fill="#e9edef"/><ellipse cy="-84" rx="26" ry="8" fill="#d4dade" stroke-width="1.3"/></g>',
    'can-down': '<ellipse cx="6.0" cy="-1.0" rx="58.0" ry="8.0" fill="#8a6f3c" fill-opacity=".30"/><g transform="translate(-42.0 -32.0) scale(1.0)" stroke="#3b3a36" stroke-width="2.4" stroke-linejoin="round"><path d="M0 -32 H84 A12 32 0 0 1 84 32 H0 Z" fill="#c9ced2"/><path d="M12 -32 H70 A12 32 0 0 1 70 32 H12 A12 32 0 0 0 12 -32 Z" fill="#4f86ba" stroke-width="1.4"/><path d="M34 -32 q-1 8 6 16 t2 16 t2 16 t-8 16" fill="none" stroke="#fff" stroke-width="4"/><path d="M0 14.4 H95 Q92 28.8 84 32 H0 Z" fill="#000" fill-opacity=".20" stroke="none"/><path d="M8 -23.7 H90 V-14.7 H9 Z" fill="#fff" fill-opacity=".38" stroke="none"/><ellipse rx="12" ry="32" fill="#e9edef"/><ellipse rx="9" ry="26" fill="#d4dade" stroke-width="1.3"/></g>',
    'ball-up': '<ellipse cx="9.0" cy="-2.0" rx="34.0" ry="9.0" fill="#8a6f3c" fill-opacity=".30"/><g transform="translate(0 -32.0) scale(1.0)"><g transform="rotate(0)"><circle r="32" fill="#fff"/><path d="M-10 -30.4 Q-34 0 -10 30.4 Q12 0 -10 -30.4 Z M14 -28.8 Q24 0 14 28.8 A32 32 0 0 0 14 -28.8 Z" fill="#cf4a3c"/></g><path d="M15.3 -28.1 A32 32 0 1 1 -30.1 11.0 A40 40 0 0 0 15.3 -28.1 Z" fill="#000" fill-opacity=".20"/><ellipse cx="-12" cy="-15" rx="8" ry="5.5" transform="rotate(-40 -12 -15)" fill="#fff" fill-opacity=".9"/><circle r="32" fill="none" stroke="#3b3a36" stroke-width="2.4"/></g>',
    'ball-down': '<ellipse cx="9.0" cy="-2.0" rx="34.0" ry="9.0" fill="#8a6f3c" fill-opacity=".30"/><g transform="translate(0 -32.0) scale(1)"><g transform="rotate(70)"><circle r="32" fill="#fff"/><path d="M-10 -30.4 Q-34 0 -10 30.4 Q12 0 -10 -30.4 Z M14 -28.8 Q24 0 14 28.8 A32 32 0 0 0 14 -28.8 Z" fill="#cf4a3c"/></g><path d="M15.3 -28.1 A32 32 0 1 1 -30.1 11.0 A40 40 0 0 0 15.3 -28.1 Z" fill="#000" fill-opacity=".20"/><ellipse cx="-12" cy="-15" rx="8" ry="5.5" transform="rotate(-40 -12 -15)" fill="#fff" fill-opacity=".9"/><circle r="32" fill="none" stroke="#3b3a36" stroke-width="2.4"/></g>',
    'cone-up': '<ellipse cx="19.0" cy="-2.7" rx="65.3" ry="16.3" fill="#8a6f3c" fill-opacity=".30"/><g transform="translate(0 -15.0) scale(1.36)" stroke="#3b3a36" stroke-width="2.4" stroke-linejoin="round"><path d="M0 -92 L-34 0 A34 11 0 0 0 34 0 Z" fill="#f3cf5e"/><path d="M0 -92 L10 10.4 A34 11 0 0 0 34 0 Z" fill="#000" fill-opacity=".20" stroke="none"/><path d="M0 -92 L-24 7.7 L-16 9.7 Z" fill="#fff" fill-opacity=".45" stroke="none"/><path d="M0 -92 Q-4 -40 4 11" fill="none" stroke-width="1.4"/></g>',
    'cone-down': '<ellipse cx="0.0" cy="-1.4" rx="73.4" ry="9.5" fill="#8a6f3c" fill-opacity=".30"/><g transform="translate(-65.3 -4.1) rotate(-19) scale(1.36)" stroke="#3b3a36" stroke-width="2.4" stroke-linejoin="round"><path d="M0 0 L92 -34 A12 34 0 0 1 92 34 Z" fill="#f3cf5e"/><path d="M0 0 L92 12 L92 34 Z" fill="#000" fill-opacity=".20" stroke="none"/><path d="M0 0 L84 -25 L86 -14 Z" fill="#fff" fill-opacity=".45" stroke="none"/><ellipse cx="92" rx="12" ry="34" fill="#fae6a6"/></g>',
  };
  const THINGS = { crate: vi ? 'cái thùng' : 'the crate', can: vi ? 'cái lon' : 'the can', ball: vi ? 'quả bóng' : 'the ball', cone: vi ? 'cái nón giấy' : 'the paper cone' };
  const WAYS = { up: vi ? 'đứng lên' : 'stand up', down: vi ? 'nằm xuống' : 'lie down', roll: vi ? 'lăn đi' : 'roll' };
  const PRINTS = {
    square: vi ? 'một hình vuông' : 'a square', squares: vi ? 'nhiều hình vuông nối nhau' : 'squares in a row', circle: vi ? 'một hình tròn nhỏ' : 'a small circle', wide: vi ? 'một hình tròn to' : 'a large circle', line: vi ? 'một vệt mảnh ngắn' : 'a short thin line', long: vi ? 'một vệt mảnh dài' : 'a long thin line',
    stripe: vi ? 'một vệt dài và rộng' : 'a long broad stripe', dent: vi ? 'một vết lõm nhỏ' : 'a small dent', groove: vi ? 'một rãnh dài và hẹp' : 'a long narrow groove', disc: vi ? 'một vòng tròn rất to có chấm ở giữa' : 'a round place, larger than all the others, with a dot in the middle' };
  // For each thing and each way: the print, the three guesses, and what one sees.
  const CASES = {
    crate: {
      up: ['square', ['circle', 'square', 'line'], vi ? 'Cái thùng đứng trên một mặt phẳng. Mặt ấy là hình vuông.' : 'The crate stands on a flat face, and that face is a square.'],
      down: ['square', ['line', 'stripe', 'square'], vi ? 'Giờ nắp đỏ ở bên cạnh. Mặt dưới là một mặt khác, mà vẫn là hình vuông.' : 'The red lid is at the side now. Another face is below, and it is a square too.'],
      roll: ['squares', ['stripe', 'squares', 'square'], vi ? 'Bịch, bịch, bịch. Mỗi lần cái thùng đổ sang mặt bên cạnh là in thêm một hình vuông.' : 'Bump, bump, bump. Each time the crate falls on its next face, and each face leaves a square.'] },
    can: {
      up: ['circle', ['square', 'dent', 'circle'], vi ? 'Cái lon đứng trên một đầu phẳng. Đầu ấy là hình tròn.' : 'The can stands on its flat end, and that end is a circle.'],
      down: ['line', ['line', 'circle', 'stripe'], vi ? 'Cái lon nằm trên mặt cong. Chỉ in được một vệt mảnh thôi.' : 'The can lies on its curved side. Only a thin line of it touches the sand.'],
      roll: ['stripe', ['groove', 'line', 'stripe'], vi ? 'Cái lon đang lăn. Vệt mảnh này sát vệt mảnh kia, thành một vệt rộng.' : 'The can rolls. Thin line comes beside thin line, and together they are broad.'] },
    ball: {
      up: ['dent', ['circle', 'dent', 'line'], vi ? 'Quả bóng không có mặt phẳng nào. Chỉ một chỗ nhỏ chạm xuống cát.' : 'The ball has no flat face. Only one small place of it touches the sand.'],
      down: ['dent', ['dent', 'line', 'circle'], vi ? 'Quả bóng đứng hay nằm thì trông cũng thế.' : 'A ball that lies down looks like a ball that stands.'],
      roll: ['groove', ['stripe', 'squares', 'groove'], vi ? 'Quả bóng đang lăn. Vết lõm nhỏ chạy theo suốt dọc đường.' : 'The ball rolls, and its small dent goes with it all the way.'] },
    cone: {
      up: ['wide', ['line', 'wide', 'disc'], vi ? 'Cái nón đứng trên mặt phẳng duy nhất. Mặt ấy là hình tròn, to hơn hình tròn của cái lon.' : 'The cone stands on its one flat face. That face is a circle, wider than the one of the can.'],
      down: ['long', ['wide', 'stripe', 'long'], vi ? 'Cái nón nằm nghiêng, in ra một vệt mảnh từ đầu nhọn đến vành nón.' : 'The cone lies on its side. From the point to the edge, only a thin line touches the sand.'],
      roll: ['disc', ['stripe', 'disc', 'groove'], vi ? 'Cái nón không lăn thẳng được. Đầu nhọn ở yên một chỗ, còn vành nón chạy vòng quanh.' : 'The cone cannot roll straight on. Its point stays where it is, and its wide end runs round it.'] } };
  let thing = 'can', way = 'up', guess = null, made = 0;

  const round = (x, y, r) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
  const bar = (x, y, w, h) => `M${x} ${y} h${w} v${h} h${-w} Z`;
  // A print that is pressed into the sand: dark at its upper left edge, light at its lower right edge.
  function dent(d) {
    const id = `print-${++made}`, clip = el('clipPath', { id }, el('path', { d }));
    return el('g', {}, clip, el('path', { d, fill: '#fbf1d6', transform: 'translate(3.5 3.5)' }), el('g', { 'clip-path': `url(#${id})` }, el('path', { d, fill: '#b0925a' }), el('path', { d, fill: '#d6bc82', transform: 'translate(7 7)' })),
      el('path', { d, fill: 'none', stroke: EDGE, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  }
  const print = {
    square: () => [dent(bar(-35, -35, 70, 70))], squares: () => [-2, -1, 0, 1, 2].map(i => dent(bar(i * 70 - 35, -35, 70, 70))), circle: () => [dent(round(0, 0, 32))], wide: () => [dent(round(0, 0, 46))], line: () => [dent(bar(-42, -5, 84, 10))], long: () => [dent(bar(-66, -5, 132, 10))],
    stripe: () => [dent(bar(-180, -42, 360, 84))], dent: () => [dent(round(0, 0, 11))], groove: () => [dent('M-172 -8 h344 a8 8 0 0 1 0 16 h-344 a8 8 0 0 1 0 -16 Z')],
    disc: () => [dent(round(0, 0, 132)), el('path', { d: Array.from({ length: 24 }, (_, i) => `M0 0 L${(127 * Math.cos(i * Math.PI / 12)).toFixed(1)} ${(127 * Math.sin(i * Math.PI / 12)).toFixed(1)}`).join(' '), stroke: EDGE, 'stroke-width': 1.3, 'stroke-opacity': .6, fill: 'none' }), el('circle', { r: 6, fill: '#8a6f3c' })] };
  function draw(name, x, y) { const g = el('g', { transform: `translate(${x} ${y}) scale(.9)` }); g.innerHTML = DRAWN[name]; return g; }

  const svg = el('svg', { viewBox: '0 0 640 400', role: 'img', style: 'touch-action:auto;border-radius:10px' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), label = s => el('span', { style: 'flex:1 0 100%' }, s);
  const buttons = (list, set) => Object.keys(list).map(k => el('button', { type: 'button', 'data-key': k, onclick: () => { set(k); guess = null; show(); } }, list[k]));
  const things = buttons(THINGS, k => { thing = k; }), ways = buttons(WAYS, k => { way = k; }), guesses = el('div', { class: 'row' });
  const small = name => { const wide = ['stripe', 'groove', 'squares'].includes(name); return el('svg', { viewBox: wide ? '-190 -100 380 200' : name === 'disc' ? '-155 -141 310 282' : '-75 -68 150 136', 'aria-hidden': 'true', style: `width:${wide ? 84 : 64}px;height:52px;margin:0;touch-action:auto;background:#ecd9ac;border-radius:6px` }, ...print[name]()); };

  function show() {
    const [right, three, why] = CASES[thing][way], pose = `${thing}-${way === 'up' || (way === 'roll' && thing === 'crate') ? 'up' : 'down'}`, kids = [el('rect', { width: 640, height: 400, fill: '#ecd9ac' })];
    const who = THINGS[thing], Who = who[0].toUpperCase() + who.slice(1);
    if (guess === null) {
      kids.push(draw(pose, 320, 170), el('line', { x1: 320, y1: 196, x2: 320, y2: 262, stroke: '#c2410c', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '1 11' }), el('polygon', { points: '320,288 308,264 332,264', fill: '#c2410c' }));
      say.textContent = vi ? `${Who} sắp ${way === 'roll' ? 'lăn đi' : way === 'up' ? 'đứng lên cát' : 'nằm xuống cát'}. Em đoán xem trên cát sẽ có dấu gì?` : `${Who} is going to ${way === 'roll' ? 'roll over the sand' : way === 'up' ? 'stand up in the sand' : 'lie down in the sand'}. What will it leave?`;
    } else {
      const g = el('g', { transform: right === 'disc' ? 'translate(350 260) scale(.9)' : 'translate(320 290) scale(.9)' }, ...print[right]());
      const end = way === 'roll' && thing !== 'cone' ? 560 : 100;
      kids.push(g, draw(pose, way === 'roll' && thing !== 'cone' ? 540 : 110, way === 'roll' && thing !== 'cone' ? 160 : 150));
      if (way === 'roll' && thing !== 'cone') kids.push(Tales.arrow(120, 128, end - 130, 128, '#c2410c', 5));
      const same = guess === right;
      say.textContent = (vi ? `Trên cát có ${PRINTS[right]}. ${why} ` : `In the sand you see ${PRINTS[right]}. ${why} `) + (same ? (vi ? 'Đúng cái dấu em đã chỉ.' : 'It is the print that you pointed at.') : (vi ? `Em đã chỉ vào ${PRINTS[guess]}. Em xem lại chỗ nào của ${who} chạm xuống cát nhé.` : `You pointed at ${PRINTS[guess]}. Look which part of ${who} touches the sand.`));
    }
    svg.setAttribute('aria-label', guess === null ? (vi ? `${Who} ở phía trên mặt cát phẳng` : `${Who} above the smooth sand`) : (vi ? `Trên cát có ${PRINTS[right]}, bên cạnh là ${who}` : `${PRINTS[right]} in the sand, and ${who} beside it`));
    svg.replaceChildren(...kids);
    things.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.key === thing)));
    ways.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.key === way)));
    guesses.replaceChildren(label(guess === null ? (vi ? 'Em đoán dấu nào?' : 'Which print do you guess?') : (vi ? 'Muốn chơi tiếp thì chọn thứ khác hoặc cách khác.' : 'To go on, take another thing or another way.')),
      ...three.map(name => { const b = el('button', { type: 'button', style: 'padding:.3rem', 'aria-label': PRINTS[name], 'aria-pressed': String(name === guess), onclick: () => { guess = name; show(); } }, small(name)); b.disabled = guess !== null; return b; }));
  }
  box.append(svg, say, guesses, el('div', { class: 'row' }, label(vi ? 'Thứ nào?' : 'Which thing?'), ...things), el('div', { class: 'row' }, label(vi ? 'Làm gì?' : 'Which way?'), ...ways)); show();
});
