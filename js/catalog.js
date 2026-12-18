/*
 * カタログ（アクティビティの検索と、詳細ページ用データの組み立て）
 *
 *  - data.js の activities をもとに、エリア・カテゴリーごとの一覧を返します。
 *  - data.js に無いエリア・カテゴリーは、サンプルを自動で作って補います（categories の areas に無い組み合わせは作りません）
 *    （乱数は名前から決めているので、同じ条件なら毎回同じ内容になります）。
 *  - 詳細ページのプラン・スケジュール・体験談・よくある質問も、ここでサンプルを組み立てています。
 *
 *  ※ 本物のデータや API につなぐときは、いちばん下の window.Catalog の
 *     query / get / detail を差し替えれば、画面側はそのまま使えます。
 */
(function () {
  'use strict';

  const D = window.SITE_DATA;

  /* ---------- 小道具 ---------- */
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function makeRng(seed) {
    let a = hash(String(seed));
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const round = (n, unit) => Math.round(n / unit) * unit;
  const shortName = (name) => name.split(/[・（]/)[0];
  const WEEK = ['日', '月', '火', '水', '木', '金', '土'];

  function durLabel(h) {
    if (h >= 24) return (h / 24 === 1 ? '1日' : (h / 24) + '日間');
    if (h < 1) return '約' + Math.round(h * 60) + '分';
    const whole = Math.floor(h), min = Math.round((h - whole) * 60);
    return '約' + whole + '時間' + (min ? min + '分' : '');
  }

  /* ---------- カテゴリー・エリア ---------- */
  const MEDIA_TAG = D.SITE.media ? D.SITE.media.tag : '';
  const CAT_LABEL = {};
  D.categories.forEach((c) => { CAT_LABEL[c.key] = c.label; });
  /* 上部のタブ（アクティビティ／フォト撮影／ビジネス視察）。カテゴリー → タブ */
  const TABS = D.tabs || [];
  const TAB = {}, TAB_OF = {};
  TABS.forEach((t) => { TAB[t.key] = t; t.cats.forEach((k) => { TAB_OF[k] = t.key; }); });

  const AREAS = [];      // { name, region, idx }
  const REGIONS = {};    // 国名 -> { label, sub, areas }
  D.regions.forEach((rg) => { REGIONS[rg.label] = rg; rg.areas.forEach((n) => AREAS.push({ name: n, region: rg.label })); });
  const AREA = {};
  AREAS.forEach((a, i) => { a.idx = i; AREA[a.name] = a; });
  const CITY = {};       // 都市名 -> エリア名（activities に city を書いた場合）
  D.activities.forEach((a) => { if (a.city) CITY[a.city] = a.area; });

  /* 名前（国・エリア・都市・別名）から、絞り込み条件をつくる */
  function resolveArea(name) {
    if (!name) return null;
    name = String(name).trim();
    name = D.areaAlias[name] || D.areaAlias[name.toLowerCase()] || name;
    if (REGIONS[name]) return { type: 'region', label: name, test: (a) => a.region === name };
    if (AREA[name]) return { type: 'area', label: name, region: AREA[name].region, test: (a) => a.area === name };
    if (CITY[name]) return { type: 'city', label: name, area: CITY[name], region: AREA[CITY[name]].region, test: (a) => a.city === name };
    return null;
  }

  const locOf = (a) => a.region + '｜' + a.area + (a.city ? '（' + a.city + '）' : '');
  /* そのカテゴリーを、そのエリアで扱うか（categories の areas を見ます） */
  const catInArea = (c, areaName) => !c.areas || c.areas.indexOf(areaName) >= 0;

  /* ---------- 一覧用の項目をそろえる ---------- */
  function finish(a) {
    const ar = AREA[a.area];
    if (!ar) { console.warn('data.js: エリア「' + a.area + '」が regions にありません（' + a.id + '）'); return null; }
    a.region = ar.region;
    a.tags = a.tags || [];
    a.media = !!MEDIA_TAG && a.tags.indexOf(MEDIA_TAG) >= 0;   // メディア掲載バッジ
    a.catLabel = CAT_LABEL[a.cat];
    a.loc = locOf(a);
    a.durLabel = durLabel(a.dur);
    a.days = a.days || null;                                  // null = 毎日
    a.sale = a.off ? round(a.price * (100 - a.off) / 100, 10) : a.price;   // 割引後の料金
    a.pop = Math.round(a.count * (a.rate - 2.5));             // 人気順の並び替え用
    const r = makeRng('recent' + a.id);
    a.recent = a.count >= 150 ? 3 + Math.floor(r() * Math.min(60, a.count / 20)) : 0;   // 「直近で◯組の予約」
    return a;
  }
  const BASE = D.activities.map(finish).filter(Boolean);
  const BY_ID = {};
  BASE.forEach((a) => { BY_ID[a.id] = a; });

  /* ---------- 自動生成するサンプル（カテゴリーごとに2種類ずつ） ---------- */
  /* [タイトル, 基準料金, 所要時間(時間), タグ] */
  const TEMPLATES = {
    tour: [
      ['{a}の見どころをめぐる 1日観光ツアー＜日本語ガイド・昼食付き＞', 14800, 8, ['送迎付き', '食事付き', '日本語対応あり']],
      ['{a}半日ハイライトツアー 旧市街と市場を歩く', 7800, 4, ['午前', '日本語対応あり']]
    ],
    desert: [
      ['{a}発 デザートサファリ 4WD砂丘ドライブとBBQディナー＜送迎付き＞', 9800, 6, ['送迎付き', '食事付き', '午後']],
      ['{a}の砂漠でラクダ乗りと朝日鑑賞 モーニングサファリ', 8600, 4, ['送迎付き', '午前']]
    ],
    flyingdress: [
      ['{a}フライングドレス撮影 ドレスレンタル付き＜プロカメラマン同行＞', 32000, 2, ['貸切', '日本語対応あり']],
      ['{a}フライングドレス サンライズ撮影プラン＜送迎付き＞', 38000, 3, ['貸切', '送迎付き', '午前']]
    ],
    balloon: [
      ['{a}熱気球フライト 朝日を空から眺める＜送迎・フライト証明書付き＞', 29800, 4, ['送迎付き', '午前']],
      ['{a}熱気球フライト 少人数バスケットのコンフォートプラン', 42000, 4, ['送迎付き', '午前']]
    ],
    cruise: [
      ['{a}サンセットクルーズ ドリンク付き＜約90分＞', 7800, 1.5, ['午後']],
      ['{a}ディナークルーズ ビュッフェと夜景を楽しむ＜約2時間＞', 12800, 2, ['食事付き', '午後']]
    ],
    activity: [
      ['{a}バギー（ATV）体験 初心者歓迎＜送迎付き＞', 11800, 3, ['送迎付き', '午前', '午後']],
      ['{a}の自然を満喫 ネイチャーハイキング＜ガイド同行＞', 8400, 4, ['午前']]
    ],
    ticket: [
      ['{a}人気スポット 入場チケット＜事前予約でスムーズ入場＞', 5200, 2, []],
      ['{a}の博物館・展望台 入場チケット＜日時指定＞', 3800, 2, []]
    ],
    transfer: [
      ['{a} 空港⇔ホテル 専用車送迎＜日本語で予約OK＞', 8500, 1, ['貸切', '送迎付き']],
      ['{a} 専用車チャーター ドライバー付き＜4時間＞', 22000, 4, ['貸切', '送迎付き']]
    ],
    restaurant: [
      ['{a}の人気レストラン 特別コース予約＜窓側席リクエスト可＞', 11800, 2, ['食事付き', '午後']],
      ['{a}ローカルグルメ食べ歩きツアー 5品試食付き', 8900, 3, ['食事付き', '日本語対応あり']]
    ],
    spa: [
      ['{a}の伝統ハマム体験 あかすりと泡マッサージ＜約60分＞', 7800, 1, ['午前', '午後']],
      ['{a}のホテルスパ 全身トリートメント＜90分＞', 16800, 1.5, ['午前', '午後']]
    ],
    culture: [
      ['{a}の伝統文化体験 民族衣装の試着とコーヒーのおもてなし', 6800, 2, ['午前', '午後']],
      ['{a}の家庭料理を学ぶ クッキングクラス＜市場見学付き＞', 9800, 4, ['食事付き', '午前']]
    ],
    photo: [
      ['{a}ロケーションフォト撮影＜プロカメラマン同行・データ納品＞', 24800, 1.5, ['貸切', '日本語対応あり']],
      ['{a}フォトウォーク 絶景スポットをめぐる撮影ツアー', 12800, 3, ['午前', '午後']]
    ]
  };

  /* 仮画像の種類（エリアごとの雰囲気。無いエリアは国ごとの設定を使います） */
  const REGION_SCENES = {
    'JAPAN Hokkaido': ['mountain', 'lagoon', 'city'],
    'ドバイ': ['tower', 'desert', 'night', 'beach']
  };
  const AREA_SCENES = {
    'ダウンタウン': ['tower', 'night'], 'オールドドバイ': ['lantern', 'city'], 'ドバイ・マリーナ': ['night', 'tower', 'beach'],
    'パーム・ジュメイラ': ['beach', 'tower'], 'ドバイ砂漠': ['desert'], '近郊・日帰り': ['mosque', 'desert', 'beach']
  };
  const CAT_SCENES = {
    desert: ['desert'], balloon: ['balloon'], cruise: ['lagoon', 'beach', 'night'], spa: ['lantern'],
    restaurant: ['food:mezze', 'food:kebab', 'food:baklava', 'food:dates', 'food:tea'], transfer: ['tower', 'city']
  };
  /* レストランの料理は、国に合うものから選ぶ */
  const FOOD_SCENES = {
    'ドバイ': ['food:mezze', 'food:kebab', 'food:dates']
  };
  /* 写真の場面（photos.js）。イラストの種類（scene）とは別に、カテゴリーで決まるもの */
  const CAT_PHOTO = { cruise: 'cruise', transfer: 'car', spa: 'spa' };
  const DRESS_SCENE = {};   // エリアごとにドレス写真の背景を変えるとき： { 'エリア名': 'dress:balloon' }
  const areaPool = (areaName, region) => AREA_SCENES[areaName] || REGION_SCENES[region] || ['desert', 'city', 'mosque'];
  const scenePool = (a) => areaPool(a.area, a.region);

  const AUTO = D.SITE.autoSamples !== false;   // data.js の SITE.autoSamples が false なら、サンプルを自動で補わない
  const genCache = {};
  function genForArea(area) {
    if (genCache[area.name]) return genCache[area.name];
    const short = shortName(area.name);
    const pool = areaPool(area.name, area.region);
    const list = [];
    D.categories.forEach((c, ci) => {
      if (!catInArea(c, area.name)) return;
      const r = makeRng(area.name + '/' + c.key);
      const t = pick(r, TEMPLATES[c.key] || TEMPLATES.tour);
      const price = Math.max(800, round(t[1] * (0.78 + r() * 0.55), 100));
      const a = {
        id: 'g' + area.idx + '-' + ci,
        title: t[0].replace('{a}', short),
        area: area.name, cat: c.key, price: price, from: r() < 0.75,
        rate: Math.round((3.8 + r() * 1.1) * 100) / 100,
        count: 3 + Math.floor(Math.pow(r(), 2) * 420),
        scene: c.key === 'flyingdress' ? (DRESS_SCENE[area.name] || 'dress')
          : pick(r, (c.key === 'restaurant' && FOOD_SCENES[area.region]) || CAT_SCENES[c.key] || pool),
        dur: t[2], tags: t[3].slice(), generated: true
      };
      if (CAT_PHOTO[c.key]) a.photo = c.key === 'spa' && /ハマム/.test(a.title) ? 'hammam' : CAT_PHOTO[c.key];
      if (r() < 0.18) a.off = pick(r, [5, 10, 15]);
      if (r() < 0.3) { const start = Math.floor(r() * 7); a.days = [start, (start + 2) % 7, (start + 4) % 7, (start + 5) % 7].sort(); }
      list.push(finish(a));
    });
    genCache[area.name] = list;
    return list;
  }

  let ALL = null;
  function all() {
    if (!ALL) {
      ALL = BASE.slice();
      if (AUTO) AREAS.forEach((ar) => { Array.prototype.push.apply(ALL, genForArea(ar)); });
    }
    return ALL;
  }

  function get(id) {
    if (BY_ID[id]) return BY_ID[id];
    const m = /^g(\d+)-(\d+)$/.exec(id || '');
    if (AUTO && m && AREAS[+m[1]]) return genForArea(AREAS[+m[1]]).filter((x) => x.id === id)[0] || null;
    return null;
  }

  /* ---------- 検索・絞り込み・並び替え ---------- */
  function hay(a) {
    if (!a._hay) a._hay = [a.title, a.area, a.city || '', a.region, REGIONS[a.region].sub || '', a.catLabel, a.tags.join(' ')].join(' ').toLowerCase();
    return a._hay;
  }
  const SORTS = {
    pop: (x, y) => y.pop - x.pop,
    rate: (x, y) => y.rate - x.rate || y.count - x.count,
    priceAsc: (x, y) => x.sale - y.sale,
    priceDesc: (x, y) => y.sale - x.sale
  };

  /*
   * o = { area, tab, category, q, tags:[], date:'YYYY-MM-DD', dur:'short|half|long', priceMax, sale:true, sort }
   */
  function query(o) {
    o = o || {};
    let list = all();
    if (o.area) {
      const ar = resolveArea(o.area);
      list = ar ? list.filter(ar.test) : [];
    }
    if (o.tab && TAB[o.tab]) list = list.filter((a) => TAB_OF[a.cat] === o.tab);
    if (o.category) list = list.filter((a) => a.cat === o.category);
    if (o.etype) list = list.filter((a) => (a.etype || []).indexOf(o.etype) >= 0);
    if (o.q) {
      const toks = String(o.q).toLowerCase().split(/[\s　]+/).filter(Boolean);
      list = list.filter((a) => { const h = hay(a); return toks.every((t) => h.indexOf(t) >= 0); });
    }
    if (o.tags && o.tags.length) list = list.filter((a) => o.tags.every((t) => a.tags.indexOf(t) >= 0));
    if (o.date) {
      const d = new Date(o.date + 'T00:00:00');
      if (!isNaN(d)) { const w = d.getDay(); list = list.filter((a) => !a.days || a.days.indexOf(w) >= 0); }
    }
    if (o.dur === 'short') list = list.filter((a) => a.dur <= 3);
    else if (o.dur === 'half') list = list.filter((a) => a.dur > 3 && a.dur <= 6);
    else if (o.dur === 'long') list = list.filter((a) => a.dur > 6);
    if (o.priceMax) list = list.filter((a) => a.sale <= +o.priceMax);
    if (o.sale) list = list.filter((a) => a.off);
    return list.slice().sort(SORTS[o.sort] || SORTS.pop);
  }

  function countByCategory(list) {
    const n = {};
    list.forEach((a) => { n[a.cat] = (n[a.cat] || 0) + 1; });
    return n;
  }
  function summary(list) {
    let reviews = 0, sum = 0;
    list.forEach((a) => { reviews += a.count; sum += a.rate * a.count; });
    return { reviews: reviews, rate: reviews ? sum / reviews : 0 };
  }
  function related(a, n) {
    return query({ area: a.area }).filter((x) => x.id !== a.id).slice(0, n || 10);
  }
  function siblings(resolved) {
    if (!resolved) return [];
    if (resolved.type === 'region') return REGIONS[resolved.label].areas.slice();
    return REGIONS[resolved.region].areas.filter((n) => n !== (resolved.area || resolved.label));
  }
  const daysLabel = (a) => (a.days ? a.days.map((d) => WEEK[d]).join(' / ') + ' 限定' : '毎日催行');

  /* =========================================================
     詳細ページ用のサンプル内容
     ========================================================= */
  const KIND_OF = {
    tour: 'guided', culture: 'guided', desert: 'desert', flyingdress: 'dress', balloon: 'balloon', cruise: 'cruise',
    activity: 'outdoor', snow: 'outdoor', ticket: 'ticket', transfer: 'service', restaurant: 'dining', spa: 'relax', photo: 'photo', business: 'visit', event: 'guided'
  };
  const UNITS_PAIR = [{ key: 'adult', label: '大人（12歳以上）', ratio: 1 }, { key: 'child', label: '子供（3〜11歳）', ratio: 0.7 }];
  const AM = (a) => a.tags.indexOf('午前') >= 0, PM = (a) => a.tags.indexOf('午後') >= 0;

  /*
   * 種類ごとの文面
   *  plans   : [プラン名, 料金の倍率, 説明]      units : 料金区分（1つだけなら「数量」で選ぶ商品）
   *  schedule: [全体に対する位置(0〜1), 見出し, 説明]
   *  starts  : 開始時間の候補（省略すると所要時間とタグから決めます）   noTime : 時間を選ばない商品
   */
  const KINDS = {
    guided: {
      highlights: ['経験豊富なガイドが、見どころをわかりやすくご案内', '移動も入場もおまかせ。限られた時間で効率よくめぐれます', '写真スポットでの撮影時間をしっかり確保', 'おひとり様・ご家族・グループ、どなたでも参加OK'],
      points: ['{a}を初めて訪れる方にも、何度目かの方にもおすすめの定番コースです。個人では回りにくいスポットも、専用車と徒歩を組み合わせて無理なくめぐります。', '歴史や暮らしにまつわる小さなエピソードを交えた案内で、ただ見るだけでは気づけない{a}の魅力に出会えます。'],
      plans: [['スタンダードプラン', 1, 'ガイド同行の基本プランです。はじめての方におすすめ。'], ['昼食付きプラン', 1.22, '地元で人気の料理を楽しめる昼食が付いたプランです。'], ['少人数プラン（最大8名）', 1.45, '少人数でゆったりめぐりたい方向けのプランです。'], ['貸切プラン', 2.4, 'ご家族・グループだけで楽しめる貸切プランです。料金は1名あたりの目安です。']],
      units: UNITS_PAIR,
      schedule: [[0, '集合・受付', '集合場所でスタッフがお待ちしています。お名前をお伝えください。'], [0.12, '出発・最初の見どころへ', '車窓の景色を楽しみながら移動します。道中もガイドが見どころを紹介します。'], [0.4, '散策・自由時間', '気になるお店をのぞいたり、写真を撮ったり、思い思いにお過ごしください。'], [0.7, '次の見どころを見学', 'ガイドと一緒に見学します。質問もお気軽にどうぞ。'], [1, '解散', '集合場所で解散となります。おつかれさまでした。']],
      include: ['ガイド料', '移動中の車両代', '入場料（行程に含まれるもの）'],
      bring: ['歩きやすい靴', '飲み物・日よけ（帽子やサングラス）', '肩やひざが隠れる服装（宗教施設を訪れる場合）']
    },
    desert: {
      highlights: ['熟練ドライバーの4WDで、砂丘の起伏を走るドライブ', 'ラクダ乗りやサンドボードなど、砂漠ならではの体験', '光のきれいな時間に合わせて、見晴らしのよい砂丘へご案内', 'ホテル送迎付きで、移動の心配がありません'],
      points: ['{a}を訪れたら一度は体験したい、砂漠でのひとときです。市内から車で砂漠へ向かい、砂丘ドライブや写真撮影を楽しみます。', '砂漠のキャンプで料理やショーを楽しめるプランもあります。含まれる内容はプランによって異なります。'],
      plans: [['スタンダードプラン（乗り合い）', 1, '他のお客様と車を乗り合わせる基本プランです。'], ['ディナー付きプラン', 1.25, '砂漠のキャンプでBBQディナーを楽しめるプランです。'], ['少人数プラン（最大6名）', 1.6, '少人数でゆったり楽しみたい方向けのプランです。'], ['専用車プラン', 2.6, 'ご家族・グループだけで1台を利用する貸切プランです。料金は1名あたりの目安です。']],
      units: UNITS_PAIR,
      starts: (a) => (AM(a) && !PM(a) ? ['6:00', '8:00'] : ['14:30', '15:30']),
      schedule: [[0, 'ホテルへお迎え', 'ドライバーがロビーでお待ちしています。'], [0.2, '砂漠に到着・砂丘ドライブ', 'タイヤの空気圧を調整してから、砂丘の起伏を走ります。'], [0.45, '写真撮影・ラクダ乗り体験', '見晴らしのよい砂丘で撮影タイム。ラクダ乗りも体験できます。'], [0.65, 'キャンプで休憩', '飲み物を片手に、砂漠の景色をゆっくりお楽しみください。'], [1, 'ホテルへお送り', 'ホテルまでお送りして終了です。']],
      include: ['4WD車での送迎・砂丘ドライブ', 'ラクダ乗り体験', '飲み物（水・ソフトドリンク）'],
      bring: ['動きやすい服装・サンダル', 'サングラス・帽子', '羽織るもの（朝夕は冷えることがあります）']
    },
    balloon: {
      highlights: ['朝日に染まる大地を、空の上からゆっくり眺める', '経験豊富なパイロットが操縦。フライト前に安全説明あり', '着陸後は乾杯と、フライト証明書の授与', 'ホテル送迎付き。早朝の移動も安心'],
      points: ['{a}の朝を特別なものにする、熱気球のフライトです。日の出に合わせて離陸し、刻々と色を変える景色を上空から楽しみます。', 'フライトは天候（とくに風）に左右されます。中止の場合は別日への振替、または返金で対応します。滞在の前半に予約しておくのがおすすめです。'],
      plans: [['スタンダードフライト（約60分）', 1, '定番のフライトプランです。'], ['コンフォートフライト（少人数バスケット）', 1.35, '1つのバスケットの人数を抑えた、ゆったりめのプランです。'], ['ロングフライト（約90分）', 1.7, '飛行時間が長く、より広い範囲を楽しめます。'], ['プライベートフライト', 4.2, 'ご家族・グループだけで1機を貸し切るプランです。料金は1名あたりの目安です。']],
      units: [{ key: 'adult', label: '大人（12歳以上）', ratio: 1 }, { key: 'child', label: '子供（6〜11歳）', ratio: 0.8 }],
      starts: () => ['4:30', '5:00'],
      schedule: [[0, 'ホテルへお迎え', '日の出前にお迎えにあがります。'], [0.2, '離陸地点で準備', '軽食をとりながら、気球がふくらむ様子を見学します。安全説明もここで行います。'], [0.35, 'フライト', '朝日とともに離陸。上空からの景色をお楽しみください。'], [0.8, '着陸・乾杯', '着陸後はドリンクで乾杯。フライト証明書をお渡しします。'], [1, 'ホテルへお送り', 'ホテルまでお送りして終了です。']],
      include: ['熱気球フライト', 'ホテル送迎', '軽食・ドリンク', 'フライト証明書'],
      bring: ['動きやすい服装・歩きやすい靴', '羽織るもの（早朝は冷えます）', 'カメラ']
    },
    dress: {
      highlights: ['風になびくロングドレスは現地で貸出。色とサイズを選べます', '経験豊富なカメラマンが、風と光のタイミングを見て撮影', '着付けはスタッフがお手伝い。はじめてでも安心', '撮影データは後日オンラインで納品'],
      points: ['{a}の絶景を背景に、長いトレーンが風に舞う一枚を残せる撮影プランです。ポーズに自信がなくても、カメラマンが立ち位置から目線までていねいにお伝えします。', 'ドレスは複数の色をご用意しています。ご希望の色は、ご予約時の要望欄にご記入ください（在庫の状況により、ご希望に添えない場合があります）。'],
      plans: [['ライトプラン（ドレス1着・20カット納品）', 1, '短時間で気軽に撮影できるプランです。'], ['スタンダードプラン（ドレス1着・50カット納品）', 1.35, '立ち位置や構図を変えながら撮影する人気プランです。'], ['プレミアムプラン（ドレス2着・全データ納品）', 1.9, '色ちがいのドレスに着替えて撮影する充実プランです。'], ['ドローン撮影付きプラン', 2.4, '上空からの映像も残せるプランです（天候や現地の規則により実施できない場合があります）。']],
      units: [{ key: 'adult', label: '撮影1名あたり', ratio: 1 }],
      starts: (a) => (AM(a) && !PM(a) ? ['5:30', '6:00'] : PM(a) && !AM(a) ? ['15:30', '16:30'] : ['6:00', '16:00']),
      schedule: [[0, '集合・ドレス選び', 'ドレスの色とサイズを選び、スタッフが着付けをお手伝いします。'], [0.2, '撮影ポイントへ移動', '光の向きと風の強さを見て、その日のいちばんよい場所へご案内します。'], [0.35, '撮影スタート', 'カメラマンの合図に合わせて撮影します。途中で画像を確認しながら進めます。'], [0.85, '撮影終了・お着替え', '納品の方法と時期をご案内します。'], [1, '解散', '送迎付きプランは、ホテルまたは集合場所までお送りします。']],
      include: ['撮影料', 'ドレスのレンタル', '撮影データ（枚数はプランにより異なります）'],
      bring: ['ドレスの下に着るインナー（ベージュ系がおすすめ）', '歩きやすいサンダル', '日焼け止め・飲み物']
    },
    cruise: {
      highlights: ['水上から眺める景色は、陸からとはひと味ちがう美しさ', '乗船場所までの行き方は、予約確認メールでくわしくご案内', 'デッキ席と屋内席を自由に行き来できます', '写真スポットの手前で、スタッフがお知らせ'],
      points: ['{a}の景色を船の上からゆったり楽しめるクルーズです。風を感じながら、街並みや海岸線をお楽しみください。', '食事やドリンクの内容はプランによって異なります。夕暮れどきの便は人気が高いため、早めのご予約がおすすめです。'],
      plans: [['スタンダード乗船プラン', 1, '基本の乗船プランです。'], ['ドリンク・軽食付きプラン', 1.3, '船上でドリンクと軽食を楽しめます。'], ['上層デッキ確約プラン', 1.6, '眺めのよい席を確約するプランです。'], ['貸切クルーズ', 3.2, '1隻をまるごと貸し切るプランです。料金は1名あたりの目安です。']],
      units: UNITS_PAIR,
      schedule: [[0, '乗船場所に集合', '出航の20分前までにお越しください。'], [0.1, '出航', '安全についての案内のあと、ゆっくりと出航します。'], [0.5, '見どころを遊覧', '写真スポットではスピードを落として進みます。'], [1, '帰港・下船', '乗船場所に戻って解散です。']],
      include: ['乗船料', 'プランに含まれる飲食'],
      bring: ['羽織るもの（船上は風があります）', '酔い止め（心配な方）', 'カメラ']
    },
    outdoor: {
      highlights: ['初心者でも安心。スタッフがていねいにレクチャーします', '必要な道具はレンタル込み。手ぶらで参加できます', '少人数制で、一人ひとりのペースに合わせて進行', '体験中の写真データをプレゼント（プランにより異なります）'],
      points: ['{a}の自然を全身で感じられる、人気の体験です。事前の説明と練習の時間があるので、初めての方やお子様連れでも安心してご参加いただけます。', '天候や当日のコンディションに合わせて、スタッフがいちばん楽しめるコースへご案内します。'],
      plans: [['基本プラン', 1, '道具レンタルとレクチャーが付いた基本プランです。'], ['写真データ付きプラン', 1.15, 'スタッフが撮影した写真データをお持ち帰りいただけます。'], ['ロングコースプラン', 1.4, '体験時間を長めにとった、たっぷり楽しめるプランです。'], ['1組貸切プラン', 1.9, '他のお客様と一緒にならない貸切プランです。料金は1名あたりの目安です。']],
      units: UNITS_PAIR,
      schedule: [[0, '集合・受付', '受付を済ませ、参加同意書にご記入いただきます。'], [0.15, 'レクチャー', '道具の使い方と安全についての説明を行います。'], [0.3, '体験スタート', 'スタッフと一緒に出発。ペースに合わせて進みます。'], [0.8, '休憩・写真撮影', '景色のよい場所で休憩。記念撮影もお手伝いします。'], [1, '解散', '集合場所に戻って解散となります。']],
      include: ['体験料', '道具レンタル代', '保険料'],
      bring: ['動きやすい服装・運動靴', '日焼け止め・帽子・サングラス', '飲み物']
    },
    service: {
      highlights: ['到着ロビーで、お名前のボードを持ったドライバーがお出迎え', '到着便を確認しているので、フライトが遅れても安心', '日本語で予約・問い合わせができます', '人数と荷物の量に合わせて車種を選べます'],
      points: ['{a}での移動を、出発前に手配しておける専用車サービスです。到着してすぐに乗れるので、慣れない土地でタクシーを探す必要がありません。', '集合場所やドライバーの連絡先は、予約確認メールでご案内します。不明な点は日本語サポート窓口へお問い合わせください。'],
      plans: [['セダン（〜3名）', 1, '少人数での移動に向いた標準的な車種です。'], ['ミニバン（〜6名）', 1.5, 'ご家族・グループや、荷物が多いときにおすすめです。'], ['上級車（〜3名）', 2.1, 'ゆったりした車内で移動したい方向けの車種です。']],
      units: [{ key: 'adult', label: '1台あたり', ratio: 1 }],
      noTime: true,
      schedule: [[0, '予約確認メールを受け取る', 'ご予約後、集合場所と当日の連絡先を記載した確認メールが届きます。'], [0.5, '当日、ドライバーがお出迎え', '確認書（スマートフォンの画面でOK）をお見せください。'], [1, '目的地に到着', 'ホテルや空港の入口までお送りします。']],
      include: ['車両代・ドライバー代', '高速料金・駐車料金', '日本語サポート'],
      bring: ['予約確認書（画面提示可）', 'フライト情報（空港送迎の場合）']
    },
    ticket: {
      highlights: ['事前予約で、当日の購入列に並ばずスムーズに入場', 'スマートフォンの画面提示だけで使える電子チケット', '日時指定で予定が立てやすい', '人気の日程も早めの予約で安心'],
      points: ['{a}で人気のスポットを、出発前に確保できるチケットです。当日は予約確認書を提示するだけ。窓口で言葉に困る心配もありません。', '入場後は自由にお過ごしいただけます。所要時間は目安です。'],
      plans: [['一般チケット', 1, '基本の入場チケットです。'], ['優先入場チケット', 1.5, '専用レーンから優先的に入場できます。'], ['ガイド付きチケット', 2.1, '見どころを案内するガイドが付いたチケットです。']],
      units: UNITS_PAIR,
      noTime: true,
      schedule: [[0, 'チケットを受け取る', '予約確認メールに電子チケットが添付されます。'], [0.5, '当日、入口で提示', '指定の日時に入口でチケットをご提示ください。'], [1, '自由に見学', 'ご自身のペースでお楽しみください。']],
      include: ['入場料', '予約手数料'],
      bring: ['電子チケット（画面提示可）']
    },
    dining: {
      highlights: ['人気店の席を、日本から事前に確保', 'コース内容が決まっているので注文に迷いません', 'アレルギーや苦手な食材の事前相談OK', '記念日のお祝いリクエストも承ります'],
      points: ['{a}の食を楽しむなら外せない、地元で評判のお店をご用意しました。現地の言葉での予約が不要なので、気軽に本場の味を楽しめます。', 'お席の種類やコース内容はプランによって異なります。ご希望はご予約時の要望欄にご記入ください。'],
      plans: [['スタンダードコース', 1, 'お店の定番を味わえるコースです。'], ['シェフおすすめコース', 1.45, '旬の食材を使った、品数の多いコースです。'], ['窓側席確約・ドリンク付きコース', 1.9, '眺めのよい席と、料理に合わせたドリンクが付いたコースです。']],
      units: [{ key: 'adult', label: '大人（12歳以上）', ratio: 1 }, { key: 'child', label: '子供（3〜11歳）', ratio: 0.6 }],
      starts: (a) => (AM(a) && !PM(a) ? ['12:00', '13:00'] : ['18:30', '19:30', '20:00']),
      schedule: [[0, '来店・受付', 'ご予約名をお伝えください。'], [0.1, 'お食事スタート', 'コース料理を順にお出しします。'], [1, 'お食事終了', 'お会計は追加でご注文いただいた分のみです。']],
      include: ['コース料金', 'サービス料・税'],
      bring: ['予約確認書（画面提示可）']
    },
    relax: {
      highlights: ['蒸し風呂で体を温めてから行う、伝統的なあかすりと泡マッサージ', '旅の疲れをほぐす、経験豊富なスタッフの施術', '男女別、または個室でのご案内で安心', '施術後はお茶を飲みながらひと休み'],
      points: ['歩き疲れた体をゆっくり休められる、{a}で人気のメニューです。到着日や最終日のすきま時間にもぴったり。', '力加減や重点的にほぐしたい部分は、当日のカウンセリングでお伝えください。'],
      plans: [['基本コース（約60分）', 1, 'あかすりと泡マッサージの基本コースです。'], ['オイルマッサージ付きコース（約90分）', 1.45, '基本コースに全身のオイルマッサージを組み合わせた人気コースです。'], ['フルコース（約120分）', 1.9, 'フェイシャルやフットケアまで含めた充実のコースです。']],
      units: [{ key: 'adult', label: '1名あたり（16歳以上）', ratio: 1 }],
      schedule: [[0, '来店・カウンセリング', '体調やご希望をうかがいます。'], [0.15, '施術', 'リラックスしてお過ごしください。'], [0.9, 'ティータイム', '施術後はお茶を飲みながらゆっくりお休みください。'], [1, '終了', 'お気をつけてお帰りください。']],
      include: ['施術料', 'タオル・館内着', 'ウェルカムドリンク'],
      bring: ['特になし（タオルなどはご用意があります）']
    },
    photo: {
      highlights: ['経験豊富なプロカメラマンが自然な表情を引き出します', '人気のロケーションを知りつくしたスタッフがご案内', '撮影データは後日オンラインで納品', '家族写真・記念日・プロポーズの撮影にも'],
      points: ['{a}の美しい景色を背景に、旅の思い出をかたちに残せる撮影プランです。ポーズに自信がなくても、カメラマンが声をかけながら進めるので大丈夫。', 'ご希望の雰囲気や撮りたいカットは、事前のメッセージでご相談いただけます。'],
      plans: [['ライトプラン（30カット）', 1, '短時間で気軽に撮影できるプランです。'], ['スタンダードプラン（80カット）', 1.5, '2か所のロケーションで撮影する人気プランです。'], ['プレミアムプラン（全データ）', 2.1, '撮影した全データをお渡しする充実プランです。']],
      units: [{ key: 'adult', label: '1組あたり', ratio: 1 }],
      schedule: [[0, '集合・打ち合わせ', '撮影の流れとご希望を確認します。'], [0.15, '撮影スタート', 'ロケーションを移動しながら撮影します。'], [0.9, '撮影終了・データのご案内', '納品方法と時期をご案内します。'], [1, '解散', '現地で解散となります。']],
      include: ['撮影料', '撮影データ'],
      bring: ['お好みの衣装・小物']
    },
    visit: {
      highlights: ['訪問先のアレンジから通訳・専用車まで、まとめて手配', '現地の事情にくわしいスタッフが同行し、その場で質問に答えます', '日程・人数・目的に合わせて行程を組み直せます', '視察後のフォロー（資料の取り寄せ・再訪の手配）もご相談ください'],
      points: ['{a}で実際に動いている現場を、短い日程で効率よく見て回れる視察プランです。個人では訪ねにくい施設や担当者との面談も、現地のネットワークを通じてお取り次ぎします。', '行程は目的に合わせて組み立てます。下の行程は一例です。ご予約のあと、担当者から事前のヒアリングのご連絡をします。'],
      plans: [['スタンダード（〜4名）', 1, '通訳と専用車が付いた基本のプランです。'], ['グループ（5〜10名）', 0.8, '人数が多い場合の1名あたりの料金です。'], ['オーダーメイド', 1.6, '訪問先・日数を自由に組み立てるプランです。料金は目安です。']],
      units: [{ key: 'adult', label: '参加者1名', ratio: 1 }],
      schedule: [[0, 'ホテルまたは空港でお迎え', '担当者と通訳がお迎えにあがり、当日の流れを確認します。'], [0.2, '1か所目の視察', '施設や物件を見学し、担当者から説明を受けます。'], [0.5, '昼食・意見交換', '地元の食事をとりながら、気になった点を整理します。'], [0.75, '2か所目の視察・面談', '関係者との面談や、別の施設を見学します。'], [1, 'ホテルへお送り', '当日の資料をお渡しして解散です。']],
      include: ['通訳・案内料', '専用車', '訪問先のアレンジ'],
      bring: ['名刺', '防寒着または季節に合った服装', '質問したいことのメモ']
    }
  };

  const FAQ_JOIN = [
    ['予約はいつまでにすればよいですか？', 'プランによって異なりますが、多くは参加日の2日前まで受け付けています。受付の締め切りは各プランの詳細でご確認ください。'],
    ['1人でも参加できますか？', 'はい、1名様からご参加いただけます（貸切プランなど一部を除きます）。'],
    ['子供も参加できますか？', 'ご参加いただけます。年齢による料金区分は、プランの料金表をご確認ください。'],
    ['天候が悪い場合はどうなりますか？', '小雨の場合は原則として催行します。強風・砂嵐・荒天などで中止となる場合は、メールでご連絡のうえ全額を返金します。'],
    ['服装に決まりはありますか？', '宗教施設を訪れるツアーでは、肩やひざが隠れる服装でご参加ください。女性は髪を覆うスカーフがあると安心です。そのほかは、動きやすい服装で問題ありません。'],
    ['集合場所がわからない場合は？', '予約確認メールに地図と連絡先を記載しています。当日はお電話でのご案内も可能です。'],
    ['支払い方法は何がありますか？', 'クレジットカードなどのオンライン決済を想定しています（このサンプルサイトでは決済は行われません）。']
  ];
  const FAQ_USE = [
    ['予約後、いつから利用できますか？', '予約確認メールが届いたあと、指定した利用日からご利用いただけます。'],
    ['予約確認書は印刷が必要ですか？', 'スマートフォンの画面提示でご利用いただけます。印刷は不要です。'],
    ['日程の変更はできますか？', '利用日の前日まで変更を受け付けています。予約確認ページからお手続きください。'],
    ['現地で困ったときの連絡先は？', '予約確認メールに記載の日本語サポート窓口へご連絡ください。'],
    ['支払い方法は何がありますか？', 'クレジットカードなどのオンライン決済を想定しています（このサンプルサイトでは決済は行われません）。']
  ];

  /* 体験談のサンプル（どのアクティビティにも当てはまる内容にしています） */
  const REVIEW_POOL = [
    { title: '参加してよかった', text: '事前の案内がていねいで、当日も迷わず集合できました。スタッフの方が終始にこやかで、安心して楽しめました。' },
    { title: '家族みんな大満足', text: '小学生の子供と参加しました。子供にもわかりやすく説明してくれて、帰り道もずっとこの話をしていました。', who: '家族' },
    { title: '時間配分がちょうどいい', text: '詰め込みすぎず、かといって物足りなくもなく、ちょうどよい内容でした。写真を撮る時間もしっかりありました。' },
    { title: '景色が最高でした', text: '天気に恵まれて、思っていた以上の景色に出会えました。おすすめの撮影スポットも教えてもらえて大満足です。', who: 'カップル・夫婦' },
    { title: 'また利用したい', text: '予約から当日までスムーズでした。次に来るときも、別のプランで申し込みたいと思います。' },
    { title: 'ひとり参加でも楽しめた', text: 'ひとりでの参加で少し不安でしたが、スタッフの方が気さくに話しかけてくれて、最後まで楽しく過ごせました。', who: 'ひとり' },
    { title: '説明がわかりやすい', text: '背景や歴史の話が面白く、ただ見て回るだけでは気づけないことをたくさん知ることができました。' },
    { title: '少し慌ただしかった', text: '内容はよかったのですが、混雑していて一部の時間が短くなりました。もう少しゆっくりできると嬉しいです。', rate: 3, advice: '時間に余裕のある日程で申し込むのがおすすめです。' },
    { title: '期待どおりでした', text: '口コミを読んで申し込みました。期待どおりの内容で、価格にも納得です。集合場所が少しわかりにくかったので星4つ。', rate: 4, advice: '集合場所は前日に地図で確認しておくと安心です。' },
    { title: '両親へのプレゼントに', text: '両親の旅行に合わせて予約しました。歩く距離に配慮してもらえたそうで、とても喜んでいました。', who: 'シニア' },
    { title: '初めてでも安心', text: '初めての体験でしたが、最初にしっかり説明があったので落ち着いて参加できました。' },
    { title: '思い出に残る一日', text: '今回の旅のハイライトになりました。迷っている方にはぜひおすすめしたいです。', who: 'カップル・夫婦' },
    { title: '対応が親切', text: '当日の朝に人数の変更をお願いしましたが、快く対応していただきました。ありがとうございました。' },
    { title: '天気だけが残念', text: 'あいにくの曇り空で景色は少し残念でしたが、その分スタッフの方がいろいろ工夫してくれました。', rate: 4, advice: '天気予報を見て、日程に予備日をつくっておくと安心です。' },
    { title: '友人同士で参加', text: '友人3人で参加しました。写真をたくさん撮ってもらえて、いい記念になりました。', who: '友人・同僚' },
    { title: '内容に対してお得', text: 'この内容でこの料金はお得だと思います。予約もかんたんでした。' }
  ];
  const WHO = ['家族', 'カップル・夫婦', '友人・同僚', 'ひとり', '小さなお子様連れ', 'シニア'];
  const NAMES = ['たびねこ', 'みかん', 'そら', 'ゆう', 'kana', 'haru', 'りく', 'あおい', 'mio', 'はなまる', 'tomo', 'のんびり旅'];
  const SUB_LABELS = ['現地スタッフ', 'サービスの快適さ', '場所・雰囲気', 'スケジュール', '設備'];

  const pad = (n) => (n < 10 ? '0' : '') + n;
  const ymd = (d) => d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate());
  function clock(base, addMin) {
    const p = base.split(':'), t = Math.round((+p[0] * 60 + +p[1] + addMin) / 5) * 5;
    return Math.floor(t / 60) % 24 + ':' + pad(t % 60);
  }

  const detailCache = {};
  function detail(a) {
    if (detailCache[a.id]) return detailCache[a.id];
    const r = makeRng('detail' + a.id);
    const kindKey = KIND_OF[a.cat] || 'guided';
    const K = KINDS[kindKey];
    const place = a.city || a.area;
    const fill = (s) => s.replace(/\{a\}/g, place);

    /* 写真：photos.js に合う写真があればそれを並べ、無ければ仮のイラスト */
    const around = scenePool(a).filter((s) => s !== a.scene);
    /* フライングドレスは、ドレスの写真と周辺の景色を交互に並べる */
    const pool = kindKey === 'dress' ? [a.scene, around[0] || a.scene, a.scene, around[1] || a.scene] : [a.scene].concat(around);
    const photoCount = a.generated ? 5 + Math.floor(r() * 3) : 7 + Math.floor(r() * 4);
    const photos = [];
    const shots = window.Photos ? window.Photos.gallery(a, photoCount) : [];
    if (shots.length >= 2) shots.forEach((slug, i) => photos.push({ photo: slug, scene: i === 0 ? a.scene : pool[i % pool.length], seed: a.id + '/photo' + i }));
    else for (let i = 0; i < photoCount; i++) photos.push({ scene: i === 0 ? a.scene : pool[i % pool.length], seed: a.id + '/photo' + i, area: a.area });
    if (a.img) photos.unshift({ img: a.img, scene: a.scene, seed: a.id + '/own' });   // 登録ページでアップロードした写真を1枚目に

    /* プラン */
    const planCount = a.generated ? 2 + Math.floor(r() * 2) : Math.min(K.plans.length, 3 + Math.floor(r() * 2));
    const plans = K.plans.slice(0, planCount).map((p, i) => ({
      index: i, name: p[0], desc: p[2],
      prices: K.units.map((u) => ({ key: u.key, label: u.label, price: Math.max(100, round(a.sale * p[1] * u.ratio, 100)) }))
    }));

    /* 開始時間とスケジュール */
    let starts = [];
    if (!K.noTime) {
      if (K.starts) starts = K.starts(a);
      else if (a.scene === 'night') starts = a.dur <= 3 ? ['19:00', '20:00'] : ['17:30', '18:30'];
      else if (PM(a) && !AM(a)) starts = a.dur <= 2 ? ['17:00', '18:30'] : ['14:00', '15:00'];
      else if (a.dur >= 8) starts = ['7:30', '8:30'];
      else starts = PM(a) ? ['9:00', '13:30'] : ['8:30', '10:00'];
    }
    const minutes = Math.min(a.dur, 16) * 60;
    const schedule = K.schedule.map((s, i) => ({
      offset: Math.round(s[0] * minutes), title: s[1], text: s[2],
      photo: !K.noTime && i > 0 && i < K.schedule.length - 1 ? photos[(i % (photos.length - 1)) + 1] : null
    }));

    /* 体験談 */
    const featured = D.reviews.filter((rv) => rv.act === a.id).map((rv) => ({ title: rv.title, text: rv.text, rate: 5 }));
    const idx = REVIEW_POOL.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    const want = Math.min(a.count, 8);
    const today = new Date();
    const reviews = featured.concat(idx.map((i) => REVIEW_POOL[i])).slice(0, want).map((rv, i) => {
      const posted = new Date(today.getTime() - (2 + i * 9 + Math.floor(r() * 7)) * 86400000);
      const joined = new Date(posted.getTime() - (3 + Math.floor(r() * 12)) * 86400000);
      return {
        title: rv.title, text: rv.text, advice: rv.advice || '',
        rate: rv.rate || (a.rate < 4.2 && r() < 0.3 ? 4 : 5),
        who: rv.who || pick(r, WHO), name: pick(r, NAMES),
        posted: ymd(posted), joined: ymd(joined)
      };
    });

    /* 評価の内訳（★5〜★1） */
    const f5 = Math.max(0.3, Math.min(0.93, (a.rate - 3.55) / 1.4));
    const rest = 1 - f5;
    const dist = [f5, rest * 0.62, rest * 0.24, rest * 0.09, rest * 0.05].map((f) => Math.round(f * a.count));
    dist[0] += a.count - dist.reduce((x, y) => x + y, 0);
    if (dist[0] < 0) { dist[1] += dist[0]; dist[0] = 0; }
    const sub = SUB_LABELS.map((label) => ({ label: label, rate: Math.max(3.5, Math.min(5, Math.round((a.rate + (r() - 0.45) * 0.4) * 10) / 10)) }));
    const whoTags = WHO.slice().sort(() => r() - 0.5).slice(0, 3);

    const lang = a.tags.indexOf('日本語対応あり') >= 0 ? '日本語' : '英語（日本語の案内資料あり）';
    const pickup = a.tags.indexOf('送迎付き') >= 0;

    const d = {
      kind: kindKey,
      photos: photos,
      highlights: K.highlights.slice(0, a.generated ? 3 : 4),
      points: K.points.map(fill),
      overview: [
        { icon: 'pin', label: 'エリア', value: a.loc },
        { icon: 'clock', label: '所要時間', value: a.durLabel },
        { icon: 'calendar', label: '催行日', value: daysLabel(a) },
        { icon: 'globe', label: '言語', value: lang },
        { icon: 'transfer', label: '送迎', value: pickup ? '送迎あり（指定エリア内）' : '送迎なし（現地集合）' }
      ],
      plans: plans,
      units: K.units,
      starts: starts,
      scheduleTitle: K.noTime ? 'ご利用の流れ' : 'スケジュール',
      schedule: schedule,
      meet: pickup ? place + '中心部の指定ホテル、または集合場所（くわしい場所は予約確認メールでご案内します）' : place + '中心部の集合場所（くわしい場所は予約確認メールでご案内します）',
      include: K.include,
      bring: K.bring,
      notes: [
        '予約の受付は、原則として参加日の2日前までです。',
        '最少催行人数に満たない場合、催行を中止することがあります。その際は参加日の3日前までにご連絡します。',
        '交通事情や天候により、内容や所要時間が変わることがあります。',
        '妊娠中の方や健康上の不安がある方は、事前にご相談ください。'
      ],
      faq: (K.noTime ? FAQ_USE : FAQ_JOIN).map((f) => ({ q: f[0], a: f[1] })),
      reviews: reviews,
      dist: dist,
      sub: sub,
      whoTags: whoTags,
      operator: {
        name: D.SITE.company,
        text: D.SITE.company + 'が企画・手配し、現地の提携会社とともに催行します。（この紹介文は仮の文章です。実際の催行体制に合わせて書き換えてください）',
        hours: '9:00〜18:00（現地時間）',
        holiday: r() < 0.5 ? '年中無休' : '日曜・祝日'
      },
      cancel: [['参加日の4日前まで', '無料'], ['参加日の3日前〜2日前', '料金の50%'], ['参加日の前日・当日', '料金の100%']],
      clock: clock
    };
    detailCache[a.id] = d;
    return d;
  }

  /* 一覧ページ上部の紹介文 */
  function intro(resolved, catKey) {
    const where = resolved ? resolved.label : D.regions.map((rg) => rg.label).join('・');
    if (catKey) return where + 'で予約できる「' + CAT_LABEL[catKey] + '」を集めました。料金・所要時間・体験談を見くらべて、旅の予定に合うプランをお選びください。参加日や条件で絞り込むこともできます。';
    return where + 'で楽しめる現地ツアー・アクティビティを集めました。定番の観光から、その土地ならではの体験、便利な送迎やチケットまで、旅のスタイルに合わせて選べます。';
  }

  window.Catalog = {
    tabs: TABS, tab: TAB, tabOf: TAB_OF,
    areas: AREAS, regions: REGIONS, catLabel: CAT_LABEL, week: WEEK, mediaTag: MEDIA_TAG, catInArea: catInArea,
    resolveArea: resolveArea, shortName: shortName,
    base: BASE, all: all, get: get, query: query,
    countByCategory: countByCategory, summary: summary, related: related, siblings: siblings,
    daysLabel: daysLabel, durLabel: durLabel, detail: detail, intro: intro
  };
})();
