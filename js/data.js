/*
 * サイトの中身（文言・一覧データ）はすべてこのファイルにあります。
 * - 会社名やキャッチコピーは SITE を書き換えてください。
 * - 写真は photos.js で管理しています。各アイテムの photo は使う写真（ファイル名または場面）、place はどのエリアの写真を使うかです。
 *   scene は写真が無いときに出す仮イラストの種類です。自前の写真を 1 枚だけ当てるなら img: "images/xxx.jpg" と書きます。
 * - 一覧・詳細ページの元データは activities です。
 * - 掲載しているツアー内容・料金・体験談・評価の数値は、すべて仮のサンプルです。
 *   公開する前に、実際の商品・実際の体験談に差し替えてください。
 */
window.SITE_DATA = {
  SITE: {
    name: 'ルナトラベル',
    nameEn: 'LUNA TRAVEL',
    company: 'ルナトラベル',
    title: '北海道・ドバイの現地ツアー・アクティビティ',     // ブラウザのタブに出るタイトル
    catch: '北海道から、\n世界の旅へ。',   // \n は改行
    sub: '北海道・ドバイの現地ツアー・アクティビティ',
    searchPlaceholder: '行き先、やりたいことから探す',

    /*
     * メディア掲載の表示。
     *  label : バッジに出る文言   tag : activities の tags に入れる目印（付けたツアーにバッジが付きます）
     *  どのツアーに付けるかは activities の tags で決めます（いまは仮に6件に付けています）。
     */
    media: {
      label: '『るるぶドバイ』掲載',
      tag: 'るるぶドバイ掲載',
      title: '『るるぶドバイ』掲載ツアー',
      intro: 'ガイドブック『るるぶドバイ』で紹介されたツアー・アクティビティです。'
    },

    /* false にすると、data.js に書いたツアーだけを表示します（true は、足りないエリア×カテゴリーのサンプルを自動で補います） */
    autoSamples: false,

    app: false,   // true にすると、アプリの案内（トップの帯・右下の案内・フッターのバッジ）を表示します

    /* フッターに出す注意書き。実際の内容に差し替えたら、この行を空（''）にしてください */
    sampleNote: '※ 制作中のサンプル表示です。ツアー内容・料金・体験談・評価の数値は仮のもので、実際の商品ではありません。'
  },

  /*
   * カテゴリー
   *  areas : そのカテゴリーを扱うエリア（省略すると全エリア）
   *  page  : 特集ページがあるカテゴリーは、ナビからそのページへ移動します
   */
  categories: [
    { key: 'tour', label: '観光ツアー' },
    { key: 'desert', label: 'デザートサファリ' },
    { key: 'snow', label: 'スキー・雪遊び' },
    { key: 'flyingdress', label: 'フライングドレス', page: 'flyingdress.html' },
    { key: 'balloon', label: '気球ツアー' },
    { key: 'cruise', label: 'クルーズ' },
    { key: 'activity', label: 'アクティビティ' },
    { key: 'ticket', label: 'テーマパーク・入場券' },
    { key: 'transfer', label: '空港送迎・専用車' },
    { key: 'restaurant', label: 'レストラン予約' },
    { key: 'spa', label: 'スパ・温泉' },
    { key: 'culture', label: '文化体験' },
    { key: 'photo', label: 'ロケーションフォト' },
    { key: 'business', label: 'ビジネス視察' },
    { key: 'event', label: '祭り・イベント' }
  ],

  /*
   * サイト上部のタブ（1つのサイトの中で「何をしたいか」を先に選び、その中で地域から探す形）
   *  cats : そのタブに入るカテゴリー（categories の key）
   *  lead : タブを開いたときのメニューの見出し
   *  href : タブに特集ページがあるときのリンク（無ければ一覧ページ）
   */
  tabs: [
    { key: 'activities', label: 'アクティビティ', icon: 'activity', lead: 'の現地ツアー・体験',
      cats: ['tour', 'snow', 'desert', 'balloon', 'cruise', 'activity', 'ticket', 'restaurant', 'spa', 'culture', 'transfer'] },
    { key: 'photo', label: 'フォト撮影', icon: 'photo', lead: 'のフォト撮影', cats: ['photo', 'flyingdress'] },
    { key: 'business', label: 'ビジネス視察', icon: 'corporate', lead: 'のビジネス視察', cats: ['business'], more: { label: '法人のご相談はこちら', href: 'corporate.html' } },
    { key: 'visa', label: 'ビザ', icon: 'passport', lead: 'のビザ', cats: [], href: 'visa.html' },
    { key: 'events', label: 'イベント', icon: 'event', lead: 'のイベント', cats: ['event'] },
    { key: 'shop', label: 'お土産・雑貨', icon: 'gift', lead: 'のお土産・雑貨', cats: [], href: 'shop.html' }
  ],

  /* イベントの種類（イベントの一覧ページ上部のボタン。activities の etype に key を書きます） */
  eventTypes: [
    { key: 'winter', label: '雪まつり・冬祭り', icon: 'snow' },
    { key: 'countdown', label: '年越しカウントダウン', icon: 'event' },
    { key: 'fireworks', label: '花火', icon: 'spark' },
    { key: 'light', label: 'イルミネーション', icon: 'spark' },
    { key: 'flower', label: '花の見頃', icon: 'spa' },
    { key: 'food', label: 'グルメフェス', icon: 'restaurant' },
    { key: 'market', label: 'マーケット・夜市', icon: 'ticket' },
    { key: 'harvest', label: '収穫祭・季節の味覚', icon: 'restaurant' },
    { key: 'sports', label: 'スポーツ観戦', icon: 'activity' },
    { key: 'music', label: '音楽・ライブ', icon: 'music' },
    { key: 'culture', label: '伝統・文化行事', icon: 'culture' },
    { key: 'shopping', label: 'ショッピングフェス', icon: 'tour' },
    /* ドバイで多い種類 */
    { key: 'cruise', label: 'ダウ船・ディナークルーズ', icon: 'cruise' },
    { key: 'yacht', label: 'ヨット貸切', icon: 'cruise' },
    { key: 'desertnight', label: '砂漠の夜・キャンプ', icon: 'desert' },
    { key: 'skyview', label: '展望台・夜景', icon: 'globe' },
    { key: 'themepark', label: 'テーマパーク', icon: 'ticket' },
    { key: 'beach', label: 'ビーチ・ウォーター', icon: 'activity' },
    { key: 'expo', label: '展示会・見本市', icon: 'corporate' },
    { key: 'premium', label: 'プレミアム体験', icon: 'heart' }
  ],
  /* 地域ごとのボタンの並び順（ここに無い種類は、その後ろに上の順で並びます） */
  eventTypeOrder: {
    'ドバイ': ['cruise', 'desertnight', 'skyview', 'yacht', 'countdown', 'fireworks', 'themepark', 'beach', 'shopping', 'food', 'premium', 'music', 'sports', 'culture', 'light', 'expo'],
    'JAPAN Hokkaido': ['winter', 'light', 'flower', 'harvest', 'food', 'fireworks', 'countdown', 'culture', 'music', 'sports', 'market']
  },

  /*
   * ビザ（visa.html で使います。Rayna Tours のビザページの構成を参考にした、国ごとの案内）
   *  料金・日数・条件はすべて仮のサンプルです。ビザの要否や条件は国籍・時期で変わるため、公開前に大使館などの最新情報で確認してください。
   *  types : [種類, 滞在できる日数, 入国回数, 手続きの目安, 料金（円・税込）]
   */
  visas: [
    {
      key: 'uae', name: 'UAE（ドバイ・アブダビ）', short: 'UAEビザ', kicker: 'DUBAI VISA', photo: 'dubai-skyline-clouds', place: 'ドバイ', scene: 'tower',
      catch: 'ドバイ・アブダビへのビザを、オンラインで申請サポート',
      who: '日本国籍の方は、観光や短期の商用なら到着時に滞在が許可され、事前のビザは不要とされています。日本国籍以外の方（ご同行のご家族、外国籍の社員の方など）のビザ申請を代行します。',
      types: [
        ['観光ビザ 30日（1回入国）', '30日', '1回', '3〜4営業日', 19800],
        ['観光ビザ 60日（1回入国）', '60日', '1回', '3〜4営業日', 34800],
        ['観光ビザ 30日（複数回入国）', '30日', '複数回', '4〜5営業日', 52800],
        ['乗り継ぎビザ 48時間', '48時間', '1回', '2〜3営業日', 9800]
      ],
      docs: ['パスポートの顔写真ページ（残り6か月以上の有効期限）', '顔写真（白い背景・最近6か月以内に撮影）', '往復の航空券の予約内容', 'ホテルの予約確認書、または滞在先の住所', '国籍によっては、日本の在留カードの写し'],
      terms: ['ビザが発給されても、入国の可否は現地の入国審査で決まります。', '申請の結果（不許可を含む）や審査の期間は、現地の当局が判断します。不許可の場合も、手数料はお返しできません。', '申請後の内容の変更・取り消しはできません。日程が決まってからお申し込みください。'],
      faq: [
        ['日本のパスポートでもビザは必要ですか？', '観光や短期の商用であれば、到着時に滞在が許可されるため、多くの場合は事前のビザは不要とされています。条件は変わることがあるため、ご出発前に最新情報を確認してご案内します。'],
        ['子どもや赤ちゃんにもビザは必要ですか？', 'ビザが必要な国籍の場合は、年齢にかかわらずお一人ずつ申請が必要です。'],
        ['何日前までに申し込めばよいですか？', 'ご出発の2週間前までをおすすめしています。混み合う時期は、さらに早めのお申し込みをお願いします。'],
        ['発給されたビザはどう受け取りますか？', 'PDFのデータをメールでお送りします。印刷して、パスポートと一緒にお持ちください。']
      ]
    },
    {
      key: 'japan', name: '日本（北海道への訪日）', short: '訪日ビザ', kicker: 'JAPAN VISA', photo: 'hokkaido-otaru-canal-snow', place: 'JAPAN Hokkaido', scene: 'city',
      catch: '海外のお客様の北海道旅行・視察に、日本側の書類をご用意',
      who: '海外から北海道を訪れるお客様向けです。訪日ビザの申請は、ご本人がお住まいの国の日本大使館・総領事館で行います。当社は、申請に使う日本側の書類（招へい理由書・滞在予定表など）の作成をお手伝いします。北海道では、提携先の日本信達株式会社（小樽）が現地の受け入れを担当します。',
      types: [
        ['観光（短期滞在）の書類作成', '最長90日', '1回', '5〜7営業日', 14800],
        ['商用・視察（短期滞在）の書類作成', '最長90日', '1回', '5〜7営業日', 24800],
        ['ビジネス視察ツアーと同時申し込み', '最長90日', '1回', '5〜7営業日', 9800]
      ],
      docs: ['パスポートの顔写真ページ', '旅行の日程（決まっている範囲で）', '訪問の目的（観光・視察・商談など）', '視察・商談の場合は、お勤め先と訪問先の情報'],
      terms: ['ビザの審査・発給は、日本大使館・総領事館が行います。当社は書類の作成をお手伝いするもので、発給を約束するものではありません。', 'ビザが不要な国・地域の方は、お申し込みの必要はありません。お申し込みの前に確認してご案内します。', '書類の作成後の取り消しは、作成手数料をいただきます。'],
      faq: [
        ['どの国の人がビザを必要としますか？', '国籍によって異なります。ビザが不要な国・地域も多いため、まず国籍をお知らせください。必要かどうかを確認してご案内します。'],
        ['北海道でのツアーも一緒に手配できますか？', 'はい。小樽・ニセコ・富良野のツアーや、不動産・農業などのビジネス視察と組み合わせて手配できます。'],
        ['招へい理由書とは何ですか？', '日本側で受け入れる人や会社が、訪問の目的と日程を説明する書類です。申請の内容に合わせて作成します。']
      ]
    }
  ],

  /* ---------- お土産・雑貨（shop.html） ----------
   *  id はユニークに。area は regions のエリア名。cat は shopCats の key。お店の名前はすべて架空のサンプルです。
   *  ways：受け取り方（tour=ツアー中に立ち寄って購入 / hotel=ホテルへお届け / airport=空港で受け取り / ship=日本のご自宅へ発送）
   */
  shopCats: [
    { key: 'sweets', label: 'お菓子・スイーツ', icon: 'gift' },
    { key: 'food', label: 'ご当地グルメ・食品', icon: 'restaurant' },
    { key: 'seafood', label: '海産物', icon: 'cruise' },
    { key: 'dates', label: 'デーツ・スパイス', icon: 'spa' },
    { key: 'craft', label: '工芸品・ガラス', icon: 'spark' },
    { key: 'goods', label: '雑貨・インテリア', icon: 'heart' },
    { key: 'cosme', label: 'コスメ・香り', icon: 'spa' },
    { key: 'fashion', label: '布もの・ファッション', icon: 'tour' }
  ],
  shopWays: { tour: 'ツアー中に立ち寄って購入', hotel: 'ホテルへお届け', airport: '空港で受け取り', ship: '日本のご自宅へ発送' },
  goods: [
    { id: 'g001', name: 'とんぼ玉のストラップ', area: '小樽', cat: 'craft', price: 1800, maker: '小樽運河ガラス工房（架空）', photo: 'hokkaido-otaru-warehouses-snow', place: 'JAPAN Hokkaido', desc: '職人がひとつずつ巻いて作るガラス玉のストラップ。色は雪・海・夕焼けの3種類から選べます。', tags: ['軽くて割れにくい', '色が選べる'], ways: ['tour', 'hotel', 'ship'] },
    { id: 'g002', name: '手吹きガラスのぐい呑み', area: '小樽', cat: 'craft', price: 4800, maker: '小樽運河ガラス工房（架空）', photo: 'hokkaido-otaru-canal-night', place: 'JAPAN Hokkaido', desc: '運河の夜をイメージした青いぐい呑み。木箱入りで、贈り物にも向いています。', tags: ['木箱入り', '名入れ可'], ways: ['tour', 'ship'] },
    { id: 'g003', name: 'ミルククッキー「雪の便り」20枚入り', area: '札幌', cat: 'sweets', price: 1600, maker: 'さっぽろ雪路菓子店（架空）', photo: 'hokkaido-sapporo-odori-winter', place: 'JAPAN Hokkaido', desc: '北海道の牛乳とバターを使ったさくさくのクッキー。個包装で配りやすいサイズです。', tags: ['個包装', '日持ち60日', '常温'], ways: ['tour', 'hotel', 'airport', 'ship'] },
    { id: 'g004', name: '濃厚チョコのラングドシャ 18枚入り', area: '札幌', cat: 'sweets', price: 1400, maker: 'さっぽろ雪路菓子店（架空）', photo: 'hokkaido-sapporo-illumination', place: 'JAPAN Hokkaido', desc: '薄く焼いた生地でホワイトチョコをはさんだ定番のお菓子。', tags: ['個包装', '日持ち90日', '常温'], ways: ['tour', 'hotel', 'airport', 'ship'] },
    { id: 'g005', name: 'ラベンダーのサシェ（香り袋）', area: '富良野・美瑛', cat: 'cosme', price: 1200, maker: 'ふらの香り工房（架空）', photo: 'hokkaido-furano-lavender', place: 'JAPAN Hokkaido', desc: '富良野で育てたラベンダーを詰めた香り袋。クローゼットや枕元に。', tags: ['軽い', '香りが約6か月'], ways: ['tour', 'hotel', 'ship'] },
    { id: 'g006', name: 'ラベンダーのハンドクリーム', area: '富良野・美瑛', cat: 'cosme', price: 1500, maker: 'ふらの香り工房（架空）', photo: 'hokkaido-furano-flower-fields', place: 'JAPAN Hokkaido', desc: 'ラベンダーの精油を使った、べたつきにくいハンドクリーム。', tags: ['機内持ち込み可', '50g'], ways: ['tour', 'hotel', 'airport', 'ship'] },
    { id: 'g007', name: '牧場の熟成チーズ 3種詰め合わせ', area: '十勝・道東', cat: 'food', price: 3800, maker: '十勝ひだまり牧場（架空）', photo: 'hokkaido-farm-horses', place: 'JAPAN Hokkaido', desc: '十勝の牧場で作ったチーズの食べくらべセット。保冷バッグに入れてお渡しします。', tags: ['冷蔵', '日持ち30日'], ways: ['tour', 'ship'] },
    { id: 'g008', name: 'ボイルたらばがに 1kg（ご自宅へ発送）', area: '十勝・道東', cat: 'seafood', price: 12800, maker: '北の海の幸市場（架空）', photo: 'hokkaido-food-king-crab', place: 'JAPAN Hokkaido', desc: 'ゆでてから急速冷凍したたらばがに。旅行のあと、ご自宅にお届けします。', tags: ['冷凍', '発送のみ'], ways: ['ship'] },
    { id: 'g009', name: 'いくら醤油漬け 250g', area: '小樽', cat: 'seafood', price: 4500, maker: '北の海の幸市場（架空）', photo: 'hokkaido-food-kaisendon', place: 'JAPAN Hokkaido', desc: '小樽の市場で人気の醤油漬け。ご飯にのせるだけで海鮮丼になります。', tags: ['冷凍', '日持ち60日'], ways: ['tour', 'ship'] },
    { id: 'g010', name: '札幌味噌ラーメン 3食入り', area: '札幌', cat: 'food', price: 1200, maker: '札幌らーめん横丁本舗（架空）', photo: 'hokkaido-food-ramen', place: 'JAPAN Hokkaido', desc: '人気店の味を再現した生麺タイプ。スープ付きでおうちでも本格的な一杯に。', tags: ['常温', '日持ち45日'], ways: ['tour', 'hotel', 'airport', 'ship'] },
    { id: 'g011', name: '羊蹄山の木彫りコースター 2枚組', area: 'ニセコ', cat: 'goods', price: 2800, maker: 'ニセコ木工舎（架空）', photo: 'hokkaido-niseko-yotei-sunset', place: 'JAPAN Hokkaido', desc: '地元の木材に羊蹄山の形を彫ったコースター。使うほどに色が深まります。', tags: ['軽い', '2枚組'], ways: ['tour', 'hotel', 'ship'] },
    { id: 'g012', name: '青い池の手ぬぐい', area: '富良野・美瑛', cat: 'fashion', price: 1100, maker: 'びえい染め工房（架空）', photo: 'hokkaido-biei-blue-pond', place: 'JAPAN Hokkaido', desc: '美瑛の青い池の色を写した手ぬぐい。スカーフや飾り布にも使えます。', tags: ['軽い', '綿100%'], ways: ['tour', 'hotel', 'ship'] },
    { id: 'g101', name: 'チョコがけデーツ 詰め合わせ 24粒', area: 'ダウンタウン', cat: 'dates', price: 2800, maker: 'ナツメ・デーツハウス（架空）', photo: 'food-dates-bowl', desc: '種を抜いたデーツにナッツを詰め、チョコでコーティングしました。箱入りで配りやすいお土産です。', tags: ['箱入り', '日持ち90日'], ways: ['tour', 'hotel', 'airport'] },
    { id: 'g102', name: '大粒デーツ（メジュール種）1kg', area: 'オールドドバイ', cat: 'dates', price: 3800, maker: 'スーク・アル・ナツメ（架空）', photo: 'food-dates-coffee', desc: 'ねっとり甘い大粒のデーツ。アラビックコーヒーと一緒にどうぞ。', tags: ['日持ち6か月', '常温'], ways: ['tour', 'hotel', 'airport'] },
    { id: 'g103', name: 'スパイスのミックスセット 6種', area: 'オールドドバイ', cat: 'dates', price: 1800, maker: 'スパイス・スーク商会（架空）', photo: 'dubai-souk-spices', desc: 'サフラン・カルダモン・ザアタルなど、中東料理に使う6種のスパイス。レシピカード付き。', tags: ['軽い', 'レシピ付き'], ways: ['tour', 'hotel'] },
    { id: 'g104', name: 'アラビックコーヒーとダッラ（ポット）のセット', area: 'オールドドバイ', cat: 'goods', price: 6800, maker: 'スーク・アル・ナツメ（架空）', photo: 'food-dates-dallah', desc: '伝統的な真ちゅうのコーヒーポットと、カルダモン入りのコーヒー豆のセット。', tags: ['飾りにもなる', '重さ約800g'], ways: ['tour', 'hotel'] },
    { id: 'g105', name: 'ピスタチオのバクラヴァ 24個', area: 'ダウンタウン', cat: 'sweets', price: 3200, maker: 'サフラン・スイーツ（架空）', photo: 'food-baklava-tray', desc: '薄いパイ生地にピスタチオを重ねて焼いた中東の伝統菓子。', tags: ['箱入り', '日持ち14日'], ways: ['tour', 'hotel', 'airport'] },
    { id: 'g106', name: 'ウード（香木）の香水オイル 12ml', area: 'オールドドバイ', cat: 'cosme', price: 5800, maker: 'アル・オウド香房（架空）', photo: 'dubai-souk-spices-2', desc: '中東で親しまれる香木ウードの香りのオイル。少しの量で長く香ります。', tags: ['機内持ち込み可', 'アルコール不使用'], ways: ['tour', 'hotel', 'airport'] },
    { id: 'g107', name: 'らくだミルクのチョコレート', area: 'ドバイ砂漠', cat: 'sweets', price: 1500, maker: 'デザート・ミルク・カカオ（架空）', photo: 'dubai-desert-camels', desc: 'らくだのミルクを使った、やさしい甘さのチョコレート。', tags: ['日持ち6か月', '暑さに注意'], ways: ['tour', 'hotel', 'airport'] },
    { id: 'g108', name: 'モザイクガラスのランプ', area: 'オールドドバイ', cat: 'goods', price: 7800, maker: 'ランタン・バザール（架空）', photo: 'dubai-camp-tent', desc: '色ガラスを組み合わせたランプ。灯すと壁に模様が映ります。割れないように梱包します。', tags: ['梱包付き', '日本の電圧で使える'], ways: ['tour', 'hotel'] },
    { id: 'g109', name: 'パシュミナのストール', area: 'オールドドバイ', cat: 'fashion', price: 4800, maker: 'クリーク・テキスタイル（架空）', photo: 'dubai-creek-colorful', desc: 'やわらかく軽いストール。モスク見学のときの肩かけにも使えます。', tags: ['軽い', '8色'], ways: ['tour', 'hotel', 'airport'] },
    { id: 'g110', name: 'ブルジュ・ハリファのミニチュア', area: 'ダウンタウン', cat: 'goods', price: 1900, maker: 'スカイライン・ギフト（架空）', photo: 'dubai-skyline-clear', desc: '世界一高いビルを小さな置物に。台座に名前を入れられます。', tags: ['名入れ可', '高さ15cm'], ways: ['tour', 'hotel', 'airport'] },
    { id: 'g111', name: '砂漠の砂のサンドボトル（名前入れ）', area: 'ドバイ砂漠', cat: 'craft', price: 2400, maker: 'デザート・アート工房（架空）', photo: 'dubai-desert-dusk', desc: '色とりどりの砂で、らくだや砂丘の絵を描くボトル。目の前で名前を入れてくれます。', tags: ['名入れ', '約15分で完成'], ways: ['tour'] },
    { id: 'g112', name: 'フランキンセンス（乳香）とバーナーのセット', area: 'オールドドバイ', cat: 'cosme', price: 3600, maker: 'アル・オウド香房（架空）', photo: 'dubai-souk-spices', desc: '中東で古くから焚かれてきた乳香と、小さな香炉のセット。', tags: ['燃やして香りを楽しむ'], ways: ['tour', 'hotel'] }
  ],

  /* カテゴリーナビの先頭・末尾に置くリンク（link: 一覧ページの条件 ／ href: ページ） */
  navLinks: {
    first: [{ key: 'media', label: 'るるぶドバイ掲載', link: { tags: 'るるぶドバイ掲載' } }],
    last: [{ key: 'corporate', label: '法人のお客様', href: 'corporate.html' }]
  },

  /*
   * 行き先とエリア（「エリアから探す」・一覧ページ・トップページで使います）
   * いまはドバイだけを扱っています。国や都市を増やすときは、regions に { label, sub, areas } を足してください。
   * エリア名を変えるときは、activities の area も同じ名前にしてください。
   */
  regions: [
    { label: 'JAPAN Hokkaido', sub: '日本・北海道', partner: '提携：日本信達株式会社（小樽）', areas: ['小樽', '札幌', 'ニセコ', '富良野・美瑛', '十勝・道東'] },
    { label: 'ドバイ', sub: 'UAE・アラブ首長国連邦', areas: ['ダウンタウン', 'オールドドバイ', 'ドバイ・マリーナ', 'パーム・ジュメイラ', 'ドバイ砂漠', '近郊・日帰り'] }
  ],

  /* 別の呼び名 → 上の正式な名前（検索やリンクで使えます） */
  areaAlias: {
    '北海道': 'JAPAN Hokkaido', 'japan hokkaido': 'JAPAN Hokkaido', 'hokkaido': 'JAPAN Hokkaido', '日本': 'JAPAN Hokkaido', 'japan': 'JAPAN Hokkaido', 'otaru': '小樽', 'sapporo': '札幌', 'niseko': 'ニセコ',
    '富良野': '富良野・美瑛', '美瑛': '富良野・美瑛', '上富良野': '富良野・美瑛', '十勝': '十勝・道東', '道東': '十勝・道東', '知床': '十勝・道東', '倶知安': 'ニセコ',
    'uae': 'ドバイ', 'UAE': 'ドバイ', 'ＵＡＥ': 'ドバイ', 'アラブ首長国連邦': 'ドバイ', 'dubai': 'ドバイ',
    'ダウンタウン・ドバイ': 'ダウンタウン', 'ブルジュ・ハリファ周辺': 'ダウンタウン',
    '旧市街': 'オールドドバイ', 'デイラ': 'オールドドバイ', 'バール・ドバイ': 'オールドドバイ', 'ドバイ・クリーク': 'オールドドバイ',
    'マリーナ': 'ドバイ・マリーナ', 'パーム': 'パーム・ジュメイラ', 'ジュメイラ': 'パーム・ジュメイラ',
    '砂漠': 'ドバイ砂漠', '日帰り': '近郊・日帰り', '近郊': '近郊・日帰り'
  },

  /* 検索欄の「人気の行き先」 */
  popularAreas: ['小樽', 'ニセコ', '富良野・美瑛', '札幌', 'ドバイ砂漠', 'ダウンタウン', 'オールドドバイ', 'ドバイ・マリーナ', 'パーム・ジュメイラ', '近郊・日帰り'],

  /*
   * アクティビティ（一覧・詳細ページのもとになるデータ）
   *  area : regions に出てくるエリア名と同じ名前にします   cat : categories の key
   *  city : ドバイの外へ出かけるツアーの行き先（表示と検索に使います）   place : 写真を探すエリア（photos.js の名前）
   *  price: 大人1名の料金（円）   from: true で「~」を表示
   *  dur  : 所要時間（時間）   off : 割引率（%）を入れると「キャンペーン中」になります
   *  days : 催行する曜日（0=日 … 6=土）。省略すると毎日催行
   *  tags : 絞り込みに使う目印。'るるぶドバイ掲載' を入れると掲載バッジが付きます
   */
  activities: [
    /* ---------- 北海道（提携先：日本信達株式会社・小樽。内容・料金は仮のサンプル） ---------- */
    /* アクティビティ */
    { id: 'h001', title: '【小樽】運河クルーズと堺町通り散策 半日ツアー＜日本語・英語・中国語ガイド＞', area: '小樽', place: 'JAPAN Hokkaido', photo: 'hokkaido-otaru-canal-snow', scene: 'lagoon', cat: 'tour', price: 8800, from: true, rate: 4.7, count: 612, dur: 4, tags: ['日本語対応あり', '午前', '午後'], off: 10 },
    { id: 'h002', title: '【小樽】夜の運河ガス灯さんぽと寿司カウンターディナー', area: '小樽', place: 'JAPAN Hokkaido', photo: 'hokkaido-otaru-canal-night', scene: 'night', cat: 'restaurant', price: 14800, rate: 4.8, count: 284, dur: 3, tags: ['食事付き', '午後', '日本語対応あり'] },
    { id: 'h003', title: '【小樽】ガラス工房で吹きガラス体験＜作品は後日お届け＞', area: '小樽', place: 'JAPAN Hokkaido', photo: 'hokkaido-otaru-warehouses-snow', scene: 'city', cat: 'culture', price: 5500, rate: 4.6, count: 198, dur: 1.5, tags: ['午前', '午後'] },
    { id: 'h004', title: '【札幌】市内観光1日ツアー 大通公園・時計台・羊ヶ丘展望台＜昼食付き＞', area: '札幌', place: 'JAPAN Hokkaido', photo: 'hokkaido-sapporo-tv-tower', scene: 'city', cat: 'tour', price: 12800, from: true, rate: 4.5, count: 455, dur: 8, tags: ['送迎付き', '食事付き', '日本語対応あり'] },
    { id: 'h005', title: '【札幌】朝の市場で海鮮丼 市場ガイド付き食べ歩き', area: '札幌', place: 'JAPAN Hokkaido', photo: 'hokkaido-food-kaisendon', scene: 'city', cat: 'restaurant', price: 6800, rate: 4.7, count: 371, dur: 2.5, tags: ['食事付き', '午前', '日本語対応あり'] },
    { id: 'h006', title: '【札幌発】定山渓温泉 日帰り入浴と懐石ランチ＜送迎付き＞', area: '札幌', place: 'JAPAN Hokkaido', photo: 'hokkaido-winter-biei-tree', scene: 'mountain', cat: 'spa', price: 9800, rate: 4.4, count: 166, dur: 6, tags: ['送迎付き', '食事付き'] },
    { id: 'h007', title: '【ニセコ】パウダースノー スキー・スノーボード プライベートレッスン＜2時間＞', area: 'ニセコ', place: 'JAPAN Hokkaido', photo: 'hokkaido-niseko-powder-skiing', scene: 'mountain', cat: 'snow', price: 24800, from: true, rate: 4.9, count: 528, dur: 2, tags: ['貸切', '午前', '午後', '日本語対応あり'], days: [0, 1, 2, 3, 4, 5, 6] },
    { id: 'h008', title: '【ニセコ】羊蹄山を望むスノーシュー・ハイキング＜道具レンタル込み＞', area: 'ニセコ', place: 'JAPAN Hokkaido', photo: 'hokkaido-niseko-yotei-sunset', scene: 'mountain', cat: 'snow', price: 9800, rate: 4.7, count: 233, dur: 3, tags: ['送迎付き', '午前'] },
    { id: 'h009', title: '【ニセコ】尻別川ラフティング 夏の川下り＜初心者歓迎＞', area: 'ニセコ', place: 'JAPAN Hokkaido', photo: 'hokkaido-farm-fields-mountains', scene: 'mountain', cat: 'activity', price: 8500, rate: 4.6, count: 142, dur: 3, tags: ['送迎付き', '午前', '午後'] },
    { id: 'h010', title: '【札幌発】富良野・美瑛 ラベンダー畑と青い池 1日バスツアー＜昼食付き＞', area: '富良野・美瑛', place: 'JAPAN Hokkaido', photo: 'hokkaido-biei-blue-pond', scene: 'mountain', cat: 'tour', price: 13800, from: true, rate: 4.8, count: 903, dur: 10, tags: ['送迎付き', '食事付き', '日本語対応あり'], off: 15 },
    { id: 'h011', title: '【上富良野】フラワーランドかみふらの ラベンダー摘みとポプリづくり体験', area: '富良野・美瑛', place: 'JAPAN Hokkaido', photo: 'hokkaido-furano-lavender', scene: 'mountain', cat: 'culture', price: 3800, rate: 4.7, count: 214, dur: 1.5, tags: ['午前', '午後', '提携施設'] },
    { id: 'h012', title: '【十勝】ばんえい競馬と十勝のチーズ工房めぐり 1日ツアー', area: '十勝・道東', place: 'JAPAN Hokkaido', photo: 'hokkaido-farm-horses', scene: 'mountain', cat: 'tour', price: 15800, rate: 4.5, count: 87, dur: 9, tags: ['送迎付き', '食事付き'] },
    { id: 'h013', title: '【道東】網走 流氷ウォーク＜ドライスーツ貸出・2月限定＞', area: '十勝・道東', place: 'JAPAN Hokkaido', photo: 'hokkaido-winter-drift-ice', scene: 'mountain', cat: 'snow', price: 12000, rate: 4.8, count: 176, dur: 2, tags: ['午前', '午後'] },
    { id: 'h014', title: '新千歳空港 ⇔ ニセコ・小樽 専用車送迎＜スキー板OKの大型車＞', area: 'ニセコ', place: 'JAPAN Hokkaido', photo: 'hokkaido-niseko-ski-lift', scene: 'city', cat: 'transfer', price: 38000, from: true, rate: 4.6, count: 319, dur: 2.5, tags: ['貸切', '送迎付き', '日本語対応あり'] },
    /* フォト撮影 */
    { id: 'h020', title: '【小樽】運河と石造り倉庫で撮る 着物ロケーションフォト＜着付け・データ納品＞', area: '小樽', place: 'JAPAN Hokkaido', photo: 'hokkaido-otaru-warehouses-snow', scene: 'city', cat: 'photo', price: 29800, from: true, rate: 4.9, count: 158, dur: 2, tags: ['貸切', '日本語対応あり', '午前', '午後'] },
    { id: 'h021', title: '【ニセコ】雪原フライングドレス撮影 羊蹄山を背景に＜防寒サポート付き＞', area: 'ニセコ', place: 'JAPAN Hokkaido', photo: 'hokkaido-niseko-yotei-sunset', scene: 'dress', cat: 'flyingdress', price: 44800, from: true, rate: 4.9, count: 64, dur: 3, tags: ['貸切', '送迎付き', '日本語対応あり'] },
    { id: 'h022', title: '【富良野】ラベンダー畑のウェディング・カップルフォト＜7月限定＞', area: '富良野・美瑛', place: 'JAPAN Hokkaido', photo: 'hokkaido-furano-flower-fields', scene: 'mountain', cat: 'photo', price: 39800, from: true, rate: 4.8, count: 92, dur: 2, tags: ['貸切', '午前', '提携施設'] },
    { id: 'h023', title: '【札幌】雪まつりナイトフォトウォーク＜カメラマン同行・2月限定＞', area: '札幌', place: 'JAPAN Hokkaido', photo: 'hokkaido-sapporo-illumination', scene: 'night', cat: 'photo', price: 12800, rate: 4.6, count: 71, dur: 2.5, tags: ['午後'] },
    /* ビジネス視察 */
    { id: 'h030', title: '【ニセコ】リゾート不動産視察ツアー コンドミニアム・別荘地をめぐる＜1泊2日・通訳付き＞', area: 'ニセコ', place: 'JAPAN Hokkaido', photo: 'hokkaido-house-niseko-snow', scene: 'mountain', cat: 'business', price: 98000, from: true, rate: 4.8, count: 46, dur: 30, tags: ['貸切', '送迎付き', '日本語対応あり', '提携先が案内'] },
    { id: 'h031', title: '【小樽】ホテル・不動産開発エリア視察と地元企業との面談アテンド', area: '小樽', place: 'JAPAN Hokkaido', photo: 'hokkaido-otaru-canal-snow', scene: 'city', cat: 'business', price: 68000, from: true, rate: 4.7, count: 22, dur: 6, tags: ['貸切', '送迎付き', '日本語対応あり', '提携先が案内'] },
    { id: 'h032', title: '【富良野・十勝】農業・食品輸出の視察ツアー 農場・加工場・市場をめぐる＜2泊3日＞', area: '富良野・美瑛', place: 'JAPAN Hokkaido', photo: 'hokkaido-farm-wheat', scene: 'mountain', cat: 'business', price: 158000, from: true, rate: 4.6, count: 18, dur: 54, tags: ['貸切', '送迎付き', '日本語対応あり', '提携先が案内'] },
    { id: 'h033', title: '【札幌】企業視察・商談アテンド＜通訳・専用車・訪問先アレンジ＞', area: '札幌', place: 'JAPAN Hokkaido', photo: 'hokkaido-sapporo-odori-winter', scene: 'city', cat: 'business', price: 85000, from: true, rate: 4.5, count: 31, dur: 8, tags: ['貸切', '送迎付き', '日本語対応あり'] },
    { id: 'h034', title: '【ニセコ・小樽】インバウンド観光の現場視察 宿泊施設・スキー場運営の舞台裏', area: 'ニセコ', place: 'JAPAN Hokkaido', photo: 'hokkaido-niseko-ski-lift', scene: 'mountain', cat: 'business', price: 72000, from: true, rate: 4.6, count: 15, dur: 8, tags: ['貸切', '送迎付き', '提携先が案内'] },

    /* イベント（季節の祭り・イベントを見に行くプラン。開催時期は目安） */
    { id: 'h040', title: '【札幌】さっぽろ雪まつり 雪像めぐりと夜のライトアップ観覧ツアー＜2月上旬限定・日本語ガイド＞', area: '札幌', place: 'JAPAN Hokkaido', photo: 'hokkaido-sapporo-illumination', scene: 'night', cat: 'event', price: 9800, rate: 4.7, count: 388, dur: 4, tags: ['日本語対応あり', '午後'], etype: ['winter', 'light'] },
    { id: 'h041', title: '【小樽】雪あかりの路 キャンドルが灯る運河さんぽ＜2月限定・ガイド付き＞', area: '小樽', place: 'JAPAN Hokkaido', photo: 'hokkaido-otaru-canal-night', scene: 'night', cat: 'event', price: 5800, rate: 4.8, count: 241, dur: 2, tags: ['午後'], etype: ['winter', 'light'] },
    { id: 'h042', title: '【富良野】ラベンダーの見頃に合わせた 花畑めぐりと夏の夜市＜7月限定・札幌発＞', area: '富良野・美瑛', place: 'JAPAN Hokkaido', photo: 'hokkaido-furano-flower-fields', scene: 'mountain', cat: 'event', price: 14800, from: true, rate: 4.6, count: 156, dur: 11, tags: ['送迎付き', '食事付き'], etype: ['flower', 'market'] },
    { id: 'h043', title: '【ニセコ】年越しカウントダウン 雪山の花火とナイトスキー＜12/31限定＞', area: 'ニセコ', place: 'JAPAN Hokkaido', photo: 'hokkaido-niseko-ski-lift', scene: 'mountain', cat: 'event', price: 12800, rate: 4.7, count: 64, dur: 4, tags: ['送迎付き', '午後'], etype: ['countdown', 'fireworks'] },
    { id: 'a080', title: '【ドバイ】年越しカウントダウン 花火を海から眺めるディナークルーズ＜12/31限定＞', area: 'ドバイ・マリーナ', cat: 'event', price: 39800, from: true, rate: 4.8, count: 212, scene: 'night', photo: 'night', dur: 4, tags: ['食事付き', '午後', '送迎付き'], etype: ['countdown', 'fireworks', 'cruise'] },
    { id: 'a081', title: '【ドバイ】冬のショッピングフェスティバル 夜の花火とスーク散策ツアー＜12〜1月・日本語ガイド＞', area: 'オールドドバイ', cat: 'event', price: 8800, rate: 4.5, count: 133, scene: 'lantern', photo: 'creek', dur: 3, tags: ['日本語対応あり', '午後'], etype: ['shopping', 'fireworks'] },
    { id: 'a082', title: '【ドバイ】競馬の祭典 ワールドカップ観戦プラン＜3月下旬・送迎付き＞', area: 'ダウンタウン', cat: 'event', price: 29800, from: true, rate: 4.6, count: 48, scene: 'tower', photo: 'tower', dur: 7, tags: ['送迎付き', '午後'], etype: ['sports'] },
    { id: 'a083', title: '【ドバイ】冬の野外マーケットで世界の屋台グルメとショー＜11〜4月＞', area: 'ダウンタウン', cat: 'event', price: 6800, rate: 4.4, count: 97, scene: 'night', photo: 'night', dur: 4, tags: ['送迎付き', '午後'], etype: ['market', 'food'] },

    { id: 'h044', title: '【札幌】秋の大通公園グルメフェス 北海道の味を食べ歩き＜9月・ガイド付き＞', area: '札幌', place: 'JAPAN Hokkaido', photo: 'hokkaido-food-kaisendon', scene: 'city', cat: 'event', price: 7800, rate: 4.7, count: 302, dur: 3, tags: ['食事付き', '日本語対応あり', '午前', '午後'], etype: ['food', 'harvest'] },
    { id: 'h045', title: '【札幌】初夏のよさこい踊りの祭り 観覧席付きプラン＜6月＞', area: '札幌', place: 'JAPAN Hokkaido', photo: 'hokkaido-sapporo-tv-tower', scene: 'city', cat: 'event', price: 6800, rate: 4.5, count: 118, dur: 3, tags: ['午前', '午後'], etype: ['culture', 'music'] },
    { id: 'h046', title: '【小樽】夏の港まつり 花火と運河の夜さんぽ＜7月下旬＞', area: '小樽', place: 'JAPAN Hokkaido', photo: 'hokkaido-otaru-canal-night', scene: 'night', cat: 'event', price: 6800, rate: 4.6, count: 97, dur: 3, tags: ['午後'], etype: ['fireworks', 'culture'] },
    { id: 'h047', title: '【札幌】冬のイルミネーションと夜景ディナー＜11〜3月＞', area: '札幌', place: 'JAPAN Hokkaido', photo: 'hokkaido-sapporo-odori-winter', scene: 'night', cat: 'event', price: 11800, rate: 4.6, count: 174, dur: 3, tags: ['食事付き', '午後'], etype: ['light', 'winter'] },
    { id: 'h048', title: '【札幌】プロ野球観戦とスタジアムグルメ＜4〜9月・送迎付き＞', area: '札幌', place: 'JAPAN Hokkaido', photo: 'hokkaido-sapporo-tv-tower', scene: 'city', cat: 'event', price: 9800, from: true, rate: 4.4, count: 86, dur: 5, tags: ['送迎付き', '午後'], etype: ['sports'] },
    { id: 'h049', title: '【網走】流氷の冬まつりと観光船＜2月・セットプラン＞', area: '十勝・道東', place: 'JAPAN Hokkaido', photo: 'hokkaido-winter-drift-ice', scene: 'mountain', cat: 'event', price: 13800, rate: 4.7, count: 72, dur: 5, tags: ['午前', '午後'], etype: ['winter'] },
    { id: 'h050', title: '【十勝】秋の収穫祭 じゃがいも掘りとチーズの食べくらべ＜9〜10月＞', area: '十勝・道東', place: 'JAPAN Hokkaido', photo: 'hokkaido-farm-wheat', scene: 'mountain', cat: 'event', price: 8800, rate: 4.6, count: 55, dur: 5, tags: ['食事付き', '午前'], etype: ['harvest', 'food'] },
    { id: 'a084', title: '【ドバイ】冬の野外音楽フェス ライブ観覧と送迎＜1〜2月＞', area: 'ドバイ・マリーナ', cat: 'event', price: 24800, from: true, rate: 4.5, count: 63, scene: 'night', photo: 'night', dur: 6, tags: ['送迎付き', '午後'], etype: ['music', 'beach'] },
    { id: 'a085', title: '【ドバイ】ラマダンの夜 スークの賑わいとイフタールの食事体験', area: 'オールドドバイ', cat: 'event', price: 9800, rate: 4.6, count: 81, scene: 'lantern', photo: 'souk', dur: 3, tags: ['食事付き', '午後', '日本語対応あり'], etype: ['culture', 'food'] },
    { id: 'a086', title: '【ドバイ】春のグルメフェス 人気レストランの食べくらべ＜2〜3月＞', area: 'ダウンタウン', cat: 'event', price: 14800, rate: 4.5, count: 59, scene: 'tower', photo: 'dinner', dur: 3, tags: ['食事付き', '午後'], etype: ['food', 'premium'] },
    { id: 'a087', title: '【ドバイ】ゴルフ・テニスの国際大会 観戦プラン＜1〜2月・送迎付き＞', area: 'ダウンタウン', cat: 'event', price: 19800, from: true, rate: 4.4, count: 34, scene: 'tower', photo: 'tower', dur: 6, tags: ['送迎付き', '午前', '午後'], etype: ['sports'] },

    /* ドバイのイベント（追加分） */
    { id: 'a088', title: '【ドバイ】年越しパーティー 高層ホテルのルーフトップで花火を観覧＜12/31限定・ドリンク付き＞', area: 'ダウンタウン', cat: 'event', price: 58000, from: true, rate: 4.8, count: 142, scene: 'tower', photo: 'dubai-skyline-sunset', dur: 5, tags: ['食事付き', '午後'], etype: ['countdown', 'fireworks', 'premium', 'skyview'] },
    { id: 'a089', title: '【ドバイ】ダウ船ディナークルーズ 冬の夜のライブショー付き＜11〜3月＞', area: 'オールドドバイ', cat: 'event', price: 9800, rate: 4.6, count: 486, scene: 'night', photo: 'cruise', dur: 2.5, tags: ['食事付き', '午後', '送迎付き'], etype: ['cruise', 'music'], off: 10 },
    { id: 'a090', title: '【ドバイ】ヨット貸切 マリーナの夜景とサンセットパーティー＜2時間〜・最大12名＞', area: 'ドバイ・マリーナ', cat: 'event', price: 68000, from: true, rate: 4.9, count: 97, scene: 'night', photo: 'dubai-yacht-skyline', dur: 2, tags: ['貸切', '午後'], etype: ['yacht', 'premium'] },
    { id: 'a091', title: '【ドバイ】砂漠の冬キャンプ 星空とベリーダンス・ファイヤーショー＜11〜3月＞', area: 'ドバイ砂漠', cat: 'event', price: 12800, rate: 4.7, count: 365, scene: 'desert', photo: 'camp', dur: 6, tags: ['送迎付き', '食事付き', '午後'], etype: ['desertnight', 'music'] },
    { id: 'a092', title: '【ドバイ】噴水ショーと展望台からの夜景 ナイトツアー＜日本語ガイド＞', area: 'ダウンタウン', cat: 'event', price: 11800, rate: 4.6, count: 278, scene: 'night', photo: 'dubai-skyline-night', dur: 3, tags: ['日本語対応あり', '午後', '送迎付き'], etype: ['skyview', 'light'] },
    { id: 'a093', title: '【ドバイ】冬のライトアート祭り 光の作品をめぐる夜の街歩き＜2月＞', area: 'オールドドバイ', cat: 'event', price: 6800, rate: 4.5, count: 88, scene: 'lantern', photo: 'creek', dur: 2.5, tags: ['午後'], etype: ['light', 'culture'] },
    { id: 'a094', title: '【ドバイ】テーマパークの冬季イベント 入場券と送迎のセット＜11〜2月＞', area: 'ダウンタウン', cat: 'event', price: 15800, from: true, rate: 4.4, count: 156, scene: 'night', photo: 'night', dur: 6, tags: ['送迎付き', '午後'], etype: ['themepark'] },
    { id: 'a095', title: '【ドバイ】ビーチの夕暮れパーティー 音楽と屋台グルメ＜10〜4月・週末＞', area: 'パーム・ジュメイラ', cat: 'event', price: 7800, rate: 4.5, count: 121, scene: 'beach', photo: 'beach', dur: 4, tags: ['午後'], etype: ['beach', 'music', 'food'] },
    { id: 'a096', title: '【ドバイ】ショッピング期間限定 リムジンで回る買い物と夜景＜12〜1月・貸切＞', area: 'ダウンタウン', cat: 'event', price: 48000, from: true, rate: 4.7, count: 43, scene: 'tower', photo: 'car', dur: 4, tags: ['貸切', '送迎付き', '午後'], etype: ['shopping', 'premium'] },
    { id: 'a097', title: '【ドバイ】国際展示会・見本市の視察アテンド＜通訳・専用車＞', area: 'ダウンタウン', cat: 'event', price: 45000, from: true, rate: 4.6, count: 29, scene: 'city', photo: 'meeting', dur: 8, tags: ['貸切', '送迎付き', '日本語対応あり'], etype: ['expo'] },
    { id: 'a098', title: '【ドバイ】ウォーターパークのナイトオープン 入場券と送迎＜夏季限定＞', area: 'パーム・ジュメイラ', cat: 'event', price: 13800, rate: 4.4, count: 74, scene: 'beach', photo: 'beach', dur: 5, tags: ['送迎付き', '午後'], etype: ['beach', 'themepark'] },
    { id: 'a099', title: '【ドバイ】気球フライトと砂漠の朝食フェス＜冬季・週末限定＞', area: 'ドバイ砂漠', cat: 'event', price: 39800, from: true, rate: 4.8, count: 112, scene: 'balloon', photo: 'balloon', dur: 5, tags: ['送迎付き', '食事付き', '午前'], etype: ['desertnight', 'premium', 'food'] },
    { id: 'a100', title: '【ドバイ】ラクダレース観戦と砂漠の伝統文化めぐり＜冬季＞', area: 'ドバイ砂漠', cat: 'event', price: 14800, rate: 4.5, count: 52, scene: 'desert', photo: 'dubai-desert-camels', dur: 5, tags: ['送迎付き', '午前', '日本語対応あり'], etype: ['sports', 'culture'] },

    /* ---------- ドバイのビジネス視察（仮のサンプル） ---------- */
    { id: 'a070', title: '【ドバイ】不動産視察ツアー ダウンタウン・マリーナの物件とモデルルーム＜日本語案内＞', area: 'ダウンタウン', cat: 'business', price: 88000, from: true, rate: 4.7, count: 58, scene: 'tower', photo: 'property', dur: 8, tags: ['貸切', '送迎付き', '日本語対応あり'] },
    { id: 'a071', title: '【ドバイ】市場調査・企業視察アテンド＜通訳・専用車・訪問先アレンジ＞', area: 'ダウンタウン', cat: 'business', price: 92000, from: true, rate: 4.6, count: 27, scene: 'city', photo: 'meeting', dur: 8, tags: ['貸切', '送迎付き', '日本語対応あり'] },
    { id: 'a072', title: '【ドバイ発】アブダビ 経済特区・展示会の視察ツアー＜1日・専用車＞', area: '近郊・日帰り', city: 'アブダビ', place: 'アブダビ', cat: 'business', price: 98000, from: true, rate: 4.5, count: 12, scene: 'tower', photo: 'tower', dur: 10, tags: ['貸切', '送迎付き', '日本語対応あり'] },
    /* ---------- ドバイ砂漠 ---------- */
    { id: 'a001', title: '【ドバイ発】デザートサファリ 4WD砂丘ドライブ・ラクダ乗り・BBQディナー＜ホテル送迎付き＞', area: 'ドバイ砂漠', cat: 'desert', price: 9800, from: true, rate: 4.7, count: 1840, scene: 'desert', photo: 'dubai-desert-4wd', dur: 6, tags: ['送迎付き', '食事付き', '午後', 'るるぶドバイ掲載'], off: 10 },
    { id: 'a002', title: '【ドバイ】フライングドレス撮影 砂漠で風になびくドレスフォト＜ドレス・送迎付き＞', area: 'ドバイ砂漠', cat: 'flyingdress', price: 39800, from: true, rate: 4.9, count: 326, scene: 'dress', photo: 'dress-figure-dune-ridge', dur: 3, tags: ['貸切', '送迎付き', '日本語対応あり', 'るるぶドバイ掲載'] },
    { id: 'a006', title: 'ドバイ熱気球フライト 砂漠の朝日と鷹匠ショー＜朝食・送迎付き＞', area: 'ドバイ砂漠', cat: 'balloon', price: 42800, from: true, rate: 4.8, count: 418, scene: 'balloon', photo: 'dubai-balloon-pair', dur: 5, tags: ['送迎付き', '食事付き', '午前', 'るるぶドバイ掲載'] },
    { id: 'a009', title: '砂漠のプライベートディナー 星空の下で味わうアラビア料理＜送迎付き＞', area: 'ドバイ砂漠', cat: 'restaurant', price: 26800, from: true, rate: 4.8, count: 152, scene: 'night', photo: 'dubai-camp-tent', dur: 5, tags: ['貸切', '送迎付き', '食事付き', '午後', 'るるぶドバイ掲載'] },
    { id: 'a010', title: 'ドバイ モーニングデザートサファリ サンドボードとラクダ乗り体験', area: 'ドバイ砂漠', cat: 'desert', price: 7600, rate: 4.5, count: 287, scene: 'desert', photo: 'dubai-desert-camels', dur: 4, tags: ['送迎付き', '午前'] },
    { id: 'a019', title: '【ドバイ】フライングドレス サンセット撮影 赤い砂丘プラン＜ドレス付き＞', area: 'ドバイ砂漠', cat: 'flyingdress', price: 42800, from: true, rate: 4.8, count: 57, scene: 'dress', photo: 'dress-red-shawl-dunes', dur: 3, tags: ['貸切', '送迎付き', '午後'] },
    { id: 'a020', title: '【ドバイ】フライングドレス 砂漠の一本道ロケーション撮影＜ドレス付き＞', area: 'ドバイ砂漠', cat: 'flyingdress', price: 36800, from: true, rate: 4.7, count: 84, scene: 'dress', photo: 'dress-red-road-back', dur: 2.5, tags: ['貸切', '送迎付き', '午前', '午後'] },
    { id: 'a021', title: '【ドバイ】ペア・ファミリー フライングドレス撮影＜2名から・ドレス2着＞', area: 'ドバイ砂漠', cat: 'flyingdress', price: 58000, from: true, rate: 4.8, count: 41, scene: 'dress', photo: 'dress-figure-wide-dunes', dur: 3, tags: ['貸切', '送迎付き', '日本語対応あり'] },
    { id: 'a022', title: '貸切デザートサファリ 専用4WDで行く夕暮れの砂丘＜1台貸切・送迎付き＞', area: 'ドバイ砂漠', cat: 'desert', price: 24800, from: true, rate: 4.8, count: 203, scene: 'desert', photo: 'dubai-desert-dusk', dur: 5, tags: ['貸切', '送迎付き', '午後'] },
    { id: 'a023', title: 'プレミアム砂漠キャンプ ファイヤーショーとコースディナー＜送迎付き＞', area: 'ドバイ砂漠', cat: 'desert', price: 16800, from: true, rate: 4.6, count: 312, scene: 'night', photo: 'dubai-camp-fireshow', dur: 6, tags: ['送迎付き', '食事付き', '午後'] },
    { id: 'a024', title: '砂漠バギー（ATV）体験 砂丘を自分で走る＜初心者歓迎・送迎付き＞', area: 'ドバイ砂漠', cat: 'activity', price: 12800, from: true, rate: 4.5, count: 268, scene: 'desert', photo: 'dubai-desert-tracks', dur: 3, tags: ['送迎付き', '午前', '午後'], off: 5 },
    { id: 'a025', title: 'サンセット ラクダトレッキング 砂丘をゆっくり歩く夕暮れ', area: 'ドバイ砂漠', cat: 'desert', price: 9200, rate: 4.4, count: 96, scene: 'desert', photo: 'dubai-desert-camels-sunset', dur: 3, tags: ['送迎付き', '午後'] },
    { id: 'a026', title: 'ドバイ熱気球フライト 少人数バスケットのコンフォートプラン', area: 'ドバイ砂漠', cat: 'balloon', price: 56800, from: true, rate: 4.8, count: 63, scene: 'balloon', photo: 'dubai-balloon-single', dur: 5, tags: ['送迎付き', '食事付き', '午前'], days: [0, 3, 5, 6] },
    { id: 'a027', title: '砂丘の夕景フォトツアー カメラマンが案内する撮影スポット', area: 'ドバイ砂漠', cat: 'photo', price: 19800, from: true, rate: 4.7, count: 52, scene: 'desert', photo: 'uae-dune-sunset', dur: 4, tags: ['送迎付き', '午後', '日本語対応あり'] },

    /* ---------- ダウンタウン ---------- */
    { id: 'a003', title: 'ドバイ市内1日観光ツアー 旧市街・スーク・ブルジュ・ハリファ展望台＜日本語ガイド＞', area: 'ダウンタウン', cat: 'tour', price: 18800, from: true, rate: 4.6, count: 912, scene: 'tower', photo: 'dubai-skyline-highway', dur: 8, tags: ['送迎付き', '食事付き', '日本語対応あり', 'るるぶドバイ掲載'] },
    { id: 'a007', title: 'ブルジュ・ハリファ展望台 入場チケット＜124・125階／日時指定＞', area: 'ダウンタウン', cat: 'ticket', price: 6800, from: true, rate: 4.5, count: 2310, scene: 'tower', photo: 'dubai-skyline-clear', dur: 1.5, tags: [] },
    { id: 'a008', title: 'ドバイ空港⇔市内ホテル 専用車送迎＜日本語で予約OK・24時間対応＞', area: 'ダウンタウン', cat: 'transfer', price: 7800, from: true, rate: 4.6, count: 534, scene: 'tower', photo: 'car-limo-interior', dur: 1, tags: ['貸切', '送迎付き'] },
    { id: 'a017', title: 'ドバイ 伝統ハマムスパ あかすりと泡マッサージ＜90分＞', area: 'ダウンタウン', cat: 'spa', price: 14800, rate: 4.6, count: 143, scene: 'lantern', photo: 'hammam-dome', dur: 1.5, tags: ['午前', '午後'] },
    { id: 'a030', title: 'ブルジュ・ハリファ展望台 サンセット時間帯チケット＜148階ラウンジ付き＞', area: 'ダウンタウン', cat: 'ticket', price: 19800, from: true, rate: 4.7, count: 486, scene: 'tower', photo: 'dubai-skyline-sunset', dur: 1.5, tags: ['午後'] },
    { id: 'a031', title: 'ドバイ夜景ドライブツアー 噴水ショーと高層ビルのライトアップ＜日本語ガイド＞', area: 'ダウンタウン', cat: 'tour', price: 12800, from: true, rate: 4.6, count: 274, scene: 'night', photo: 'dubai-skyline-night', dur: 4, tags: ['送迎付き', '午後', '日本語対応あり'] },
    { id: 'a032', title: 'ダウンタウンの夜景レストラン 噴水が見える席でコースディナー', area: 'ダウンタウン', cat: 'restaurant', price: 18800, from: true, rate: 4.5, count: 187, scene: 'night', photo: 'dinner-glasses-lights', dur: 2, tags: ['食事付き', '午後'] },
    { id: 'a033', title: 'ホテルスパ 全身トリートメント＜90分・ダウンタウン＞', area: 'ダウンタウン', cat: 'spa', price: 21800, rate: 4.7, count: 74, scene: 'lantern', photo: 'spa-treatment-room', dur: 1.5, tags: ['午前', '午後'] },
    { id: 'a034', title: '専用車チャーター 日本語ドライバーガイド付き＜4時間・行き先自由＞', area: 'ダウンタウン', cat: 'transfer', price: 32800, from: true, rate: 4.8, count: 118, scene: 'tower', photo: 'car-black-vehicle', dur: 4, tags: ['貸切', '送迎付き', '日本語対応あり'] },
    { id: 'a035', title: 'はじめてのドバイ半日観光 ダウンタウンとジュメイラの見どころ＜日本語ガイド＞', area: 'ダウンタウン', cat: 'tour', price: 9800, from: true, rate: 4.5, count: 356, scene: 'tower', photo: 'dubai-skyline-clouds', dur: 4, tags: ['送迎付き', '午前', '日本語対応あり'] },

    /* ---------- オールドドバイ ---------- */
    { id: 'a018', title: '【ドバイ】ロケーションフォト撮影 旧市街とクリーク＜カメラマン同行＞', area: 'オールドドバイ', cat: 'photo', price: 24800, from: true, rate: 4.8, count: 96, scene: 'tower', photo: 'dubai-creek-colorful', dur: 2, tags: ['貸切', '日本語対応あり'] },
    { id: 'a040', title: '旧市街ウォーキングツアー 渡し舟アブラとスパイススーク・ゴールドスーク', area: 'オールドドバイ', cat: 'tour', price: 6800, from: true, rate: 4.7, count: 648, scene: 'lantern', photo: 'dubai-creek-abra', dur: 3, tags: ['午前', '午後', '日本語対応あり'] },
    { id: 'a041', title: 'ドバイ・クリーク 伝統木造船ダウのディナークルーズ＜ビュッフェ付き＞', area: 'オールドドバイ', cat: 'cruise', price: 7800, rate: 4.3, count: 421, scene: 'night', photo: 'dubai-creek-boats', dur: 2, tags: ['食事付き', '午後'] },
    { id: 'a042', title: 'アラビア文化体験 伝統家屋でいただく郷土料理とコーヒーのおもてなし', area: 'オールドドバイ', cat: 'culture', price: 8800, rate: 4.8, count: 233, scene: 'food:dates', photo: 'food-dates-dallah', dur: 2, tags: ['食事付き', '午前'] },
    { id: 'a043', title: 'スークで食べ歩き ローカルグルメツアー＜5品試食付き＞', area: 'オールドドバイ', cat: 'restaurant', price: 9800, rate: 4.7, count: 164, scene: 'food:mezze', photo: 'food-mezze-platter', dur: 3, tags: ['食事付き', '午後', '日本語対応あり'] },
    { id: 'a044', title: 'アラビア料理クッキングクラス＜スパイス市場の見学・試食付き＞', area: 'オールドドバイ', cat: 'culture', price: 11800, rate: 4.7, count: 88, scene: 'food:mezze', photo: 'food-hummus', dur: 4, tags: ['食事付き', '午前'] },
    { id: 'a045', title: '民族衣装で歩く旧市街 アバヤ・カンドゥーラ試着とクリークの夕景', area: 'オールドドバイ', cat: 'culture', price: 7800, rate: 4.5, count: 59, scene: 'lantern', photo: 'dubai-creek-sunset', dur: 2, tags: ['午後'] },
    { id: 'a046', title: 'スパイススークで選ぶ おみやげ買い物ツアー＜日本語アシスタント同行＞', area: 'オールドドバイ', cat: 'tour', price: 5800, rate: 4.4, count: 132, scene: 'lantern', photo: 'dubai-souk-spices', dur: 2, tags: ['午前', '午後', '日本語対応あり'] },

    /* ---------- ドバイ・マリーナ ---------- */
    { id: 'a005', title: 'ドバイ・マリーナ ディナークルーズ 夜景とビュッフェ＜約2時間＞', area: 'ドバイ・マリーナ', cat: 'cruise', price: 8900, rate: 4.4, count: 640, scene: 'night', photo: 'dubai-marina-dhow-night', dur: 2, tags: ['食事付き', '午後'] },
    { id: 'a050', title: 'プライベートヨットチャーター マリーナからパームへ＜2時間・1隻貸切＞', area: 'ドバイ・マリーナ', cat: 'cruise', price: 68000, from: true, rate: 4.9, count: 107, scene: 'lagoon', photo: 'dubai-yacht-skyline', dur: 2, tags: ['貸切'] },
    { id: 'a051', title: 'マリーナ サンセットクルーズ＜ドリンク付き・約90分＞', area: 'ドバイ・マリーナ', cat: 'cruise', price: 6800, rate: 4.5, count: 298, scene: 'lagoon', photo: 'dubai-boat-dusk', dur: 1.5, tags: ['午後'], off: 10 },
    { id: 'a052', title: 'スピードボートツアー マリーナとパーム・ジュメイラを海から眺める', area: 'ドバイ・マリーナ', cat: 'activity', price: 9800, rate: 4.6, count: 377, scene: 'lagoon', photo: 'dubai-boats-marina', dur: 1.5, tags: ['午前', '午後'] },
    { id: 'a053', title: 'マリーナの夜景ディナー テラス席で楽しむコース料理', area: 'ドバイ・マリーナ', cat: 'restaurant', price: 14800, from: true, rate: 4.4, count: 91, scene: 'night', photo: 'dinner-outdoor-table', dur: 2, tags: ['食事付き', '午後'] },
    { id: 'a054', title: 'マリーナとJBRビーチ 夕暮れ散策ツアー＜日本語ガイド＞', area: 'ドバイ・マリーナ', cat: 'tour', price: 7800, rate: 4.4, count: 66, scene: 'night', photo: 'dubai-marina-night', dur: 3, tags: ['午後', '日本語対応あり'] },
    { id: 'a055', title: 'マリーナ夜景フォト撮影＜カメラマン同行・データ納品＞', area: 'ドバイ・マリーナ', cat: 'photo', price: 22800, from: true, rate: 4.7, count: 38, scene: 'night', photo: 'dubai-marina-night-2', dur: 1.5, tags: ['貸切', '午後', '日本語対応あり'] },

    /* ---------- パーム・ジュメイラ ---------- */
    { id: 'a060', title: 'パーム・ジュメイラのウォーターパーク 1日入場チケット', area: 'パーム・ジュメイラ', cat: 'ticket', price: 13800, from: true, rate: 4.6, count: 1245, scene: 'beach', photo: 'dubai-beach-loungers', dur: 6, tags: [] },
    { id: 'a061', title: 'パーム・ジュメイラとジュメイラビーチ 半日ドライブ観光＜日本語ガイド＞', area: 'パーム・ジュメイラ', cat: 'tour', price: 11800, from: true, rate: 4.5, count: 209, scene: 'beach', photo: 'dubai-beach-skyline', dur: 4, tags: ['送迎付き', '午前', '日本語対応あり'] },
    { id: 'a062', title: 'ビーチでSUP・カヤック体験＜インストラクター同行・初心者歓迎＞', area: 'パーム・ジュメイラ', cat: 'activity', price: 7800, rate: 4.5, count: 83, scene: 'beach', photo: 'dubai-beach-rocks', dur: 2, tags: ['午前', '午後'] },
    { id: 'a063', title: 'ビーチリゾートのスパ デイユースプラン＜トリートメント60分・プール利用付き＞', area: 'パーム・ジュメイラ', cat: 'spa', price: 24800, from: true, rate: 4.7, count: 67, scene: 'beach', photo: 'spa-bed', dur: 5, tags: ['午前', '午後'] },
    { id: 'a064', title: 'リゾートホテルのディナーコース 海辺のテーブル席を予約', area: 'パーム・ジュメイラ', cat: 'restaurant', price: 22800, from: true, rate: 4.6, count: 58, scene: 'night', photo: 'dinner-candle-table', dur: 2, tags: ['食事付き', '午後'] },

    /* ---------- 近郊・日帰り（ドバイ発） ---------- */
    { id: 'a004', title: 'アブダビ1日観光ツアー グランドモスクと大統領官邸をめぐる＜ドバイ発・日本語ガイド＞', area: '近郊・日帰り', city: 'アブダビ', place: 'アブダビ', cat: 'tour', price: 21800, from: true, rate: 4.7, count: 1105, scene: 'mosque', photo: 'abudhabi-grand-mosque-day', dur: 10, tags: ['送迎付き', '食事付き', '日本語対応あり', 'るるぶドバイ掲載'] },
    { id: 'a011', title: '【ドバイ発】アブダビ ルーヴル美術館と文化地区をめぐる1日ツアー', area: '近郊・日帰り', city: 'アブダビ', place: 'アブダビ', cat: 'tour', price: 19800, from: true, rate: 4.5, count: 233, scene: 'mosque', photo: 'abudhabi-louvre', dur: 9, tags: ['送迎付き', '日本語対応あり'] },
    { id: 'a012', title: '【ドバイ発】アブダビ マングローブカヤック体験＜ガイド同行・初心者歓迎＞', area: '近郊・日帰り', city: 'アブダビ', place: 'アブダビ', cat: 'activity', price: 14800, rate: 4.6, count: 198, scene: 'lagoon', photo: 'mangrove-kayak-view', dur: 7, tags: ['送迎付き', '午前'] },
    { id: 'a013', title: '【ドバイ発】ジェベル・ジャイス山 絶景ドライブとジップライン体験', area: '近郊・日帰り', city: 'ラスアルハイマ', place: 'ラスアルハイマ', cat: 'activity', price: 24800, from: true, rate: 4.7, count: 121, scene: 'mountain', photo: 'rak-jebel-jais-road', dur: 9, tags: ['送迎付き'] },
    { id: 'a014', title: '【ドバイ発】シャルジャ半日ツアー イスラム文明博物館とアートエリア散策', area: '近郊・日帰り', city: 'シャルジャ', place: 'シャルジャ', cat: 'tour', price: 12800, from: true, rate: 4.3, count: 64, scene: 'mosque', photo: 'sharjah-mosque-day', dur: 5, tags: ['送迎付き', '日本語対応あり', '午前'] },
    { id: 'a015', title: '【ドバイ発】東海岸フジャイラ1日ツアー 山と海をめぐるドライブ＜昼食付き＞', area: '近郊・日帰り', city: 'フジャイラ', place: 'フジャイラ', cat: 'tour', price: 19800, from: true, rate: 4.4, count: 58, scene: 'beach', photo: 'fujairah-coast-boats', dur: 9, tags: ['送迎付き', '食事付き'] },
    { id: 'a016', title: '【ドバイ発】アルアイン オアシスと世界遺産めぐり 1日ツアー', area: '近郊・日帰り', city: 'アルアイン', place: 'アルアイン', cat: 'tour', price: 20800, from: true, rate: 4.5, count: 77, scene: 'desert', photo: 'alain-fort-tree', dur: 10, tags: ['送迎付き', '食事付き', '日本語対応あり'] }
  ],

  /* ---------- トップページ ---------- */
  /* ヒーローの背景。photo は photos.js の写真（ファイル名）、scene は写真が無いときの仮イラスト */
  heroSlides: [
    { scene: 'lagoon', place: 'JAPAN Hokkaido', photo: 'hokkaido-otaru-canal-snow' },
    { scene: 'mountain', place: 'JAPAN Hokkaido', photo: 'hokkaido-furano-lavender' },
    { scene: 'mountain', place: 'JAPAN Hokkaido', photo: 'hokkaido-niseko-yotei-sunset' },
    { scene: 'desert', photo: 'uae-dune-sunset' },
    { scene: 'tower', photo: 'dubai-skyline-clouds' },
    { scene: 'night', photo: 'dubai-marina-night' },
    { scene: 'lantern', photo: 'dubai-creek-sunset' }
  ],

  /* バナー（link: 一覧ページの条件 ／ href: ページ） */
  banners: [
    { kicker: 'HOKKAIDO', title: '北海道の旅は\n小樽の日本信達と', foot: '提携：日本信達株式会社｜ツアーを見る', scene: 'lagoon', place: 'JAPAN Hokkaido', photo: 'hokkaido-otaru-canal-night', tone: '#2f6f9f', link: { area: 'JAPAN Hokkaido' } },
    { kicker: 'MEDIA', title: '『るるぶドバイ』に\n掲載されました', foot: '掲載ツアーを見る', scene: 'tower', photo: 'dubai-skyline-sunset', tone: '#d98a00', link: { tags: 'るるぶドバイ掲載' } },
    { kicker: 'FLYING DRESS', title: 'フライングドレス撮影', foot: 'ドバイの砂漠で、風をまとう一枚を', scene: 'dress', img: 'images/fd/hero-red.jpg', photo: 'dress-figure-wide-dunes', tone: '#e8552f', href: 'flyingdress.html' },
    { kicker: 'FOR BUSINESS', title: '法人のお客様へ', foot: '不動産ツアー・リサーチツアー・社員旅行', scene: 'city', photo: 'dubai-marina-towers', tone: '#8a5a2b', href: 'corporate.html' },
    { kicker: 'JAPANESE GUIDE', title: '日本語ガイド安心ツアー', foot: 'はじめてのドバイでも安心', scene: 'tower', photo: 'dubai-creek-abra', tone: '#f08300', link: { tags: '日本語対応あり' } }
  ],

  /* おすすめ（activities の id を並べます） */
  recommend: ['h010', 'h001', 'h007', 'h020', 'a001', 'a002', 'a003', 'a006', 'a040', 'a004', 'a050', 'a009'],

  promos: [
    { title: 'デザート\nサファリ', sub: '砂漠で過ごす午後', scene: 'desert', photo: 'dubai-desert-dusk', tone: '#c8733a', link: { category: 'desert' } },
    { title: '気球ツアー', sub: '朝日を空から', scene: 'balloon', photo: 'dubai-balloon-haze', tone: '#d9603a', link: { category: 'balloon' } },
    { title: '空港送迎・\n専用車', sub: '移動をスムーズに', scene: 'tower', photo: 'car-black-vehicle', tone: '#8a5a2b', link: { category: 'transfer' } },
    { title: '日本語\nガイドツアー', sub: '言葉の心配なし', scene: 'tower', photo: 'dubai-skyline-highway', tone: '#e08a1e', link: { tags: '日本語対応あり' } },
    { title: '貸切・\nプライベート', sub: '家族やグループで', scene: 'lantern', photo: 'dubai-yacht-skyline', tone: '#a8552a', link: { tags: '貸切' } }
  ],

  /* エリアごとの人気アクティビティ（region は regions の label かエリア名、ids は activities の id） */
  countryPicks: [
    { region: 'JAPAN Hokkaido', ids: ['h010', 'h001', 'h007', 'h020', 'h011', 'h005', 'h021', 'h002', 'h008', 'h030'] },
    { region: 'ドバイ', ids: ['a001', 'a003', 'a007', 'a006', 'a002', 'a005', 'a040', 'a060', 'a031', 'a050'] },
    { region: 'ドバイ砂漠', ids: ['a001', 'a022', 'a010', 'a023', 'a024', 'a009', 'a026', 'a019'] },
    { region: '近郊・日帰り', ids: ['a004', 'a011', 'a016', 'a013', 'a015', 'a012', 'a014'] }
  ],

  /* 大きな特集（フライングドレス・法人向け） */
  features: [
    { vertical: 'フライングドレス', title: '風をまとう一枚を。ドバイの砂漠で撮るフライングドレス', sub: 'ドレス貸出・カメラマン同行', scene: 'dress', img: 'images/fd/red-wave.jpg', photo: 'dress-red-road-back', href: 'flyingdress.html' },
    { vertical: '法人のお客様へ', title: '不動産ツアー・リサーチツアー・社員旅行を現地手配でサポート', sub: '企業・団体向けサービス', scene: 'tower', photo: 'dubai-townhouses-skyline', href: 'corporate.html' }
  ],

  /* 法人向けサービス（トップページの案内と、法人向けページの見出しで使います） */
  business: [
    { key: 'realestate', title: '不動産ツアー', text: 'ニセコ・小樽のリゾート物件や、ドバイの物件・開発エリアを日本語の案内付きで視察。', scene: 'tower', photo: 'dubai-towers-construction' },
    { key: 'research', title: 'リサーチツアー', text: '市場調査や企業視察の訪問先アレンジから、通訳・専用車の手配まで。', scene: 'city', photo: 'meeting-room-bright' },
    { key: 'trip', title: '社員旅行', text: '人数と目的に合わせて、行程・貸切ディナー・チームビルディングを企画。', scene: 'desert', photo: 'dubai-desert-camels-sunset' }
  ],

  guides: [
    { title: 'はじめてのドバイ旅行｜服装・治安・物価をまとめて解説', scene: 'tower', photo: 'dubai-beach-skyline' },
    { title: 'デザートサファリの選び方｜午後発・朝発・貸切のちがい', scene: 'desert', photo: 'uae-dune-clean' },
    { title: 'ドバイ気球ツアーのベストシーズンと予約のコツ', scene: 'balloon', photo: 'dubai-balloon-haze' },
    { title: 'フライングドレス撮影の持ち物と当日の流れ', scene: 'dress', photo: 'dress-red-road-far' },
    { title: 'アブダビ日帰り観光モデルコース｜モスクと美術館をめぐる', scene: 'mosque', photo: 'abudhabi-grand-mosque-pool' },
    { title: 'オールドドバイの歩き方｜アブラとスークをめぐる半日', scene: 'lantern', photo: 'dubai-creek-boats' },
    { title: 'ドバイ3泊5日モデルコース｜砂漠・街・海をひととおり', scene: 'tower', photo: 'dubai-skyline-clear' },
    { title: 'ラマダン期間の旅行で気をつけたいこと', scene: 'lantern', photo: 'sharjah-mosque-night' },
    { title: 'ドバイのビーチとマリーナ｜過ごし方とエリアのちがい', scene: 'beach', photo: 'dubai-beach-loungers' },
    { title: 'ドバイ空港からホテルまで｜移動手段と所要時間の目安', scene: 'tower', photo: 'car-limo-interior' }
  ],

  posters: [
    { kicker: 'OTARU CANAL', title: '運河と倉庫の街\n小樽', scene: 'lagoon', place: 'JAPAN Hokkaido', photo: 'hokkaido-otaru-canal-night', link: { area: '小樽' } },
    { kicker: 'POWDER SNOW', title: '世界が通う雪\nニセコ', scene: 'mountain', place: 'JAPAN Hokkaido', photo: 'hokkaido-niseko-powder-skiing', link: { area: 'ニセコ' } },
    { kicker: 'LAVENDER', title: '紫の丘をめぐる\n富良野・美瑛', scene: 'mountain', place: 'JAPAN Hokkaido', photo: 'hokkaido-furano-flower-fields', link: { area: '富良野・美瑛' } },
    { kicker: 'DESERT TIME', title: '砂漠で過ごす\nドバイの午後', scene: 'desert', photo: 'dubai-desert-tracks', link: { area: 'ドバイ砂漠' } },
    { kicker: 'SKYLINE', title: '高層ビルの街\nダウンタウン', scene: 'tower', photo: 'dubai-skyline-sunset', link: { area: 'ダウンタウン' } },
    { kicker: 'OLD DUBAI', title: 'クリークとスーク\nオールドドバイ', scene: 'lantern', photo: 'dubai-creek-colorful', link: { area: 'オールドドバイ' } },
    { kicker: 'MARINA NIGHT', title: '運河の夜景\nドバイ・マリーナ', scene: 'night', photo: 'dubai-marina-night-2', link: { area: 'ドバイ・マリーナ' } },
    { kicker: 'BEACH DAY', title: '海辺の一日\nパーム・ジュメイラ', scene: 'beach', photo: 'dubai-beach-rocks', link: { area: 'パーム・ジュメイラ' } },
    { kicker: 'SUNRISE FLIGHT', title: '気球で迎える\n砂漠の朝', scene: 'balloon', photo: 'dubai-balloon-single', link: { category: 'balloon' } },
    { kicker: 'GRAND MOSQUE', title: '白亜のモスク\nアブダビ日帰り', scene: 'mosque', photo: 'abudhabi-grand-mosque-court', link: { area: '近郊・日帰り' } }
  ],

  /* 体験談（act は対象アクティビティの id）。すべて仮の文章です */
  reviews: [
    { act: 'a001', title: '砂漠の夕日に感動', text: '4WDで砂丘を走るドライブは想像以上の迫力でした。夕日の時間に合わせて写真スポットへ案内してもらえて、BBQディナーまでたっぷり楽しめました。', scene: 'desert' },
    { act: 'a002', title: '一生の記念になりました', text: 'ドレスの色を当日選べて、着付けも手伝ってもらえました。風のタイミングを見ながら何度も撮ってくれて、どの写真もお気に入りです。', scene: 'dress' },
    { act: 'a003', title: '効率よく回れました', text: '旧市街から展望台まで、日本語ガイドさんの解説つきで1日で回れました。スークでの買い物のコツも教えてもらえました。', scene: 'tower' },
    { act: 'a004', title: 'モスクの白さに息をのむ', text: 'ドバイからの日帰りでしたが、移動中も快適でした。服装の注意点を事前に教えてもらえたので安心して見学できました。', scene: 'mosque' },
    { act: 'a006', title: '砂漠の上を静かに飛ぶ', text: '揺れも少なく、高い所が苦手な私でも楽しめました。上空から見る砂丘の模様がとてもきれいでした。', scene: 'balloon' },
    { act: 'a040', title: '昔のドバイに出会えました', text: '渡し舟で運河を渡り、スパイスの香りがする市場を歩きました。高層ビルの街とはまったく違う雰囲気で、来てよかったです。', scene: 'lantern' },
    { act: 'a005', title: '夜景がとてもきれい', text: 'マリーナのビルの明かりを眺めながら、ゆっくり食事ができました。船の揺れもほとんど気になりませんでした。', scene: 'night' },
    { act: 'a009', title: '静かな砂漠で特別な夜', text: '記念日に利用しました。まわりに人がいない砂漠でのディナーは、ほかでは味わえない時間でした。送迎もスムーズでした。', scene: 'night' },
    { act: 'a050', title: '家族だけで海の上へ', text: '1隻貸切なので、子ども連れでも気兼ねなく過ごせました。海から見るパームと高層ビルの景色が印象的でした。', scene: 'lagoon' },
    { act: 'a022', title: '貸切にして正解でした', text: '自分たちのペースで砂丘をまわれて、写真もたくさん撮れました。ドライバーさんの運転がとても上手でした。', scene: 'desert' }
  ],

  /* 「取り扱いエリア」の写真タイル（label は regions のエリア名） */
  areaTiles: [
    { label: '小樽', scene: 'lagoon', place: 'JAPAN Hokkaido', photo: 'hokkaido-otaru-canal-snow' },
    { label: 'ニセコ', scene: 'mountain', place: 'JAPAN Hokkaido', photo: 'hokkaido-niseko-yotei-sunset' },
    { label: '富良野・美瑛', scene: 'mountain', place: 'JAPAN Hokkaido', photo: 'hokkaido-furano-lavender' },
    { label: '札幌', scene: 'city', place: 'JAPAN Hokkaido', photo: 'hokkaido-sapporo-illumination' },
    { label: 'ドバイ砂漠', scene: 'desert', photo: 'uae-dune-wide', place: 'UAE' },
    { label: 'ダウンタウン', scene: 'tower', photo: 'dubai-skyline-clear' },
    { label: 'オールドドバイ', scene: 'lantern', photo: 'dubai-creek-boats' },
    { label: 'ドバイ・マリーナ', scene: 'night', photo: 'dubai-marina-night' },
    { label: 'パーム・ジュメイラ', scene: 'beach', photo: 'dubai-beach-skyline' },
    { label: '近郊・日帰り', scene: 'mosque', photo: 'abudhabi-skyline-beach' }
  ],

  /* ---------- ヘッダー・フッター ---------- */
  userMenu: ['ログイン', '新規お客様登録', '予約の確認・変更', '保存リスト', '法人のお客様', 'ヘルプ・お問い合わせ'],

  /* フッター（文字だけの項目は、まだページが無い仮リンクです） */
  footer: [
    { title: 'ルナトラベルについて', links: ['会社概要', 'ごあいさつ', 'メディア掲載', 'ヘルプ・お問い合わせ', '採用情報'] },
    { title: 'サービス', links: [
      { label: 'JAPAN Hokkaidoのツアー', href: 'list.html?area=JAPAN%20Hokkaido' },
      { label: 'ドバイのツアー', href: 'list.html?area=ドバイ' },
      { label: 'ビジネス視察', href: 'list.html?tab=business' },
      { label: 'お土産・雑貨', href: 'shop.html' },
      { label: 'フライングドレス撮影', href: 'flyingdress.html' },
      { label: '法人のお客様', href: 'corporate.html' },
      { label: '不動産ツアー', href: 'corporate.html#realestate' },
      { label: 'リサーチツアー', href: 'corporate.html#research' },
      { label: '社員旅行', href: 'corporate.html#trip' }
    ] },
    { title: 'パートナーの方', links: [
      { label: 'パートナー募集（掲載のご案内）', href: 'partner.html' },
      { label: 'パートナー登録', href: 'partner.html#profile' },
      { label: 'ツアー・サービスを出品する', href: 'partner.html#new' },
      { label: '出品一覧', href: 'partner.html#list' },
      { label: 'トップページ（1列型・見本）', href: 'home.html' }
    ] },
    { title: 'ご利用にあたって', links: ['プライバシーポリシー', '利用規約', '旅行業約款・登録票', '特定商取引法に基づく表記', 'キャンセルポリシー'] }
  ]
};

/* 登録ページ（register.html）で足したイベントとビザ。このブラウザの localStorage にだけあり、ここでサイトのデータに足します */
(function () {
  try {
    const r = JSON.parse(localStorage.getItem('luna.register.v1') || '{}');
    const ids = {};
    window.SITE_DATA.activities.forEach((a) => { ids[a.id] = true; });
    (r.events || []).forEach((e) => { if (e && e.id && !ids[e.id]) window.SITE_DATA.activities.unshift(e); });
    const keys = {};
    (window.SITE_DATA.visas || []).forEach((v) => { keys[v.key] = true; });
    (r.goods || []).forEach((g) => { if (g && g.id && g.name) window.SITE_DATA.goods.unshift(g); });   // 登録したお土産・雑貨
    (r.visas || []).forEach((v) => { if (v && v.key && !keys[v.key] && v.types && v.types.length) window.SITE_DATA.visas.push(v); });   // 登録したビザ
  } catch (e) { /* 読めないときは足さない */ }
})();
