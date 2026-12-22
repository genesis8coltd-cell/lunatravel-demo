/*
 * 全ページ共通の部品と動き
 *  - ヘッダー／カテゴリーナビ／フッター／メニュー類は、ここから各ページに差し込みます
 *    （各 HTML には <main> の中身だけを書きます。ヘッダーを直すときは mountShell を編集）
 *  - カルーセル、モーダル、検索、保存リスト（ハート）、日付・人数の入力もここにあります
 *  - ページごとの処理は top.js / list.js / detail.js / wishlist.js / booking.js / flyingdress.js / corporate.js にあります
 */
(function () {
  'use strict';

  const D = window.SITE_DATA;
  const C = window.Catalog;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.prototype.slice.call((el || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 991px)').matches;
  const smooth = reduceMotion ? 'auto' : 'smooth';
  const isTop = document.body.dataset.page === 'top';

  /* 画像：item.img があればその写真、なければ写真ライブラリ（photos.js）から選び、それも無ければ仮のイラスト */
  const pic = (item, w, h) => item.img || (window.Photos && window.Photos.forItem(item, w, h)) ||
    window.Scenes.scene(item.scene, item.seed || item.title || item.label || '', w, h);

  /* ---------- URL ---------- */
  function qs(p) {
    const u = new URLSearchParams();
    Object.keys(p || {}).forEach((k) => {
      const v = p[k];
      if (v == null || v === '' || v === false || (Array.isArray(v) && !v.length)) return;
      u.set(k, Array.isArray(v) ? v.join(',') : v === true ? '1' : v);
    });
    const s = u.toString();
    return s ? '?' + s : '';
  }
  const url = {
    top: 'index.html',
    wishlist: 'wishlist.html',
    flyingdress: 'flyingdress.html',
    corporate: 'corporate.html',
    list: (p) => 'list.html' + qs(p),
    detail: (id) => 'detail.html' + qs({ id: id }),
    booking: (p) => 'booking.html' + qs(p),
    signup: 'signup.html'
  };
  const params = () => { const o = {}; new URLSearchParams(location.search).forEach((v, k) => { o[k] = v; }); return o; };

  /* ---------- 表示用の整形 ---------- */
  const yen = (n) => '¥ ' + Number(n).toLocaleString('ja-JP');
  const pad = (n) => (n < 10 ? '0' : '') + n;
  const toYmd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parseYmd = (s) => { const p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  const validYmd = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(parseYmd(s));
  function fmtDate(s, long) {
    if (!validYmd(s)) return '';
    const d = parseYmd(s), w = '（' + C.week[d.getDay()] + '）';
    return long ? d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日' + w : (d.getMonth() + 1) + '/' + d.getDate() + w;
  }

  /* ---------- アイコン ---------- */
  const ICON = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
    heart: '<path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.6a4.3 4.3 0 017.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    chevR: '<path d="M9 5l7 7-7 7"/>',
    chevL: '<path d="M15 5l-7 7 7 7"/>',
    chevD: '<path d="M5 9l7 7 7-7"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.8a3.5 3.5 0 010 6.4M18 14.3c2.1.8 3.5 2.8 3.5 5.7"/>',
    filter: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
    share: '<path d="M12 15V3.5M8 7l4-4 4 4M5 12v7.5h14V12"/>',
    camera: '<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.4v.4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7.5l8.5 6 8.5-6"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>',
    research: '<path d="M4 19V10M9 19V5M14 19v-5"/><circle cx="17.5" cy="16" r="3"/><path d="M19.7 18.2L22 20.5"/>',
    /* カテゴリー */
    tour: '<path d="M5 21V4M5 5h12l-2.5 3.5L17 12H5"/>',
    desert: '<circle cx="17.5" cy="6.5" r="2.5"/><path d="M2 16.5c3-4 5.5-5 8-5s4 2.5 6.5 2.5 3.5-1 5.5-1M2 20.5c4-2 7-2.5 10-2.5s6 1 10 1"/>',
    flyingdress: '<circle cx="7.5" cy="4.5" r="1.8"/><path d="M7.5 6.5v4M7.5 10.5L4.5 20h6zM8.6 11.6c3.4-3.6 8-4.6 12.4-2.6-3 .8-4.8 2.8-5 6-2.2-1.3-4.3-2-6.2-2.2"/>',
    balloon: '<path d="M12 3a6.5 6.5 0 016.5 6.5c0 3.5-3 5.5-4.5 8h-4c-1.5-2.5-4.5-4.5-4.5-8A6.5 6.5 0 0112 3z"/><path d="M10 17.5h4v3h-4zM12 3c-2 2.5-2.5 9-1 14.5M12 3c2 2.5 2.5 9 1 14.5"/>',
    cruise: '<path d="M3 17l2 4h14l2-4M5 17v-6l7-3 7 3v6M12 8V3M9 5h6"/>',
    activity: '<circle cx="16" cy="6" r="2"/><path d="M6 12l5-3 4 3M2 16c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M2 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/>',
    ticket: '<path d="M3 8a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4zM14 6v12"/>',
    transfer: '<path d="M3 16v-3l2-5h14l2 5v3M3 16h18v3H3zM6 19v2M18 19v2"/><circle cx="7.5" cy="14" r=".6"/><circle cx="16.5" cy="14" r=".6"/>',
    restaurant: '<path d="M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10M17 3c-2 2-3 4-3 7h3zM17 10v11"/>',
    spa: '<path d="M12 21c-5 0-8-3-9-7 3 0 5 1 6 2-1-4 0-8 3-11 3 3 4 7 3 11 1-1 3-2 6-2-1 4-4 7-9 7z"/>',
    culture: '<path d="M3 6c3 1.2 15 1.2 18 0M5 10h14M7 6.6V21M17 6.6V21M12 7v3"/>',
    photo: '<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    /* 特集リンク */
    media: '<path d="M12 6.5C10 5 7.5 4.5 4 4.5v13c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2v-13c-3.5 0-6 .5-8 2zM12 6.5v13"/>',
    gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5M12 8c-1.5-3.5-5.5-4-5.5-1.5S10 8 12 8zM12 8c1.5-3.5 5.5-4 5.5-1.5S14 8 12 8z"/>',
    event: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 12.2l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    passport: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><circle cx="12" cy="10" r="3.5"/><path d="M8.5 10h7M12 6.5c1.2 1 1.2 6 0 7M12 6.5c-1.2 1-1.2 6 0 7M9 17.5h6"/>',
    corporate: '<path d="M4 21V5.5L13 3v18M13 9l7 2v10M2.5 21h19M7 8.5h3M7 12h3M7 15.5h3M16 14h1.5M16 17.5h1.5"/>',
    /* SNS（汎用ピクトグラム） */
    snsPhoto: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>',
    snsX: '<path d="M5 4l14 16M19 4L5 20"/>',
    snsChat: '<path d="M12 4c-5 0-9 3.1-9 7 0 2.4 1.5 4.5 3.9 5.8L6 20l4-2.1c.6.1 1.3.1 2 .1 5 0 9-3.1 9-7s-4-7-9-7z"/>',
    snsVideo: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>',
    snsF: '<circle cx="12" cy="12" r="9.5"/><path d="M13.2 20v-9.6c0-1.3.8-2.1 2.3-2.1M10.5 13h5"/>',
    snsMusic: '<path d="M10 17V5c2 2.6 4.4 3.6 7 3.6"/><circle cx="7.5" cy="17" r="2.8"/>'
  };
  const STAR = 'M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z';
  const svg = (name, size) => {
    size = size || 24;
    return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name] || ''}</svg>`;
  };
  function stars(rate) {
    let s = '';
    for (let i = 1; i <= 5; i++) s += `<svg class="star${i <= Math.round(rate) ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}"/></svg>`;
    return `<span class="stars">${s}</span>`;
  }
  /* HTML に書いた <span data-ico="search"> をアイコンに置き換える */
  /* <img data-scene="desert"> や <div data-scene-bg="desert"> に画像を入れる。
     data-pic="ファイル名"（photos.js の写真）や data-place="エリア名" を足すと写真になります。普通に src を書いても OK */
  const hydrate = (root) => {
    $$('[data-ico]', root).forEach((el) => { el.outerHTML = svg(el.dataset.ico, +el.dataset.size || 24); });
    const item = (d, scene) => ({ scene: scene, seed: d.seed || '', photo: d.pic || '', place: d.place || '' });
    $$('img[data-scene]', root).forEach((el) => { el.src = pic(item(el.dataset, el.dataset.scene), +el.dataset.w || 400, +el.dataset.h || 300); });
    $$('[data-scene-bg]', root).forEach((el) => { el.style.backgroundImage = 'url("' + pic(item(el.dataset, el.dataset.sceneBg), +el.dataset.w || 1280, +el.dataset.h || 480) + '")'; });
  };

  /* =========================================================
     保存リスト・旅の予定（ブラウザ内に保存）
     ========================================================= */
  function store(storage, key, fallback) {
    return {
      get() { try { const v = JSON.parse(storage.getItem(key)); return v == null ? fallback() : v; } catch (e) { return fallback(); } },
      set(v) { try { storage.setItem(key, JSON.stringify(v)); } catch (e) { /* 保存できない環境では何もしない */ } }
    };
  }
  const safeStorage = (name) => { try { return window[name]; } catch (e) { return { getItem: () => null, setItem: () => {} }; } };
  const wishStore = store(safeStorage('localStorage'), 'site.wishlist', () => []);
  const tripStore = store(safeStorage('sessionStorage'), 'site.trip', () => ({ date: '', adult: 0, child: 0 }));

  const wish = {
    all: () => wishStore.get().filter((id) => C.get(id)),
    has: (id) => wishStore.get().indexOf(id) >= 0,
    toggle(id) {
      const list = wishStore.get(), i = list.indexOf(id);
      if (i >= 0) list.splice(i, 1); else list.unshift(id);
      wishStore.set(list);
      return i < 0;
    }
  };
  const trip = {
    get() { const t = tripStore.get(); if (!validYmd(t.date) || parseYmd(t.date) < startOfToday()) t.date = ''; t.adult = +t.adult || 0; t.child = +t.child || 0; return t; },
    set: (t) => tripStore.set({ date: t.date || '', adult: t.adult || 0, child: t.child || 0 })
  };
  function startOfToday() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }

  function syncWish(root) {
    $$('[data-wish]', root).forEach((b) => {
      const on = wish.has(b.dataset.wish);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', on ? '保存リストから外す' : '保存リストに追加');
      const label = $('[data-wish-label]', b);
      if (label) label.textContent = on ? '保存済み' : (label.dataset.wishLabel || '保存する');
    });
    const n = wish.all().length;
    $$('[data-wish-count]').forEach((el) => { el.textContent = n; el.hidden = n === 0; });
  }
  const heartBtn = (id, cls) => `<button type="button" class="wish-btn${cls ? ' ' + cls : ''}" data-wish="${esc(id)}" aria-pressed="false" aria-label="保存リストに追加">${svg('heart', 20)}</button>`;

  /* ---------- お知らせ（トースト） ---------- */
  let toastTimer = 0;
  function toast(msg) {
    let el = $('#toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2600);
  }

  /* =========================================================
     カード類
     ========================================================= */
  const priceHtml = (a) => `<span class="price">${yen(a.sale)}${a.from ? ' ~' : ''}</span>` + (a.off ? `<span class="off">${a.off}% OFF</span>` : '');
  const rateHtml = (a) => !a.count ? '<div class="card-rate"><span class="rate-new">新着</span></div>' : `<div class="card-rate" aria-label="評価 ${a.rate.toFixed(2)}（${a.count}件）">${stars(a.rate)}<span>${a.rate.toFixed(2)}</span><span class="rate-count">(${a.count.toLocaleString('ja-JP')})</span></div>`;
  const thumb = (item, extra) => `<div class="thumb"><img src="${pic(item)}" alt="" loading="lazy" draggable="false">${extra || ''}</div>`;
  const rankBadge = (n) => (n ? `<span class="rank${n <= 3 ? ' rank-top' : ''}">${n}</span>` : '');
  /* メディア掲載バッジ（data.js の SITE.media.tag が付いたアクティビティに表示） */
  const MEDIA = D.SITE.media || null;
  const mediaBadge = (a, cls) => (MEDIA && a.media ? `<span class="${cls || 'label-media'}">${esc(MEDIA.label)}</span>` : '');

  /* 小さいカード（カルーセル用）。opt.rank で順位バッジ、opt.heart でハートを付ける */
  function cardSmall(a, opt) {
    opt = opt || {};
    return `<div class="card card-s act"><a href="${url.detail(a.id)}" class="act-link">${thumb(a, rankBadge(opt.rank) + mediaBadge(a))}` +
      `<h3 class="card-title">${esc(a.title)}</h3><p class="card-price">${priceHtml(a)}</p>${rateHtml(a)}</a>` +
      (opt.heart ? heartBtn(a.id, 'wish-on-thumb') : '') + '</div>';
  }
  /* 大きいカード（トップページ） */
  const cardLarge = (a) => `<a href="${url.detail(a.id)}" class="card card-l">${thumb(a, mediaBadge(a))}<h3 class="card-title">${esc(a.title)}</h3><p class="card-loc">${esc(a.loc)}</p></a>`;

  /* 一覧ページ・保存リストの横長カード */
  function cassette(a, opt) {
    opt = opt || {};
    const href = url.detail(a.id);
    const tags = a.tags.filter((t) => !MEDIA || t !== MEDIA.tag).concat([a.durLabel]).map((t) => `<li>${esc(t)}</li>`).join('');
    return `<article class="cas"><div class="cas-main">` +
      `<div class="cas-media"><a href="${href}" class="cas-img" tabindex="-1" aria-hidden="true"><img src="${pic(a, 400, 300)}" alt="" loading="lazy">${rankBadge(opt.rank)}${a.off ? '<span class="label-sale">キャンペーン中</span>' : ''}${mediaBadge(a)}</a>` +
      heartBtn(a.id, 'wish-on-thumb') + '</div>' +
      `<div class="cas-body"><h3 class="cas-title"><a href="${href}">${esc(a.title)}</a></h3>${rateHtml(a)}` +
      `<p class="cas-loc">${svg('pin', 14)}${esc(a.loc)}<span>${esc(a.catLabel)}</span></p>` +
      `<div class="cas-buy"><p class="cas-price">${priceHtml(a)}</p><a href="${href}" class="btn-detail">詳細を見る</a></div></div></div>` +
      `<div class="cas-foot"><ul class="tags">${tags}</ul><p class="cas-days">${esc(C.daysLabel(a))}</p>` +
      (a.recent ? `<p class="cas-hot"><b>人気!</b> 直近で${a.recent}組の予約が入りました</p>` : '') + '</div></article>';
  }

  /* =========================================================
     カルーセル（横スクロール・矢印・ドット・ドラッグ）
     ========================================================= */
  function dragScroll(el) {
    let down = false, moved = false, sx = 0, sl = 0;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = el.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 6) { moved = true; el.classList.add('is-dragging'); }
      if (moved) el.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (moved) el.classList.remove('is-dragging');
    });
    el.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);
    el.addEventListener('dragstart', (e) => e.preventDefault());
  }

  function initCarousel(root) {
    const track = $('.car-track', root);
    if (!track || root.hasAttribute('data-car-ready')) return null;
    root.setAttribute('data-car-ready', '');
    let prev = null, next = null, dots = null, ticking = false;

    if (!root.hasAttribute('data-nobtn')) {
      prev = document.createElement('button');
      prev.type = 'button'; prev.className = 'car-btn car-prev'; prev.setAttribute('aria-label', '前へ'); prev.innerHTML = svg('chevL', 20);
      next = document.createElement('button');
      next.type = 'button'; next.className = 'car-btn car-next'; next.setAttribute('aria-label', '次へ'); next.innerHTML = svg('chevR', 20);
      root.appendChild(prev); root.appendChild(next);
    }
    if (root.hasAttribute('data-dots')) {
      dots = document.createElement('div');
      dots.className = 'car-dots';
      root.appendChild(dots);
    }

    const step = () => {
      const first = track.firstElementChild;
      if (!first) return track.clientWidth;
      return first.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
    };
    const max = () => Math.max(0, track.scrollWidth - track.clientWidth);

    function buildDots() {
      if (!dots) return;
      const n = max() < 4 ? 1 : Math.round(max() / step()) + 1;
      if (dots.children.length === n) return;
      dots.innerHTML = '';
      for (let i = 0; i < n; i++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', (i + 1) + 'ページ目へ');
        b.addEventListener('click', () => track.scrollTo({ left: i * step(), behavior: smooth }));
        dots.appendChild(b);
      }
      dots.hidden = n <= 1;
    }
    function update() {
      ticking = false;
      const x = track.scrollLeft, m = max();
      root.classList.toggle('at-start', x <= 2);
      root.classList.toggle('at-end', x >= m - 2);
      if (prev) { prev.hidden = x <= 2; next.hidden = x >= m - 2; }
      if (dots && dots.children.length) {
        const i = Math.min(dots.children.length - 1, Math.round(x / step()));
        for (let k = 0; k < dots.children.length; k++) dots.children[k].setAttribute('aria-current', k === i ? 'true' : 'false');
      }
    }
    function go(dir) {
      const s = step();
      const per = Math.max(1, Math.floor((track.clientWidth + 1) / s));
      track.scrollBy({ left: dir * per * s, behavior: smooth });
    }

    if (prev) {
      prev.addEventListener('click', () => go(-1));
      next.addEventListener('click', () => go(1));
    }
    track.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', () => { buildDots(); update(); });
    window.addEventListener('load', () => { buildDots(); update(); });
    dragScroll(track);
    buildDots(); update();

    return { track: track, step: step, max: max, go: go, refresh: (keepPosition) => { if (!keepPosition) track.scrollLeft = 0; buildDots(); update(); } };
  }

  /* root の中の [data-carousel] をまとめて初期化。id を付けたものは戻り値から操作できます */
  function initCarousels(root) {
    const api = {};
    $$('[data-carousel]', root).forEach((el) => {
      const c = initCarousel(el);
      if (c && el.id) api[el.id] = c;
    });
    return api;
  }

  /* =========================================================
     タブ／モーダル・ドロワー／ポップオーバー
     ========================================================= */
  function initTabs(wrap, onChange) {
    const tabs = $$('.tab', wrap);
    const select = (tab) => {
      tabs.forEach((t) => t.setAttribute('aria-selected', t === tab ? 'true' : 'false'));
      onChange(tab.dataset.tab);
    };
    tabs.forEach((t) => t.addEventListener('click', () => select(t)));
    select(tabs.filter((t) => t.getAttribute('aria-selected') === 'true')[0] || tabs[0]);
  }

  function makeOverlay(el) {
    let opener = null;
    function open(from) {
      opener = from || document.activeElement;
      el.hidden = false;
      document.body.classList.add('is-locked');
      const c = $('[data-close]', el);
      if (c) c.focus();
    }
    function close() {
      if (el.hidden) return;
      el.hidden = true;
      if (!$$('.modal, .drawer').some((m) => !m.hidden)) document.body.classList.remove('is-locked');
      if (opener && opener.focus) opener.focus();
    }
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    return { open: open, close: close, el: el };
  }

  const popClosers = [];
  const closePopovers = () => popClosers.forEach((f) => f());
  function popover(btn, panel, onOpen) {
    const set = (v) => { panel.hidden = !v; btn.setAttribute('aria-expanded', v ? 'true' : 'false'); if (v && onOpen) onOpen(); };
    btn.addEventListener('click', (e) => { e.stopPropagation(); const willOpen = panel.hidden; closePopovers(); set(willOpen); });
    panel.addEventListener('click', (e) => e.stopPropagation());
    popClosers.push(() => set(false));
    return { close: () => set(false) };
  }
  document.addEventListener('click', closePopovers);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePopovers(); });

  /* =========================================================
     カレンダーと「参加日・利用数」の入力
     ========================================================= */
  function calendar(host, opt) {
    const today = startOfToday();
    let value = opt.value || '';
    let view = value ? parseYmd(value) : new Date(today);
    view.setDate(1);

    function render() {
      const y = view.getFullYear(), m = view.getMonth();
      const lead = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
      let cells = '';
      for (let i = 0; i < lead; i++) cells += '<span></span>';
      for (let d = 1; d <= days; d++) {
        const dt = new Date(y, m, d), v = toYmd(dt);
        const off = dt < today || (opt.isOpen && !opt.isOpen(dt));
        cells += `<button type="button" class="cal-day${v === value ? ' is-on' : ''}${+dt === +today ? ' is-today' : ''}" data-v="${v}"${off ? ' disabled' : ''}>${d}</button>`;
      }
      const canPrev = new Date(y, m, 1) > today;
      host.innerHTML =
        `<div class="cal-head"><button type="button" class="cal-nav" data-nav="-1" aria-label="前の月"${canPrev ? '' : ' disabled'}>${svg('chevL', 16)}</button>` +
        `<strong>${y}年${m + 1}月</strong><button type="button" class="cal-nav" data-nav="1" aria-label="次の月">${svg('chevR', 16)}</button></div>` +
        `<div class="cal-week">${C.week.map((w) => `<span>${w}</span>`).join('')}</div><div class="cal-grid">${cells}</div>` +
        (opt.note ? `<p class="cal-note">${esc(opt.note)}</p>` : '') +
        `<div class="cal-foot"><button type="button" class="link-btn" data-clear${value ? '' : ' disabled'}>日付をクリア</button></div>`;
    }
    host.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-nav]'), day = e.target.closest('.cal-day'), clear = e.target.closest('[data-clear]');
      if (nav) { view.setMonth(view.getMonth() + (+nav.dataset.nav)); render(); }
      else if (day) { value = day.dataset.v; render(); opt.onPick(value); }
      else if (clear) { value = ''; render(); opt.onPick(''); }
    });
    render();
    return { set(v) { value = v || ''; if (value) { view = parseYmd(value); view.setDate(1); } render(); } };
  }

  /*
   * 参加日ボタンと利用数ボタンを el の中につくる
   * opt = { units:[{key,label}], minFirst:1, isOpen(date), note, onChange(trip) }
   */
  function tripControls(el, opt) {
    opt = opt || {};
    const units = opt.units || [{ key: 'adult', label: '大人' }, { key: 'child', label: '子供' }];
    const t = trip.get();
    if (opt.isOpen && t.date && !opt.isOpen(parseYmd(t.date))) t.date = '';
    const single = units.length === 1;                  // 「1点あたり」「1組あたり」など、区分が1つだけの商品
    if (single) { t.adult = 1; t.child = 0; }
    else if (opt.minFirst && t.adult < opt.minFirst) t.adult = Math.max(opt.minFirst, 2);

    el.innerHTML =
      `<div class="f-wrap"><button type="button" class="f-btn" data-f="date" aria-expanded="false">${svg('calendar', 18)}<span></span></button><div class="pop pop-cal" hidden></div></div>` +
      `<div class="f-wrap"><button type="button" class="f-btn" data-f="people" aria-expanded="false">${svg('people', 18)}<span></span></button><div class="pop pop-people" hidden>` +
      units.map((u) => `<div class="stepper" data-key="${u.key}"><span class="stepper-label">${esc(u.label)}</span>` +
        `<button type="button" class="step-btn" data-step="-1" aria-label="${esc(u.label)}を減らす">${svg('minus', 16)}</button><output>0</output>` +
        `<button type="button" class="step-btn" data-step="1" aria-label="${esc(u.label)}を増やす">${svg('plus', 16)}</button></div>`).join('') +
      '<button type="button" class="btn-primary btn-sm" data-done>決定</button></div></div>';

    const dateBtn = $('[data-f="date"]', el), peopleBtn = $('[data-f="people"]', el);
    const calPop = $('.pop-cal', el), peoplePop = $('.pop-people', el);

    function paint() {
      $('span', dateBtn).textContent = t.date ? fmtDate(t.date) : '参加日';
      dateBtn.classList.toggle('is-set', !!t.date);
      const total = t.adult + t.child;
      $('span', peopleBtn).textContent = !total ? '利用数' : single ? '数量 ' + t.adult : '大人' + t.adult + (t.child ? '・子供' + t.child : '');
      peopleBtn.classList.toggle('is-set', total > 0);
      units.forEach((u, i) => {
        const row = $(`.stepper[data-key="${u.key}"]`, el), min = i === 0 ? (opt.minFirst || 0) : 0;
        $('output', row).textContent = t[u.key];
        $('[data-step="-1"]', row).disabled = t[u.key] <= min;
        $('[data-step="1"]', row).disabled = t[u.key] >= 20;
      });
    }
    function changed() {
      if (single) { const saved = trip.get(); saved.date = t.date; trip.set(saved); }   // 人数は他のページの設定を残す
      else trip.set(t);
      paint();
      if (opt.onChange) opt.onChange(t);
    }

    const datePop = popover(dateBtn, calPop);
    const cal = calendar(calPop, { value: t.date, isOpen: opt.isOpen, note: opt.note, onPick: (v) => { t.date = v; datePop.close(); changed(); } });
    const pplPop = popover(peopleBtn, peoplePop);
    peoplePop.addEventListener('click', (e) => {
      const b = e.target.closest('[data-step]');
      if (b) { const k = b.closest('.stepper').dataset.key; t[k] = Math.max(0, Math.min(20, t[k] + (+b.dataset.step))); changed(); }
      else if (e.target.closest('[data-done]')) pplPop.close();
    });
    paint();
    return {
      get: () => t,
      set(patch) { Object.assign(t, patch); cal.set(t.date); changed(); },
      openDate() { closePopovers(); dateBtn.click(); dateBtn.scrollIntoView({ behavior: smooth, block: 'center' }); }
    };
  }

  /* =========================================================
     共通の枠（ヘッダー・ナビ・フッター・メニュー）を差し込む
     ========================================================= */
  const ctx = { area: '', tab: '' };   // いま見ているエリアとタブ（一覧・詳細ページで設定）

  const menuHref = { '保存リスト': url.wishlist, '法人のお客様': url.corporate, '予約の確認・変更': 'signup.html', 'ログイン': 'signup.html#login', '新規お客様登録': 'signup.html#new' };
  /* お客様登録（signup.html）でこのブラウザに保存した情報。パスワードは入っていません */
  const member = () => { try { const m = JSON.parse(localStorage.getItem('luna.member.v1') || 'null'); return m && m.loggedIn ? m : null; } catch (e) { return null; } };
  /* ロゴ（ルナトラのマーク画像＋社名）。マークを差し替えるときは images/logo-lunatora.png を置き換えてください */
  const logoHtml = (cls) => `<a href="${url.top}" class="logo${cls ? ' ' + cls : ''}" aria-label="${esc(D.SITE.name)} トップページへ">` +
    '<img class="logo-mark" src="images/logo-lunatora.png" width="38" height="38" alt="">' +
    '<span class="logo-text"><span data-site="name"></span><small data-site="nameEn"></small></span></a>';

  function mountShell() {
    const app = !!D.SITE.app;
    const strip = !(isTop && app) ? '' :
      `<div class="app-strip" id="appStrip"><div class="app-strip-text"><strong>お得な情報を<br>アプリでチェック！</strong>` +
      `<a href="#" class="app-strip-btn">ダウンロードはこちら ${svg('chevR', 14)}</a></div>` +
      `<div class="app-strip-phone" aria-hidden="true"><span></span><span></span></div>` +
      `<button type="button" class="app-strip-close" aria-label="閉じる" data-dismiss="#appStrip">${svg('close', 14)}</button></div>`;

    const top = strip + `
<header class="header" id="siteHeader">
  <div class="container header-in">
    ${logoHtml()}
    <form class="search search-line js-search" role="search" id="headerSearch">
      <input type="text" aria-label="行き先、やりたいことから探す" autocomplete="off">
      <button type="submit" class="search-btn" aria-label="検索">${svg('search')}</button>
      <div class="suggest" hidden></div>
    </form>
    <div class="header-actions header-actions-pc">
      <a href="${url.corporate}" class="h-link">${svg('corporate', 26)}法人のお客様</a>
      <a href="${url.wishlist}" class="h-link"><span class="h-ico">${svg('heart', 26)}<span class="badge" data-wish-count hidden>0</span></span>保存リスト</a>
      <div class="user-menu">
        <button type="button" class="h-link" id="userBtn" aria-haspopup="true" aria-expanded="false">${svg('user', 26)}ようこそ、${member() ? esc(member().nick) : 'ゲスト'}さん</button>
        <div class="dropdown" id="userDropdown" hidden>${(member() ? [member().nick + ' さんの登録情報'].concat(D.userMenu.slice(2)) : D.userMenu).map((m, i) => `<a href="${menuHref[m] || (member() && !i ? 'signup.html' : '#')}">${esc(m)}</a>`).join('')}</div>
      </div>
    </div>
    <div class="header-actions header-actions-sp">
      <button type="button" class="h-btn" id="spSearchBtn" aria-expanded="false">${svg('search', 26)}探す</button>
      <a href="${url.wishlist}" class="h-btn"><span class="h-ico">${svg('heart', 26)}<span class="badge" data-wish-count hidden>0</span></span>保存リスト</a>
      <button type="button" class="h-btn" id="menuBtn" aria-haspopup="dialog">${svg('user', 26)}メニュー</button>
    </div>
  </div>
</header>
<nav class="tabbar" aria-label="探し方"><div class="container tabbar-in" id="tabBar"></div><div class="mega" id="mega" hidden></div></nav>
<nav class="catnav" aria-label="カテゴリー"><div class="container"><div class="carousel" data-carousel id="catCarousel"><div class="car-track" id="catList"></div></div></div></nav>`;

    const sns = [['snsPhoto', 'Instagram'], ['snsX', 'X'], ['snsChat', 'LINE'], ['snsVideo', 'YouTube'], ['snsF', 'Facebook'], ['snsMusic', 'TikTok']];
    /* フッターのリンク：文字だけなら仮リンク、{ label, href } ならそのページへ */
    const flink = (l) => (typeof l === 'string' ? `<li><a href="#">${esc(l)}</a></li>` : `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`);
    const fblock = (c) => `<div class="fcol"><button type="button" class="fcol-head" aria-expanded="false">${esc(c.title)}${svg('chevD', 16)}</button>` +
      `<ul>${c.links.map(flink).join('')}</ul></div>`;
    const closeBtn = (size) => `<button type="button" class="modal-close" aria-label="閉じる" data-close>${svg('close', size || 16)}</button>`;

    const bottom = `
<footer class="footer">
  <div class="container footer-in">
    <div class="footer-left">
      ${logoHtml('footer-logo')}
      <p class="footer-label">フォローする</p>
      <ul class="sns">${sns.map((s) => `<li><a href="#" aria-label="${s[1]}">${svg(s[0], 26)}</a></li>`).join('')}</ul>` + (!app ? '' : `
      <p class="footer-label">アプリをダウンロード</p>
      <div class="store-badges"><a href="#" class="store-badge"><small>iPhone / iPad</small>iOSアプリ</a><a href="#" class="store-badge"><small>Android</small>Androidアプリ</a></div>`) + `
    </div>
    <div class="footer-cols" id="footerCols">${D.footer.map((c) => `<div class="fgroup">${fblock(c)}${c.extra ? fblock(c.extra) : ''}</div>`).join('')}</div>
  </div>` + (D.SITE.sampleNote ? `
  <p class="sample-note">${esc(D.SITE.sampleNote)}</p>` : '') + `
  <p class="copyright">&copy; ${new Date().getFullYear()} <span data-site="company"></span> All Rights Reserved.</p>
</footer>

<div class="modal" id="areaModal" role="dialog" aria-modal="true" aria-labelledby="areaModalTitle" hidden>
  <div class="modal-panel">
    <h2 class="modal-title" id="areaModalTitle">エリアから探す</h2>${closeBtn()}
    <div class="accordion" id="areaAccordion"></div>
  </div>
</div>

<div class="modal" id="catModal" role="dialog" aria-modal="true" aria-labelledby="catModalTitle" hidden>
  <div class="modal-panel">
    <h2 class="modal-title" id="catModalTitle">カテゴリー一覧</h2>${closeBtn()}
    <div class="cat-grid" id="catGrid"></div>
  </div>
</div>

<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="メニュー" hidden>
  <div class="drawer-panel">
    <div class="drawer-head"><strong>ようこそ、${member() ? esc(member().nick) : 'ゲスト'}さん</strong>${closeBtn()}</div>
    <div class="drawer-cta">${member() ? `<a href="${url.signup}" class="btn-outline">登録情報</a>` : `<a href="${url.signup}#login" class="btn-primary">ログイン</a><a href="${url.signup}#new" class="btn-outline">新規お客様登録</a>`}</div>
    <ul class="drawer-list" id="drawerList"></ul>
  </div>
</div>` + (!(isTop && app) ? '' : `
<aside class="app-float" id="appFloat" aria-label="アプリのご案内">
  <button type="button" class="app-float-close" aria-label="閉じる" data-dismiss="#appFloat">${svg('close', 12)}</button>
  <div class="app-float-body"><small>＼ 予約の確認・変更もスマホで ／</small><strong>お得な情報を<br>アプリでチェック！</strong>
    <div class="qr" aria-hidden="true"><i></i><i></i><i></i><span>QRコード</span></div><a href="#">ダウンロードはこちら</a></div>
  <div class="app-float-phone" aria-hidden="true"><span></span><span></span><span></span></div>
</aside>`);

    document.body.insertAdjacentHTML('afterbegin', top);
    document.body.insertAdjacentHTML('beforeend', bottom);
  }

  /*
   * カテゴリーナビの項目
   *  - エリアを見ているときは、そのエリア内のカテゴリーへ（そのエリアで扱いが無いカテゴリーは全エリアの一覧へ）
   *  - 特集ページがあるカテゴリー（page）は、エリアを見ていないときはそのページへ
   *  - data.js の navLinks で、先頭・末尾に特集リンクを足せます
   */
  function navItems() {
    const extra = D.navLinks || {};
    const fixed = (list) => (list || []).map((x) => ({ key: x.key, label: x.label, href: x.href || url.list(x.link || {}) }));
    const tab = C.tab[ctx.tab || 'activities'];
    const cats = D.categories.filter((c) => !tab || tab.cats.indexOf(c.key) >= 0).map((c) => {
      const inArea = ctx.area && C.query({ area: ctx.area, category: c.key }).length > 0;
      return { key: c.key, label: c.label, href: inArea ? url.list({ area: ctx.area, category: c.key }) : (c.page || url.list({ category: c.key })) };
    });
    /* 先頭の特集リンク（メディア掲載など）は、いま見ている地域に該当するツアーがあるときだけ */
    const first = (extra.first || []).filter((x) => !ctx.area || !x.link || C.query(Object.assign({ area: ctx.area }, x.link, { tags: x.link.tags ? String(x.link.tags).split(',') : [] })).length);
    return fixed(first).concat(cats, fixed(extra.last));
  }
  function renderCategoryLinks() {
    const items = navItems();
    const tab = C.tab[ctx.tab];
    $('.catnav').hidden = !!(tab && !tab.cats.length);   // カテゴリーの無いタブ（ビザ）では、カテゴリーの列を出さない
    $('#catList').innerHTML = items.map((c) => `<a href="${c.href}" class="cat"><span class="cat-ico">${svg(c.key, 34)}</span>${esc(c.label)}</a>`).join('');
    $('#catGrid').innerHTML =
      `<a href="${url.list({ area: ctx.area })}" class="cat-tile">${svg('grid', 30)}<span>すべてのカテゴリー</span></a>` +
      items.map((c) => `<a href="${c.href}" class="cat-tile">${svg(c.key, 30)}<span>${esc(c.label)}</span></a>`).join('');
    $('#drawerList').innerHTML =
      D.userMenu.slice(2).map((m) => `<li><a href="${menuHref[m] || '#'}">${esc(m)}${svg('chevR', 16)}</a></li>`).join('') +
      `<li class="drawer-label">${ctx.area ? esc(ctx.area) + 'の' : ''}カテゴリーから探す</li>` +
      items.map((c) => `<li><a href="${c.href}">${esc(c.label)}${svg('chevR', 16)}</a></li>`).join('');
  }

  function renderSite() {
    const S = D.SITE;
    const all = C.all();   // 件数はカタログから数える
    const map = {
      name: S.name, nameEn: S.nameEn || '', company: S.company, catch: S.catch, sub: S.sub, media: S.media ? S.media.label : '',
      'stat-activities': all.length.toLocaleString('ja-JP'), 'stat-reviews': C.summary(all).reviews.toLocaleString('ja-JP')
    };
    $$('[data-site]').forEach((el) => { if (map[el.dataset.site] != null) el.textContent = map[el.dataset.site]; });
    $$('[data-site-placeholder]').forEach((el) => { el.placeholder = S.searchPlaceholder; });
    $('#headerSearch input').placeholder = ctx.area ? ctx.area + 'でやりたいことを探す' : S.searchPlaceholder;
  }
  function setTitle(text) { document.title = (text || D.SITE.title) + '｜' + D.SITE.name; }

  /* 一覧・詳細ページから呼ぶ：いま見ているエリアを共通部品に伝える */
  function setContext(c) {
    ctx.area = (c && c.area) || '';
    ctx.tab = (c && c.tab) || '';
    renderTabs();
    renderCategoryLinks();
    renderSite();
  }

  /* =========================================================
     上部のタブ（アクティビティ／フォト撮影／ビジネス視察）と、地域から選ぶメニュー
     - PC：タブにマウスを乗せる（またはクリック）と、左に地域・右にエリアの一覧が開きます
     - スマホ：タブを押すと、そのタブの一覧ページへ移動します（地域は一覧ページで選べます）
     ========================================================= */
  const regionAreas = (rg) => {
    const out = rg.areas.map((n) => ({ name: n, sub: rg.label }));
    C.base.forEach((a) => { if (a.city && a.region === rg.label && !out.some((x) => x.name === a.city)) out.push({ name: a.city, sub: rg.label + '発' }); });
    return out;
  };
  function renderTabs() {
    const cur = ctx.tab;
    $('#tabBar').innerHTML = C.tabs.map((t) =>
      `<a href="${t.href || url.list({ tab: t.key, area: ctx.area && C.query({ area: ctx.area, tab: t.key }).length ? ctx.area : '' })}" class="tab-pill${t.key === cur ? ' is-on' : ''}" data-tab="${t.key}"${t.key === cur ? ' aria-current="true"' : ''} aria-haspopup="true" aria-expanded="false">` +
      `<span class="tab-ico">${svg(t.icon, 22)}</span>${esc(t.label)}</a>`).join('') +
      `<button type="button" class="tab-area" data-open="area">${svg('pin', 18)}地域から探す</button>`;
    /* スマホでタブが横にはみ出すときは、いまのタブが見える位置まで横に送る */
    const on = $('.tab-pill.is-on', $('#tabBar'));
    if (on) $('#tabBar').scrollLeft = Math.max(0, on.offsetLeft - 12);
  }
  /* ビザのタブ：行き先の国を並べる */
  function visaMega(t) {
    const list = D.visas || [];
    if (!list.length) return '';
    const minPrice = (v) => Math.min.apply(null, v.types.map((x) => x[4]));
    return `<div class="container mega-in"><div class="mega-left">` +
      `<span class="mega-rg is-on">ビザの行き先<small>申請サポート・書類作成</small>${svg('chevR', 16)}</span>` +
      `<a class="mega-rg mega-all" href="${t.href}">すべてのビザを見る${svg('chevR', 16)}</a></div>` +
      `<div class="mega-right"><div class="mega-head"><a href="${t.href}" class="mega-title">行き先からビザを選ぶ${svg('chevR', 16)}</a></div>` +
      `<div class="mega-grid">${list.map((v) => `<a class="mega-tile" href="${t.href}?c=${v.key}"><img src="${pic(v, 96, 96)}" alt="" width="56" height="56" loading="lazy">` +
      `<span><b>${esc(v.short)}</b><small>${esc(v.name)}・${yen(minPrice(v))}〜</small></span></a>`).join('')}</div></div></div>`;
  }
  /* お土産・雑貨のメニュー：左に地域、右にその地域の種類 */
  function shopMega(t, regionLabel) {
    const goods = D.goods || [];
    const regions = D.regions.filter((rg) => goods.some((g) => rg.areas.indexOf(g.area) >= 0));
    const rg = regions.filter((r) => r.label === regionLabel)[0] || regions[0];
    if (!rg) return '';
    const mine = goods.filter((g) => rg.areas.indexOf(g.area) >= 0);
    const cats = (D.shopCats || []).map((c) => ({ c: c, n: mine.filter((g) => g.cat === c.key).length, g: mine.filter((g) => g.cat === c.key)[0] })).filter((x) => x.n);
    const href = (o) => 'shop.html' + qs(o);
    return `<div class="container mega-in"><div class="mega-left">` +
      regions.map((r) => `<button type="button" class="mega-rg${r === rg ? ' is-on' : ''}" data-mega-region="${esc(r.label)}">${esc(r.label)}のお土産<small>${esc(r.sub || '')}</small>${svg('chevR', 16)}</button>`).join('') +
      `<a class="mega-rg mega-all" href="shop.html">すべてのお土産・雑貨${svg('chevR', 16)}</a>` +
      `<a class="mega-more" href="corporate.html#contact">法人のまとめ買い・記念品のご相談${svg('chevR', 14)}</a></div>` +
      `<div class="mega-right"><div class="mega-head"><a href="${href({ region: rg.label })}" class="mega-title">${esc(rg.label)}のお土産・雑貨をすべて見る${svg('chevR', 16)}</a></div>` +
      `<div class="mega-grid">${cats.map((x) => `<a class="mega-tile" href="${href({ region: rg.label, cat: x.c.key })}"><img src="${pic(x.g, 96, 96)}" alt="" width="56" height="56" loading="lazy">` +
      `<span><b>${esc(x.c.label)}</b><small>${x.n}点</small></span></a>`).join('')}</div></div></div>`;
  }
  function megaHtml(tabKey, regionLabel) {
    const t = C.tab[tabKey];
    if (tabKey === 'visa') return visaMega(t);
    if (tabKey === 'shop') return shopMega(t, regionLabel);
    const regions = D.regions.filter((rg) => C.query({ area: rg.label, tab: tabKey }).length);
    const rg = regions.filter((r) => r.label === regionLabel)[0] || regions[0];
    if (!rg) return '';
    const left = regions.map((r) =>
      `<button type="button" class="mega-rg${r === rg ? ' is-on' : ''}" data-mega-region="${esc(r.label)}">${esc(r.label)}${esc(t.lead)}<small>${esc(r.sub || '')}</small>${svg('chevR', 16)}</button>`).join('') +
      `<a class="mega-rg mega-all" href="${url.list({ tab: tabKey })}">すべての地域${esc(t.lead)}${svg('chevR', 16)}</a>` +
      (t.more ? `<a class="mega-more" href="${esc(t.more.href)}">${esc(t.more.label)}${svg('chevR', 14)}</a>` : '');
    const tiles = regionAreas(rg).map((x) => {
      const list = C.query({ area: x.name, tab: tabKey });
      if (!list.length) return '';
      return `<a class="mega-tile" href="${url.list({ tab: tabKey, area: x.name })}"><img src="${pic(list[0], 96, 96)}" alt="" width="56" height="56" loading="lazy">` +
        `<span><b>${esc(x.name)}</b><small>${esc(x.sub)}・${list.length}件</small></span></a>`;
    }).join('');
    const cats = t.cats.filter((k) => C.query({ area: rg.label, category: k }).length).map((k) =>
      `<a class="chip" href="${url.list({ tab: tabKey, area: rg.label, category: k })}">${esc(C.catLabel[k])}</a>`).join('');
    return `<div class="container mega-in"><div class="mega-left">${left}</div><div class="mega-right">` +
      `<div class="mega-head"><a href="${url.list({ tab: tabKey, area: rg.label })}" class="mega-title">${esc(rg.label)}${esc(t.lead)}をすべて見る${svg('chevR', 16)}</a>` +
      (rg.partner ? `<span class="mega-partner">${esc(rg.partner)}</span>` : '') + `</div>` +
      `<div class="mega-grid">${tiles}</div>` + (cats ? `<div class="mega-cats">${cats}</div>` : '') + `</div></div>`;
  }
  function initTabs2() {
    const bar = $('#tabBar'), mega = $('#mega');
    let openTab = '', timer = 0;
    const close = () => {
      openTab = ''; mega.hidden = true;
      $$('.tab-pill', bar).forEach((b) => { b.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false'); });
    };
    const open = (key, region) => {
      const html = megaHtml(key, region);
      if (!html) return close();
      openTab = key; mega.innerHTML = html; mega.hidden = false;
      $$('.tab-pill', bar).forEach((b) => { const on = b.dataset.tab === key; b.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on ? 'true' : 'false'); });
    };
    const firstRegion = () => (ctx.area && C.resolveArea(ctx.area) ? (C.resolveArea(ctx.area).region || C.resolveArea(ctx.area).label) : '');
    bar.addEventListener('mouseover', (e) => {
      const b = e.target.closest('.tab-pill');
      if (!b || isMobile()) return;
      clearTimeout(timer);
      if (openTab !== b.dataset.tab) timer = setTimeout(() => open(b.dataset.tab, firstRegion()), 120);
    });
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('.tab-pill');
      if (!b || isMobile()) return;
      if (openTab !== b.dataset.tab) { e.preventDefault(); open(b.dataset.tab, firstRegion()); }   // 1回目は開くだけ。開いているタブをもう一度押すと一覧へ
    });
    mega.addEventListener('mouseover', (e) => {
      clearTimeout(timer);
      const r = e.target.closest('[data-mega-region]');
      if (r && !r.classList.contains('is-on')) open(openTab, r.dataset.megaRegion);
    });
    mega.addEventListener('click', (e) => {
      const r = e.target.closest('[data-mega-region]');
      if (r) open(openTab, r.dataset.megaRegion);
    });
    const leave = (e) => { if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('.tabbar')) { clearTimeout(timer); timer = setTimeout(close, 220); } };
    bar.parentElement.addEventListener('mouseout', leave);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openTab) close(); });
    document.addEventListener('click', (e) => { if (openTab && !e.target.closest('.tabbar')) close(); });
  }

  /* ---------- エリアから探す ---------- */
  let areaModal = null, catModal = null;
  function initModals() {
    areaModal = makeOverlay($('#areaModal'));
    catModal = makeOverlay($('#catModal'));
    const acc = $('#areaAccordion');
    acc.innerHTML = D.regions.map((rg, i) =>
      `<div class="acc-item"><button type="button" class="acc-head" aria-expanded="true" aria-controls="acc-${i}">${esc(rg.label)}${rg.sub ? `<small>${esc(rg.sub)}</small>` : ''}${svg('chevD', 18)}</button>` +
      `<div class="acc-body" id="acc-${i}"><a href="${url.list({ area: rg.label })}" class="chip chip-all">${esc(rg.label)}すべて</a>` +
      `${rg.areas.map((n) => `<a href="${url.list({ area: n })}" class="chip">${esc(n)}</a>`).join('')}</div></div>`).join('');
    acc.addEventListener('click', (e) => {
      const head = e.target.closest('.acc-head');
      if (!head) return;
      const open = head.getAttribute('aria-expanded') === 'true';
      head.setAttribute('aria-expanded', open ? 'false' : 'true');
      head.nextElementSibling.hidden = open;
    });
    /* ページ内の [data-open="area"] / [data-open="category"] ボタンで開く */
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-open]');
      if (!b) return;
      if (b.dataset.open === 'area') areaModal.open(b);
      else if (b.dataset.open === 'category') catModal.open(b);
    });
  }

  /* ---------- メニュー・フッター・その他 ---------- */
  function initMenus() {
    const drawer = makeOverlay($('#drawer'));
    $('#menuBtn').addEventListener('click', (e) => drawer.open(e.currentTarget));

    const btn = $('#userBtn'), dd = $('#userDropdown');
    const setOpen = (v) => { dd.hidden = !v; btn.setAttribute('aria-expanded', v ? 'true' : 'false'); };
    btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(dd.hidden); });
    document.addEventListener('click', (e) => { if (!dd.hidden && !e.target.closest('.user-menu')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

    /* スマホの「探す」：トップは検索欄へ移動、ほかのページはヘッダー下に検索欄を出す */
    $('#spSearchBtn').addEventListener('click', (e) => {
      const hero = $('#heroSearch input');
      if (hero) { hero.scrollIntoView({ behavior: smooth, block: 'center' }); hero.focus({ preventScroll: true }); return; }
      const open = $('#siteHeader').classList.toggle('is-search-open');
      e.currentTarget.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) $('#headerSearch input').focus();
    });

    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dismiss]');
      if (b) { const t = $(b.dataset.dismiss); if (t) t.hidden = true; }
    });

    $('#footerCols').addEventListener('click', (e) => {
      const head = e.target.closest('.fcol-head');
      if (!head || !isMobile()) return;
      const open = head.parentElement.classList.toggle('is-open');
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    /* ハート（保存リスト） */
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-wish]');
      if (!b) return;
      e.preventDefault();
      const added = wish.toggle(b.dataset.wish);
      syncWish();
      toast(added ? '保存リストに追加しました' : '保存リストから外しました');
      document.dispatchEvent(new CustomEvent('wish:change', { detail: { id: b.dataset.wish, added: added } }));
    });

    /* まだ用意していないリンク（href="#"） */
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href="#"]');
      if (!a) return;
      e.preventDefault();
      toast('このリンク先はまだ用意していません（サンプル）');
    });
  }

  /* =========================================================
     検索（入力候補 → 一覧ページ／詳細ページへ）
     ========================================================= */
  function initSearch(root) {
    const areaSet = {};
    D.regions.forEach((rg) => { areaSet[rg.label] = 1; });
    C.areas.forEach((a) => { areaSet[a.name] = 1; });
    C.base.forEach((a) => { if (a.city) areaSet[a.city] = 1; });
    const areas = Object.keys(areaSet);
    const popular = D.popularAreas.slice(0, 8);

    const mark = (text, q) => {
      const i = text.toLowerCase().indexOf(q.toLowerCase());
      if (i < 0) return esc(text);
      return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
    };
    const row = (icon, text, q, href) => `<a href="${href}" class="suggest-item">${svg(icon, 18)}<span>${q ? mark(text, q) : esc(text)}</span></a>`;

    $$('.js-search', root).forEach((form) => {
      if (form.hasAttribute('data-search-ready')) return;
      form.setAttribute('data-search-ready', '');
      const input = $('input', form), box = $('.suggest', form);
      const inHeader = form.id === 'headerSearch';
      let active = -1, scoped = true;

      const scopeArea = () => (inHeader && ctx.area && scoped ? ctx.area : '');
      function render() {
        const q = input.value.trim(), area = scopeArea();
        let html = '';
        if (inHeader && ctx.area) {
          html += `<div class="suggest-scope"><span>検索条件：</span>` +
            `<label><input type="radio" name="scope" value="1"${scoped ? ' checked' : ''}>${esc(ctx.area)}</label>` +
            `<label><input type="radio" name="scope" value="0"${scoped ? '' : ' checked'}>すべてのエリア</label></div>`;
        }
        if (!q) {
          if (area) {
            const top = C.query({ area: area }).slice(0, 5);
            html += `<div class="suggest-group">${esc(area)}の人気アクティビティ</div>` + top.map((a) => row('search', a.title, '', url.detail(a.id))).join('');
          } else {
            html += '<div class="suggest-group">人気の行き先</div>' + popular.map((n) => row('pin', n, '', url.list({ area: n }))).join('');
          }
        } else {
          const ql = q.toLowerCase();
          const a = area ? [] : areas.filter((n) => n.toLowerCase().indexOf(ql) >= 0).slice(0, 6);
          const t = (area ? C.query({ area: area, q: q }) : C.base.filter((x) => x.title.toLowerCase().indexOf(ql) >= 0)).slice(0, 5);
          let found = '';
          if (a.length) found += '<div class="suggest-group">エリア</div>' + a.map((n) => row('pin', n, q, url.list({ area: n }))).join('');
          if (t.length) found += '<div class="suggest-group">アクティビティ</div>' + t.map((x) => row('search', x.title, q, url.detail(x.id))).join('');
          html += found || `<div class="suggest-empty">「${esc(q)}」に一致する候補が見つかりませんでした。Enter キーで検索できます。</div>`;
        }
        box.innerHTML = html;
        box.hidden = false;
        active = -1;
      }
      const hide = () => { box.hidden = true; active = -1; };
      const items = () => $$('.suggest-item', box);
      function move(dir) {
        const list = items();
        if (!list.length) return;
        active = (active + dir + list.length) % list.length;
        list.forEach((el, i) => el.classList.toggle('is-active', i === active));
        list[active].scrollIntoView({ block: 'nearest' });
      }
      function go() {
        const q = input.value.trim(), area = scopeArea();
        if (!q && !area) { input.focus(); return; }
        if (!area && C.resolveArea(q)) location.href = url.list({ area: q });
        else location.href = url.list({ area: area, q: q });
      }

      input.addEventListener('focus', render);
      input.addEventListener('input', render);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); if (box.hidden) render(); move(1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
        else if (e.key === 'Escape') hide();
        else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); location.href = items()[active].href; }
      });
      box.addEventListener('mousedown', (e) => { if (!e.target.closest('label')) e.preventDefault(); });
      box.addEventListener('change', (e) => { if (e.target.name === 'scope') { scoped = e.target.value === '1'; render(); input.focus(); } });
      form.addEventListener('submit', (e) => { e.preventDefault(); hide(); go(); });
      document.addEventListener('click', (e) => { if (!form.contains(e.target)) hide(); });
    });
  }

  /* よくある質問（.faq-q を押すと次の .faq-a を開閉） */
  function initFaq(root) {
    (root || document).addEventListener('click', (e) => {
      const q = e.target.closest('.faq-q');
      if (!q) return;
      const open = q.getAttribute('aria-expanded') === 'true';
      q.setAttribute('aria-expanded', open ? 'false' : 'true');
      q.nextElementSibling.hidden = open;
    });
  }

  /* =========================================================
     起動
     ========================================================= */
  mountShell();
  hydrate(document);
  renderTabs();
  renderCategoryLinks();
  renderSite();
  setTitle('');
  initTabs2();
  initCarousel($('#catCarousel'));
  initModals();
  initMenus();
  initSearch(document);
  syncWish();
  window.addEventListener('pageshow', () => syncWish());   // 戻るボタンで戻ったときもハートを最新に

  window.App = {
    D: D, C: C, $: $, $$: $$, esc: esc, svg: svg, stars: stars, pic: pic, hydrate: hydrate,
    isMobile: isMobile, smooth: smooth, reduceMotion: reduceMotion,
    url: url, params: params, qs: qs, yen: yen, fmtDate: fmtDate, toYmd: toYmd, parseYmd: parseYmd, validYmd: validYmd,
    wish: wish, trip: trip, syncWish: syncWish, heartBtn: heartBtn, toast: toast,
    priceHtml: priceHtml, rateHtml: rateHtml, cardSmall: cardSmall, cardLarge: cardLarge, cassette: cassette, mediaBadge: mediaBadge, initFaq: initFaq,
    initCarousel: initCarousel, initCarousels: initCarousels, initTabs: initTabs, makeOverlay: makeOverlay, popover: popover,
    member: member, tripControls: tripControls, initSearch: initSearch, setContext: setContext, setTitle: setTitle,
    openArea: (from) => areaModal.open(from), openCategory: (from) => catModal.open(from)
  };
})();
