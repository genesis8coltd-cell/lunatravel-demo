/*
 * 保存リスト
 * ハートの状態は common.js の App.wish（localStorage）で管理しています。
 */
(function () {
  'use strict';

  const A = window.App, C = A.C, D = A.D, $ = A.$;
  A.setTitle('保存リスト');

  function render() {
    const items = A.wish.all().map(C.get);
    $('#wishCount').textContent = items.length ? items.length + '件' : '';
    $('#wishList').innerHTML = items.map((a) => A.cassette(a)).join('');
    $('#wishList').hidden = !items.length;
    $('#wishEmpty').hidden = items.length > 0;
    A.syncWish();
  }

  /* 保存していないものの中から、おすすめを出す */
  function renderReco() {
    const saved = A.wish.all();
    const reco = D.recommend.concat(D.overseas).map(C.get).filter((a) => a && saved.indexOf(a.id) < 0).slice(0, 10);
    $('#recoList').innerHTML = reco.map((a) => A.cardSmall(a, { heart: true })).join('');
  }

  renderReco();
  render();
  A.initCarousels(document);
  document.addEventListener('wish:change', render);
  window.addEventListener('pageshow', (e) => { if (e.persisted) render(); });
})();
