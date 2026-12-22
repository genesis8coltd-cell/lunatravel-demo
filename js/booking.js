/*
 * 予約ページ
 * 詳細ページから ?id=&plan=&date=&adult=&child=&start= を受け取り、入力 → 確認 → お支払い → 完了 と進みます。
 *
 * ■ お支払い（Stripe を想定）
 *   カード情報はこのサイトでは受け取りません。確認画面のボタンで Stripe の支払いページ（Stripe Checkout）へ移動し、
 *   支払いが終わるとこのページに戻って完了画面を出します。
 *     1) 確認画面のボタン → サーバー（server-sample/server.js が見本）へ予約内容を送る
 *     2) サーバーが金額を計算し直して Stripe の支払いページを作り、その URL を返す
 *     3) お客様が Stripe のページで支払う → booking.html?…&session_id=… に戻る（やめたときは &canceled=1）
 *   サーバーの URL は booking.html の <body data-pay-endpoint="…"> に書きます。
 *   空のあいだはサンプル動作で、どこにも送信せずに完了画面を出します。
 */
(function () {
  'use strict';

  const A = window.App, C = A.C;
  const $ = A.$, $$ = A.$$, esc = A.esc, url = A.url, svg = A.svg, yen = A.yen;
  const root = $('#bookRoot');
  const p = A.params();
  const a = C.get(p.id);
  const d = a ? C.detail(a) : null;
  const plan = d ? d.plans[+p.plan || 0] : null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const dateOk = A.validYmd(p.date) && A.parseYmd(p.date) >= today && (!a || !a.days || a.days.indexOf(A.parseYmd(p.date).getDay()) >= 0);

  A.setTitle('ご予約');

  const PAY_ENDPOINT = document.body.dataset.payEndpoint || '';   // Stripe の支払いページを作るサーバーの URL
  const LIVE = !!PAY_ENDPOINT;                                     // false のあいだはサンプル動作
  const DRAFT = 'bookingDraft';                                    // 支払いページから戻ったときに入力内容を戻すための一時保存

  if (!a || !plan || !dateOk) {
    $('#steps').hidden = true;
    root.innerHTML = '<div class="empty" style="border:1px solid var(--line);margin:40px 0"><h2>予約内容を確認できませんでした</h2>' +
      '<p>お手数ですが、アクティビティの詳細ページからプランと参加日を選び直してください。</p>' +
      `<a href="${a ? url.detail(a.id) : url.top}" class="btn-primary">${a ? '詳細ページへ戻る' : 'トップページへ'}</a></div>`;
    return;
  }

  A.setContext({ area: a.area, tab: C.tabOf[a.cat] });
  const single = d.units.length === 1;
  const counts = { adult: Math.max(1, Math.min(20, +p.adult || 1)), child: single ? 0 : Math.max(0, Math.min(20, +p.child || 0)) };
  const start = d.starts.indexOf(p.start) >= 0 ? p.start : (d.starts[0] || '');
  const lines = plan.prices.filter((pr) => counts[pr.key] > 0).map((pr) => ({ label: pr.label, n: counts[pr.key], price: pr.price }));
  const total = lines.reduce((s, l) => s + l.n * l.price, 0);
  const backUrl = url.detail(a.id) + '&plan=' + plan.index + '#plans';

  const FIELDS = [
    { name: 'last', label: '姓（ローマ字）', type: 'text', ph: 'YAMADA', auto: 'family-name', req: true, test: (v) => /^[A-Za-z][A-Za-z '\-]*$/.test(v), msg: '半角ローマ字で入力してください' },
    { name: 'first', label: '名（ローマ字）', type: 'text', ph: 'TARO', auto: 'given-name', req: true, test: (v) => /^[A-Za-z][A-Za-z '\-]*$/.test(v), msg: '半角ローマ字で入力してください' },
    { name: 'email', label: 'メールアドレス', type: 'email', ph: 'example@example.com', auto: 'email', req: true, test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: 'メールアドレスの形式で入力してください' },
    { name: 'tel', label: '当日連絡のつく電話番号', type: 'tel', ph: '09012345678', auto: 'tel', req: true, test: (v) => v.replace(/[^\d]/g, '').length >= 8 && /^[\d+\-() ]+$/.test(v), msg: '数字で入力してください' },
    { name: 'stay', label: '滞在先（ホテル名など）', type: 'text', ph: '', auto: 'off', req: false },
    { name: 'note', label: 'ご要望・連絡事項', type: 'textarea', ph: 'アレルギーや送迎のご希望などがあればご記入ください', req: false }
  ];
  const values = {};
  FIELDS.forEach((f) => { values[f.name] = ''; });
  /* お客様登録の情報があれば、お名前・メール・電話を自動で入れる */
  const mem = A.member && A.member();
  if (mem) { values.last = mem.last || ''; values.first = mem.first || ''; values.email = mem.email || ''; values.tel = mem.tel || ''; }
  const meal = String(p.meal || '').slice(0, 60);
  if (meal) values.note = '自由時間に立ち寄りたいお店：' + meal;
  let agreed = false;

  function setStep(n) {
    $$('#steps li').forEach((li, i) => {
      li.classList.toggle('is-done', i < n);
      li.classList.toggle('is-on', i === n);
      if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }

  function summaryHtml() {
    return '<aside class="book-side"><div class="panel summary"><h2>ご予約内容</h2>' +
      `<img src="${A.pic(a, 640, 360)}" alt=""><h3>${esc(a.title)}</h3><ul class="sum-list">` +
      `<li><span>プラン</span>${esc(plan.name)}</li>` +
      `<li><span>${single ? '利用日' : '参加日'}</span>${esc(A.fmtDate(p.date, true))}</li>` +
      (start ? `<li><span>開始時間</span>${esc(start)}</li>` : '') +
      (meal ? `<li><span>立ち寄るお店</span>${esc(meal)}</li>` : '') +
      lines.map((l) => `<li><span>${esc(l.label)}</span>${yen(l.price)} × ${l.n}</li>`).join('') +
      `</ul><div class="sum-total"><span>合計</span><b>${yen(total)}</b></div></div></aside>`;
  }
  const notice = LIVE ? '' : `<div class="notice">${svg('info', 18)}<div>これは画面の流れを確認するためのサンプルです。入力した内容は送信・保存されず、実際の予約や決済は行われません。</div></div>`;
  const canceledNote = `<div class="notice">${svg('info', 18)}<div>お支払いは完了していません。内容をご確認のうえ、もう一度お進みください。</div></div>`;
  let canceled = false;

  function fieldHtml(f) {
    const id = 'f-' + f.name;
    const input = f.type === 'textarea'
      ? `<textarea id="${id}" name="${f.name}" placeholder="${esc(f.ph)}">${esc(values[f.name])}</textarea>`
      : `<input type="${f.type}" id="${id}" name="${f.name}" value="${esc(values[f.name])}" placeholder="${esc(f.ph)}" autocomplete="${f.auto}"${f.req ? ' required aria-required="true"' : ''} aria-describedby="${id}-err">`;
    return `<div class="field" data-field="${f.name}"><label for="${id}">${esc(f.label)}${f.req ? '<span class="req">必須</span>' : ''}</label>${input}` +
      (f.req ? `<p class="err" id="${id}-err" role="alert"></p>` : '') + '</div>';
  }

  /* ---------- ステップ1：入力 ---------- */
  function renderForm() {
    setStep(0);
    const by = {};
    FIELDS.forEach((f) => { by[f.name] = fieldHtml(f); });
    root.innerHTML = '<div class="book-grid"><form id="bookForm" novalidate>' + notice + (canceled ? canceledNote : '') +
      '<div class="panel"><h2>代表者の情報</h2>' +
      `<div class="field-row">${by.last}${by.first}</div>${by.email}${by.tel}${by.stay}</div>` +
      `<div class="panel"><h2>ご要望</h2>${by.note}</div>` +
      `<div class="panel"><div class="field" data-field="agree" style="margin:0"><label class="agree"><input type="checkbox" id="f-agree"${agreed ? ' checked' : ''}>` +
      '<span>利用規約・キャンセルポリシーを確認し、同意します<span class="req">必須</span></span></label><p class="err" role="alert"></p></div></div>' +
      `<div class="book-actions"><a href="${backUrl}" class="link-btn">プランの選択に戻る</a>` +
      '<button type="submit" class="btn-primary btn-book">確認画面へ進む</button></div></form>' + summaryHtml() + '</div>';

    const form = $('#bookForm');
    form.addEventListener('input', (e) => { const w = e.target.closest('.field'); if (w) w.classList.remove('is-error'); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      FIELDS.forEach((f) => {
        const el = form.elements[f.name], v = el.value.trim();
        values[f.name] = v;
        if (!f.req) return;
        const msg = !v ? '入力してください' : (f.test && !f.test(v) ? f.msg : '');
        const wrap = $(`[data-field="${f.name}"]`, form);
        wrap.classList.toggle('is-error', !!msg);
        $('.err', wrap).textContent = msg;
        if (msg && !firstBad) firstBad = el;
      });
      agreed = $('#f-agree').checked;
      const aw = $('[data-field="agree"]', form);
      aw.classList.toggle('is-error', !agreed);
      $('.err', aw).textContent = agreed ? '' : '同意のチェックを入れてください';
      if (!agreed && !firstBad) firstBad = $('#f-agree');
      if (firstBad) { firstBad.focus(); return; }
      renderConfirm();
    });
  }

  /* ---------- ステップ2：確認 ---------- */
  function renderConfirm() {
    setStep(1);
    const rows = [
      ['お名前', values.last.toUpperCase() + ' ' + values.first.toUpperCase()],
      ['メールアドレス', values.email],
      ['電話番号', values.tel],
      ['滞在先', values.stay || '（未入力）'],
      ['ご要望', values.note || '（なし）']
    ];
    root.innerHTML = '<div class="book-grid"><div>' + notice +
      `<div class="panel"><h2>入力内容の確認</h2><dl class="confirm-list">${rows.map((r) => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl></div>` +
      '<div class="panel"><h2>お支払い方法</h2><p class="pay-method">クレジットカード・デビットカード</p>' +
      '<p class="pay-note">「お支払いへ進む」を押すと、決済サービス Stripe の支払いページに移動します。カード情報は Stripe のページで入力していただき、当サイトでは受け取り・保存をしません。</p>' +
      `<p class="pay-total">お支払い金額<b>${yen(total)}</b></p><p class="pay-err" id="payErr" role="alert"></p></div>` +
      '<div class="book-actions"><button type="button" class="link-btn" id="backBtn">入力内容を修正する</button>' +
      `<button type="button" class="btn-primary btn-book" id="submitBtn">${PAY_LABEL}</button></div></div>` + summaryHtml() + '</div>';
    $('#backBtn').addEventListener('click', renderForm);
    $('#submitBtn').addEventListener('click', submit);
  }

  /* ---------- ステップ3：お支払い（Stripe の支払いページへ移動） ---------- */
  const PAY_LABEL = LIVE ? 'お支払いへ進む' : 'お支払いへ進む（サンプル）';
  async function submit() {
    if (!LIVE) { renderDone(); return; }                         // サンプル動作：何も送らず完了画面へ
    const btn = $('#submitBtn'), err = $('#payErr');
    btn.disabled = true;
    btn.textContent = '支払いページへ移動しています…';
    err.textContent = '';
    try {
      try { sessionStorage.setItem(DRAFT, JSON.stringify(values)); } catch (e) { /* 保存できなくても先へ進む */ }
      /* 金額は送りません。サーバーが id・プラン・人数から計算し直します（画面側の金額を書き換えられても影響しないように） */
      const res = await fetch(PAY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: a.id, plan: plan.index, date: p.date, start: start, adult: counts.adult, child: counts.child, customer: values })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !/^https?:\/\//.test(data.url || '')) throw new Error(data.error || 'no url');
      setStep(2);
      location.href = data.url;                                  // Stripe の支払いページへ
    } catch (e) {
      btn.disabled = false;
      btn.textContent = PAY_LABEL;
      err.textContent = '支払いページを開けませんでした。時間をおいて、もう一度お試しください。';
    }
  }

  /* ---------- ステップ4：完了 ---------- */
  /* Stripe から戻ったとき（session_id 付き）に表示します。予約の確定そのものは、サーバーが Stripe からの通知（Webhook）を受けて行います。 */
  function renderDone(sessionId) {
    setStep(3);
    $$('#steps li').forEach((li) => li.classList.add('is-done'));
    try { sessionStorage.removeItem(DRAFT); } catch (e) { /* 何もしない */ }
    const no = 'S' + String(Date.now()).slice(-8);
    root.innerHTML = `<div class="done"><div class="done-mark">${svg('check', 34)}</div><h2>ご予約ありがとうございます</h2>` +
      (sessionId
        ? '<p>お支払いの手続きが完了しました。ご予約の確定は、ご登録のメールアドレスにお送りする確認メールでお知らせします。</p>'
        : '<p>画面の流れを確認するためのサンプルのため、実際の予約・決済・確認メールの送信は行われていません。</p>' +
          `<p class="done-no">予約番号（サンプル）<b>${no}</b></p>`) +
      `<p>${esc(a.title)}<br>${esc(plan.name)}／${esc(A.fmtDate(p.date, true))}${start ? ' ' + esc(start) + '〜' : ''}／合計 ${yen(total)}</p>` +
      `<p><a href="${url.list({ area: a.area })}" class="btn-primary">${esc(a.area)}のアクティビティをもっと見る</a></p>` +
      `<p style="margin-top:16px"><a href="${url.top}">トップページへ戻る</a></p></div>`;
  }

  if (LIVE && p.session_id) {
    renderDone(p.session_id);                                    // Stripe での支払いを終えて戻ってきた
  } else {
    if (LIVE && p.canceled) {                                    // 支払いをやめて戻ってきた：入力内容を戻す
      canceled = true;
      try {
        const saved = JSON.parse(sessionStorage.getItem(DRAFT) || '{}');
        FIELDS.forEach((f) => { if (typeof saved[f.name] === 'string') values[f.name] = saved[f.name]; });
      } catch (e) { /* 戻せなくても入力し直せる */ }
    }
    renderForm();
  }
})();
