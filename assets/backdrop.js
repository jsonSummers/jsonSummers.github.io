/* Home backdrop, painted by hand in SVG: bracket-fungus "fountains" (curved ribbons with red and black rims and
   curved gill lines) among cream cauliflower clouds. No images, no maths beyond curves; edit the lists at the
   bottom to move, add or remove things. Drawn once at load; the slow drift is CSS (.pl in index.html). */
(function () {
  var svg = document.getElementById('ink');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var INK = '#141a2b', RED = '#b4443f', BRN = '#5e4034', CREAM = '#f8f1e4', OCH = '#d6a468', SAND = '#e6cba2', ROSE = '#e3b5a6';
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function ur(a, b) { return a + (b - a) * rnd(); }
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
    g.innerHTML = html;
    parent.appendChild(g);
  }

  /* One ribbon: a curved petal that leaves (ax,ay), arcs out and ends in a scalloped, red-and-black rimmed lip. */
  function ribbon(ax, ay, th, L, curl, W) {
    var d1 = th, d2 = th + curl;
    var p1 = [ax + 0.55 * L * Math.cos(d1), ay + 0.55 * L * Math.sin(d1)];
    var p2 = [ax + L * Math.cos(d2), ay + L * Math.sin(d2)];
    var w1 = ur(2, 4), w2 = ur(5, 9), ph1 = ur(0, 6), ph2 = ur(0, 6), sc = Math.round(ur(5, 9));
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
    function H(s) { return W * (0.05 + 0.95 * Math.pow(s, 0.85)) * (1 + 0.09 * Math.sin(w1 * s + ph1) + 0.05 * Math.sin(w2 * s + ph2)); }
    function edge(s, k, wf) {
      var b = B(s), t = T(s), h = H(s) * wf;
      return [b[0] - t[1] * h * k, b[1] + t[0] * h * k];
    }
    function shape(smax, wf, capf) {
      var pts = [], n = 22, i, s;
      for (i = 0; i <= n; i++) { s = smax * i / n; pts.push(edge(s, 1, wf)); }
      // scalloped lip, left to right across the end
      var b = B(smax), t = T(smax), h = H(smax) * wf, m = 40;
      for (i = 1; i < m; i++) {
        var a = Math.PI * i / m;                      // 0..PI across the end
        var k = Math.cos(a);                          // +1 (left) .. -1 (right)
        var out = Math.sin(a) * capf * h * (1 + 0.28 * Math.abs(Math.sin(a * sc)));
        pts.push([b[0] - t[1] * h * k + t[0] * out, b[1] + t[0] * h * k + t[1] * out]);
      }
      for (i = n; i >= 0; i--) { s = smax * i / n; pts.push(edge(s, -1, wf)); }
      return 'M' + pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z';
    }
    var g = '';
    // rim layers: black, red, brown, then cream body; each a little shorter and narrower so the rims show all round
    g += '<path d="' + shape(1, 1, .42) + '" fill="' + INK + '"/>';
    g += '<path d="' + shape(.985, .955, .4) + '" fill="' + RED + '"/>';
    g += '<path d="' + shape(.93, .9, .38) + '" fill="' + BRN + '"/>';
    g += '<path d="' + shape(.895, .87, .36) + '" fill="' + CREAM + '"/>';
    g += '<path d="' + shape(.7, .8, .3) + '" fill="' + OCH + '" opacity=".75"/>';
    g += '<path d="' + shape(.56, .7, .26) + '" fill="' + CREAM + '"/>';
    g += '<path d="' + shape(.4, .55, .22) + '" fill="' + SAND + '" opacity=".9"/>';
    g += '<path d="' + shape(.2, .4, .2) + '" fill="' + BRN + '" opacity=".85"/>';
    // ink smudged along the lip, as on the painted original
    g += '<path d="' + shape(.985, .955, .4) + '" fill="none" stroke="' + INK + '" stroke-width="9" opacity=".5" filter="url(#smudge)"/>';
    g += '<path d="' + shape(.9, .88, .37) + '" fill="none" stroke="' + RED + '" stroke-width="12" opacity=".45" filter="url(#smudge)"/>';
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
      g += '<path d="' + d + '" fill="none" stroke="' + (streak ? OCH : INK) + '" stroke-width="' + f1(streak ? ur(4, 8) : ur(.6, 1.6)) + '" stroke-linecap="round" opacity="' + f1(streak ? ur(.18, .3) : ur(.25, .5)) + '"/>';
    }
    
    return g;
  }

  function fountain(ax, ay, th, L, spread, count, W) {
    var g = '', i;
    for (i = 0; i < count; i++) {
      var f = count > 1 ? i / (count - 1) - .5 : 0;
      var a = th + f * spread + ur(-.08, .08), curl = f * ur(1.6, 2.4) + ur(-.2, .2);
      g += ribbon(ax, ay, a, L * ur(.8, 1.1), curl, W * ur(1.0, 1.4));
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
    cs.forEach(function (c) { g += '<circle cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" r="' + f1(c[2] + 7) + '" fill="' + INK + '"/>'; });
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
  defs.innerHTML = '<filter id="smudge" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3.5"/></filter>';
  svg.insertBefore(defs, svg.firstChild);
  var clouds = svg.querySelector('#clouds'), fans = svg.querySelector('#fans');
  if (!clouds || !fans) return;
  var R = Math.PI / 180;
  [[130, 200, 28, 190], [420, 80, 22, 150], [820, 60, 22, 150], [1240, 90, 24, 160], [1510, 260, 24, 160], [50, 600, 22, 150],
   [1550, 640, 22, 150], [310, 900, 24, 160], [770, 930, 22, 150], [1200, 910, 24, 160], [700, 500, 26, 200], [1010, 520, 24, 170]]
    .forEach(function (c) { sway(clouds, cloud(c[0], c[1], c[2], c[3], 16, 50), ur(55, 90), f1(ur(-1.4, 1.4)), c[0], c[1]); });
  // [apex x, apex y, direction (deg, -90 = up), length, spread (deg), ribbons, width]
  [[640, 1080, -92, 640, 70, 5, 120], [1400, 1060, -128, 520, 60, 4, 100], [130, 1060, -52, 540, 60, 4, 100],
   [1100, 30, 118, 470, 60, 4, 92], [330, 50, 62, 400, 55, 4, 86], [1640, 470, 182, 430, 50, 3, 90],
   [-30, 520, 4, 380, 50, 3, 80], [880, 1080, -80, 420, 50, 3, 80], [760, -20, 94, 330, 45, 3, 70]]
    .forEach(function (f) { sway(fans, fountain(f[0], f[1], f[2] * R, f[3], f[4] * R, f[5], f[6]), ur(50, 85), f1(ur(1, 2.4) * (rnd() < .5 ? -1 : 1)), f[0], f[1]); });
})();
