/*
 * 一覧（検索結果）ページ
 * URL の ?area= / ?category= / ?q= / ?tags= などを読み取り、カタログ（catalog.js）から一覧をつくります。
 */
(function () {
  'use strict';

  const A = window.App, C = A.C, D = A.D;
  const $ = A.$, $$ = A.$$, esc = A.esc, url = A.url, svg = A.svg;
  const PER_PAGE = 20;
  const M = D.SITE.media || null;   // メディア掲載（data.js の SITE.media）
  const TAGS = (M ? [M.tag] : []).concat(['送迎付き', '食事付き', '日本語対応あり', '貸切', '午前', '午後']);
  const DUR_LABEL = { short: '3時間以内', half: '3〜6時間', long: '6時間以上' };

  /* ---------- URL から状態をつくる ---------- */
  const p = A.params();
  const st = {
    area: (p.area || '').trim(),
    category: C.catLabel[p.category] ? p.category : '',
    tab: C.tab[p.tab] ? p.tab : '',
    etype: (D.eventTypes || []).some((t) => t.key === p.etype) ? p.etype : '',
    q: (p.q || '').trim(),
    tags: (p.tags || '').split(',').filter((t) => TAGS.indexOf(t) >= 0),
    dur: DUR_LABEL[p.dur] ? p.dur : '',
    priceMax: +p.priceMax || 0,
    sale: p.sale === '1',
    sort: ['pop', 'rate', 'priceAsc', 'priceDesc'].indexOf(p.sort) >= 0 ? p.sort : 'pop',
    date: A.trip.get().date,
    shown: PER_PAGE
  };
  /* キーワードがエリア名そのものならエリアとして扱う／知らないエリア名はキーワードとして探す */
  if (!st.area && st.q && C.resolveArea(st.q)) { st.area = st.q; st.q = ''; }
  let ar = C.resolveArea(st.area);
  if (st.area && !ar) { st.q = (st.area + ' ' + st.q).trim(); st.area = ''; }
  const areaLabel = ar ? ar.label : '';
  const catLabel = st.category ? C.catLabel[st.category] : '';
  if (st.category && st.tab && C.tabOf[st.category] !== st.tab) st.tab = '';      // カテゴリーとタブが食い違うときはカテゴリーを優先
  const tabOn = st.tab || (st.category ? C.tabOf[st.category] : '');            // 上部のタブで光らせるもの
  const tabLabel = st.tab ? C.tab[st.tab].label : '';

  A.setContext({ area: areaLabel, tab: tabOn });

  /* 絞り込み前（エリア・カテゴリー・キーワードだけ）の集合 */
  const scope = C.query({ area: st.area, tab: st.tab, q: st.q });                 // カテゴリーの件数表示用
  const base = st.category ? scope.filter((a) => a.cat === st.category) : scope;

  /* メディア掲載ツアーだけを見ているか（見出し・紹介文・カテゴリーの件数を掲載ツアー用に切り替える） */
  const isMedia = () => !!M && st.tags.indexOf(M.tag) >= 0;
  let headMedia = null;

  /* タブだけで見ているときの紹介文 */
  function tabIntro(r) {
    const where = r ? r.label : D.regions.map((rg) => rg.label).join('・');
    const t = {
      activities: where + 'で楽しめる観光ツアー・体験・送迎をまとめました。',
      photo: where + 'の景色を背景に、プロのカメラマンが撮影するフォトプランです。着物・ドレス・ウェディングなど、記念の一枚を残せます。',
      events: where + 'の季節の祭りやイベントに合わせたプランです。開催の時期は年によって変わるため、目安としてご覧ください。',
      business: where + 'の不動産・企業・農業などを、通訳と専用車つきで視察するプランです。訪問先のアレンジもご相談いただけます。料金は目安です。'
    }[st.tab] || '';
    return t + (r && C.regions[r.region || r.label] && C.regions[r.region || r.label].partner ? '（' + C.regions[r.region || r.label].partner + '）' : '');
  }

  /* ---------- ページ上部 ---------- */
  function renderHead() {
    const media = headMedia = isMedia();
    const inScope = media ? scope.filter((a) => a.media) : scope;
    const inBase = media ? base.filter((a) => a.media) : base;
    const keep = media ? M.tag : '';   // エリアやカテゴリーを切り替えても掲載ツアーの絞り込みは残す
    let title;
    if (st.q) title = '「' + st.q + '」の検索結果' + (areaLabel ? '（' + areaLabel + '）' : '');
    else if (media) title = (areaLabel ? areaLabel + 'の' : '') + M.title + (catLabel ? '（' + catLabel + '）' : '');
    else if (areaLabel && catLabel) title = areaLabel + 'の' + catLabel;
    else if (areaLabel && st.tab) title = areaLabel + C.tab[st.tab].lead;
    else if (areaLabel) title = areaLabel + 'の現地ツアー・アクティビティ';
    else if (catLabel) title = catLabel;
    else if (st.tab) title = tabLabel + '（すべての地域）';
    else title = '現地ツアー・アクティビティ一覧';
    $('#listTitle').textContent = title;
    A.setTitle(title);

    /* パンくず */
    const up = [];
    if (ar) {
      if (ar.type === 'area' || ar.type === 'city') up.push([ar.region, { area: ar.region, tab: st.tab }]);
      if (ar.type === 'city') up.push([ar.area, { area: ar.area, tab: st.tab }]);
      if (st.category || st.q || media) up.push([ar.label, { area: ar.label, tab: st.tab }]);
    }
    $('#crumbs').innerHTML =
      `<button type="button" class="crumb-btn" data-open="category">${svg('grid', 16)}カテゴリー一覧</button>` +
      `<button type="button" class="crumb-btn" data-open="area">${svg('pin', 16)}エリアから探す</button>` +
      up.map((c) => `<a href="${url.list(c[1])}" class="crumb">${esc(c[0])}</a>`).join('');

    /* 評価のまとめ・紹介文 */
    const sum = C.summary(inBase);
    $('#listRate').innerHTML = sum.reviews
      ? `${A.stars(sum.rate)}<b>${sum.rate.toFixed(2)}</b><span>（${sum.reviews.toLocaleString('ja-JP')}件の体験談）</span>` : '';
    $('#listIntro').textContent = st.q ? '' : media ? M.intro : st.tab && !st.category ? tabIntro(ar) : C.intro(ar, st.category);
    $('#listIntro').hidden = !!st.q;

    /* ほかのエリア */
    const sib = C.siblings(ar).filter((n) => (!media || C.query({ area: n, tags: [M.tag] }).length > 0) && (!st.tab || C.query({ area: n, tab: st.tab }).length > 0));
    if (sib.length) {
      $('#siblingLabel').textContent = ar.type === 'region' ? ar.label + 'のエリア' : '近くのエリア';
      $('#siblingList').innerHTML = sib.map((n) => `<a href="${url.list({ area: n, tab: st.tab, category: st.category, tags: keep })}" class="chip">${esc(n)}</a>`).join('');
    }
    $('#siblingRow').hidden = !sib.length;

    /* カテゴリー */
    const n = C.countByCategory(inScope);
    const chip = (key, label, count) => `<a href="${url.list({ area: st.area, tab: st.tab, q: st.q, category: key, tags: keep })}" class="chip${key === st.category ? ' is-on' : ''}"${key === st.category ? ' aria-current="true"' : ''}>${esc(label)}<small>${count.toLocaleString('ja-JP')}</small></a>`;
    $('#catChips').innerHTML = chip('', 'すべて', inScope.length) + D.categories.filter((c) => n[c.key] || c.key === st.category).map((c) => chip(c.key, c.label, n[c.key] || 0)).join('');
    $('#catRow').hidden = inScope.length === 0;
  }

  /* ---------- イベントの種類（Rayna Tours のような2段のボタン。押すとその種類だけに絞り込み、もう一度押すと解除） ---------- */
  const isEvents = (st.tab === 'events' || st.category === 'event') && !!$('#eventChips');
  function renderEventChips() {
    const box = $('#eventChips');
    if (!isEvents) return;
    const pool = C.query({ area: st.area, category: 'event', q: st.q });
    /* その地域にイベントがある種類だけを、地域ごとの順（data.js の eventTypeOrder）で。ドバイならクルーズや砂漠、北海道なら雪まつりが先に並ぶ */
    const order = (ar && (D.eventTypeOrder || {})[ar.region || ar.label]) || [];
    const rank = (t, i) => { const k = order.indexOf(t.key); return k >= 0 ? k : 100 + i; };
    const types = (D.eventTypes || []).map((t, i) => ({ t: t, r: rank(t, i) }))
      .filter((x) => pool.some((a) => (a.etype || []).indexOf(x.t.key) >= 0))
      .sort((x, y) => x.r - y.r).map((x) => x.t);
    box.hidden = !types.length;
    box.innerHTML = `<div class="echips-track">${types.map((t) => {
      const on = t.key === st.etype;
      return `<button type="button" class="echip${on ? ' is-on' : ''}" data-etype="${esc(t.key)}" aria-pressed="${on}">${svg(t.icon || 'event', 20)}<span>${esc(t.label)}</span>${on ? svg('close', 16) : ''}</button>`;
    }).join('')}</div>`;
  }
  if (isEvents) {
    $('#eventChips').addEventListener('click', (e) => {
      const b = e.target.closest('[data-etype]');
      if (!b) return;
      st.etype = st.etype === b.dataset.etype ? '' : b.dataset.etype;
      renderEventChips();
      renderResults();
      syncRanking();
      eventTitle();
    });
  }
  /* 種類を選んでいるときは、見出しを「札幌の花火」のように */
  function eventTitle() {
    const label = st.etype ? (D.eventTypes.filter((t) => t.key === st.etype)[0] || {}).label : '';
    const title = label ? (areaLabel ? areaLabel + 'の' : '') + label : (areaLabel && st.tab ? areaLabel + C.tab[st.tab].lead : st.tab ? C.tab[st.tab].label + '（すべての地域）' : areaLabel ? areaLabel + 'の祭り・イベント' : '祭り・イベント');
    $('#listTitle').textContent = title;
    A.setTitle(title);
  }

  /* ---------- ランキング ---------- */
  const rankOk = !st.q && !st.category && base.length >= 6;
  let rankCar = null;
  function initRanking() {
    if (!rankOk) return;
    $('#rankTitle').textContent = (areaLabel || '全エリア') + 'のランキング';
    $('#rankSec').hidden = false;
    rankCar = A.initCarousel($('#rankCarousel'));
    A.initTabs($('#rankTabs'), (mode) => {
      const top = mode === 'rate'
        ? base.filter((a) => a.count >= 10).sort((x, y) => y.rate - x.rate || y.count - x.count).slice(0, 10)
        : base.slice(0, 10);
      $('#rankList').innerHTML = top.map((a, i) => A.cardSmall(a, { rank: i + 1, heart: true })).join('');
      A.syncWish($('#rankList'));
      if (rankCar) rankCar.refresh();
    });
    syncRanking();
  }
  /* 掲載ツアーだけを見ているあいだは、全体のランキングを隠す */
  function syncRanking() {
    if (!rankOk) return;
    const show = !isMedia() && !st.etype;   // イベントの種類を選んでいるあいだも隠す
    if ($('#rankSec').hidden !== show) return;
    $('#rankSec').hidden = !show;
    if (show && rankCar) rankCar.refresh();
  }

  /* ---------- 結果 ---------- */
  const filterCount = () => st.tags.length + (st.dur ? 1 : 0) + (st.priceMax ? 1 : 0) + (st.sale ? 1 : 0);
  const current = () => C.query({ area: st.area, tab: st.tab, etype: st.etype, category: st.category, q: st.q, tags: st.tags, dur: st.dur, priceMax: st.priceMax, sale: st.sale, date: st.date, sort: st.sort });

  function syncUrl() {
    try {
      history.replaceState(null, '', url.list({
        area: st.area, tab: st.tab, etype: st.etype, category: st.category, q: st.q, tags: st.tags, dur: st.dur,
        priceMax: st.priceMax || '', sale: st.sale, sort: st.sort === 'pop' ? '' : st.sort
      }));
    } catch (e) { /* ファイルを直接開いている場合など、URL を書き換えられない環境では何もしない */ }
  }

  function renderResults(keepShown) {
    if (!keepShown) st.shown = PER_PAGE;
    if (isMedia() !== headMedia) { renderHead(); syncRanking(); }   // 掲載ツアーの絞り込みを付け外ししたら見出しも切り替える
    const list = current();
    const ranked = st.sort === 'pop' && !filterCount() && !st.date && !st.q;
    $('#resultCount').textContent = list.length.toLocaleString('ja-JP') + '件のアクティビティ';
    $('#results').innerHTML = list.slice(0, st.shown).map((a, i) => A.cassette(a, { rank: ranked && i < 3 ? i + 1 : 0 })).join('');
    A.syncWish($('#results'));

    const rest = list.length - st.shown;
    $('#moreBtn').hidden = rest <= 0;
    $('#moreBtn').textContent = 'さらに表示する（残り' + rest.toLocaleString('ja-JP') + '件）';
    $('#empty').hidden = list.length > 0;
    $('#emptyClear').hidden = !filterCount() && !st.date;

    /* いま効いている条件 */
    const af = [];
    if (st.date) af.push(['date', '参加日：' + A.fmtDate(st.date)]);
    st.tags.forEach((t) => af.push(['tag:' + t, t]));
    if (st.dur) af.push(['dur', DUR_LABEL[st.dur]]);
    if (st.priceMax) af.push(['priceMax', '〜' + A.yen(st.priceMax).replace(' ', '')]);
    if (st.sale) af.push(['sale', 'キャンペーン中']);
    $('#activeFilters').innerHTML = af.map((f) => `<button type="button" class="af" data-remove="${esc(f[0])}" aria-label="${esc(f[1])} を解除">${esc(f[1])}${svg('close', 12)}</button>`).join('') +
      (af.length > 1 ? '<button type="button" class="link-btn" data-remove="all">すべてクリア</button>' : '');

    const n = filterCount();
    $('#condLabel').textContent = n ? '条件（' + n + '）' : '条件';
    $('#condBtn').classList.toggle('is-set', n > 0);
    $('#condApply').textContent = list.length.toLocaleString('ja-JP') + '件を表示する';
    syncUrl();
  }

  /* ---------- 絞り込みの操作 ---------- */
  let tripUI = null;
  function syncForm() {
    const f = $('#condForm');
    $$('input[name="tags"]', f).forEach((el) => { el.checked = st.tags.indexOf(el.value) >= 0; });
    $$('input[name="dur"]', f).forEach((el) => { el.checked = el.value === st.dur; });
    $$('input[name="priceMax"]', f).forEach((el) => { el.checked = el.value === (st.priceMax ? String(st.priceMax) : ''); });
    $('input[name="sale"]', f).checked = st.sale;
  }
  function clearFilters(withDate) {
    st.tags = []; st.dur = ''; st.priceMax = 0; st.sale = false;
    if (withDate && st.date) { st.date = ''; tripUI.set({ date: '' }); return; }   // set() が再描画を呼ぶ
    syncForm(); renderResults();
  }

  function initFilters() {
    tripUI = A.tripControls($('#tripBox'), { onChange: (t) => { st.date = t.date; syncForm(); renderResults(); } });

    $('#condTags').innerHTML = TAGS.map((t) => `<label class="opt"><input type="checkbox" name="tags" value="${esc(t)}"><span>${esc(t)}</span></label>`).join('');
    const modal = A.makeOverlay($('#condModal'));
    $('#condBtn').addEventListener('click', (e) => { syncForm(); modal.open(e.currentTarget); });
    $('#condForm').addEventListener('change', () => {
      const f = $('#condForm');
      st.tags = $$('input[name="tags"]:checked', f).map((el) => el.value);
      st.dur = ($('input[name="dur"]:checked', f) || {}).value || '';
      st.priceMax = +(($('input[name="priceMax"]:checked', f) || {}).value || 0);
      st.sale = $('input[name="sale"]', f).checked;
      renderResults();
    });
    $('#condForm').addEventListener('submit', (e) => e.preventDefault());
    $('#condClear').addEventListener('click', () => clearFilters(false));
    $('#emptyClear').addEventListener('click', () => clearFilters(true));

    $('#activeFilters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-remove]');
      if (!b) return;
      const k = b.dataset.remove;
      if (k === 'all') return clearFilters(true);
      if (k === 'date') return tripUI.set({ date: '' });
      if (k.indexOf('tag:') === 0) st.tags = st.tags.filter((t) => t !== k.slice(4));
      else if (k === 'dur') st.dur = '';
      else if (k === 'priceMax') st.priceMax = 0;
      else if (k === 'sale') st.sale = false;
      syncForm(); renderResults();
    });

    const sel = $('#sortSel');
    sel.value = st.sort;
    sel.addEventListener('change', () => { st.sort = sel.value; renderResults(); });

    $('#moreBtn').addEventListener('click', () => { st.shown += PER_PAGE; renderResults(true); });

    /* バーが上部に固定されたら影をつける */
    const band = $('#filterBand');
    const onScroll = () => band.classList.toggle('is-stuck', band.getBoundingClientRect().top <= 0);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  renderHead();
  renderEventChips();
  if (st.etype) eventTitle();
  initRanking();
  initFilters();
  renderResults();
  A.initCarousels(document);
})();
