/*
 * 仮画像ジェネレーター
 * 写真の代わりに、風景イラスト(SVG)をその場で生成します。
 * 本番では data.js の各アイテムに img: "images/xxx.jpg" を指定すれば写真に差し替わります。
 */
(function (global) {
  'use strict';

  let W = 400, H = 300, U = 1, gid = 0;
  const cache = new Map();
  const f = (n) => Math.round(n * 10) / 10;

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function makeRng(seed) {
    let t = seed >>> 0;
    return function () {
      t = (t + 0x6D2B79F5) >>> 0;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  const bt = (r, a, b) => a + r() * (b - a);
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

  /* ---------- 部品 ---------- */
  function fillRect(stops, y, h) {
    y = y || 0; h = h == null ? H : h;
    const id = 'g' + (gid++);
    const st = stops.map((c, i) => `<stop offset="${f(i / (stops.length - 1))}" stop-color="${c}"/>`).join('');
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${st}</linearGradient></defs>` +
      `<rect y="${f(y)}" width="${W}" height="${f(h)}" fill="url(#${id})"/>`;
  }
  function sun(x, y, rad, color) {
    color = color || '#fff7d9';
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad * 2.4)}" fill="${color}" opacity=".22"/>` +
      `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="${color}"/>`;
  }
  function clouds(r, n, y0, y1, op) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = bt(r, 0, W), y = bt(r, y0, y1), w = bt(r, 28, 56) * U;
      s += `<g fill="#fff" opacity="${op || .8}">` +
        `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(w * .2)}"/>` +
        `<ellipse cx="${f(x - w * .3)}" cy="${f(y - w * .13)}" rx="${f(w * .42)}" ry="${f(w * .2)}"/>` +
        `<ellipse cx="${f(x + w * .22)}" cy="${f(y - w * .2)}" rx="${f(w * .46)}" ry="${f(w * .26)}"/></g>`;
    }
    return s;
  }
  function ridge(r, base, amp, color, step) {
    step = (step || 44) * U;
    let d = `M0 ${H}L0 ${f(base - bt(r, 0, amp))}`;
    for (let x = step; x < W + step; x += step) d += `L${f(x + bt(r, -10, 10) * U)} ${f(base - bt(r, 0, amp))}`;
    return `<path d="${d}L${W} ${H}Z" fill="${color}"/>`;
  }
  function hills(r, base, amp, color) {
    let d = `M0 ${H}L0 ${f(base)}`, x = 0;
    while (x < W) {
      const w = bt(r, 90, 170) * U;
      d += `Q${f(x + w / 2)} ${f(base - bt(r, amp * .4, amp))} ${f(x + w)} ${f(base + bt(r, -5, 5) * U)}`;
      x += w;
    }
    return `<path d="${d}L${W + 200} ${H}Z" fill="${color}"/>`;
  }
  function mesa(r, base, amp, color) {
    let x = 0, y = base - bt(r, amp * .3, amp), d = `M0 ${H}L0 ${f(y)}`;
    while (x < W) {
      x += bt(r, 30, 80) * U; d += `L${f(x)} ${f(y)}`;
      y = base - bt(r, 0, amp); x += bt(r, 4, 14) * U; d += `L${f(x)} ${f(y)}`;
    }
    return `<path d="${d}L${f(x)} ${H}Z" fill="${color}"/>`;
  }
  function stars(r, n, yMax) {
    let s = '';
    for (let i = 0; i < n; i++) s += `<circle cx="${f(bt(r, 0, W))}" cy="${f(bt(r, 0, yMax))}" r="${f(bt(r, .4, 1.4) * U)}" fill="#fff" opacity="${f(bt(r, .4, 1))}"/>`;
    return s;
  }
  function waves(r, y0, y1, n, color) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const y = bt(r, y0, y1), x = bt(r, 0, W), w = bt(r, 20, 60) * U;
      s += `<path d="M${f(x)} ${f(y)}q${f(w / 4)} ${f(-3 * U)} ${f(w / 2)} 0t${f(w / 2)} 0" fill="none" stroke="${color || '#fff'}" stroke-width="${f(1.4 * U)}" stroke-linecap="round" opacity=".55"/>`;
    }
    return s;
  }
  function pines(r, base, n, color, size) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = bt(r, 0, W), h = bt(r, size * .6, size) * U, w = h * .42, y = base + bt(r, -4, 8) * U;
      s += `<path d="M${f(x)} ${f(y - h)}L${f(x + w / 2)} ${f(y)}L${f(x - w / 2)} ${f(y)}Z" fill="${color}"/>`;
    }
    return s;
  }
  function skyline(r, base, minH, maxH, color, lit) {
    let s = '', x = -5 * U;
    while (x < W) {
      const w = bt(r, 16, 34) * U, h = bt(r, minH, maxH) * U;
      s += `<rect x="${f(x)}" y="${f(base - h)}" width="${f(w)}" height="${f(h + 4)}" fill="${color}"/>`;
      if (lit) {
        for (let wy = base - h + 5 * U; wy < base - 6 * U; wy += 8 * U) {
          for (let wx = x + 3 * U; wx < x + w - 4 * U; wx += 6 * U) {
            if (r() > .45) s += `<rect x="${f(wx)}" y="${f(wy)}" width="${f(3 * U)}" height="${f(4 * U)}" fill="${lit}" opacity="${f(bt(r, .5, 1))}"/>`;
          }
        }
      }
      x += w + bt(r, 0, 5) * U;
    }
    return s;
  }
  function palm(x, y, s) {
    const t = 46 * s, tx = x + 4 * s, ty = y - t;
    let o = `<path d="M${f(x)} ${f(y)}q${f(-6 * s)} ${f(-t / 2)} ${f(4 * s)} ${f(-t)}" fill="none" stroke="#6b4a2b" stroke-width="${f(3.4 * s)}" stroke-linecap="round"/>`;
    [[-26, -6], [-20, 8], [24, -8], [22, 8], [-4, -20], [8, -18]].forEach(function (p) {
      o += `<path d="M${f(tx)} ${f(ty)}q${f(p[0] * s * .5)} ${f((p[1] - 10) * s)} ${f(p[0] * s)} ${f(p[1] * s)}" fill="none" stroke="#2f8f4e" stroke-width="${f(4 * s)}" stroke-linecap="round"/>`;
    });
    return o;
  }
  function boat(x, y, s) {
    return `<path d="M${f(x - 11 * s)} ${f(y)}h${f(22 * s)}l${f(-4 * s)} ${f(5 * s)}h${f(-14 * s)}z" fill="#fff"/>` +
      `<path d="M${f(x)} ${f(y - 2 * s)}v${f(-20 * s)}l${f(11 * s)} ${f(20 * s)}z" fill="#fff"/>` +
      `<path d="M${f(x - 2 * s)} ${f(y - 2 * s)}v${f(-15 * s)}l${f(-8 * s)} ${f(15 * s)}z" fill="#fde9c9"/>`;
  }
  function torii(x, base, s) {
    return `<g fill="#d6402f">` +
      `<rect x="${f(x - 26 * s)}" y="${f(base - 60 * s)}" width="${f(6 * s)}" height="${f(60 * s)}"/>` +
      `<rect x="${f(x + 20 * s)}" y="${f(base - 60 * s)}" width="${f(6 * s)}" height="${f(60 * s)}"/>` +
      `<rect x="${f(x - 32 * s)}" y="${f(base - 50 * s)}" width="${f(64 * s)}" height="${f(5 * s)}"/>` +
      `<path d="M${f(x - 40 * s)} ${f(base - 68 * s)}q${f(40 * s)} ${f(8 * s)} ${f(80 * s)} 0l${f(-3 * s)} ${f(9 * s)}q${f(-37 * s)} ${f(7 * s)} ${f(-74 * s)} 0z"/></g>`;
  }
  function pagoda(x, base, s) {
    let o = '';
    for (let i = 0; i < 5; i++) {
      const w = (64 - i * 10) * s, y = base - i * 22 * s;
      o += `<rect x="${f(x - w * .3)}" y="${f(y - 14 * s)}" width="${f(w * .6)}" height="${f(14 * s)}" fill="#b5432f"/>`;
      o += `<path d="M${f(x - w / 2 - 6 * s)} ${f(y - 13 * s)}q${f(w / 2 + 6 * s)} ${f(-5 * s)} ${f(w + 12 * s)} 0l${f(-8 * s)} ${f(-9 * s)}h${f(-(w - 4 * s))}z" fill="#3a3140"/>`;
    }
    o += `<rect x="${f(x - 1.2 * s)}" y="${f(base - 132 * s)}" width="${f(2.4 * s)}" height="${f(22 * s)}" fill="#3a3140"/>`;
    return o;
  }
  function acacia(x, base, s, c) {
    return `<path d="M${f(x)} ${f(base)}q${f(-2 * s)} ${f(-22 * s)} ${f(-14 * s)} ${f(-36 * s)}M${f(x)} ${f(base - 14 * s)}q${f(6 * s)} ${f(-12 * s)} ${f(16 * s)} ${f(-22 * s)}" fill="none" stroke="${c}" stroke-width="${f(3.6 * s)}" stroke-linecap="round"/>` +
      `<ellipse cx="${f(x)}" cy="${f(base - 40 * s)}" rx="${f(36 * s)}" ry="${f(9 * s)}" fill="${c}"/>` +
      `<ellipse cx="${f(x - 14 * s)}" cy="${f(base - 45 * s)}" rx="${f(18 * s)}" ry="${f(6 * s)}" fill="${c}"/>` +
      `<ellipse cx="${f(x + 18 * s)}" cy="${f(base - 44 * s)}" rx="${f(16 * s)}" ry="${f(6 * s)}" fill="${c}"/>`;
  }

  /* 砂丘（なだらかな稜線） */
  function dunes(r, base, amp, color) {
    let d = `M0 ${H}L0 ${f(base)}`, x = 0;
    while (x < W) {
      const w = bt(r, 150, 280) * U, peak = bt(r, amp * .45, amp);
      d += `C${f(x + w * .3)} ${f(base - peak * .15)} ${f(x + w * .46)} ${f(base - peak)} ${f(x + w * .6)} ${f(base - peak)}` +
        `S${f(x + w * .86)} ${f(base + 2 * U)} ${f(x + w)} ${f(base + bt(r, -4, 4) * U)}`;
      x += w;
    }
    return `<path d="${d}L${f(x + 10)} ${H}Z" fill="${color}"/>`;
  }
  function camel(x, y, s, c) {
    return `<g fill="${c}" stroke="${c}" stroke-linecap="round">` +
      `<ellipse cx="${f(x)}" cy="${f(y - 15 * s)}" rx="${f(11 * s)}" ry="${f(5.5 * s)}" stroke="none"/>` +
      `<ellipse cx="${f(x - 1 * s)}" cy="${f(y - 21 * s)}" rx="${f(5 * s)}" ry="${f(4.5 * s)}" stroke="none"/>` +
      `<path d="M${f(x + 9 * s)} ${f(y - 16 * s)}q${f(5 * s)} ${f(-6 * s)} ${f(5 * s)} ${f(-15 * s)}" fill="none" stroke-width="${f(3.2 * s)}"/>` +
      `<ellipse cx="${f(x + 16.5 * s)}" cy="${f(y - 32 * s)}" rx="${f(4.2 * s)}" ry="${f(2.3 * s)}" stroke="none"/>` +
      `<path d="M${f(x - 8 * s)} ${f(y - 12 * s)}L${f(x - 9 * s)} ${f(y)}M${f(x - 4 * s)} ${f(y - 11 * s)}L${f(x - 3.5 * s)} ${f(y)}M${f(x + 5 * s)} ${f(y - 11 * s)}L${f(x + 4.5 * s)} ${f(y)}M${f(x + 8.5 * s)} ${f(y - 12 * s)}L${f(x + 9.5 * s)} ${f(y)}" fill="none" stroke-width="${f(1.9 * s)}"/></g>`;
  }
  /* 熱気球 */
  function balloonShape(x, y, s, c1, c2) {
    const mouth = y + s * 1.35;
    return `<path d="M${f(x - s)} ${f(y)}A${f(s)} ${f(s)} 0 0 1 ${f(x + s)} ${f(y)}Q${f(x + s)} ${f(y + s * .7)} ${f(x + s * .28)} ${f(mouth)}L${f(x - s * .28)} ${f(mouth)}Q${f(x - s)} ${f(y + s * .7)} ${f(x - s)} ${f(y)}Z" fill="${c1}"/>` +
      `<path d="M${f(x)} ${f(y - s)}Q${f(x + s * .52)} ${f(y + s * .2)} ${f(x + s * .12)} ${f(mouth)}L${f(x - s * .12)} ${f(mouth)}Q${f(x - s * .52)} ${f(y + s * .2)} ${f(x)} ${f(y - s)}Z" fill="${c2}"/>` +
      `<path d="M${f(x - s * .26)} ${f(mouth)}L${f(x - s * .14)} ${f(mouth + s * .28)}M${f(x + s * .26)} ${f(mouth)}L${f(x + s * .14)} ${f(mouth + s * .28)}" stroke="#6b4a2b" stroke-width="${f(Math.max(.6, s * .04))}" fill="none"/>` +
      `<rect x="${f(x - s * .16)}" y="${f(mouth + s * .28)}" width="${f(s * .32)}" height="${f(s * .22)}" rx="${f(s * .04)}" fill="#6b4a2b"/>`;
  }
  /* 奇岩（きのこ岩） */
  function chimneys(r, base, n, minH, maxH, body, cap) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = (i + bt(r, .15, .85)) / n * W, h = bt(r, minH, maxH) * U, w = h * bt(r, .2, .3);
      s += `<path d="M${f(x - w)} ${f(base)}Q${f(x - w * .35)} ${f(base - h * .55)} ${f(x - w * .22)} ${f(base - h)}L${f(x + w * .22)} ${f(base - h)}Q${f(x + w * .35)} ${f(base - h * .55)} ${f(x + w)} ${f(base)}Z" fill="${body}"/>` +
        `<path d="M${f(x - w * .42)} ${f(base - h + 1)}L${f(x)} ${f(base - h - w * .7)}L${f(x + w * .42)} ${f(base - h + 1)}Z" fill="${cap}"/>`;
    }
    return s;
  }
  /* モスク（ドームとミナレット） */
  function mosqueShape(cx, base, s, wall, dome, dark) {
    let o = '';
    [-88, 88].forEach(function (dx) {
      const x = cx + dx * s;
      o += `<rect x="${f(x - 3.5 * s)}" y="${f(base - 96 * s)}" width="${f(7 * s)}" height="${f(96 * s)}" fill="${wall}"/>` +
        `<rect x="${f(x - 6 * s)}" y="${f(base - 70 * s)}" width="${f(12 * s)}" height="${f(3.5 * s)}" fill="${dark}"/>` +
        `<rect x="${f(x - 5.5 * s)}" y="${f(base - 98 * s)}" width="${f(11 * s)}" height="${f(3 * s)}" fill="${dark}"/>` +
        `<path d="M${f(x - 3.5 * s)} ${f(base - 98 * s)}L${f(x)} ${f(base - 120 * s)}L${f(x + 3.5 * s)} ${f(base - 98 * s)}Z" fill="${dome}"/>`;
    });
    o += `<rect x="${f(cx - 72 * s)}" y="${f(base - 36 * s)}" width="${f(144 * s)}" height="${f(36 * s)}" fill="${wall}"/>`;
    [-50, 50].forEach(function (dx) {
      const x = cx + dx * s;
      o += `<path d="M${f(x - 17 * s)} ${f(base - 36 * s)}A${f(17 * s)} ${f(17 * s)} 0 0 1 ${f(x + 17 * s)} ${f(base - 36 * s)}Z" fill="${dome}"/>`;
    });
    o += `<rect x="${f(cx - 30 * s)}" y="${f(base - 50 * s)}" width="${f(60 * s)}" height="${f(16 * s)}" fill="${wall}"/>` +
      `<path d="M${f(cx - 32 * s)} ${f(base - 50 * s)}A${f(32 * s)} ${f(32 * s)} 0 0 1 ${f(cx + 32 * s)} ${f(base - 50 * s)}Z" fill="${dome}"/>` +
      `<rect x="${f(cx - .9 * s)}" y="${f(base - 94 * s)}" width="${f(1.8 * s)}" height="${f(13 * s)}" fill="${dark}"/>`;
    for (let i = -2; i <= 2; i++) {
      const x = cx + i * 26 * s;
      o += `<path d="M${f(x - 7 * s)} ${f(base)}V${f(base - 16 * s)}A${f(7 * s)} ${f(7 * s)} 0 0 1 ${f(x + 7 * s)} ${f(base - 16 * s)}V${f(base)}Z" fill="${dark}" opacity=".55"/>`;
    }
    return o;
  }

  /* ---------- シーン ---------- */
  const SCENES = {
    beach(r) {
      const hz = H * .5;
      let s = fillRect(pick(r, [['#3b9fe6', '#c8ebfb'], ['#48b0ee', '#dcf3fc'], ['#2f92de', '#b6e3f8']]));
      s += sun(bt(r, .15, .85) * W, H * bt(r, .14, .26), 15 * U);
      s += clouds(r, 3 + Math.round(W / 300), H * .08, H * .36);
      s += `<ellipse cx="${f(bt(r, .15, .85) * W)}" cy="${f(hz + 2)}" rx="${f(bt(r, 50, 90) * U)}" ry="${f(bt(r, 12, 24) * U)}" fill="#3d8f6c"/>`;
      s += fillRect(['#1aa9cc', '#4fd3d0', '#b4f0de'], hz, H - hz);
      s += waves(r, hz + 8 * U, H * .8, 8 + Math.round(W / 100));
      s += `<path d="M0 ${H}L0 ${f(H * .86)}Q${f(W * .3)} ${f(H * .76)} ${f(W * .62)} ${f(H * .88)}T${W} ${f(H * .82)}L${W} ${H}Z" fill="#f6e7c1"/>`;
      if (r() > .35) s += palm(W * bt(r, .72, .9), H * .92, 1.5 * U);
      else s += boat(W * bt(r, .2, .8), H * .6, 1.3 * U);
      return s;
    },
    lagoon(r) {
      let s = fillRect(['#0e86bd', '#18b0c9', '#57d8cf']);
      const n = Math.round(9 * W / 400);
      for (let i = 0; i < n; i++) {
        s += `<ellipse cx="${f(bt(r, 0, W))}" cy="${f(bt(r, H * .2, H))}" rx="${f(bt(r, 30, 80) * U)}" ry="${f(bt(r, 10, 26) * U)}" fill="${pick(r, ['#8fe9d6', '#b9f3e2', '#3cc9cf'])}" opacity="${f(bt(r, .3, .6))}"/>`;
      }
      const y = H * bt(r, .55, .72);
      s += `<path d="M${f(W * .1)} ${f(y)}Q${f(W * .4)} ${f(y - 34 * U)} ${f(W * .9)} ${f(y - 6 * U)}Q${f(W * .5)} ${f(y + 14 * U)} ${f(W * .1)} ${f(y)}Z" fill="#f7efd6" opacity=".92"/>`;
      s += boat(W * bt(r, .25, .75), H * bt(r, .26, .4), 1.2 * U);
      s += waves(r, H * .1, H * .95, 10);
      return s;
    },
    mountain(r) {
      let s = fillRect(pick(r, [['#57a8ea', '#d4eefb'], ['#6fb3ec', '#e3f4fc']]));
      s += sun(bt(r, .15, .85) * W, H * bt(r, .14, .24), 14 * U);
      s += clouds(r, 3 + Math.round(W / 300), H * .06, H * .3);
      s += ridge(r, H * .62, H * .3, '#9db9dd');
      s += ridge(r, H * .7, H * .22, '#6f95c4');
      s += hills(r, H * .78, H * .12, '#5a9e63');
      s += hills(r, H * .9, H * .1, '#3f8a4f');
      s += pines(r, H * .92, Math.round(10 * W / 400), '#2f6f3f', 26);
      return s;
    },
    snow(r) {
      let s = fillRect(['#7db4e6', '#e9f5fc']);
      s += sun(bt(r, .15, .85) * W, H * .18, 13 * U, '#ffffff');
      s += ridge(r, H * .6, H * .36, '#e3edf7');
      s += ridge(r, H * .68, H * .2, '#b9cfe6');
      s += hills(r, H * .8, H * .08, '#ffffff');
      s += pines(r, H * .88, Math.round(12 * W / 400), '#2e5d4b', 36);
      s += hills(r, H * .94, H * .05, '#f4f9fd');
      return s;
    },
    city(r) {
      const dusk = r() > .5;
      let s = fillRect(dusk ? ['#f39a6b', '#fbd7a8'] : ['#58a9ea', '#d8f0fb']);
      s += sun(bt(r, .2, .8) * W, dusk ? H * .5 : H * .2, 16 * U, dusk ? '#fff1c9' : undefined);
      if (!dusk) s += clouds(r, 3 + Math.round(W / 300), H * .06, H * .3);
      s += skyline(r, H * .8, 40, 110, dusk ? '#c9708a' : '#a9c4e2');
      s += skyline(r, H * .86, 30, 150, dusk ? '#6b3f73' : '#5f84b5', dusk ? '#ffe9a6' : '#dcecfb');
      s += `<rect y="${f(H * .86)}" width="${W}" height="${f(H * .14)}" fill="${dusk ? '#4a2d5c' : '#4f7a54'}"/>`;
      return s;
    },
    night(r) {
      let s = fillRect(['#0c1638', '#1f3a6e', '#3a5c94']);
      s += stars(r, Math.round(70 * W / 400), H * .7);
      s += sun(bt(r, .15, .85) * W, H * bt(r, .15, .3), 11 * U, '#fdf6d8');
      if (r() > .5) {
        s += ridge(r, H * .78, H * .2, '#0b1430');
        s += pines(r, H * .92, Math.round(9 * W / 400), '#070d22', 30);
        s += `<rect y="${f(H * .9)}" width="${W}" height="${f(H * .1)}" fill="#070d22"/>`;
      } else {
        s += skyline(r, H * .86, 40, 140, '#0a1230', '#ffd66b');
        s += `<rect y="${f(H * .86)}" width="${W}" height="${f(H * .14)}" fill="#0a1230"/>`;
      }
      return s;
    },
    temple(r) {
      const dusk = r() > .5;
      let s = fillRect(dusk ? ['#f7a56a', '#fde3b8'] : ['#5fb0ea', '#dff3fc']);
      s += sun(bt(r, .15, .85) * W, H * (dusk ? .42 : .2), 16 * U);
      if (!dusk) s += clouds(r, 3, H * .06, H * .28);
      s += ridge(r, H * .68, H * .2, dusk ? '#c98a7a' : '#8fb3d9');
      s += hills(r, H * .8, H * .1, '#4f8f58');
      const x = W * bt(r, .3, .7);
      s += r() > .5 ? pagoda(x, H * .84, 1.25 * U) : torii(x, H * .9, 1.5 * U);
      s += hills(r, H * .93, H * .07, '#35734a');
      return s;
    },
    canyon(r) {
      let s = fillRect(['#4fa3e6', '#f6d7a8']);
      s += sun(bt(r, .15, .85) * W, H * .2, 14 * U);
      s += mesa(r, H * .62, H * .26, '#e2a36e');
      s += mesa(r, H * .76, H * .2, '#cf7a48');
      s += mesa(r, H * .9, H * .12, '#a85530');
      return s;
    },
    forest(r) {
      let s = fillRect(['#d6edd8', '#8fc79a']);
      s += sun(W * bt(r, .3, .7), H * .22, 24 * U, '#ffffff');
      const n = Math.round(W / 400 * 12);
      s += pines(r, H * .62, n, '#84bd92', 70);
      s += pines(r, H * .82, n, '#4f9a67', 96);
      s += pines(r, H * 1.02, n, '#2f7049', 130);
      return s;
    },
    field(r) {
      let s = fillRect(pick(r, [['#62b0ec', '#e3f4fc'], ['#74b9ee', '#eaf7fd']]));
      s += sun(bt(r, .15, .85) * W, H * .18, 14 * U);
      s += clouds(r, 3 + Math.round(W / 300), H * .06, H * .3);
      s += ridge(r, H * .56, H * .14, '#93b4da');
      s += hills(r, H * .62, H * .07, '#6dab68');
      const c = pick(r, [['#8a6bd0', '#b49be6'], ['#f0c244', '#f8e08a'], ['#e56f98', '#f5a9c2']]);
      const top = H * .64, vx = W * bt(r, .35, .65), n = Math.round(14 * W / 400);
      s += `<rect y="${f(top)}" width="${W}" height="${f(H - top)}" fill="${c[0]}"/>`;
      for (let i = 0; i < n; i++) {
        const bx = (i / n) * W * 1.6 - W * .3, bw = W * 1.6 / n * .5;
        s += `<path d="M${f(vx)} ${f(top)}L${f(bx)} ${H}L${f(bx + bw)} ${H}Z" fill="${c[1]}" opacity=".75"/>`;
      }
      const tx = W * bt(r, .12, .88);
      s += `<rect x="${f(tx - 2 * U)}" y="${f(top - 24 * U)}" width="${f(4 * U)}" height="${f(26 * U)}" fill="#5b4330"/><circle cx="${f(tx)}" cy="${f(top - 34 * U)}" r="${f(18 * U)}" fill="#3f8a4f"/>`;
      return s;
    },
    savanna(r) {
      let s = fillRect(['#f2784b', '#f9b65f', '#fde2a1']);
      s += sun(W * bt(r, .3, .7), H * .6, 34 * U, '#fff3c4');
      s += hills(r, H * .76, H * .05, '#8a4636');
      s += acacia(W * bt(r, .2, .8), H * .86, 1.7 * U, '#3a1f1c');
      s += `<rect y="${f(H * .85)}" width="${W}" height="${f(H * .15)}" fill="#3a1f1c"/>`;
      return s;
    },
    castle(r) {
      const dusk = r() > .6, hz = H * .7, u = U, cx = W * bt(r, .38, .62);
      let s = fillRect(dusk ? ['#f2a36f', '#fde6bf'] : ['#5aa9ea', '#dcf2fc']);
      s += sun(bt(r, .12, .88) * W, H * .2, 14 * U);
      s += clouds(r, 3 + Math.round(W / 300), H * .06, H * .32);
      s += `<path d="M${f(cx - 96 * u)} ${f(hz + 2)}Q${f(cx - 44 * u)} ${f(hz - 60 * u)} ${f(cx)} ${f(hz - 64 * u)}T${f(cx + 96 * u)} ${f(hz + 2)}Z" fill="#6f8f5c"/>`;
      const wall = '#e6d6b6', wall2 = '#d6c29b', roof = '#56698a';
      s += `<rect x="${f(cx - 34 * u)}" y="${f(hz - 92 * u)}" width="${f(68 * u)}" height="${f(36 * u)}" fill="${wall}"/>`;
      [-40, 28].forEach(function (dx) {
        s += `<rect x="${f(cx + dx * u)}" y="${f(hz - 104 * u)}" width="${f(12 * u)}" height="${f(48 * u)}" fill="${wall2}"/>`;
        s += `<path d="M${f(cx + (dx - 2) * u)} ${f(hz - 104 * u)}l${f(8 * u)} ${f(-16 * u)}l${f(8 * u)} ${f(16 * u)}z" fill="${roof}"/>`;
      });
      s += `<rect x="${f(cx - 9 * u)}" y="${f(hz - 126 * u)}" width="${f(18 * u)}" height="${f(36 * u)}" fill="${wall2}"/>`;
      s += `<path d="M${f(cx - 11 * u)} ${f(hz - 126 * u)}l${f(11 * u)} ${f(-30 * u)}l${f(11 * u)} ${f(30 * u)}z" fill="${roof}"/>`;
      s += fillRect(['#3f9fd0', '#8fd3e6'], hz, H - hz);
      s += waves(r, hz + 6 * u, H * .9, 6 + Math.round(W / 100));
      s += `<path d="M0 ${H}L0 ${f(H * .93)}Q${f(W * .5)} ${f(H * .87)} ${W} ${f(H * .95)}L${W} ${H}Z" fill="#eadfbd"/>`;
      return s;
    },
    /* 砂漠（砂丘とラクダの隊列） */
    desert(r) {
      const dusk = r() > .45;
      let s = fillRect(dusk ? ['#ef8650', '#f8c283', '#fde6bd'] : ['#4ea6e8', '#bfe3f7', '#f8e7c4']);
      s += sun(bt(r, .2, .8) * W, H * (dusk ? .44 : .2), (dusk ? 22 : 15) * U, dusk ? '#fff0c2' : undefined);
      if (!dusk) s += clouds(r, 2 + Math.round(W / 400), H * .06, H * .26, .7);
      s += dunes(r, H * .6, H * .13, dusk ? '#eaa765' : '#efd09a');
      s += dunes(r, H * .72, H * .15, dusk ? '#dc8946' : '#e4b672');
      if (r() > .35) {
        const cx = W * bt(r, .2, .62), c = dusk ? '#5a2e1c' : '#7a5230';
        for (let i = 0; i < 3; i++) s += camel(cx + i * 34 * U, H * .745 + (i % 2) * 2 * U, .95 * U, c);
      }
      s += dunes(r, H * .88, H * .14, dusk ? '#bd6833' : '#d29a55');
      return s;
    },
    /* 高層ビルの街（ひときわ高いタワー） */
    tower(r) {
      const dusk = r() > .5, base = H * .86;
      let s = fillRect(dusk ? ['#f39a6b', '#fbd7a8'] : ['#4fa3ea', '#d8f0fb']);
      s += sun(bt(r, .15, .85) * W, dusk ? H * .5 : H * .18, 16 * U, dusk ? '#fff1c9' : undefined);
      if (!dusk) s += clouds(r, 3 + Math.round(W / 300), H * .06, H * .28);
      s += skyline(r, H * .8, 36, 96, dusk ? '#c9708a' : '#a9c4e2');
      const x = W * bt(r, .34, .66), h = H * .74, tiers = [[11, .3], [8, .52], [5.2, .72], [2.6, .88], [.7, 1]];
      let d = `M${f(x - 13 * U)} ${f(base)}`;
      tiers.forEach(function (t) { d += `L${f(x - t[0] * U)} ${f(base - h * (t[1] - .06))}L${f(x - t[0] * U)} ${f(base - h * t[1])}`; });
      tiers.slice().reverse().forEach(function (t) { d += `L${f(x + t[0] * U)} ${f(base - h * t[1])}L${f(x + t[0] * U)} ${f(base - h * (t[1] - .06))}`; });
      s += `<path d="${d}L${f(x + 13 * U)} ${f(base)}Z" fill="${dusk ? '#57305f' : '#7d9cc6'}"/>`;
      s += skyline(r, base, 30, 120, dusk ? '#6b3f73' : '#5f84b5', dusk ? '#ffe9a6' : '#dcecfb');
      s += `<rect y="${f(base)}" width="${W}" height="${f(H - base)}" fill="${dusk ? '#4a2d5c' : '#e3c68c'}"/>`;
      return s;
    },
    /* モスクと水辺 */
    mosque(r) {
      const dusk = r() > .45, base = H * .78;
      let s = fillRect(dusk ? ['#f08d6c', '#f8c7a0', '#fde7c8'] : ['#56a8ea', '#d9f0fb']);
      s += sun(bt(r, .12, .88) * W, H * (dusk ? .4 : .18), (dusk ? 20 : 15) * U, dusk ? '#fff1c9' : undefined);
      if (!dusk) s += clouds(r, 3 + Math.round(W / 300), H * .05, H * .28);
      s += skyline(r, base, 10, 34, dusk ? '#dba08f' : '#b9d0e6');
      s += mosqueShape(W * bt(r, .38, .62), base, 1.15 * U, dusk ? '#7a4868' : '#f6f1e6', dusk ? '#5b3357' : '#c9d9e6', dusk ? '#472646' : '#9db3c6');
      s += fillRect(dusk ? ['#8a5a7a', '#c98a86'] : ['#3f9fd0', '#8fd3e6'], base, H - base);
      s += waves(r, base + 6 * U, H * .96, 6 + Math.round(W / 100));
      return s;
    },
    /* 奇岩の谷と熱気球 */
    balloon(r) {
      let s = fillRect(pick(r, [['#f6a57a', '#fbd2a6', '#fdeed4'], ['#8fc4ee', '#f8d8b8', '#fdeed8'], ['#f4b08c', '#fbdcb6', '#fff3df']]));
      s += sun(W * bt(r, .2, .8), H * .56, 18 * U, '#fff4d2');
      s += ridge(r, H * .68, H * .08, '#e6b697', 60);
      const cols = [['#e5484d', '#f6d365'], ['#2f7fd6', '#f4f4f4'], ['#f08a3c', '#fff0c9'], ['#7b4fd0', '#f6c1e0'], ['#19a58f', '#f6e27a'], ['#d9408a', '#ffd9a8']];
      const n = 5 + Math.round(W / 240);
      for (let i = 0; i < n; i++) {
        const c = pick(r, cols), big = i < 2;
        s += balloonShape((i + bt(r, .2, .8)) / n * W, H * bt(r, big ? .16 : .1, big ? .34 : .5), bt(r, big ? 20 : 8, big ? 30 : 16) * U, c[0], c[1]);
      }
      s += chimneys(r, H * .84, Math.round(7 * W / 400), 34, 70, '#d9a47c', '#b98562');
      s += hills(r, H * .86, H * .05, '#c88c62');
      s += chimneys(r, H * .98, Math.round(4 * W / 400), 40, 84, '#b9774d', '#955a37');
      s += hills(r, H * .97, H * .05, '#a8643f');
      return s;
    },
    /* 白い石灰棚と温泉の池 */
    terrace(r) {
      let s = fillRect(['#5fb0ea', '#dff3fc']);
      s += sun(bt(r, .15, .85) * W, H * .16, 14 * U);
      s += clouds(r, 3 + Math.round(W / 300), H * .05, H * .26);
      s += ridge(r, H * .46, H * .12, '#9db9dd');
      s += hills(r, H * .5, H * .06, '#6aa56f');
      for (let i = 0; i < 5; i++) {
        const y = H * (.5 + i * .1), step = bt(r, 70, 110) * U;
        let d = `M0 ${H}L0 ${f(y)}`;
        for (let x = 0; x < W; x += step) d += `q${f(step / 2)} ${f(bt(r, 8, 16) * U)} ${f(step)} 0`;
        s += `<path d="${d}L${W + 200} ${H}Z" fill="${i % 2 ? '#eaf2f7' : '#ffffff'}"/>`;
        const m = 2 + Math.round(W / 300);
        for (let k = 0; k < m; k++) s += `<ellipse cx="${f(bt(r, 0, W))}" cy="${f(y + bt(r, 16, 24) * U)}" rx="${f(bt(r, 26, 54) * U)}" ry="${f(bt(r, 4, 7) * U)}" fill="${pick(r, ['#7fd6e6', '#9be3ea', '#62c7de'])}" opacity=".9"/>`;
      }
      return s;
    },
    /* 古代遺跡の列柱 */
    ruins(r) {
      const dusk = r() > .6, base = H * .8, u = U;
      let s = fillRect(dusk ? ['#f2a36f', '#fde6bf'] : ['#5aa9ea', '#dcf2fc']);
      s += sun(bt(r, .12, .88) * W, H * (dusk ? .4 : .18), 15 * U, dusk ? '#fff1c9' : undefined);
      if (!dusk) s += clouds(r, 3 + Math.round(W / 300), H * .06, H * .3);
      s += ridge(r, H * .66, H * .14, dusk ? '#c9a08a' : '#9db9dd');
      s += hills(r, H * .76, H * .08, '#7f9f6a');
      s += `<rect y="${f(base)}" width="${W}" height="${f(H - base)}" fill="#d8c49a"/>`;
      const n = Math.max(4, Math.round(6 * W / 400)), x0 = W * bt(r, .1, .2), gap = (W * .7) / n, stone = '#efe6d2', shade = '#d9cdb3';
      const full = 2 + Math.floor(r() * (n - 2));
      for (let i = 0; i < n; i++) {
        const x = x0 + i * gap, h = (i < full ? 86 : bt(r, 28, 70)) * u;
        s += `<rect x="${f(x - 5 * u)}" y="${f(base - h)}" width="${f(10 * u)}" height="${f(h)}" fill="${stone}"/>` +
          `<rect x="${f(x + 1.5 * u)}" y="${f(base - h)}" width="${f(3.5 * u)}" height="${f(h)}" fill="${shade}"/>` +
          `<rect x="${f(x - 8 * u)}" y="${f(base - 4 * u)}" width="${f(16 * u)}" height="${f(4 * u)}" fill="${shade}"/>`;
        if (i < full) s += `<rect x="${f(x - 8 * u)}" y="${f(base - h - 5 * u)}" width="${f(16 * u)}" height="${f(5 * u)}" fill="${stone}"/>`;
      }
      s += `<rect x="${f(x0 - 10 * u)}" y="${f(base - 99 * u)}" width="${f((full - 1) * gap + 20 * u)}" height="${f(9 * u)}" fill="${stone}"/>` +
        `<rect x="${f(x0 - 10 * u)}" y="${f(base - 92 * u)}" width="${f((full - 1) * gap + 20 * u)}" height="${f(2 * u)}" fill="${shade}"/>`;
      for (let i = 0; i < 4; i++) s += `<rect x="${f(bt(r, 0, W))}" y="${f(base + bt(r, 6, 40) * u)}" width="${f(bt(r, 14, 30) * u)}" height="${f(bt(r, 6, 10) * u)}" rx="${f(2 * u)}" fill="${shade}"/>`;
      return s;
    },
    /* モザイクランプの灯り（市場・夜の雰囲気） */
    lantern(r) {
      let s = fillRect(['#26122c', '#4a1f3d', '#7c3040']);
      for (let i = 0; i < Math.round(14 * W / 400); i++) s += `<circle cx="${f(bt(r, 0, W))}" cy="${f(bt(r, 0, H))}" r="${f(bt(r, 6, 20) * U)}" fill="${pick(r, ['#ffd27a', '#ff9d6b', '#ffe9b0'])}" opacity="${f(bt(r, .08, .22))}"/>`;
      const n = Math.max(4, Math.round(6 * W / 400)), cols = [['#e5484d', '#ffb199'], ['#1aa9a0', '#9af0dd'], ['#f2a531', '#ffe39a'], ['#2f7fd6', '#a9d4ff'], ['#c0399b', '#f6b3e2'], ['#f06a2a', '#ffc79a']];
      for (let i = 0; i < n; i++) {
        const x = (i + bt(r, .25, .75)) / n * W, y = H * bt(r, .3, .68), rad = bt(r, 15, 26) * U, c = pick(r, cols);
        s += `<path d="M${f(x)} 0V${f(y - rad)}" stroke="#d9b36a" stroke-width="${f(1.2 * U)}"/>` +
          `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad * 2.1)}" fill="${c[1]}" opacity=".16"/>` +
          `<path d="M${f(x - rad * .3)} ${f(y - rad * 1.02)}h${f(rad * .6)}l${f(rad * .12)} ${f(rad * .22)}h${f(-rad * .84)}z" fill="#d9b36a"/>` +
          `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rad * .86)}" ry="${f(rad)}" fill="${c[0]}"/>` +
          `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rad * .46)}" ry="${f(rad * .92)}" fill="${c[1]}" opacity=".7"/>` +
          `<path d="M${f(x - rad * .86)} ${f(y)}h${f(rad * 1.72)}M${f(x - rad * .74)} ${f(y - rad * .5)}h${f(rad * 1.48)}M${f(x - rad * .74)} ${f(y + rad * .5)}h${f(rad * 1.48)}" stroke="#fff" stroke-width="${f(1 * U)}" opacity=".45"/>` +
          `<path d="M${f(x - rad * .2)} ${f(y + rad * .98)}h${f(rad * .4)}l${f(-rad * .2)} ${f(rad * .5)}z" fill="#d9b36a"/>`;
      }
      return s;
    },
    /* フライングドレス（dress / dress:balloon / dress:city） */
    dress(r, v) {
      let s, front = '';
      if (v === 'balloon') {
        s = fillRect(['#f6a57a', '#fbd2a6', '#fdeed4']);
        s += sun(W * bt(r, .55, .85), H * .5, 18 * U, '#fff4d2');
        const cols = [['#e5484d', '#f6d365'], ['#2f7fd6', '#f4f4f4'], ['#f08a3c', '#fff0c9'], ['#19a58f', '#f6e27a']];
        for (let i = 0; i < 4 + Math.round(W / 300); i++) { const c = pick(r, cols); s += balloonShape(W * bt(r, .3, .98), H * bt(r, .08, .42), bt(r, 8, 20) * U, c[0], c[1]); }
        s += chimneys(r, H * .86, Math.round(6 * W / 400), 30, 60, '#d9a47c', '#b98562');
        s += hills(r, H * .9, H * .06, '#b9774d');
        front = hills(r, H * .99, H * .05, '#a8643f');
      } else if (v === 'city') {
        s = fillRect(['#f08d6c', '#f8c7a0', '#fde7c8']);
        s += sun(W * bt(r, .55, .85), H * .42, 20 * U, '#fff1c9');
        s += skyline(r, H * .8, 10, 34, '#dba08f');
        s += mosqueShape(W * bt(r, .62, .78), H * .8, .8 * U, '#7a4868', '#5b3357', '#472646');
        s += `<rect y="${f(H * .8)}" width="${W}" height="${f(H * .2)}" fill="#8a5a6a"/><rect y="${f(H * .86)}" width="${W}" height="${f(H * .14)}" fill="#e8d9c4"/>`;
      } else {
        s = fillRect(['#ef8650', '#f8c283', '#fde6bd']);
        s += sun(W * bt(r, .55, .85), H * .44, 22 * U, '#fff0c2');
        s += dunes(r, H * .62, H * .13, '#eaa765');
        s += dunes(r, H * .76, H * .12, '#dc8946');
        front = dunes(r, H * .98, H * .08, '#c8733a');
      }
      const x = W * bt(r, .26, .4), y = H * .9, k = 1.5 * U;
      const c = pick(r, [['#e23b4e', '#f58a8f'], ['#f2b632', '#fbe08a'], ['#2f7fd6', '#8fc2f5'], ['#e4558f', '#f7a9c8'], ['#7b4fd0', '#c0a5f0'], ['#19a58f', '#8fe0cf']]);
      const P = (dx, dy) => f(x + dx * k) + ' ' + f(y + dy * k);
      s += `<path d="M${P(0, -34)}C${P(28, -72)} ${P(86, -100)} ${P(150, -74)}C${P(122, -60)} ${P(112, -32)} ${P(140, -10)}C${P(92, -16)} ${P(42, 4)} ${P(7, 0)}L${P(-8, 0)}C${P(-10, -14)} ${P(-6, -26)} ${P(0, -34)}Z" fill="${c[0]}"/>`;
      s += `<path d="M${P(2, -34)}C${P(34, -62)} ${P(80, -84)} ${P(128, -70)}C${P(88, -66)} ${P(50, -40)} ${P(20, -8)}C${P(14, -18)} ${P(8, -28)} ${P(2, -34)}Z" fill="${c[1]}" opacity=".55"/>`;
      s += `<path d="M${P(-5, -57)}L${P(5, -57)}L${P(3.6, -33)}L${P(-3.6, -33)}Z" fill="${c[0]}"/>`;
      s += `<path d="M${P(4, -55)}L${P(15, -69)}M${P(-4, -55)}L${P(-12, -43)}" stroke="#eec3a0" stroke-width="${f(2.1 * k)}" stroke-linecap="round" fill="none"/>`;
      s += `<circle cx="${f(x)}" cy="${f(y - 64 * k)}" r="${f(4.8 * k)}" fill="#eec3a0"/>`;
      s += `<path d="M${P(-4.6, -65)}Q${P(-1, -72)} ${P(4.4, -66.5)}Q${P(0, -67.5)} ${P(-3, -62)}Q${P(-9, -56)} ${P(-13, -57)}Q${P(-8, -62)} ${P(-4.6, -65)}Z" fill="#3a2a22"/>`;
      return s + front;
    },
    food(r, v) {
      let s = fillRect(pick(r, [['#f8ecd9', '#efdcc0'], ['#eaf0e5', '#d7e4d1'], ['#f7e6e0', '#eed2ca'], ['#e8eef6', '#d5e0ec'], ['#fbf1cf', '#f3e2a8']]));
      const cx = W / 2, cy = H * .52, u = U;
      const C = (x, y, rad, fill, extra) => `<circle cx="${f(cx + x * u)}" cy="${f(cy + y * u)}" r="${f(rad * u)}" fill="${fill}"${extra || ''}/>`;
      const E = (x, y, rx, ry, fill, rot) => `<ellipse cx="${f(cx + x * u)}" cy="${f(cy + y * u)}" rx="${f(rx * u)}" ry="${f(ry * u)}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${f(cx + x * u)} ${f(cy + y * u)})"` : ''}/>`;
      const R = (x, y, w, h, fill, rx) => `<rect x="${f(cx + x * u)}" y="${f(cy + y * u)}" width="${f(w * u)}" height="${f(h * u)}" rx="${f((rx || 0) * u)}" fill="${fill}"/>`;
      const plate = (rad) => C(4, 6, rad, '#000', ' opacity=".08"') + C(0, 0, rad, '#fff') + C(0, 0, rad * .74, 'none', ` stroke="#ececec" stroke-width="${f(2 * u)}"`);
      switch (v) {
        case 'coffee':
          s += plate(96);
          s += `<path d="M${f(cx + 44 * u)} ${f(cy - 14 * u)}q${f(34 * u)} ${f(14 * u)} 0 ${f(28 * u)}" fill="none" stroke="#f3f3f3" stroke-width="${f(10 * u)}" stroke-linecap="round"/>`;
          s += C(0, 0, 54, '#fdfdfd', ` stroke="#e3e3e3" stroke-width="${f(2 * u)}"`) + C(0, 0, 45, '#6b3f22') + E(0, 2, 16, 20, '#e9d2ad') + E(0, -7, 7, 9, '#6b3f22');
          [[-150, -90, 30], [-136, 96, -20], [150, -84, 60], [142, 100, 10], [-166, 6, -50]].forEach(function (b) { s += E(b[0], b[1], 11, 7, '#5a341c', b[2]); });
          break;
        case 'cake':
          s += plate(98);
          s += `<path d="M${f(cx - 52 * u)} ${f(cy + 28 * u)}L${f(cx + 56 * u)} ${f(cy + 8 * u)}L${f(cx + 56 * u)} ${f(cy + 26 * u)}L${f(cx - 52 * u)} ${f(cy + 46 * u)}Z" fill="#d9a85a"/>`;
          s += `<path d="M${f(cx - 52 * u)} ${f(cy + 28 * u)}L${f(cx + 56 * u)} ${f(cy + 8 * u)}L${f(cx + 34 * u)} ${f(cy - 42 * u)}Z" fill="#f6dc94"/>`;
          s += `<path d="M${f(cx + 56 * u)} ${f(cy + 8 * u)}L${f(cx + 34 * u)} ${f(cy - 42 * u)}L${f(cx + 34 * u)} ${f(cy - 30 * u)}L${f(cx + 56 * u)} ${f(cy + 22 * u)}Z" fill="#8b5a2b"/>`;
          s += C(22, -6, 10, '#e5484d') + E(22, -15, 5, 2.5, '#4f9a55', -20);
          break;
        case 'citrus':
          [[-70, 10, 44], [40, -22, 52], [72, 62, 34]].forEach(function (o) {
            s += C(o[0] + 3, o[1] + 4, o[2], '#000', ' opacity=".08"') + C(o[0], o[1], o[2], '#f59e1b') + C(o[0], o[1], o[2] * .86, '#ffd77a');
            for (let a = 0; a < 6; a++) {
              const ang = a * Math.PI / 3;
              s += `<path d="M${f(cx + o[0] * u)} ${f(cy + o[1] * u)}L${f(cx + (o[0] + Math.cos(ang) * o[2] * .82) * u)} ${f(cy + (o[1] + Math.sin(ang) * o[2] * .82) * u)}" stroke="#f59e1b" stroke-width="${f(2.5 * u)}"/>`;
            }
          });
          s += E(-14, -84, 26, 10, '#4f9a55', -30) + E(-116, 84, 22, 9, '#4f9a55', 20);
          break;
        case 'jar':
          s += E(4, 78, 58, 9, 'rgba(0,0,0,.1)');
          s += R(-42, -50, 84, 126, '#e8a637', 16) + R(-34, -38, 12, 100, '#f6c869', 6) + R(-46, -72, 92, 26, '#8a5a2b', 6);
          s += R(-28, -6, 60, 46, '#fff8e8', 4) + R(-18, 6, 40, 4, '#c9a26a', 2) + R(-18, 16, 28, 4, '#c9a26a', 2);
          break;
        case 'pasta':
          s += plate(100);
          for (let i = 0; i < 5; i++) s += C(bt(r, -6, 6), bt(r, -6, 6), 58 - i * 11, 'none', ` stroke="${i % 2 ? '#f3d06a' : '#e6b945'}" stroke-width="${f(8 * u)}"`);
          s += C(-20, -14, 9, '#e5484d') + C(22, 10, 8, '#e5484d') + C(-4, 26, 7, '#e5484d') + E(14, -24, 12, 6, '#4f9a55', -30) + E(-26, 14, 11, 5, '#4f9a55', 40);
          break;
        case 'ham':
          s += R(-124, -74, 248, 156, '#b98a55', 20) + R(-116, -66, 232, 140, '#d6ab74', 16);
          [[-54, -8, -20], [0, 12, 10], [54, -6, 25]].forEach(function (o) {
            s += E(o[0], o[1], 48, 30, '#e37f86', o[2]) + E(o[0], o[1], 34, 18, '#f0a3a6', o[2]) + E(o[0] - 6, o[1] - 2, 14, 5, '#fbe3df', o[2]);
          });
          break;
        case 'fish':
          s += C(4, 6, 98, '#000', ' opacity=".08"') + C(0, 0, 98, '#2f5d8a') + C(0, 0, 84, '#f4f1e8');
          for (let i = 0; i < 70; i++) {
            const a = r() * 6.283, d = Math.sqrt(r()) * 72, x = cx + Math.cos(a) * d * u, y = cy + Math.sin(a) * d * u;
            s += `<path d="M${f(x)} ${f(y)}q${f(4 * u)} ${f(bt(r, -4, 4) * u)} ${f(8 * u)} 0" stroke="#cfc9b8" stroke-width="${f(1.8 * u)}" fill="none" stroke-linecap="round"/>`;
          }
          s += E(-4, 2, 18, 8, '#5aa35f', 30) + C(20, -12, 8, '#f2b33d');
          break;
        case 'pudding':
          [-78, 0, 78].forEach(function (x) {
            s += E(x + 3, 54, 32, 6, 'rgba(0,0,0,.08)');
            s += R(x - 30, -34, 60, 86, '#f8e6a6', 12) + R(x - 30, -34, 60, 24, '#a9642a', 10) + C(x, -40, 9, '#d92f45');
          });
          break;
        case 'oil':
          s += E(4, 76, 34, 7, 'rgba(0,0,0,.1)');
          s += R(-26, -40, 52, 114, '#e9c04f', 12) + R(-10, -74, 20, 40, '#e9c04f', 4) + R(-13, -88, 26, 16, '#3a3a3a', 4) + R(-17, -6, 34, 42, '#fffaf0', 3);
          for (let a = 0; a < 5; a++) {
            const ang = a * Math.PI * 2 / 5 - Math.PI / 2;
            s += C(96 + Math.cos(ang) * 16, 30 + Math.sin(ang) * 16, 14, '#d83a4a');
          }
          s += C(96, 30, 8, '#f6cf52') + E(60, 62, 18, 8, '#3f8a4f', -30);
          break;
        case 'dates':
          s += plate(98);
          for (let i = 0; i < 9; i++) {
            const a = i * .7 + bt(r, -.2, .2), d = 18 + (i % 3) * 20, dx = Math.cos(a) * d, dy = Math.sin(a) * d, rot = a * 57.3 + 30;
            s += E(dx, dy, 17, 9, i % 2 ? '#6b3a1f' : '#7d4526', rot) + E(dx - 3, dy - 2, 6, 2, '#a86a3d', rot);
          }
          s += E(-70, 62, 16, 7, '#4f9a55', -30);
          break;
        case 'baklava':
          s += plate(100);
          [[-44, -26], [0, -34], [44, -22], [-24, 12], [22, 14], [-2, 48]].forEach(function (o) {
            const dia = (w, h, fill) => `<path d="M${f(cx + (o[0] - w) * u)} ${f(cy + o[1] * u)}L${f(cx + o[0] * u)} ${f(cy + (o[1] - h) * u)}L${f(cx + (o[0] + w) * u)} ${f(cy + o[1] * u)}L${f(cx + o[0] * u)} ${f(cy + (o[1] + h) * u)}Z" fill="${fill}"/>`;
            s += dia(22, 14, '#d99a3a') + dia(15, 9.5, '#f0c36a') + C(o[0], o[1], 4.5, '#7aa84a');
          });
          break;
        case 'mezze':
          s += R(-128, -78, 256, 160, '#c9a06a', 18);
          [[-70, -20, 40, '#e9d7a8', '#c98a3a'], [16, -30, 34, '#f4efe6', '#7aa84a'], [84, 22, 30, '#e98a6a', '#fff3df'], [-10, 38, 30, '#b5563a', '#f0c36a']].forEach(function (o) {
            s += C(o[0] + 2, o[1] + 3, o[2] + 5, '#000', ' opacity=".1"') + C(o[0], o[1], o[2] + 5, '#fff') + C(o[0], o[1], o[2], o[3]) + C(o[0] + 4, o[1] - 3, o[2] * .3, o[4]);
          });
          s += E(-96, 52, 30, 12, '#e8c98a', -18) + E(-92, 48, 30, 12, '#f1d9a4', -18);
          break;
        case 'kebab':
          s += plate(100);
          [-26, 0, 26].forEach(function (y, i) {
            s += R(-78, y - 2, 156, 4, '#b9b9b9', 2);
            [-46, -16, 14, 44].forEach(function (x, k) { s += R(x - 12, y - 9, 24, 18, (i + k) % 3 === 2 ? '#d9483a' : (i + k) % 3 === 1 ? '#6f9a3f' : '#8a4a2b', 5); });
          });
          s += E(62, 62, 18, 8, '#4f9a55', -30) + C(-66, 60, 10, '#f2e9d8');
          break;
        case 'tea':
          s += C(4, 6, 62, '#000', ' opacity=".08"') + C(0, 0, 62, '#fff') + C(0, 0, 46, 'none', ` stroke="#d9483a" stroke-width="${f(3 * u)}"`);
          s += C(0, 0, 34, '#f7f7f7', ` stroke="#e3e3e3" stroke-width="${f(2 * u)}"`) + C(0, 0, 27, '#b5471d') + C(-6, -6, 8, '#d9703a', ' opacity=".6"');
          [[-120, -70], [118, 66], [-112, 78]].forEach(function (o) { s += R(o[0] - 9, o[1] - 9, 18, 18, '#fbfbfb', 3); });
          s += E(112, -70, 20, 8, '#4f9a55', 25);
          break;
        default:
          s += plate(96) + C(0, 0, 44, '#f2b33d') + E(0, -4, 20, 8, '#4f9a55', 20);
      }
      return s;
    }
  };

  /**
   * @param {string} kind  シーン名 (beach / lagoon / mountain / snow / city / night / temple / canyon / forest / field / savanna / castle
   *                       / desert / tower / mosque / balloon / terrace / ruins / lantern / dress[:balloon|:city] / food:xxx)
   * @param {string} seed  同じ文字列なら同じ絵になります
   * @param {number} [w=400] @param {number} [h=300]
   * @returns {string} data URI
   */
  function scene(kind, seed, w, h) {
    const key = [kind, seed, w, h].join('|');
    if (cache.has(key)) return cache.get(key);
    W = w || 400; H = h || 300; U = H / 300; gid = 0;
    const parts = String(kind || 'mountain').split(':');
    const r = makeRng(hash(parts[0] + '/' + (seed || '')));
    const body = (SCENES[parts[0]] || SCENES.mountain)(r, parts[1]);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
    const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    cache.set(key, uri);
    return uri;
  }

  global.Scenes = { scene: scene };
})(window);
