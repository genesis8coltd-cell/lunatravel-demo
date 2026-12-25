/* =========================================================
   パートナーのマイページ（partner.html）
   旅行予約サイトのマイページの「構成と並び」を参考に、ルナトラベル向けに作った見本。
   左メニュー：プロフィール画像・名前／出品する・受付可能日／出品リスト・リクエストリスト・メッセージ一覧・
              受注リスト・振込申請・お気に入りリスト・プロフィール／設定（基本情報・メール配信・銀行口座・本人確認書類）
   画面：#list #calendar #requests #messages #orders #payout #favorites #profile #profile-done #mail
   window.PartnerMy.render(view, ctx)
   ========================================================= */
(function () {
  'use strict';

  const A = window.App;
  const $ = A.$, $$ = A.$$, esc = A.esc, svg = A.svg;
  const FEE = 0.1;
  const yen = (n) => '¥' + Math.round(Number(n) || 0).toLocaleString('ja-JP');
  const CAL = 'luna.partner.cal.v1', MAIL = 'luna.partner.mail.v1';
  const getJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } };
  const setJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { A.toast('保存できませんでした'); } };

  let ctx = null, root = null;

  /* ---------- 共通の枠（左メニュー＋本文） ---------- */
  const MENU = [
    ['list', '出品リスト', 'tour'], ['requests', 'リクエストリスト', 'mail'], ['messages', 'メッセージ一覧', 'mail'],
    ['orders', '受注リスト', 'calendar'], ['payout', '振込申請', 'ticket'], ['favorites', 'お気に入りリスト', 'heart'], ['profile', 'プロフィール', 'user']
  ];
  const SETTINGS = [['profile', '基本情報設定'], ['mail', 'メール配信設定'], ['payout', '銀行口座登録'], ['profile', '本人確認書類'], ['', 'パートナー向けの案内'], ['', 'よくある質問']];
  function shell(view, body) {
    const p = ctx.db.profile || {};
    const name = p.name || '（ニックネーム未登録）';
    const cover = p.cover || A.pic({ photo: 'dubai-skyline-highway', place: 'ドバイ', scene: 'tower' }, 480, 200);
    return `<div class="mp">
      <aside class="mp-side" aria-label="マイページのメニュー">
        <div class="mp-card"><div class="mp-cover"><img src="${esc(cover)}" alt="">${p.name ? `<span class="mp-ok">${svg('check', 12)}本人確認済（見本）</span>` : ''}</div>
          <span class="mp-ava">${p.avatar ? `<img src="${esc(p.avatar)}" alt="">` : esc(name.slice(0, 1))}</span>
          <b class="mp-name">${esc(name)}</b>
          <div class="mp-quick"><a href="#new"><span>${svg('camera', 22)}</span>出品する</a><a href="#calendar"><span>${svg('calendar', 22)}</span>受付可能日</a></div></div>
        <nav class="mp-menu">${MENU.map((m) => `<a href="#${m[0]}"${view === m[0] ? ' aria-current="page"' : ''}>${svg(m[2], 20)}${m[1]}</a>`).join('')}</nav>
        <div class="mp-areas"><p>現地のサービスを探す</p>${A.D.regions.map((r) => `<a href="${A.url.list({ area: r.areas[0] })}">${esc(r.label)}<small>(${r.areas.length}エリア)</small>${svg('chevR', 14)}</a>`).join('')}</div>
        <nav class="mp-settings">${SETTINGS.map((s) => `<a href="${s[0] ? '#' + s[0] : 'partner.html#top'}"${!s[0] ? ' data-lp' : ''}>${s[1]}</a>`).join('')}<a href="#" data-logout>ログアウト（見本）</a></nav>
      </aside>
      <section class="mp-main">${!ctx.db.profile && view !== 'profile' ? `<div class="mp-warn mp-needpf"><b>パートナーのプロフィールがまだ登録されていません。</b>出品や振込申請の前に、<a href="#profile">プロフィールを登録</a>してください（見本）。</div>` : ''}${body}</section>
    </div>`;
  }
  const head = (count, label, sorts) => `<div class="mp-head"><b>${count}件</b><div>${(sorts || []).map((s) => `<button type="button" class="mp-sort${s[1] ? ' is-on' : ''}" data-sort="${esc(s[0])}">${esc(s[0])}</button>`).join('')}</div></div>${label ? `<p class="mp-sub">${label}</p>` : ''}`;
  const empty = (t) => `<p class="mp-empty">${esc(t)}</p>`;

  /* =========================================================
     出品リスト
     ========================================================= */
  let listFilter = 'すべて';
  function viewList() {
    const all = ctx.db.items;
    const items = listFilter === 'すべて' ? all : all.filter((x) => x.status === listFilter);
    const sm = (it) => window.PartnerSell.summary(it);
    const pub = (it) => it.status === '掲載中' ? (it.published || it.updated || '-') : '-';
    return head(items.length, '', []) + `<div class="mp-filter"><label for="mpFilter" class="sr-only">表示する出品</label><select id="mpFilter">${['すべて', '下書き', '審査中', '掲載中'].map((s) => `<option${s === listFilter ? ' selected' : ''}>${s}</option>`).join('')}</select></div>` +
      (items.length ? `<ul class="mp-items">${items.map((it) => {
        const s = sm(it), p0 = (it.plans || [])[0] || {};
        return `<li class="mp-item">
          <div class="mp-it-top">${s.photo ? `<img src="${esc(s.photo)}" alt="">` : '<span class="mp-noimg"></span>'}<b>${esc(it.name ? s.title : '未設定')}</b></div>
          <dl>
            <div><dt>ステータス</dt><dd><span class="pt-st ${({ '下書き': 'is-draft', '審査中': 'is-wait', '掲載中': 'is-live' })[it.status] || ''}">${esc(it.status)}</span></dd></div>
            <div><dt>商品カテゴリ</dt><dd>${esc(it.cat2 || '-')}</dd></div>
            <div><dt>タイプ</dt><dd>${esc(it.type || '-')}</dd></div>
            <div><dt>商品ID</dt><dd class="mp-id">${esc(it.id)}</dd></div>
            <div><dt>価格</dt><dd>${p0.prices && p0.prices[0] && p0.prices[0].price ? esc(s.price) : ''}</dd></div>
            <div><dt>アクセス数</dt><dd>${it.status === '掲載中' ? (it.views || 0) : ''}</dd></div>
            <div><dt>お気に入り数</dt><dd>${it.status === '掲載中' ? (it.favs || 0) : ''}</dd></div>
            <div><dt>公開日</dt><dd>${esc(pub(it))}</dd></div>
            <div><dt>購入期限</dt><dd>${esc(it.until || '指定なし')}</dd></div>
          </dl>
          <div class="mp-it-act">
            <button type="button" class="mp-trash" data-del="${esc(it.id)}" aria-label="「${esc(s.title)}」を削除">${svg('close', 18)}</button>
            <a class="mp-btn mp-btn--fill" href="#new?id=${esc(it.id)}">内容を変更する</a>
          </div>
          ${it.status === '審査中' ? `<button type="button" class="mp-demo" data-approve="${esc(it.id)}">審査OKにする（見本の操作）</button>` : ''}
          ${it.status === '掲載中' ? `<div class="mp-it-sub"><a href="${A.url.detail(it.id)}">お客様向けページを見る</a><button type="button" data-stop="${esc(it.id)}">掲載を止める</button></div>` : ''}
        </li>`;
      }).join('')}</ul>` : empty(listFilter === 'すべて' ? '出品はまだありません。左の「出品する」から始められます。' : 'この状態の出品はありません。'));
  }

  /* =========================================================
     受付可能日
     ========================================================= */
  let calEdit = null, calMonth = null;
  function viewCalendar() {
    const cal = getJ(CAL, { common: [], items: {} });
    if (calEdit) return calEditor(cal);
    const label = (id) => cal.items[id] ? '商品カレンダー' : '共通カレンダー';
    return `<h2 class="mp-h2">共通の受付可能日</h2>
      <p class="mp-lead">すべての出品に共通の受付可能日を設定できます。出品ごとに変えたいときは、下の「商品カレンダー」を設定してください。<small>※現地で待ち合わせる出品にだけ、受付可能日が使われます。</small></p>
      <h3 class="mp-h3">共通カレンダー</h3>
      <div class="mp-calrow"><span class="mp-calic">${svg('calendar', 28)}</span><p>全出品に共通の受付可能日をまとめて登録できます。</p><span class="mp-tag"><small>適用中</small>共通カレンダー</span><button type="button" class="mp-btn mp-btn--fill" data-cal="common">設定する</button></div>
      <h2 class="mp-h2">出品ごとの受付可能日</h2>
      <p class="mp-lead">出品ごとに受付可能日を設定できます。設定すると、使われているカレンダーが「共通カレンダー」「商品カレンダー」のラベルで分かります。</p>
      <h3 class="mp-h3">商品カレンダー</h3>
      ${ctx.db.items.length ? ctx.db.items.map((it) => `<div class="mp-calrow">${(it.photos || [])[0] ? `<img src="${esc(it.photos[0])}" alt="">` : '<span class="mp-noimg"></span>'}<p>${esc(it.name || '未設定')}</p><span class="mp-tag"><small>適用中</small>${label(it.id)}</span><button type="button" class="mp-btn mp-btn--fill" data-cal="${esc(it.id)}">設定する</button></div>`).join('') : empty('出品がまだありません。')}`;
  }
  function calEditor(cal) {
    const now = new Date(); if (!calMonth) calMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    const list = calEdit === 'common' ? cal.common : (cal.items[calEdit] || cal.common.slice());
    const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    const key = (d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const it = ctx.db.items.filter((x) => x.id === calEdit)[0];
    let cells = ''; for (let i = 0; i < first; i++) cells += '<span></span>';
    for (let d = 1; d <= days; d++) { const k = key(d), past = new Date(y, m, d) < new Date(now.getFullYear(), now.getMonth(), now.getDate()); cells += `<button type="button" data-day="${k}"${past ? ' disabled' : ''} class="${list.indexOf(k) >= 0 ? 'is-on' : ''}" aria-pressed="${list.indexOf(k) >= 0}">${d}</button>`; }
    return `<button type="button" class="mp-back" data-calback>${svg('chevL', 18)}受付可能日の一覧へ戻る</button>
      <h2 class="mp-h2">${calEdit === 'common' ? '共通カレンダー' : '商品カレンダー：' + esc(it ? it.name || '未設定' : '')}</h2>
      <p class="mp-lead">受付できる日を押して選んでください（もう一度押すと外れます）。</p>
      <div class="mp-cal"><div class="mp-cal-nav"><button type="button" data-mon="-1" aria-label="前の月">${svg('chevL', 18)}</button><b>${y}年${m + 1}月</b><button type="button" data-mon="1" aria-label="次の月">${svg('chevR', 18)}</button></div>
        <div class="mp-cal-w">${['日', '月', '火', '水', '木', '金', '土'].map((w) => `<span>${w}</span>`).join('')}</div><div class="mp-cal-d" id="mpCal">${cells}</div>
        <div class="mp-cal-tools"><button type="button" data-allmon>この月をすべて選ぶ</button><button type="button" data-clrmon>この月を外す</button></div></div>
      <div class="mp-cal-foot">${calEdit !== 'common' && cal.items[calEdit] ? '<button type="button" class="mp-btn mp-btn--line" data-calreset>共通カレンダーに戻す</button>' : ''}<button type="button" class="mp-btn mp-btn--fill" data-calsave>この内容で保存する</button></div>`;
  }

  /* =========================================================
     リクエストリスト（見本のリクエスト）
     ========================================================= */
  const REQS = [
    { st: '募集中', n: 2, area: 'アラブ首長国連邦', reg: '中東', date: '2027/01/18', ppl: '大人2人', stay: '3泊', budget: '1人3万円まで', text: '初めてのドバイで、半日で旧市街と新市街の両方を回りたいです。日本語ガイドを希望します。' },
    { st: '募集中', n: 0, area: 'アラブ首長国連邦', reg: '中東', date: '2027/02/05', ppl: '社員8人', stay: '2泊', budget: '指定しない', text: '展示会の視察に合わせて、現地企業の訪問と移動の手配をお願いしたいです。通訳も必要です。' },
    { st: '募集終了', n: 3, area: '日本', reg: 'アジア', date: '2027/01/30', ppl: '大人2人・子ども1人', stay: '日帰り', budget: '1組5万円まで', text: '小樽で雪あかりの路を見ながら、子どもと一緒に楽しめる夜のプランを探しています。' },
    { st: '募集終了', n: 1, area: 'アラブ首長国連邦', reg: '中東', date: '2026/12/28', ppl: '女性1人・男性2人', stay: '指定しない', budget: '指定しない', text: '早朝に着くので、ホテルのチェックインまでの数時間で市内観光をしたいです。モスクにも行きたいです。' }
  ];
  let reqTab = 'list';
  function viewRequests() {
    const area = ctx.db.profile && ctx.db.profile.res ? ctx.db.profile.res.join(' / ') : '中東 / アラブ首長国連邦';
    return `<div class="mp-tabs2"><button type="button" class="${reqTab === 'list' ? 'is-on' : ''}" data-rtab="list">リクエストリスト</button><button type="button" class="${reqTab === 'done' ? 'is-on' : ''}" data-rtab="done">提案済み</button></div>
      <div class="mp-where">${svg('pin', 20)}<span>${esc(area)}</span></div>
      ${reqTab === 'done' ? empty('提案したリクエストはまだありません。') : head(REQS.length, 'お客様から届いたツアー・サービスのリクエスト一覧（見本）', [['すべて', 1]]) +
      `<ul class="mp-reqs">${REQS.map((r) => `<li class="mp-req"><div class="mp-req-top"><span class="mp-ava-s">${svg('user', 16)}</span><b class="${r.st === '募集中' ? 'is-open' : ''}">${r.st}</b><span class="mp-req-n"><small>提案数</small>${r.n}</span></div>
        <p class="mp-req-reg">${esc(r.reg)}</p><h3>${esc(r.area)}</h3>
        <div class="mp-req-meta"><span>${svg('calendar', 16)}${esc(r.date)}</span><span>${svg('people', 16)}${esc(r.ppl)}</span><span>${svg('clock', 16)}${esc(r.stay)}</span><span>${svg('ticket', 16)}${esc(r.budget)}</span></div>
        <p class="mp-req-text">${esc(r.text)}</p>${r.st === '募集中' ? '<button type="button" class="mp-btn mp-btn--line" data-propose>提案する（見本）</button>' : ''}</li>`).join('')}</ul>`}`;
  }

  /* ---------- メッセージ・受注・振込・お気に入り ---------- */
  let msgTab = 'ask';
  function viewMessages() {
    return `<div class="mp-msg"><div class="mp-msg-list">
      <label class="mp-search">${svg('search', 18)}<input type="search" placeholder="メッセージを検索する" aria-label="メッセージを検索"></label>
      <div class="mp-msg-sort"><button type="button">指定なし</button><button type="button">新着順</button></div>
      <div class="mp-tabs2"><button type="button" class="${msgTab === 'ask' ? 'is-on' : ''}" data-mtab="ask">お問い合わせ</button><button type="button" class="${msgTab === 'dm' ? 'is-on' : ''}" data-mtab="dm">ダイレクトメッセージ</button></div>
      ${empty(msgTab === 'ask' ? 'お問い合わせはまだありません。' : 'ダイレクトメッセージはまだありません。')}</div>
      <div class="mp-msg-view"><img src="images/logo-lunatora.png" alt="ルナトラベル"></div></div>`;
  }
  const viewOrders = () => head(0, '', [['新着順', 0], ['すべて', 1]]) + empty('受注した予約はまだありません。');
  function viewPayout() {
    const live = ctx.db.items.filter((x) => x.status === '掲載中');
    const sales = 0;
    return `<div class="mp-pay">
      <div class="mp-warn"><b>振込先の口座が登録されていません。</b>口座の登録は、正式なご契約のあとにご案内します（見本のため登録できません）。</div>
      <h2 class="mp-h3">振込申請できる金額</h2>
      <dl class="mp-paydl"><div><dt>売上合計</dt><dd>${yen(sales)}</dd></div><div><dt>成約手数料合計（${FEE * 100}%・仮）</dt><dd class="is-red">${sales ? "-" : ""}${yen(sales * FEE)}</dd></div><div><dt>宿泊の販売利益</dt><dd>${yen(0)}</dd></div></dl>
      <div class="mp-paytotal"><span>入金額合計</span><b>${yen(sales - sales * FEE)}</b></div>
      <button type="button" class="mp-btn mp-btn--fill" disabled>振込申請に進む</button>
      <p class="mp-note">※振込の日程は、ご契約時にお知らせします。<br>※振込には別途、振込手数料がかかります（仮）。<br>※いま掲載中の出品：${live.length}件</p></div>${empty('振込申請の履歴はありません。')}`;
  }
  function viewFavorites() {
    const list = (A.wish && A.wish.all ? A.wish.all() : []).map((id) => window.Catalog.get(id)).filter(Boolean);
    return head(list.length, '', [['すべて', 1]]) + (list.length ? `<ul class="mp-favs">${list.map((a) => `<li><a href="${A.url.detail(a.id)}"><img src="${esc(A.pic(a, 320, 200))}" alt=""><b>${esc(a.title)}</b></a></li>`).join('')}</ul>` : empty('お気に入りに保存したツアーはまだありません。'));
  }
  function viewMail() {
    const m = getJ(MAIL, { mag: 1, fav: 1, req: 1, order: 1 });
    const grp = (k, label, note) => `<fieldset class="mp-radio"><legend>${esc(label)}</legend>${note ? `<p>${esc(note)}</p>` : ''}${[[1, '配信する'], [0, '配信しない']].map((o) => `<label><span>${o[1]}</span><input type="radio" name="m-${k}" value="${o[0]}"${+m[k] === o[0] ? ' checked' : ''}></label>`).join('')}</fieldset>`;
    return `<form class="mp-mail" id="mpMail"><h2 class="mp-h2u">共通のメール設定</h2>${grp('mag', 'メールマガジン')}
      <h2 class="mp-h2u">パートナー向けのメール設定</h2>${grp('req', 'リクエストのお知らせ', '担当エリアに新しいリクエストが届いたときのメールです。')}${grp('order', '予約・メッセージのお知らせ', '予約やお問い合わせが届いたときのメールです。')}
      <h2 class="mp-h2u">お客様としてのメール設定</h2>${grp('fav', 'お気に入りリストのお知らせ', 'お気に入りに保存したツアーに関するメールです。')}
      <button type="submit" class="mp-btn mp-btn--fill">設定を保存する</button></form>`;
  }

  /* =========================================================
     プロフィール
     ========================================================= */
  const REG3 = [
    { label: 'アジア', kids: [{ label: '日本', kids: ['北海道（小樽）', '北海道（札幌）', '北海道（その他）', 'その他の都市'] }] },
    { label: '中東', kids: [{ label: 'アラブ首長国連邦', kids: ['ドバイ', 'アブダビ', 'シャルジャ', 'その他の都市'] }] }
  ];
  const LANGS = ['日本語', '英語', 'アラビア語', '中国語', '韓国語', 'フランス語', 'スペイン語', 'ロシア語', 'その他'];
  const YEARS = ['1年未満', '1〜3年', '3〜5年', '5〜10年', '10〜20年', '20年以上'];
  const NATION = ['日本', 'アラブ首長国連邦', 'その他'];
  const FAMILY = ['ひとり暮らし', '夫婦・パートナー', '子どもあり', 'その他', '回答しない'];
  const TZ = ['UTC+09:00（日本）', 'UTC+04:00（ドバイ）', 'UTC+03:00', 'UTC+08:00', 'UTC+00:00'];
  const blankP = () => ({ avatar: '', cover: '', name: '', subs: [], intro: '', genre: '', stay: false, stayArea: '', nation: '', family: '', res: ['', '', ''], years: '', langs: ['日本語', '', ''], job: '', hobby: '', skill: '', fb: '', ig: '', blog: '', tz: Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Dubai' ? TZ[1] : TZ[0] });
  let pf = null, pfErr = false;
  const prow = (key, label, req, lock, help, input) => `<section class="sl-row" data-row="${key}"><p class="sl-err" role="alert" hidden>${svg('info', 16)}<span></span></p><div class="sl-cols">
      <div class="sl-label"><h2>${esc(label)}</h2><p class="${req ? 'sl-req' : 'sl-opt'}">${req ? '必須' : '任意'}${lock ? ' / ' + esc(lock) : ''}</p>${help ? `<p class="sl-help">${help}</p>` : ''}</div><div class="sl-input">${input}</div></div></section>`;
  const opts = (arr, sel, ph) => (ph ? `<option value="">${esc(ph)}</option>` : '') + arr.map((v) => `<option${v === sel ? ' selected' : ''}>${esc(v)}</option>`).join('');
  const txt = (k, max, ph) => `<input type="text" data-pf="${k}" maxlength="${max}" value="${esc(pf[k])}"${ph ? ` placeholder="${esc(ph)}"` : ''}><p class="sl-cnt">残り${max - pf[k].length}文字</p>`;
  function resInput() {
    const c = REG3.filter((x) => x.label === pf.res[0])[0], k = c && c.kids.filter((x) => x.label === pf.res[1])[0];
    return `<select data-res="0" aria-label="地域">${opts(REG3.map((x) => x.label), pf.res[0], '（選択してください）')}</select>
      <select data-res="1" aria-label="国"${c ? '' : ' disabled'}>${c ? opts(c.kids.map((x) => x.label), pf.res[1], '（選択してください）') : '<option></option>'}</select>
      <select data-res="2" aria-label="都市"${k ? '' : ' disabled'}>${k ? opts(k.kids, pf.res[2], '（選択してください）') : '<option></option>'}</select>`;
  }
  function viewProfile() {
    if (!pf) pf = Object.assign(blankP(), JSON.parse(JSON.stringify(ctx.db.profile || {})));
    const locked = !!(ctx.db.profile && ctx.db.profile.name);
    return `<form class="mp-pf" id="mpPf" novalidate>
      ${prow('img', 'メインプロフィール画像', true, '', '顔写真やロゴがないと、お客様が不安に感じて予約につながりにくくなります。はっきり写った写真をおすすめします。<small>※JPEG・PNGなど（見本では縮小して保存）<br>※ご自身が著作権を持つ写真だけ登録できます</small>',
        `<div class="mp-pfimg"><label class="mp-pfcover">${pf.cover ? `<img src="${pf.cover}" alt="カバー画像">` : ''}<span class="mp-cam">${svg('camera', 16)}必須</span><input type="file" accept="image/*" data-img="cover" aria-label="カバー画像を選ぶ"></label>
          <label class="mp-pfava">${pf.avatar ? `<img src="${pf.avatar}" alt="プロフィール画像">` : `<span>${esc((pf.name || '？').slice(0, 1))}</span>`}<span class="mp-cam">${svg('camera', 16)}必須</span><input type="file" accept="image/*" data-img="avatar" aria-label="プロフィール画像を選ぶ"></label></div>`)}
      ${prow('name', 'ニックネーム', true, '登録後の変更不可', '', `<input type="text" data-pf="name" maxlength="20" value="${esc(pf.name)}"${locked ? ' readonly' : ''} placeholder="例）ルナトラベル ドバイデスク"><p class="sl-cnt">残り${20 - pf.name.length}文字</p>`)}
      ${prow('subs', 'サブプロフィール画像', false, '', 'あなたやチームの人柄、魅力を写真で伝えましょう。お客様は雰囲気を見てガイドを選ぶことも多いので、写真があると予約につながりやすくなります。',
        `<div class="mp-subs">${Array.from({ length: 9 }, (_, i) => `<label>${pf.subs[i] ? `<img src="${pf.subs[i]}" alt="サブ画像${i + 1}">` : ''}<span class="mp-cam">${svg('camera', 16)}</span><input type="file" accept="image/*" data-img="sub${i}" aria-label="サブ画像${i + 1}を選ぶ"></label>`).join('')}</div>`)}
      ${prow('intro', '自己紹介', true, '', 'プロフィールページと出品ページに表示されます。経歴や強みを伝えましょう。<small>※100文字以上で入力してください。</small>', `<textarea data-pf="intro" maxlength="800" rows="12">${esc(pf.intro)}</textarea><p class="sl-cnt${pf.intro.length < 100 ? ' is-short' : ''}">${pf.intro.length}文字（100文字以上）／残り${800 - pf.intro.length}文字</p>`)}
      ${prow('genre', '得意なジャンル・分野', true, '', '', `<textarea data-pf="genre" maxlength="400" rows="6">${esc(pf.genre)}</textarea><p class="sl-cnt">残り${400 - pf.genre.length}文字</p>`)}
      ${prow('stay', '宿泊の相談を受ける', false, '', 'オンにすると、出品に「宿泊相談OK」の印と、詳細ページに「宿泊の相談」欄が表示され、宿泊も相談できるパートナーだと伝わりやすくなります。<small>※宿泊の案内には、国によって事前の登録や届け出が必要な場合があります。ご自身でご確認のうえご利用ください。</small>',
        `<label class="mp-switch"><input type="checkbox" data-pf="stay"${pf.stay ? ' checked' : ''}><span aria-hidden="true"></span><b class="sr-only">宿泊の相談を受ける</b></label>`)}
      ${pf.stay ? prow('stayArea', '得意な宿泊エリア・大切にしている宿泊体験', true, '', '', `<textarea data-pf="stayArea" maxlength="800" rows="8">${esc(pf.stayArea)}</textarea><p class="sl-cnt">残り${800 - pf.stayArea.length}文字</p>`) : ''}
      ${prow('nation', '国籍', false, '', '', `<select data-pf="nation" aria-label="国籍">${opts(NATION, pf.nation, '（選択してください）')}</select>`)}
      ${prow('family', '世帯構成', false, '', '', `<select data-pf="family" aria-label="世帯構成">${opts(FAMILY, pf.family, '（選択してください）')}</select>`)}
      ${prow('res', '居住地', true, '', '', resInput())}
      ${prow('years', '居住歴', true, '', '', `<select data-pf="years" aria-label="居住歴">${opts(YEARS, pf.years, '（選択してください）')}</select>`)}
      ${prow('langs', '話せる言語', true, '', '', [0, 1, 2].map((i) => `<select data-lang="${i}" aria-label="話せる言語${i + 1}">${opts(LANGS, pf.langs[i], '（選択してください）')}</select>`).join(''))}
      ${prow('job', '職業・経歴', false, '', '', txt('job', 15))}
      ${prow('hobby', '趣味', false, '', '', txt('hobby', 15))}
      ${prow('skill', '資格・スキル', false, '', '', txt('skill', 15))}
      ${prow('fb', 'Facebookアカウント', false, '', '', txt('fb', 100, '例：https://www.facebook.com/…'))}
      ${prow('ig', 'Instagramアカウント', false, '', '', txt('ig', 100, '例：https://www.instagram.com/…'))}
      ${prow('blog', 'ブログなど', false, '', '', txt('blog', 100))}
      ${prow('tz', 'タイムゾーン', false, '', '端末の設定から自動で選んでいます。住んでいる所と違うエリアの商品を出品するときは、出品エリアのタイムゾーンに合わせてください。', `<select data-pf="tz" aria-label="タイムゾーン">${opts(TZ, pf.tz)}</select>`)}
      <div class="mp-pffoot"><button type="submit" class="mp-btn mp-btn--fill">プロフィールを登録する</button></div>
    </form>`;
  }
  function pfErrors() {
    const e = {};
    if (!pf.avatar || !pf.cover) e.img = 'メインプロフィール画像（カバーと顔写真・ロゴ）を登録してください。';
    if (!pf.name.trim()) e.name = 'ニックネームを入力してください。';
    if (pf.intro.trim().length < 100) e.intro = '自己紹介は100文字以上で入力してください。（いま' + pf.intro.trim().length + '文字）';
    if (!pf.genre.trim()) e.genre = '得意なジャンル・分野を入力してください。';
    if (pf.stay && !pf.stayArea.trim()) e.stayArea = '得意な宿泊エリア・大切にしている宿泊体験を入力してください。';
    if (!pf.res[2]) e.res = '居住地を選択してください。';
    if (!pf.years) e.years = '居住歴を選択してください。';
    if (!pf.langs.filter(Boolean).length) e.langs = '話せる言語を選択してください。';
    return e;
  }
  function paintPf() {
    const e = pfErrors();
    $$('.mp-pf .sl-row', root).forEach((r) => { const msg = e[r.dataset.row] || ''; const b = $('.sl-err', r); r.classList.toggle('is-bad', !!msg); b.hidden = !msg; $('span', b).textContent = msg; });
    return !Object.keys(e).length;
  }
  function viewDone() {
    const p = ctx.db.profile;
    if (!p) { location.hash = '#profile'; return ''; }
    return `<div class="mp-done"><b>プロフィール登録完了</b>パートナーのプロフィール登録が完了しました。登録いただいた写真は、2営業日以内に事務局で確認し、結果をお知らせします（見本）。</div>
      <article class="mp-pcard"><div class="mp-pcard-h"><span class="mp-ava">${p.avatar ? `<img src="${esc(p.avatar)}" alt="">` : esc(p.name.slice(0, 1))}</span><div><h2>${esc(p.name)}</h2><p>${svg('pin', 16)}${esc(p.res[2] || '')}</p></div></div>
        <p class="mp-pcard-t">${esc(p.intro)}</p></article>
      <div class="mp-center"><a class="mp-btn mp-btn--fill" href="#new">出品ページに進む</a></div>`;
  }

  /* =========================================================
     描画とイベント
     ========================================================= */
  const VIEWS = { list: ['出品リスト', viewList], calendar: ['受付可能日', viewCalendar], requests: ['リクエストリスト', viewRequests], messages: ['メッセージ一覧', viewMessages], orders: ['受注リスト', viewOrders], payout: ['振込申請', viewPayout], favorites: ['お気に入りリスト', viewFavorites], profile: ['プロフィール', viewProfile], 'profile-done': ['プロフィール登録完了', viewDone], mail: ['メール配信設定', viewMail] };
  let cur = 'list';
  function render(view, c) {
    ctx = c; root = c.root;
    if (view !== cur) { calEdit = null; pf = null; pfErr = false; }
    cur = view;
    const v = VIEWS[view] || VIEWS.list;
    A.setTitle(v[0]);
    const body = v[1]();
    if (view === 'profile-done' && !ctx.db.profile) return;
    root.innerHTML = c.crumbs(v[0]) + shell(view === 'profile-done' ? 'profile' : view, `<h1 class="mp-title">${esc(v[0])}</h1>` + body);
    if (view === 'profile' && pfErr) paintPf();
  }
  const redraw = () => { const y = window.scrollY; render(cur, ctx); window.scrollTo(0, y); };
  const active = () => root && ctx && VIEWS[location.hash.replace('#', '').split('?')[0]];

  function shrink(file, W, done) {
    const fr = new FileReader();
    fr.onload = () => { const img = new Image(); img.onload = () => { const s = Math.min(1, W / img.width), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); done(c.toDataURL('image/jpeg', 0.72)); }; img.onerror = () => done(''); img.src = fr.result; };
    fr.readAsDataURL(file);
  }

  document.addEventListener('click', (e) => {
    if (!active() || !root.contains(e.target)) return;
    const t = e.target.closest('button, a'); if (!t) return;
    const d = t.dataset;
    if (d.logout !== undefined) { e.preventDefault(); A.toast('見本のため、ログアウトはありません'); return; }
    if (d.approve) { ctx.publish(d.approve); return; }
    if (d.stop) { ctx.unpublish(d.stop); ctx.db.items.forEach((x) => { if (x.id === d.stop) x.status = '審査中'; }); ctx.save(); A.toast('掲載を止めました'); redraw(); return; }
    if (d.del) {
      if (!t.classList.contains('is-sure')) { t.classList.add('is-sure'); A.toast('もう一度押すと削除します'); setTimeout(() => t.isConnected && t.classList.remove('is-sure'), 4000); return; }
      ctx.unpublish(d.del); ctx.db.items = ctx.db.items.filter((x) => x.id !== d.del); ctx.save(); A.toast('削除しました'); redraw(); return;
    }
    if (d.cal) { calEdit = d.cal; calMonth = null; redraw(); return; }
    if (d.calback !== undefined) { calEdit = null; redraw(); return; }
    if (d.mon) { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + +d.mon, 1); redraw(); return; }
    const cal = getJ(CAL, { common: [], items: {} });
    const list = () => calEdit === 'common' ? cal.common : (cal.items[calEdit] = cal.items[calEdit] || cal.common.slice());
    if (d.day) { const l = list(), i = l.indexOf(d.day); if (i >= 0) l.splice(i, 1); else l.push(d.day); setJ(CAL, cal); redraw(); return; }
    if (d.allmon !== undefined || d.clrmon !== undefined) { const l = list(); $$('#mpCal button:not([disabled])', root).forEach((b) => { const i = l.indexOf(b.dataset.day); if (d.allmon !== undefined && i < 0) l.push(b.dataset.day); if (d.clrmon !== undefined && i >= 0) l.splice(i, 1); }); setJ(CAL, cal); redraw(); return; }
    if (d.calreset !== undefined) { delete cal.items[calEdit]; setJ(CAL, cal); A.toast('共通カレンダーに戻しました'); redraw(); return; }
    if (d.calsave !== undefined) { setJ(CAL, cal); A.toast('受付可能日を保存しました'); calEdit = null; redraw(); return; }
    if (d.rtab) { reqTab = d.rtab; redraw(); return; }
    if (d.mtab) { msgTab = d.mtab; redraw(); return; }
    if (d.propose !== undefined) { A.toast('見本のため、提案は送られません'); return; }
  });
  document.addEventListener('change', (e) => {
    if (!active() || !root.contains(e.target)) return;
    const t = e.target;
    if (t.id === 'mpFilter') { listFilter = t.value; redraw(); return; }
    if (cur !== 'profile') return;
    if (t.dataset.img) {
      const f = t.files && t.files[0]; if (!f) return; const k = t.dataset.img;
      shrink(f, k === 'avatar' ? 300 : k === 'cover' ? 900 : 500, (u) => { if (!u) return; if (k.indexOf('sub') === 0) pf.subs[+k.slice(3)] = u; else pf[k] = u; redraw(); });
      return;
    }
    if (t.dataset.res) { const i = +t.dataset.res; pf.res[i] = t.value; for (let j = i + 1; j < 3; j++) pf.res[j] = ''; const c = REG3.filter((x) => x.label === pf.res[0])[0]; if (i === 0 && c && c.kids.length === 1) pf.res[1] = c.kids[0].label; redraw(); return; }
    if (t.dataset.lang) { pf.langs[+t.dataset.lang] = t.value; }
    if (t.dataset.pf === 'stay') { pf.stay = t.checked; redraw(); return; }
    if (t.dataset.pf && t.tagName === 'SELECT') pf[t.dataset.pf] = t.value;
    if (pfErr) paintPf();
  });
  document.addEventListener('input', (e) => {
    if (!active() || cur !== 'profile' || !root.contains(e.target)) return;
    const t = e.target, k = t.dataset.pf; if (!k || t.type === 'checkbox' || t.tagName === 'SELECT') return;
    pf[k] = t.value;
    const c = t.nextElementSibling, mx = +t.getAttribute('maxlength');
    if (c && c.classList.contains('sl-cnt')) { c.textContent = k === 'intro' ? t.value.length + '文字（100文字以上）／残り' + (mx - t.value.length) + '文字' : '残り' + (mx - t.value.length) + '文字'; c.classList.toggle('is-short', k === 'intro' && t.value.length < 100); }
    if (pfErr) paintPf();
  });
  document.addEventListener('submit', (e) => {
    if (!active() || !root.contains(e.target)) return;
    e.preventDefault();
    if (e.target.id === 'mpMail') { const m = {}; ['mag', 'fav', 'req', 'order'].forEach((k) => { const r = $(`[name="m-${k}"]:checked`, root); m[k] = r ? +r.value : 1; }); setJ(MAIL, m); A.toast('メール配信設定を保存しました'); return; }
    if (e.target.id === 'mpPf') {
      pfErr = true;
      if (!paintPf()) { const r = $('.mp-pf .sl-row.is-bad', root); if (r) r.scrollIntoView({ block: 'start', behavior: A.reduceMotion ? 'auto' : 'smooth' }); return; }
      ctx.db.profile = JSON.parse(JSON.stringify(pf)); ctx.db.profile.registered = ctx.db.profile.registered || new Date().toISOString().slice(0, 10);
      if (!ctx.save()) return;
      pf = null; pfErr = false; location.hash = '#profile-done';
    }
  });

  window.PartnerMy = { render: render, views: Object.keys(VIEWS) };
})();
