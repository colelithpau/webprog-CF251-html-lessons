(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Helpers */
  function $(id) { return document.getElementById(id); }

  function storeGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function storeSet(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  // Turns SVG markup into an image URL for the canvas and lists
  function svgUrl(inner) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + inner + '</svg>');
  }

  // Logo image. If it fails to load, a text label takes its place.
  function logoImg(src, label) {
    var img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = function () {
      var span = document.createElement('span');
      span.className = 'label';
      span.textContent = label;
      img.replaceWith(span);
    };
    return img;
  }

  /* Theme, footer, hero, rings*/
  function initTheme() {
    var root = document.documentElement;
    $('themeBtn').addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      storeSet('theme', next);
    });
  }

  function initYear() {
    $('year').textContent = new Date().getFullYear();
  }

  function initPixelArt() {
  var canvas = $('pixelArt');
  if (!canvas) return;

  // 1 = filled pixel, 0 = empty. Edit the rows to change the shape.
  var art = [
    '011100001110',
    '011111111110',
    '111111111111',
    '011111111110',
    '001111111100',
    '000111111000',
    '000011110000',
    '000001100000'
  ];

  var COLS = art[0].length, ROWS = art.length;
  var CELL = 10, GAP = 2;
  var DPR = Math.min(2, window.devicePixelRatio || 1);
  var W = COLS * CELL, H = ROWS * CELL;
  var reduce = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  canvas.width = W * DPR;
  canvas.height = H * DPR;
  canvas.style.width = '120px';
  canvas.style.height = 'auto';

  var ctx = canvas.getContext('2d');
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  var color = getComputedStyle(document.documentElement)
    .getPropertyValue('--pink').trim() || '#f2a7bd';

  var pixels = [];
  art.forEach(function (row, y) {
    for (var x = 0; x < row.length; x++) {
      if (row[x] === '1') pixels.push({ x: x, y: y, phase: (x + y) * 0.35 });
    }
  });

  var start = performance.now();

  function draw(now) {
    var t = (now - start) / 1000;
    // Heartbeat: a quick swell about every 1.5 seconds
    var beat = 1 + 0.07 * Math.pow(Math.max(0, Math.sin(t * 4)), 6);

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = color;

    pixels.forEach(function (p) {
      // Pixels pop in from the center outward, then keep bobbing
      var intro = Math.min(1, Math.max(0, (t - p.phase * 0.15) / 0.4));
      var ease = 1 - Math.pow(1 - intro, 3);
      var wave = Math.sin(t * 2.2 - p.phase) * 2;

      var size = (CELL - GAP) * ease * beat;
      var cx = p.x * CELL + CELL / 2;
      var cy = p.y * CELL + CELL / 2 + wave;
      ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
    });

    if (!reduce) requestAnimationFrame(draw);
  }

  if (reduce) {
    // Show the finished heart, still, for visitors who prefer less motion
    start = -10000;
    draw(performance.now());
  } else {
    requestAnimationFrame(draw);
  }
}

  function initRings() {
    var spine = $('spine');
    if (!spine) return;
    for (var i = 0; i < 16; i++) {
      var ring = document.createElement('span');
      ring.className = 'ring';
      spine.appendChild(ring);
    }
  }

  /* Scrapbook photos + lightbox  */
