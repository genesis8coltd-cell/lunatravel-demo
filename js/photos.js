/*
 * 写真ライブラリ（サイト全体の写真の割り当て）
 *
 * ■ しくみ
 *   data.js の各アイテム（ツアー・バナーなど）は、エリア（area / place）と場面（photo または scene）を持っています。
 *   ここでは「エリア/場面」ごとに写真を登録しておき、画面を作るときに合う写真を選びます。
 *     例）エリア「ドバイ」・場面「desert」 →  'ドバイ/desert' の写真から 1 枚
 *   そのエリアに無い場面は、近い場面 → 同じ国 → 場所を問わない写真（表のいちばん下、* で始まる行）の順に探し、
 *   どれも無いときだけ仮のイラスト（scenes.js）になります。
 *
 * ■ 写真を 1 枚だけ指定したいとき
 *   data.js のアイテムに photo: 'ファイル名' を書きます（例 photo: 'dubai-desert-4wd'）。
 *   HTML に直接書いた画像は data-pic="ファイル名" で指定します。
 *
 * ■ 自社の写真を足す・差し替えるとき
 *   1) 写真を images/photos/ に置く（例 images/photos/our-dress-01.jpg）
 *   2) 下の表の使いたい場面に ['our-dress-01.jpg'] の行を足す（先頭に置くと優先されます）
 *   3) 使わなくなった行は消す
 *
 * ■ いま入っている写真
 *   Unsplash（https://unsplash.com/license ・商用利用可）の無料写真です。出どころの一覧は PHOTO-CREDITS.md にあります。
 *   行の形式: [ファイル名, Unsplash の画像番号, 撮影者, Unsplash の写真ID, オプション]
 *     tall : 縦長の写真。横長の枠に入れるときの上下の中心（0=上端 1=下端）
 *     image: その場所で撮られたものではないイメージ写真
 *
 * ■ 写真ファイルの置き場所（LOCAL）
 *   true  … images/photos/ に保存した写真を使います（いまの設定。サイトのフォルダだけで表示できます）
 *             l/ = 大きいサイズ（長辺 1400px）　s/ = 小さいサイズ（長辺 640px）
 *             縦長の写真は、横長の枠用に切り出した「ファイル名-wide.jpg」も入っています
 *   false … Unsplash の配信サーバーから読み込みます（画像ファイルを持たずに表示する確認用）
 */
