// ===== Chess Mind: board-vision trainers (find square, name square, blind colour, blind geometry, piece memory) =====
const FILES = 'abcdefgh';
const sqName = (f, r) => FILES[f] + (r + 1);
const sqXY = s => [FILES.indexOf(s[0]), +s[1] - 1];
const isLight = s => { const [f, r] = sqXY(s); return (f + r) % 2 === 1; };
const randSq = () => sqName(Math.floor(Math.random() * 8), Math.floor(Math.random() * 8));
const PIECE = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙', k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const PNAME = { K: 'белый король', Q: 'белый ферзь', R: 'белая ладья', B: 'белый слон', N: 'белый конь', P: 'белая пешка', k: 'чёрный король', q: 'чёрный ферзь', r: 'чёрная ладья', b: 'чёрный слон', n: 'чёрный конь', p: 'чёрная пешка' };
const sayChess = s => Speech.say(s[0].toUpperCase() + ' ' + s[1], { rate: 0.9 });

function drawBoard(el, o = {}) {
  let h = '';
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    const f = o.flip ? 7 - col : col, r = o.flip ? row : 7 - row, s = sqName(f, r), light = (f + r) % 2 === 1;
    const coord = o.coords ? `${row === 7 ? `<span class="cf f">${FILES[f]}</span>` : ''}${col === 0 ? `<span class="cf r">${r + 1}</span>` : ''}` : '';
    h += `<div class="sqr ${light ? 'l' : 'd'}${o.blind ? ' blind' : ''}" data-sq="${s}">${coord}${o.pieces && o.pieces[s] ? `<span style="color:${o.pieces[s] === o.pieces[s].toUpperCase() ? '#fff' : '#111'};text-shadow:0 0 2px ${o.pieces[s] === o.pieces[s].toUpperCase() ? '#000' : '#fff'}">${PIECE[o.pieces[s]]}</span>` : ''}</div>`;
  }
  el.innerHTML = h;
  el.onclick = e => { const q = e.target.closest('.sqr'); if (q && o.onClick) o.onClick(q.dataset.sq, q); };
}
const flash = (el, s, cls, ms = 450) => { const q = $(`[data-sq="${s}"]`, el); if (q) { q.classList.add(cls); setTimeout(() => q.classList.remove(cls), ms); } };
function saveBest(game, score) { const B = Store.get('chess.best', {}); const nb = score > (B[game] || 0); if (nb) { B[game] = score; Store.set('chess.best', B); } const H = Store.get('chess.hist', []); H.unshift({ d: new Date().toISOString(), game, score }); Store.set('chess.hist', H.slice(0, 200)); track('chess', 3); return nb; }

Modules.chess = v => {
  v.innerHTML = `<div class="kicker">Board vision</div><h1>Chess Mind</h1>
  <p class="muted">Цель — чтобы при слове «h5» поле сразу вспыхивало в голове. Сначала с доской и координатами, потом без координат, потом вообще без доски.</p>
  <div class="tabs" id="ct"></div><div id="cb"></div>`;
  tabs($('#ct', v), [['find', '🎯 Найди поле'], ['name', '🔤 Назови поле'], ['color', '◐ Цвет вслепую'], ['geo', '🧠 Геометрия вслепую'], ['mem', '👁 Память позиции'], ['stats', '📈 Рекорды']], 'chess', t => ChessViews[t]($('#cb', v)));
};

