/* =========================================================
   イベント・飲食店の登録ページ（register.html）
   - 保存先：localStorage の luna.register.v1 = { events: [...], spots: [...] }
   - イベントは js/data.js の最後で、飲食店は js/spots.js の最後で、サイトのデータに足されます
   ========================================================= */
(function () {
  'use strict';
  const D = window.SITE_DATA, P = window.Photos, SP = window.SPOTS || {};
  const KEY = 'luna.register.v1';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const yen = (n) => '¥' + Number(n || 0).toLocaleString('ja-JP');

  const load = () => { try { const r = JSON.parse(localStorage.getItem(KEY) || '{}'); return { events: r.events || [], spots: r.spots || [], visas: r.visas || [], goods: r.goods || [] }; } catch (e) { return { events: [], spots: [], visas: [], goods: [] }; } };
  let db = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) {
      toast('保存できませんでした。写真が大きすぎる可能性があります。小さい写真か、ライブラリの写真を選んでください。');
      db = load();
      return false;
    }
  }

  /* 地域とエリア */
  const REGIONS = D.regions.map((r) => ({ label: r.label, areas: r.areas }));
  const regionOf = (area) => (REGIONS.filter((r) => r.areas.indexOf(area) >= 0)[0] || {}).label || '';
  const isHok = (area) => regionOf(area) === 'JAPAN Hokkaido';
  const areaOptions = (sel) => REGIONS.map((r) => `<optgroup label="${esc(r.label)}">${r.areas.map((a) => `<option${a === sel ? ' selected' : ''}>${esc(a)}</option>`).join('')}</optgroup>`).join('');

  /* 写真ライブラリ（地域に合う写真だけ） */
  function libraryFor(area) {
    const hok = isHok(area);
    return Object.keys(P.items).filter((slug) => {
      const set = P.items[slug].set || '';
      return hok ? set.indexOf('JAPAN Hokkaido/') === 0 || set.indexOf('*/') === 0 : set.indexOf('JAPAN Hokkaido/') !== 0;
    });
  }

  const TAGS = ['送迎付き', '食事付き', '日本語対応あり', '貸切', '午前', '午後'];
  let view = 'event';
  let editId = '';            // 編集中のイベント / 飲食店の id
  let form = {};              // 入力中のイベント

  function toast(msg) {
    let t = $('#regToast');
    if (!t) { t = document.createElement('div'); t.id = 'regToast'; t.className = 'reg-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('is-on'), 2600);
  }

  /* ================= イベント ================= */
  const blankEvent = () => ({ title: '', area: '札幌', period: '', etype: [], price: '', from: false, dur: 3, tags: [], photo: '', img: '' });

  function eventForm() {
    const f = form, lib = libraryFor(f.area);
    if (f.photo && lib.indexOf(f.photo) < 0) f.photo = '';
    const chosen = f.img || (f.photo ? P.url(f.photo, 480, 360) : '');
    return `<form class="card reg-form" id="evForm" novalidate>
      <h2>${editId ? 'イベントを編集' : 'イベントを登録'}</h2>
      <div class="reg-grid">
        <label class="reg-field reg-wide"><span>イベント名<b>必須</b></span>
          <input name="title" value="${esc(f.title)}" maxlength="80" placeholder="例：【札幌】さっぽろ雪まつり 雪像めぐりツアー">
          <small>先頭に【エリア名】を付けると、一覧で探しやすくなります。</small></label>
        <label class="reg-field"><span>エリア<b>必須</b></span><select name="area">${areaOptions(f.area)}</select></label>
        <label class="reg-field"><span>開催時期</span><input name="period" value="${esc(f.period)}" maxlength="30" placeholder="例：2月上旬、12/31限定"><small>イベント名の最後に＜ ＞で付きます。</small></label>
        <div class="reg-field reg-wide"><span>イベントの種類<b>1つ以上</b></span>
          <div class="reg-chips" role="group" aria-label="イベントの種類">${D.eventTypes.map((t) => `<label class="reg-chip"><input type="checkbox" name="etype" value="${esc(t.key)}"${f.etype.indexOf(t.key) >= 0 ? ' checked' : ''}><span>${esc(t.label)}</span></label>`).join('')}</div></div>
        <label class="reg-field"><span>料金（大人1名）<b>必須</b></span><div class="reg-yen"><span>¥</span><input name="price" type="number" inputmode="numeric" min="0" step="100" value="${esc(f.price)}" placeholder="9800"></div>
          <label class="reg-check"><input type="checkbox" name="from"${f.from ? ' checked' : ''}>プランによって変わる（「〜」を付ける）</label></label>
        <label class="reg-field"><span>所要時間</span><select name="dur">${[1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((h) => `<option value="${h}"${+f.dur === h ? ' selected' : ''}>約${h}時間</option>`).join('')}</select></label>
        <div class="reg-field reg-wide"><span>特徴</span>
          <div class="reg-chips">${TAGS.map((t) => `<label class="reg-chip"><input type="checkbox" name="tags" value="${esc(t)}"${f.tags.indexOf(t) >= 0 ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div></div>
        <div class="reg-field reg-wide"><span>写真</span>
          <div class="reg-photo">
            <div class="reg-photo-now">${chosen ? `<img src="${esc(chosen)}" alt="選んだ写真">` : '<p>写真を選ぶか、アップロードしてください。<br>選ばない場合は、エリアに合う写真を自動で使います。</p>'}</div>
            <div class="reg-photo-pick">
              <label class="btn btn-small reg-upload">写真をアップロード<input type="file" accept="image/*" id="evUpload" hidden></label>
              ${f.img || f.photo ? '<button type="button" class="btn btn-small btn-plain" data-act="clearPhoto">写真を外す</button>' : ''}
              <p class="reg-sub">またはライブラリから選ぶ（${esc(regionOf(f.area))}の写真）</p>
              <div class="reg-lib">${lib.map((s) => `<button type="button" class="reg-lib-item${s === f.photo && !f.img ? ' is-on' : ''}" data-photo="${esc(s)}" aria-label="${esc(s)}"><img src="${esc(P.url(s, 160, 120))}" alt="" loading="lazy"></button>`).join('')}</div>
            </div>
          </div></div>
      </div>
      <p class="reg-err" id="evErr" role="alert"></p>
      <div class="reg-actions">
        ${editId ? '<button type="button" class="btn" data-act="cancel">編集をやめる</button>' : ''}
        <button type="submit" class="btn btn-primary">${editId ? '変更を保存する' : 'この内容で登録する'}</button>
      </div>
    </form>`;
  }

  function eventList() {
    const list = db.events;
    return `<section class="card"><h2>登録したイベント<span class="count">${list.length}</span></h2>` +
      (list.length ? `<div class="reg-table-wrap"><table class="reg-table"><thead><tr><th>写真</th><th>イベント名</th><th>エリア</th><th>種類</th><th class="num">料金</th><th></th></tr></thead><tbody>` +
        list.map((e) => `<tr><td><img class="reg-thumb" src="${esc(e.img || (e.photo ? P.url(e.photo, 160, 120) : P.forItem(e, 160, 120)))}" alt=""></td>` +
          `<td><b>${esc(e.title)}</b></td><td class="nowrap">${esc(e.area)}</td>` +
          `<td>${(e.etype || []).map((k) => `<span class="pill reg-pill">${esc((D.eventTypes.filter((t) => t.key === k)[0] || {}).label || k)}</span>`).join(' ')}</td>` +
          `<td class="num">${yen(e.price)}${e.from ? ' 〜' : ''}</td>` +
          `<td class="nowrap"><a class="btn btn-small" href="detail.html?id=${esc(e.id)}">サイトで見る ↗</a> <button type="button" class="btn btn-small" data-edit="${esc(e.id)}">編集</button> <button type="button" class="btn btn-small btn-danger" data-del="${esc(e.id)}">削除</button></td></tr>`).join('') +
        '</tbody></table></div>' : '<p class="empty">まだ登録はありません。上のフォームから登録すると、ここに並びます。</p>') +
      '<p class="more"><a href="list.html?tab=events">イベントの一覧ページを開く ↗</a></p></section>';
  }

  /* フォームの値を form に読み込む */
  function readEvent() {
    const el = $('#evForm');
    form.title = el.title.value.trim();
    form.area = el.area.value;
    form.period = el.period.value.trim();
    form.etype = $$('input[name=etype]:checked', el).map((i) => i.value);
    form.price = el.price.value;
    form.from = el.from.checked;
    form.dur = +el.dur.value;
    form.tags = $$('input[name=tags]:checked', el).map((i) => i.value);
  }

  function submitEvent() {
    readEvent();
    const errs = [];
    if (!form.title) errs.push('イベント名を入力してください');
    if (!form.etype.length) errs.push('イベントの種類を1つ以上選んでください');
    if (!(+form.price > 0)) errs.push('料金を入力してください');
    $('#evErr').textContent = errs.join('／');
    if (errs.length) return;
    const title = form.period && form.title.indexOf('＜') < 0 ? form.title + '＜' + form.period + '＞' : form.title;
    const old = db.events.filter((e) => e.id === editId)[0];
    const item = {
      id: old ? old.id : 'u' + Date.now().toString(36),
      title: title, area: form.area, cat: 'event', price: Math.round(+form.price), from: form.from,
      rate: old ? old.rate : 4.5, count: old ? old.count : 0, dur: form.dur, tags: form.tags, etype: form.etype,
      scene: isHok(form.area) ? 'city' : 'tower', period: form.period, registered: true, created: old ? old.created : new Date().toISOString().slice(0, 10)
    };
    if (isHok(form.area)) item.place = 'JAPAN Hokkaido';
    if (form.photo) item.photo = form.photo;
    if (form.img) item.img = form.img;
    if (old) db.events = db.events.map((e) => (e.id === old.id ? item : e)); else db.events.unshift(item);
    if (!save()) return;
    toast(old ? '変更を保存しました' : '登録しました。お客様向けサイトに表示されます');
    editId = ''; form = blankEvent(); render();
  }

  /* アップロードした写真を、横1200pxまでに縮めて保存する */
  function readImage(file, done) {
    if (!file || !/^image\//.test(file.type)) return;
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1200 / img.width), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        done(c.toDataURL('image/jpeg', 0.8));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* ================= 飲食店 ================= */
  let spot = {};
  const blankSpot = () => { const c = SP['小樽']; return { area: '小樽', name: '', genre: '', price: '', lat: c ? c.lat : '', lng: c ? c.lng : '' }; };
  const mapSrc = (lat, lng) => { const w = 0.006; return 'https://www.openstreetmap.org/export/embed.html?bbox=' + [lng - w, lat - w * 0.7, lng + w, lat + w * 0.7].map((v) => v.toFixed(5)).join('%2C') + '&layer=mapnik&marker=' + lat.toFixed(5) + '%2C' + lng.toFixed(5); };
  const walkMin = (s) => { const c = SP[s.area]; if (!c) return 0; const e = (s.lng - c.lng) * 111320 * Math.cos(c.lat * Math.PI / 180), n = (s.lat - c.lat) * 111320; return Math.max(1, Math.round(Math.hypot(e, n) / 80)); };

  function spotForm() {
    const s = spot, lat = +s.lat, lng = +s.lng, ok = isFinite(lat) && isFinite(lng) && s.lat !== '' && s.lng !== '';
    return `<form class="card reg-form" id="spForm" novalidate>
      <h2>${editId ? '飲食店を編集' : '飲食店を登録'}</h2>
      <p class="reg-sub" style="margin-top:-6px">登録したお店は、そのエリアのツアー詳細ページのスケジュール（☆ 地図・周辺の飲食店）に並びます。</p>
      <div class="reg-sp">
        <div class="reg-grid">
          <label class="reg-field"><span>エリア<b>必須</b></span><select name="area">${areaOptions(s.area)}</select></label>
          <label class="reg-field"><span>店名<b>必須</b></span><input name="name" value="${esc(s.name)}" maxlength="40" placeholder="例：運河そば 波音"></label>
          <label class="reg-field"><span>ジャンル<b>必須</b></span><input name="genre" value="${esc(s.genre)}" maxlength="30" placeholder="例：和食・そば" list="genreList">
            <datalist id="genreList">${['和食', '寿司・海鮮', 'ラーメン', 'カフェ', 'スイーツ', '洋食', 'イタリアン', 'アラブ料理', 'レバノン料理', 'インド料理', 'シーフード', 'バーガー'].map((g) => `<option value="${g}">`).join('')}</datalist></label>
          <label class="reg-field"><span>予算の目安</span><input name="price" value="${esc(s.price)}" maxlength="20" placeholder="例：¥1,200〜"></label>
          <label class="reg-field reg-wide"><span>場所<b>必須</b></span>
            <input name="paste" placeholder="Googleマップのリンクや「43.1990, 141.0010」の形の座標を貼り付け" autocomplete="off">
            <small>貼り付けると緯度・経度が入ります。下の欄に直接入れることもできます。</small></label>
          <label class="reg-field"><span>緯度</span><input name="lat" value="${esc(s.lat)}" inputmode="decimal"></label>
          <label class="reg-field"><span>経度</span><input name="lng" value="${esc(s.lng)}" inputmode="decimal"></label>
        </div>
        <div class="reg-map">${ok ? (window.SpotMap && !window.SpotMap.local && SP[s.area] ? window.SpotMap.svg(SP[s.area], [{ lat: lat, lng: lng, label: '店' }], 0) : `<iframe id="spMap" title="お店の場所" loading="lazy" src="${mapSrc(lat, lng)}"></iframe>`) : '<p>緯度・経度を入れると地図が出ます。</p>'}
          ${ok ? `<p class="reg-map-note">${esc(s.area)}の集合場所から徒歩約${walkMin(s)}分（直線距離からの目安）</p>` : ''}</div>
      </div>
      <p class="reg-err" id="spErr" role="alert"></p>
      <div class="reg-actions">
        <button type="button" class="btn" data-act="center">エリアの中心に置く</button>
        ${editId ? '<button type="button" class="btn" data-act="cancel">編集をやめる</button>' : ''}
        <button type="submit" class="btn btn-primary">${editId ? '変更を保存する' : 'この内容で登録する'}</button>
      </div>
    </form>`;
  }

  function spotList() {
    const list = db.spots;
    return `<section class="card"><h2>登録した飲食店<span class="count">${list.length}</span></h2>` +
      (list.length ? `<div class="reg-table-wrap"><table class="reg-table"><thead><tr><th>店名</th><th>エリア</th><th>ジャンル</th><th>予算</th><th class="num">徒歩</th><th></th></tr></thead><tbody>` +
        list.map((s) => `<tr><td><b>${esc(s.name)}</b></td><td class="nowrap">${esc(s.area)}</td><td>${esc(s.genre)}</td><td class="nowrap">${esc(s.price || '—')}</td><td class="num">約${walkMin(s)}分</td>` +
          `<td class="nowrap"><button type="button" class="btn btn-small" data-edit="${esc(s.id)}">編集</button> <button type="button" class="btn btn-small btn-danger" data-del="${esc(s.id)}">削除</button></td></tr>`).join('') +
        '</tbody></table></div>' : '<p class="empty">まだ登録はありません。サンプルのお店（各エリア4軒）に加えて、ここで登録したお店が並びます。</p>') + '</section>';
  }

  function readSpot() {
    const el = $('#spForm');
    spot.area = el.area.value; spot.name = el.name.value.trim(); spot.genre = el.genre.value.trim(); spot.price = el.price.value.trim();
    spot.lat = el.lat.value.trim(); spot.lng = el.lng.value.trim();
  }
  /* 「43.19, 141.00」や Google マップの URL（@43.19,141.00 / q=43.19,141.00）から緯度・経度を取り出す */
  function parseLatLng(text) {
    const m = String(text).match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
    return m ? { lat: (+m[1]).toFixed(6), lng: (+m[2]).toFixed(6) } : null;
  }
  function submitSpot() {
    readSpot();
    const errs = [];
    if (!spot.name) errs.push('店名を入力してください');
    if (!spot.genre) errs.push('ジャンルを入力してください');
    const lat = +spot.lat, lng = +spot.lng;
    if (spot.lat === '' || spot.lng === '' || !isFinite(lat) || !isFinite(lng)) errs.push('場所（緯度・経度）を入れてください');
    else if (SP[spot.area] && walkMin(spot) > 60) errs.push('エリアの中心から遠すぎます（徒歩60分以上）。エリアか場所を確かめてください');
    $('#spErr').textContent = errs.join('／');
    if (errs.length) return;
    const old = db.spots.filter((s) => s.id === editId)[0];
    const item = { id: old ? old.id : 's' + Date.now().toString(36), area: spot.area, name: spot.name, genre: spot.genre, price: spot.price, lat: +lat.toFixed(6), lng: +lng.toFixed(6) };
    if (old) db.spots = db.spots.map((s) => (s.id === old.id ? item : s)); else db.spots.unshift(item);
    if (!save()) return;
    toast(old ? '変更を保存しました' : '登録しました。ツアー詳細の「周辺の飲食店」に並びます');
    editId = ''; spot = blankSpot(); render();
  }


  /* ================= ビザ ================= */
  let visa = {};
  const blankVisa = () => ({ name: '', short: '', kicker: '', catch: '', who: '', types: [['', '', '1回', '', '']], docs: '', terms: '', faq: [['', '']], photo: '', img: '' });
  const allPhotos = () => Object.keys(P.items).filter((s) => (P.items[s].set || '').indexOf('*/') !== 0);
  const lines = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const minPrice = (v) => Math.min.apply(null, v.types.map((t) => +t[4] || Infinity));

  function visaForm() {
    const v = visa, chosen = v.img || (v.photo ? P.url(v.photo, 480, 360) : '');
    const inp = (name, val, ph, extra) => `<input data-k="${name}" value="${esc(val)}" placeholder="${esc(ph)}"${extra || ''}>`;
    return `<form class="card reg-form" id="vsForm" novalidate>
      <h2>${editId ? 'ビザを編集' : 'ビザを登録'}</h2>
      <p class="reg-sub" style="margin-top:-6px">登録したビザは、ビザのページ（国の一覧と各国の案内）とヘッダーの「ビザ」メニューに並びます。</p>
      <div class="reg-grid">
        <label class="reg-field"><span>国・地域の名前<b>必須</b></span><input name="name" value="${esc(v.name)}" maxlength="40" placeholder="例：サウジアラビア"></label>
        <label class="reg-field"><span>ビザの名前<b>必須</b></span><input name="short" value="${esc(v.short)}" maxlength="20" placeholder="例：サウジアラビアビザ"></label>
        <label class="reg-field"><span>写真の上に出す英字</span><input name="kicker" value="${esc(v.kicker)}" maxlength="24" placeholder="例：SAUDI VISA"><small>空欄なら「VISA」と出ます。</small></label>
        <label class="reg-field"><span>キャッチコピー<b>必須</b></span><input name="catch" value="${esc(v.catch)}" maxlength="60" placeholder="例：サウジアラビアの観光ビザを、オンラインで申請サポート"></label>
        <label class="reg-field reg-wide"><span>対象のお客様・概要<b>必須</b></span><textarea name="who" rows="3" placeholder="どの国籍の方が対象か、当社が何をお手伝いするかを書きます">${esc(v.who)}</textarea></label>
        <div class="reg-field reg-wide"><span>ビザの種類と料金<b>1つ以上</b></span>
          <div class="reg-rows" id="vsTypes">
            <div class="reg-row reg-row-head" aria-hidden="true"><span>種類</span><span>滞在できる期間</span><span>入国</span><span>審査の目安</span><span>料金（円）</span><span></span></div>
            ${v.types.map((t, i) => `<div class="reg-row" data-row="${i}">
              ${inp('t0', t[0], '例：観光ビザ 30日', ' aria-label="種類"')}${inp('t1', t[1], '30日', ' aria-label="滞在できる期間"')}
              <select data-k="t2" aria-label="入国">${['1回', '複数回'].map((o) => `<option${o === t[2] ? ' selected' : ''}>${o}</option>`).join('')}</select>
              ${inp('t3', t[3], '3〜4営業日', ' aria-label="審査の目安"')}${inp('t4', t[4], '19800', ' type="number" min="0" step="100" inputmode="numeric" aria-label="料金"')}
              <button type="button" class="btn btn-small btn-plain" data-act="delType" data-i="${i}" aria-label="この行を削除"${v.types.length < 2 ? ' disabled' : ''}>×</button></div>`).join('')}
          </div>
          <button type="button" class="btn btn-small" data-act="addType">＋ 種類を追加</button></div>
        <label class="reg-field"><span>必要な書類</span><textarea name="docs" rows="5" placeholder="1行に1つずつ書きます">${esc(v.docs)}</textarea></label>
        <label class="reg-field"><span>注意事項</span><textarea name="terms" rows="5" placeholder="1行に1つずつ書きます">${esc(v.terms)}</textarea></label>
        <div class="reg-field reg-wide"><span>よくある質問</span>
          <div class="reg-rows" id="vsFaq">
            ${v.faq.map((q, i) => `<div class="reg-faq" data-row="${i}">${inp('q', q[0], '質問', ' aria-label="質問"')}<textarea data-k="a" rows="2" placeholder="回答" aria-label="回答">${esc(q[1])}</textarea>
              <button type="button" class="btn btn-small btn-plain" data-act="delFaq" data-i="${i}" aria-label="この質問を削除">×</button></div>`).join('')}
          </div>
          <button type="button" class="btn btn-small" data-act="addFaq">＋ 質問を追加</button></div>
        <div class="reg-field reg-wide"><span>写真</span>
          <div class="reg-photo">
            <div class="reg-photo-now">${chosen ? `<img src="${esc(chosen)}" alt="選んだ写真">` : '<p>写真を選ぶか、アップロードしてください。</p>'}</div>
            <div class="reg-photo-pick">
              <label class="btn btn-small reg-upload">写真をアップロード<input type="file" accept="image/*" id="vsUpload" hidden></label>
              ${v.img || v.photo ? '<button type="button" class="btn btn-small btn-plain" data-act="clearVisaPhoto">写真を外す</button>' : ''}
              <p class="reg-sub">またはライブラリから選ぶ</p>
              <div class="reg-lib">${allPhotos().map((s) => `<button type="button" class="reg-lib-item${s === v.photo && !v.img ? ' is-on' : ''}" data-vphoto="${esc(s)}" aria-label="${esc(s)}"><img src="${esc(P.url(s, 160, 120))}" alt="" loading="lazy"></button>`).join('')}</div>
            </div>
          </div></div>
      </div>
      <p class="reg-err" id="vsErr" role="alert"></p>
      <div class="reg-actions">
        ${editId ? '<button type="button" class="btn" data-act="cancel">編集をやめる</button>' : ''}
        <button type="submit" class="btn btn-primary">${editId ? '変更を保存する' : 'この内容で登録する'}</button>
      </div>
    </form>`;
  }

  function visaList() {
    const list = db.visas, base = (D.visas || []).filter((v) => !v.registered);
    return `<section class="card"><h2>登録したビザ<span class="count">${list.length}</span></h2>` +
      (list.length ? `<div class="reg-table-wrap"><table class="reg-table"><thead><tr><th>写真</th><th>ビザ</th><th>国・地域</th><th class="num">種類</th><th class="num">料金</th><th></th></tr></thead><tbody>` +
        list.map((v) => `<tr><td><img class="reg-thumb" src="${esc(v.img || (v.photo ? P.url(v.photo, 160, 120) : ''))}" alt=""></td><td><b>${esc(v.short)}</b></td><td>${esc(v.name)}</td><td class="num">${v.types.length}</td><td class="num">${yen(minPrice(v))}〜</td>` +
          `<td class="nowrap"><a class="btn btn-small" href="visa.html?c=${esc(v.key)}">サイトで見る ↗</a> <button type="button" class="btn btn-small" data-edit="${esc(v.key)}">編集</button> <button type="button" class="btn btn-small btn-danger" data-del="${esc(v.key)}">削除</button></td></tr>`).join('') +
        '</tbody></table></div>' : '<p class="empty">まだ登録はありません。</p>') +
      `<p class="more">最初から載っているビザ：${base.map((v) => esc(v.short)).join('・')}（js/data.js で編集します）　<a href="visa.html">ビザのページを開く ↗</a></p></section>`;
  }

  function readVisa() {
    const el = $('#vsForm');
    ['name', 'short', 'kicker', 'catch', 'who', 'docs', 'terms'].forEach((k) => { visa[k] = el[k].value.trim(); });
    visa.types = $$('#vsTypes .reg-row[data-row]').map((r) => ['t0', 't1', 't2', 't3', 't4'].map((k) => $(`[data-k="${k}"]`, r).value.trim()));
    visa.faq = $$('#vsFaq .reg-faq').map((r) => [$('[data-k="q"]', r).value.trim(), $('[data-k="a"]', r).value.trim()]);
  }

  function submitVisa() {
    readVisa();
    const types = visa.types.filter((t) => t[0] || t[4]);
    const errs = [];
    if (!visa.name) errs.push('国・地域の名前を入力してください');
    if (!visa.short) errs.push('ビザの名前を入力してください');
    if (!visa.catch) errs.push('キャッチコピーを入力してください');
    if (!visa.who) errs.push('対象のお客様・概要を入力してください');
    if (!types.length) errs.push('ビザの種類を1つ以上入力してください');
    else if (types.some((t) => !t[0] || !(+t[4] > 0))) errs.push('ビザの種類ごとに、名前と料金を入力してください');
    const dup = (D.visas || []).concat(db.visas).some((x) => x.key !== editId && x.short === visa.short);
    if (dup) errs.push('同じ名前のビザがすでにあります');
    $('#vsErr').textContent = errs.join('／');
    if (errs.length) return;
    const old = db.visas.filter((x) => x.key === editId)[0];
    const item = {
      key: old ? old.key : 'v' + Date.now().toString(36), name: visa.name, short: visa.short, kicker: visa.kicker || 'VISA', catch: visa.catch, who: visa.who,
      types: types.map((t) => [t[0], t[1] || '—', t[2] || '1回', t[3] || '—', Math.round(+t[4])]),
      docs: lines(visa.docs), terms: lines(visa.terms), faq: visa.faq.filter((q) => q[0] && q[1]),
      scene: 'city', registered: true
    };
    if (visa.photo) { item.photo = visa.photo; const set = P.items[visa.photo].set || ''; item.place = set.split('/')[0]; }
    if (visa.img) item.img = visa.img;
    if (old) db.visas = db.visas.map((x) => (x.key === old.key ? item : x)); else db.visas.unshift(item);
    if (!save()) return;
    toast(old ? '変更を保存しました' : '登録しました。ビザのページに表示されます');
    editId = ''; visa = blankVisa(); render();
  }


  /* ================= お土産・雑貨 ================= */
  let good = {};
  const blankGood = () => ({ name: '', area: '小樽', cat: (D.shopCats || [{}])[0].key, price: '', maker: '', desc: '', tags: '', ways: ['tour'], photo: '', img: '' });
  const WAYS = D.shopWays || {};

  function goodForm() {
    const g = good, lib = libraryFor(g.area);
    if (g.photo && lib.indexOf(g.photo) < 0) g.photo = '';
    const chosen = g.img || (g.photo ? P.url(g.photo, 480, 360) : '');
    return `<form class="card reg-form" id="gdForm" novalidate>
      <h2>${editId ? 'お土産・雑貨を編集' : 'お土産・雑貨を登録'}</h2>
      <p class="reg-sub" style="margin-top:-6px">登録した商品は、お土産・雑貨のページとヘッダーの「お土産・雑貨」メニューに並びます。</p>
      <div class="reg-grid">
        <label class="reg-field reg-wide"><span>商品名<b>必須</b></span><input name="name" value="${esc(g.name)}" maxlength="50" placeholder="例：ミルククッキー「雪の便り」20枚入り"></label>
        <label class="reg-field"><span>エリア<b>必須</b></span><select name="area">${areaOptions(g.area)}</select></label>
        <label class="reg-field"><span>種類<b>必須</b></span><select name="cat">${(D.shopCats || []).map((c) => `<option value="${esc(c.key)}"${c.key === g.cat ? ' selected' : ''}>${esc(c.label)}</option>`).join('')}</select></label>
        <label class="reg-field"><span>料金（1個）<b>必須</b></span><div class="reg-yen"><span>¥</span><input name="price" type="number" inputmode="numeric" min="0" step="10" value="${esc(g.price)}" placeholder="1600"></div></label>
        <label class="reg-field"><span>お店・メーカー</span><input name="maker" value="${esc(g.maker)}" maxlength="40" placeholder="例：さっぽろ雪路菓子店"></label>
        <label class="reg-field reg-wide"><span>説明<b>必須</b></span><textarea name="desc" rows="3" maxlength="300" placeholder="どんな商品か、おすすめの点などを書きます">${esc(g.desc)}</textarea></label>
        <label class="reg-field reg-wide"><span>特徴</span><input name="tags" value="${esc(g.tags)}" maxlength="80" placeholder="例：個包装、日持ち60日、常温"><small>「、」で区切って書くと、タグとして並びます。</small></label>
        <div class="reg-field reg-wide"><span>受け取り方<b>1つ以上</b></span>
          <div class="reg-chips">${Object.keys(WAYS).map((k) => `<label class="reg-chip"><input type="checkbox" name="ways" value="${esc(k)}"${g.ways.indexOf(k) >= 0 ? ' checked' : ''}><span>${esc(WAYS[k])}</span></label>`).join('')}</div></div>
        <div class="reg-field reg-wide"><span>写真</span>
          <div class="reg-photo">
            <div class="reg-photo-now">${chosen ? `<img src="${esc(chosen)}" alt="選んだ写真">` : '<p>商品の写真をアップロードしてください。<br>選ばない場合は、エリアに合う写真を使います。</p>'}</div>
            <div class="reg-photo-pick">
              <label class="btn btn-small reg-upload">写真をアップロード<input type="file" accept="image/*" id="gdUpload" hidden></label>
              ${g.img || g.photo ? '<button type="button" class="btn btn-small btn-plain" data-act="clearGoodPhoto">写真を外す</button>' : ''}
              <p class="reg-sub">またはライブラリから選ぶ（${esc(regionOf(g.area))}の写真）</p>
              <div class="reg-lib">${lib.map((s) => `<button type="button" class="reg-lib-item${s === g.photo && !g.img ? ' is-on' : ''}" data-gphoto="${esc(s)}" aria-label="${esc(s)}"><img src="${esc(P.url(s, 160, 120))}" alt="" loading="lazy"></button>`).join('')}</div>
            </div>
          </div></div>
      </div>
      <p class="reg-err" id="gdErr" role="alert"></p>
      <div class="reg-actions">
        ${editId ? '<button type="button" class="btn" data-act="cancel">編集をやめる</button>' : ''}
        <button type="submit" class="btn btn-primary">${editId ? '変更を保存する' : 'この内容で登録する'}</button>
      </div>
    </form>`;
  }

  function goodList() {
    const list = db.goods, cat = (k) => ((D.shopCats || []).filter((c) => c.key === k)[0] || {}).label || k;
    return `<section class="card"><h2>登録したお土産・雑貨<span class="count">${list.length}</span></h2>` +
      (list.length ? `<div class="reg-table-wrap"><table class="reg-table"><thead><tr><th>写真</th><th>商品名</th><th>エリア</th><th>種類</th><th class="num">料金</th><th></th></tr></thead><tbody>` +
        list.map((g) => `<tr><td><img class="reg-thumb" src="${esc(g.img || (g.photo ? P.url(g.photo, 160, 120) : P.forItem(g, 160, 120)))}" alt=""></td><td><b>${esc(g.name)}</b><small>${esc(g.maker || '')}</small></td><td class="nowrap">${esc(g.area)}</td><td><span class="pill reg-pill">${esc(cat(g.cat))}</span></td><td class="num">${yen(g.price)}</td>` +
          `<td class="nowrap"><a class="btn btn-small" href="shop.html?id=${esc(g.id)}">サイトで見る ↗</a> <button type="button" class="btn btn-small" data-edit="${esc(g.id)}">編集</button> <button type="button" class="btn btn-small btn-danger" data-del="${esc(g.id)}">削除</button></td></tr>`).join('') +
        '</tbody></table></div>' : '<p class="empty">まだ登録はありません。</p>') +
      '<p class="more"><a href="shop.html">お土産・雑貨のページを開く ↗</a></p></section>';
  }

  function readGood() {
    const el = $('#gdForm');
    ['name', 'area', 'cat', 'price', 'maker', 'desc', 'tags'].forEach((k) => { good[k] = el[k].value.trim(); });
    good.ways = $$('input[name=ways]:checked', el).map((i) => i.value);
  }
  function submitGood() {
    readGood();
    const errs = [];
    if (!good.name) errs.push('商品名を入力してください');
    if (!(+good.price > 0)) errs.push('料金を入力してください');
    if (!good.desc) errs.push('説明を入力してください');
    if (!good.ways.length) errs.push('受け取り方を1つ以上選んでください');
    $('#gdErr').textContent = errs.join('／');
    if (errs.length) return;
    const old = db.goods.filter((x) => x.id === editId)[0];
    const item = {
      id: old ? old.id : 'r' + Date.now().toString(36), name: good.name, area: good.area, cat: good.cat, price: Math.round(+good.price),
      maker: good.maker, desc: good.desc, tags: good.tags.split(/[、,，]/).map((x) => x.trim()).filter(Boolean).slice(0, 6), ways: good.ways,
      scene: isHok(good.area) ? 'city' : 'souk', registered: true
    };
    if (isHok(good.area)) item.place = 'JAPAN Hokkaido';
    if (good.photo) item.photo = good.photo;
    if (good.img) item.img = good.img;
    if (old) db.goods = db.goods.map((x) => (x.id === old.id ? item : x)); else db.goods.unshift(item);
    if (!save()) return;
    toast(old ? '変更を保存しました' : '登録しました。お土産・雑貨のページに表示されます');
    editId = ''; good = blankGood(); render();
  }

  /* ================= 画面 ================= */
  function render() {
    $$('.side-nav [data-view]').forEach((a) => a.classList.toggle('is-on', a.dataset.view === view));
    const name = { event: 'イベントの登録', spot: '飲食店の登録', visa: 'ビザの登録', goods: 'お土産・雑貨の登録' }[view];
    $('#viewTitle').textContent = name;
    document.title = name + '｜ルナトラベル';
    $('#view').innerHTML = view === 'event' ? eventForm() + eventList() : view === 'spot' ? spotForm() + spotList() : view === 'goods' ? goodForm() + goodList() : visaForm() + visaList();
  }

  function go() {
    view = { '#spot': 'spot', '#visa': 'visa', '#goods': 'goods' }[location.hash] || 'event';
    editId = ''; form = blankEvent(); spot = blankSpot(); visa = blankVisa(); good = blankGood();
    render();
  }

  const root = $('#view');
  root.addEventListener('submit', (e) => { e.preventDefault(); if (e.target.id === 'evForm') submitEvent(); else if (e.target.id === 'vsForm') submitVisa(); else if (e.target.id === 'gdForm') submitGood(); else submitSpot(); });
  root.addEventListener('change', (e) => {
    if (e.target.id === 'evUpload') {
      readEvent();
      readImage(e.target.files[0], (url) => { form.img = url; form.photo = ''; render(); });
      return;
    }
    if (e.target.id === 'gdUpload') {
      readGood();
      readImage(e.target.files[0], (url) => { good.img = url; good.photo = ''; render(); });
      return;
    }
    if (view === 'goods' && e.target.name === 'area') { readGood(); render(); return; }
    if (e.target.id === 'vsUpload') {
      readVisa();
      readImage(e.target.files[0], (url) => { visa.img = url; visa.photo = ''; render(); });
      return;
    }
    if (view === 'event' && e.target.name === 'area') { readEvent(); render(); return; }
    if (view === 'spot') {
      if (e.target.name === 'area') {
        readSpot();
        const c = SP[spot.area];
        if (c && !editId) { spot.lat = c.lat; spot.lng = c.lng; }
        render(); return;
      }
      if (e.target.name === 'lat' || e.target.name === 'lng') { readSpot(); render(); }
    }
  });
  root.addEventListener('input', (e) => {
    if (e.target.name !== 'paste') return;
    const p = parseLatLng(e.target.value);
    if (!p) return;
    readSpot(); spot.lat = p.lat; spot.lng = p.lng; render();
    toast('場所を読み込みました');
  });
  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-photo],[data-vphoto],[data-gphoto],[data-act],[data-edit],[data-del]');
    if (!t) return;
    if (t.dataset.gphoto) { readGood(); good.photo = t.dataset.gphoto; good.img = ''; render(); return; }
    if (t.dataset.act === 'clearGoodPhoto') { readGood(); good.photo = ''; good.img = ''; render(); return; }
    if (t.dataset.vphoto) { readVisa(); visa.photo = t.dataset.vphoto; visa.img = ''; render(); return; }
    if (view === 'visa' && /^(addType|delType|addFaq|delFaq|clearVisaPhoto)$/.test(t.dataset.act || '')) {
      readVisa();
      const a = t.dataset.act, i = +t.dataset.i;
      if (a === 'addType') visa.types.push(['', '', '1回', '', '']);
      if (a === 'delType' && visa.types.length > 1) visa.types.splice(i, 1);
      if (a === 'addFaq') visa.faq.push(['', '']);
      if (a === 'delFaq') { visa.faq.splice(i, 1); if (!visa.faq.length) visa.faq.push(['', '']); }
      if (a === 'clearVisaPhoto') { visa.photo = ''; visa.img = ''; }
      render();
      const rows = a === 'addType' ? $$('#vsTypes .reg-row[data-row]') : a === 'addFaq' ? $$('#vsFaq .reg-faq') : [];
      if (rows.length) $('input', rows[rows.length - 1]).focus();
      return;
    }
    if (t.dataset.photo) { readEvent(); form.photo = t.dataset.photo; form.img = ''; render(); return; }
    const act = t.dataset.act;
    if (act === 'clearPhoto') { readEvent(); form.photo = ''; form.img = ''; render(); return; }
    if (act === 'cancel') { editId = ''; form = blankEvent(); spot = blankSpot(); visa = blankVisa(); good = blankGood(); render(); return; }
    if (act === 'center') { readSpot(); const c = SP[spot.area]; if (c) { spot.lat = c.lat; spot.lng = c.lng; } render(); return; }
    if (t.dataset.edit) {
      editId = t.dataset.edit;
      if (view === 'event') {
        const ev = db.events.filter((x) => x.id === editId)[0];
        const tail = ev.period ? '＜' + ev.period + '＞' : '';
        form = { title: tail && ev.title.slice(-tail.length) === tail ? ev.title.slice(0, -tail.length) : ev.title, area: ev.area, period: ev.period || '', etype: ev.etype.slice(), price: ev.price, from: !!ev.from, dur: ev.dur, tags: ev.tags.slice(), photo: ev.photo || '', img: ev.img || '' };
      } else if (view === 'goods') {
        const g = db.goods.filter((x) => x.id === editId)[0];
        good = { name: g.name, area: g.area, cat: g.cat, price: g.price, maker: g.maker || '', desc: g.desc || '', tags: (g.tags || []).join('、'), ways: (g.ways || []).slice(), photo: g.photo || '', img: g.img || '' };
      } else if (view === 'visa') {
        const v = db.visas.filter((x) => x.key === editId)[0];
        visa = { name: v.name, short: v.short, kicker: v.kicker === 'VISA' ? '' : v.kicker, catch: v.catch, who: v.who, types: v.types.map((x) => x.slice()), docs: v.docs.join('\n'), terms: v.terms.join('\n'), faq: v.faq.length ? v.faq.map((x) => x.slice()) : [['', '']], photo: v.photo || '', img: v.img || '' };
      } else {
        spot = Object.assign({}, db.spots.filter((x) => x.id === editId)[0]);
      }
      render(); window.scrollTo(0, 0); return;
    }
    if (t.dataset.del) {
      const list = view === 'event' ? db.events : view === 'visa' ? db.visas : view === 'goods' ? db.goods : db.spots;
      const idOf = (x) => x.id || x.key;
      const it = list.filter((x) => idOf(x) === t.dataset.del)[0];
      if (!it) return;
      /* 1回目は「本当に削除」に変わるだけ。もう一度押すと削除（確認のポップアップを使わない） */
      if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = '本当に削除'; t.classList.add('is-sure'); setTimeout(() => { if (t.isConnected) { t.dataset.sure = ''; t.textContent = '削除'; t.classList.remove('is-sure'); } }, 4000); return; }
      if (view === 'event') db.events = db.events.filter((x) => x !== it); else if (view === 'visa') db.visas = db.visas.filter((x) => x !== it); else if (view === 'goods') db.goods = db.goods.filter((x) => x !== it); else db.spots = db.spots.filter((x) => x !== it);
      if (editId === idOf(it)) { editId = ''; form = blankEvent(); spot = blankSpot(); visa = blankVisa(); good = blankGood(); }
      save(); render(); toast('削除しました');
    }
  });

  /* データを書き出す（本番の js/data.js・js/spots.js に貼り付ける用） */
  function openExport() {
    const ev = db.events.map((e) => {
      const o = Object.assign({}, e); delete o.registered; delete o.created; delete o.period;
      if (o.img) { o.img = '（アップロードした写真：images/ に保存して、そのパスに書き換えてください）'; }
      return '    ' + JSON.stringify(o).replace(/"([a-z]+)":/g, '$1: ').replace(/,(?=[a-z]+: )/g, ', ') + ',';
    }).join('\n');
    const byArea = {};
    db.spots.forEach((s) => { (byArea[s.area] = byArea[s.area] || []).push(s); });
    const sp = Object.keys(byArea).map((ar) => {
      const c = SP[ar];
      return `  // ${ar}\n` + byArea[ar].map((s) => {
        const e = c ? Math.round((s.lng - c.lng) * 111320 * Math.cos(c.lat * Math.PI / 180)) : 0, n = c ? Math.round((s.lat - c.lat) * 111320) : 0;
        return `    ${JSON.stringify([s.name, s.genre, s.price || '', e, n])},`;
      }).join('\n');
    }).join('\n');
    const vs = db.visas.map((v) => {
      const o = Object.assign({}, v); delete o.registered;
      if (o.img) o.img = '（アップロードした写真：images/ に保存して、そのパスに書き換えてください）';
      return '    ' + JSON.stringify(o, null, 2).replace(/\n/g, '\n    ').replace(/"([a-z]+)":/g, '$1:') + ',';
    }).join('\n');
    const gd = db.goods.map((g) => {
      const o = Object.assign({}, g); delete o.registered;
      if (o.img) o.img = '（アップロードした写真：images/ に保存して、そのパスに書き換えてください）';
      return '    ' + JSON.stringify(o).replace(/"([a-z]+)":/g, '$1: ').replace(/,(?=[a-z]+: )/g, ', ') + ',';
    }).join('\n');
    $('#dlgBody').innerHTML =
      '<p class="reg-sub">本番のデータにするときは、下の内容を各ファイルに貼り付けてください。</p>' +
      `<h3 class="reg-h3">イベント（js/data.js の activities に追加）</h3><textarea class="reg-code" readonly>${esc(ev || '（登録したイベントはありません）')}</textarea>` +
      `<h3 class="reg-h3">飲食店（js/spots.js の各エリアの list に追加）</h3><textarea class="reg-code" readonly>${esc(sp || '（登録した飲食店はありません）')}</textarea>` +
      `<h3 class="reg-h3">ビザ（js/data.js の visas に追加）</h3><textarea class="reg-code" readonly>${esc(vs || '（登録したビザはありません）')}</textarea>` +
      `<h3 class="reg-h3">お土産・雑貨（js/data.js の goods に追加）</h3><textarea class="reg-code" readonly>${esc(gd || '（登録したお土産・雑貨はありません）')}</textarea>`;
    $('#dlg').hidden = false; $('#dlgBg').hidden = false; document.body.classList.add('has-drawer');
    $('#dlgClose').focus();
  }
  function closeExport() { $('#dlg').hidden = true; $('#dlgBg').hidden = true; document.body.classList.remove('has-drawer'); $('#exportBtn').focus(); }
  $('#exportBtn').addEventListener('click', openExport);
  $('#dlgClose').addEventListener('click', closeExport);
  $('#dlgBg').addEventListener('click', closeExport);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#dlg').hidden) closeExport(); });

  /* 公開ページ（このパソコン以外）では顧客管理を載せていないので、顧客管理へのリンクを外す */
  if (window.SpotMap && !window.SpotMap.local) {
    $$('a[href="crm.html"]').forEach((l) => { if (l.classList.contains('side-logo')) l.setAttribute('href', 'index.html'); else l.remove(); });
  }
  window.addEventListener('hashchange', go);
  go();
})();
