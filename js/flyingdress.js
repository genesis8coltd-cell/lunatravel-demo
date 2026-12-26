/*
 * フライングドレスの特集ページ
 * 文章は flyingdress.html に、プランは data.js（カテゴリー flyingdress のツアー）にあります。
 * ここでは、撮影ロケーションのカードとプランの一覧を作ります。
 */
(function () {
  'use strict';

  const A = window.App, C = A.C;
  const $ = A.$, $$ = A.$$, esc = A.esc, url = A.url, yen = A.yen;
  const CAT = 'flyingdress';

  /*
   * 撮影ロケーション
   * ids は、その場所で撮るプラン（data.js の activities の id）。プランが 1 つも無い場所は表示しません。
   * photo は photos.js の写真（ファイル名）。自前の写真にするときは img: 'images/xxx.jpg' を書きます。
   */
  const SPOTS = [
    { key: 'dune', name: '赤い砂丘', ids: ['a002', 'a019'], scene: 'dress', img: 'images/fd/red-back.jpg', text: '赤い砂丘と夕日を背景にした、定番の砂漠ロケーション。' },
    { key: 'road', name: '砂漠の一本道', ids: ['a020'], scene: 'dress', img: 'images/fd/red-wave.jpg', text: '砂丘のあいだをまっすぐ伸びる道で、奥行きのある一枚を。' },
    { key: 'plain', name: '広い砂の平原', ids: ['a021'], scene: 'dress', img: 'images/fd/group.jpg', text: 'まわりに何もない広い砂漠。ペアやご家族での撮影に。' }
  ];

  A.setTitle(C.catLabel[CAT] || 'フライングドレス');

  const all = C.query({ category: CAT });   // 人気順
  const spots = SPOTS.map((s) => ({ s: s, list: all.filter((a) => s.ids.indexOf(a.id) >= 0) })).filter((x) => x.list.length);

  /* ---------- 撮影ロケーション ---------- */
  $('#spotList').innerHTML = spots.map((x) => {
    const min = Math.min.apply(null, x.list.map((a) => a.sale));
    const pic = A.pic({ img: x.s.img, scene: x.s.scene, photo: x.s.photo, area: x.list[0].area, seed: 'spot-' + x.s.key }, 480, 360);
    return `<a href="#plans" class="spot-card" data-spot="${esc(x.s.key)}"><img src="${pic}" alt="" loading="lazy">` +
      `<div class="spot-body"><p class="spot-region">${esc(x.list[0].region)}</p><h3>${esc(x.s.name)}</h3><p>${esc(x.s.text)}</p>` +
      `<p class="spot-meta"><span>${x.list.length}プラン</span><b>${yen(min)} ~</b></p></div></a>`;
  }).join('');

  /* ---------- プラン（撮影地で切り替え） ---------- */
  const tabs = [{ key: '', label: 'すべて' }].concat(spots.map((x) => ({ key: x.s.key, label: x.s.name })));
  const tabBox = $('#planTabs');
  tabBox.innerHTML = tabs.map((t) => `<button type="button" class="pill-tab" role="tab" aria-selected="false" data-area="${esc(t.key)}">${esc(t.label)}</button>`).join('');

  function showPlans(key) {
    const spot = spots.filter((x) => x.s.key === key)[0];
    const list = spot ? spot.list : all;
    $$('.pill-tab', tabBox).forEach((b) => b.setAttribute('aria-selected', b.dataset.area === (spot ? key : '') ? 'true' : 'false'));
    $('#planList').innerHTML = list.map((a) => A.cassette(a)).join('') ||
      '<div class="empty" style="grid-column:1/-1;border:1px solid var(--line)"><h3>ただいま準備中です</h3><p>プランの掲載までしばらくお待ちください。</p></div>';
    $('#planAll').href = url.list({ category: CAT });
    $('#planAll').textContent = 'フライングドレスのプランをすべて見る';
    A.syncWish($('#planList'));
  }
  /* 撮影ロケーションのカードを押したら、その場所のプランに切り替える */
  $('#spotList').addEventListener('click', (e) => {
    const c = e.target.closest('.spot-card');
    if (c) showPlans(c.dataset.spot);
  });
  tabBox.addEventListener('click', (e) => {
    const b = e.target.closest('.pill-tab');
    if (b) showPlans(b.dataset.area);
  });
  tabBox.hidden = tabs.length < 3;   // 撮影地が1つだけなら切り替えは出さない
  showPlans('');

  A.initFaq($('#faqList'));

  /* ---------- 撮影作例：クリックで大きく表示 ---------- */
  const lb = document.createElement('div');
  lb.className = 'fd-lb'; lb.hidden = true;
  lb.innerHTML = '<button type="button" class="fd-lb-x" aria-label="閉じる">×</button><img alt="">';
  document.body.appendChild(lb);
  const close = () => { lb.hidden = true; };
  lb.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  $$('.fd-gal-item').forEach((b) => b.addEventListener('click', () => {
    const im = $('img', lb); im.src = b.dataset.full; im.alt = $('img', b).alt; lb.hidden = false;
  }));
})();