const ChessViews = {
  // 1) A square is called (text and/or voice) — click it as fast as you can
  find(h) {
    const B = Store.get('chess.best', {}); let o = Store.get('chess.opt', { coords: false, flip: false, voice: true, hideText: false }), running = false, score = 0, miss = 0, target, end, tm;
    h.innerHTML = `<div class="chess-wrap"><div class="board" id="bd"></div><div>
      <div class="card"><div class="call" id="call">e4</div><p class="small muted" style="text-align:center" id="cinfo">Нажми «Старт» — 30 секунд, кликай названные поля</p>
      <div class="row" style="justify-content:center"><button class="btn gold big" id="go">Старт ⚡</button></div>
      <div class="row" style="justify-content:space-around;margin-top:14px"><div style="text-align:center"><div class="stat" id="sc">0</div><span class="small muted">очки</span></div><div style="text-align:center"><div class="stat timer" id="tl">30</div><span class="small muted">сек</span></div><div style="text-align:center"><div class="stat">${B.find || 0}</div><span class="small muted">рекорд</span></div></div></div>
      <div class="card small"><label class="row"><input type="checkbox" id="oc" ${o.coords ? 'checked' : ''}> Показывать координаты (для начала)</label><label class="row"><input type="checkbox" id="of" ${o.flip ? 'checked' : ''}> Играю чёрными (доска перевёрнута)</label><label class="row"><input type="checkbox" id="ov" ${o.voice ? 'checked' : ''}> Озвучивать поле 🔊</label><label class="row"><input type="checkbox" id="oh" ${o.hideText ? 'checked' : ''}> Только на слух (текст скрыт)</label></div></div></div>`;
    const bd = $('#bd', h);
    const render = () => drawBoard(bd, { coords: o.coords, flip: o.flip, onClick: click });
    const next = () => { let s; do s = randSq(); while (s === target); target = s; $('#call', h).textContent = o.hideText ? '🔊' : s; if (o.voice || o.hideText) sayChess(s); };
    const click = (s) => {
      if (!running) return;
      if (s === target) { score++; flash(bd, s, 'hit'); $('#sc', h).textContent = score; next(); }
      else { miss++; flash(bd, s, 'miss'); flash(bd, target, 'target', 700); }
    };
    ['oc', 'of', 'ov', 'oh'].forEach((id, k) => $('#' + id, h).onchange = e => { o[['coords', 'flip', 'voice', 'hideText'][k]] = e.target.checked; Store.set('chess.opt', o); render(); });
    $('#go', h).onclick = () => {
      score = miss = 0; running = true; end = Date.now() + 30000; $('#sc', h).textContent = 0; $('#go', h).disabled = true; next();
      clearInterval(tm); tm = setInterval(() => {
        if (!document.body.contains(h)) return clearInterval(tm);
        const left = Math.ceil((end - Date.now()) / 1000); $('#tl', h).textContent = Math.max(0, left);
        if (left <= 0) { clearInterval(tm); running = false; $('#go', h).disabled = false; const nb = saveBest('find', score);
          $('#call', h).textContent = score; $('#cinfo', h).innerHTML = `${nb ? '🏆 Новый рекорд! ' : ''}Попаданий: <b>${score}</b>, ошибок: <b>${miss}</b>, точность ${score + miss ? Math.round(score / (score + miss) * 100) : 0}%`; }
      }, 200);
    };
    render();
  },

  // 2) A square is highlighted on a board without coordinates — type its name
  name(h) {
    let o = Store.get('chess.opt', {}), score = 0, n = 0, target, t0 = Date.now(), times = [];
    h.innerHTML = `<div class="chess-wrap"><div class="board" id="bd"></div><div class="card">
      <p class="muted">Подсвечено поле. Как оно называется? Набери с клавиатуры (например <b>h5</b>) и Enter.</p>
      <input id="ni" maxlength="2" style="font-size:40px;width:140px;text-align:center;font-family:var(--serif)" autocomplete="off" placeholder="??">
      <div id="nr" class="res" style="min-height:28px"></div>
      <div class="row small muted"><span>Счёт: <b id="ns">0/0</b></span><span>Средн. время: <b id="nt">—</b></span><label><input type="checkbox" id="nf" ${o.flip ? 'checked' : ''}> чёрными</label></div>
      <button class="btn ghost" id="nend" style="margin-top:12px">Завершить и сохранить</button></div></div>`;
    const bd = $('#bd', h);
    const next = () => { target = randSq(); drawBoard(bd, { flip: o.flip }); $(`[data-sq="${target}"]`, bd).innerHTML = '<span class="dot"></span>'; t0 = Date.now(); $('#ni', h).value = ''; $('#ni', h).focus(); };
    $('#ni', h).oninput = e => {
      const v = e.target.value.toLowerCase().trim(); if (!/^[a-h][1-8]$/.test(v)) return;
      n++; const good = v === target; score += good; times.push((Date.now() - t0) / 1000);
      $('#nr', h).className = 'res ' + (good ? 'good' : 'bad'); $('#nr', h).textContent = good ? `✓ ${target}` : `✗ это ${target} (ты написала ${v})`;
      flash(bd, target, good ? 'hit' : 'miss', 600); sayChess(target);
      $('#ns', h).textContent = `${score}/${n}`; $('#nt', h).textContent = (times.reduce((a, b) => a + b, 0) / times.length).toFixed(1) + ' с';
      setTimeout(next, good ? 350 : 1100);
    };
    $('#nf', h).onchange = e => { o.flip = e.target.checked; Store.set('chess.opt', o); next(); };
    $('#nend', h).onclick = () => { if (n) { saveBest('name', score); toast(`Сохранено: ${score}/${n}`); } ChessViews.name(h); };
    next();
  },

  // 3) No board: is the square light or dark?
  color(h) {
    let score = 0, n = 0, target, running = false, end, tm;
    const B = Store.get('chess.best', {});
    h.innerHTML = `<div class="card" style="max-width:560px;margin:auto;text-align:center"><p class="muted">Без доски! Какого цвета поле? 30 секунд.</p>
      <div class="call" id="cc">h5</div><div class="bigchoice" style="margin:20px 0"><button class="light-b" id="cl">Светлое</button><button class="dark-b" id="cd">Тёмное</button></div>
      <div class="row" style="justify-content:space-around"><span>Очки: <b id="cs">0</b></span><span class="timer" id="ct2">30</span><span>Рекорд: <b>${B.color || 0}</b></span></div>
      <button class="btn gold" id="cgo" style="margin-top:14px">Старт ⚡</button>
      <details style="margin-top:16px;text-align:left"><summary class="small" style="cursor:pointer">Подсказка-правило</summary><p class="small">a1 — тёмное, h1 — светлое. Пронумеруй вертикали a=1…h=8. Если (буква + цифра) <b>чётное</b> — поле тёмное, нечётное — светлое. h5: 8+5=13 → светлое. Лучше всего запомнить «тёмные диагонали» a1–h8 и «светлые» h1–a8.</p></details></div>`;
    const next = () => { target = randSq(); $('#cc', h).textContent = target; };
    const ans = light => { if (!running) return; n++; const good = isLight(target) === light; score += good; $('#cs', h).textContent = score; if (!good) toast(`${target} — ${isLight(target) ? 'светлое' : 'тёмное'}`); next(); };
    $('#cl', h).onclick = () => ans(true); $('#cd', h).onclick = () => ans(false);
    h.tabIndex = 0; h.onkeydown = e => { if (e.key === 'ArrowLeft') ans(true); if (e.key === 'ArrowRight') ans(false); };
    $('#cgo', h).onclick = () => { score = n = 0; running = true; end = Date.now() + 30000; $('#cs', h).textContent = 0; next(); h.focus(); clearInterval(tm);
      tm = setInterval(() => { if (!document.body.contains(h)) return clearInterval(tm); const l = Math.ceil((end - Date.now()) / 1000); $('#ct2', h).textContent = Math.max(0, l);
        if (l <= 0) { clearInterval(tm); running = false; const nb = saveBest('color', score); $('#cc', h).textContent = `${score}/${n}`; toast(nb ? '🏆 Новый рекорд!' : 'Время!'); } }, 200); };
    next();
  },

  // 4) No board: geometry questions (diagonals, knight moves, lines)
  geo(h) {
    let score = 0, n = 0;
    const Q = [
      () => { const a = randSq(); let b; const [f, r] = sqXY(a), d = 1 + Math.floor(Math.random() * 5), sf = pick([-1, 1]), sr = pick([-1, 1]); const ok = Math.random() < .5;
        b = ok && f + sf * d >= 0 && f + sf * d < 8 && r + sr * d >= 0 && r + sr * d < 8 ? sqName(f + sf * d, r + sr * d) : randSq();
        const [g, s] = sqXY(b); return [`${a} и ${b} на одной диагонали?`, a !== b && Math.abs(f - g) === Math.abs(r - s), `Диагональ: разница по буквам = разнице по цифрам.`]; },
      () => { const a = randSq(), [f, r] = sqXY(a); const moves = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].map(([x, y]) => [f + x, r + y]).filter(([x, y]) => x >= 0 && x < 8 && y >= 0 && y < 8);
        const ok = Math.random() < .5, b = ok ? sqName(...pick(moves)) : randSq(), [g, s] = sqXY(b); const res = (Math.abs(f - g) === 1 && Math.abs(r - s) === 2) || (Math.abs(f - g) === 2 && Math.abs(r - s) === 1);
        return [`Конь на ${a}. Может пойти на ${b} одним ходом?`, res, 'Конь: 2 по одной оси + 1 по другой. Всегда меняет цвет поля.']; },
      () => { const a = randSq(), b = randSq(); return [`${a} и ${b} одного цвета?`, isLight(a) === isLight(b), 'Сравни чётность (буква+цифра).']; },
      () => { const a = randSq(), [f, r] = sqXY(a), ok = Math.random() < .5, b = ok ? (Math.random() < .5 ? sqName(f, Math.floor(Math.random() * 8)) : sqName(Math.floor(Math.random() * 8), r)) : randSq(), [g, s] = sqXY(b);
        return [`Ладья на ${a} атакует ${b} (доска пустая)?`, a !== b && (f === g || r === s), 'Ладья: та же буква или та же цифра.']; },
      () => { const a = randSq(), [f, r] = sqXY(a); const b = randSq(), [g, s] = sqXY(b); return [`Ферзь на ${a} атакует ${b} (доска пустая)?`, a !== b && (f === g || r === s || Math.abs(f - g) === Math.abs(r - s)), 'Ферзь = ладья + слон.']; },
    ];
    const round = () => {
      const [q, ans, tip] = pick(Q)();
      h.innerHTML = `<div class="card" style="max-width:640px;margin:auto;text-align:center"><p class="muted small">Представь доску в голове. Не подглядывай 🙂</p>
        <p class="q" style="font-size:28px">${q}</p><div class="bigchoice"><button class="light-b" id="gy">Да</button><button class="dark-b" id="gn">Нет</button></div><div id="gr" style="min-height:70px"></div><p class="small muted">Счёт: ${score}/${n}</p>
        <button class="btn ghost" id="gs">Сохранить результат</button></div>`;
      const go = a => { n++; const good = a === ans; score += good; track('chess');
        $('#gr', h).innerHTML = `<p class="res ${good ? 'good' : 'bad'}">${good ? '✓ Верно' : '✗ Неверно — ответ: ' + (ans ? 'да' : 'нет')}</p><p class="small muted">${tip}</p>`; setTimeout(round, good ? 700 : 2200); };
      $('#gy', h).onclick = () => go(true); $('#gn', h).onclick = () => go(false);
      $('#gs', h).onclick = () => { if (n) { saveBest('geo', score); toast(`Сохранено: ${score}/${n}`); score = n = 0; round(); } };
    };
    round();
  },

  // 5) See a position for a few seconds, then answer where pieces stand
  mem(h) {
    let lvl = Store.get('chess.memlvl', 3);
    const start = () => {
      const pieces = {}, keys = shuffle(Object.keys(PIECE)).slice(0, lvl); keys.forEach(k => { let s; do s = randSq(); while (pieces[s]); pieces[s] = k; });
      const secs = 3 + lvl;
      h.innerHTML = `<div class="chess-wrap"><div class="board" id="bd"></div><div class="card"><div class="kicker">Уровень: ${lvl} фигур</div><p id="mi">Запомни позицию: <b class="timer" id="mt">${secs}</b> с</p><div id="mq"></div></div></div>`;
      const bd = $('#bd', h); drawBoard(bd, { pieces, coords: true });
      let left = secs; const tm = setInterval(() => { left--; const t = $('#mt', h); if (!t) return clearInterval(tm); t.textContent = left; if (left <= 0) { clearInterval(tm); ask(); } }, 1000);
      const ask = () => {
        drawBoard(bd, { coords: false }); let i = 0, right = 0; const order = shuffle(Object.entries(pieces));
        const q = () => {
          if (i >= order.length) { const nlvl = right === order.length ? Math.min(10, lvl + 1) : Math.max(2, lvl - (right < order.length / 2 ? 1 : 0));
            drawBoard(bd, { pieces, coords: true }); saveBest('mem', lvl * (right === order.length ? 1 : 0));
            $('#mq', h).innerHTML = `<p class="res ${right === order.length ? 'good' : 'bad'}">${right}/${order.length} верно</p><p class="small muted">${nlvl > lvl ? 'Уровень повышен ⬆️' : nlvl < lvl ? 'Уровень понижен' : ''}</p><button class="btn" id="mn">Ещё раз</button>`;
            lvl = nlvl; Store.set('chess.memlvl', lvl); $('#mn', h).onclick = start; return; }
          const [sq, p] = order[i];
          $('#mi', h).innerHTML = `Где стоит <b>${PNAME[p]}</b> ${PIECE[p]}? Нажми на поле.`;
          $('#mq', h).innerHTML = `<p class="small muted">${i + 1} / ${order.length}</p>`;
          bd.onclick = e => { const c = e.target.closest('.sqr'); if (!c) return; const good = c.dataset.sq === sq; right += good; flash(bd, c.dataset.sq, good ? 'hit' : 'miss', 700); if (!good) flash(bd, sq, 'target', 900); sayChess(sq); i++; setTimeout(q, good ? 400 : 1000); };
        };
        q();
      };
    };
    h.innerHTML = `<div class="card" style="max-width:600px"><h3 style="margin-top:0">Память позиции</h3><p>На доске появятся фигуры на несколько секунд. Потом они исчезнут — нужно указать, где стояла каждая. Каждый правильный раунд добавляет фигуру.</p><button class="btn gold big" id="ms">Начать (уровень ${lvl})</button></div>`;
    $('#ms', h).onclick = start;
  },

  stats(h) {
    const B = Store.get('chess.best', {}), H = Store.get('chess.hist', []);
    const N = { find: '🎯 Найди поле (30 с)', name: '🔤 Назови поле', color: '◐ Цвет вслепую (30 с)', geo: '🧠 Геометрия', mem: '👁 Память (уровень)' };
    h.innerHTML = `<div class="grid">${Object.keys(N).map(k => `<div class="card"><div class="small muted">${N[k]}</div><div class="stat">${B[k] || 0}</div></div>`).join('')}</div>
    <div class="card" style="margin-top:16px"><h3 style="margin-top:0">История (на всех устройствах)</h3>${H.length ? `<div class="tbl"><table><tr><th>Дата</th><th>Игра</th><th>Результат</th></tr>${H.slice(0, 30).map(x => `<tr><td class="small">${new Date(x.d).toLocaleString('ru-RU')}</td><td>${N[x.game] || x.game}</td><td><b>${x.score}</b></td></tr>`).join('')}</table></div>` : '<p class="muted">Пока пусто.</p>'}</div>`;
  }
};