var PHOTOS = [
  { src: 'images/scrapbook/selfie.jpg', alt: 'Selfie in a floral top', caption: 'mood of the day' },
  { src: 'images/scrapbook/cat.jpeg', alt: 'My cat sleeping on tiles', caption: 'my cat, the boss' },
  { src: 'images/scrapbook/sunset.jpeg', alt: 'Sunset over the beach', caption: 'golden hour' },
  { src: 'images/scrapbook/view.jpeg', alt: 'View of Taal Lake from the hills', caption: 'Tagaytay View' },
  { src: 'images/scrapbook/beach.jpeg', alt: 'Sitting on the beach in a pink floral dress', caption: 'beach day' }
];

  function onSwipe(el, callback) {
    var x0 = 0, y0 = 0;
    el.addEventListener('touchstart', function (e) {
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
    }, { passive: true });
    el.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - x0;
      var dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) callback(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  function initScrapbook() {
    var stage = $('stage');
    if (!stage) return;

    var current = 0;
    var img = $('polaroidImg'), cap = $('polaroidCaption'), counter = $('counter');
    var dots = $('dots');
    var lightbox = $('lightbox'), lbImg = $('lbImg'), lbCap = $('lbCaption'), lbCount = $('lbCounter');
    var lastFocus = null;

    function wrap(i) { return (i + PHOTOS.length) % PHOTOS.length; }
    function isOpen() { return lightbox.classList.contains('open'); }

    function showInLightbox() {
      var p = PHOTOS[current];
      lbImg.src = p.src;
      lbImg.alt = p.alt;
      lbCap.textContent = p.caption;
      lbCount.textContent = (current + 1) + ' / ' + PHOTOS.length;
    }

    function go(i) {
      current = wrap(i);
      var p = PHOTOS[current];
      img.src = p.src;
      img.alt = p.alt;
      cap.textContent = p.caption;
      counter.textContent = (current + 1) + ' / ' + PHOTOS.length;
      Array.prototype.forEach.call(dots.children, function (d, k) {
        d.setAttribute('aria-current', k === current ? 'true' : 'false');
      });
      if (isOpen()) showInLightbox();
    }
     var PHOTOS = [
  { src: 'images/scrapbook/selfie.jpg',     alt: 'Selfie in a floral top', caption: 'mood of the day' },
  { src: 'images/scrapbook/cat.jpeg',        alt: 'My cat sleeping on tiles', caption: 'my cat, the boss' },
  { src: 'images/scrapbook/sunset.jpeg',     alt: 'Sunset over the beach', caption: 'golden hour' },
  { src: 'images/scrapbook/view.jpeg',  alt: 'View of Tagaytay from the hills', caption: 'Taal view' },
  { src: 'images/scrapbook/beach.jpeg', alt: 'Sitting on the beach in a pink floral dress', caption: 'beach day' }
];

    function openLightbox() {
      lastFocus = document.activeElement;
      showInLightbox();
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
      lightbox.querySelector('.lb-close').focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }

    PHOTOS.forEach(function (p, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot';
      dot.setAttribute('aria-label', 'Show photo ' + (i + 1));
      dot.addEventListener('click', function () { go(i); });
      dots.appendChild(dot);
    });

    $('prevBtn').addEventListener('click', function () { go(current - 1); });
    $('nextBtn').addEventListener('click', function () { go(current + 1); });
    $('openLightbox').addEventListener('click', openLightbox);
    $('lbPrev').addEventListener('click', function () { go(current - 1); });
    $('lbNext').addEventListener('click', function () { go(current + 1); });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.closest('[data-close]')) closeLightbox();
    });

    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') go(current - 1);
      if (e.key === 'ArrowRight') go(current + 1);
    });

    var step = function (dir) { go(current + dir); };
    onSwipe(stage, step);
    onSwipe($('lbFigure'), step);

    PHOTOS.forEach(function (p) { new Image().src = p.src; });
    go(0);
  }

  /* ---------- 4. Fun facts ---------- */
  // Placeholder facts. Edit these to say something about you.
  var FUN_FACTS = [
    'I think the best part of a project is the first time it finally runs.',
    'My cat is basically my project manager.',
    'Music is my favorite way to unwind after a long tiring day.',
    'I will always pick a window seat for the view.',
    'I can stargaze for hours and still want to stay out longer.'
  ];

  function initFunFacts() {
    var text = $('funText');
    if (!text) return;
    function next() {
      text.textContent = FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)];
    }
    $('funBtn').addEventListener('click', next);
    next();
  }

  /*  5. Toolbox game  */
  // The seven blocks in the puzzle. shape is a list of [row, col] cells.
  var GAME_TOOLS = [
    { name: 'HTML', label: 'HTML', color: '#ffd9c9', edge: '#e34f26',
      logo: '<path d="M3 2l1.8 17.2L12 22l7.2-2.8L21 2z" fill="#e34f26"/><text x="12" y="16" text-anchor="middle" font-family="Arial" font-weight="700" font-size="11" fill="#fff">5</text>',
      shape: [[0, 0], [1, 0], [1, 1], [1, 2]] },
    { name: 'CSS', label: 'CSS', color: '#d4e9f7', edge: '#1572b6',
      logo: '<path d="M3 2l1.8 17.2L12 22l7.2-2.8L21 2z" fill="#1572b6"/><text x="12" y="16" text-anchor="middle" font-family="Arial" font-weight="700" font-size="11" fill="#fff">3</text>',
      shape: [[0, 1], [0, 2], [1, 0], [1, 1]] },
    { name: 'Java', label: 'Java', color: '#ffe2bf', edge: '#e76f00',
      logo: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" fill="#e76f00"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2" fill="none" stroke="#e76f00" stroke-width="2"/><path d="M9 2c1 1.5-1 2.5 0 4M13 2c1 1.5-1 2.5 0 4" fill="none" stroke="#5382a1" stroke-width="1.6" stroke-linecap="round"/>',
      shape: [[0, 0], [0, 1], [0, 2], [1, 1]] },
    { name: 'JavaScript', label: 'JS', color: '#e9e2fb', edge: '#c9a100',
      logo: '<rect x="2" y="2" width="20" height="20" rx="2" fill="#f7df1e"/><text x="12" y="16" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8.5" fill="#000">JS</text>',
      shape: [[0, 0], [0, 1], [1, 0], [1, 1]] },
    { name: 'Redis', label: 'Redis', color: '#ffd6d1', edge: '#dc382d',
      logo: '<path d="M12 3l9 4-9 4-9-4z" fill="#dc382d"/><path d="M3 12l9 4 9-4M3 16.5l9 4 9-4" fill="none" stroke="#dc382d" stroke-width="2.2" stroke-linejoin="round"/>',
      shape: [[0, 0], [1, 0], [2, 0], [2, 1]] },
    { name: 'SQL Databases', label: 'SQL', color: '#d8e4f0', edge: '#336791',
      logo: '<ellipse cx="12" cy="5" rx="7" ry="3" fill="#336791"/><path d="M5 5v14c0 1.7 3.1 3 7 3s7-1.3 7-3V5c0 1.7-3.1 3-7 3S5 6.7 5 5z" fill="#336791"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>',
      shape: [[0, 0], [0, 1], [1, 0]] },
    { name: 'Linux', label: 'Linux', color: '#fff0b8', edge: '#b8860b',
      logo: '<ellipse cx="12" cy="13" rx="6.5" ry="8.5" fill="#222"/><ellipse cx="12" cy="15.5" rx="4" ry="5.5" fill="#fff"/><circle cx="10" cy="8" r="1.4" fill="#fff"/><circle cx="14" cy="8" r="1.4" fill="#fff"/><circle cx="10.2" cy="8.2" r=".6" fill="#222"/><circle cx="13.8" cy="8.2" r=".6" fill="#222"/><ellipse cx="12" cy="10.8" rx="1.7" ry="1" fill="#fcc624"/><ellipse cx="9" cy="21.6" rx="2" ry="1" fill="#fcc624"/><ellipse cx="15" cy="21.6" rx="2" ry="1" fill="#fcc624"/>',
      shape: [[0, 0], [0, 1]] }
  ];

  function rotated(s) {
    var m = s.map(function (d) { return [d[1], -d[0]]; });
    var mr = Math.min.apply(null, m.map(function (d) { return d[0]; }));
    var mc = Math.min.apply(null, m.map(function (d) { return d[1]; }));
    return m.map(function (d) { return [d[0] - mr, d[1] - mc]; });
  }

  function initGame() {
    var wrap = $('gameWrap');
    if (!wrap) return;

    var COLS = 10, ROWS = 18, CELL = 34;
    var W = COLS * CELL, H = ROWS * CELL;
    var DPR = Math.min(2, window.devicePixelRatio || 1);
    var BEST_KEY = 'toolboxBest';
    var KEYS = {
      ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down', ArrowUp: 'rotate',
      x: 'rotate', X: 'rotate', ' ': 'drop', p: 'pause', P: 'pause'
    };

    var cv = $('gBoard'), ctx = cv.getContext('2d');
    var nv = $('gNext'), nctx = nv.getContext('2d');
    var over = $('gOver'), ovTitle = $('gOvTitle'), ovText = $('gOvText'), ovBtn = $('gOvBtn');
    var pauseBtn = $('gPause');

    var board = [], cur = null, nextT = null;
    var score = 0, lines = 0, level = 1, best = +storeGet(BEST_KEY) || 0;
    var state = 'ready', acc = 0, last = 0;
    var clearRows = null, clearUntil = 0;

    cv.width = W * DPR;
    cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    nv.width = 88 * DPR;
    nv.height = 88 * DPR;
    nctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    GAME_TOOLS.forEach(function (t) {
      t.img = new Image();
      t.img.src = svgUrl(t.logo);
    });

    var list = $('toolList');
    GAME_TOOLS.forEach(function (t) {
      var li = document.createElement('li');
      li.appendChild(logoImg(t.img.src, t.label));
      li.appendChild(document.createTextNode(t.name));
      list.appendChild(li);
    });

    function newBoard() {
      var b = [];
      for (var r = 0; r < ROWS; r++) b.push(new Array(COLS).fill(null));
      return b;
    }

    function randTool() {
      return GAME_TOOLS[Math.floor(Math.random() * GAME_TOOLS.length)];
    }

    function span(s, axis) {
      return Math.max.apply(null, s.map(function (d) { return d[axis]; })) + 1;
    }

    function fits(s, r, c) {
      return s.every(function (d) {
        var R = r + d[0], C = c + d[1];
        return R >= 0 && R < ROWS && C >= 0 && C < COLS && !board[R][C];
      });
    }

    function spawn() {
      cur = { t: nextT, s: nextT.shape.map(function (d) { return d.slice(); }), r: 0, c: 0 };
      cur.c = Math.floor((COLS - span(cur.s, 1)) / 2);
      nextT = randTool();
      if (!fits(cur.s, cur.r, cur.c)) gameOver();
    }

    function move(dc) {
      if (cur && fits(cur.s, cur.r, cur.c + dc)) cur.c += dc;
    }

    function rotate() {
      if (!cur) return;
      var s = rotated(cur.s);
      [0, -1, 1, -2, 2].some(function (k) {
        if (!fits(s, cur.r, cur.c + k)) return false;
        cur.s = s;
        cur.c += k;
        return true;
      });
    }

    function lock() {
      cur.s.forEach(function (d) { board[cur.r + d[0]][cur.c + d[1]] = cur.t; });
      cur = null;
      var full = [];
      board.forEach(function (row, i) { if (row.every(Boolean)) full.push(i); });
      if (full.length) {
        clearRows = full;
        clearUntil = performance.now() + 240;
      } else {
        spawn();
      }
    }

    function finishClear() {
      var n = clearRows.length;
      board = board.filter(function (_, i) { return clearRows.indexOf(i) < 0; });
      while (board.length < ROWS) board.unshift(new Array(COLS).fill(null));
      clearRows = null;
      lines += n;
      level = Math.floor(lines / 8) + 1;
      score += [0, 100, 300, 500, 800][n] * level;
      spawn();
      hud();
    }

    function step() {
      if (!cur) return;
      if (fits(cur.s, cur.r + 1, cur.c)) cur.r++;
      else lock();
    }

    function hardDrop() {
      var n = 0;
      while (fits(cur.s, cur.r + 1, cur.c)) { cur.r++; n++; }
      score += n * 2;
      hud();
      lock();
    }

    function ghostRow() {
      var r = cur.r;
      while (fits(cur.s, r + 1, cur.c)) r++;
      return r;
    }

    function act(a) {
      if (a === 'pause') return togglePause();
      if (state !== 'playing' || clearRows || !cur) return;
      if (a === 'left') move(-1);
      if (a === 'right') move(1);
      if (a === 'down') {
        if (fits(cur.s, cur.r + 1, cur.c)) { cur.r++; score++; hud(); }
        else lock();
      }
      if (a === 'rotate') rotate();
      if (a === 'drop') hardDrop();
    }

    function showOver(title, text, btn) {
      ovTitle.textContent = title;
      ovText.textContent = text;
      ovBtn.textContent = btn;
      over.classList.add('show');
    }

    function gameOver() {
      state = 'over';
      cur = null;
      hud();
      showOver('Out of space', 'Final score: ' + score, 'Play again ↻');
    }

    function start() {
      board = newBoard();
      score = 0; lines = 0; level = 1;
      acc = 0; clearRows = null; cur = null;
      nextT = randTool();
      state = 'playing';
      over.classList.remove('show');
      pauseBtn.textContent = 'Pause';
      spawn();
      hud();
      wrap.focus({ preventScroll: true });
    }

    function togglePause() {
      if (state === 'playing') {
        state = 'paused';
        showOver('Paused', 'Press P or resume to keep stacking.', 'Resume ▶');
        pauseBtn.textContent = 'Resume';
      } else if (state === 'paused') {
        state = 'playing';
        acc = 0;
        last = performance.now();
        over.classList.remove('show');
        pauseBtn.textContent = 'Pause';
      }
    }

    function hud() {
      if (score > best) {
        best = score;
        storeSet(BEST_KEY, best);
      }
      $('gScore').textContent = score;
      $('gLines').textContent = lines;
      $('gLevel').textContent = level;
      $('gBest').textContent = best;
    }

    function drawBlock(g, x, y, s, t, label) {
      var pad = 1.5, w = s - pad * 2;
      g.fillStyle = t.color;
      g.beginPath();
      g.roundRect(x + pad, y + pad, w, w, 6);
      g.fill();
      g.strokeStyle = t.edge;
      g.lineWidth = 1.5;
      g.stroke();

      var ls = s * (label ? .5 : .62);
      var ly = label ? y + s * .1 : y + (s - ls) / 2;
      if (t.img.complete && t.img.naturalWidth) {
        g.drawImage(t.img, x + (s - ls) / 2, ly, ls, ls);
      }
      if (label) {
        g.fillStyle = '#2b1a24';
        g.font = '700 ' + (s * .17).toFixed(1) + 'px Inter, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'alphabetic';
        g.fillText(t.label, x + s / 2, y + s * .9);
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(164, 173, 198, .12)';
      ctx.lineWidth = 1;
      for (var c = 1; c < COLS; c++) {
        ctx.beginPath(); ctx.moveTo(c * CELL + .5, 0); ctx.lineTo(c * CELL + .5, H); ctx.stroke();
      }
      for (var r = 1; r < ROWS; r++) {
        ctx.beginPath(); ctx.moveTo(0, r * CELL + .5); ctx.lineTo(W, r * CELL + .5); ctx.stroke();
      }

      board.forEach(function (row, rr) {
        row.forEach(function (t, cc) {
          if (t) drawBlock(ctx, cc * CELL, rr * CELL, CELL, t, true);
        });
      });

      if (cur && state === 'playing') {
        var gr = ghostRow();
        if (gr !== cur.r) {
          ctx.save();
          ctx.globalAlpha = .55;
          ctx.strokeStyle = cur.t.edge;
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          cur.s.forEach(function (d) {
            ctx.strokeRect((cur.c + d[1]) * CELL + 3, (gr + d[0]) * CELL + 3, CELL - 6, CELL - 6);
          });
          ctx.restore();
        }
        cur.s.forEach(function (d) {
          drawBlock(ctx, (cur.c + d[1]) * CELL, (cur.r + d[0]) * CELL, CELL, cur.t, true);
        });
      }

      if (clearRows) {
        var f = Math.max(0, (clearUntil - performance.now()) / 240);
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.7 * f).toFixed(2) + ')';
        clearRows.forEach(function (row) { ctx.fillRect(0, row * CELL, W, CELL); });
      }
    }

    function drawNext() {
      nctx.clearRect(0, 0, 88, 88);
      if (!nextT) return;
      var S = 24;
      var w = span(nextT.shape, 1), h = span(nextT.shape, 0);
      var ox = (88 - w * S) / 2, oy = (88 - h * S) / 2;
      nextT.shape.forEach(function (d) {
        drawBlock(nctx, ox + d[1] * S, oy + d[0] * S, S, nextT, false);
      });
    }

    function frame(ts) {
      if (state === 'playing') {
        if (clearRows) {
          if (ts >= clearUntil) finishClear();
        } else {
          var interval = Math.max(120, 780 - (level - 1) * 60);
          acc += ts - last;
          if (acc >= interval) { acc = 0; step(); }
        }
      }
      last = ts;
      draw();
      drawNext();
      requestAnimationFrame(frame);
    }

    wrap.addEventListener('keydown', function (e) {
      if (state !== 'playing' && state !== 'paused') {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(); }
        return;
      }
      var a = KEYS[e.key];
      if (!a) return;
      e.preventDefault();
      act(a);
    });

    document.querySelectorAll('[data-act]').forEach(function (b) {
      b.addEventListener('click', function () { act(b.dataset.act); });
    });
    pauseBtn.addEventListener('click', function () { act('pause'); });
    $('gReset').addEventListener('click', start);
    ovBtn.addEventListener('click', function () {
      if (state === 'paused') togglePause();
      else start();
    });

    board = newBoard();
    nextT = randTool();
    hud();
    last = performance.now();
    requestAnimationFrame(frame);
  }
  var GENRES = {
    opm: { label: 'OPM / Indie' },
    rnb: { label: 'R&B / Soul' },
    pop: { label: 'Pop / Alt' },
    hip: { label: 'Hip-Hop' }
  };

  var MUSIC = [
     var MUSIC = [
        { name: 'Panaginip', sub: 'single', artist: 'Nicole', genre: 'opm',
          img: 'https://placehold.co/300x300/f2a7bd/2b1a24?text=Panaginip',
          url: 'https://open.spotify.com/search/Panaginip%20Nicole' },
        { name: 'SB19', sub: 'discography', artist: 'SB19', genre: 'opm',
          img: 'https://placehold.co/300x300/ffb4a2/2b1a24?text=SB19',
          url: 'https://open.spotify.com/search/SB19' },
        { name: 'Frank Ocean', sub: 'discography', artist: 'Frank Ocean', genre: 'rnb',
          img: 'https://placehold.co/300x300/b9a2d8/2b1a24?text=Frank+Ocean',
          url: 'https://open.spotify.com/search/Frank%20Ocean' },
        { name: 'Brent Faiyaz', sub: 'discography', artist: 'Brent Faiyaz', genre: 'rnb',
          img: 'https://placehold.co/300x300/9fd0e8/2b1a24?text=Brent+Faiyaz',
          url: 'https://open.spotify.com/search/Brent%20Faiyaz' },
        { name: 'Daniel Caesar', sub: 'discography', artist: 'Daniel Caesar', genre: 'rnb',
          img: 'https://placehold.co/300x300/d9c6f0/2b1a24?text=Daniel+Caesar',
          url: 'https://open.spotify.com/search/Daniel%20Caesar' },
        { name: 'Clairo', sub: 'top tracks', artist: 'Clairo', genre: 'pop',
          img: 'https://placehold.co/300x300/bfe6d3/2b1a24?text=Clairo',
          url: 'https://open.spotify.com/search/Clairo' },
        { name: 'LANY', sub: 'discography', artist: 'LANY', genre: 'pop',
          img: 'https://placehold.co/300x300/a7c4f0/2b1a24?text=LANY',
          url: 'https://open.spotify.com/search/LANY' },
        { name: 'Olivia Rodrigo', sub: 'popular hits', artist: 'Olivia Rodrigo', genre: 'pop',
          img: 'https://placehold.co/300x300/e58fa6/2b1a24?text=Olivia+Rodrigo',
          url: 'https://open.spotify.com/search/Olivia%20Rodrigo' },
        { name: 'Joji', sub: 'top tracks', artist: 'Joji', genre: 'pop',
          img: 'https://placehold.co/300x300/f6e7a8/2b1a24?text=Joji',
          url: 'https://open.spotify.com/search/Joji' },
        { name: 'Kanye West', sub: 'selected tracks', artist: 'Kanye West', genre: 'hip',
          img: 'https://placehold.co/300x300/ffe3a3/2b1a24?text=Kanye+West',
          url: 'https://open.spotify.com/search/Kanye%20West' }
      ];

  function initMusic() {
    var stage = $('mbStage');
    if (!stage) return;

    var speedInput = $('mbSpeed');
    var nowLabel = $('mbNowLabel'), nowTitle = $('mbNowTitle'), nowSub = $('mbNowSub');
    var nowPlay = $('mbPlay'), nowOpen = $('mbOpen');
    var audio = new Audio();
    var playingItem = null, pinned = null, shown = null;
    var speed = reduceMotion ? .15 : 1;
    var W = 0, H = 0, last = performance.now();
    speedInput.value = speed;

    var items = MUSIC.map(function (t) {
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'cover';
      el.setAttribute('aria-label', t.name + ' by ' + t.artist);
      el.innerHTML = '<img src="' + t.img + '" alt="" loading="lazy" />';
      stage.appendChild(el);
      var a = Math.random() * Math.PI * 2, sp = .35 + Math.random() * .45;
      return {
        data: t, el: el,
        k: .85 + Math.random() * .25,
        size: 0, x: 0, y: 0, placed: false,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        paused: false
      };
    });

    function measure() {
      W = stage.clientWidth;
      H = stage.clientHeight;
      var base = Math.max(64, Math.min(W, H) * .2);
      items.forEach(function (it) {
        it.size = base * it.k;
        it.el.style.width = it.size + 'px';
        if (!it.placed) {
          it.x = Math.random() * Math.max(0, W - it.size);
          it.y = Math.random() * Math.max(0, H - it.size);
          it.placed = true;
        }
        it.x = Math.min(Math.max(it.x, 0), Math.max(0, W - it.size));
        it.y = Math.min(Math.max(it.y, 0), Math.max(0, H - it.size));
      });
    }

    function frame(ts) {
      var k = speed * Math.min(ts - last, 50) / 16.67;
      last = ts;
      items.forEach(function (it) {
        if (!it.paused) {
          it.x += it.vx * k;
          it.y += it.vy * k;
          var mx = Math.max(0, W - it.size), my = Math.max(0, H - it.size);
          if (it.x < 0) { it.x = 0; it.vx = Math.abs(it.vx); }
          if (it.x > mx) { it.x = mx; it.vx = -Math.abs(it.vx); }
          if (it.y < 0) { it.y = 0; it.vy = Math.abs(it.vy); }
          if (it.y > my) { it.y = my; it.vy = -Math.abs(it.vy); }
        }
        it.el.style.transform = 'translate3d(' + it.x.toFixed(1) + 'px,' + it.y.toFixed(1) + 'px,0)';
      });
      requestAnimationFrame(frame);
    }

    function showNow(it, mode) {
      shown = it;
      if (!it) {
        nowLabel.textContent = 'now hovering';
        nowTitle.textContent = 'hover a cover';
        nowSub.textContent = 'click to play a preview or open';
        nowPlay.hidden = true;
        nowOpen.hidden = true;
        return;
      }
      nowLabel.textContent = mode === 'hover' ? 'now hovering' : 'selected';
      nowTitle.textContent = it.data.name;
      nowSub.textContent = it.data.artist + ' · ' + it.data.sub + ' · ' + GENRES[it.data.genre].label;
      nowOpen.href = it.data.url;
      nowOpen.hidden = false;
      nowPlay.hidden = !it.data.preview;
      nowPlay.textContent = (playingItem === it && !audio.paused) ? '❚❚ pause' : '▶ preview';
    }

    function togglePreview(it) {
      if (playingItem === it && !audio.paused) { audio.pause(); return; }
      if (playingItem !== it) {
        audio.src = it.data.preview;
        playingItem = it;
      }
      audio.play().catch(function () {});
    }

    function activate(it) {
      pinned = it;
      if (it.data.preview) togglePreview(it);
      else window.open(it.data.url, '_blank', 'noopener');
      showNow(it, 'pin');
    }

    function syncAudio() {
      items.forEach(function (x) {
        x.el.classList.toggle('playing', x === playingItem && !audio.paused);
      });
      if (shown) showNow(shown, 'pin');
    }

    items.forEach(function (it) {
      var enter = function () {
        it.paused = true;
        it.el.classList.add('hot');
        showNow(it, 'hover');
      };
      var leave = function () {
        it.paused = false;
        it.el.classList.remove('hot');
        showNow(pinned, 'pin');
      };
      it.el.addEventListener('pointerenter', enter);
      it.el.addEventListener('focus', enter);
      it.el.addEventListener('pointerleave', leave);
      it.el.addEventListener('blur', leave);
      it.el.addEventListener('click', function () { activate(it); });
    });

    nowPlay.addEventListener('click', function () {
      if (shown && shown.data.preview) togglePreview(shown);
    });
    audio.addEventListener('play', syncAudio);
    audio.addEventListener('pause', syncAudio);
    audio.addEventListener('ended', function () { playingItem = null; syncAudio(); });

    speedInput.addEventListener('input', function () { speed = +speedInput.value; });
    window.addEventListener('resize', measure);

    showNow(null);
    measure();
    requestAnimationFrame(frame);
  }

  /* ---------- 7. Skills sphere + tool cards ---------- */
  var SKILL_TOOLS = [
    { name: 'HTML', label: 'HTML', blurb: 'The structure behind everything I build.',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg' },
    { name: 'CSS', label: 'CSS', blurb: 'Layout, color, and motion that make pages feel alive.',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg' },
    { name: 'JavaScript', label: 'JS', blurb: 'Interactive logic, from games to galleries.',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg' },
    { name: 'Java', label: 'Java', blurb: 'Object-oriented programming and data structures.',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg' },
    { name: 'Python', label: 'Py', blurb: 'Scripts, automation, and data work.',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg' },
    { name: 'Redis', label: 'Redis', blurb: 'Fast in-memory data for caching and real-time features.',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/redis/redis-original.svg' },
    { name: 'MySQL', label: 'SQL', blurb: 'Relational databases, tables, and queries.',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg' }
  ];

  function initSkills() {
    var sphere = $('sphere');
    if (!sphere) return;

    var grid = $('grid'), zoom = $('zoom'), zoomCard = $('zoomCard');
    var RADIUS = 150, COUNT = 28;
    var GOLDEN = Math.PI * (3 - Math.sqrt(5));
    var RAD = 180 / Math.PI;

    function openZoom(tool) {
      zoomCard.innerHTML = '';

      var big = document.createElement('div');
      big.className = 'big';
      big.appendChild(logoImg(tool.icon, tool.label));

      var h = document.createElement('h2');
      h.textContent = tool.name;

      var tag = document.createElement('span');
      tag.className = 'zoom-tag';
      tag.textContent = 'in my toolkit';

      var p = document.createElement('p');
      p.textContent = tool.blurb;

      var hint = document.createElement('span');
      hint.className = 'zoom-hint';
      hint.textContent = 'click anywhere to close';

      zoomCard.append(big, h, tag, p, hint);
      zoom.classList.add('open');
      zoom.setAttribute('aria-hidden', 'false');
      document.body.classList.add('zooming');
    }

    function closeZoom() {
      zoom.classList.remove('open');
      zoom.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('zooming');
    }

    function opener(tool) {
      return function () { openZoom(tool); };
    }

    zoom.addEventListener('click', closeZoom);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeZoom();
    });

    // Fibonacci spiral: spreads the tiles evenly over the sphere
    for (var i = 0; i < COUNT; i++) {
      var y = 1 - (i / (COUNT - 1)) * 2;
      var ring = Math.sqrt(1 - y * y);
      var theta = GOLDEN * i;
      var x = Math.cos(theta) * ring;
      var z = Math.sin(theta) * ring;
      var lon = Math.atan2(x, z) * RAD;
      var lat = -Math.asin(y) * RAD;

      var tool = SKILL_TOOLS[i % SKILL_TOOLS.length];
      var tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'tile';
      tile.setAttribute('aria-label', tool.name + '. Click to zoom in.');
      tile.style.transform =
        'rotateY(' + lon.toFixed(2) + 'deg) rotateX(' + lat.toFixed(2) + 'deg) translateZ(' + RADIUS + 'px)';
      tile.appendChild(logoImg(tool.icon, tool.label));
      tile.addEventListener('click', opener(tool));
      sphere.appendChild(tile);
    }

    SKILL_TOOLS.forEach(function (tool) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'card';
      b.setAttribute('aria-label', tool.name + '. Click to zoom in.');

      var icon = document.createElement('span');
      icon.className = 'icon';
      icon.appendChild(logoImg(tool.icon, tool.label));

      var text = document.createElement('span');
      var name = document.createElement('strong');
      name.textContent = tool.name;
      var blurb = document.createElement('small');
      blurb.textContent = tool.blurb;
      text.append(name, blurb);

      b.append(icon, text);
      b.addEventListener('click', opener(tool));
      grid.appendChild(b);
    });
  }

  /* ---------- 8. Nav highlight ---------- */
  function initNav() {
    var links = document.querySelectorAll('.nav-links a');
    var sections = ['about', 'toolbox', 'music', 'projects', 'experience',
      'certifications', 'skills', 'contact']
      .map($)
      .filter(Boolean);

    function update() {
      var y = window.scrollY + 120;
      var current = sections[0] ? sections[0].id : '';
      sections.forEach(function (s) {
        if (s.offsetTop <= y) current = s.id;
      });
      links.forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('href') === '#' + current);
      });
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

/* cipher decode effect */
function initHeroScramble() {
  var h1 = document.querySelector('.hero h1');
  if (!h1 || reduceMotion) return;

  // Read the heading's text, keeping the .accent span for "Lith"
  var segments = [];
  h1.childNodes.forEach(function (node) {
    if (node.nodeType === 3) {
      segments.push({ text: node.textContent, accent: false });
    } else if (node.classList && node.classList.contains('accent')) {
      segments.push({ text: node.textContent, accent: true });
    }
  });

  var original = h1.innerHTML;
  var total = segments.reduce(function (n, s) { return n + s.text.length; }, 0);
  var CIPHER = '?>!_]=-/\\#*<>[]{}+%';
  var DURATION = 1400;
  var running = false;

  function randomCipher() {
    return CIPHER.charAt(Math.floor(Math.random() * CIPHER.length));
  }

  // Draw the heading for a progress value from 0 to 1
  function draw(progress) {
    h1.textContent = '';
    var index = 0;

    segments.forEach(function (seg) {
      var parent = h1;
      if (seg.accent) {
        parent = document.createElement('span');
        parent.className = 'accent';
        h1.appendChild(parent);
      }
      for (var i = 0; i < seg.text.length; i++, index++) {
        var ch = seg.text.charAt(i);
        var span = document.createElement('span');
        var resolved = index < Math.floor(progress * total);
        if (ch === ' ' || resolved) {
          span.textContent = ch;
        } else {
          span.textContent = randomCipher();
          span.style.opacity = '.7';
        }
        parent.appendChild(span);
      }
    });
  }

  function run() {
    if (running) return;
    running = true;
    var startTime = null;

    function step(ts) {
      if (startTime === null) startTime = ts;
      var progress = Math.min(1, (ts - startTime) / DURATION);
      if (progress < 1) {
        draw(progress);
        requestAnimationFrame(step);
      } else {
        h1.innerHTML = original;
        running = false;
      }
    }
    requestAnimationFrame(step);
  }

  // Start with the cipher on screen, then decode
  draw(0);
  run();

  // Replay the decode when the visitor hovers over the name
  h1.addEventListener('mouseenter', run);
}

/* Hero: elements that follow the cursor */
function initFollowCursor() {
  // Only on mouse or trackpad screens, and not for reduced motion
  var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (!fine || reduceMotion) return;

  var targets = [];
  var hero = document.querySelector('.hero');
  if (!hero) return;

  // Default target: the hero pixel heart. Any .follow element in the hero also joins.
  hero.querySelectorAll('.pixel-art, .follow').forEach(function (el) {
    targets.push({ el: el, x: 0, y: 0, tx: 0, ty: 0 });
  });
  if (!targets.length) return;

  var MAX = 22;        // how far the image can drift, in px
  var EASE = 0.08;     // lower = smoother, slower follow

  window.addEventListener('pointermove', function (e) {
    var rect = hero.getBoundingClientRect();
    // Position relative to the hero center, from -1 to 1
    var nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    var ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targets.forEach(function (t) {
      t.tx = Math.max(-1, Math.min(1, nx)) * MAX;
      t.ty = Math.max(-1, Math.min(1, ny)) * MAX;
    });
  }, { passive: true });

  window.addEventListener('pointerleave', function () {
    targets.forEach(function (t) { t.tx = 0; t.ty = 0; });
  });

  function animate() {
    targets.forEach(function (t) {
      t.x += (t.tx - t.x) * EASE;
      t.y += (t.ty - t.y) * EASE;
      var tilt = t.x * 0.15;   // slight rotation for a playful feel
      t.el.style.transform =
        'translate3d(' + t.x.toFixed(2) + 'px,' + t.y.toFixed(2) + 'px,0) rotate(' + tilt.toFixed(2) + 'deg)';
    });
    requestAnimationFrame(animate);
  }
  animate();
}
/* ---------- Draggable scrapbook stickers ---------- */
function initDraggableStickers() {
  var stickers = document.querySelectorAll('.scene .sticker');
  if (!stickers.length) return;

  var KEY = 'stickerOffsets';
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}

  var offsets = [];

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(offsets)); } catch (e) {}
  }

  function applyOffset(el, o) {
    el.style.translate = o.x + 'px ' + o.y + 'px';
  }

  stickers.forEach(function (el, i) {
    var o = saved[i] || { x: 0, y: 0 };
    offsets[i] = o;
    applyOffset(el, o);

    var drag = null;

    el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-dragging');
      drag = { startX: e.clientX, startY: e.clientY, ox: offsets[i].x, oy: offsets[i].y };
    });

    el.addEventListener('pointermove', function (e) {
      if (!drag) return;
      offsets[i] = {
        x: drag.ox + (e.clientX - drag.startX),
        y: drag.oy + (e.clientY - drag.startY)
      };
      applyOffset(el, offsets[i]);
    });

    function endDrag(e) {
      if (!drag) return;
      drag = null;
      el.classList.remove('is-dragging');
      try { el.releasePointerCapture(e.pointerId); } catch (err) {}
      save();
    }

    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
  });
}

