/*
 * ログイン・お客様登録ページ
 *
 * ■ 参考にした流れ（他社の旅行予約サイトの登録ページを分析）
 *   1) 入口で「会員の方」「はじめての方」「ゲスト（予約番号で確認）」の3つに分ける
 *   2) 登録前に、会員になると何ができるか（メリット）を短く見せる
 *   3) 外部IDでの登録ボタン → その下にメール登録フォーム
 *   4) 入力は最小限（メール・パスワード・生年月日など）。ニックネームは空なら自動で付ける
 *   5) 規約への同意とお知らせの受け取りを、登録ボタンのすぐ上に置く
 * ■ ルナトラベルで変えたところ
 *   - 「個人」「法人」を最初に選べる（法人は会社名・部署を追加。視察・社員旅行の見積もり窓口につながる）
 *   - お名前はパスポートと同じローマ字で受け取り、予約フォームに自動で入る
 *   - 性別は任意（「回答しない」あり）。お知らせの受け取りは、はじめはオフ
 *   - 規約への同意は、チェックを付けてもらう形（ボタンを押しただけで同意とみなさない）
 *   - 興味のある地域（JAPAN Hokkaido／ドバイ）を選ぶと、その地域のお知らせだけ届く想定
 *
 * ■ 見本の動き
 *   入力内容は送信しません。パスワードは保存しません。お名前・メールなどはこのブラウザの中だけに保存します（KEY）。
 */
