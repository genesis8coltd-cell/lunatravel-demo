/*
 * ビザのページ
 *  - ?c= が無いとき：行き先の国の一覧（カードから各国の案内へ）
 *  - ?c=uae など：その国のビザの種類・料金・申請の流れ・必要書類・注意事項・よくある質問・相談フォーム
 * 内容は data.js の visas にあります。相談フォームは見本で、送信も保存もしません。
 */
(function () {
  'use strict';

  const A = window.App, D = A.D;
  const $ = A.$, esc = A.esc, svg = A.svg, pic = A.pic, yen = A.yen;
  const root = $('#visaRoot');
  const VISAS = D.visas || [];
  const minPrice = (v) => Math.min.apply(null, v.types.map((x) => x[4]));
  const v = VISAS.filter((x) => x.key === A.params().c)[0];

  A.setContext({ tab: 'visa' });

  const STEPS = [
    ['お申し込み', '行き先・種類を選び、フォームからお申し込みください。'],
    ['書類のご提出', 'パスポートの写しや写真など、必要な書類をメールでお送りいただきます。'],
    ['申請・書類の作成', '内容を確認し、当社が申請または書類の作成を進めます。'],
    ['お受け取り', 'ビザ（または作成した書類）をメールでお届けします。']
  ];
  const faqHtml = (list, id) => list.map((f, i) =>
    `<div class="faq-item"><button type="button" class="faq-q" aria-expanded="${i === 0}" aria-controls="${id}-${i}"><span>${esc(f[0])}</span>${svg('chevD', 18)}</button>` +
    `<div class="faq-a" id="${id}-${i}"${i === 0 ? '' : ' hidden'}><span>${esc(f[1])}</span></div></div>`).join('');
  const flowHtml = `<ol class="flow flow-4">${STEPS.map((s) => `<li><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></li>`).join('')}</ol>`;
  const sampleNote = '<p class="lp-note">※ 料金・日数・条件は仮のサンプルです。ビザの要否や条件は国籍や時期によって変わります。</p>';

  /* ---------- 一覧 ---------- */
  function renderList() {
    A.setTitle('ビザ申請サポート');
    root.innerHTML =
      `<section class="lp-hero" aria-labelledby="lpTitle"><div class="lp-hero-img" style="background-image:url('${pic(VISAS[0] || {}, 900, 560)}')" role="img" aria-label="ドバイの街並み"></div>` +
      `<div class="container"><div class="lp-hero-text"><p class="lp-kicker">VISA</p><h1 class="lp-title" id="lpTitle">ビザ申請を、<br>まとめておまかせ</h1>` +
      `<p class="lp-lead">ドバイ（UAE）へのビザ申請の代行と、海外のお客様が北海道を訪れるための書類づくりをお手伝いします。ツアーや視察と一緒に手配できます。</p>` +
      `<ul class="lp-tags"><li>${svg('check', 14)}オンラインで申し込み</li><li>${svg('check', 14)}日本語で相談</li><li>${svg('check', 14)}ツアーと同時に手配</li></ul></div></div></section>` +
      `<section class="lp-sec" aria-labelledby="t-dest"><div class="container"><div class="lp-head"><span class="lp-en">DESTINATION</span><h2 id="t-dest">行き先からビザを選ぶ</h2><p>行き先を選ぶと、ビザの種類・料金・必要な書類を確認できます。</p></div>` +
      `<div class="visa-grid">${VISAS.map((x) =>
        `<a class="visa-card" href="visa.html?c=${esc(x.key)}"><span class="visa-img"><img src="${pic(x, 640, 400)}" alt="" loading="lazy"><span class="visa-kicker">${esc(x.kicker)}</span></span>` +
        `<span class="visa-body"><b>${esc(x.short)}</b><small>${esc(x.name)}</small><span class="visa-price"><small>料金</small>${yen(minPrice(x))}<small>〜</small></span></span></a>`).join('')}` +
      `<a class="visa-card visa-other" href="corporate.html#contact"><span class="visa-other-ico">${svg('globe', 40)}</span><span class="visa-body"><b>そのほかの国</b><small>ほかの国のビザや、複数の国をまわる旅行もご相談ください。</small><span class="visa-more">相談する${svg('chevR', 14)}</span></span></a>` +
      `</div>${sampleNote}</div></section>` +
      `<section class="lp-sec is-soft" aria-labelledby="t-flow"><div class="container"><div class="lp-head"><span class="lp-en">FLOW</span><h2 id="t-flow">お申し込みの流れ</h2></div>${flowHtml}</div></section>` +
      `<section class="lp-sec" aria-labelledby="t-faq"><div class="container"><div class="lp-head"><span class="lp-en">FAQ</span><h2 id="t-faq">よくある質問</h2></div><div class="lp-faq">${faqHtml([
        ['ビザが必要かどうか分かりません。', '行き先と国籍をお知らせいただければ、必要かどうかを確認してご案内します。不要な場合は、お申し込みいただく必要はありません。'],
        ['ツアーと一緒に申し込めますか？', 'はい。ドバイや北海道のツアー、ビジネス視察と組み合わせて手配できます。'],
        ['ビザが発給されなかった場合は？', '審査はそれぞれの国の当局が行うため、発給をお約束することはできません。手数料の扱いは、行き先ごとの注意事項をご確認ください。']
      ], 'vfaq')}</div></div></section>`;
  }

  /* ---------- 国ごとの案内 ---------- */
  function renderDetail() {
    A.setTitle(v.short + '｜' + v.name);
    const min = minPrice(v);
    root.innerHTML =
      `<div class="container"><nav class="crumbs" aria-label="現在の場所"><a href="visa.html" class="crumb">ビザ</a><span class="crumb">${esc(v.short)}</span></nav></div>` +
      `<section class="container visa-top"><div class="visa-photo"><img src="${pic(v, 900, 560)}" alt=""></div>` +
      `<div class="visa-box"><p class="lp-kicker">${esc(v.kicker)}</p><h1 class="visa-title">${esc(v.short)}<small>${esc(v.name)}</small></h1><p class="visa-catch">${esc(v.catch)}</p>` +
      `<ul class="visa-points"><li>${svg('check', 16)}かんたんな書類の準備</li><li>${svg('check', 16)}オンラインで申し込み</li><li>${svg('check', 16)}日本語で相談</li></ul>` +
      `<div class="visa-buy"><span class="visa-price"><small>料金</small>${yen(min)}<small>〜</small></span><a href="#apply" class="btn-primary">申し込む・相談する</a></div></div></section>` +

      `<section class="lp-sec" aria-labelledby="t-ov"><div class="container visa-narrow"><h2 class="visa-h" id="t-ov">概要</h2><p class="visa-who">${esc(v.who)}</p>` +
      `<div class="visa-table-wrap"><table class="visa-table"><thead><tr><th>種類</th><th>滞在できる日数</th><th>入国</th><th>手続きの目安</th><th>料金</th></tr></thead><tbody>` +
      v.types.map((t) => `<tr><th scope="row">${esc(t[0])}</th><td>${esc(t[1])}</td><td>${esc(t[2])}</td><td>${esc(t[3])}</td><td class="num">${yen(t[4])}</td></tr>`).join('') +
      `</tbody></table></div>${sampleNote}</div></section>` +

      `<section class="lp-sec is-soft" aria-labelledby="t-flow"><div class="container"><div class="lp-head"><span class="lp-en">HOW TO APPLY</span><h2 id="t-flow">申請の流れ</h2></div>${flowHtml}</div></section>` +

      `<section class="lp-sec" aria-labelledby="t-docs"><div class="container visa-narrow visa-2col">` +
      `<div><h2 class="visa-h" id="t-docs">必要な書類</h2><ul class="visa-list">${v.docs.map((d) => `<li>${svg('check', 16)}${esc(d)}</li>`).join('')}</ul></div>` +
      `<div><h2 class="visa-h">注意事項</h2><ul class="visa-list is-note">${v.terms.map((d) => `<li>${svg('info', 16)}${esc(d)}</li>`).join('')}</ul></div></div></section>` +

      `<section class="lp-sec is-soft" aria-labelledby="t-faq"><div class="container"><div class="lp-head"><span class="lp-en">FAQ</span><h2 id="t-faq">よくある質問</h2></div><div class="lp-faq">${faqHtml(v.faq, 'vf')}</div></div></section>` +

      `<section class="lp-sec is-tint" id="apply" aria-labelledby="t-apply"><div class="container"><div class="lp-head"><span class="lp-en">APPLY</span><h2 id="t-apply">申し込み・相談</h2><p>国籍と日程をお知らせください。ビザが必要かどうかの確認からお手伝いします。</p></div>` +
      `<div class="contact" id="applyRoot">${formHtml()}</div></div></section>` +

      `<section class="lp-sec" aria-label="ほかの行き先"><div class="container"><div class="visa-others">${VISAS.filter((x) => x !== v).map((x) =>
        `<a class="visa-mini" href="visa.html?c=${esc(x.key)}"><img src="${pic(x, 120, 120)}" alt="" width="56" height="56"><span><b>${esc(x.short)}</b><small>${esc(x.name)}・${yen(minPrice(x))}〜</small></span>${svg('chevR', 16)}</a>`).join('')}` +
      `<a class="visa-mini" href="visa.html"><span class="visa-mini-ico">${svg('passport', 26)}</span><span><b>ビザの一覧へ</b><small>行き先からビザを選ぶ</small></span>${svg('chevR', 16)}</a></div></div></section>`;
    bindForm();
  }

  /* ---------- 相談フォーム（見本） ---------- */
  function formHtml() {
    const opt = (list) => list.map((x) => `<option>${esc(x)}</option>`).join('');
    return `<div class="notice">${svg('info', 18)}<div>このフォームは画面の見本です。入力した内容は送信・保存されず、実際のお申し込みにはなりません。</div></div>` +
      `<form class="visa-form" novalidate>` +
      `<div class="field-row"><div class="field"><label for="vName">お名前（パスポートと同じローマ字）</label><input type="text" id="vName" name="name" autocomplete="name" placeholder="例）TARO YAMADA" required><p class="err">入力してください</p></div>` +
      `<div class="field"><label for="vMail">メールアドレス</label><input type="email" id="vMail" name="email" autocomplete="email" placeholder="example@example.com" required><p class="err">メールアドレスの形式で入力してください</p></div></div>` +
      `<div class="field-row"><div class="field"><label for="vNat">国籍</label><input type="text" id="vNat" name="nat" placeholder="例）日本、台湾、ベトナム" required><p class="err">入力してください</p></div>` +
      `<div class="field"><label for="vType">ビザの種類</label><select id="vType" name="type">${opt(v.types.map((t) => t[0]))}<option>わからない・相談したい</option></select></div></div>` +
      `<div class="field-row"><div class="field"><label for="vDate">渡航の予定日</label><input type="text" id="vDate" name="date" placeholder="例）3月10日〜3月15日"></div>` +
      `<div class="field"><label for="vPax">人数</label><select id="vPax" name="pax">${opt(['1名', '2名', '3名', '4名', '5〜9名', '10名以上'])}</select></div></div>` +
      `<div class="field"><label for="vNote">ご質問・ご要望</label><textarea id="vNote" name="note" placeholder="ツアーや視察と一緒に手配したい場合なども、こちらにご記入ください"></textarea></div>` +
      `<button type="submit" class="btn-primary visa-submit">この内容で相談する</button></form>`;
  }
  function bindForm() {
    const f = root.querySelector('.visa-form');
    if (!f) return;
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      ['name', 'email', 'nat'].forEach((n) => {
        const el = f.elements[n];
        const bad = !el.value.trim() || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
        el.closest('.field').classList.toggle('is-error', bad);
        if (bad && ok) { el.focus(); ok = false; }
      });
      if (!ok) return;
      $('#applyRoot').innerHTML = `<div class="done"><div class="done-mark">${svg('check', 32)}</div><h2>ご相談を受け付けました（見本）</h2>` +
        `<p>これは画面の見本のため、入力した内容は送信されていません。<br>本番では、担当者からメールで必要な書類をご案内します。</p>` +
        `<a href="visa.html" class="btn-primary">ビザの一覧へ戻る</a></div>`;
      $('#applyRoot').scrollIntoView({ behavior: A.smooth, block: 'center' });
    });
  }

  if (v) renderDetail(); else renderList();
  A.initFaq(root);
})();
