Tales.start('enough-digits', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', PHI = 1618033988749894848204587n, P = 24;
  const STEPS = [4, 10, 16, 32, 48], count = n => { let a = 1n, b = 1n; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; };
  const group = v => { const s = String(v < 0n ? -v : v).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ','); return v < 0n ? '−' + s : s; };
  let n = 10, k = 1; const best = {};
  // Edmund's number: phi cut to k places and rounded, as a whole number of 10^-k
  const cut = () => { const u = 10n ** BigInt(P - k); return (PHI + u / 2n) / u; };
  function edmund() {
    // p^(n+1) / (2p - 1) with p = c / 10^k, worked out exactly and then rounded
    const c = cut(), d = 10n ** BigInt(k), top = c ** BigInt(n + 1), low = (2n * c - d) * d ** BigInt(n);
    return (2n * top + low) / (2n * low);
  }
  const phi = () => { const s = String(cut()); return s[0] + (vi ? ',' : '.') + s.slice(1); };
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rowN = el('div', { class: 'row' }), rowK = el('div', { class: 'row' }), table = el('table', {});
  const pic = el('svg', { viewBox: '0 0 440 96', width: '100%', style: 'max-width:520px', 'aria-hidden': 'true' });
  const button = (s, f, on) => el('button', { type: 'button', onclick: f, ...(on === undefined ? {} : { 'aria-pressed': String(on) }) }, s);
  const line = (a, b) => el('tr', {}, el('th', { scope: 'row' }, a), el('td', {}, b));
  function draw(first) {
    const e = edmund(), w = count(n), off = e - w, ok = off === 0n;
    rowN.replaceChildren(...STEPS.map(s => button(t(`${s} steps`, `${s} bước`), () => { n = s; draw(); }, s === n)));
    rowK.replaceChildren(button(t('one place less', 'bớt một chữ số'), () => { if (k > 1) k--; draw(); }), button(t('one place more', 'thêm một chữ số'), () => { if (k < 14) k++; draw(); }));
    pic.replaceChildren(el('rect', { x: 20, y: 10, width: 400, height: 76, rx: 5, fill: '#8a6436', stroke: INK, 'stroke-width': 2 }), el('rect', { x: 30, y: 20, width: 380, height: 56, fill: '#3f4a45' }),
      el('text', { x: 220, y: 59, 'text-anchor': 'middle', 'font-size': 32, fill: ok ? '#bfe3a8' : '#fff' }, phi()));
    table.replaceChildren(line(t('Edmund', 'Ông Edmund'), group(e)), line(t('the true count', 'số đúng'), group(w)), line(t('Edmund is off by', 'ông Edmund lệch'), off > 0n ? '+' + group(off) : group(off)));
    if (first) { say.textContent = t('Edmund keeps one place after the point. Add places until he is right, and then try a longer path.', 'Ông Edmund giữ một chữ số sau dấu phẩy. Hãy thêm chữ số đến khi ông đúng, rồi thử một lối đi dài hơn.'); return; }
    const places = t(k === 1 ? '1 place' : `${k} places`, `${k} chữ số`);
    if (!ok) { say.textContent = off > 0n ? t(`Too many. With ${places} the number is a little too large, and he multiplies by it again and again.`, `Thừa. Với ${places} thì con số hơi to quá, mà ông cứ nhân mãi với nó.`) : t(`Too few. With ${places} the number is a little too small, and he multiplies by it again and again.`, `Thiếu. Với ${places} thì con số hơi bé quá, mà ông cứ nhân mãi với nó.`); return; }
    best[n] = Math.min(best[n] ?? 99, k);
    const list = STEPS.filter(s => best[s]).map(s => t(`${s} steps with ${best[s]}`, `${s} bước cần ${best[s]}`)).join(', ');
    say.textContent = t(`Right, with ${places}. Your best so far, in places after the point: ${list}. Would fewer do?`, `Đúng, với ${places}. Ít nhất bạn tìm được đến giờ, tính theo chữ số sau dấu phẩy: ${list}. Bớt nữa có được không?`);
  }
  box.append(rowN, pic, rowK, el('div', { style: 'overflow-x:auto' }, table), say);
  draw(true);
});
