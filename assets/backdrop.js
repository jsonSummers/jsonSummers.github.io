/* Home backdrop, painted by hand in SVG: bracket-fungus "fountains" (curved ribbons with red and black rims and
   curved gill lines) among cream cauliflower clouds. No images, no maths beyond curves; edit the lists at the
   bottom to move, add or remove things. Drawn once at load; the slow drift is CSS (.pl in index.html). */
(function () {
  var svg = document.getElementById('ink');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var INK = '#2d3558', RED = '#cf6f63', BRN = '#8c6a60', CREAM = '#fbf5ec', OCH = '#e2bb8c', SAND = '#b9bfdc', ROSE = '#ecc2b6';
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function ur(a, b) { return a + (b - a) * rnd(); }
  var NT = [], ni; for (ni = 0; ni < 256; ni++) NT.push(rnd() * 2 - 1);
  function vn(x) { var i = Math.floor(x), f = x - i; f = f * f * (3 - 2 * f); return NT[((i % 256) + 256) % 256] * (1 - f) + NT[(((i + 1) % 256) + 256) % 256] * f; }
  function f1(n) { return Math.round(n * 10) / 10; }

  function add(parent, html) {
    var g = document.createElementNS(NS, 'g');
    g.innerHTML = html;
    while (g.firstChild) parent.appendChild(g.firstChild);
  }
  function sway(parent, html, dur, deg, cx, cy) {
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'pl');
    g.setAttribute('style', 'transform-origin:' + cx + 'px ' + cy + 'px;animation-duration:' + dur + 's;animation-delay:-' + f1(ur(0, dur)) + 's;--s:' + deg + 'deg');
    g.innerHTML = '<g filter="url(#wash)">' + html + '</g>';
    if (parent.id === 'fans') g.style.opacity = '.88';
    parent.appendChild(g);
  }

  /* One ribbon: a curved petal that leaves (ax,ay), arcs out and ends in a scalloped, red-and-black rimmed lip. */
  function ribbon(ax, ay, th, L, curl, W) {
    var d1 = th, d2 = th + curl;
    var p1 = [ax + 0.55 * L * Math.cos(d1), ay + 0.55 * L * Math.sin(d1)];
    var p2 = [ax + L * Math.cos(d2), ay + L * Math.sin(d2)];
    var w1 = ur(2, 4), w2 = ur(5, 9), ph1 = ur(0, 6), ph2 = ur(0, 6), sc = Math.round(ur(3, 6));
    function B(s) {
      var u = 1 - s;
      return [u * u * ax + 2 * u * s * p1[0] + s * s * p2[0], u * u * ay + 2 * u * s * p1[1] + s * s * p2[1]];
    }
    function T(s) {
      var u = 1 - s;
      var x = 2 * u * (p1[0] - ax) + 2 * s * (p2[0] - p1[0]), y = 2 * u * (p1[1] - ay) + 2 * s * (p2[1] - p1[1]);
      var m = Math.hypot(x, y) || 1;
      return [x / m, y / m];
    }
    function H(s) { return W * (0.06 + 0.94 * Math.pow(s, 0.6)) * (1 + 0.09 * Math.sin(w1 * s + ph1) + 0.05 * Math.sin(w2 * s + ph2) + 0.17 * vn(s * 7 + ph1 * 9) + 0.035 * vn(s * 23 + ph2 * 7)); }
    function edge(s, k, wf) {
      var b = B(s), t = T(s), h = H(s) * wf;
      var j = (1 + 0.045 * vn(s * 41 + k * 7 + ph1 * 3) + 0.07 * Math.sin(s * 17 + ph2 + k * 2) * s) * h * k;
      return [b[0] - t[1] * j, b[1] + t[0] * j];
    }
    function shape(smax, wf, capf) {
      var pts = [], n = 22, i, s;
      for (i = 0; i <= n; i++) { s = smax * i / n; pts.push(edge(s, 1, wf)); }
      // scalloped lip, left to right across the end
      var b = B(smax), t = T(smax), h = H(smax) * wf, m = 40;
      for (i = 1; i < m; i++) {
        var a = Math.PI * i / m;                      // 0..PI across the end
        var k = Math.cos(a);                          // +1 (left) .. -1 (right)
        var out = Math.sin(a) * capf * h * (1 + 0.5 * Math.abs(Math.sin(a * sc + vn(a * 3 + ph2) * 2)) + 0.12 * vn(a * 14 + ph1 * 5));
        pts.push([b[0] - t[1] * h * k + t[0] * out, b[1] + t[0] * h * k + t[1] * out]);
      }
      for (i = n; i >= 0; i--) { s = smax * i / n; pts.push(edge(s, -1, wf)); }
      return 'M' + pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z';
    }
    var g = '<path d="' + shape(1, 1.05, .45) + '" fill="' + INK + '" opacity=".2" transform="translate(7 9)" filter="url(#bleed)"/>';
    // rim layers: black, red, brown, then cream body; each a little shorter and narrower so the rims show all round
    g += '<path d="' + shape(1, 1, .42) + '" fill="' + INK + '" opacity=".7"/>';
    g += '<path d="' + shape(.985, .955, .4) + '" fill="' + RED + '"/>';
    g += '<path d="' + shape(.93, .9, .38) + '" fill="' + BRN + '"/>';
    g += '<path d="' + shape(.895, .87, .36) + '" fill="' + CREAM + '" opacity=".9"/>';
    g += '<path d="' + shape(.7, .8, .3) + '" fill="' + OCH + '" opacity=".75"/>';
    g += '<path d="' + shape(.56, .7, .26) + '" fill="' + CREAM + '"/>';
    g += '<path d="' + shape(.4, .55, .22) + '" fill="' + SAND + '" opacity=".7"/>';
    g += '<path d="' + shape(.2, .4, .2) + '" fill="' + BRN + '" opacity=".85"/>';
    // the pale curled lip of the frond, broken where it rolls under
    g += '<path d="' + shape(.992, .985, .41) + '" fill="none" stroke="' + CREAM + '" stroke-width="4.5" opacity=".85" stroke-dasharray="' + Math.round(ur(40, 90)) + ' ' + Math.round(ur(18, 40)) + ' ' + Math.round(ur(90, 200)) + ' ' + Math.round(ur(20, 50)) + '" stroke-linecap="round" transform="translate(-1.5 -2.5)"/>';
    // ink smudged along the lip, as on the painted original
    g += '<path d="' + shape(.985, .955, .4) + '" fill="none" stroke="' + INK + '" stroke-width="9" opacity=".5" filter="url(#smudge)"/>';
    g += '<path d="' + shape(.9, .88, .37) + '" fill="none" stroke="' + RED + '" stroke-width="12" opacity=".45" filter="url(#smudge)"/>';
    // growth ridges: wobbly arcs across the ribbon, a dark line with a pale one beside it so they stand up like the shelf of a bracket fungus
    var nr = Math.round(ur(7, 12)), q, kk;
    for (q = 0; q < nr; q++) {
      var sq = .14 + .72 * (q + ur(.1, .9)) / nr, dd = '', dl = '', bow = ur(-.05, .08), o = ur(0, 99);
      for (kk = -1; kk <= 1.001; kk += .1) {
        var ss = sq + bow * (1 - kk * kk) + .012 * vn(kk * 6 + o), bb = B(ss), tt = T(ss), hh = H(ss) * .9 * kk;
        var px = bb[0] - tt[1] * hh, py = bb[1] + tt[0] * hh;
        dd += (dd ? 'L' : 'M') + f1(px) + ' ' + f1(py); dl += (dl ? 'L' : 'M') + f1(px + 2) + ' ' + f1(py + 2.5);
      }
      g += '<path d="' + dl + '" fill="none" stroke="' + CREAM + '" stroke-width="3.5" opacity=".35" stroke-linecap="round"/>';
      g += '<path d="' + dd + '" fill="none" stroke="' + (q % 3 ? BRN : INK) + '" stroke-width="' + f1(ur(1, 2.8)) + '" opacity="' + f1(ur(.12, .25)) + '" stroke-linecap="round"/>';
    }
    // curved gill lines and a few broad ochre streaks following the same curve
    var n = Math.round(W / 2.4) + 10, i2, j;
    for (i2 = 0; i2 < n; i2++) {
      var k = -0.94 + 1.88 * (i2 + ur(.15, .85)) / n, s0 = ur(.08, .3), s1 = ur(.62, .9);
      var d = '';
      for (j = 0; j <= 14; j++) {
        var s = s0 + (s1 - s0) * j / 14, b = B(s), t = T(s), h = H(s) * .86 * (k * (1 + .12 * s));
        d += (j ? 'L' : 'M') + f1(b[0] - t[1] * h) + ' ' + f1(b[1] + t[0] * h);
      }
      var streak = rnd() < .22;
      g += '<path d="' + d + '" fill="none" stroke="' + (streak ? OCH : INK) + '" stroke-width="' + f1(streak ? ur(6, 12) : ur(.5, 1.1)) + '" stroke-linecap="round" opacity="' + f1(streak ? ur(.15, .25) : ur(.12, .25)) + '"/>';
    }
    
    return g;
  }

  /* A sumi brush stroke: tapered, wobbling, with a soft bleed and a dry-brush edge of broken hairlines. */
  function brush(x0, y0, x1, y1, bend, w, col, op) {
    var cx = (x0 + x1) / 2 - (y1 - y0) * bend, cy = (y0 + y1) / 2 + (x1 - x0) * bend, n = 28, L = [], R = [], i, o = ur(0, 99), g = '';
    for (i = 0; i <= n; i++) {
      var s = i / n, u = 1 - s, x = u * u * x0 + 2 * u * s * cx + s * s * x1, y = u * u * y0 + 2 * u * s * cy + s * s * y1;
      var tx = 2 * u * (cx - x0) + 2 * s * (x1 - cx), ty = 2 * u * (cy - y0) + 2 * s * (y1 - cy), m = Math.hypot(tx, ty) || 1;
      var h = w * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.05)), .6) * (1 + .35 * vn(s * 7 + o)) / 2;
      L.push([x - ty / m * h, y + tx / m * h]); R.push([x + ty / m * h, y - tx / m * h]);
    }
    var d = 'M' + L.concat(R.reverse()).map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z';
    g += '<path d="' + d + '" fill="' + col + '" opacity="' + op + '" filter="url(#bleed)"/>';
    g += '<path d="' + d + '" fill="' + col + '" opacity="' + f1(op * .6) + '"/>';
    for (i = 0; i < 7; i++) {
      var a = ur(.1, .6), b = a + ur(.25, .4), dd = '', j;
      for (j = 0; j <= 10; j++) { var q = Math.round((a + (b - a) * j / 10) * n); var p = i % 2 ? L[Math.min(q, n)] : R[Math.min(n - q, n)]; dd += (j ? 'L' : 'M') + f1(p[0] + ur(-1, 1)) + ' ' + f1(p[1] + ur(-1, 1)); }
      g += '<path d="' + dd + '" fill="none" stroke="' + col + '" stroke-width="' + f1(ur(.6, 1.6)) + '" opacity="' + f1(op * .7) + '"/>';
    }
    return g;
  }

  function fountain(ax, ay, th, L, spread, count, W) {
    var g = '', i;
    for (i = 0; i < count; i++) {
      var f = count > 1 ? i / (count - 1) - .5 : 0;
      var a = th + f * spread + ur(-.08, .08), curl = f * ur(1.2, 2.4) + ur(-.45, .45);
      g += ribbon(ax, ay, a, L * ur(.7, 1.0), curl, W * ur(1.7, 2.2));
    }
    return g;
  }

  /* Cream cauliflower cloud: overlapping lobes with a broken black outline and a red fringe, ringed by beads. */
  function cloud(cx, cy, n, spread, rmin, rmax) {
    var cs = [], i, g = '';
    for (i = 0; i < n; i++) {
      var a = ur(0, 6.283), d = Math.sqrt(rnd()) * spread;
      cs.push([cx + d * Math.cos(a), cy + d * Math.sin(a) * .8, ur(rmin, rmax)]);
    }
    cs.forEach(function (c) { g += '<circle cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" r="' + f1(c[2] + 7) + '" fill="' + INK + '" opacity=".4"/>'; });
    cs.forEach(function (c, k) {
      if (k % 2) g += '<circle cx="' + f1(c[0] + 2) + '" cy="' + f1(c[1] + 3) + '" r="' + f1(c[2] + 2) + '" fill="' + RED + '"/>';
    });
    cs.forEach(function (c) { g += '<circle cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" r="' + f1(c[2] - 1) + '" fill="' + CREAM + '"/>'; });
    cs.forEach(function (c, k) {
      if (k % 3 === 0) g += '<circle cx="' + f1(c[0] + 3) + '" cy="' + f1(c[1] + 3) + '" r="' + f1(c[2] * .62) + '" fill="' + SAND + '" opacity=".55"/>';
    });
    for (i = 0; i < n * 3; i++) {
      var q = cs[Math.floor(rnd() * n)], a2 = ur(0, 6.283), r2 = q[2] + ur(8, 20);
      g += '<circle cx="' + f1(q[0] + r2 * Math.cos(a2)) + '" cy="' + f1(q[1] + r2 * Math.sin(a2)) + '" r="' + f1(ur(1.5, 4)) + '" fill="' + (rnd() < .5 ? INK : RED) + '" opacity="' + f1(ur(.5, .9)) + '"/>';
    }
    return g;
  }

  var defs = document.createElementNS(NS, 'defs');
  defs.innerHTML = '<filter id="wash" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="18"/><feGaussianBlur stdDeviation="2.4"/></filter><filter id="bleed" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter><filter id="smudge" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>';
  svg.insertBefore(defs, svg.firstChild);
  var clouds = svg.querySelector('#clouds'), fans = svg.querySelector('#fans');
  if (!clouds || !fans) return;
  var R = Math.PI / 180;
  [[130, 200, 28, 190], [420, 80, 22, 150], [820, 60, 22, 150], [1240, 90, 24, 160], [1510, 260, 24, 160], [50, 600, 22, 150],
   [1550, 640, 22, 150], [310, 900, 24, 160], [770, 930, 22, 150], [1200, 910, 24, 160], [700, 500, 26, 200], [1010, 520, 24, 170]]
    .forEach(function (c) { sway(clouds, cloud(c[0], c[1], c[2], c[3], 16, 50), ur(55, 90), f1(ur(-1.4, 1.4)), c[0], c[1]); });
  // [apex x, apex y, direction (deg, -90 = up), length, spread (deg), ribbons, width]
  [[640, 1080, -92, 620, 80, 6, 90], [1400, 1060, -128, 520, 70, 5, 78], [130, 1060, -52, 540, 70, 5, 78],
   [1100, 30, 118, 470, 70, 5, 70], [330, 50, 62, 420, 65, 5, 66], [1640, 470, 182, 430, 60, 4, 68],
   [-30, 520, 4, 390, 60, 4, 62], [880, 1080, -80, 420, 60, 4, 62], [760, -20, 94, 340, 55, 4, 56]]
    .forEach(function (f) { sway(fans, fountain(f[0], f[1], f[2] * R, f[3], f[4] * R, f[5], f[6]), ur(50, 85), f1(ur(1, 2.4) * (rnd() < .5 ? -1 : 1)), f[0], f[1]); });
  // long ink strokes that tie the bouquets and clouds together: [x0, y0, x1, y1, bend, width, colour, opacity]
  [[-40, 760, 420, 520, .3, 34, INK, .5], [1650, 800, 1180, 560, -.3, 40, INK, .5], [300, 330, 700, 120, -.25, 26, BRN, .45],
   [900, 160, 1350, 380, .3, 30, INK, .45], [60, 100, 240, 420, .2, 22, RED, .4], [1500, 120, 1340, 460, -.2, 24, RED, .4],
   [520, 700, 880, 640, .3, 30, INK, .4], [1100, 940, 1500, 760, -.3, 34, BRN, .45], [200, 980, 520, 800, .25, 28, OCH, .5]]
    .forEach(function (b) { sway(fans, brush(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7]), ur(60, 95), f1(ur(.8, 1.8) * (rnd() < .5 ? -1 : 1)), b[0], b[1]); });
})();
