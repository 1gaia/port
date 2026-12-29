(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const games = new Map(all('.choices a').map(a => [a.dataset.key, a]));
  const names = new Map([...games].map(([key,a]) => [key, a.querySelector('.name').firstChild.textContent]));
  const labels = { frontal:'전두엽', parietal:'두정엽', temporal:'측두엽', occipital:'후두엽', cerebellum:'소뇌' };
  const levels = ['쉬움','보통','어려움'];
  const homeTitle = document.title;
  const round = $('#round');
  const backup = new Map();
  const storage = 'port.brain-code.v1.';
  let persistent = true;

  function read(id) {
    try {
      const raw = persistent ? localStorage.getItem(storage + id) : backup.get(id);
      if (raw) backup.set(id,raw);
      return JSON.parse(raw || '{}') || {};
    } catch { return {}; }
  }
  function write(id, value) {
    const raw = JSON.stringify(value);
    backup.set(id,raw);
    try { localStorage.setItem(storage + id, raw); }
    catch { persistent = false; }
  }
  const preferences = read('prefs');
  const settings = { level: levels[preferences.level] && Number.isInteger(preferences.level) ? preferences.level : 0,
                     manual: preferences.manual === true };
  const day = () => new Date().toDateString();
  const count = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
  function loadStats() {
    const s = read('record');
    const record = { date:day(), score:s.date === day() ? count(s.score) : 0, best:count(s.best) };
    for (const k of games.keys()) {
      record[k] = {total:count(s[k]?.total), wins:count(s[k]?.wins)};
    }
    return record;
  }
  function showStats() {
    const stats = loadStats();
    let tries = 0, wins = 0;
    $('#summary').replaceChildren();
    for (const [k,name] of names) {
      const t = stats[k].total, w = stats[k].wins;
      tries += t;
      wins += w;
      const line = document.createElement('div');
      line.dataset.key = k;
      line.innerHTML = '<span class="dot"></span><b></b><span></span>';
      line.querySelector('b').textContent = name;
      line.lastChild.textContent = t ? t + '번 중 ' + w + '번 성공' : '아직 기록이 없어요';
      $('#summary').append(line);
    }
    $('#score').textContent = stats.score.toLocaleString('ko-KR') + '점';
    $('#accuracy').textContent = tries ? Math.round(wins / tries * 100) + '%' : '—';
    $('#speed').textContent = stats.best ? stats.best + ' ms' : '—';
    if (!persistent) $('#notice').textContent = '이 브라우저에서는 창을 닫으면 기록이 사라져요.';
    $('#clear').hidden = false;
    $('#clear').disabled = !tries;
    $('#confirm-clear').hidden = true;
  }
  $('#stats-open').onclick = () => { showStats(); $('#stats').showModal(); };
  $('#clear').onclick = () => {
    $('#clear').hidden = true;
    $('#confirm-clear').hidden = false;
    $('#keep').focus();
  };
  $('#keep').onclick = () => { showStats(); $('#clear').focus(); };
  $('#remove').onclick = () => { write('record',{}); showStats(); $('#stats [data-close]').focus(); };
  $('#prefs-open').onclick = () => {
    all('input[name=level]')[settings.level].checked = true;
    $('#manual').checked = settings.manual;
    $('#prefs').showModal();
  };
  $('#prefs').onchange = () => {
    settings.level = Number($('input[name=level]:checked').value);
    settings.manual = $('#manual').checked;
    if (current && !$('#retry')) $('#difficulty').textContent = levels[settings.level];
    write('prefs', settings);
  };
  all('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
  all('dialog').forEach(d => d.addEventListener('click', e => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  }));

  const tip = $('#map-tip').textContent;
  const atlas = $('.atlas');
  function highlight(k) {
    atlas.classList.toggle('is-active',Boolean(k));
    all('[data-area]').forEach(g => g.classList.toggle('active', g.dataset.area === k));
    games.forEach((link,id) => link.classList.toggle('active',id === k));
    $('.caption').dataset.key = k || '';
    $('#map-tip').textContent = k ? labels[k] + ' · ' + names.get(k) : tip;
  }
  for (const [k,link] of games) {
    const region = $('[data-area="' + k + '"]');
    for (const el of [region, link]) {
      el.addEventListener('mouseenter', () => highlight(k));
      el.addEventListener('mouseleave', () => highlight(null));
    }
    link.onfocus = () => highlight(k);
    link.onblur = () => highlight(null);
    region.onclick = () => { location.hash = k; };
  }

  let cancel;
  let current;
  function complete({correct,score,message,ms}) {
    const s = loadStats();
    s[current].total++;
    if (correct) s[current].wins++;
    if (ms && (!s.best || s.best > ms)) s.best = ms;
    s.score += score;
    write('record',s);
    const order = [...games.keys()];
    const nextKey = order[(order.indexOf(current)+1) % order.length];
    round.innerHTML = '<div class="result-icon"><svg class="ico" aria-hidden="true"><use/></svg></div>' +
      '<h2 tabindex="-1"></h2><p></p><strong class="gain"></strong>' +
      '<div class="actions"><button class="primary" id="retry">한 번 더</button><a class="secondary" id="next">다음 게임</a></div>';
    $('.result-icon').classList.toggle('again',!correct);
    $('.result-icon use').setAttribute('href',correct ? '#star' : '#cloud');
    $('#round h2').textContent = correct ? '잘했어요!' : '다시 해볼까요?';
    $('#round p').textContent = message;
    $('.gain').textContent = (score ? '+' + score + '점 · ' : '') + '오늘 ' + s.score.toLocaleString('ko-KR') + '점';
    $('#retry').onclick = () => render();
    $('#next').href = '#' + nextKey;
    $('#next').setAttribute('aria-label','다음 게임 ' + names.get(nextKey));
    $('.tools').hidden = false;
    $('#round h2').focus({ preventScroll:true });
  }
  function render(initial = false) {
    cancel?.();
    all('dialog[open]').forEach(d => d.close());
    const key = location.hash.slice(1);
    const running = games.has(key);
    const previous = current;
    current = running ? key : null;
    $('#chooser').hidden = running;
    $('#playing').hidden = !running;
    $('.tools').hidden = running;
    highlight(null);
    round.replaceChildren();
    if (running) {
      $('#game-label').textContent = names.get(key);
      $('#game-label').dataset.key = key;
      $('#difficulty').textContent = levels[settings.level];
      document.title = names.get(key) + ' | 브레인 코드';
      window.scrollTo(0,0);
      // A direct link can open in a background tab. Let the player start the clock.
      const timed = key === 'cerebellum' || (!settings.manual && ['temporal','frontal'].includes(key));
      if (initial === true && timed) {
        $('.tools').hidden = false;
        round.innerHTML = '<h2></h2><p>준비가 되면 시작을 눌러요.</p><button class="primary">시작</button>';
        $('#round h2').textContent = games.get(key).querySelector('small').textContent;
        $('#round button').onclick = () => render();
      } else {
        cancel = playRound(round,key,settings,complete);
      }
    } else {
      document.title = homeTitle;
      if (previous) games.get(previous).focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }
  window.addEventListener('hashchange',() => render());
  window.addEventListener('keydown',e => {
    if (e.key === 'Escape' && current && !$('dialog[open]')) location.hash = 'home';
  });
  render(true);
})();
