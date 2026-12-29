Tales.start('first-instant', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 250;
  const N = vi ? { p: 'con ngựa', m: 'con ngựa cái', g: 'con ngỗng', c: 'con mèo', w: 'bác gác đêm' } : { p: 'the pony', m: 'the mare', g: 'the goose', c: 'the cat', w: 'the watchman' };
  const PAIRS = [                                                              // upper, lower, their ways in metres (coefficients of 1, t, t², t³), and the true answer
    { a: N.p, b: N.m, f: [0, 0, 60, -10], g: [0, 0, 30, 10], is: 2, tag: vi ? 'Con ngựa và ngựa cái' : 'Pony and mare' },
    { a: N.c, b: N.w, f: [0, 45, -15], g: [0, 15, 15], is: 3, tag: vi ? 'Mèo và bác gác đêm' : 'Cat and watchman' },
    { a: N.p, b: N.m, f: [10, 0, 60, -10], g: [20, 0, 30, 10], is: .5, tag: vi ? 'Đứng cách cổng 10 và 20 mét' : 'Ten and twenty metres ahead' },
    { a: N.g, b: N.m, f: [0, 40], g: [0, 0, 30, 10], is: Infinity, tag: vi ? 'Ngỗng và ngựa cái' : 'Goose and mare' },
  ];
  const at = (p, t) => p.reduce((s, c, k) => s + c * t ** k, 0), down = p => p.slice(1).map((c, k) => c * (k + 1));
  const TIMES = [1, .5, .3, .1, .05, .03, .01, .001, 0];
  let i = 0, k = 0, floor = 0, bet = 1, wrong = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Hai con vật và số lần nhanh hơn' : 'The two animals, and how many times as far' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (a, b, s, size = 15, c = '#3b3a36', p = 'middle') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': p, fill: c }, s);
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const show = x => Math.abs(x) >= 1000 || Number.isInteger(x) ? num(Math.round(x), 0) : num(x, Math.max(2, 1 - Math.floor(Math.log10(Math.abs(x)))));
  const both = () => { let f = PAIRS[i].f, g = PAIRS[i].g; for (let n = 0; n < floor; n++) { f = down(f); g = down(g); } return [f, g]; };
  function draw() {
    const P = PAIRS[i], T = TIMES[k], [f, g] = both(), a = at(f, T), b = at(g, T), q = a / b, c = [], top = Math.max(...TIMES.flatMap(u => [at(f, u), at(g, u)]));
    const zoom = T ? Math.max(a, b) : top, X = s => 24 + Math.min(1, s / (zoom || 1)) * 290;
    c.push(el('line', { x1: 24, y1: 14, x2: 24, y2: 128, stroke: '#5a3d28', 'stroke-width': 5 }));
    for (const [y, s, name, col] of [[34, a, P.a, '#c2410c'], [92, b, P.b, '#1d4ed8']]) {
      c.push(el('rect', { x: 24, y, width: Math.max(0, X(s) - 24), height: 24, fill: col, 'fill-opacity': .75 }), t(28, y - 5, name, 15, col, 'start'), t(390, y + 18, show(s), 16, col, 'end'));
    }
    const V = x => 40 + Math.max(0, Math.min(4, x)) * 80;                       // the scale of the bet, from 0 to 4
    c.push(el('line', { x1: V(0), y1: 196, x2: V(4), y2: 196, stroke: '#3b3a36', 'stroke-width': 2 }));
    for (let n = 0; n < 5; n++) c.push(el('line', { x1: V(n), y1: 190, x2: V(n), y2: 202, stroke: '#3b3a36', 'stroke-width': 2 }), t(V(n), 222, n));
    c.push(el('path', { d: `M${V(bet)} 190 l-8 -16 h16 Z`, fill: '#c79a2b', stroke: '#3b3a36' }));
    if (Number.isFinite(q)) c.push(el('circle', { cx: q > 4 ? 392 : V(q), cy: 196, r: 8, fill: '#4d7c5a', stroke: '#fffdf7', 'stroke-width': 2 }));
    c.push(t(210, 244, (vi ? ['đường đi, mét', 'vận tốc, mét một phút', 'vận tốc của vận tốc'] : ['ways, in metres', 'speeds, in metres a minute', 'speeds of the speeds'])[floor], 14));
    svg.replaceChildren(...c);
    const ok = floor === 0 || !wrong, hit = Math.abs(bet - P.is) < .01;
    let s;
    if (T) s = (vi ? `Sau ${show(T)} phút: ${show(a)} : ${show(b)}, tức là ${show(q)} lần.` : `After ${show(T)} ${T === 1 ? 'minute' : 'minutes'}: ${show(a)} to ${show(b)}, and this is ${show(q)} times.`) + (wrong ? (vi ? ' Nhưng ở tầng trên đã có cái để nhìn rồi.' : ' But on the floor above there was something to see.') : '');
    else if (!a && !b) s = vi ? '0 : 0. Số nào cũng đúng, nên không có câu trả lời. Hãy xuống một tầng.' : '0 to 0. Any number is right, so this is no answer. Go one floor down.';
    else if (!b) s = vi ? `${show(a)} : 0. Không có số nào đủ lớn. Đấy là lý do có điều mười một.` : `${show(a)} to 0. No number is large enough. That is why there is a paragraph eleven.`;
    else if (!ok) s = vi ? `${show(a)} : ${show(b)}, tức là ${show(q)}. Sai! Ở tầng trên không phải là 0 : 0, chỉ việc nhìn thôi.` : `${show(a)} to ${show(b)}, and this is ${show(q)}. Wrong! On a floor above it was not 0 to 0, and one could simply look.`;
    else s = (vi ? `${show(a)} : ${show(b)}, tức là đúng ${show(q)}. ` : `${show(a)} to ${show(b)}, and this is exactly ${show(q)}. `) + (hit ? (vi ? 'Bạn cược đúng rồi!' : 'You won your bet!') : (vi ? `Bạn đã cược ${show(bet)}.` : `Your bet was ${show(bet)}.`));
    say.textContent = s;
    time.value = k; time.setAttribute('aria-valuetext', show(T)); wager.value = bet;
    pairs.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    lift.disabled = !floor; stairs.disabled = floor === 2;
  }
  const go = d => { const [f, g] = both(); if (d > 0 && (at(f, 0) || at(g, 0))) wrong = true; floor += d; if (!floor) wrong = false; draw(); };
  const pairs = PAIRS.map((P, n) => button(P.tag, () => { i = n; k = 0; floor = 0; wrong = false; draw(); }));
  const slide = (s, attr, f) => el('label', { style: 'display:flex;gap:.6em;align-items:center;margin:.4em 0' }, s, el('input', { type: 'range', style: 'flex:1 1 0;min-width:0;width:0', oninput: e => { f(+e.target.value); draw(); }, ...attr }));
  const bets = slide(vi ? 'Tôi cược' : 'My bet', { min: 0, max: 4, step: .5, value: bet }, x => { bet = x; }), times = slide(vi ? 'Thời gian về không' : 'Time towards nought', { min: 0, max: TIMES.length - 1, step: 1, value: 0 }, x => { k = x; });
  const wager = bets.querySelector('input'), time = times.querySelector('input');
  const stairs = button(vi ? 'Xuống một tầng' : 'One floor down', () => go(1)), lift = button(vi ? 'Lên một tầng' : 'One floor up', () => go(-1));
  box.append(el('div', { class: 'row' }, ...pairs), svg, say, bets, times, el('div', { class: 'row' }, stairs, lift));
  draw();
});
