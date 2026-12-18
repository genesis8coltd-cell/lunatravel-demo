/*
 * 法人のお客様向けページ
 * 文章は corporate.html に、3つのサービスの見出しは data.js の business にあります。
 * お問い合わせフォームは画面の見本で、入力内容は画面の中だけで扱い、送信も保存もしません。
 */
(function () {
  'use strict';

  const A = window.App, D = A.D;
  const $ = A.$, $$ = A.$$, esc = A.esc, svg = A.svg;
  const root = $('#contactRoot');

  A.setTitle('法人のお客様へ');

  /* ---------- 3つのサービスの見出しカード ---------- */
  const ICONS = { realestate: 'key', research: 'research', trip: 'people' };
  $('#svcNav').innerHTML = D.business.map((b) =>
    `<a href="#${esc(b.key)}" class="lp-card"><span class="lp-ico">${svg(ICONS[b.key] || 'corporate', 24)}</span>` +
    `<h3>${esc(b.title)}</h3><p>${esc(b.text)}</p><span class="biz-more">くわしく見る${svg('chevD', 14)}</span></a>`).join('');

  /* ---------- お問い合わせフォーム（見本） ---------- */
  const SERVICES = D.business.map((b) => b.title).concat(['その他']);
  const PLACES = ['ドバイ', 'アブダビなど近郊', '未定'];
  const SIZES = ['未定', '1〜4名', '5〜9名', '10〜19名', '20〜49名', '50名以上'];
  const FIELDS = [
    { name: 'company', label: '会社名・団体名', type: 'text', ph: '例）株式会社サンプル', auto: 'organization', req: true },
    { name: 'person', label: 'ご担当者名', type: 'text', ph: '例）山田 太郎', auto: 'name', req: true },
    { name: 'email', label: 'メールアドレス', type: 'email', ph: 'example@example.com', auto: 'email', req: true, test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: 'メールアドレスの形式で入力してください' },
    { name: 'tel', label: '電話番号', type: 'tel', ph: '0312345678', auto: 'tel', req: false, test: (v) => v.replace(/[^\d]/g, '').length >= 8 && /^[\d+\-() ]+$/.test(v), msg: '数字で入力してください' },
    { name: 'when', label: 'ご希望の時期・日数', type: 'text', ph: '例）来年3月ごろ、5日間', auto: 'off', req: false },
    { name: 'note', label: 'ご相談の内容', type: 'textarea', ph: '目的、訪問したい先、ご予算の目安など', req: false }
  ];
  const values = { size: SIZES[0] };
  FIELDS.forEach((f) => { values[f.name] = ''; });
  const picked = { services: [], places: [] };
  let agreed = false;

  const notice = `<div class="notice">${svg('info', 18)}<div>このフォームは画面の見本です。入力した内容は送信・保存されず、実際のお問い合わせにはなりません。</div></div>`;

  function fieldHtml(f) {
    const id = 'c-' + f.name;
    const input = f.type === 'textarea'
      ? `<textarea id="${id}" name="${f.name}" placeholder="${esc(f.ph)}">${esc(values[f.name])}</textarea>`
      : `<input type="${f.type}" id="${id}" name="${f.name}" value="${esc(values[f.name])}" placeholder="${esc(f.ph)}" autocomplete="${f.auto}"${f.req ? ' required aria-required="true"' : ''} aria-describedby="${id}-err">`;
    return `<div class="field" data-field="${f.name}"><label for="${id}">${esc(f.label)}${f.req ? '<span class="req">必須</span>' : ''}</label>${input}` +
      `<p class="err" id="${id}-err" role="alert"></p></div>`;
  }
  /* チェックで選ぶ項目（サービス・渡航先） */
  function groupHtml(name, label, options, req) {
    return `<div class="field" data-field="${name}" role="group" aria-labelledby="g-${name}"><span class="label" id="g-${name}">${esc(label)}${req ? '<span class="req">必須</span>' : '<small style="margin-left:6px;font-weight:400;color:var(--muted)">複数選べます</small>'}</span>` +
      `<div class="cond-opts">${options.map((o) => `<label class="opt"><input type="checkbox" name="${name}" value="${esc(o)}"${picked[name].indexOf(o) >= 0 ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>` +
      '<p class="err" role="alert"></p></div>';
  }

  function setError(wrap, msg) {
    wrap.classList.toggle('is-error', !!msg);
    const err = $('.err', wrap);
    if (err) err.textContent = msg || '';
  }

  function renderForm() {
    const by = {};
    FIELDS.forEach((f) => { by[f.name] = fieldHtml(f); });
    const size = '<div class="field" data-field="size"><label for="c-size">人数の目安</label>' +
      `<select id="c-size" name="size">${SIZES.map((s) => `<option${s === values.size ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></div>`;

    root.innerHTML = notice + '<form id="contactForm" novalidate>' +
      `<div class="panel"><h2>ご連絡先</h2><div class="field-row">${by.company}${by.person}</div><div class="field-row">${by.email}${by.tel}</div></div>` +
      '<div class="panel"><h2>ご相談の内容</h2>' + groupHtml('services', 'ご希望のサービス', SERVICES, true) + groupHtml('places', '渡航先', PLACES, false) +
      `<div class="field-row">${size}${by.when}</div>${by.note}</div>` +
      `<div class="panel"><div class="field" data-field="agree" style="margin:0"><label class="agree"><input type="checkbox" id="c-agree"${agreed ? ' checked' : ''}>` +
      '<span>個人情報の取り扱いについて確認し、同意します<span class="req">必須</span></span></label><p class="err" role="alert"></p></div></div>' +
      '<div class="contact-actions"><button type="submit" class="btn-primary">この内容で相談する（サンプル）</button></div></form>';

    const form = $('#contactForm');
    const clear = (e) => { const w = e.target.closest('.field'); if (w) w.classList.remove('is-error'); };
    form.addEventListener('input', clear);
    form.addEventListener('change', clear);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      const bad = (el) => { if (!firstBad) firstBad = el; };

      FIELDS.forEach((f) => {
        const el = form.elements[f.name], v = el.value.trim();
        values[f.name] = v;
        const msg = !v ? (f.req ? '入力してください' : '') : (f.test && !f.test(v) ? f.msg : '');
        setError($(`[data-field="${f.name}"]`, form), msg);
        if (msg) bad(el);
      });
      values.size = form.elements.size.value;
      ['services', 'places'].forEach((name) => { picked[name] = $$(`input[name="${name}"]:checked`, form).map((el) => el.value); });
      setError($('[data-field="services"]', form), picked.services.length ? '' : '1つ以上選んでください');
      if (!picked.services.length) bad($('input[name="services"]', form));
      agreed = $('#c-agree').checked;
      setError($('[data-field="agree"]', form), agreed ? '' : '同意のチェックを入れてください');
      if (!agreed) bad($('#c-agree'));

      if (firstBad) { firstBad.focus(); return; }
      submit();
    });
  }

  /* 本番では、ここでメール送信やフォームサービスへ送ります。サンプルでは何も送らず、完了の表示に切り替えるだけです。 */
  function submit() {
    const rows = [
      ['会社名・団体名', values.company], ['ご担当者名', values.person], ['メールアドレス', values.email], ['電話番号', values.tel || '（未入力）'],
      ['ご希望のサービス', picked.services.join('、')], ['渡航先', picked.places.join('、') || '（未選択）'],
      ['人数の目安', values.size], ['ご希望の時期・日数', values.when || '（未入力）'], ['ご相談の内容', values.note || '（未入力）']
    ];
    try {                                                        /* デモ用の顧客管理画面（crm.html）へ渡す。このブラウザの中だけ */
      const box = JSON.parse(localStorage.getItem('crm.inbox') || '[]');
      box.push({ type: 'deal', company: values.company, person: values.person, email: values.email, tel: values.tel,
        services: picked.services.slice(), places: picked.places.slice(), size: values.size, when: values.when, note: values.note });
      localStorage.setItem('crm.inbox', JSON.stringify(box.slice(-50)));
    } catch (e) { /* 保存できなくても完了表示は出す */ }
    root.innerHTML = `<div class="panel"><div class="done"><div class="done-mark">${svg('check', 34)}</div><h2>入力内容を確認しました（サンプル）</h2>` +
      (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? '<p>このフォームは画面の見本のため、入力した内容は外部には送信されません（デモ用の<a href="crm.html#deals">顧客管理画面</a>に、このブラウザの中だけで届きます）。</p>' : '<p>このフォームは画面の見本のため、入力した内容は外部には送信されません。</p>') +
      `<dl class="confirm-list">${rows.map((r) => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>` +
      '<p><button type="button" class="btn-outline" id="againBtn">入力画面に戻る</button></p></div></div>';
    $('#againBtn').addEventListener('click', renderForm);
    $('#contact').scrollIntoView({ behavior: A.smooth, block: 'start' });
  }

  /* サービスを選んだ状態にする（各サービスの「相談する」ボタン、#realestate などの付いた URL から） */
  function pick(title) {
    if (SERVICES.indexOf(title) < 0 || picked.services.indexOf(title) >= 0) return;
    picked.services.push(title);
    const box = $$('input[name="services"]', root).filter((el) => el.value === title)[0];
    if (box) { box.checked = true; box.closest('.field').classList.remove('is-error'); }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ask]');
    if (b) pick(b.dataset.ask);
  });

  renderForm();
  A.initFaq($('#faqList'));

  /* #realestate などが付いた URL で開いたとき：そのサービスを選んでおき、その位置へ移動 */
  if (location.hash.length > 1) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) {
      if (t.dataset.svc) pick(t.dataset.svc);
      t.scrollIntoView();
    }
  }
})();