/* ---------- Guest receipt ---------- */
function initGuestReceipt() {
  var input = $('gsName');
  var receipt = $('gsReceipt');
  if (!input || !receipt) return;

  var previewName = $('gsPreviewName');
  var previewRole = $('gsPreviewRole');
  var pin = $('gsPin');
  var saveBtn = $('gsSave');
  var roles = document.querySelectorAll('.gs-role');
  var role = 'JUST LOOKING';

  // A stable number per visitor, so the slip looks the same on reload
  var number = (Math.floor(Math.random() * 9000) + 1000).toString();
  $('gsNo').textContent = number;

  // A quiet diagnosis that stays the same for each visitor
  var joker = Math.random() < 0.02;
  $('gsDiag').textContent = joker
    ? '30 TYPES \u00B7 YOU ARE THE JOKER'
    : '30 TYPES \u00B7 1 IN 50 IS A JOKER';

  function renderName() {
    var v = input.value.trim().toUpperCase();
    previewName.textContent = v || 'YOUR NAME';
  }

  input.addEventListener('input', renderName);

  roles.forEach(function (btn) {
    btn.addEventListener('click', function () {
      roles.forEach(function (b) { b.classList.toggle('is-on', b === btn); });
      role = btn.getAttribute('data-role');
      previewRole.textContent = role;
    });
  });

  // Build a simple barcode-style look from random bars
  var bars = $('gsReceipt').querySelector('.gs-rc-foot');
  renderName();

  // Save the receipt as a PNG drawn on a canvas
  saveBtn.addEventListener('click', function () {
    var name = input.value.trim().toUpperCase() || 'GUEST';
    var c = document.createElement('canvas');
    c.width = 600;
    c.height = 800;
    var g = c.getContext('2d');

    g.fillStyle = '#f4f0ea';
    g.fillRect(0, 0, c.width, c.height);

    var red = '#c8201f';
    g.fillStyle = red;
    g.font = 'bold 40px monospace';
    g.fillText('NO. ' + number, 40, 60);
    g.textAlign = 'right';
    g.fillText('\u2605 5300', 560, 60);
    g.textAlign = 'left';

    g.font = 'bold 140px monospace';
    g.fillText('GUEST', 40, 230);

    g.font = 'bold 40px monospace';
    g.textAlign = 'right';
    g.fillText('STAR', 560, 290);
    g.textAlign = 'left';

    g.strokeStyle = red;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(300, 450, 60, 0, Math.PI * 2);
    g.stroke();
    g.font = 'bold 26px monospace';
    g.textAlign = 'center';
    g.fillText('LOOK', 300, 458);
    g.textAlign = 'left';

    g.font = 'bold 34px monospace';
    g.fillText('ONE NAME', 40, 560);
    g.textAlign = 'right';
    g.fillText(name, 560, 560);
    g.textAlign = 'left';

    g.font = 'bold 34px monospace';
    g.fillText('ONE FACE', 40, 620);
    g.textAlign = 'right';
    g.fillText(role, 560, 620);
    g.textAlign = 'left';

    g.fillStyle = red;
    g.fillRect(40, 680, 520, 4);
    for (var x = 40, i = 0; x < 560; x += 6 + (i % 3) * 3, i++) {
      g.fillRect(x, 700, 2 + (i % 2) * 2, 50);
    }

    g.font = '20px monospace';
    g.fillText(pin.checked ? 'PINNED TO THE BOARD OF HONOUR' : 'NOT PINNED', 40, 780);

    var link = document.createElement('a');
    link.download = 'guest-slip-' + number + '.png';
    link.href = c.toDataURL('image/png');
    link.click();
  });
}
/* ---------- Sound effects (synthesized, no files) ---------- */
var SFX = (function () {
  var ctx = null, master = null;
  var muted = storeGet('sfxMuted') === '1';

  // Creates the audio engine on the first user interaction
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.35;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // One soft tone with a quick attack and a smooth fade out
  function tone(freq, t0, dur, o) {
    o = o || {};
    var c = ensure();
    if (!c) return;
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, t0 + dur);
    var peak = o.gain || 0.2;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + (o.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  var sounds = {
    click:  function (t) { tone(900, t, 0.06, { type: 'triangle', gain: 0.14, slideTo: 1300 }); },
    tick:   function (t) { tone(1400, t, 0.03, { gain: 0.05 }); },
    hover:  function (t) { tone(1600, t, 0.09, { gain: 0.05 }); tone(2100, t + 0.03, 0.08, { gain: 0.03 }); },
    pop:    function (t) { tone(700, t, 0.12, { type: 'sine', gain: 0.18, slideTo: 1400 }); },
    start:  function (t) {
      [523, 659, 784, 1047].forEach(function (f, i) {
        tone(f, t + i * 0.07, 0.18, { type: 'triangle', gain: 0.16 });
      });
    },
    pause:  function (t) {
      tone(660, t, 0.12, { type: 'square', gain: 0.06 });
      tone(440, t + 0.1, 0.2, { type: 'square', gain: 0.06 });
    },
    resume: function (t) {
      tone(440, t, 0.12, { type: 'square', gain: 0.06 });
      tone(660, t + 0.1, 0.2, { type: 'square', gain: 0.06 });
    },
    rotate: function (t) { tone(700, t, 0.05, { type: 'triangle', gain: 0.08, slideTo: 950 }); },
    lock:   function (t) { tone(180, t, 0.08, { type: 'square', gain: 0.09, slideTo: 110 }); },
    clear:  function (t, n) {
      var notes = [784, 988, 1175, 1568, 1976, 2349];
      notes.slice(0, 2 + (n || 1)).forEach(function (f, i) {
        tone(f, t + i * 0.06, 0.22, { type: 'sine', gain: 0.14 });
      });
    },
    over:   function (t) {
      tone(420, t, 0.9, { type: 'sawtooth', gain: 0.12, slideTo: 70 });
      tone(210, t + 0.05, 0.9, { type: 'triangle', gain: 0.1, slideTo: 60 });
    }
  };

  function play(name, arg) {
    var c = ensure();
    if (!c || !sounds[name]) return;
    sounds[name](c.currentTime + 0.01, arg);
  }

  function setMuted(value) {
    muted = value;
    storeSet('sfxMuted', value ? '1' : '0');
    if (master) master.gain.value = muted ? 0 : 0.35;
  }

  // Connects a button to the mute toggle and keeps its label in sync
  function bindToggle(btn) {
    if (!btn) return;
    function label() {
      btn.textContent = muted ? 'sfx off' : 'sfx on';
      btn.classList.toggle('is-off', muted);
    }
    btn.addEventListener('click', function () {
      setMuted(!muted);
      label();
      if (!muted) play('click');
    });
    label();
  }

  return { play: play, bindToggle: bindToggle, isMuted: function () { return muted; } };
})();

// Soft sound for buttons, links, and cards; a faint tick elsewhere
function initSfx() {
  document.addEventListener('pointerdown', function (e) {
    var el = e.target;
    if (!el || !el.closest) return;
    if (el.closest('button, a, .card, .cover, .tile, .sx-card, .gs-role')) {
      SFX.play('click');
    } else {
      SFX.play('tick');
    }
  }, { passive: true });

  SFX.bindToggle($('mbSfx'));
}

/* ---------- Certifications: scroll-driven 3D ring ---------- */
function initCertRing() {
  var wrap = document.querySelector('.cs-wrap');
  var ring = $('csRing');
  if (!wrap || !ring || reduceMotion) return;

  var slides = ring.querySelectorAll('.cs-slide');
  var N = slides.length;
  if (!N) return;

  // Radius so the cards sit side by side around the circle without overlapping
  var CARD_W = slides[0].offsetWidth || 240;
  var R = Math.round((CARD_W / 2 + 24) / Math.tan(Math.PI / N));

  // Place each card at its own angle on the ring
  slides.forEach(function (s, i) {
    var a = (360 / N) * i;
    s.style.transform = 'rotateY(' + a + 'deg) translateZ(' + R + 'px)';
  });

  var ticking = false;

  function update() {
    ticking = false;
    var rect = wrap.getBoundingClientRect();
    var total = wrap.offsetHeight - window.innerHeight;
    var p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;

    // One full turn across the scroll distance of the section
    var angle = p * 360;
    ring.style.transform = 'rotateX(-6deg) rotateY(' + angle.toFixed(2) + 'deg)';

    // Cards at the front are bright, cards at the back fade out
    slides.forEach(function (s, i) {
      var facing = (360 / N) * i + angle;
      var front = (Math.cos(facing * Math.PI / 180) + 1) / 2;
      s.style.opacity = (0.3 + 0.7 * front).toFixed(3);
    });
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}

/* ---------- Gallery ring + typewriter ---------- */
function initGallery() {
  var stage = $('glStage');
  var ring = $('glRing');
  var typeEl = $('glType');
  if (!stage || !ring || !typeEl) return;

  var items = ring.querySelectorAll('.gl-item');
  var N = items.length;
  if (!N) return;

  // Size the photos and place them evenly on a circle
  function layout() {
    var size = stage.clientWidth;
    var w = Math.round(size * 0.22);
    var R = size / 2 - w / 2 - 4;
    items.forEach(function (el, i) {
      var a = (360 / N) * i;
      el.style.width = w + 'px';
      el.style.height = w + 'px';
      el.style.marginLeft = -w / 2 + 'px';
      el.style.marginTop = -w / 2 + 'px';
      el.style.transform = 'rotate(' + a + 'deg) translateY(' + (-R) + 'px) rotate(' + (-a) + 'deg)';
    });
  }

  // Scroll down = clockwise, scroll up = counter-clockwise
  var last = window.scrollY;
  var target = 0, current = 0;

  function frame() {
    var y = window.scrollY;
    target += (y - last) * 0.2;   // degrees per pixel scrolled
    last = y;
    current += (target - current) * 0.1;   // smooth easing
    if (!reduceMotion) {
      ring.style.transform = 'rotate(' + current.toFixed(2) + 'deg)';
    }
    requestAnimationFrame(frame);
  }

  // Typewriter: types the phrase, holds, erases, and repeats
  var PHRASE = 'gallery of lith';
  var i = 0, dir = 1, started = false;

  function type() {
    if (dir === 1) {
      i++;
      typeEl.textContent = PHRASE.slice(0, i);
      if (i === PHRASE.length) { dir = -1; return setTimeout(type, 2200); }
      return setTimeout(type, 110);
    }
    i--;
    typeEl.textContent = PHRASE.slice(0, i);
    if (i === 0) { dir = 1; return setTimeout(type, 600); }
    setTimeout(type, 60);
  }

  if (reduceMotion) {
    typeEl.textContent = PHRASE;
  } else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !started) {
        started = true;
        type();
        io.disconnect();
      }
    }, { threshold: 0.3 });
    io.observe(stage);
  } else {
    typeEl.textContent = PHRASE;
  }

  window.addEventListener('resize', layout);
  layout();
  if (!reduceMotion) requestAnimationFrame(frame);
}
  /* ---------- Init ---------- */
function init() {
  initTheme();
  initYear();
  initPixelArt();
  initDraggableStickers();
  initRings();
  initScrapbook();
  initFunFacts();
  initCertRing();
  initMusic();
  initSkills();
  initNav();
  initHeroScramble();
  initFollowCursor();
  initSfx();
  initGame();
  initGallery();
  initGuestReceipt();
}

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
