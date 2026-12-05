// ===== Grammar: topic list → lesson + practice; mixed test; mistakes review =====
function md(src) {
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/~~(.+?)~~/g, '<s class="muted">$1</s>').replace(/\*(.+?)\*/g, '<i>$1</i>');
  let out = '', list = false, tbl = null;
  const flush = () => { if (list) { out += '</ul>'; list = false; } if (tbl) { out += '<div class="tbl"><table>' + tbl.map((r, i) => '<tr>' + r.map(c => i ? `<td>${inl(c)}</td>` : `<th>${inl(c)}</th>`).join('') + '</tr>').join('') + '</table></div>'; tbl = null; } };
  src.trim().split('\n').forEach(l => {
    l = l.trim();
    if (l.startsWith('|')) { if (list) { out += '</ul>'; list = false; } (tbl = tbl || []).push(l.replace(/^\||\|$/g, '').split('|').map(s => s.trim())); return; }
    if (l.startsWith('- ')) { if (tbl) flush(); if (!list) { out += '<ul>'; list = true; } out += `<li>${inl(l.slice(2))}</li>`; return; }
    flush(); if (!l) return;
    if (l.startsWith('## ')) out += `<h3>${inl(l.slice(3))}</h3>`;
    else if (l.startsWith('> ')) out += `<div class="tip">💡 ${inl(l.slice(2))}</div>`;
    else out += `<p>${inl(l)}</p>`;
  });
  flush(); return out;
}

Modules.grammar = v => {
  v.innerHTML = `<div class="kicker">Grammar for academic writing</div><h1>Grammar</h1>
  <p class="muted">Не школьная грамматика, а то, где ошибаются даже продвинутые: артикли, согласование, хеджирование, пунктуация связок, инверсия.</p>
  <div class="tabs" id="gt"></div><div id="gb"></div>`;
  tabs($('#gt', v), [['topics', '§ Темы'], ['mix', '⚡ Смешанный тест'], ['mist', '🔁 Мои ошибки']], 'grammar', t => GrammarViews[t]($('#gb', v)));
};

const GrammarViews = {
  topics(h) {
    const S = Store.get('grammar.score', {});
    h.innerHTML = `<div class="grid">${GRAMMAR.map((g, i) => `<div class="topic" data-i="${i}"><div><b>${esc(g.t)}</b><div class="small muted">${esc(g.ru)}</div></div><div class="score">${S[g.id] != null ? `<span class="${S[g.id] >= 80 ? 'known' : ''}">${S[g.id]}%</span>` : `<span class="tag">${g.lv}</span>`}</div></div>`).join('')}</div>`;
    h.onclick = e => { const t = e.target.closest('.topic'); if (t) GrammarViews.lesson(h, GRAMMAR[t.dataset.i]); };
  },
  lesson(h, g) {
    h.onclick = null;
    h.innerHTML = `<button class="chip" id="gback">← Все темы</button>
      <div class="card lesson" style="margin-top:14px"><div class="row"><h2 style="margin:0">${esc(g.t)}</h2><span class="tag">${g.lv}</span></div><p class="ru">${esc(g.ru)}</p>${md(g.lesson)}</div>
      <h2>Практика</h2><div id="gq"></div>`;
    $('#gback', h).onclick = () => GrammarViews.topics(h);
    runQuiz($('#gq', h), shuffle(g.ex).map(e => ({ e, g })), pct => { const S = Store.get('grammar.score', {}); S[g.id] = Math.max(S[g.id] || 0, pct); Store.set('grammar.score', S); });
  },
  mix(h) {
    h.onclick = null;
    const items = shuffle(GRAMMAR.flatMap(g => g.ex.map(e => ({ e, g })))).slice(0, 12);
    h.innerHTML = `<p class="muted">12 случайных вопросов из всех тем.</p><div id="gq"></div>`;
    runQuiz($('#gq', h), items);
  },
  mist(h) {
    h.onclick = null;
    const M = Store.get('grammar.mist', []);
    if (!M.length) { h.innerHTML = `<div class="card">Ошибок пока нет 🎉 Здесь собираются вопросы, на которые ты ответила неправильно — чтобы повторить именно их.</div>`; return; }
    const items = M.map(k => { const [gid, i] = k.split(':'); const g = GRAMMAR.find(x => x.id === gid); return g && g.ex[i] ? { e: g.ex[i], g } : null; }).filter(Boolean);
    h.innerHTML = `<p class="muted">${items.length} вопросов. Правильный ответ убирает вопрос из списка.</p><div id="gq"></div>`;
    runQuiz($('#gq', h), shuffle(items));
  }
};

// Sequential quiz; records mistakes for review
function runQuiz(host, items, done) {
  let i = 0, right = 0;
  const key = it => it.g.id + ':' + it.g.ex.indexOf(it.e);
  const show = () => {
    if (i >= items.length) {
      const pct = Math.round(right / items.length * 100); done && done(pct);
      host.innerHTML = `<div class="card" style="text-align:center"><div class="stat">${pct}%</div><p>${right} из ${items.length} верно. ${pct >= 80 ? 'Отлично! 🎉' : 'Повтори правило и попробуй ещё раз.'}</p><button class="btn" id="again">Ещё раз</button></div>`;
      $('#again', host).onclick = () => { items = shuffle(items); i = right = 0; show(); }; return;
    }
    const it = items[i], [q, opts, ans, why] = it.e;
    host.innerHTML = `<div class="card"><div class="row small muted"><span>${esc(it.g.t)}</span><span class="grow"></span><span>${i + 1} / ${items.length}</span></div>
      <div class="bar" style="margin:10px 0"><i style="width:${i / items.length * 100}%"></i></div>
      <div class="q">${esc(q).replace('___', '<span class="gap">?</span>')}</div>
      ${opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}<div id="qr"></div></div>`;
    $$('.opt', host).forEach(b => b.onclick = () => {
      const k = +b.dataset.k, good = k === ans; right += good; track('grammar');
      $$('.opt', host).forEach(o => { o.disabled = true; if (+o.dataset.k === ans) o.classList.add('right'); }); if (!good) b.classList.add('wrong');
      const M = new Set(Store.get('grammar.mist', [])); good ? M.delete(key(it)) : M.add(key(it)); Store.set('grammar.mist', [...M]);
      $('#qr', host).innerHTML = `<p class="res ${good ? 'good' : 'bad'}">${good ? '✓ Верно' : '✗ Неверно'}</p><div class="tip">${esc(why)}</div><button class="btn" id="qn">Дальше →</button>`;
      $('#qn', host).onclick = () => { i++; show(); }; $('#qn', host).focus();
    });
  };
  show();
}
