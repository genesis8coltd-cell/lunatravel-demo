/*
 * お土産・雑貨のページ（shop.html）
 *  - ?id= が無いとき：一覧。?region=JAPAN Hokkaido / ドバイ と ?cat=sweets などで絞り込み
 *  - ?id=g001 など：商品の案内と、取り置き・お届けの相談フォーム（見本。送信も保存もしません）
 * 中身は data.js の goods / shopCats / shopWays。
 */
(function () {
  'use strict';

  const A = window.App, D = A.D;
  const $ = A.$, esc = A.esc, svg = A.svg, pic = A.pic, yen = A.yen;
  const root = $('#shopRoot');
  const GOODS = D.goods || [], CATS = D.shopCats || [], WAYS = D.shopWays || {};
  const p = A.params();
  const regionOf = (g) => (D.regions.filter((r) => r.areas.indexOf(g.area) >= 0)[0] || {}).label || '';
  const catLabel = (k) => (CATS.filter((c) => c.key === k)[0] || {}).label || '';
  const REGIONS = D.regions.filter((r) => GOODS.some((g) => regionOf(g) === r.label));
  const item = GOODS.filter((g) => g.id === p.id)[0];
  const st = {
    region: REGIONS.some((r) => r.label === p.region) ? p.region : '',
    cat: CATS.some((c) => c.key === p.cat) ? p.cat : '',
    sort: 'pop'
  };

  A.setContext({ tab: 'shop', area: item ? item.area : st.region });

  const sampleNote = '<p class="lp-note">※ お店の名前・商品・料金はすべて架空のサンプルです。</p>';
  const tagList = (g) => (g.tags || []).map((t) => `<span class="tag-soft">${esc(t)}</span>`).join('');
  const wayIcons = { tour: 'tour', hotel: 'corporate', airport: 'globe', ship: 'gift' };

  function card(g) {
    return `<a class="shop-card" href="shop.html?id=${esc(g.id)}"><span class="shop-img"><img src="${pic(g, 480, 360)}" alt="" loading="lazy"><span class="shop-area">${esc(g.area)}</span></span>` +
      `<span class="shop-body"><small class="shop-cat">${esc(catLabel(g.cat))}</small><b>${esc(g.name)}</b><small class="shop-maker">${esc(g.maker || '')}</small>` +
      `<span class="shop-tags">${tagList(g)}</span><span class="shop-price">${yen(g.price)}<small>（税込・目安）</small></span></span></a>`;
  }

  /* ---------- 一覧 ---------- */
  function filtered() {
    let list = GOODS.filter((g) => (!st.region || regionOf(g) === st.region) && (!st.cat || g.cat === st.cat));
    if (st.sort === 'low') list = list.slice().sort((a, b) => a.price - b.price);
    if (st.sort === 'high') list = list.slice().sort((a, b) => b.price - a.price);
    return list;
  }
  function chipsHtml() {
    const pool = GOODS.filter((g) => !st.region || regionOf(g) === st.region);
    const cats = CATS.filter((c) => pool.some((g) => g.cat === c.key));
    return `<div class="echips-track">${cats.map((c) => {
      const on = c.key === st.cat;
      return `<button type="button" class="echip${on ? ' is-on' : ''}" data-cat="${esc(c.key)}" aria-pressed="${on}">${svg(c.icon || 'gift', 20)}<span>${esc(c.label)}</span>${on ? svg('close', 16) : ''}</button>`;
    }).join('')}</div>`;
  }
  function syncUrl() {
    const q = {};
    if (st.region) q.region = st.region;
    if (st.cat) q.cat = st.cat;
    history.replaceState(null, '', 'shop.html' + A.qs(q));
  }
  function renderResults() {
    const list = filtered();
    const title = (st.region || 'すべての地域') + 'の' + (st.cat ? catLabel(st.cat) : 'お土産・雑貨');
    $('#shopTitle').textContent = title;
    A.setTitle(title);
    $('#shopCount').textContent = list.length + '点';
    $('#shopGrid').innerHTML = list.length ? list.map(card).join('') : '<p class="shop-empty">条件に合う商品がありません。種類を外してお試しください。</p>';
    $('#shopChips').innerHTML = chipsHtml();
    $$('#shopRegions [data-region]').forEach((b) => { const on = b.dataset.region === st.region; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    A.setContext({ tab: 'shop', area: st.region });
    syncUrl();
  }
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  function renderList() {
    const hero = GOODS.filter((g) => g.id === 'g101')[0] || GOODS[0] || {};
    root.innerHTML =
      `<section class="lp-hero" aria-labelledby="lpTitle"><div class="lp-hero-img" style="background-image:url('${pic(hero, 900, 560)}')" role="img" aria-label="お土産のイメージ"></div>` +
      `<div class="container"><div class="lp-hero-text"><p class="lp-kicker">SOUVENIR &amp; GOODS</p><h1 class="lp-title" id="lpTitle">旅の思い出を、<br>お土産に</h1>` +
      `<p class="lp-lead">北海道のお菓子や工芸品、ドバイのデーツや香りの雑貨を集めました。ツアー中に立ち寄って買えるほか、ホテルや空港での受け取り、日本への発送も手配できます。</p>` +
      `<ul class="lp-tags"><li>${svg('check', 14)}ツアー中に立ち寄り</li><li>${svg('check', 14)}ホテル・空港で受け取り</li><li>${svg('check', 14)}法人のまとめ買いも</li></ul></div></div></section>` +
      `<section class="lp-sec shop-sec" aria-labelledby="shopTitle"><div class="container">` +
      `<div class="shop-regions" id="shopRegions" role="group" aria-label="地域">` +
      [{ label: '' }].concat(REGIONS).map((r) => `<button type="button" class="shop-rg" data-region="${esc(r.label)}" aria-pressed="false">${esc(r.label || 'すべての地域')}</button>`).join('') + '</div>' +
      `<div class="echips" id="shopChips" aria-label="種類"></div>` +
      `<div class="shop-head"><h2 id="shopTitle"></h2><span class="shop-count" id="shopCount"></span>` +
      `<label class="sort">並び順<select id="shopSort"><option value="pop">おすすめ順</option><option value="low">料金が安い順</option><option value="high">料金が高い順</option></select></label></div>` +
      `<div class="shop-grid" id="shopGrid"></div>${sampleNote}</div></section>` +
      `<section class="lp-sec is-soft" aria-labelledby="t-how"><div class="container"><div class="lp-head"><span class="lp-en">HOW TO GET</span><h2 id="t-how">受け取り方を選べます</h2></div>` +
      `<ul class="shop-ways">${Object.keys(WAYS).map((k) => `<li>${svg(wayIcons[k] || 'gift', 28)}<b>${esc(WAYS[k])}</b><span>${esc({
        tour: 'ツアーのスケジュールにお店を組み込みます。ガイドが案内します。',
        hotel: 'ご滞在のホテルのフロントにお届けします。荷物を増やさずに観光できます。',
        airport: '出発の日に空港で受け取れます。割れ物や重いものに便利です。',
        ship: '旅行のあと、日本のご自宅や会社にお送りします（冷凍・冷蔵も可）。'
      }[k] || '')}</span></li>`).join('')}</ul></div></section>` +
      `<section class="lp-sec" aria-labelledby="t-biz"><div class="container"><div class="shop-biz"><div><span class="lp-en">FOR BUSINESS</span><h2 id="t-biz">法人のまとめ買い・記念品</h2>` +
      `<p>視察団・社員旅行の記念品や、取引先へのお土産をまとめて手配します。のし・名入れ・個別の配送もご相談ください。</p></div>` +
      `<a class="btn-primary" href="corporate.html#contact">法人のご相談はこちら</a></div></div></section>`;
    $('#shopSort').value = st.sort;
    root.addEventListener('click', (e) => {
      const r = e.target.closest('[data-region]');
      if (r) { st.region = r.dataset.region; if (st.cat && !filtered().length) st.cat = ''; renderResults(); return; }
      const c = e.target.closest('[data-cat]');
      if (c) { st.cat = st.cat === c.dataset.cat ? '' : c.dataset.cat; renderResults(); }
    });
    $('#shopSort').addEventListener('change', (e) => { st.sort = e.target.value; renderResults(); });
    renderResults();
  }

  /* ---------- 商品の案内 ---------- */
  function renderDetail() {
    const g = item, region = regionOf(g);
    A.setTitle(g.name);
    const ways = (g.ways || []).filter((k) => WAYS[k]);
    const related = GOODS.filter((x) => x !== g && regionOf(x) === region).sort((a, b) => (b.cat === g.cat) - (a.cat === g.cat)).slice(0, 4);
    root.innerHTML =
      `<div class="container"><nav class="crumbs" aria-label="現在の場所"><a href="shop.html" class="crumb">お土産・雑貨</a>` +
      `<a href="shop.html${A.qs({ region: region })}" class="crumb">${esc(region)}</a><a href="shop.html${A.qs({ region: region, cat: g.cat })}" class="crumb">${esc(catLabel(g.cat))}</a></nav></div>` +
      `<section class="container shop-top"><div class="shop-photo"><img src="${pic(g, 900, 680)}" alt=""></div>` +
      `<div class="shop-box"><p class="shop-cat">${esc(g.area)}・${esc(catLabel(g.cat))}</p><h1 class="shop-title">${esc(g.name)}</h1><p class="shop-maker">${esc(g.maker || '')}</p>` +
      `<div class="shop-tags">${tagList(g)}</div><p class="shop-desc">${esc(g.desc || '')}</p>` +
      `<h2 class="shop-h">受け取り方</h2><ul class="shop-waylist">${ways.map((k) => `<li>${svg(wayIcons[k] || 'gift', 18)}${esc(WAYS[k])}</li>`).join('')}</ul>` +
      `<div class="visa-buy"><span class="visa-price"><small>料金</small>${yen(g.price)}<small>（目安）</small></span><a href="#order" class="btn-primary">取り置き・お届けを相談</a></div></div></section>` +
      `<section class="lp-sec is-tint" id="order" aria-labelledby="t-order"><div class="container"><div class="lp-head"><span class="lp-en">ORDER</span><h2 id="t-order">取り置き・お届けの相談</h2><p>数量と受け取り方をお知らせください。在庫を確認してご連絡します。</p></div>` +
      `<div class="contact" id="orderRoot">${formHtml(g, ways)}</div></div></section>` +
      (related.length ? `<section class="lp-sec" aria-labelledby="t-rel"><div class="container"><div class="lp-head"><h2 id="t-rel">${esc(region)}のほかのお土産</h2></div><div class="shop-grid">${related.map(card).join('')}</div>` +
        `<p class="shop-back"><a href="shop.html${A.qs({ region: region })}">${esc(region)}のお土産をすべて見る${svg('chevR', 14)}</a></p></div></section>` : '');
    bindForm(g);
  }

  function formHtml(g, ways) {
    const opt = (list) => list.map((x) => `<option>${esc(x)}</option>`).join('');
    return `<div class="notice">${svg('info', 18)}<div>このフォームは画面の見本です。入力した内容は送信・保存されず、実際の注文にはなりません。</div></div>` +
      `<form class="visa-form" novalidate>` +
      `<div class="field-row"><div class="field"><label for="oName">お名前</label><input type="text" id="oName" name="name" autocomplete="name" required><p class="err">入力してください</p></div>` +
      `<div class="field"><label for="oMail">メールアドレス</label><input type="email" id="oMail" name="email" autocomplete="email" placeholder="example@example.com" required><p class="err">メールアドレスの形式で入力してください</p></div></div>` +
      `<div class="field-row"><div class="field"><label for="oQty">数量</label><select id="oQty" name="qty">${opt(['1個', '2個', '3個', '5個', '10個', '20個以上（法人・団体）'])}</select></div>` +
      `<div class="field"><label for="oWay">受け取り方</label><select id="oWay" name="way">${opt(ways.map((k) => WAYS[k]))}</select></div></div>` +
      `<div class="field"><label for="oDate">受け取りの希望日・ご滞在先など</label><input type="text" id="oDate" name="date" placeholder="例）3月12日、ドバイ・マリーナのホテルに宿泊"></div>` +
      `<div class="field"><label for="oNote">ご要望</label><textarea id="oNote" name="note" placeholder="のし・名入れ・ツアーと一緒の手配など"></textarea></div>` +
      `<p class="shop-sum">目安の合計：<b id="oSum">${yen(g.price)}</b>（送料・お届け料は別途ご案内します）</p>` +
      `<button type="submit" class="btn-primary visa-submit">この内容で相談する</button></form>`;
  }
  function bindForm(g) {
    const f = root.querySelector('.visa-form');
    f.elements.qty.addEventListener('change', () => {
      const n = parseInt(f.elements.qty.value, 10) || 1;
      $('#oSum').textContent = yen(g.price * n) + (/以上/.test(f.elements.qty.value) ? '〜' : '');
    });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      ['name', 'email'].forEach((n) => {
        const el = f.elements[n];
        const bad = !el.value.trim() || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
        el.closest('.field').classList.toggle('is-error', bad);
        if (bad && ok) { el.focus(); ok = false; }
      });
      if (!ok) return;
      $('#orderRoot').innerHTML = `<div class="done"><div class="done-mark">${svg('check', 32)}</div><h2>ご相談を受け付けました（見本）</h2>` +
        `<p>これは画面の見本のため、入力した内容は送信されていません。<br>本番では、在庫と受け取り方を確認して担当者からご連絡します。</p>` +
        `<a href="shop.html" class="btn-primary">お土産の一覧へ戻る</a></div>`;
      $('#orderRoot').scrollIntoView({ behavior: A.smooth, block: 'center' });
    });
  }

  if (item) renderDetail(); else renderList();
})();