(function (global) {
  'use strict';

  const LOCAL = true;
  const DIR = 'images/photos/';
  const CDN = 'https://images.unsplash.com/photo-';

  const SETS = {
    /* ---------- 北海道 ---------- */
    'JAPAN Hokkaido/otaru': [
      ['hokkaido-otaru-canal-snow', '1615522483192-9bd31a4ce8ef', 'Oh Beom KWON', 'ezEsdoNHoc0'],
      ['hokkaido-otaru-canal-night', '1734615373760-b53807dfef4e', 'Sung Jin Cho', 'unTa1_TplV0'],
      ['hokkaido-otaru-warehouses-snow', '1598176314960-249219ed5409', 'KWON YOUN', 'bYKPRMvp0HQ']
    ],
    'JAPAN Hokkaido/sapporo': [
      ['hokkaido-sapporo-tv-tower', '1763814026127-e3149acb3ac5', 'Tunafish', '9mZRkvQ5jZA'],
      ['hokkaido-sapporo-odori-winter', '1584005679717-7dda5e88bb52', 'Lucas Cheng', 'YGYfZyGnrJ8', { tall: 0.5 }],
      ['hokkaido-sapporo-illumination', '1736089132615-a7e738ce07da', 'Dominic Kurniawan Suryaputra', 'LpPW2FPypi0']
    ],
    'JAPAN Hokkaido/niseko': [
      ['hokkaido-niseko-yotei-sunset', '1792381503805-21e877cfcbd0', 'Masa Miyamoto', 'o1JI6gRkPC8'],
      ['hokkaido-niseko-powder-skiing', '1708115106914-65655e8414da', 'Jeremy Bishop', 'JjT0fv5KlhM'],
      ['hokkaido-niseko-ski-lift', '1577652633620-ba8380325fd1', 'Frederick Wallace', 'MBUvLgJpNig']
    ],
    'JAPAN Hokkaido/furano': [
      ['hokkaido-furano-lavender', '1626911635167-0b3006fbda39', 'Cindy Bissig', 'KzAiQAFcfIc'],
      ['hokkaido-furano-flower-fields', '1565031720661-8870d15928f5', 'Akshay Nanavati', 'UOlX3oaDqLI'],
      ['hokkaido-biei-blue-pond', '1757847108265-3b031661ec99', 'Gabriele Girelli', 'MBlcKiz-6PM']
    ],
    'JAPAN Hokkaido/food': [
      ['hokkaido-food-kaisendon', '1786369135629-96a220c93282', 'Fidel Fernando', 'FECwx82U-8M', { tall: 0.5 }],
      ['hokkaido-food-king-crab', '1709459992101-c90777285adb', 'Darth Liu', 'h2sX4d5YeMg'],
      ['hokkaido-food-ramen', '1569718212165-3a8278d5f624', 'Michele Blackwell', 'rAyCBQTH7ws', { image: true }]
    ],
    'JAPAN Hokkaido/farm': [
      ['hokkaido-farm-wheat', '1785895050435-4e4b7e9eb50c', 'Chen Li', 'QhXEsn6ePG4'],
      ['hokkaido-farm-fields-mountains', '1686397140989-240b9c58dc7f', 'Perry Merrity II', 'YAtijLMCS-k'],
      ['hokkaido-farm-horses', '1640885661858-e3cfec583d8a', 'Masakaze Kawakami', 'w46iqoRnliY']
    ],
    'JAPAN Hokkaido/winter': [
      ['hokkaido-winter-biei-tree', '1550290960-6e04a8ca2509', 'hyun kim', 'zYtWF7I9sbM'],
      ['hokkaido-winter-drift-ice', '1794237366932-360f0e9e42db', 'Jaehui Jeong', '4aMOmU_Srzw'],
      ['hokkaido-winter-sea-ice', '1744908136871-c6ad50d4da80', 'Da-shika', 'uE7w9TNUayo']
    ],
    'JAPAN Hokkaido/house': [
      ['hokkaido-house-niseko-snow', '1610957386061-ebd32250c255', 'Ian Lai', 'mNkV0Ni5aJg', { tall: 0.5 }],
      ['hokkaido-house-ningle-cabins', '1734879401430-19c5340d90f0', 'Sung Jin Cho', 'xqrlUEhCGO8'],
      ['hokkaido-house-shirogane-resort', '1734700190058-9a2d6ae61b43', 'Sung Jin Cho', 'BbQl5S6_Nqo']
    ],
    /* ---------- UAE ---------- */
    'ドバイ/tower': [
      ['dubai-skyline-highway', '1512453979798-5ea266f8880c', 'David Rodrigo', 'Fr6zexbmjmc'],
      ['dubai-skyline-clouds', '1651467606797-e1c660cf3fda', 'Ahmed Aldaie', 'aKj9uDanF18'],
      ['dubai-skyline-clear', '1758698848798-595ec76587e3', 'Vishnu Kalanad', 'IuypSbIlJiE'],
      ['dubai-skyline-sunset', '1607414851776-f2fcc379fb48', 'Karen Dalton', 'nk7rQ24o0v8']
    ],
    'ドバイ/desert': [
      ['dubai-desert-4wd', '1624062999726-083e5268525d', 'Haris khan', 'o9w0oygbXEc'],
      ['dubai-desert-camels', '1549944850-84e00be4203b', 'Fernando Jorge', '2dtvA_QgF6Q'],
      ['dubai-desert-dusk', '1763535274035-48581728effd', 'Nejc Soklič', 'G3o4DR0DzRI'],
      ['dubai-desert-tracks', '1576159470850-494c8b17aca0', 'Alina Grubnyak', 'nEENSEbLIsY'],
      ['dubai-desert-camels-sunset', '1605885063058-ab2cdb3f9a0e', 'Joseph Ndungu', 'DcydLg7A4Vc']
    ],
    'ドバイ/night': [
      ['dubai-marina-dhow-night', '1778008452928-8da3c5b9b9cd', 'Anubhav Sonker', 'MhnUXgtsiD0'],
      ['dubai-marina-night', '1765801122549-2c11dc9cbd78', 'Dawid Tkocz', 'Kl62-nue08I'],
      ['dubai-marina-night-2', '1527354711091-dfe0e5f699be', 'Juliana', 'vkKpmzdDuDg'],
      ['dubai-skyline-night', '1462007895615-c8c073bebcd8', 'Robert Bock', 'cV4qkkorDFY']
    ],
    'ドバイ/beach': [
      ['dubai-beach-skyline', '1595353022469-b4ab09707fd1', 'Christopher Moreno-Stokoe', '4y0z0M-zpgg'],
      ['dubai-beach-loungers', '1759745056970-e4ccca6ec5e8', 'Michaela J', 'cqxURw5dd7U'],
      ['dubai-beach-rocks', '1591957317779-f95049700076', 'Abhimanyu Jhingan', 'ntFBB2MClnc']
    ],
    'ドバイ/creek': [
      ['dubai-creek-boats', '1598343530164-8f8922e123ba', 'Saj Shafique', 'QnCpZJt03ls'],
      ['dubai-creek-abra', '1777924985545-d72b63a5924a', 'Xiaoqian Shen', 'HaaQTge42So'],
      ['dubai-creek-colorful', '1565677916056-dfb75e7aa408', 'J Shim', 'zyd_9Jr90Fc'],
      ['dubai-creek-sunset', '1676279792837-6234e6efaf4c', 'Mubaris Nendukanni', 'uPT4DRsflL8']
    ],
    'ドバイ/souk': [
      ['dubai-souk-spices', '1649053930596-29cb47828d87', 'Arjun Radeesh', 'l8RnGaOhImE'],
      ['dubai-souk-spices-2', '1616760678404-8b62322959c8', 'Jon Villanueva', 'dLyt-mceALY']
    ],
    'ドバイ/balloon': [
      ['dubai-balloon-pair', '1653064029095-41aa4c1c8f7e', 'Siddharth shah', '7kr71wjlYRQ'],
      ['dubai-balloon-haze', '1717390701624-585f9148a4af', 'Maximus Beaumont', 'MJ8uLgDZ610'],
      ['dubai-balloon-single', '1717390700777-9f4f5becedf8', 'Maximus Beaumont', 'HZbCJumdnEk']
    ],
    'ドバイ/cruise': [
      ['dubai-yacht-skyline', '1773829126358-1e5f4e5aa532', 'Valentin Fleury', 'Ti0LoyWyHjQ'],
      ['dubai-boats-marina', '1717168689326-36fa63a3b177', 'Youssef', 'CvWmMM07bQk'],
      ['dubai-harbour-yachts', '1737183616956-7da135f9a41d', 'Rushikesh Patil', '_dyC1EBlDV8'],
      ['dubai-boat-dusk', '1768463852019-4881a17a1c0e', 'Dawid Tkocz', 'fbv1cPWR1j0']
    ],
    'ドバイ/camp': [
      ['dubai-camp-fireshow', '1565081189012-7f02978bc81c', 'Sarvaswa Tandon', 'qE9963AsyCg'],
      ['dubai-camp-tent', '1725909632786-c25c9b2b5a16', 'RASHNI PARICHHA', 'GEKOliyPWPY']
    ],
    'ドバイ/property': [
      ['dubai-townhouses-skyline', '1743819464838-ead29229489e', 'Ben Koorengevel', 'R9Dc1pwBTjY'],
      ['dubai-towers-construction', '1640184713822-174b6e94df51', 'Kate Trysh', 'F9W4Q70-UXE'],
      ['dubai-marina-towers', '1612359002435-ae1bd42be0ef', 'Nostra Damot', 'Q_Cc7HGHURQ'],
      ['dubai-waterfront-homes', '1637074230744-55d9824eed89', 'Joël Manser', 'aaz7ezQ7GqM']
    ],
    'アブダビ/mosque': [
      ['abudhabi-grand-mosque-dusk', '1512632578888-169bbbc64f33', 'David Rodrigo', 'kZ1zThg6G40'],
      ['abudhabi-grand-mosque-day', '1767268857719-fb82b2360afe', 'Marcel L.', 'n6s3sjWnab0'],
      ['abudhabi-grand-mosque-pool', '1619729239841-d7354ebf9bb3', 'Nick Fewings', 'nGE6oEBeUjE'],
      ['abudhabi-grand-mosque-court', '1570715746786-e7ca46b1e50b', 'Katerina Kerdi', 'xp_w_LvY0pg']
    ],
    'アブダビ/tower': [
      ['abudhabi-skyline-beach', '1603565095944-2a6f33bb517c', 'Nick Fewings', 'hNg-zO_mHQk'],
      ['abudhabi-skyline-day', '1579686939780-64a2684e0cd1', 'Paul Pablo', '_3UHVFmKRD8'],
      ['abudhabi-skyline-blue', '1769160853964-402d56a943b3', 'raghul ayyasamy', 'YwGd8qGY5BA']
    ],
    'アブダビ/louvre': [
      ['abudhabi-louvre', '1587421890935-5fb13a3beccc', 'Nazar Skalatsky', 'xeFDlGub15M'],
      ['abudhabi-louvre-2', '1672324016837-4b803c38fc95', 'Yan Ma', 'OYbl248asqQ'],
      ['abudhabi-louvre-3', '1755114421815-873d0755faae', 'Krzysztof', 'aL53y47Qp4k']
    ],
    'アブダビ/lagoon': [
      ['mangrove-kayak-view', '1714577419068-45189e7bda58', 'Aravinda Kashyap', 'Ka5tdzPFzM8', { image: true }],
      ['mangrove-water', '1591057153717-8ef861f42032', 'Vanessa', 'oGJteku4Wlk', { image: true }]
    ],
    'シャルジャ/mosque': [
      ['sharjah-mosque-night', '1778067217860-971b430b84c6', 'Mohsin khan', 'mwltBINcUjY'],
      ['sharjah-mosque-night-2', '1679197982170-1e1f16411ec2', 'Ahmed Aldaie', 'dSSYDAVub3A'],
      ['sharjah-mosque-day', '1611479853417-80d5b7869ddf', 'Palani selvam', 'VeY4Oyzi0hQ']
    ],
    'シャルジャ/city': [
      ['sharjah-lagoon', '1566555108172-f8a02274a3d3', 'Ainur Kamaev', 'Z11iLvOggwQ'],
      ['sharjah-skyline', '1657346704072-e2c6a12f31c6', 'Oleksandr Brovko', 'IDfGYXqts1E'],
      ['sharjah-waterfront', '1627120697861-84c863582194', 'Hassan Pasha', 'N0apqUzaOzU']
    ],
    'ラスアルハイマ/mountain': [
      ['rak-jebel-jais-road', '1633981871770-214950461624', 'Godwin Bephin', '4ohQMOn1pXU'],
      ['rak-jebel-jais-view', '1680425982124-beaa3e9d3191', 'Dilip James', 'I9vE9FNmAio'],
      ['rak-jebel-jais-valley', '1542878447-e2b6df2526fa', 'Pranav Madhu', '5MtfBu7ZB-s']
    ],
    'ラスアルハイマ/beach': [
      ['rak-waterfront', '1591609282229-c080f8c25ef4', 'Fadi Al Shami', '3ZMyfr2TMy0'],
      ['rak-waterfront-sunset', '1586971787432-eb1aa660c258', 'Mostafa Ashraf Mostafa', 'CurKR-s1I5g']
    ],
    'フジャイラ/beach': [
      ['fujairah-coast-boats', '1751949400774-00c77118ddef', 'Samy Mar Boy', 'jjgKCe3T0HM'],
      ['fujairah-beach-palms', '1601158965017-c74365422293', 'Mohsin', '5nV92BGm1oc'],
      ['fujairah-sea-aerial', '1625476839362-634890c9b112', 'Javier Saint Jean', 'ZGjEUId76Zc']
    ],
    'フジャイラ/mountain': [
      ['fujairah-mountain-road', '1680717971777-11f68624bf70', 'Altair Ray', 'T64KLJR2O8o'],
      ['fujairah-fort', '1743865387208-5acd886d8941', 'hozifa mahmmed', 'qlRmMQ4hmvI']
    ],
    'アルアイン/fort': [
      ['alain-fort-tree', '1593760029689-14e7cfed0cd3', 'Saj Shafique', 'puOOEUAotjs'],
      ['alain-fort-wall', '1592922453757-d4678cc9390a', 'Saj Shafique', 'qUTcCDZi6Tw'],
      ['alain-fort-court', '1595576278564-6ca2675dbfb5', 'Saj Shafique', 'X3YNpDUxOC0']
    ],
    'アルアイン/canyon': [
      ['alain-jebel-hafeet-aerial', '1595605314567-af8db258e619', 'Swag Photography', '06PIKDAYYH0'],
      ['alain-rocky-mountain', '1502258500876-4237498a8ce2', 'Amitkumar indrodia', 'jnUmHVL0IGc']
    ],
    'UAE/desert': [
      ['uae-dune-clean', '1553796661-17b7fa359f49', 'Mike Iukhtenko', 'zuueig1w8WI'],
      ['uae-dune-sunset', '1579061354438-da92cc4ee39b', 'Prateek Katyal', 'CtEyqrosfX0'],
      ['uae-dune-wide', '1565081189202-698316515a26', 'Sarvaswa Tandon', 'GNTli-9g-Os']
    ],
    /* ---------- 場所を問わないイメージ写真 ---------- */
    '*/dress': [
      ['dress-figure-dune-ridge', '1622266234859-e4654e3587d8', 'Karsten Winegeart', 'fuv0htLwyOQ', { image: true }],
      ['dress-red-shawl-dunes', '1786300412230-283eea704da3', 'Rafael Peier', 'tNuy_cW3NVQ', { tall: 0.6, image: true }],
      ['dress-figure-wide-dunes', '1484954196782-a9b94487208a', 'Jeremy Bishop', '6O3rcoZmx0E', { image: true }],
      ['dress-red-road-back', '1674708155164-6c8f6bcc0aa5', 'Christina Spoerer', '8xhlwfGsmVo', { tall: 0.45, image: true }],
      ['dress-red-road-far', '1674708202031-7b0c69ed5671', 'Christina Spoerer', 'tVRO1G_oUP0', { tall: 0.6, image: true }]
    ],
    '*/food:mezze': [
      ['food-mezze-platter', '1743674453093-592bed88018e', 'Zoshua Colah', 'GFe_mtZTOSY'],
      ['food-mezze-dips', '1777891257688-cdf5c386bbb2', 'Husien Bisky', '-AlYYc8JRAs'],
      ['food-mezze-bowls', '1786174045075-84f111fa4314', 'Chez Le Libanais', 'Sf40ddi5s5I'],
      ['food-hummus', '1637949385162-e416fb15b2ce', 'Ludovic Avice', 'yr-sW_x9aHk']
    ],
    '*/food:kebab': [
      ['food-kebab-plate', '1620167790054-de54f34308bb', 'engin akyurt', 'Giu791_4pqE'],
      ['food-kebab-grill', '1730082460730-573793ec7c8f', 'Cemrecan Yurtman', 'iQ7GHpJ6fCw'],
      ['food-kebab-table', '1532636875304-0c89119d9b4d', 'Suad Kamardeen', '3lnsCAQm23U']
    ],
    '*/food:baklava': [
      ['food-baklava-tray', '1598110750624-207050c4f28c', 'Syed F Hashemi', 'bGAPRnJITpQ'],
      ['food-baklava-plate', '1617806501553-d3a6a3a7b227', 'Ömer Haktan Bulut', 'RorWhjgHcHw'],
      ['food-baklava-shop', '1658413380634-e127bbaeeb7b', 'engin akyurt', 'KYTCFLOuG60']
    ],
    '*/food:dates': [
      ['food-dates-coffee', '1663505305557-53be07c5b810', 'Glenov Brankovic', 'MdaNz3uaJUI'],
      ['food-dates-dallah', '1774791500971-ddaafd214520', 'L Photography', 'URncnSvN6Kw'],
      ['food-dates-bowl', '1629738601425-494c3d6ba3e2', 'VD Photography', '5t6D43cwOcY']
    ],
    '*/food:tea': [
      ['food-turkish-tea', '1715017245474-5533582014a3', 'Zeki Okur', '3__6fLuonXI'],
      ['food-turkish-tea-carpet', '1579005162638-11c872e1586e', 'Mehrshad Rajabi', 'BRVpzGwNzzI'],
      ['food-turkish-tea-saucer', '1600577274685-cf873ad706ed', 'Takenori Okada', 'gcLiLh2b05s']
    ],
    '*/hammam': [
      ['hammam-dome', '1740744931699-11d1db68c0d4', 'Mario La Pergola', 'hcftnaEhBBY', { image: true }],
      ['hammam-basin', '1659614536075-2cf8f82cf9db', 'engin akyurt', 'kgrokorD4d0', { image: true }],
      ['hammam-room', '1714648775477-a15cc5aed21f', 'Modern Pools', 'ZrsbryXFiG0', { image: true }]
    ],
    '*/spa': [
      ['spa-treatment-room', '1630835425197-50feeba99ecd', 'Cherosi', 'AV0KNliGvQc', { image: true }],
      ['spa-treatment-room-2', '1630835474626-b4de96a25186', 'Cherosi', 'FOF-epMl0EM', { image: true }],
      ['spa-bed', '1595871151608-bc7abd1caca3', 'Atikah Akhtar', '6xlyKFFvufg', { image: true }]
    ],
    '*/car': [
      ['car-limo-interior', '1767023025057-9f4033342df2', 'Zhen Yao', 'KPCMoFZl3K8', { image: true }],
      ['car-black-vehicle', '1502270838-4ffa650e743a', 'Nigel Tadyanehondo', 'XjEOMpAEpxE', { image: true }]
    ],
    '*/meeting': [
      ['meeting-room-bright', '1582653291997-079a1c04e5a1', 'Danielle Cerullo', 'bIZJRVBLfOM', { image: true }],
      ['meeting-room-oval', '1764810815228-b7f9432eec5c', 'john renzzel', 'rr12y4qEbps', { image: true }],
      ['meeting-room-long', '1777264935754-aa53096c2d68', 'Aakriti Raina', 'HRsi-QzS3zw', { image: true }]
    ],
    '*/dinner': [
      ['dinner-candle-table', '1536392706976-e486e2ba97af', 'M F', 'fb0_wj2MZk4', { image: true }],
      ['dinner-glasses-lights', '1519756719377-e084f8333a83', 'Arthur Chauvineau', 'eNjFALLamYo', { image: true }],
      ['dinner-outdoor-table', '1633634558059-3c9c10f33fce', 'Peter Burdon', 'sU6uJZIe-qw', { image: true }]
    ]
  };

  /* 場面の言いかえ（左の場面の写真が無いとき、右の順に探します） */
  const ALT = {
    tower: ['tower', 'city', 'property'],
    city: ['city', 'tower'],
    night: ['night', 'city', 'tower'],
    lantern: ['lantern', 'souk', 'heritage', 'city'],
    castle: ['castle', 'fort', 'heritage', 'ruins', 'city'],
    ruins: ['ruins', 'castle', 'canyon'],
    canyon: ['canyon', 'mountain', 'desert'],
    mountain: ['mountain', 'canyon'],
    forest: ['mountain', 'canyon'],
    lagoon: ['lagoon', 'beach', 'cruise'],
    beach: ['beach', 'lagoon'],
    desert: ['desert', 'canyon'],
    mosque: ['mosque', 'city'],
    dress: ['dress', 'rooftop', 'terrace'],
    cruise: ['cruise', 'bosphorus', 'lagoon', 'beach'],
    spa: ['spa', 'hammam'],
    hammam: ['hammam', 'spa'],
    fort: ['fort', 'castle', 'heritage'],
    heritage: ['heritage', 'fort', 'lantern', 'city'],
    creek: ['creek', 'souk'],
    souk: ['souk', 'creek', 'lantern'],
    camp: ['camp', 'desert'],
    property: ['property', 'tower', 'city']
  };

  /* その体験のツアーだけで使う場面。ほかのツアーの「続きの写真」や、場面が見つからないときの代わりには使いません
     （気球に乗らないツアーに気球の写真が出ないようにするため） */
  const ONLY = { balloon: 1, dress: 1, cruise: 1, camp: 1, dervish: 1, 'terrace-dining': 1, property: 1 };
  /* 自然の場面（これ以外は街の場面として扱います。詳細ページの続きの写真を選ぶときに使います） */
  const NATURE = { desert: 1, canyon: 1, mountain: 1, lagoon: 1, beach: 1, terrace: 1, ruins: 1, balloon: 1, dress: 1, camp: 1 };

  /* ---------- 索引 ---------- */
  const ITEMS = {};      // ファイル名 -> { slug, src, by, id, tall, image, set }
  const FIRST = {};      // エリア -> 場面が見つからないときに使う場面（そのエリアで最初に登録された、景色の場面）
  Object.keys(SETS).forEach((key) => {
    const place = key.split('/')[0];
    if (!FIRST[place] || (ONLY[FIRST[place].split('/')[1]] && !ONLY[key.split('/')[1]])) FIRST[place] = key;
    SETS[key] = SETS[key].map((row) => {
      const o = row[4] || {};
      const it = { slug: row[0], src: row[1] || '', by: row[2] || '', id: row[3] || '', tall: o.tall || 0, image: !!o.image, set: key };
      ITEMS[it.slug] = it;
      return it.slug;
    });
  });

  function hash(str) {
    let h = 2166136261;
    str = String(str);
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  /* エリア名 → 探す場所の順（エリア → 国 → 場所を問わない） */
  function placesOf(name) {
    const out = [];
    const regions = (global.SITE_DATA && global.SITE_DATA.regions) || [];
    if (name) {
      out.push(name);
      regions.forEach((rg) => {
        if (rg.label === name) Array.prototype.push.apply(out, rg.areas);          // 国名で指定されたとき
        else if (rg.areas.indexOf(name) >= 0) out.push(rg.label);
      });
    }
    out.push('*');
    return out;
  }

  /* エリアと場面から、写真の組（ファイル名の配列）を探す */
  function findSet(area, key) {
    key = String(key || '');
    const base = key.indexOf('food:') === 0 ? key : key.split(':')[0];
    const chain = ALT[base] || [base];
    const places = placesOf(area);
    for (let i = 0; i < places.length; i++) {
      for (let j = 0; j < chain.length; j++) {
        const s = SETS[places[i] + '/' + chain[j]];
        if (s) return s;
      }
    }
    for (let i = 0; i < places.length; i++) { if (FIRST[places[i]]) return SETS[FIRST[places[i]]]; }
    return null;
  }

  /* 写真を探すエリア。place（写真用のエリア）があればそれを優先します */
  const areaOf = (item) => item.place || item.area || (item.link && item.link.area) || '';

  /* アイテムに合う写真（ファイル名）を 1 枚選ぶ。無ければ '' */
  function pick(item) {
    if (!item) return '';
    if (item.act && global.Catalog) { const a = global.Catalog.get(item.act); if (a) item = a; }   // 体験談は、そのツアーの写真
    if (item.photo && ITEMS[item.photo]) return item.photo;
    const set = findSet(areaOf(item), item.photo || item.scene);
    if (!set || !set.length) return '';
    return set[hash(item.seed || item.id || item.title || item.label || '') % set.length];
  }

  /* 写真の URL。w・h は表示する枠の大きさ（px） */
  function url(slug, w, h) {
    const it = ITEMS[slug];
    if (!it) return '';
    w = w || 480; h = h || 360;
    const wide = it.tall && w >= h;                 // 縦長の写真を横長の枠に入れる
    if (!it.src) return DIR + it.slug;              // 自社で足した写真（ファイル名をそのまま使う）
    if (LOCAL) return DIR + (Math.max(w, h) <= 520 ? 's/' : 'l/') + it.slug + (wide ? '-wide' : '') + '.jpg';
    const k = w <= 520 ? 2 : 1.5, W = Math.min(2000, Math.round(w * k)), H = Math.round(W * h / w);
    return CDN + it.src + '?auto=format&fit=crop&q=70&w=' + W + '&h=' + H + (wide ? '&crop=focalpoint&fp-x=0.5&fp-y=' + it.tall : '');
  }

  const forItem = (item, w, h) => { const s = pick(item); return s ? url(s, w, h) : ''; };

  /* 詳細ページ用：1 枚目はカードと同じ写真。続きは 同じ場面 → 近い場面 → 同じエリアの景色、の順に重複なく並べる */
  function gallery(item, count) {
    const first = pick(item);
    if (!first) return [];
    const out = [first], seen = {};
    seen[first] = true;
    const add = (list) => (list || []).forEach((s) => { if (!seen[s] && out.length < count) { seen[s] = true; out.push(s); } });
    const area = areaOf(item), firstKey = ITEMS[first].set;
    add(SETS[firstKey]);                                                               // 同じ場面
    add(findSet(area, item.photo && !ITEMS[item.photo] ? item.photo : item.scene));    // そのツアーの場面（photo がファイル名のときは scene で探す）
    if (area) {
      const scene = firstKey.split('/')[1];
      /* 続きを探す場所：写真そのもののエリア → そのツアーのエリア → 行き先全体（例：ダウンタウン → ドバイ）のうち、写真がある場所 */
      const own = [firstKey.split('/')[0]].concat(placesOf(area)).filter((p) => p !== '*' && FIRST[p]);
      const from = own.filter((p, i) => own.indexOf(p) === i);
      from.forEach((p) => (ALT[scene] || []).forEach((k) => { if (!ONLY[k]) add(SETS[p + '/' + k]); }));   // 近い場面
      const rest = Object.keys(SETS).filter((key) => { const p = key.split('/'); return from.indexOf(p[0]) >= 0 && !ONLY[p[1]]; });
      const nature = !!NATURE[scene];                                                  // 同じエリアの景色（自然の場面には自然を、街の場面には街を先に）
      rest.forEach((key) => { if (!!NATURE[key.split('/')[1]] === nature) add(SETS[key]); });
      rest.forEach((key) => add(SETS[key]));
    }
    return out;
  }

  global.Photos = { LOCAL: LOCAL, DIR: DIR, sets: SETS, items: ITEMS, pick: pick, url: url, forItem: forItem, gallery: gallery };
})(window);