(function () {
  'use strict';

  const A = window.App;
  const $ = A.$, $$ = A.$$, esc = A.esc, svg = A.svg;
  const root = $('#signupRoot');
  const KEY = 'luna.member.v1';

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const save = (m) => { try { localStorage.setItem(KEY, JSON.stringify(m)); return true; } catch (e) { return false; } };

  const PERKS = [
    ['mail', '予約前に日本語で相談', '現地スタッフにメッセージで質問できます。行程の相談もお気軽に。'],
    ['calendar', '予約の確認・変更がかんたん', '予約の一覧から、日程の変更やキャンセルの手続きができます。'],
    ['key', '次回から入力いらず', 'お名前（ローマ字）や連絡先が予約フォームに自動で入ります。'],
    ['heart', '保存リストをどの端末でも', 'スマホで保存したツアーを、パソコンでも見られます。'],
    ['corporate', '法人のお客様は見積もりも', '視察・社員旅行の見積もりや請求書払いの相談ができます。']
  ];
  const AREAS = ['JAPAN Hokkaido', 'ドバイ'];
  const COUNTRIES = ['日本', 'アラブ首長国連邦', 'その他の国・地域'];

  /* ---------- 入口（1列：同意 → 会員 → はじめて → ゲスト） ---------- */
  const NEWS = 'luna.news.v1';
  function renderHub() {
    A.setTitle('ログイン・お客様登録');
    const m = load();
    let news = false; try { news = localStorage.getItem(NEWS) === '1'; } catch (e) { /* なし */ }
    root.innerHTML = '<div class="su-entry">' +
      '<h1 class="sr-only">ログイン・お客様登録</h1>' +
      (m ? `<div class="notice su-me">${svg('user', 18)}<div><b>${esc(m.nick)}</b> さんとして、このブラウザに登録されています。` +
        ' <button type="button" class="link-btn" data-act="logout">登録情報を消す</button></div></div>' : '') +
      '<div class="su-consent"><p>ルナトラベルのお客様IDで、ツアーの予約・相談・保存リストをご利用いただけます。' +
      'お客様登録またはログインをもって、ルナトラベルの<a href="#">利用規約</a>・<a href="#">プライバシーポリシー</a>に同意したものとみなします。</p>' +
      `<label class="su-news"><span>ルナトラベルからお知らせを受け取る</span><input type="checkbox" id="hubNews"${news ? ' checked' : ''}></label></div>` +

      '<section class="su-sec"><h2>会員の方</h2>' +
      '<a class="su-big su-big--line" href="#login">ルナトラベルIDでログイン</a></section>' +

      '<section class="su-sec"><h2>はじめてご利用の方</h2>' +
      '<p class="su-lead">ツアーのご予約・ご相談には、無料のお客様登録が必要です。<br>個人・法人どちらでも登録できます。</p>' +
      '<a class="su-big su-big--fill" href="#new">お客様登録する</a>' +
      '<div class="su-why"><h3>旅の準備がスムーズに</h3><ul>' +
      PERKS.slice(0, 3).map((p) => `<li><span class="su-chk" aria-hidden="true"></span>${esc(p[1])}。${esc(p[2].split('。')[0])}</li>`).join('') +
      '</ul></div></section>' +

      '<section class="su-sec"><h2>ゲスト利用の方</h2>' +
      '<p class="su-lead">ゲストログインには、<br>「予約番号」が必要です。</p>' +
      '<a class="su-big su-big--line" href="#guest">ゲストログイン</a></section>' +
      '</div>';
    $('#hubNews').addEventListener('change', (e) => {
      try { localStorage.setItem(NEWS, e.target.checked ? '1' : '0'); } catch (er) { /* なし */ }
      A.toast(e.target.checked ? 'お知らせを受け取る設定にしました' : 'お知らせを受け取らない設定にしました');
    });
  }

  /* ---------- ゲストログイン ---------- */
  function renderGuest() {
    A.setTitle('ゲストログイン');
    root.innerHTML = crumbs('ゲストログイン') + '<div class="su-narrow"><h1 class="su-title">ゲストログイン</h1>' +
      '<section class="panel"><form id="guestForm" novalidate>' + demoNote() +
      '<p class="su-hint" style="margin-top:0">予約完了メールに書かれた「予約番号」と、予約時のメールアドレスを入力してください。</p>' +
      field('g-no', '予約番号', 'text', 'LT-123456', '', true) +
      field('g-mail', 'メールアドレス', 'email', 'example@example.com', 'email', true) +
      '<button type="submit" class="btn-primary su-btn">予約を確認する</button>' +
      '<p class="su-links"><a href="#login">会員の方はこちら</a><a href="#new">はじめての方（お客様登録）</a></p></form></section></div>';
    $('#guestForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!check($('#guestForm'))) return;
      A.toast('見本のため、予約の確認画面はありません');
    });
  }

  /* ---------- ログイン ---------- */
  function renderLogin() {
    A.setTitle('ログイン');
    root.innerHTML = crumbs('ログイン') + '<div class="su-narrow"><h1 class="su-title">ログイン</h1>' +
      '<section class="panel"><form id="loginForm" novalidate>' + demoNote() +
      field('l-mail', 'メールアドレス', 'email', 'example@example.com', 'email', true) +
      pwField('l-pass', 'パスワード', 'current-password') +
      '<button type="submit" class="btn-primary su-btn">ログインする</button>' +
      '<p class="su-links"><a href="#">パスワードを忘れた方</a><a href="#new">はじめての方（お客様登録）</a></p></form></section></div>';
    $('#loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = $('#loginForm');
      if (!check(f)) return;
      const m = load();
      if (m && m.email.toLowerCase() === $('#l-mail').value.trim().toLowerCase()) {
        m.loggedIn = true; save(m);
        A.toast(m.nick + ' さん、おかえりなさい');
        setTimeout(() => { location.href = 'index.html'; }, 900);
      } else {
        setErr($('#l-mail'), 'このメールアドレスは登録されていません（見本では、このブラウザで登録したメールだけ使えます）');
      }
    });
  }

  /* ---------- お客様登録フォーム ---------- */
  function renderNew() {
    A.setTitle('お客様登録');
    const y = new Date().getFullYear();
    const years = []; for (let i = y - 15; i >= y - 100; i--) years.push(i);
    const opts = (arr, ph) => `<option value="">${ph}</option>` + arr.map((v) => `<option value="${v}">${v}</option>`).join('');
    const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

    root.innerHTML = crumbs('お客様登録') + '<div class="su-narrow"><h1 class="su-title">お客様登録<small>無料</small></h1>' +
      '<ol class="steps su-steps" aria-label="登録の流れ"><li class="is-on" aria-current="step">情報の入力</li><li>登録完了</li></ol>' +
      '<form id="newForm" class="panel" novalidate>' + demoNote() +

      '<fieldset class="su-set"><legend>ご利用の形</legend><div class="su-seg" role="radiogroup">' +
      '<label><input type="radio" name="kind" value="person" checked><span>個人のお客様<small>旅行・体験の予約</small></span></label>' +
      '<label><input type="radio" name="kind" value="corp"><span>法人のお客様<small>視察・社員旅行・まとめ買い</small></span></label></div></fieldset>' +

      '<div class="su-ext"><p>ほかのサービスのアカウントで登録（準備中）</p><div>' +
      ['LINE', 'Google', 'Apple'].map((s) => `<button type="button" class="btn-outline" data-ext="${s}">${s}で登録</button>`).join('') +
      '</div><span class="su-or">または、メールアドレスで登録</span></div>' +

      '<div id="corpBox" hidden><h2 class="su-h">会社の情報</h2>' +
      field('n-company', '会社名', 'text', '株式会社〇〇', 'organization', true) +
      '<div class="field-row">' + field('n-dept', '部署名', 'text', '営業部', 'organization-title', false) + field('n-role', '役職', 'text', '', 'off', false) + '</div></div>' +

      '<h2 class="su-h">ログインの情報</h2>' +
      field('n-mail', 'メールアドレス', 'email', 'example@example.com', 'email', true, '登録の確認や予約のご案内をお送りします') +
      pwField('n-pass', 'パスワード', 'new-password', true) +

      '<h2 class="su-h">お客様の情報</h2>' +
      '<div class="field-row">' + field('n-last', '姓（ローマ字）', 'text', 'YAMADA', 'family-name', true) + field('n-first', '名（ローマ字）', 'text', 'HANAKO', 'given-name', true) + '</div>' +
      '<p class="su-hint su-hint-top">パスポートと同じつづりで入力してください。予約のときに自動で入ります。</p>' +
      field('n-nick', 'ニックネーム', 'text', '空欄なら自動で付けます', 'nickname', false, '体験談に表示されます。あとから変えられます') +
      `<div class="field" data-field="birth"><span class="label" id="birthL">生年月日<span class="req">必須</span></span><div class="su-birth" role="group" aria-labelledby="birthL">` +
      `<select id="n-by" aria-label="年">${opts(years, '年')}</select><select id="n-bm" aria-label="月">${opts(range(1, 12), '月')}</select><select id="n-bd" aria-label="日">${opts(range(1, 31), '日')}</select></div>` +
      '<p class="err" role="alert"></p><p class="su-hint">18歳未満の方は、保護者の方の同意のうえでご登録ください。</p></div>' +
      '<fieldset class="field su-set"><legend class="label">性別<span class="su-opt">任意</span></legend><div class="su-radios">' +
      ['女性', '男性', '回答しない'].map((g, i) => `<label><input type="radio" name="gender" value="${g}"${i === 2 ? ' checked' : ''}>${g}</label>`).join('') + '</div></fieldset>' +
      '<div class="field-row">' +
      `<div class="field"><label for="n-country">お住まいの国・地域</label><select id="n-country" class="su-select">${COUNTRIES.map((c) => `<option>${c}</option>`).join('')}</select></div>` +
      field('n-tel', '電話番号', 'tel', '09012345678', 'tel', false, '当日の連絡用です') + '</div>' +

      '<fieldset class="field su-set"><legend class="label">お知らせを受け取りたい地域<span class="su-opt">任意</span></legend><div class="su-chips">' +
      AREAS.map((a) => `<label class="su-chip"><input type="checkbox" name="areas" value="${esc(a)}"><span>${esc(a)}</span></label>`).join('') + '</div></fieldset>' +

      '<div class="su-agree">' +
      '<label class="agree"><input type="checkbox" id="n-news"' + (localStorage.getItem('luna.news.v1') === '1' ? ' checked' : '') + '>新しいツアーやキャンペーンのお知らせをメールで受け取る</label>' +
      '<div class="field" data-field="terms"><label class="agree"><input type="checkbox" id="n-terms"><span><a href="#">利用規約</a>と<a href="#">プライバシーポリシー</a>に同意する<span class="req">必須</span></span></label><p class="err" role="alert"></p></div>' +
      '</div>' +
      '<button type="submit" class="btn-primary su-btn su-submit">登録する</button>' +
      '<p class="su-links"><a href="#login">すでに登録済みの方（ログイン）</a></p>' +
      '</form></div>';

    const form = $('#newForm');
    const corpBox = $('#corpBox');
    form.addEventListener('change', (e) => {
      if (e.target.name === 'kind') {
        corpBox.hidden = e.target.value !== 'corp';
        $('#n-company').toggleAttribute('required', !corpBox.hidden);
      }
    });
    $$('[data-ext]', form).forEach((b) => b.addEventListener('click', () => A.toast(b.dataset.ext + 'での登録は準備中です。メールアドレスでご登録ください')));
    bindPw(form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = check(form);
      const by = $('#n-by').value, bm = $('#n-bm').value, bd = $('#n-bd').value;
      const birthBox = $('[data-field="birth"]', form);
      const dt = new Date(+by, +bm - 1, +bd);
      if (!by || !bm || !bd) { mark(birthBox, '年・月・日を選んでください'); ok = false; }
      else if (dt.getMonth() !== +bm - 1) { mark(birthBox, 'この日付はありません'); ok = false; }
      else mark(birthBox, '');
      const terms = $('[data-field="terms"]', form);
      if (!$('#n-terms').checked) { mark(terms, '利用規約とプライバシーポリシーへの同意が必要です'); ok = false; } else mark(terms, '');
      if (!ok) { const first = $('.is-error', form); if (first) { first.scrollIntoView({ block: 'center', behavior: A.reduceMotion ? 'auto' : 'smooth' }); const i = $('input,select', first); if (i) i.focus({ preventScroll: true }); } return; }

      const corp = form.kind.value === 'corp';
      const last = $('#n-last').value.trim().toUpperCase(), first = $('#n-first').value.trim().toUpperCase();
      const m = {
        kind: corp ? 'corp' : 'person',
        email: $('#n-mail').value.trim(),
        last: last, first: first,
        nick: $('#n-nick').value.trim() || ('旅人' + String(Math.floor(1000 + Math.random() * 9000))),
        birth: [by, String(bm).padStart(2, '0'), String(bd).padStart(2, '0')].join('-'),
        gender: form.gender.value,
        country: $('#n-country').value,
        tel: $('#n-tel').value.trim(),
        areas: $$('input[name="areas"]:checked', form).map((x) => x.value),
        news: $('#n-news').checked,
        company: corp ? $('#n-company').value.trim() : '', dept: corp ? $('#n-dept').value.trim() : '', role: corp ? $('#n-role').value.trim() : '',
        createdAt: new Date().toISOString(),
        loggedIn: true
      };
      save(m);
      renderDone(m);
    });
  }

  /* ---------- 登録完了 ---------- */
  function renderDone(m) {
    A.setTitle('登録が完了しました');
    /* ヘッダーとメニューのあいさつを更新し、再読み込みしても入力画面に戻らないようにする */
    const ub = $('#userBtn'); if (ub && ub.lastChild) ub.lastChild.textContent = 'ようこそ、' + m.nick + 'さん';
    const dh = $('.drawer-head strong'); if (dh) dh.textContent = 'ようこそ、' + m.nick + 'さん';
    try { history.replaceState(null, '', 'signup.html'); } catch (e) { /* なし */ }
    root.innerHTML = '<div class="su-narrow"><ol class="steps su-steps" aria-label="登録の流れ"><li class="is-done">情報の入力</li><li class="is-on" aria-current="step">登録完了</li></ol>' +
      `<section class="panel su-done"><span class="su-done-ico">${svg('check', 34)}</span><h1>${esc(m.nick)} さん、ようこそ</h1>` +
      `<p>お客様登録が完了しました。<br><b>${esc(m.email)}</b> に確認メールをお送りする想定です（見本のため送信していません）。</p>` +
      '<dl class="confirm-list">' +
      [['ご利用の形', m.kind === 'corp' ? '法人のお客様' : '個人のお客様'], m.kind === 'corp' ? ['会社名', [m.company, m.dept].filter(Boolean).join('　')] : null,
        ['お名前', m.last + ' ' + m.first], ['ニックネーム', m.nick], ['お知らせ', m.news ? '受け取る' + (m.areas.length ? '（' + m.areas.join('・') + '）' : '') : '受け取らない']]
        .filter(Boolean).map((r) => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('') + '</dl>' +
      '<div class="su-done-actions"><a class="btn-primary su-btn" href="index.html">ツアーを探す</a>' +
      (m.kind === 'corp' ? '<a class="btn-outline su-btn" href="corporate.html">法人のお見積もりへ</a>' : '<a class="btn-outline su-btn" href="wishlist.html">保存リストを見る</a>') + '</div></section></div>';
    window.scrollTo(0, 0);
  }

  /* ---------- 部品 ---------- */
  function crumbs(here) { return `<nav class="crumbs su-crumbs" aria-label="現在地"><a href="index.html">トップ</a> › <a href="signup.html">ログイン・お客様登録</a> › <span>${esc(here)}</span></nav>`; }
  function demoNote() { return `<div class="notice">${svg('info', 18)}<div>画面の見本です。入力した内容は送信されず、パスワードはどこにも保存しません。</div></div>`; }
  function field(id, label, type, ph, auto, req, hint) {
    return `<div class="field" data-field="${id}"><label for="${id}">${esc(label)}${req ? '<span class="req">必須</span>' : '<span class="su-opt">任意</span>'}</label>` +
      `<input type="${type}" id="${id}" placeholder="${esc(ph)}" autocomplete="${auto || 'off'}"${req ? ' required aria-required="true"' : ''}>` +
      '<p class="err" role="alert"></p>' + (hint ? `<p class="su-hint">${esc(hint)}</p>` : '') + '</div>';
  }
  function pwField(id, label, auto, rules) {
    return `<div class="field" data-field="${id}"><label for="${id}">${esc(label)}<span class="req">必須</span></label>` +
      `<div class="su-pw"><input type="password" id="${id}" autocomplete="${auto}" required aria-required="true" data-pw="${rules ? 'new' : 'cur'}">` +
      `<button type="button" class="su-eye" data-eye="${id}" aria-pressed="false">表示</button></div><p class="err" role="alert"></p>` +
      (rules ? '<ul class="su-rules" aria-live="polite"><li data-r="len">8文字以上</li><li data-r="alpha">英字を含む</li><li data-r="num">数字を含む</li></ul>' : '') + '</div>';
  }
  const pwRules = (v) => ({ len: v.length >= 8, alpha: /[A-Za-z]/.test(v), num: /\d/.test(v) });
  function bindPw(scope) {
    const inp = $('[data-pw="new"]', scope);
    if (!inp) return;
    inp.addEventListener('input', () => { const r = pwRules(inp.value); $$('.su-rules li', scope).forEach((li) => li.classList.toggle('is-ok', r[li.dataset.r])); });
  }
  root.addEventListener('click', (e) => {
    const eye = e.target.closest('[data-eye]');
    if (eye) { const i = $('#' + eye.dataset.eye); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; eye.textContent = show ? '隠す' : '表示'; eye.setAttribute('aria-pressed', String(show)); return; }
    if (e.target.closest('[data-act="logout"]')) { try { localStorage.removeItem(KEY); } catch (er) { /* なし */ } A.toast('このブラウザの登録情報を消しました'); renderHub(); }
  });

  function mark(box, msg) { box.classList.toggle('is-error', !!msg); const p = $('.err', box); if (p) p.textContent = msg; }
  function setErr(inp, msg) { mark(inp.closest('.field'), msg); }
  function check(form) {
    let ok = true;
    $$('input[required]', form).forEach((i) => {
      if (i.closest('[hidden]')) { mark(i.closest('.field'), ''); return; }
      const v = i.value.trim();
      let msg = '';
      if (!v) msg = '入力してください';
      else if (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'メールアドレスの形式で入力してください';
      else if (i.dataset.pw === 'new') { const r = pwRules(i.value); if (!(r.len && r.alpha && r.num)) msg = '8文字以上で、英字と数字を両方含めてください'; }
      else if (/^n-(last|first)$/.test(i.id) && !/^[A-Za-z][A-Za-z '\-]*$/.test(v)) msg = '半角ローマ字で入力してください';
      mark(i.closest('.field'), msg);
      if (msg) ok = false;
    });
    const tel = $('#n-tel', form);
    if (tel && tel.value.trim()) { const bad = !/^[\d+\-() ]+$/.test(tel.value) || tel.value.replace(/\D/g, '').length < 8; mark(tel.closest('.field'), bad ? '数字で入力してください' : ''); if (bad) ok = false; }
    return ok;
  }
  root.addEventListener('input', (e) => { const f = e.target.closest('.field.is-error'); if (f && e.target.matches('input')) mark(f, ''); });

  function go() {
    const h = location.hash.replace('#', '');
    if (h === 'new') renderNew(); else if (h === 'login') renderLogin(); else if (h === 'guest') renderGuest(); else renderHub();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', go);
  go();
})();
