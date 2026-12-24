/* =========================================================
   出品フォーム（partner.html#new）
   旅行予約サイトの出品画面の「項目と並び」を参考に、ルナトラベル向けに作った見本。
   - 出品ページ：エリア → カテゴリ → タイプ → ツアー・サービス名 → 商品画像 → 観光スポット → タグ
                 → プラン（カード・最大10） → キャンセルポリシー → 掲載期限 → よくある質問
                 下に「販売価格／販売利益」と「下書き保存／出品内容を確認する」を固定表示
   - プラン編集：プラン名 → 参加可能人数 → 内容 → おすすめポイント → 所要時間 → 価格単位 → 価格
                 → モデルコース → 料金補足 → 免責事項 → 備考 → 注文時の連絡事項
   - 確認画面：プレビューと内容の一覧 → 審査に出す
   window.PartnerSell.render(root, ctx) / toActivity(draft, id, partnerName) / summary(draft)
   ========================================================= */
(function () {
  'use strict';

  const A = window.App;
  const $ = A.$, $$ = A.$$, esc = A.esc, svg = A.svg;
  const FEE = 0.1;
  const yen = (n) => '¥' + Math.round(Number(n) || 0).toLocaleString('ja-JP');

  /* ---------- 選択肢 ---------- */
  // 地域 → 国 → 都市・エリア（3段階）
  const AREA_TREE = [
    { label: 'アジア', kids: [{ label: '日本', kids: ['小樽', '札幌', 'ニセコ', '富良野・美瑛', '十勝・道東'] }] },
    { label: '中東', kids: [{ label: 'アラブ首長国連邦', kids: ['ダウンタウン', 'オールドドバイ', 'ドバイ・マリーナ', 'パーム・ジュメイラ', 'ドバイ砂漠', '近郊・日帰り'] }] }
  ];
  const SPOTS = {
    '小樽': ['小樽運河', '堺町通り', '北一硝子', '天狗山', '小樽芸術村'], '札幌': ['大通公園', '時計台', '二条市場', '羊ヶ丘展望台', '定山渓温泉'],
    'ニセコ': ['ニセコグラン・ヒラフ', '羊蹄山', '尻別川'], '富良野・美瑛': ['ファーム富田', '青い池', '四季彩の丘', 'フラワーランドかみふらの'], '十勝・道東': ['帯広競馬場', '網走', '阿寒湖'],
    'ダウンタウン': ['ブルジュ・ハリファ', 'ドバイ・モール', 'ドバイ・ファウンテン'], 'オールドドバイ': ['ドバイ・クリーク', 'ゴールド・スーク', 'アル・ファヒディ歴史地区'],
    'ドバイ・マリーナ': ['マリーナ・ウォーク', 'JBR'], 'パーム・ジュメイラ': ['アトランティス', 'ザ・ビュー・アット・ザ・パーム'], 'ドバイ砂漠': ['ルブ・アル・ハリ砂漠', 'アル・マハ保護区'], '近郊・日帰り': ['シェイク・ザイード・グランド・モスク', 'ルーブル・アブダビ', 'シャルジャ']
  };
  // [大カテゴリ, [[小カテゴリ, サイトのカテゴリ key], ...]]
  const ARR = [['レストラン', 'restaurant'], ['交通の手配', 'transfer'], ['アクティビティ', 'activity'], ['美容・スパ', 'spa'], ['ホテル', 'tour'], ['テーマパーク・入場券', 'ticket'], ['スポーツ観戦', 'ticket'], ['ライブ・コンサート', 'ticket'], ['クルーズ', 'cruise'], ['その他', 'tour']];
  const CAT_TREE = [
    ['ガイド・体験', [['観光ツアー', 'tour'], ['デザートサファリ', 'desert'], ['スキー・雪遊び', 'snow'], ['気球ツアー', 'balloon'], ['クルーズ', 'cruise'], ['アクティビティ', 'activity'], ['文化体験', 'culture'], ['スパ・温泉', 'spa'], ['ロケーションフォト', 'photo'], ['フライングドレス', 'flyingdress'], ['ビジネス視察', 'business'], ['祭り・イベント', 'event']]],
    ['空港送迎', [['車での送迎', 'transfer'], ['その他の送迎', 'transfer']]],
    ['その他の現地サポート', [['通訳', 'business'], ['現地アテンド', 'tour'], ['その他', 'tour']]],
    ['予約・手配代行（手数料のみ）', ARR],
    ['予約・手配代行（実費込み）', ARR],
    ['各種相談', [['旅行プラン作成', 'tour'], ['視察・商談のアレンジ', 'business'], ['ビザ・書類の相談', 'business'], ['その他', 'tour']]],
    ['その他の事前サポート', [['書類の作成', 'business'], ['その他', 'tour']]]
  ];
  const TYPES = [
    ['プライベート', 'お客様ごとの貸切です。そのお客様だけの特別な体験を提供します。'],
    ['相乗り', 'ほかのお客様と一緒に参加します。手ごろな料金で、参加者どうしの交流も楽しめます。'],
    ['タイプなし', '相談や手配代行など、貸切・相乗りの区別がない商品です。']
  ];
  const DURS = ['指定なし', '30分', '1時間', '1.5時間', '2時間', '3時間', '4時間', '5時間', '6時間', '8時間', '10時間', '12時間', '1日', '2日間', '3日間以上'];
  const DUR_H = { '30分': 0.5, '1時間': 1, '1.5時間': 1.5, '2時間': 2, '3時間': 3, '4時間': 4, '5時間': 5, '6時間': 6, '8時間': 8, '10時間': 10, '12時間': 12, '1日': 24, '2日間': 48, '3日間以上': 72 };
  const UNITS = ['1人あたり', '1組あたり', '1台あたり', '1件あたり'];
  const TIMES = (() => { const o = []; for (let h = 0; h < 24; h++) ['00', '15', '30', '45'].forEach((m) => o.push(h + ':' + m)); return o; })();
  const DESC_PH = '例：\n\n■どんな体験ができるか（概要）\n\n■このプランならではの理由・魅力\n\n■こんな方におすすめ\n\n■訪れる場所・スポット\n\n■移動の方法（車・徒歩・公共交通など）\n\n■送迎のあり／なし（あれば詳しく）';
  const NOTE_PH = '例）【料金に含まれるもの】\nプランの作成費、当日のアテンド料\n【料金に含まれないもの】\n交通費、飲食代、入場料\n\n※食事の時間はガイドが同席しない場合があります。';
  const MAX = { photos: 20, plans: 10, faq: 5, tags: 10, points: 3, prices: 5, course: 20, cancel: 5 };

  const blankPlan = (n) => ({ name: n ? 'プラン' + (n + 1) : '基本プラン', min: '', max: '', desc: '', points: [{ img: '', text: '' }], dur: '指定なし', unit: '', prices: [{ label: '', price: '' }], course: [{ time: '9:00', title: '', text: '', img: '' }], note: '', disclaimer: '', memo: '', ask: '', askReq: false });
  const blank = () => ({ mode: 'full', country: '', pref: '', area: '', cat1: '', cat2: '', type: '', name: '', photos: [], spots: [], tags: [], plans: [blankPlan(0)], cancel: [{ days: 7, pct: 0 }, { days: 3, pct: 30 }], after: 100, until: '', faq: [{ q: '', a: '' }] });

  /* ---------- 状態 ---------- */
  let ctx = null, root = null, d = null, view = 'form', planIx = 0, showErr = false, planBackup = null;

  function render(rootEl, c) {
    root = rootEl; ctx = c;
    const src = c.item ? JSON.parse(JSON.stringify(c.item)) : blank();
    d = Object.assign(blank(), src);
    view = 'form'; showErr = false;
    drawForm();
  }

  /* =========================================================
     出品ページ
     ========================================================= */
  function drawForm() {
    view = 'form';
    A.setTitle(ctx.item ? '出品内容の編集' : 'ツアー・サービスを出品する');
    const simple = d.mode === 'simple';
    root.innerHTML = ctx.crumbs(ctx.item ? '出品内容の編集' : '出品') + `<div class="sl">
      <div class="sl-tabs" role="tablist">
        <button type="button" role="tab" aria-selected="${!simple}" data-mode="full" class="${simple ? '' : 'is-on'}">通常出品</button>
        <button type="button" role="tab" aria-selected="${simple}" data-mode="simple" class="${simple ? 'is-on' : ''}">簡易出品</button>
      </div>
      <div class="sl-intro">
        <p>${simple ? '簡易出品は、必要な項目だけで出品できる形です。くわしい内容はあとから通常出品の画面で足せます。' : '通常出品は、事務局による初回の審査のあとに公開されます。'}</p>
        <p><a href="partner.html">出品の審査基準について</a><br>※掲載までに最大で4営業日いただきます（見本）。</p>
      </div>
      <div class="sl-copywrap"><button type="button" class="sl-btn sl-btn--line sl-copy" data-act="copy">既存商品の情報をコピーする</button><div class="sl-copylist" id="copyList" hidden></div></div>
      ${ctx.demoNote()}

      ${row('area', 'エリア', true, '出品後の変更不可', '', areaInput())}
      ${row('cat', 'カテゴリ', true, '出品後の変更不可', '', catInput())}
      ${row('type', 'タイプ', true, '出品後の変更不可', '※「タイプなし」は、出品後も変更できます。', typeInput())}
      ${row('name', 'ツアー・サービス名', true, '', '具体的なスポット名やツアー・体験の魅力を盛り込み、わかりやすいタイトルにしてください。', `<textarea id="f-name" maxlength="100" rows="3">${esc(d.name)}</textarea>${cnt('f-name', d.name, 100)}`)}
      ${row('photos', '商品画像', true, '', '魅力的な写真は閲覧数をのばし、商品の魅力をより伝えられます。<small>※JPEG・PNG・WEBPなど（見本では縮小して保存）<br>※縦2：横3の横長がおすすめです<br>※ご自身が著作権を持つ写真だけ投稿できます</small>', photosInput())}
      ${simple ? '' : row('spots', '観光スポット', false, '', 'この商品に関係する観光スポットを登録できます。登録すると、スポットの検索結果やエリアのページに表示されやすくなります。', spotsInput())}
      ${simple ? '' : row('tags', 'タグ', false, '', '商品の内容を表すキーワードを付けられます。最大10個、1つ15文字まで。<small>タイトルに「ガイド」「ツアー」が入っていて上限に余裕があれば、タイプに合わせたタグを自動で足します。</small>', tagsInput())}
      ${row('plans', 'プラン', true, '', '<b>基本プランは手ごろな価格にして、追加プランで内容や価格に幅を持たせるのがおすすめです。</b><small>※基本プランを作ると、追加プランを作れます。</small>', plansInput())}
      ${row('cancel', 'キャンセルポリシー', true, '', 'キャンセルするときは、下のキャンセル料をいただきます。<small>※すべてのプランで共通です</small>', cancelInput())}
      ${simple ? '' : row('until', '掲載期限', false, '', '掲載期限を過ぎると、サイト上でこの商品が表示されなくなります。', `<input type="date" id="f-until" value="${esc(d.until)}" class="sl-date" aria-label="掲載期限"><span class="sl-hint">空欄は「日付未定」</span>`)}
      ${simple ? '' : row('faq', 'よくある質問', false, '', '', faqInput())}

      <div class="sl-foot" id="slFoot"></div>
    </div>`;
    drawFoot();
    if (showErr) validateForm(true);
  }

  /* 行（左：見出し・必須・説明 ／ 右：入力） */
  function row(key, label, req, lock, help, input) {
    return `<section class="sl-row" data-row="${key}">
      <p class="sl-err" role="alert" hidden>${svg('info', 16)}<span></span></p>
      <div class="sl-cols">
        <div class="sl-label"><h2>${esc(label)}</h2><p class="${req ? 'sl-req' : 'sl-opt'}">${req ? '必須' : '任意'}${lock ? ' / ' + esc(lock) : ''}</p>${help ? `<p class="sl-help">${help}</p>` : ''}</div>
        <div class="sl-input">${input}</div>
      </div></section>`;
  }
  const cnt = (id, v, max) => `<p class="sl-cnt" data-cnt="${id}" data-max="${max}">残り${max - (v || '').length}文字</p>`;
  const opts = (arr, sel, ph) => (ph ? `<option value="">${esc(ph)}</option>` : '') + arr.map((v) => `<option${String(v) === String(sel) ? ' selected' : ''}>${esc(v)}</option>`).join('');

  function areaInput() {
    const c = AREA_TREE.filter((x) => x.label === d.country)[0];
    const p = c && c.kids.filter((x) => x.label === d.pref)[0];
    return `<select id="f-country" aria-label="地域">${opts(AREA_TREE.map((x) => x.label), d.country, '（選択してください）')}</select>
      <select id="f-pref" aria-label="国"${c ? '' : ' disabled'}>${c ? opts(c.kids.map((x) => x.label), d.pref, '（選択してください）') : '<option></option>'}</select>
      <select id="f-area" aria-label="都市・エリア"${p ? '' : ' disabled'}>${p ? opts(p.kids, d.area, '（選択してください）') : '<option></option>'}</select>`;
  }
  function catInput() {
    const c = CAT_TREE.filter((x) => x[0] === d.cat1)[0];
    return `<select id="f-cat1" aria-label="大カテゴリ">${opts(CAT_TREE.map((x) => x[0]), d.cat1, '（選択してください）')}</select>
      <select id="f-cat2" aria-label="小カテゴリ"${c ? '' : ' disabled'}>${c ? opts(c[1].map((x) => x[0]), d.cat2, '（選択してください）') : '<option></option>'}</select>`;
  }
  function typeInput() {
    return `<div class="sl-types" role="radiogroup" aria-label="タイプ">${TYPES.map((t) => `<label class="sl-type"><input type="radio" name="f-type" value="${t[0]}"${d.type === t[0] ? ' checked' : ''}><span><b>${t[0]}</b><small>${esc(t[1])}</small></span><i aria-hidden="true"></i></label>`).join('')}</div>`;
  }
  function photosInput() {
    return `<div class="sl-drop">
      ${d.photos.length ? `<ul class="sl-photos" id="slPhotos">${d.photos.map((p, i) => `<li draggable="true" data-ix="${i}"><img src="${p}" alt="商品画像${i + 1}">${i === 0 ? '<span>メイン</span>' : ''}<button type="button" class="sl-x" data-del-photo="${i}" aria-label="商品画像${i + 1}を消す">${svg('close', 14)}</button></li>`).join('')}</ul>` : `<span class="sl-noimg">${svg('photo', 36)}</span>`}
      <label class="sl-btn sl-btn--line sl-up">${svg('camera', 20)}画像をアップロード（残り${MAX.photos - d.photos.length}枚）<input type="file" accept="image/*" multiple data-up="photos"${d.photos.length >= MAX.photos ? ' disabled' : ''}></label>
      <p class="sl-hint">画像はドラッグで順番を入れ替えられます（1枚目が一覧の写真）</p></div>`;
  }
  function spotsInput() {
    const list = SPOTS[d.area] || [];
    return (d.area && !list.length ? '<p class="sl-box">このエリアには、登録済みの観光スポットがまだありません。</p>' : d.area ? `<div class="sl-chips">${list.map((s) => `<label class="sl-chip"><input type="checkbox" data-spot value="${esc(s)}"${d.spots.indexOf(s) >= 0 ? ' checked' : ''}><span>${esc(s)}</span></label>`).join('')}</div>` : '<p class="sl-box">エリアを選択してください</p>') +
      '<button type="button" class="sl-more" data-act="spotreq">観光スポット追加の申請' + svg('chevR', 16) + '</button>';
  }
  function tagsInput() {
    return `<div class="sl-tags">${d.tags.map((t, i) => `<span>${esc(t)}<button type="button" data-del-tag="${i}" aria-label="タグ「${esc(t)}」を消す">${svg('close', 12)}</button></span>`).join('')}</div>
      <input type="text" id="f-tag" maxlength="15" placeholder="（入力してEnter）" aria-label="タグを追加"${d.tags.length >= MAX.tags ? ' disabled' : ''}><p class="sl-cnt">${d.tags.length}/${MAX.tags}個</p>`;
  }
  function plansInput() {
    return d.plans.map((p, i) => {
      const bad = showErr && planErrors(p).length;
      return `<article class="sl-plan${bad ? ' is-bad' : ''}"><header>プラン${i + 1}${i === 0 ? '（基本プラン）' : ''}</header>
        <div class="sl-plan-body"><h3>${esc(p.name || '（プラン名未入力）')}</h3>
        <div class="sl-plan-meta"><span>${svg('clock', 22)}<small>${esc(p.dur)}</small></span><span>${svg('people', 22)}<small>${p.min || p.max ? (p.min || '1') + '〜' + (p.max || '') + '人' : 'free'}</small></span>
          <b>${p.prices[0] && p.prices[0].price ? yen(p.prices[0].price) + '<small>' + (p.unit ? '/' + esc(p.unit.replace(/^1/, '').replace('あたり', '')) : '') + '</small>' : '¥'}</b></div>
        <div class="sl-plan-act"><button type="button" class="sl-mini" data-dup-plan="${i}">複製</button>${i ? `<button type="button" class="sl-mini" data-del-plan="${i}">削除</button>` : ''}</div>
        <button type="button" class="sl-btn sl-btn--fill" data-edit-plan="${i}">プランを編集する</button></div></article>`;
    }).join('') + `<button type="button" class="sl-add" data-add="plan"${d.plans.length >= MAX.plans ? ' disabled' : ''}>追加（最大${MAX.plans}）</button>`;
  }
  const DAYS = Array.from({ length: 30 }, (_, i) => i + 1);
  const dayLabel = (n) => n === 1 ? '前日' : n + '日前';
  const PCTS = Array.from({ length: 21 }, (_, i) => i * 5);
  function cancelInput() {
    return `<p class="sl-cancel-h">参加日（現地時間）から数えて、</p>
      ${d.cancel.map((c, i) => `<div class="sl-cancel"><select data-cdays="${i}" aria-label="何日前まで">${DAYS.map((n) => `<option value="${n}"${+c.days === n ? ' selected' : ''}>${dayLabel(n)}</option>`).join('')}</select><span>まで</span>
        <select data-cpct="${i}" aria-label="キャンセル料">${PCTS.map((n) => `<option value="${n}"${+c.pct === n ? ' selected' : ''}>${n}%</option>`).join('')}</select>
        ${i ? `<button type="button" class="sl-minus" data-del-cancel="${i}" aria-label="この行を消す">−</button>` : '<span class="sl-minus-sp"></span>'}</div>`).join('')}
      <div class="sl-cancel"><span class="sl-after">それ以降</span><select id="f-after" aria-label="それ以降のキャンセル料">${PCTS.map((n) => `<option value="${n}"${+d.after === n ? ' selected' : ''}>${n}%</option>`).join('')}</select><span class="sl-minus-sp"></span></div>
      <button type="button" class="sl-add" data-add="cancel"${d.cancel.length >= MAX.cancel ? ' disabled' : ''}>段階を追加</button>`;
  }
  function faqInput() {
    return d.faq.map((f, i) => `<div class="sl-faq">
      <div class="sl-qa"><b>Q:</b><div><textarea data-faq-q="${i}" maxlength="50" rows="3" placeholder="例）ランチの時間、ガイドの食事代は払う必要がありますか？">${esc(f.q)}</textarea><p class="sl-cnt">残り${50 - f.q.length}文字</p></div></div>
      <div class="sl-qa is-a"><b>A:</b><div><textarea data-faq-a="${i}" maxlength="100" rows="3" placeholder="例）ガイドの食事代は不要です。お食事中、ガイドは近くで待機します。">${esc(f.a)}</textarea><p class="sl-cnt">残り${100 - f.a.length}文字</p></div></div>
      ${i ? `<button type="button" class="sl-mini" data-del-faq="${i}">この質問を消す</button>` : ''}</div>`).join('') +
      `<button type="button" class="sl-add" data-add="faq"${d.faq.length >= MAX.faq ? ' disabled' : ''}>追加（最大${MAX.faq}）</button>`;
  }

  function firstPrice() { const p = d.plans[0]; return p && p.prices[0] ? +p.prices[0].price || 0 : 0; }
  function drawFoot() {
    const el = $('#slFoot'); if (!el) return;
    const pr = firstPrice(), u = (d.plans[0].unit || '').replace('あたり', '');
    el.innerHTML = `<div class="sl-sum"><div><span>販売価格（${esc(d.plans[0].name || '基本プラン')}：${yen(pr)}${u ? '/' + esc(u.replace(/^1/, '')) : ''}）</span><b>${yen(pr)}</b></div>
      <div class="is-profit"><span>販売利益（${esc(d.plans[0].name || '基本プラン')}：${yen(pr - Math.round(pr * FEE))}）</span><b>${yen(pr - Math.round(pr * FEE))}</b></div></div>
      <div class="sl-foot-btns"><button type="button" class="sl-btn sl-btn--line" data-act="draft">下書き保存</button><button type="button" class="sl-btn sl-btn--fill" data-act="confirm">出品内容を確認する</button></div>`;
  }

  /* ---------- 入力 → 状態 ---------- */
  function onInput(e) {
    const t = e.target;
    if (view === 'plan') return onPlanInput(e);
    if (t.id === 'f-name') { d.name = t.value; upCnt(t); }
    else if (t.id === 'f-until') d.until = t.value;
    else if (t.id === 'f-after') d.after = +t.value;
    else if (t.dataset.cdays != null) d.cancel[+t.dataset.cdays].days = +t.value;
    else if (t.dataset.cpct != null) d.cancel[+t.dataset.cpct].pct = +t.value;
    else if (t.dataset.faqQ != null) { d.faq[+t.dataset.faqQ].q = t.value; t.nextElementSibling.textContent = '残り' + (50 - t.value.length) + '文字'; }
    else if (t.dataset.faqA != null) { d.faq[+t.dataset.faqA].a = t.value; t.nextElementSibling.textContent = '残り' + (100 - t.value.length) + '文字'; }
    else if (t.name === 'f-type') d.type = t.value;
    else if (t.hasAttribute('data-spot')) d.spots = $$('[data-spot]:checked', root).map((i) => i.value);
    if (showErr) validateForm(true);
  }
  function onChange(e) {
    const t = e.target;
    if (view === 'plan') return onPlanInput(e);
    if (t.id === 'f-country') { d.country = t.value; d.pref = ''; d.area = ''; d.spots = []; const c = AREA_TREE.filter((x) => x.label === d.country)[0]; if (c && c.kids.length === 1) d.pref = c.kids[0].label; redrawRow('area', areaInput()); redrawRow('spots', spotsInput()); }
    else if (t.id === 'f-pref') { d.pref = t.value; d.area = ''; d.spots = []; redrawRow('area', areaInput()); redrawRow('spots', spotsInput()); }
    else if (t.id === 'f-area') { d.area = t.value; d.spots = []; redrawRow('spots', spotsInput()); }
    else if (t.id === 'f-cat1') { d.cat1 = t.value; d.cat2 = ''; redrawRow('cat', catInput()); }
    else if (t.id === 'f-cat2') d.cat2 = t.value;
    else if (t.dataset.up) { upload(t, t.dataset.up); return; }
    else onInput(e);
    if (showErr) validateForm(true);
  }
  function upCnt(t) { const c = $(`[data-cnt="${t.id}"]`, root); if (c) c.textContent = '残り' + (+c.dataset.max - t.value.length) + '文字'; }
  function redrawRow(key, html) {
    const r = $(`[data-row="${key}"] .sl-input`, root); if (!r) return;
    const f = document.activeElement && document.activeElement.id;
    r.innerHTML = html;
    if (f && $('#' + f, root)) $('#' + f, root).focus();
  }

  function onKey(e) {
    if (e.target.id === 'f-tag' && e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      const v = e.target.value.trim().replace(/^#/, '');
      if (!v) return;
      if (d.tags.indexOf(v) < 0 && d.tags.length < MAX.tags) d.tags.push(v);
      redrawRow('tags', tagsInput()); $('#f-tag', root) && $('#f-tag', root).focus();
    }
  }

  function onClick(e) {
    const t = e.target.closest('button, [data-mode]');
    if (!t) return;
    if (view === 'plan') return onPlanClick(e, t);
    if (view === 'confirm') return onConfirmClick(t);
    if (t.dataset.mode) { d.mode = t.dataset.mode; drawForm(); return; }
    const act = t.dataset.act;
    if (act === 'copy') return toggleCopy();
    if (act === 'spotreq') return A.toast('見本のため、申請フォームはありません。事務局へメールでご連絡ください');
    if (act === 'draft') return ctx.store(d, '下書き');
    if (act === 'confirm') { showErr = true; const ok = validateForm(true); if (ok) drawConfirm(); else { const r = $('.sl-row.is-bad', root); if (r) r.scrollIntoView({ block: 'start', behavior: A.reduceMotion ? 'auto' : 'smooth' }); } return; }
    if (t.dataset.copyFrom) return copyFrom(t.dataset.copyFrom);
    if (t.dataset.delPhoto != null) { d.photos.splice(+t.dataset.delPhoto, 1); redrawRow('photos', photosInput()); return; }
    if (t.dataset.delTag != null) { d.tags.splice(+t.dataset.delTag, 1); redrawRow('tags', tagsInput()); return; }
    if (t.dataset.editPlan != null) return openPlan(+t.dataset.editPlan);
    if (t.dataset.dupPlan != null) { if (d.plans.length >= MAX.plans) return; const c = JSON.parse(JSON.stringify(d.plans[+t.dataset.dupPlan])); c.name = c.name + '（コピー）'; d.plans.push(c); redrawRow('plans', plansInput()); A.toast('プランを複製しました'); return; }
    if (t.dataset.delPlan != null) { d.plans.splice(+t.dataset.delPlan, 1); redrawRow('plans', plansInput()); drawFoot(); return; }
    if (t.dataset.delCancel != null) { d.cancel.splice(+t.dataset.delCancel, 1); redrawRow('cancel', cancelInput()); return; }
    if (t.dataset.delFaq != null) { d.faq.splice(+t.dataset.delFaq, 1); redrawRow('faq', faqInput()); return; }
    const add = t.dataset.add;
    if (add === 'plan' && d.plans.length < MAX.plans) { d.plans.push(blankPlan(d.plans.length)); redrawRow('plans', plansInput()); openPlan(d.plans.length - 1); }
    else if (add === 'cancel' && d.cancel.length < MAX.cancel) { const last = d.cancel[d.cancel.length - 1]; d.cancel.push({ days: Math.max(1, (last ? last.days : 2) - 1), pct: Math.min(100, (last ? last.pct : 0) + 20) }); redrawRow('cancel', cancelInput()); }
    else if (add === 'faq' && d.faq.length < MAX.faq) { d.faq.push({ q: '', a: '' }); redrawRow('faq', faqInput()); }
  }

  function toggleCopy() {
    const box = $('#copyList', root);
    const items = (ctx.items || []).filter((x) => !ctx.item || x.id !== ctx.item.id);
    if (!items.length) { A.toast('コピーできる出品がまだありません'); return; }
    box.hidden = !box.hidden;
    box.innerHTML = '<p>コピーする出品を選んでください（エリア・カテゴリ・プランなどが入ります）</p>' + items.map((x) => `<button type="button" data-copy-from="${esc(x.id)}">${esc(x.name || '（タイトル未入力）')}</button>`).join('');
  }
  function copyFrom(id) {
    const src = (ctx.items || []).filter((x) => x.id === id)[0]; if (!src) return;
    const c = JSON.parse(JSON.stringify(src));
    ['id', 'status', 'updated', 'created'].forEach((k) => delete c[k]);
    c.name = c.name + '（コピー）';
    d = Object.assign(blank(), c);
    drawForm(); A.toast('既存の出品の内容をコピーしました');
  }

  /* ---------- 画像 ---------- */
  function upload(input, where) {
    const files = Array.from(input.files || []);
    input.value = '';
    if (where === 'photos') {
      const room = MAX.photos - d.photos.length; if (room <= 0) return;
      let left = Math.min(room, files.length);
      files.slice(0, room).forEach((f) => shrink(f, 900, (u) => { if (u) d.photos.push(u); if (--left === 0) { redrawRow('photos', photosInput()); if (showErr) validateForm(true); } }));
      return;
    }
    const f = files[0]; if (!f) return;
    const m = /^(point|course)(\d+)$/.exec(where); if (!m) return;
    shrink(f, 600, (u) => { if (!u) return; const p = d.plans[planIx]; (m[1] === 'point' ? p.points : p.course)[+m[2]].img = u; drawPlan(); });
  }
  function shrink(file, W, done) {
    const fr = new FileReader();
    fr.onload = () => { const img = new Image(); img.onload = () => { const s = Math.min(1, W / img.width), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); done(c.toDataURL('image/jpeg', 0.72)); }; img.onerror = () => done(''); img.src = fr.result; };
    fr.onerror = () => done(''); fr.readAsDataURL(file);
  }
  let dragFrom = -1;
  function bindDrag() {
    const ul = $('#slPhotos', root); if (!ul) return;
    ul.addEventListener('dragstart', (e) => { const li = e.target.closest('li'); if (!li) return; dragFrom = +li.dataset.ix; e.dataTransfer.effectAllowed = 'move'; li.classList.add('is-drag'); });
    ul.addEventListener('dragover', (e) => { if (dragFrom >= 0) e.preventDefault(); });
    ul.addEventListener('drop', (e) => {
      e.preventDefault(); const li = e.target.closest('li'); if (!li || dragFrom < 0) return;
      const to = +li.dataset.ix; const [m] = d.photos.splice(dragFrom, 1); d.photos.splice(to, 0, m); dragFrom = -1;
      redrawRow('photos', photosInput());
    });
    ul.addEventListener('dragend', () => { dragFrom = -1; });
  }

  /* ---------- チェック ---------- */
  function planErrors(p) {
    const e = [];
    if (!p.name.trim()) e.push(['p-name', 'プラン名を入力してください。']);
    if (p.min && p.max && +p.min > +p.max) e.push(['p-people', '上限は下限以上にしてください。']);
    if (p.desc.trim().length < 100) e.push(['p-desc', p.desc.trim() ? 'ツアー・サービス内容は100文字以上で入力してください。（いま' + p.desc.trim().length + '文字）' : 'ツアー・サービス内容を入力してください。']);
    if (!p.dur || p.dur === '指定なし') e.push(['p-dur', '所要時間を選択してください。']);
    if (!p.unit) e.push(['p-unit', '価格単位を選択してください。']);
    if (!(+(p.prices[0] || {}).price >= 500)) e.push(['p-price', '先頭の販売価格は500円以上で入力してください。']);
    if (!p.note.trim()) e.push(['p-note', '料金補足を入力してください。']);
    return e;
  }
  function formErrors() {
    const e = {};
    if (!d.area) e.area = 'エリアを選択してください。';
    if (!d.cat2) e.cat = 'カテゴリを選択してください。';
    if (!d.type) e.type = 'タイプを選択してください。';
    if (!d.name.trim()) e.name = 'ツアー・サービス名を入力してください。';
    if (!d.photos.length) e.photos = '商品画像をアップロードしてください。';
    const bad = d.plans.map((p, i) => planErrors(p).length ? 'プラン' + (i + 1) + (i ? '' : '（基本プラン）') : '').filter(Boolean);
    if (bad.length) e.plans = bad.join('・') + 'に、正しく入力されていない項目があります。';
    const days = d.cancel.map((c) => +c.days);
    if (days.some((v, i) => i && v >= days[i - 1])) e.cancel = '下の段ほど、参加日に近い日数にしてください。';
    if (d.faq.some((f) => (f.q.trim() && !f.a.trim()) || (!f.q.trim() && f.a.trim()))) e.faq = '質問と回答は両方入力してください。';
    return e;
  }
  function validateForm(paint) {
    const e = formErrors();
    if (paint) $$('.sl-row', root).forEach((r) => { const k = r.dataset.row, msg = e[k] || ''; const b = $('.sl-err', r); r.classList.toggle('is-bad', !!msg); b.hidden = !msg; $('span', b).textContent = msg; });
    if (paint && e.plans !== undefined) redrawRow('plans', plansInput());
    return !Object.keys(e).length;
  }

  /* =========================================================
     プラン編集
     ========================================================= */
  function openPlan(i) { planIx = i; planBackup = JSON.stringify(d.plans[i]); drawPlan(); window.scrollTo(0, 0); }
  function drawPlan() {
    view = 'plan';
    const p = d.plans[planIx], first = p.prices[0] || {};
    const pr = +first.price || 0;
    A.setTitle('プラン' + (planIx + 1) + 'の編集');
    root.innerHTML = `<div class="sl sl--plan">
      <header class="sl-planhead"><button type="button" class="sl-back" data-pact="back" aria-label="変更せずに戻る">${svg('chevL', 24)}</button><h1>プラン${planIx + 1}${planIx ? '' : '（基本プラン）'}</h1></header>
      ${row('p-name', 'プラン名', true, '', 'プラン名は自由に決められます。最初のプランには「基本プラン」と入っていますが、そのままでも変えてもかまいません。2つめ以降は、内容に合わせてわかりやすい名前にしてください。', `<textarea data-p="name" maxlength="100" rows="2">${esc(p.name)}</textarea><p class="sl-cnt">残り${100 - p.name.length}文字</p>`)}
      ${row('p-people', '参加可能人数', true, '', '', `<div class="sl-people"><select data-p="min" aria-label="下限">${opts(Array.from({ length: 30 }, (_, i) => i + 1), p.min, '下限なし')}</select><span>〜</span><select data-p="max" aria-label="上限">${opts(Array.from({ length: 50 }, (_, i) => i + 1), p.max, '上限なし')}</select></div>`)}
      ${row('p-desc', 'ツアー・サービス内容', true, '', 'ツアー・サービスの内容を具体的に書いてください。「何ができるのか」「どんな体験なのか」がイメージしやすいと、お客様の安心につながります。<small>・どんな体験ができるか（概要）<br>・このプランならではの理由・魅力<br>・こんな方におすすめ<br>・訪れる場所・スポット<br>・移動の方法<br>・送迎のあり／なし<br>※100文字以上で入力してください。</small>', `<textarea data-p="desc" maxlength="3000" rows="12" placeholder="${esc(DESC_PH)}">${esc(p.desc)}</textarea><p class="sl-cnt${p.desc.length < 100 ? ' is-short' : ''}">${p.desc.length}文字（100文字以上）／残り${3000 - p.desc.length}文字</p>`)}
      ${row('p-points', 'おすすめポイント', false, '', 'ツアー・サービス内容だけでは伝えきれない魅力を、写真と一緒に伝えましょう。<small>※縦2：横3の横長がおすすめです<br>※ご自身が著作権を持つ写真だけ投稿できます</small>', p.points.map((pt, i) => `<div class="sl-point"><p class="sl-pt-no">POINT <b>${i + 1}</b>${i ? `<button type="button" class="sl-mini" data-del-point="${i}">消す</button>` : ''}</p>
          <div class="sl-drop is-sm">${pt.img ? `<img class="sl-ptimg" src="${pt.img}" alt="ポイント${i + 1}の写真">` : `<span class="sl-noimg">${svg('photo', 30)}</span>`}<label class="sl-btn sl-btn--line sl-up">${svg('camera', 18)}画像をアップロード<input type="file" accept="image/*" data-up="point${i}"></label></div>
          <textarea data-point="${i}" maxlength="500" rows="3" placeholder="ポイントの説明">${esc(pt.text)}</textarea><p class="sl-cnt">残り${500 - pt.text.length}文字</p></div>`).join('') + `<button type="button" class="sl-add" data-padd="point"${p.points.length >= MAX.points ? ' disabled' : ''}>追加（最大${MAX.points}）</button>`)}
      ${row('p-dur', '所要時間', true, '', '', `<select data-p="dur" aria-label="所要時間">${opts(DURS, p.dur)}</select>`)}
      ${row('p-unit', '価格単位', true, '', '', `<select data-p="unit" aria-label="価格単位">${opts(UNITS, p.unit, '（選択してください）')}</select>`)}
      ${row('p-price', '価格', true, '', '価格の項目を足すと、人数や条件ごとに価格を分けられます（例：大人／子ども、2名／4名）。<small>サイトには、基本プランのいちばん上の販売価格が表示されます。</small>', `<div class="sl-prices"><div class="sl-pr-h"><span>項目</span><span>販売価格（円）</span></div>
          ${p.prices.map((r, i) => `<div class="sl-pr"><input type="text" data-plabel="${i}" value="${esc(r.label)}" placeholder="${i ? '例：子ども（6〜11歳）' : '例：大人'}" aria-label="項目${i + 1}"><input type="number" data-pprice="${i}" value="${esc(r.price)}" placeholder="5000" min="0" step="100" aria-label="販売価格${i + 1}">${i ? `<button type="button" class="sl-minus" data-del-price="${i}" aria-label="この価格を消す">−</button>` : '<span class="sl-minus-sp"></span>'}</div>`).join('')}</div>
          <button type="button" class="sl-add" data-padd="price"${p.prices.length >= MAX.prices ? ' disabled' : ''}>追加（最大${MAX.prices}）</button>
          <div class="sl-ref"><p><b>参考</b> 1つめの項目が売れたときの金額</p><div><span>成約手数料（${FEE * 100}%・仮）</span><span>−${yen(Math.round(pr * FEE))}</span></div><div class="is-profit"><span>販売利益</span><span>${yen(pr - Math.round(pr * FEE))}</span></div></div>`)}
      ${row('p-course', 'モデルコース', false, '', 'お客様が当日の流れをイメージできるように、モデルコースを作りましょう。<small>※縦3：横4の写真がおすすめです</small>', `<ol class="sl-course">${p.course.map((c, i) => `<li><div class="sl-c-top"><select data-ctime="${i}" aria-label="時刻">${opts(TIMES, c.time)}</select><input type="text" data-ctitle="${i}" value="${esc(c.title)}" maxlength="30" placeholder="タイトル" aria-label="タイトル">${i ? `<button type="button" class="sl-minus" data-del-course="${i}" aria-label="この行程を消す">−</button>` : ''}</div>
          <textarea data-ctext="${i}" maxlength="300" rows="3" placeholder="詳細">${esc(c.text)}</textarea>
          <div class="sl-drop is-sm">${c.img ? `<img class="sl-ptimg" src="${c.img}" alt="行程${i + 1}の写真">` : `<span class="sl-noimg">${svg('photo', 26)}</span>`}<label class="sl-btn sl-btn--line sl-up">${svg('camera', 18)}画像をアップロード<input type="file" accept="image/*" data-up="course${i}"></label></div></li>`).join('')}</ol>
          <button type="button" class="sl-add" data-padd="course"${p.course.length >= MAX.course ? ' disabled' : ''}>追加（最大${MAX.course}）</button>`)}
      ${row('p-note', '料金補足', true, '', '', `<textarea data-p="note" maxlength="300" rows="7" placeholder="${esc(NOTE_PH)}">${esc(p.note)}</textarea><p class="sl-cnt">残り${300 - p.note.length}文字</p>`)}
      ${row('p-disclaimer', '免責事項', false, '', '', `<textarea data-p="disclaimer" maxlength="500" rows="4">${esc(p.disclaimer)}</textarea><p class="sl-cnt">残り${500 - p.disclaimer.length}文字</p>`)}
      ${row('p-memo', '備考', false, '', '', `<textarea data-p="memo" maxlength="500" rows="4">${esc(p.memo)}</textarea><p class="sl-cnt">残り${500 - p.memo.length}文字</p>`)}
      ${row('p-ask', '注文時の連絡事項', false, '', '予約のときにお客様に書いてほしい内容です。<small>ここに書いた内容は、そのまま予約フォームに表示されます。</small>', `<textarea data-p="ask" maxlength="500" rows="4" placeholder="例）宿泊先のホテル名をご記入ください。">${esc(p.ask)}</textarea><p class="sl-cnt">残り${500 - p.ask.length}文字</p>
          <label class="sl-askreq"><span>お客様の入力を必須にする</span><input type="checkbox" data-p="askReq"${p.askReq ? ' checked' : ''}></label>`)}
      <div class="sl-planfoot"><button type="button" class="sl-btn sl-btn--line" data-pact="apply">変更を適用して出品ページへ戻る</button></div>
    </div>`;
    if (showErr) paintPlan();
  }
  function paintPlan() {
    const e = planErrors(d.plans[planIx]), m = {}; e.forEach((x) => { m[x[0]] = x[1]; });
    $$('.sl-row', root).forEach((r) => { const msg = m[r.dataset.row] || ''; const b = $('.sl-err', r); r.classList.toggle('is-bad', !!msg); b.hidden = !msg; $('span', b).textContent = msg; });
  }
  function onPlanInput(e) {
    const t = e.target, p = d.plans[planIx];
    const set = (k, v) => { p[k] = v; };
    if (t.dataset.up) { if (e.type === 'change') upload(t, t.dataset.up); return; }
    if (t.dataset.p) { set(t.dataset.p, t.type === 'checkbox' ? t.checked : t.value); const c = t.nextElementSibling; if (c && c.classList.contains('sl-cnt')) { const mx = +t.getAttribute('maxlength'); c.textContent = t.dataset.p === 'desc' ? t.value.length + '文字（100文字以上）／残り' + (mx - t.value.length) + '文字' : '残り' + (mx - t.value.length) + '文字'; c.classList.toggle('is-short', t.dataset.p === 'desc' && t.value.length < 100); } }
    else if (t.dataset.point != null) { p.points[+t.dataset.point].text = t.value; t.nextElementSibling.textContent = '残り' + (500 - t.value.length) + '文字'; }
    else if (t.dataset.plabel != null) p.prices[+t.dataset.plabel].label = t.value;
    else if (t.dataset.pprice != null) { p.prices[+t.dataset.pprice].price = t.value; if (+t.dataset.pprice === 0) refreshRef(); }
    else if (t.dataset.ctime != null) p.course[+t.dataset.ctime].time = t.value;
    else if (t.dataset.ctitle != null) p.course[+t.dataset.ctitle].title = t.value;
    else if (t.dataset.ctext != null) p.course[+t.dataset.ctext].text = t.value;
    if (showErr) paintPlan();
  }
  function refreshRef() {
    const pr = +(d.plans[planIx].prices[0] || {}).price || 0, r = $('.sl-ref', root); if (!r) return;
    const v = $$('div span:last-child', r); v[0].textContent = '−' + yen(Math.round(pr * FEE)); v[1].textContent = yen(pr - Math.round(pr * FEE));
  }
  function onPlanClick(e, t) {
    const p = d.plans[planIx];
    if (t.dataset.pact === 'back') { d.plans[planIx] = JSON.parse(planBackup); drawForm(); scrollToRow('plans'); return; }
    if (t.dataset.pact === 'apply') { drawForm(); scrollToRow('plans'); A.toast('プランの変更を適用しました'); return; }
    const add = t.dataset.padd;
    if (add === 'point' && p.points.length < MAX.points) p.points.push({ img: '', text: '' });
    else if (add === 'price' && p.prices.length < MAX.prices) p.prices.push({ label: '', price: '' });
    else if (add === 'course' && p.course.length < MAX.course) { const last = p.course[p.course.length - 1]; const ix = TIMES.indexOf(last ? last.time : '9:00'); p.course.push({ time: TIMES[Math.min(TIMES.length - 1, ix + 4)], title: '', text: '', img: '' }); }
    else if (t.dataset.delPoint != null) p.points.splice(+t.dataset.delPoint, 1);
    else if (t.dataset.delPrice != null) p.prices.splice(+t.dataset.delPrice, 1);
    else if (t.dataset.delCourse != null) p.course.splice(+t.dataset.delCourse, 1);
    else return;
    const y = window.scrollY; drawPlan(); window.scrollTo(0, y);
  }
  function scrollToRow(k) { const r = $(`[data-row="${k}"]`, root); if (r) r.scrollIntoView({ block: 'start' }); }

  /* =========================================================
     確認画面
     ========================================================= */
  function drawConfirm() {
    view = 'confirm';
    A.setTitle('出品内容の確認');
    const a = toActivity(d, 'preview', ctx.partnerName), p0 = d.plans[0], pr = firstPrice();
    const dl = (k, v) => v ? `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>` : '';
    root.innerHTML = ctx.crumbs('出品内容の確認') + `<div class="sl">
      <h1 class="su-title">出品内容の確認</h1>
      <p class="sl-lead">この内容で審査に出します。審査が終わると、お客様向けのページに公開されます（見本では一覧の「審査OK（見本）」で公開）。</p>
      <div class="sl-confirm">
        <aside><p class="sl-hint">お客様に見える表示</p>
          <article class="hm-tc"><span class="hm-tc-pic"><img src="${esc(d.photos[0] || A.pic(a, 680, 360))}" alt=""><span class="hm-tc-partner"><span class="hm-ava" style="--t:#2f6f9f">${esc((ctx.partnerName || '？').slice(0, 1))}</span><span><b>${esc(ctx.partnerName)}</b><span class="hm-tc-star">新着</span></span></span></span>
            <div class="hm-tc-body"><p class="hm-tc-where"><span class="hm-flag">${d.pref === '日本' ? 'JPN' : 'ARE'}</span>${svg('pin', 16)}${esc(d.area)}${d.type !== 'タイプなし' ? `<span class="hm-badge">${esc(d.type)}</span>` : ''}</p>
              <h3><a>${esc(d.name)}</a></h3>
              <div class="hm-tc-foot"><span class="hm-tc-spec"><span>${svg('clock', 18)}<small>${esc(p0.dur)}</small></span><span>${svg('people', 18)}<small>${p0.min || p0.max ? (p0.min || 1) + '〜' + (p0.max || '') + '人' : '人数自由'}</small></span></span>
              <span class="hm-tc-price"><b>${yen(pr)}<small>/${esc((p0.unit || '').replace('1', '').replace('あたり', ''))}</small></b></span></div></div></article>
          ${d.photos.length > 1 ? `<div class="sl-thumbs">${d.photos.slice(1, 7).map((s) => `<img src="${s}" alt="">`).join('')}</div>` : ''}
        </aside>
        <dl class="sl-dl">
          ${dl('エリア', esc([d.country, d.pref, d.area].join(' › ')))}
          ${dl('カテゴリ', esc(d.cat1 + ' › ' + d.cat2))}
          ${dl('タイプ', esc(d.type))}
          ${dl('商品画像', d.photos.length + '枚')}
          ${dl('観光スポット', esc(d.spots.join('・')))}
          ${dl('タグ', esc(autoTags(d).join('・')))}
          ${dl('プラン', d.plans.map((p, i) => `<b>${esc(p.name)}</b>：${esc(p.dur)}／${p.min || p.max ? (p.min || 1) + '〜' + (p.max || '') + '人' : '人数自由'}／${p.prices.filter((r) => r.price).map((r) => esc(r.label || '料金') + ' ' + yen(r.price)).join('、')}（${esc(p.unit)}）${p.course.filter((c) => c.title).length ? '<br><small>モデルコース：' + p.course.filter((c) => c.title).map((c) => esc(c.time + ' ' + c.title)).join(' → ') + '</small>' : ''}`).join('<br>'))}
          ${dl('キャンセルポリシー', d.cancel.map((c) => dayLabel(+c.days) + 'まで ' + c.pct + '%').join('、') + '、それ以降 ' + d.after + '%')}
          ${dl('掲載期限', esc(d.until || '日付未定'))}
          ${dl('よくある質問', d.faq.filter((f) => f.q).map((f) => 'Q. ' + esc(f.q) + '<br>A. ' + esc(f.a)).join('<br>'))}
          ${dl('販売価格／販売利益', yen(pr) + ' ／ <b class="sl-green">' + yen(pr - Math.round(pr * FEE)) + '</b>（手数料' + FEE * 100 + '%・仮）')}
        </dl>
      </div>
      <label class="agree pt-agree"><input type="checkbox" id="slAgree">出品ガイドラインを確認し、内容に誤りがないことを確認しました（見本）</label><p class="err" id="slAgreeErr" role="alert"></p>
      <div class="sl-foot-btns sl-confirm-btns"><button type="button" class="sl-btn sl-btn--line" data-cact="back">修正する</button><button type="button" class="sl-btn sl-btn--fill" data-cact="submit">審査に出す</button></div>
    </div>`;
    window.scrollTo(0, 0);
  }
  function onConfirmClick(t) {
    if (t.dataset.cact === 'back') { drawForm(); return; }
    if (t.dataset.cact === 'submit') {
      const ok = $('#slAgree', root).checked; $('#slAgreeErr', root).textContent = ok ? '' : '確認のチェックが必要です';
      if (ok) ctx.store(d, '審査中');
    }
  }

  /* =========================================================
     サイト掲載用に変換
     ========================================================= */
  const catKey = (v) => { const c = CAT_TREE.filter((x) => x[0] === v.cat1)[0]; const s = c && c[1].filter((x) => x[0] === v.cat2)[0]; return s ? s[1] : 'tour'; };
  function autoTags(v) {
    const t = (v.tags || []).slice();
    if (t.length < MAX.tags && /ガイド|ツアー/.test(v.name || '') && v.type && v.type !== 'タイプなし') { const a = v.type === 'プライベート' ? '貸切' : '相乗り'; if (t.indexOf(a) < 0) t.push(a); }
    return t;
  }
  const SCENE = { desert: 'desert', snow: 'mountain', balloon: 'balloon', cruise: 'night', flyingdress: 'dress', photo: 'city', restaurant: 'city', spa: 'mountain', culture: 'city', business: 'tower', transfer: 'tower', ticket: 'tower', event: 'city', activity: 'mountain', tour: 'city' };
  function toActivity(v, id, partner) {
    const p = (v.plans || [])[0] || blankPlan(0);
    const price = +(p.prices[0] || {}).price || 0;
    const per = p.unit === '1人あたり' ? price : Math.round(price / Math.max(1, +p.max || 1));
    const tags = [].concat(v.type === 'プライベート' ? ['貸切'] : [], autoTags(v).filter((x) => x !== '貸切' && x !== '相乗り').slice(0, 3));
    const isHok = v.pref === '日本';
    const a = { id: id, title: v.name || '（タイトル未入力）', area: v.area || (isHok ? '小樽' : 'ダウンタウン'), cat: catKey(v), price: per, from: p.unit !== '1人あたり', rate: 4.5, count: 0,
      dur: DUR_H[p.dur] || 2, tags: tags, scene: SCENE[catKey(v)] || 'city', registered: true, partner: partner || '', created: new Date().toISOString().slice(0, 10) };
    if (isHok) a.place = 'JAPAN Hokkaido';
    if (v.photos && v.photos[0]) a.img = v.photos[0];
    return a;
  }
  function summary(v) {
    const p = (v.plans || [])[0] || {}, r = (p.prices || [])[0] || {};
    return { title: v.name || '（タイトル未入力）', area: v.area || '未選択', type: v.type || '', price: r.price ? yen(r.price) + (p.unit ? '/' + p.unit.replace('1', '').replace('あたり', '') : '') : '価格未入力', plans: (v.plans || []).length, photo: (v.photos || [])[0] || '' };
  }

  /* ---------- イベント（ページに1回だけ） ---------- */
  document.addEventListener('input', (e) => { if (root && root.contains(e.target) && view !== 'confirm') onInput(e); });
  document.addEventListener('change', (e) => { if (root && root.contains(e.target) && view !== 'confirm') onChange(e); });
  document.addEventListener('keydown', (e) => { if (root && root.contains(e.target) && view === 'form') onKey(e); });
  document.addEventListener('click', (e) => { if (root && root.contains(e.target) && ctx && ctx.active()) onClick(e); });
  // 画像の並べ替えは描き直すたびに付け直す
  const obs = new MutationObserver(() => { if (view === 'form' && $('#slPhotos', root || document) && !$('#slPhotos', root).dataset.dnd) { $('#slPhotos', root).dataset.dnd = '1'; bindDrag(); } });
  obs.observe(document.body, { childList: true, subtree: true });

  window.PartnerSell = { render: render, toActivity: toActivity, summary: summary };
})();
