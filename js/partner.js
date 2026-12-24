/* =========================================================
   パートナー（出品者）向けページ  partner.html
   案内 → #profile パートナー登録 → #new 出品 → #list 出品一覧
   見本のため送信はしません。このブラウザにだけ保存します。
   ========================================================= */
(function () {
  'use strict';

  const A = window.App, D = A.D;
  const $ = A.$, $$ = A.$$, esc = A.esc, svg = A.svg;
  const root = $('#partnerRoot');
  const KEY = 'luna.partner.v1', REG = 'luna.register.v1';
  const FEE = 0.1;   // 販売手数料（仮）

  const load = () => { try { const r = JSON.parse(localStorage.getItem(KEY) || '{}'); return { profile: r.profile || null, items: r.items || [] }; } catch (e) { return { profile: null, items: [] }; } };
  let db = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { A.toast('保存できませんでした（写真が大きすぎる可能性があります）'); return false; } };

  const AREAS = D.regions.map((r) => ({ label: r.label, areas: r.areas }));
  const LANGS = ['日本語', '英語', '中国語', 'アラビア語'];

  /* =========================================================
     案内
     ========================================================= */
  function renderLp() {
    A.setTitle('パートナー登録・ツアーの出品');
    const p = db.profile;
    root.innerHTML = `
    <section class="pt-hero">
      <img src="${esc(A.pic({ photo: 'hokkaido-otaru-canal-night', place: 'JAPAN Hokkaido', scene: 'lagoon' }, 1400, 700))}" alt="">
      <div class="hm-col">
        <h1>もっと満足度の高い旅体験へ。<br>日本人旅行者に選ばれる体験を、<br>ルナトラベルと一緒に。</h1>
        <p>登録・掲載は無料。旅行会社・ツアー会社の方も、個人のガイドの方もご利用いただけます。</p>
        ${cta(p)}
      </div>
    </section>
    <div class="hm-col hm-body">
      ${p ? `<div class="notice">${svg('user', 18)}<div><b>${esc(p.name)}</b> としてパートナー登録済みです（このブラウザ）。<a href="#list">出品一覧へ</a></div></div>` : ''}
      <section class="hm-sec">
        <h2 class="hm-h2"><small>北海道・ドバイで</small>ルナトラベルのパートナーになる</h2>
        <p class="hm-lead hm-left">ルナトラベルでは、北海道とドバイの旅をより満足度の高いものにするため、ツアーやアクティビティ、現地サービスを提供していただけるパートナーを募集しています。日本語対応のガイドはもちろん、相乗りツアーを運営する旅行会社、送迎・撮影・視察アレンジの事業者など、さまざまな形でご参加いただけます。</p>
      </section>

      <section class="hm-sec">
        <h2 class="hm-h2">こんな方におすすめ</h2>
        <ul class="pt-for">
          <li>${svg('tour', 28)}<b>相乗りツアー・<br>アクティビティ運営者</b></li>
          <li>${svg('corporate', 28)}<b>個人・法人問わず<br>出品できます</b></li>
          <li>${svg('spark', 28)}<b>販路を広げたい<br>現地の事業者</b></li>
          <li>${svg('mail', 28)}<b>現地在住・<br>日本語対応のガイド</b></li>
        </ul>
      </section>

      <section class="hm-sec">
        <h2 class="hm-h2">さまざまなツアー・サービスに対応</h2>
        <div class="pt-kinds">${['ガイド・体験', '予約・手配代行', '空港送迎・専用車', '事前サポート', 'チケット手配', 'ビジネス視察', 'ロケーションフォト', 'イベント'].map((t) => `<span>${esc(t)}</span>`).join('')}</div>
        <ul class="pt-list">
          <li>相乗りツアー（市内観光・郊外観光・自然や文化の体験など）</li>
          <li>プライベートツアー・オーダーメイドツアー</li>
          <li>アクティビティ（デザートサファリ・スキー・気球・クルーズなど）</li>
          <li>空港送迎・チャーター・現地サポート</li>
          <li>テーマのある体験（グルメ・ショッピング・撮影・ローカル体験など）</li>
        </ul>
        <p class="hm-note">※ すでに販売しているプランはもちろん、新しい企画のご相談もお受けします。</p>
      </section>

      <section class="hm-sec">
        <h2 class="hm-h2">ルナトラベルの特徴</h2>
        <ul class="hm-about">
          <li><span class="hm-ico">${svg('people', 26)}</span>北海道・ドバイに関心のある<br>日本人旅行者・法人に届く</li>
          <li><span class="hm-ico">${svg('ticket', 26)}</span>初期費用0円、<br>販売手数料は売れたときだけ</li>
          <li><span class="hm-ico">${svg('globe', 26)}</span>海外口座・国内口座<br>どちらにも送金できます（予定）</li>
          <li><span class="hm-ico">${svg('check', 26)}</span>掲載前の審査と、<br>販売・運営のサポート</li>
        </ul>
      </section>

      <section class="hm-sec">
        <h2 class="hm-h2">掲載までの流れ</h2>
        <ol class="pt-steps">
          <li><b>お客様登録</b><span>はじめに、ルナトラベルのお客様登録（無料）を行ってください。すでに登録済みの方はそのままご利用いただけます。</span><a href="signup.html#new">お客様登録へ</a></li>
          <li><b>パートナー登録</b><span>プロフィールを設定し、出品の準備をします。自己紹介や写真をしっかり載せると、旅行者からの信頼につながります。<br>※安全な取引のため、本人確認書類の提出をお願いしています。法人の場合は登記簿謄本などで確認します。</span><a href="#profile">パートナー登録へ</a></li>
          <li><b>出品・掲載スタート</b><span>得意なジャンルや知識を活かしたプランを出品しましょう。内容はできるだけ具体的に書いてください。事務局の審査が終わると公開されます。</span><a href="#new">出品フォームへ</a></li>
        </ol>
      </section>

      <section class="hm-sec">
        <h2 class="hm-h2">よくある質問</h2>
        <dl class="hm-faq">
          <div><dt>旅行者とはどのように連絡を取りますか？</dt><dd>原則としてルナトラベルのメッセージ機能でやり取りします。<br>※やり取りの内容がほかの利用者に公開されることはありません。</dd></div>
          <div><dt>どのようなプランを出品すればいいかわかりません。</dt><dd>ご自身が体験したことがある、または同じくらいの知識がある内容なら出品できます。お困りのときは事務局にご相談ください。</dd></div>
          <div><dt>手数料はいくらですか？</dt><dd>見本では、販売額の${FEE * 100}%（一律）としています。正式な料率は契約時にご案内します。</dd></div>
          <div><dt>どのように宣伝されますか？</dt><dd>ルナトラベルのサイト・メールマガジン・SNSのほか、法人のお客様への視察提案でもご紹介します。</dd></div>
        </dl>
      </section>
      <div class="pt-ctawrap">${cta(p)}</div>
    </div>`;
  }
  const cta = (p) => p
    ? '<a class="hm-btn hm-btn--fill" href="#new">ツアー・サービスを出品する</a>'
    : '<a class="hm-btn hm-btn--fill" href="#profile">ルナトラベルに掲載する（パートナー登録）</a>';

  /* =========================================================
     パートナー登録
     ========================================================= */
  function renderProfile() {
    A.setTitle('パートナー登録');
    const p = db.profile || { kind: 'corp', areas: [], langs: ['日本語'] };
    root.innerHTML = crumbs('パートナー登録') + `<div class="pt-narrow"><h1 class="su-title">パートナー登録</h1>
      <form class="panel" id="profForm" novalidate>${demoNote()}
        <div class="field"><span class="label">登録の種類<span class="req">必須</span></span>
          <div class="pt-seg">${[['corp', '法人（旅行会社・事業者）'], ['person', '個人（ガイドなど）']].map((k) => `<label><input type="radio" name="kind" value="${k[0]}"${p.kind === k[0] ? ' checked' : ''}><span>${k[1]}</span></label>`).join('')}</div></div>
        ${field('pf-name', '表示名（パートナー名）', p.name, '例：日本信達株式会社／小樽ガイド 山田', true, '旅行者に表示される名前です')}
        ${field('pf-rep', '担当者名', p.rep, '例：山田 太郎', true)}
        ${field('pf-mail', 'メールアドレス', p.mail, 'partner@example.com', true, '', 'email')}
        ${field('pf-tel', '電話番号', p.tel, '+81 134-00-0000', false, '', 'tel')}
        <div class="field" data-req="areas"><span class="label">活動エリア<span class="req">必須</span></span>
          ${AREAS.map((r) => `<p class="pt-sub">${esc(r.label)}</p><div class="pt-chips">${r.areas.map((a) => chk('areas', a, p.areas.indexOf(a) >= 0)).join('')}</div>`).join('')}
          <p class="err" role="alert"></p></div>
        <div class="field"><span class="label">対応できる言語</span><div class="pt-chips">${LANGS.map((l) => chk('langs', l, p.langs.indexOf(l) >= 0)).join('')}</div></div>
        <div class="field"><label for="pf-intro">自己紹介<span class="req">必須</span></label>
          <textarea id="pf-intro" required maxlength="400" placeholder="拠点・経験年数・得意なジャンル・旅行者へのひとことなど">${esc(p.intro || '')}</textarea><p class="pt-count"><span>0</span>/400</p><p class="err" role="alert"></p></div>
        <div class="field"><span class="label">本人確認書類<span class="req">必須</span></span>
          <div class="pt-id"><select id="pf-doc"><option value="">選んでください</option>${['登記簿謄本（法人）', '旅行業登録票（法人）', 'パスポート', 'エミレーツID', '運転免許証'].map((d) => `<option${p.doc === d ? ' selected' : ''}>${d}</option>`).join('')}</select>
          <label class="hm-btn hm-btn--line pt-file">ファイルを選ぶ<input type="file" accept="image/*,.pdf" id="pf-file"></label></div>
          <p class="su-hint">見本のため、ファイルは読み込まず名前だけ表示します。</p><p class="pt-filename" id="pfFileName">${esc(p.file || '')}</p><p class="err" role="alert"></p></div>
        <label class="agree pt-agree"><input type="checkbox" id="pf-agree"${p.name ? ' checked' : ''}>パートナー規約と、出品ガイドラインに同意します（見本）</label><p class="err" id="pfAgreeErr" role="alert"></p>
        <button type="submit" class="hm-btn hm-btn--fill">${db.profile ? '登録内容を保存する' : 'パートナー登録する'}</button>
      </form></div>`;
    const intro = $('#pf-intro'), cnt = $('.pt-count span');
    const upd = () => { cnt.textContent = intro.value.length; }; upd(); intro.addEventListener('input', upd);
    $('#pf-file').addEventListener('change', (e) => { const f = e.target.files[0]; $('#pfFileName').textContent = f ? '選択中：' + f.name : ''; });
    $('#profForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.currentTarget;
      let ok = checkReq(f);
      const areas = $$('input[name=areas]:checked', f).map((i) => i.value);
      mark($('[data-req=areas]', f), areas.length ? '' : '1つ以上選んでください'); if (!areas.length) ok = false;
      const doc = $('#pf-doc').value, file = ($('#pfFileName').textContent || '').replace('選択中：', '');
      mark($('#pf-doc').closest('.field'), doc && file ? '' : '書類の種類とファイルを選んでください'); if (!(doc && file)) ok = false;
      const ag = $('#pf-agree').checked; $('#pfAgreeErr').textContent = ag ? '' : '同意が必要です'; if (!ag) ok = false;
      if (!ok) { const er = $('.is-error, #pfAgreeErr:not(:empty)', f); if (er) er.scrollIntoView({ block: 'center', behavior: A.reduceMotion ? 'auto' : 'smooth' }); return; }
      db.profile = {
        kind: $('input[name=kind]:checked', f).value, name: $('#pf-name').value.trim(), rep: $('#pf-rep').value.trim(), mail: $('#pf-mail').value.trim(), tel: $('#pf-tel').value.trim(),
        areas: areas, langs: $$('input[name=langs]:checked', f).map((i) => i.value), intro: intro.value.trim(), doc: doc, file: file, status: '確認中', created: (db.profile && db.profile.created) || new Date().toISOString().slice(0, 10)
      };
      if (!save()) return;
      A.toast('パートナー登録を受け付けました（本人確認は見本では自動で完了扱い）');
      location.hash = '#new';
    });
  }

  /* =========================================================
     出品フォーム（中身は js/sell.js）
     ========================================================= */
  function renderNew() {
    A.setTitle('ツアー・サービスを出品する');
    if (!db.profile) {
      root.innerHTML = crumbs('出品') + `<div class="pt-narrow"><h1 class="su-title">ツアー・サービスを出品する</h1><section class="panel pt-empty"><p>出品するには、先にパートナー登録が必要です。</p><a class="hm-btn hm-btn--fill" href="#profile">パートナー登録へ</a></section></div>`;
      return;
    }
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    const id = q.get('id');
    const item = db.items.filter((x) => x.id === id)[0] || null;
    window.PartnerSell.render(root, {
      item: item, items: db.items, partnerName: db.profile.name, crumbs: crumbs, demoNote: demoNote,
      active: () => location.hash.indexOf('#new') === 0,
      store: (draft, status) => store(draft, status, item)
    });
  }
  function store(draft, status, old) {
    if (status === '下書き' && !draft.name.trim()) { A.toast('下書きにもツアー・サービス名が必要です'); const n = $('#f-name'); if (n) { n.focus(); n.scrollIntoView({ block: 'center' }); } return; }
    const item = Object.assign({}, JSON.parse(JSON.stringify(draft)), { id: old ? old.id : 'p' + Date.now().toString(36), status: status, updated: new Date().toISOString().slice(0, 10) });
    if (old) db.items = db.items.map((x) => (x.id === old.id ? item : x)); else db.items.unshift(item);
    if (old && old.status === '掲載中') unpublish(old.id);   // 掲載中を直したら、もう一度審査
    if (!save()) return;
    A.toast(status === '下書き' ? '下書きを保存しました' : '審査に出しました。結果はメールでお知らせします（見本）');
    location.hash = '#list';
  }
  const toActivity = (it, id) => window.PartnerSell.toActivity(it, id, db.profile ? db.profile.name : '');

  /* =========================================================
     出品一覧
     ========================================================= */
  const sm = (it) => window.PartnerSell.summary(it);
  function renderList() {
    A.setTitle('出品一覧');
    if (!db.profile) { location.hash = '#profile'; return; }
    const st = (s) => ({ '下書き': 'is-draft', '審査中': 'is-wait', '掲載中': 'is-live' }[s] || '');
    root.innerHTML = crumbs('出品一覧') + `<div class="pt-wide"><div class="pt-listhead"><h1 class="su-title">出品一覧</h1><a class="hm-btn hm-btn--fill" href="#new">${svg('plus', 18)}新しく出品する</a></div>
      <div class="notice">${svg('info', 18)}<div><b>${esc(db.profile.name)}</b>（${db.profile.kind === 'corp' ? '法人' : '個人'}）｜活動エリア：${esc(db.profile.areas.join('・'))}　<a href="#profile">登録内容を変える</a><br>
      見本では「審査OK（見本）」を押すと掲載中になり、お客様向けの一覧・詳細ページに表示されます（このブラウザだけ）。</div></div>
      ${db.items.length ? `<ul class="pt-items">${db.items.map((it) => `<li>
          <img src="${esc(sm(it).photo || A.pic(toActivity(it, it.id), 240, 160))}" alt="">
          <div class="pt-it-body"><span class="pt-st ${st(it.status)}">${esc(it.status)}</span><b>${esc(sm(it).title)}</b>
            <small>${esc(sm(it).area)}｜${esc(sm(it).type)}｜${esc(sm(it).price)}｜プラン${sm(it).plans}件｜更新 ${esc(it.updated || '')}</small></div>
          <div class="pt-it-act">
            <a class="btn-outline" href="#new?id=${esc(it.id)}">編集</a>
            ${it.status === '審査中' ? `<button type="button" class="btn-primary" data-approve="${esc(it.id)}">審査OK（見本）</button>` : ''}
            ${it.status === '掲載中' ? `<a class="btn-primary" href="${A.url.detail(it.id)}">ページを見る</a><button type="button" class="link-btn" data-stop="${esc(it.id)}">掲載を止める</button>` : ''}
            <button type="button" class="link-btn pt-del" data-del="${esc(it.id)}">削除</button>
          </div></li>`).join('')}</ul>`
        : `<section class="panel pt-empty"><p>まだ出品したプランはありません。</p><a class="hm-btn hm-btn--fill" href="#new">はじめての出品をする</a></section>`}
      </div>`;
  }

  function publish(id) {
    const it = db.items.filter((x) => x.id === id)[0]; if (!it) return;
    try {
      const r = JSON.parse(localStorage.getItem(REG) || '{}'); r.events = (r.events || []).filter((e) => e.id !== id);
      r.events.unshift(toActivity(it, id)); localStorage.setItem(REG, JSON.stringify(r));
    } catch (e) { A.toast('掲載できませんでした（保存容量が足りない可能性があります）'); return; }
    it.status = '掲載中'; save(); A.toast('掲載中になりました。お客様向けのページに表示されます'); renderList();
  }
  function unpublish(id) {
    try { const r = JSON.parse(localStorage.getItem(REG) || '{}'); r.events = (r.events || []).filter((e) => e.id !== id); localStorage.setItem(REG, JSON.stringify(r)); } catch (e) { /* なし */ }
  }
  root.addEventListener('click', (e) => {
    const ap = e.target.closest('[data-approve]'); if (ap) { publish(ap.dataset.approve); return; }
    const sp = e.target.closest('[data-stop]'); if (sp) { unpublish(sp.dataset.stop); db.items.forEach((x) => { if (x.id === sp.dataset.stop) x.status = '審査中'; }); save(); A.toast('掲載を止めました'); renderList(); return; }
    const dl = e.target.closest('[data-del]');
    if (dl) {
      if (!dl.classList.contains('is-sure')) { dl.classList.add('is-sure'); dl.textContent = '本当に削除'; setTimeout(() => { if (dl.isConnected) { dl.classList.remove('is-sure'); dl.textContent = '削除'; } }, 4000); return; }
      unpublish(dl.dataset.del); db.items = db.items.filter((x) => x.id !== dl.dataset.del); save(); A.toast('削除しました'); renderList();
    }
  });

  /* ---------- 部品 ---------- */
  function crumbs(here) { return `<nav class="crumbs pt-crumbs" aria-label="現在地"><a href="home.html">トップ</a> › <a href="partner.html">パートナー</a> › <span>${esc(here)}</span></nav>`; }
  function demoNote() { return `<div class="notice">${svg('info', 18)}<div>画面の見本です。入力した内容は送信されず、このブラウザの中にだけ保存します。</div></div>`; }
  function field(id, label, val, ph, req, hint, type, max) {
    return `<div class="field"><label for="${id}">${esc(label)}${req ? '<span class="req">必須</span>' : '<span class="su-opt">任意</span>'}</label>` +
      `<input type="${type || 'text'}" id="${id}" value="${esc(val || '')}" placeholder="${esc(ph)}"${max ? ` maxlength="${max}"` : ''}${req ? ' required' : ''}>` +
      '<p class="err" role="alert"></p>' + (hint ? `<p class="su-hint">${esc(hint)}</p>` : '') + '</div>';
  }
  function area(id, label, val, ph, req, max) {
    return `<div class="field"><label for="${id}">${esc(label)}${req ? '<span class="req">必須</span>' : '<span class="su-opt">任意</span>'}</label>` +
      `<textarea id="${id}" placeholder="${esc(ph)}"${max ? ` maxlength="${max}"` : ''}${req ? ' required' : ''}>${esc(val || '')}</textarea><p class="err" role="alert"></p></div>`;
  }
  const chk = (name, v, on, label) => `<label class="pt-chip"><input type="checkbox" name="${name}" value="${esc(v)}"${on ? ' checked' : ''}><span>${esc(label || v)}</span></label>`;
  function mark(box, msg) { if (!box) return; box.classList.toggle('is-error', !!msg); const p = $('.err', box); if (p) p.textContent = msg; }
  function checkReq(form) {
    let ok = true;
    $$('[required]', form).forEach((i) => {
      const v = (i.value || '').trim();
      let msg = v ? '' : (i.tagName === 'SELECT' ? '選んでください' : '入力してください');
      if (!msg && i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'メールアドレスの形式で入力してください';
      mark(i.closest('.field'), msg); if (msg) ok = false;
    });
    return ok;
  }
  const clearErr = (e) => { const f = e.target.closest('.field.is-error'); if (f && e.target.value) mark(f, ''); };
  root.addEventListener('input', clearErr);
  root.addEventListener('change', clearErr);

  function go() {
    db = load();
    const h = location.hash.replace('#', '').split('?')[0];
    if (h === 'profile') renderProfile(); else if (h === 'new') renderNew(); else if (h === 'list') renderList(); else renderLp();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', go);
  go();
})();
