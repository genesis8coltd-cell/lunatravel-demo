/*
 * トップページ
 * 共通部品（ヘッダー・検索・カルーセルなど）は common.js、中身のデータは data.js にあります。
 */
(function () {
  'use strict';

  const A = window.App, D = A.D, C = A.C;
  const $ = A.$, esc = A.esc, pic = A.pic, url = A.url, svg = A.svg;
  const acts = (ids) => ids.map(C.get).filter(Boolean);
  const img = (item, w, h) => `<img src="${pic(item, w, h)}" alt="" loading="lazy" draggable="false">`;
  /* データの href（ページ）／link（一覧ページの条件）からリンク先をつくる。どちらも無ければ仮リンク */
  const hrefOf = (x) => x.href || (x.link ? url.list(x.link) : '#');

  function renderLists() {
    $('#bannerList').innerHTML = D.banners.map((b) =>
      `<a href="${hrefOf(b)}" class="banner" style="--tone:${b.tone}"><img src="${pic(b, 640, 360)}" alt="" draggable="false">` +
      `<span class="banner-body"><span class="banner-kicker">${esc(b.kicker)}</span><strong class="banner-title">${esc(b.title)}</strong></span>` +
      `<span class="banner-foot">${esc(b.foot)}</span></a>`).join('');

    /* メディア掲載（ヒーローのバッジと、掲載ツアーの一覧） */
    const M = D.SITE.media;
    const mediaActs = M ? C.query({ tags: [M.tag] }) : [];
    if (M) {
      const mediaUrl = url.list({ tags: M.tag });
      $('#heroMedia').href = mediaUrl;
      $('#heroMedia').hidden = false;
      if (mediaActs.length) {
        $('#mediaTitle').textContent = M.title;
        $('#mediaLead').textContent = M.intro;
        $('#mediaMore').href = mediaUrl;
        $('#mediaList').innerHTML = mediaActs.map((a) => A.cardSmall(a)).join('');
        $('#mediaSec').hidden = false;
      }
    }

    $('#recommendList').innerHTML = acts(D.recommend).map((a) => A.cardSmall(a)).join('');

    $('#promoList').innerHTML = D.promos.map((p) =>
      `<a href="${hrefOf(p)}" class="promo" style="--tone:${p.tone}"><img src="${pic(p)}" alt="" draggable="false">` +
      `<span class="promo-body"><strong class="promo-title">${esc(p.title)}</strong><span class="promo-sub">${esc(p.sub)}</span></span></a>`).join('');

    /* 国ごとの人気アクティビティ */
    $('#countrySections').innerHTML = D.countryPicks.map((cp, i) =>
      `<section class="sec container" aria-labelledby="t-country-${i}"><div class="sec-head"><h2 class="sec-title" id="t-country-${i}">${esc(cp.region)}の人気アクティビティ</h2>` +
      `<a href="${url.list({ area: cp.region })}" class="sec-more">すべて見る</a></div>` +
      `<div class="carousel" data-carousel><div class="car-track">${acts(cp.ids).map(A.cardLarge).join('')}</div></div></section>`).join('');

    $('#featureList').innerHTML = D.features.map((ft) =>
      `<a href="${hrefOf(ft)}" class="feature"><div class="feature-img">${img(ft)}<span class="feature-vertical" aria-hidden="true">${esc(ft.vertical)}</span></div>` +
      `<div class="feature-body"><h3 class="feature-title">${esc(ft.title)}</h3><p class="feature-sub">${esc(ft.sub)}</p></div></a>`).join('');

    /* 法人向けサービス */
    $('#bizList').innerHTML = D.business.map((b) =>
      `<a href="${url.corporate}#${esc(b.key)}" class="biz-card"><div class="biz-img">${img(b, 500, 200)}</div>` +
      `<div class="biz-body"><h3>${esc(b.title)}</h3><p>${esc(b.text)}</p><span class="biz-more">くわしく見る${svg('chevR', 14)}</span></div></a>`).join('');

    $('#guideList').innerHTML = D.guides.map((g) =>
      `<a href="${hrefOf(g)}" class="card card-g"><div class="thumb">${img(g)}</div><h3 class="card-title clamp-3">${esc(g.title)}</h3></a>`).join('');

    $('#posterList').innerHTML = D.posters.map((p) =>
      `<a href="${hrefOf(p)}" class="poster">${img(p, 300, 350)}` +
      `<span class="poster-body"><span class="poster-kicker">${esc(p.kicker)}</span><strong class="poster-title">${esc(p.title)}</strong></span></a>`).join('');

    /* 体験談：対象アクティビティの詳細ページへ */
    $('#reviewList').innerHTML = D.reviews.map((rv) => {
      const a = C.get(rv.act);
      const short = rv.text.length > 52 ? rv.text.slice(0, 52) + '...' : rv.text;
      const tour = a ? a.title + '　' + a.loc.replace('｜', ', ') : (rv.tour || '') + '　' + (rv.loc || '');
      return `<a href="${a ? url.detail(a.id) + '#reviews' : '#'}" class="review"><div class="review-img">${img(rv)}</div>` +
        `<div class="review-body"><h3 class="review-title">${esc(rv.title)}</h3>` +
        `<p class="review-text">${esc(short)}<span>続きを読む</span></p>` +
        `<p class="review-tour">${esc(tour)}</p></div></a>`;
    }).join('');

    /* 取り扱いエリア：写真タイルと、国ごとのエリア一覧 */
    $('#areaGrid').innerHTML = D.areaTiles.map((t) =>
      `<a href="${url.list({ area: t.label })}" class="area-tile">${img(Object.assign({ place: t.label }, t))}<span>${esc(t.label)}</span></a>`).join('');

    $('#areaRows').innerHTML = D.regions.map((rg) =>
      `<div class="area-row"><a href="${url.list({ area: rg.label })}" class="area-row-label">${esc(rg.label)}</a>` +
      `<div class="carousel" data-carousel data-nobtn><div class="car-track">${rg.areas.map((n) => `<a href="${url.list({ area: n })}" class="chip">${esc(n)}</a>`).join('')}</div></div></div>`).join('');
  }

  /* ヒーロー背景のスライド */
  function initHero() {
    const bg = $('#heroBg');
    const slides = D.heroSlides.map((s, i) => {
      const el = document.createElement('div');
      el.className = 'hero-slide' + (i === 0 ? ' is-active' : '');
      /* data.js の heroSlides は、画像ファイルのパス／場面の名前／{ scene, photo, place } のどれでも書けます */
      const src = typeof s === 'string' && /\.(jpe?g|png|webp|avif)$/i.test(s) ? s
        : pic(Object.assign({ seed: 'hero' + i }, typeof s === 'string' ? { scene: s } : s), 1280, 421);
      el.style.backgroundImage = 'url("' + src + '")';
      bg.appendChild(el);
      return el;
    });
    if (slides.length < 2 || A.reduceMotion) return;
    let cur = 0;
    setInterval(() => {
      if (document.hidden || A.isMobile()) return;
      slides[cur].classList.remove('is-active');
      cur = (cur + 1) % slides.length;
      slides[cur].classList.add('is-active');
    }, 6000);
  }

  /* 国のタブと、その国のエリア */
  function initPopular() {
    const tabs = $('#popularTabs'), box = $('#popularPills');
    tabs.innerHTML = D.regions.map((rg, i) =>
      `<button type="button" class="tab" role="tab" aria-selected="${i === 0}" data-tab="${esc(rg.label)}">${esc(rg.label)}</button>`).join('');
    tabs.hidden = D.regions.length < 2;   // 行き先が1つだけならタブは出さない
    A.initTabs(tabs, (key) => {
      const rg = C.regions[key];
      box.innerHTML = `<a href="${url.list({ area: rg.label })}" class="pill pill-all">${esc(rg.label)}すべて</a>` +
        rg.areas.map((n) => `<a href="${url.list({ area: n })}" class="pill">${esc(n)}</a>`).join('');
    });
  }

  renderLists();
  initHero();
  initPopular();
  const carousels = A.initCarousels(document);

  /* スマホではバナーを自動で送る */
  const banner = carousels.bannerCarousel;
  if (banner && !A.reduceMotion) {
    let touched = 0;
    ['pointerdown', 'touchstart', 'wheel'].forEach((ev) => banner.track.addEventListener(ev, () => { touched = Date.now(); }, { passive: true }));
    setInterval(() => {
      if (!A.isMobile() || document.hidden || Date.now() - touched < 6000) return;
      const t = banner.track, atEnd = t.scrollLeft >= banner.max() - 2;
      t.scrollTo({ left: atEnd ? 0 : t.scrollLeft + banner.step(), behavior: 'smooth' });
    }, 5000);
  }
})();
