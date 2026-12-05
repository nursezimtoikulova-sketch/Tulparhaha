// ===== Listening: mini-lectures (questions → reveal transcript), dictation, "what did you hear?" =====
Modules.listening = v => {
  v.innerHTML = `<div class="kicker">Academic Listening</div><h1>Listening</h1>
  <p class="muted">Слушай мини-лекции, отвечай на вопросы — потом открой транскрипт: нажми на любое слово и увидишь, <b>как оно пишется и что значит</b>.</p>
  <div class="tabs" id="lt"></div><div id="lb"></div>`;
  tabs($('#lt', v), [['lect', '🎓 Лекции'], ['hear', '👂 Что ты услышала?'], ['dict', '⌨️ Диктант']], 'listening', t => ListenViews[t]($('#lb', v)));
};
const sentencesOf = t => t.match(/[^.!?]+[.!?]+/g).map(s => s.trim());
const vocabFor = w => { w = w.toLowerCase(); if (w.length < 3) return null; return VOCAB.find(x => { if (x.w.includes(' ')) return false; const st = x.w.split(' ')[0].toLowerCase(); return w === st || (st.length > 4 && w.startsWith(st.replace(/(e|y)$/, ''))); }); };

function wordPop(el) {
  $$('.pop').forEach(p => p.remove());
  const w = el.textContent.replace(/[^A-Za-z'-]/g, ''), x = vocabFor(w), r = el.getBoundingClientRect();
  Speech.say(w, { rate: 0.8 });
  const p = document.createElement('div'); p.className = 'pop fade';
  p.innerHTML = x ? `<div class="row"><b class="serif" style="font-size:20px">${esc(w)}</b><span class="tag ${x.lvl.toLowerCase()}">${x.lvl}</span>${spk(w)}</div><div class="ru">${esc(x.ru)}</div><div class="small">${esc(x.def)}</div><div class="colls" style="margin-top:6px">${x.col.slice(0, 3).map(c => `<span>${esc(c)}</span>`).join('')}</div>`
    : `<div class="row"><b class="serif" style="font-size:20px">${esc(w)}</b>${spk(w)}</div><div class="small muted">Нет в академическом словаре. <a href="https://dictionary.cambridge.org/dictionary/english-russian/${encodeURIComponent(w.toLowerCase())}" target="_blank" rel="noopener">Cambridge EN–RU ↗</a></div>`;
  document.body.appendChild(p);
  p.style.left = Math.min(innerWidth - 340, Math.max(10, r.left)) + 'px'; p.style.top = Math.max(10, r.bottom + 8 + p.offsetHeight > innerHeight ? r.top - p.offsetHeight - 8 : r.bottom + 8) + 'px';
  setTimeout(() => document.addEventListener('click', function f(e) { if (!p.contains(e.target)) { p.remove(); document.removeEventListener('click', f); } }), 0);
}

const ListenViews = {
  lect(h) {
    const D = Store.get('listen.done', {});
    h.onclick = e => { const c = e.target.closest('[data-l]'); if (c) ListenViews.lecture(h, LISTENING[c.dataset.l]); };
    h.innerHTML = `<div class="grid">${LISTENING.map((l, i) => `<div class="card mod" data-l="${i}"><div class="row small"><span class="tag sage">${esc(l.topic)}</span><span class="tag ${l.lvl.toLowerCase()}">${l.lvl}</span><span class="grow"></span>${D[l.t] != null ? `<span class="known">✓ ${D[l.t]}%</span>` : ''}</div><h3>${esc(l.t)}</h3><div class="small muted">≈ ${Math.round(l.text.split(' ').length / 2.5)} сек · ${l.q.length} вопроса</div></div>`).join('')}</div>`;
  },
  lecture(h, L) {
    h.onclick = null; let playing = false, reveal = false;
    const words = L.text.split(/(\s+)/);
    h.innerHTML = `<button class="chip" id="lback">← Все лекции</button>
    <div class="card" style="margin-top:14px"><div class="row"><span class="tag sage">${esc(L.topic)}</span><span class="tag ${L.lvl.toLowerCase()}">${L.lvl}</span></div><h2 style="margin-top:8px">${esc(L.t)}</h2>
      <div class="player"><button class="play" id="lp">▶</button><div><div class="small muted">Скорость</div><select id="lr"><option value="0.75">0.75×</option><option value="0.9">0.9×</option><option value="1" selected>1×</option><option value="1.1">1.1×</option></select></div>
      <span class="grow"></span><button class="btn ghost" id="ltr">👁 Показать транскрипт</button></div>
      <div id="ltx" class="hidden" style="margin-top:18px"><div class="transcript" id="ltt">${words.map((w, i) => /\S/.test(w) ? `<span class="tw${vocabFor(w.replace(/[^A-Za-z'-]/g, '')) ? ' acad' : ''}" data-i="${i}">${esc(w)}</span>` : w).join('')}</div>
        <p class="small muted">Пунктир — слова из академического словаря. Нажми на любое слово — произношение и перевод.</p>
        <details><summary class="small" style="cursor:pointer">Перевод на русский</summary><p class="ru">${esc(L.ru)}</p></details></div></div>
    <div class="card"><h3 style="margin-top:0">Вопросы</h3><div id="lq"></div></div>`;
    $('#lback', h).onclick = () => { Speech.stop(); ListenViews.lect(h); };
    // char offset → word index, for karaoke highlight
    const offs = []; let pos = 0; words.forEach((w, i) => { offs.push([pos, i]); pos += w.length; });
    $('#lp', h).onclick = () => {
      if (playing) { Speech.stop(); playing = false; $('#lp', h).textContent = '▶'; $('#lp', h).classList.remove('on'); return; }
      playing = true; $('#lp', h).textContent = '❚❚'; $('#lp', h).classList.add('on');
      Speech.say(L.text, { rate: +$('#lr', h).value, onboundary: e => { if (!reveal) return; const o = offs.filter(x => x[0] <= e.charIndex).pop(); $$('.tw.now', h).forEach(x => x.classList.remove('now')); const el = $(`.tw[data-i="${o[1]}"]`, h); el && el.classList.add('now'); },
        onend: () => { playing = false; const b = $('#lp', h); if (b) { b.textContent = '▶'; b.classList.remove('on'); } $$('.tw.now', h).forEach(x => x.classList.remove('now')); track('listening'); } });
    };
    $('#ltr', h).onclick = () => { reveal = !reveal; $('#ltx', h).classList.toggle('hidden', !reveal); $('#ltr', h).textContent = reveal ? '🙈 Скрыть транскрипт' : '👁 Показать транскрипт'; };
    $('#ltt', h).onclick = e => { const t = e.target.closest('.tw'); if (t) { e.stopPropagation(); wordPop(t); } };
    let right = 0, answered = 0;
    $('#lq', h).innerHTML = L.q.map((q, qi) => `<div style="margin-bottom:14px"><b>${qi + 1}. ${esc(q[0])}</b>${q[1].map((o, oi) => `<button class="opt" data-q="${qi}" data-o="${oi}">${esc(o)}</button>`).join('')}</div>`).join('') + '<div id="lres"></div>';
    $$('#lq .opt', h).forEach(b => b.onclick = () => {
      const q = L.q[b.dataset.q], good = +b.dataset.o === q[2]; answered++; right += good;
      $$(`#lq .opt[data-q="${b.dataset.q}"]`, h).forEach(o => { o.disabled = true; if (+o.dataset.o === q[2]) o.classList.add('right'); }); if (!good) b.classList.add('wrong');
      if (answered === L.q.length) { const pct = Math.round(right / L.q.length * 100), D = Store.get('listen.done', {}); D[L.t] = Math.max(D[L.t] || 0, pct); Store.set('listen.done', D); track('listening', 2);
        $('#lres', h).innerHTML = `<p class="res ${pct >= 50 ? 'good' : 'bad'}">${right}/${L.q.length} — теперь открой транскрипт и проверь, что именно было сказано.</p>`; if (!reveal) $('#ltr', h).click(); }
    });
  },

  hear(h) {
    h.onclick = null; let n = 0, ok = 0, mode = 'word';
    const round = () => {
      const x = pick(VOCAB), say = mode === 'word' ? x.w : mode === 'coll' ? pick(x.col).replace(/…|one's/g, '').trim() : x.ex;
      h.innerHTML = `<div class="card" style="text-align:center"><div class="row" style="justify-content:center"><button class="chip ${mode === 'word' ? 'on' : ''}" data-m="word">Слово</button><button class="chip ${mode === 'coll' ? 'on' : ''}" data-m="coll">Коллокация</button><button class="chip ${mode === 'ex' ? 'on' : ''}" data-m="ex">Предложение</button></div>
        <p class="muted small" style="margin-top:14px">Послушай и напиши, что услышала. Потом нажми «Проверить» — увидишь, как это пишется на самом деле.</p>
        <button class="play" id="hp" style="margin:10px auto">▶</button><div><button class="chip" id="hs">🐢 медленно</button></div>
        <input id="hi" style="width:100%;max-width:560px;margin-top:16px;text-align:center;font-size:18px" placeholder="type what you hear…" autocomplete="off">
        <div class="row" style="justify-content:center;margin-top:12px"><button class="btn gold" id="hc">Проверить</button><button class="btn ghost" id="hn">Пропустить →</button></div><div id="hr"></div><p class="small muted">Счёт: ${ok}/${n}</p></div>`;
      const play = r => Speech.say(say, { rate: r }); setTimeout(() => play(), 250);
      $('#hp', h).onclick = () => play(); $('#hs', h).onclick = () => play(0.6);
      $$('[data-m]', h).forEach(b => b.onclick = () => { mode = b.dataset.m; round(); });
      $('#hn', h).onclick = round;
      const check = () => {
        const u = norm($('#hi', h).value), good = u === norm(say); n++; ok += good; track('listening');
        const sw = norm(say).split(' '), uw = u.split(' ');
        $('#hr', h).innerHTML = `<p class="res ${good ? 'good' : 'bad'}">${good ? '✓ Точно!' : 'Вот что было сказано:'}</p>
          <div class="diff serif" style="font-size:24px">${sw.map(w => `<span class="${uw.includes(w) ? 'ok' : 'miss'}">${esc(w)}</span>`).join(' ')} ${spk(say)}</div>
          <div class="card" style="box-shadow:none;text-align:left;margin-top:12px"><b>${esc(x.w)}</b> <span class="muted">${esc(x.pos)}</span> — <span class="ru">${esc(x.ru)}</span><div class="small">${esc(x.def)}</div><div class="small muted">📍 ${esc(x.use)}</div></div>
          <button class="btn" id="hnext" style="margin-top:10px">Дальше →</button>`;
        $('#hnext', h).onclick = round; $('#hnext', h).focus(); $('#hc', h).disabled = true;
      };
      $('#hc', h).onclick = check; $('#hi', h).onkeydown = e => { if (e.key === 'Enter' && !$('#hc', h).disabled) check(); };
      $('#hi', h).focus();
    };
    round();
  },

  dict(h) {
    h.onclick = null;
    const L = pick(LISTENING), S = sentencesOf(L.text); let i = 0;
    const show = () => {
      if (i >= S.length) { h.innerHTML = `<div class="card" style="text-align:center"><h3>Диктант «${esc(L.t)}» завершён 🎉</h3><button class="btn" id="dn">Другая лекция</button></div>`; $('#dn', h).onclick = () => ListenViews.dict(h); track('listening', 3); return; }
      h.innerHTML = `<div class="card"><div class="row small muted"><span>${esc(L.t)}</span><span class="grow"></span><span>Предложение ${i + 1}/${S.length}</span></div><div class="bar" style="margin:10px 0"><i style="width:${i / S.length * 100}%"></i></div>
        <div class="row"><button class="play" id="dp">▶</button><button class="chip" id="dsl">🐢 0.7×</button><span class="small muted">Слушай сколько угодно раз. Пунктуацию можно не ставить.</span></div>
        <textarea id="di" rows="3" style="margin-top:14px" placeholder="Write the sentence…"></textarea>
        <div class="row" style="margin-top:10px"><button class="btn gold" id="dc">Проверить</button><button class="btn ghost" id="dsk">Показать ответ</button></div><div id="dr"></div></div>`;
      const play = r => Speech.say(S[i], { rate: r || 0.9 }); setTimeout(play, 250);
      $('#dp', h).onclick = () => play(); $('#dsl', h).onclick = () => play(0.7);
      const check = () => {
        const sw = norm(S[i]).split(' '), uw = norm($('#di', h).value).split(' '), hit = sw.filter(w => uw.includes(w)).length, pct = Math.round(hit / sw.length * 100);
        $('#dr', h).innerHTML = `<p class="res ${pct >= 90 ? 'good' : 'bad'}">${pct}% слов верно</p><div class="diff" style="font-size:17px;line-height:1.8">${sw.map(w => `<span class="${uw.includes(w) ? 'ok' : 'miss'}">${esc(w)}</span>`).join(' ')}</div><p class="small muted">Красным — пропущенные или написанные иначе слова. Нажми на слово в лекции, чтобы узнать перевод.</p><button class="btn" id="dnx">Следующее →</button>`;
        $('#dnx', h).onclick = () => { i++; show(); }; track('listening');
      };
      $('#dc', h).onclick = check; $('#dsk', h).onclick = () => { $('#di', h).value = ''; check(); };
      $('#di', h).focus();
    };
    show();
  }
};
