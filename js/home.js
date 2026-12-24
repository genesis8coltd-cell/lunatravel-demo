/* =========================================================
   トップページ（1列型）  home.html
   - ヒーロー＋検索 → 特集バナー → 体験談 → 注目のツアー10選 → 人気エリア
     → リクエスト → パートナー紹介 → ご利用の流れ → ルナトラベルとは → よくある質問
     → 旅行ガイド → 関連サービス
   - ツアー・写真は js/data.js / js/catalog.js のものを使います
   - 体験談・パートナー紹介の文章は画面見本です
   ========================================================= */
(function () {
  'use strict';

  const A = window.App, D = A.D, C = window.Catalog;
  const $ = A.$, esc = A.esc, svg = A.svg;
  const root = $('#homeRoot');

  /* ---------- データ ---------- */
  const isHkd = (a) => a.region === 'JAPAN Hokkaido' || a.place === 'JAPAN Hokkaido' || /^h/.test(a.id);
  const PARTNERS = [
    { key: 'shintatsu', name: '日本信達株式会社', area: '小樽・北海道全域', ini: '信', tone: '#2f6f9f', rate: 4.8, count: 2140,
      text: '小樽を拠点に、北海道の観光・視察・訪日のお客様の受け入れを担当しています。運河や雪のアクティビティはもちろん、企業訪問や物件視察のアレンジもお任せください。', photo: 'hokkaido-otaru-canal-snow', place: 'JAPAN Hokkaido' },
    { key: 'dubai', name: 'ルナトラベル ドバイデスク', area: 'ドバイ・アブダビ', ini: 'ド', tone: '#d98a00', rate: 4.8, count: 3260,
      text: 'ドバイ在住の日本語スタッフが、砂漠ツアーから市内観光、空港送迎まで手配します。服装やマナーなど、出発前の小さな疑問にも日本語でお答えします。', photo: 'dubai-skyline-sunset' },
    { key: 'photo', name: 'ルナトラベル フォトチーム', area: 'ドバイ砂漠・小樽', ini: '撮', tone: '#e8552f', rate: 4.9, count: 480,
      text: 'フライングドレスや着物ロケーションフォトを担当するカメラマンチームです。光と風のタイミングを見ながら、一生の記念に残る一枚を撮影します。', photo: 'dress-figure-dune-ridge' }
  ];
  const partnerOf = (a) => (a.cat === 'flyingdress' || a.cat === 'photo') ? PARTNERS[2] : isHkd(a) ? PARTNERS[0] : PARTNERS[1];
  const flag = (a) => isHkd(a) ? 'JPN' : (/アブダビ|近郊/.test(a.area) ? 'ARE' : 'ARE');
  const kind = (a) => (a.tags || []).indexOf('貸切') >= 0 ? 'プライベート' : '相乗り';
  const people = (a) => kind(a) === 'プライベート' ? '1〜4人' : '1人〜';
  const durShort = (h) => h >= 24 ? Math.round(h / 24) + 'd' : (Math.round(h * 10) / 10) + 'h';
  const yenNum = (n) => '¥' + Number(n).toLocaleString('ja-JP');

  const AGES = ['30代', '40代', '20代', '50代', '30代', '60代', '40代', '30代', '50代', '20代'];
  const DATES = ['2026/12/22', '2026/12/21', '2026/12/20', '2026/12/19', '2026/12/18', '2026/12/17', '2026/12/16', '2026/12/15', '2026/12/14', '2026/12/12'];
  const reviews = D.reviews.map((r, i) => {
    const a = C.get(r.act) || {};
    return Object.assign({}, r, { a: a, age: AGES[i % AGES.length], date: DATES[i % DATES.length], kind: a.id ? kind(a) : '', rate: i % 4 === 3 ? 4 : 5 });
  });

  const AREA_TEXT = {
    '小樽': '運河と石造りの倉庫が残る港町。ガラス工房や寿司の名店をめぐる街歩きに、冬は雪あかりの夜景も楽しめます。',
    'ニセコ': '世界中のスキーヤーが通うパウダースノーの聖地。夏はラフティングやハイキングで、羊蹄山の景色を満喫できます。',
    '富良野・美瑛': 'ラベンダー畑と青い池、なだらかな丘が続く北海道らしい風景。写真好きの方にも人気のエリアです。',
    '札幌': 'グルメも買い物も楽しめる北海道の玄関口。市場の海鮮や近郊の温泉まで、日帰りで気軽に足をのばせます。',
    'ドバイ砂漠': '夕日に染まる砂丘を4WDで走るデザートサファリや、朝日の気球ツアー。ドバイ旅行で外せない体験が集まります。',
    'ダウンタウン': '世界一高いビルを中心に、噴水ショーや大型モールが集まるドバイの中心地。夜景の美しさも格別です。',
    'オールドドバイ': '渡し舟アブラでクリークを渡り、スパイスや金のスークを歩く。昔ながらのドバイに出会えるエリアです。'
  };
  const AREA_EN = { '小樽': 'OTARU', 'ニセコ': 'NISEKO', '富良野・美瑛': 'FURANO・BIEI', '札幌': 'SAPPORO', 'ドバイ砂漠': 'DESERT', 'ダウンタウン': 'DOWNTOWN', 'オールドドバイ': 'OLD DUBAI' };
  const areaCount = (label) => { try { return C.query({ area: label }).length; } catch (e) { return 0; } };

  const HERO = [
    { photo: 'hokkaido-otaru-canal-snow', place: 'JAPAN Hokkaido', scene: 'lagoon' },
    { photo: 'uae-dune-sunset', scene: 'desert' },
    { photo: 'hokkaido-furano-lavender', place: 'JAPAN Hokkaido', scene: 'mountain' },
    { photo: 'dubai-skyline-clouds', scene: 'tower' }
  ];

  /* ---------- 部品 ---------- */
  const h2 = (t, sub) => `<h2 class="hm-h2">${sub ? `<small>${esc(sub)}</small>` : ''}${t}</h2>`;
  const img = (item, w, h, alt) => `<img src="${esc(A.pic(item, w, h))}" alt="${esc(alt || '')}" loading="lazy" width="${w}" height="${h}">`;
  const avatar = (p, cls) => `<span class="hm-ava ${cls || ''}" style="--t:${p.tone}" aria-hidden="true">${esc(p.ini)}</span>`;

  function reviewCard(r) {
    return `<article class="hm-rv">
      <div class="hm-rv-head"><h3>${esc(r.title)}</h3><span class="hm-rv-rate">${r.rate.toFixed(1)}</span></div>
      <p class="hm-rv-meta"><span>${svg('user', 14)}${esc(r.age)}</span><span>${svg('globe', 14)}日本</span>${r.kind ? `<span class="hm-tag">${esc(r.kind)}</span>` : ''}</p>
      ${r.a.id ? `<a class="hm-rv-tour" href="${A.url.detail(r.a.id)}">${esc(r.a.title)}</a>` : ''}
      <p class="hm-rv-text">${esc(r.text)}</p>
      <div class="hm-rv-pic">${img(r, 240, 170, '')}</div>
      <p class="hm-rv-foot"><span>${esc(r.date)}に利用</span><a href="${r.a.id ? A.url.detail(r.a.id) : '#'}">もっと見る${svg('chevR', 14)}</a></p>
    </article>`;
  }

  function tourCard(a) {
    const p = partnerOf(a);
    const total = kind(a) === 'プライベート';
    const point = (a.tags || []).filter((t) => /日本語|送迎|食事|貸切|るるぶ/.test(t)).slice(0, 3);
    return `<article class="hm-tc">
      <a class="hm-tc-pic" href="${A.url.detail(a.id)}">${img(a, 680, 360, a.title)}
        <span class="hm-tc-partner">${avatar(p)}<span><b>${esc(p.name)}</b><span class="hm-tc-star">${A.stars(a.rate)}${a.rate.toFixed(1)}<small>(${a.count.toLocaleString('ja-JP')}件)</small></span></span></span>
      </a>
      ${A.heartBtn(a.id, 'hm-tc-heart')}
      <div class="hm-tc-body">
        <p class="hm-tc-where"><span class="hm-flag">${flag(a)}</span>${svg('pin', 16)}${esc(a.area)}<span class="hm-badge">${kind(a)}</span></p>
        <h3><a href="${A.url.detail(a.id)}">${esc(a.title)}</a></h3>
        ${point.length ? `<div class="hm-tc-point">${point.map((t) => `<span>${svg('check', 14)}${esc(t)}</span>`).join('')}</div>` : ''}
        <div class="hm-tc-foot">
          <span class="hm-tc-spec"><span>${svg('clock', 18)}<small>${durShort(a.dur)}</small></span><span>${svg('people', 18)}<small>${people(a)}</small></span></span>
          <span class="hm-tc-price">${a.off ? `<s>${yenNum(Math.round(a.price / (1 - a.off / 100) / 10) * 10)}</s>` : ''}
            <b>${yenNum(total ? a.price * 2 : a.price)}<small>${total ? '/組' : '/人'}</small></b>
            ${total ? `<em>4名で利用の場合${yenNum(Math.round(a.price * 2 / 4))}/人</em>` : ''}</span>
        </div>
      </div>
    </article>`;
  }

  /* ---------- 組み立て ---------- */
  function render() {
    const tours = D.recommend.map((id) => C.get(id)).filter(Boolean).slice(0, 10);
    const areas = ['小樽', 'ニセコ', '富良野・美瑛', '札幌', 'ドバイ砂漠', 'ダウンタウン', 'オールドドバイ'];
    const tiles = areas.map((l) => D.areaTiles.filter((t) => t.label === l)[0] || { label: l, scene: 'city' });

    root.innerHTML = `
    <section class="hm-hero" aria-label="検索">
      <div class="hm-hero-bg" aria-hidden="true">${HERO.map((h, i) => `<img class="${i ? '' : 'is-on'}" src="${esc(A.pic(h, 1400, 900))}" alt="">`).join('')}</div>
      <div class="hm-col">
        <h1 class="hm-catch">北海道とドバイの<br>現地スタッフが日本語で叶える<br>あなただけの理想の旅</h1>
        <div class="hm-switch" role="tablist" aria-label="探すもの">
          <button type="button" role="tab" aria-selected="true" class="is-on">現地ツアー・サービス</button>
          <a role="tab" aria-selected="false" href="corporate.html">法人・視察</a>
        </div>
        <div class="hm-search">
          <form class="hm-sform js-search" role="search">
            ${svg('search', 20)}<input type="text" placeholder="やりたいこと・行きたい場所など" aria-label="やりたいこと・行きたい場所など" autocomplete="off">
            <div class="suggest" hidden></div>
          </form>
          <button type="button" class="hm-btn hm-btn--fill" data-open="area">目的地から探す</button>
          <div class="hm-pills">${D.popularAreas.slice(0, 10).map((a) => `<a href="${A.url.list({ area: a })}">${esc(a)}</a>`).join('')}</div>
          <a class="hm-req-link" href="#request">旅をリクエストする</a>
        </div>
      </div>
    </section>

    <div class="hm-col hm-body">
      <a class="hm-sale" href="${A.url.list({ tags: 'るるぶドバイ掲載' })}">
        <span class="hm-sale-y">2026<br>WINTER</span>
        <span class="hm-sale-t"><b>WINTER SALE</b><small>12.1 MON ─── 12.28 MON　北海道の雪も、ドバイの砂漠も、冬のご褒美旅へ</small></span>
        <span class="hm-sale-c"><small>最大</small>15%<small>OFF</small></span>
      </a>

      <section class="hm-sec">
        ${h2('現地ツアー・サービス体験談')}
        <p class="hm-lead">ひとりひとりの旅に寄り添うツアーや体験をご紹介。体験談から次の“理想の旅”を見つけよう。</p>
        <div class="carousel hm-car" data-carousel><div class="car-track hm-rv-track">${reviews.map(reviewCard).join('')}</div></div>
        <p class="hm-note">※ 掲載している体験談は画面の見本です。</p>
      </section>

      <section class="hm-sec">
        ${h2('いま注目のツアー・旅行プラン')}
        <p class="hm-lead">人気急上昇＆おすすめの10選をピックアップ！</p>
        <div class="hm-tours">${tours.map(tourCard).join('')}</div>
        <a class="hm-btn hm-btn--fill" href="list.html">人気のツアーをもっと見る</a>
      </section>

      <section class="hm-sec">
        ${h2('人気エリアから探す')}
        <div class="hm-areas">${tiles.map((t) => `
          <a class="hm-area" href="${A.url.list({ area: t.label })}">
            <span class="hm-area-pic">${img(t, 700, 380, '')}<span class="hm-area-name"><b>${esc(AREA_EN[t.label] || t.label)}</b><small>${esc(t.label)}</small></span>
              <span class="hm-area-n"><b>${areaCount(t.label)}</b><small>PLANS</small></span></span>
            <span class="hm-area-text">${esc(AREA_TEXT[t.label] || '')}</span>
          </a>`).join('')}</div>
        <button type="button" class="hm-btn hm-btn--line" data-open="area">他のエリアからツアーを探す</button>
      </section>

      <section class="hm-sec" id="request">
        ${h2('やりたい！行きたい！が叶う<br>オーダーメイドの旅')}
        <div class="hm-reqban">
          ${img({ photo: 'dubai-desert-camels-sunset', scene: 'desert' }, 700, 380, '')}
          ${img({ photo: 'hokkaido-niseko-yotei-sunset', place: 'JAPAN Hokkaido', scene: 'mountain' }, 700, 380, '')}
          <span class="hm-reqban-t"><b>リクエスト</b><small>北海道とドバイの「やりたい！」を叶えたい</small></span>
        </div>
        <p class="hm-lead hm-left">やりたいこと、聞かせてください！<br>現地に詳しいスタッフ・パートナーから、あなたにぴったりのプランが届きます。視察や社員旅行など法人のご相談も受け付けています。</p>
        <a class="hm-btn hm-btn--fill" href="corporate.html#contact">リクエストする</a>
        <a class="hm-textlink" href="corporate.html#t-flow">リクエストとは？</a>
      </section>

      <section class="hm-sec">
        ${h2('パートナー', '現地の個性豊かなパートナーをご紹介')}
        <div class="carousel hm-car" data-carousel><div class="car-track hm-pt-track">${PARTNERS.map((p) => `
          <article class="hm-pt">${avatar(p, 'is-lg')}
            <div><h3>${esc(p.name)}</h3><p class="hm-pt-area">${svg('pin', 14)}${esc(p.area)}</p>
            <p class="hm-pt-rate">${A.stars(p.rate)} ${p.rate.toFixed(1)}</p><p class="hm-pt-text">${esc(p.text)}</p></div>
          </article>`).join('')}</div></div>
        <p class="hm-lead hm-left">現地の日本語スタッフ・提携パートナーが、旅行前のご相談から現地でのご案内まで、あらゆる面でしっかりサポートします。北海道では小樽の日本信達株式会社が受け入れを担当します。</p>
        <a class="hm-btn hm-btn--fill" href="partner.html">パートナーとして出品する</a>
      </section>

      <section class="hm-sec">
        ${h2('ご利用の流れ')}
        <div class="hm-flow">
          <div class="hm-flow-who"><span>${avatar({ ini: '旅', tone: '#f08300' })}<b>旅行者</b><small>TRAVELER</small></span><span>${avatar({ ini: '現', tone: '#2f6f9f' })}<b>パートナー</b><small>PARTNER</small></span></div>
          <ol>
            <li class="l"><b>ツアー・サービスをさがす</b></li>
            <li class="both"><b>行程などをチャットで相談</b><small>プラン内容など気軽に質問できます</small></li>
            <li class="pair"><span class="l"><b>予約</b></span><span class="r"><b>予約受付</b><small>「予約受付」の連絡で予約が確定します</small></span></li>
            <li class="both"><b>当日の詳細を調整</b><small>集合場所やプランの詳細を決めます</small></li>
            <li class="both is-day"><b>ツアー・サービス当日</b><small class="en">LET'S ENJOY YOUR TRIP!</small></li>
            <li class="l"><b>評価・体験談</b><small>旅のあとに体験談を投稿すると、次回使えるクーポンをプレゼント（見本）</small></li>
          </ol>
        </div>
      </section>

      <section class="hm-sec">
        ${h2('ルナトラベルとは')}
        <ul class="hm-about">
          <li><span class="hm-ico">${svg('mail', 26)}</span>現地スタッフが、日本語で<br>安心サポート</li>
          <li><span class="hm-ico">${svg('camera', 26)}</span>北海道とドバイで<br>ここだけの体験</li>
          <li><span class="hm-ico">${svg('calendar', 26)}</span>理想を叶える、<br>自由設計のオーダーメイド旅</li>
          <li><span class="hm-ico">${svg('corporate', 26)}</span>視察・社員旅行など<br>法人のご相談にも対応</li>
        </ul>
        <a class="hm-btn hm-btn--fill" href="corporate.html">ルナトラベルについて<br>もっと詳しく</a>
      </section>

      <section class="hm-sec">
        ${h2('よくある質問')}
        <dl class="hm-faq">
          <div><dt>現地スタッフとのやり取りは日本語ですか？</dt><dd>はい。事前のメッセージも当日のご案内も、日本語で対応します。</dd></div>
          <div><dt>スタッフとはどのように連絡を取ればいいですか？</dt><dd>予約後は、ルナトラベルのメッセージ機能でやり取りします。<br>※やり取りの内容がほかのお客様に公開されることはありません。</dd></div>
          <div><dt>貸切ツアーはどれですか？ほかの旅行者と一緒になりませんか？</dt><dd>一覧や詳細ページに「プライベート」と表示されているプランは、すべて貸切です。ほかの旅行者と一緒になることはありません。</dd></div>
          <div><dt>キャンセル料はかかりますか？</dt><dd>予約が確定したあとは、プランごとのキャンセル規定に応じてキャンセル料がかかります。各プランの詳細ページでご確認ください。</dd></div>
          <div><dt>法人での申し込みや請求書払いはできますか？</dt><dd>はい。視察・社員旅行などは、法人のお客様ページからお見積もりをご依頼ください。請求書払いにも対応します。</dd></div>
        </dl>
        <a class="hm-btn hm-btn--fill" href="list.html">ツアー・サービスを探す</a>
        <a class="hm-textlink" href="corporate.html#t-faq">ご利用ガイドでもっと詳しく見る</a>
      </section>

      <section class="hm-sec">
        ${h2('旅行ガイド記事')}
        <p class="hm-lead hm-left">北海道・ドバイの旅行情報や、現地スタッフからの最新情報・お得な情報をお届けします。</p>
        <a class="hm-mag" href="list.html">
          ${D.guides.slice(0, 3).map((g) => img(g, 320, 220, '')).join('')}
          <span class="hm-mag-t"><small>毎週更新</small><b>LUNA MAGAZINE</b><em>北海道とドバイの、旅のHowtoと現地のリアル。</em></span>
        </a>
        <ul class="hm-maglist">${D.guides.slice(0, 3).map((g) => `<li>${esc(g.title)}</li>`).join('')}</ul>
      </section>

      <section class="hm-sec">
        ${h2('関連サービス')}
        <p class="hm-lead hm-left">ルナトラベルの関連サービスをご紹介。旅の準備から記念のお土産まで。</p>
        <div class="hm-rel">
          <a href="flyingdress.html">${img({ photo: 'dress-red-road-back', scene: 'dress' }, 320, 200, '')}<b>フライングドレス撮影</b></a>
          <a href="visa.html">${img({ photo: 'dubai-skyline-clear', scene: 'tower' }, 320, 200, '')}<b>ビザ申請サポート</b></a>
          <a href="shop.html">${img({ photo: 'dubai-creek-colorful', scene: 'lantern' }, 320, 200, '')}<b>お土産・雑貨</b></a>
          <a href="partner.html">${img({ photo: 'meeting-room-bright', scene: 'city' }, 320, 200, '')}<b>パートナー出品（事業者向け）</b></a>
        </div>
      </section>
    </div>`;

    A.hydrate(root);
    A.initSearch(root);
    A.initCarousels(root);
    if (A.syncWish) A.syncWish(root);
    startHero();
  }

  function startHero() {
    const imgs = root.querySelectorAll('.hm-hero-bg img');
    if (imgs.length < 2 || A.reduceMotion) return;
    let i = 0;
    setInterval(() => { imgs[i].classList.remove('is-on'); i = (i + 1) % imgs.length; imgs[i].classList.add('is-on'); }, 5000);
  }

  A.setTitle && document.title.indexOf('ルナトラベル') < 0 && A.setTitle('トップ');
  render();
})();
