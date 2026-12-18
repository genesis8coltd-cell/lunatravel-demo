/*
 * 詳細ページ
 * ?id= のアクティビティを、catalog.js の Catalog.get / Catalog.detail から読み込んで表示します。
 */
(function () {
  'use strict';

  const A = window.App, C = A.C;
  const $ = A.$, $$ = A.$$, esc = A.esc, url = A.url, svg = A.svg, pic = A.pic, yen = A.yen;
  const root = $('#detailRoot');
  const a = C.get(A.params().id);

  if (!a) {
    A.setTitle('ページが見つかりません');
    root.innerHTML = '<div class="container" style="padding-top:40px;padding-bottom:40px"><div class="empty" style="border:1px solid var(--line)">' +
      '<h2>アクティビティが見つかりませんでした</h2><p>URL が変わったか、掲載が終了した可能性があります。</p>' +
      `<a href="${url.list()}" class="btn-primary">アクティビティを探す</a></div></div>`;
    return;
  }

  const d = C.detail(a);
  const single = d.units.length === 1;
  const isOpen = (dt) => !a.days || a.days.indexOf(dt.getDay()) >= 0;
  const st = { plan: Math.min(d.plans.length - 1, Math.max(0, +A.params().plan || 0)), start: d.starts[0] || '', meal: -1, map: false };

  /* ---------- 周辺の飲食店（js/spots.js）。自由時間・食事の時間に地図と一緒に出し、お店を選べるようにする ---------- */
  const spotArea = (window.SPOTS || {})[a.area] || null;
  const spots = spotArea ? spotArea.list.map((x, i) => {
    const lat = spotArea.lat + x[4] / 111320, lng = spotArea.lng + x[3] / (111320 * Math.cos(spotArea.lat * Math.PI / 180));
    return { i: i, name: x[0], genre: x[1], price: x[2], lat: lat, lng: lng, walk: Math.max(1, Math.round(Math.hypot(x[3], x[4]) / 80)) };
  }) : [];
  /* 地図を出すスケジュールの行：自由時間・食事・休憩の行。無ければ真ん中の行 */
  const mealRow = (() => {
    if (!spots.length || !d.starts.length) return -1;
    const k = d.schedule.findIndex((s) => /自由時間|昼食|食事|休憩|散策/.test(s.title));
    return k >= 0 ? k : Math.floor(d.schedule.length / 2);
  })();
  function mapSrc(sp) {
    const c = sp || { lat: spotArea.lat, lng: spotArea.lng }, w = 0.006;
    return 'https://www.openstreetmap.org/export/embed.html?bbox=' + [c.lng - w, c.lat - w * 0.7, c.lng + w, c.lat + w * 0.7].map((v) => v.toFixed(5)).join('%2C') +
      '&layer=mapnik&marker=' + c.lat.toFixed(5) + '%2C' + c.lng.toFixed(5);
  }
  /* 見出しの横の☆。押すと地図と周辺の飲食店が開く */
  function starBtn() {
    const sel = spots[st.meal];
    return `<button type="button" class="spot-star${st.map ? ' is-on' : ''}" data-spotmap aria-expanded="${st.map}" aria-controls="spotBox">` +
      `<span aria-hidden="true">${st.map || sel ? '★' : '☆'}</span>${sel ? esc(sel.name) : '地図・周辺の飲食店'}</button>`;
  }
  function spotHtml() {
    const sel = spots[st.meal];
    return '<div class="spot-box" id="spotBox">' +
      `<div class="spot-head">${svg('restaurant', 18)}<b>周辺の飲食店から選ぶ</b><span>自由時間に立ち寄るお店を選べます（任意）</span></div>` +
      '<div class="spot-in">' +
      `<div class="spot-map">${window.SpotMap && !window.SpotMap.local ? window.SpotMap.svg(spotArea, spots, st.meal) : `<iframe id="spotMap" title="周辺の地図" loading="lazy" src="${mapSrc(sel)}"></iframe>`}` +
      `<a class="spot-big" id="spotBig" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${(sel || spotArea).lat.toFixed(5)}&mlon=${(sel || spotArea).lng.toFixed(5)}#map=17/${(sel || spotArea).lat.toFixed(5)}/${(sel || spotArea).lng.toFixed(5)}">大きな地図で見る</a></div>` +
      '<ul class="spot-list" role="radiogroup" aria-label="周辺の飲食店">' +
      spots.map((sp) => `<li><button type="button" class="spot-item${sp.i === st.meal ? ' is-on' : ''}" role="radio" aria-checked="${sp.i === st.meal}" data-spot="${sp.i}">` +
        `<span class="spot-no">${sp.i + 1}</span><span class="spot-txt"><b>${esc(sp.name)}</b><small>${esc(sp.genre)}・${esc(sp.price)}・集合場所から徒歩約${sp.walk}分</small></span>` +
        `<span class="spot-pick">${sp.i === st.meal ? svg('check', 16) + '選択中' : '選ぶ'}</span></button></li>`).join('') +
      `<li><button type="button" class="spot-item spot-none${st.meal < 0 ? ' is-on' : ''}" role="radio" aria-checked="${st.meal < 0}" data-spot="-1"><span class="spot-txt"><b>お店は当日決める</b><small>ガイドが当日のおすすめをご案内します</small></span><span class="spot-pick">${st.meal < 0 ? svg('check', 16) + '選択中' : '選ぶ'}</span></button></li>` +
      '</ul></div>' +
      `<p class="spot-note">${sel ? `「${esc(sel.name)}」をご希望として予約時にお伝えします。席の手配が必要な場合は、こちらで確認してご連絡します。` : 'お店の名前はサンプルです。選んだお店はご予約時の「ご要望」に入ります。'}</p></div>`;
  }
  let tripUI = null;

  A.setContext({ area: a.area, tab: C.tabOf[a.cat] });
  A.setTitle(a.title);
  document.body.classList.add('has-bar');

  const n = (v) => Number(v).toLocaleString('ja-JP');
  const list = (items, cls) => `<ul class="${cls}">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

  /* ---------- 各ブロックの HTML ---------- */
  function crumbsHtml() {
    const c = [];
    c.push([a.region, { area: a.region }], [a.area, { area: a.area }]);
    if (a.city) c.push([a.city, { area: a.city }]);
    c.push([a.catLabel, { area: a.area, category: a.cat }]);
    return `<div class="crumbs"><button type="button" class="crumb-btn" data-open="category">${svg('grid', 16)}カテゴリー一覧</button>` +
      c.map((x) => `<a href="${url.list(x[1])}" class="crumb">${esc(x[0])}</a>`).join('') + '</div>';
  }

  function headHtml() {
    /* メディア掲載のしるし（押すと掲載ツアーの一覧へ） */
    const M = A.D.SITE.media;
    const media = M && a.media ? `<a href="${url.list({ tags: M.tag })}" class="media-chip">${svg('media', 14)}${esc(M.label)}</a>` : '';
    return (media || a.recent ? `<p class="hot-note">${media}${a.recent ? `<span>直近で${a.recent}組の予約が入りました</span>` : ''}</p>` : '') +
      `<div class="d-head"><h1 class="page-title">${esc(a.title)}</h1><div class="d-meta">` +
      (a.count ? `<a href="#reviews" class="d-rate">${A.stars(a.rate)}<b>${a.rate.toFixed(2)}</b><span>(${n(a.count)}件の体験談)</span></a>` : '<span class="d-rate"><span class="rate-new">新着</span><span>体験談はまだありません</span></span>') +
      `<span class="d-plans-n">${d.plans.length}プラン</span>` +
      `<button type="button" class="icon-btn" id="shareBtn">${svg('share', 18)}シェア</button>` +
      `<button type="button" class="icon-btn" data-wish="${esc(a.id)}" aria-pressed="false">${svg('heart', 18)}<span data-wish-label="保存する">保存する</span></button>` +
      '</div></div>';
  }

  function galleryHtml() {
    return '<div class="g-wrap"><div class="gallery">' +
      d.photos.slice(0, 5).map((ph, i) => `<button type="button" class="g-item" data-photo="${i}" aria-label="写真${i + 1}を拡大"><img src="${pic(ph, i === 0 ? 800 : 400, i === 0 ? 600 : 300)}" alt=""></button>`).join('') +
      `</div><button type="button" class="g-all" data-photo="0">${svg('camera', 18)}写真をすべて見る（${d.photos.length}）</button></div>`;
  }

  function reviewMeta(rv) {
    return `<div class="rv-meta">${A.stars(rv.rate)}<span>参加日：${rv.joined}</span><span>投稿日：${rv.posted}</span><span>${esc(rv.name)} さん</span><span class="tag-soft">${esc(rv.who)}</span></div>`;
  }
  function cardsHtml() {
    const rv = d.reviews[0];
    return '<div class="d-cards">' +
      `<section class="d-card"><h2>ハイライト</h2><ul class="check-list">${d.highlights.map((h) => `<li>${svg('check', 18)}${esc(h)}</li>`).join('')}</ul></section>` +
      (rv ? `<section class="d-card d-card-review"><h2>体験談</h2>${A.stars(rv.rate)}<h3>${esc(rv.title)}</h3><p>${esc(rv.text)}</p>` +
        `<a href="#reviews">${n(a.count)}件の体験談を見る</a></section>` : '') +
      `<section class="d-card"><h2>概要</h2><ul class="kv">${d.overview.map((o) => `<li>${svg(o.icon, 18)}<b>${esc(o.label)}</b><span>${esc(o.value)}</span></li>`).join('')}</ul></section>` +
      '</div>';
  }

  function reviewItem(rv) {
    return `<article class="rv-item"><h3>${esc(rv.title)}</h3>${reviewMeta(rv)}<p>${esc(rv.text)}</p>` +
      (rv.advice ? `<div class="rv-advice"><b>アドバイス</b>${esc(rv.advice)}</div>` : '') + '</article>';
  }
  function reviewsHtml() {
    if (!a.count) return '<p class="rv-empty">この体験はまだ体験談がありません。参加された方の声が届きしだい、ここに掲載します。</p>';
    const max = Math.max.apply(null, d.dist) || 1;
    return '<div class="rv-summary">' +
      `<div class="rv-score"><b>${a.rate.toFixed(2)}</b>${A.stars(a.rate)}<span>${n(a.count)}件の体験談</span></div>` +
      `<ul class="bars">${d.dist.map((c, i) => `<li><span>★${5 - i}</span><span class="bar-bg"><span class="bar-fg" style="width:${Math.round(c / max * 100)}%"></span></span><span>${n(c)}</span></li>`).join('')}</ul>` +
      `<ul class="subs">${d.sub.map((s) => `<li><span>${esc(s.label)}</span><b>${s.rate.toFixed(1)}</b></li>`).join('')}</ul></div>` +
      `<div class="who"><span>こんな方におすすめ</span>${d.whoTags.map((w) => `<span class="tag-soft">${esc(w)}</span>`).join('')}</div>` +
      `<div id="rvList">${d.reviews.slice(0, 3).map(reviewItem).join('')}</div>` +
      (a.count > 3 ? `<div class="rv-more"><button type="button" class="btn-outline" id="rvMore">全ての体験談を見る（${n(a.count)}件）</button></div>` : '');
  }

  function paymentHtml() {
    return '<table class="d-table"><tbody>' +
      '<tr><th>お支払い方法</th><td>クレジットカードなどのオンライン決済を想定しています。<br>※ サンプルサイトのため、実際の決済は行われません。</td></tr>' +
      '<tr><th>決済通貨</th><td>日本円</td></tr>' +
      `<tr><th>キャンセル料</th><td><ul>${d.cancel.map((c) => `<li><span>${esc(c[0])}</span><b>${esc(c[1])}</b></li>`).join('')}</ul></td></tr>` +
      `<tr><th>営業時間</th><td>${esc(d.operator.hours)}</td></tr>` +
      `<tr><th>定休日</th><td>${esc(d.operator.holiday)}</td></tr></tbody></table>`;
  }

  const sec = (id, label, body) => `<section class="d-sec" id="${id}"><h2 class="d-label">${label}</h2><div class="d-content">${body}</div></section>`;

  function pageHtml() {
    const related = C.related(a, 10);
    return '<div class="container">' + crumbsHtml() + headHtml() + galleryHtml() + cardsHtml() +
      sec('points', 'おすすめポイント', d.points.map((p) => `<p>${esc(p)}</p>`).join('')) +
      sec('plans', 'プラン',
        '<p class="d-lead">詳細をご確認の上、プランを1つお選びください。</p>' +
        `<div class="avail"><span>空き状況を確認</span><div class="trip" id="tripBox"></div>` +
        (a.days ? `<p class="avail-hint">催行日：${esc(C.daysLabel(a))}</p>` : '') + '</div>' +
        '<div class="plan-cards" id="planCards" role="radiogroup" aria-label="プラン"></div><div class="plan-panel" id="planPanel"></div>') +
      sec('reviews', '体験談', reviewsHtml()) +
      sec('operator', '催行会社', `<p><b>${esc(d.operator.name)}</b></p><p>${esc(d.operator.text)}</p>`) +
      sec('faq', 'よくある質問', d.faq.map((f, i) =>
        `<div class="faq-item"><button type="button" class="faq-q" aria-expanded="${i === 0}" aria-controls="faq-${i}"><span>${esc(f.q)}</span>${svg('chevD', 18)}</button>` +
        `<div class="faq-a" id="faq-${i}"${i === 0 ? '' : ' hidden'}><span>${esc(f.a)}</span></div></div>`).join('')) +
      sec('payment', 'お支払い・キャンセル', paymentHtml()) +
      '</div>' +
      (related.length ? `<section class="sec container related-sec" aria-labelledby="relTitle"><div class="sec-head"><h2 class="sec-title" id="relTitle">${esc(a.area)}の人気ランキング</h2>` +
        `<a href="${url.list({ area: a.area })}" class="sec-more">すべて見る</a></div>` +
        `<div class="carousel" data-carousel><div class="car-track">${related.map((x, i) => A.cardSmall(x, { rank: i + 1, heart: true })).join('')}</div></div></section>` : '');
  }

  /* ---------- プラン ---------- */
  function renderPlanCards() {
    $('#planCards').innerHTML = d.plans.map((pl) =>
      `<button type="button" class="plan-card" role="radio" aria-checked="${pl.index === st.plan}" data-plan="${pl.index}">` +
      `<span class="plan-name">${esc(pl.name)}</span><span class="plan-price">${yen(pl.prices[0].price)}${single ? '' : ' ~'}</span></button>`).join('');
  }

  function scheduleHtml() {
    return d.schedule.map((s, i) => {
      const time = st.start ? d.clock(st.start, s.offset) : '';
      return `<div class="tl-item${time ? '' : ' no-time'}">${time ? `<div class="tl-time">${time}</div>` : ''}<div class="tl-body"><h4>${esc(s.title)}${i === mealRow ? starBtn() : ''}</h4><p>${esc(s.text)}</p>` +
        (s.photo ? `<img src="${pic(s.photo, 360, 270)}" alt="" loading="lazy">` : '') + (i === mealRow && st.map ? spotHtml() : '') + '</div></div>';
    }).join('');
  }

  function renderPlanPanel() {
    const pl = d.plans[st.plan];
    const meta = d.overview.slice(1).map((o) => `<li>${svg(o.icon, 16)}${esc(o.value)}</li>`).join('');
    $('#planPanel').innerHTML =
      `<div class="pp-head"><div class="pp-name">${svg('check', 20)}<span>${esc(pl.name)}</span></div>` +
      `<div class="pp-prices">${pl.prices.map((pr) => `<div>${esc(pr.label)}<b>${yen(pr.price)}</b></div>`).join('')}</div></div>` +
      `<div class="pp-intro"><img src="${pic(d.photos[(st.plan % (d.photos.length - 1)) + 1], 400, 300)}" alt="">` +
      `<div><h3>プラン内容</h3><p>${esc(pl.desc)}</p><ul class="pp-meta">${meta}</ul></div></div>` +
      `<div class="pp-block"><h3><span>${esc(d.scheduleTitle)}</span>` +
      (d.starts.length ? `<label class="start-sel">開始時間<select id="startSel">${d.starts.map((s) => `<option${s === st.start ? ' selected' : ''}>${s}</option>`).join('')}</select></label>` : '') +
      `</h3><div class="timeline" id="timeline">${scheduleHtml()}</div></div>` +
      `<div class="pp-block"><h3>${single ? 'ご利用場所' : '参加場所'}</h3><p>${esc(d.meet)}</p></div>` +
      `<div class="cols-2" style="margin-top:12px"><div class="pp-block"><h3>料金に含まれるもの</h3>${list(d.include, 'dot-list')}</div>` +
      `<div class="pp-block"><h3>持ち物・服装</h3>${list(d.bring, 'dot-list')}</div></div>` +
      `<div class="pp-block"><h3>予約前の確認事項</h3>${list(d.notes, 'dot-list')}</div>` +
      '<div class="pp-total"><div class="pp-sum"><span id="ppInfo"></span><b id="ppPrice"></b></div>' +
      '<button type="button" class="btn-primary btn-book" data-book>このプランを予約する</button></div>';
    renderTotals();
  }

  function totals() {
    const pl = d.plans[st.plan], t = tripUI.get();
    let sum = 0;
    const parts = [];
    pl.prices.forEach((pr) => {
      const c = t[pr.key] || 0;
      if (!c) return;
      sum += pr.price * c;
      parts.push(single ? '数量 ' + c : pr.label.replace(/（.*$/, '') + c + '名');
    });
    return { sum: sum, people: parts.join('・'), date: t.date, plan: pl };
  }

  function renderTotals() {
    const x = totals();
    const info = (x.date ? A.fmtDate(x.date) : '参加日未選択') + '・' + x.people;
    $('#barPlan').textContent = x.plan.name;
    $('#barInfo').textContent = info;
    $('#barPrice').textContent = yen(x.sum);
    const pp = $('#ppPrice');
    if (pp) { pp.textContent = yen(x.sum); $('#ppInfo').textContent = '合計（' + info + '）'; }
  }

  function book() {
    const x = totals(), t = tripUI.get();
    if (!x.date) {
      A.toast('参加日を選んでください');
      const btn = $('#tripBox [data-f="date"]');
      btn.classList.add('is-alert');
      setTimeout(() => btn.classList.remove('is-alert'), 2400);
      tripUI.openDate();
      return;
    }
    location.href = url.booking({ id: a.id, plan: st.plan, date: x.date, adult: t.adult, child: t.child, start: st.start, meal: spots[st.meal] ? spots[st.meal].name : '' });
  }

  /* ---------- 写真の拡大表示 ---------- */
  function initPhotos() {
    const track = $('#photoTrack');
    track.innerHTML = d.photos.map((ph, i) => `<div><img src="${pic(ph, 960, 640)}" alt="写真 ${i + 1} / ${d.photos.length}" loading="lazy" draggable="false"></div>`).join('');
    const car = A.initCarousel($('#photoCarousel'));
    const modal = A.makeOverlay($('#photoModal'));
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-photo]');
      if (!b) return;
      modal.open(b);
      car.refresh(true);
      track.scrollLeft = (+b.dataset.photo) * track.clientWidth;
    });
    document.addEventListener('keydown', (e) => {
      if ($('#photoModal').hidden) return;
      if (e.key === 'ArrowRight') car.go(1);
      else if (e.key === 'ArrowLeft') car.go(-1);
    });
  }

  /* ---------- 組み立てと操作 ---------- */
  root.innerHTML = pageHtml();
  $('#buyBar').hidden = false;
  $('#barWish').innerHTML = A.heartBtn(a.id);

  tripUI = A.tripControls($('#tripBox'), {
    units: d.units.map((u) => ({ key: u.key, label: u.label })),
    minFirst: 1, isOpen: isOpen, note: a.days ? '催行日：' + C.daysLabel(a) : '',
    onChange: renderTotals
  });
  renderPlanCards();
  renderPlanPanel();
  initPhotos();
  A.initCarousels(document);
  A.syncWish();

  $('#planCards').addEventListener('click', (e) => {
    const b = e.target.closest('[data-plan]');
    if (!b) return;
    st.plan = +b.dataset.plan;
    renderPlanCards();
    renderPlanPanel();
    $('#planCards [aria-checked="true"]').focus();
  });
  $('#planPanel').addEventListener('change', (e) => {
    if (e.target.id !== 'startSel') return;
    st.start = e.target.value;
    $('#timeline').innerHTML = scheduleHtml();
  });
  /* お店を選ぶと、地図のピンをそのお店に動かす */
  $('#planPanel').addEventListener('click', (e) => {
    if (e.target.closest('[data-spotmap]')) {
      st.map = !st.map;
      $('#timeline').innerHTML = scheduleHtml();
      $('#timeline [data-spotmap]').focus();
      return;
    }
    const b = e.target.closest('[data-spot]');
    if (!b) return;
    st.meal = +b.dataset.spot;
    const box = $('#spotBox'), y = box.getBoundingClientRect().top;
    box.outerHTML = spotHtml();
    const star = $('#timeline [data-spotmap]');
    if (star) star.outerHTML = starBtn();
    window.scrollBy(0, $('#spotBox').getBoundingClientRect().top - y);
    $(`#spotBox [data-spot="${st.meal}"]`).focus();
  });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-book]')) book(); });

  /* 体験談をもっと見る／よくある質問の開閉／シェア */
  root.addEventListener('click', (e) => {
    if (e.target.closest('#rvMore')) {
      $('#rvList').innerHTML = d.reviews.map(reviewItem).join('');
      $('.rv-more').innerHTML = a.count > d.reviews.length ? `サンプルのため、表示できる体験談はここまでです（全${n(a.count)}件中 ${d.reviews.length}件）` : '';
      return;
    }
    const q = e.target.closest('.faq-q');
    if (q) {
      const open = q.getAttribute('aria-expanded') === 'true';
      q.setAttribute('aria-expanded', open ? 'false' : 'true');
      q.nextElementSibling.hidden = open;
      return;
    }
    if (e.target.closest('#shareBtn')) {
      const data = { title: document.title, url: location.href };
      const done = () => A.toast('このページのリンクをコピーしました');
      if (navigator.share) { navigator.share(data).catch(() => copy()); return; }
      copy();
      return;
      function copy() {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(done, () => A.toast('アドレスバーの URL をコピーしてご利用ください'));
      else A.toast('アドレスバーの URL をコピーしてご利用ください');
      }
    }
  });

  /* #reviews などが付いた URL で開いたとき */
  if (location.hash.length > 1) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) t.scrollIntoView();
  }
})();
