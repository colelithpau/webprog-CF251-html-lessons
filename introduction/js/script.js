(function () {
      var saved = null;
      try { saved = localStorage.getItem('theme'); } catch (e) {}
      document.documentElement.setAttribute('data-theme', saved || 'dark');
    })();

    var PHOTOS = [
      { src: 'https://placehold.co/800x1000/f9c6d6/5b4150?text=Photo+1', alt: 'Photo 1', caption: 'first day of summer' },
      { src: 'https://placehold.co/800x1000/bfe6d3/5b4150?text=Photo+2', alt: 'Photo 2', caption: 'coffee & code' },
      { src: 'https://placehold.co/800x1000/d9c6f0/5b4150?text=Photo+3', alt: 'Photo 3', caption: 'pottery day' },
      { src: 'https://placehold.co/800x1000/ffe3a3/5b4150?text=Photo+4', alt: 'Photo 4', caption: 'pixel art' },
      { src: 'https://placehold.co/800x1000/f6b8a8/5b4150?text=Photo+5', alt: 'Photo 5', caption: 'city walks' }
    ];

    (function () {
      var current = 0;

      var polaroidImg = document.getElementById('polaroidImg');
      var polaroidCap = document.getElementById('polaroidCaption');
      var counter     = document.getElementById('counter');
      var dotsWrap    = document.getElementById('dots');
      var stage       = document.getElementById('stage');
      var openBtn     = document.getElementById('openLightbox');
      var prevBtn     = document.getElementById('prevBtn');
      var nextBtn     = document.getElementById('nextBtn');

      var lightbox  = document.getElementById('lightbox');
      var lbImg     = document.getElementById('lbImg');
      var lbCaption = document.getElementById('lbCaption');
      var lbCounter = document.getElementById('lbCounter');
      var lbFigure  = document.getElementById('lbFigure');
      var lbClose   = lightbox.querySelector('.lb-close');
      var lbPrev    = document.getElementById('lbPrev');
      var lbNext    = document.getElementById('lbNext');

      var lastFocus = null;

      function wrap(i) { return (i + PHOTOS.length) % PHOTOS.length; }

      PHOTOS.forEach(function (p, i) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'dot';
        dot.setAttribute('aria-label', 'Show photo ' + (i + 1));
        dot.addEventListener('click', function () { go(i); });
        dotsWrap.appendChild(dot);
      });

      function render() {
        var p = PHOTOS[current];
        polaroidImg.src = p.src;
        polaroidImg.alt = p.alt;
        polaroidCap.textContent = p.caption;
        counter.textContent = (current + 1) + ' / ' + PHOTOS.length;
        Array.prototype.forEach.call(dotsWrap.children, function (d, i) {
          d.setAttribute('aria-current', i === current ? 'true' : 'false');
        });
        if (lightbox.classList.contains('open')) renderLightbox();
      }

      function renderLightbox() {
        var p = PHOTOS[current];
        lbImg.src = p.src;
        lbImg.alt = p.alt;
        lbCaption.textContent = p.caption;
        lbCounter.textContent = (current + 1) + ' / ' + PHOTOS.length;
      }

      function go(i) { current = wrap(i); render(); }
      function step(delta) { go(current + delta); }

      function openLightbox() {
        lastFocus = document.activeElement;
        renderLightbox();
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
        lbClose.focus();
      }

      function closeLightbox() {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
        if (lastFocus) lastFocus.focus();
      }

      // Horizontal swipe support; vertical scrolling is ignored
      function onSwipe(el, cb) {
        var startX = 0, startY = 0, tracking = false;
        el.addEventListener('touchstart', function (e) {
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          tracking = true;
        }, { passive: true });
        el.addEventListener('touchend', function (e) {
          if (!tracking) return;
          tracking = false;
          var dx = e.changedTouches[0].clientX - startX;
          var dy = e.changedTouches[0].clientY - startY;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) cb(dx < 0 ? 1 : -1);
        }, { passive: true });
      }

      prevBtn.addEventListener('click', function () { step(-1); });
      nextBtn.addEventListener('click', function () { step(1); });
      openBtn.addEventListener('click', openLightbox);
      lbPrev.addEventListener('click', function () { step(-1); });
      lbNext.addEventListener('click', function () { step(1); });

      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox || e.target.closest('[data-close]')) closeLightbox();
      });

      stage.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft')  { e.preventDefault(); step(-1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      });

      document.addEventListener('keydown', function (e) {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape')     closeLightbox();
        if (e.key === 'ArrowLeft')  step(-1);
        if (e.key === 'ArrowRight') step(1);
      });

      onSwipe(stage, step);
      onSwipe(lbFigure, step);

      PHOTOS.forEach(function (p) { new Image().src = p.src; });

      render();
    })();

    (function () {
      var spine = document.getElementById('spine');
      for (var i = 0; i < 16; i++) {
        var ring = document.createElement('span');
        ring.className = 'ring';
        spine.appendChild(ring);
      }
    })();

   // ==========================================================
    // TOOLS: the seven blocks in your puzzle.
    //   key:   short id (used for the logo cache)
    //   label: text printed on the block (keep it short)
    //   name:  full name shown in the toolbox list
    //   color: tile fill, edge: outline color
    //   logo:  inner SVG markup, drawn in a 24 x 24 box
    //   shape: [row, col] cells. Edit these to change the pieces.
    // ==========================================================
    var TOOLS = [
      {
        key: 'html', label: 'HTML', name: 'HTML', color: '#ffd9c9', edge: '#e34f26',
        logo: '<path d="M3 2l1.8 17.2L12 22l7.2-2.8L21 2z" fill="#e34f26"/>' +
              '<text x="12" y="16" text-anchor="middle" font-family="Arial" font-weight="700" font-size="11" fill="#fff">5</text>',
        shape: [[0,0],[1,0],[1,1],[1,2]]
      },
      {
        key: 'css', label: 'CSS', name: 'CSS', color: '#d4e9f7', edge: '#1572b6',
        logo: '<path d="M3 2l1.8 17.2L12 22l7.2-2.8L21 2z" fill="#1572b6"/>' +
              '<text x="12" y="16" text-anchor="middle" font-family="Arial" font-weight="700" font-size="11" fill="#fff">3</text>',
        shape: [[0,1],[0,2],[1,0],[1,1]]
      },
      {
        key: 'java', label: 'Java', name: 'Java', color: '#ffe2bf', edge: '#e76f00',
        logo: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" fill="#e76f00"/>' +
              '<path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2" fill="none" stroke="#e76f00" stroke-width="2"/>' +
              '<path d="M9 2c1 1.5-1 2.5 0 4M13 2c1 1.5-1 2.5 0 4" fill="none" stroke="#5382a1" stroke-width="1.6" stroke-linecap="round"/>',
        shape: [[0,0],[0,1],[0,2],[1,1]]
      },
      {
        key: 'js', label: 'JS', name: 'JavaScript', color: '#e9e2fb', edge: '#c9a100',
        logo: '<rect x="2" y="2" width="20" height="20" rx="2" fill="#f7df1e"/>' +
              '<text x="12" y="16" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8.5" fill="#000">JS</text>',
        shape: [[0,0],[0,1],[1,0],[1,1]]
      },
      {
        key: 'redis', label: 'Redis', name: 'Redis', color: '#ffd6d1', edge: '#dc382d',
        logo: '<path d="M12 3l9 4-9 4-9-4z" fill="#dc382d"/>' +
              '<path d="M3 12l9 4 9-4" fill="none" stroke="#dc382d" stroke-width="2.2" stroke-linejoin="round"/>' +
              '<path d="M3 16.5l9 4 9-4" fill="none" stroke="#dc382d" stroke-width="2.2" stroke-linejoin="round"/>',
        shape: [[0,0],[1,0],[2,0],[2,1]]
      },
      {
        key: 'sql', label: 'SQL', name: 'SQL Databases', color: '#d8e4f0', edge: '#336791',
        logo: '<ellipse cx="12" cy="5" rx="7" ry="3" fill="#336791"/>' +
              '<path d="M5 5v14c0 1.7 3.1 3 7 3s7-1.3 7-3V5c0 1.7-3.1 3-7 3S5 6.7 5 5z" fill="#336791"/>' +
              '<path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>',
        shape: [[0,0],[0,1],[1,0]]
      },
      {
        key: 'linux', label: 'Linux', name: 'Linux', color: '#fff0b8', edge: '#b8860b',
        logo: '<ellipse cx="12" cy="13" rx="6.5" ry="8.5" fill="#222"/>' +
              '<ellipse cx="12" cy="15.5" rx="4" ry="5.5" fill="#fff"/>' +
              '<circle cx="10" cy="8" r="1.4" fill="#fff"/><circle cx="14" cy="8" r="1.4" fill="#fff"/>' +
              '<circle cx="10.2" cy="8.2" r=".6" fill="#222"/><circle cx="13.8" cy="8.2" r=".6" fill="#222"/>' +
              '<ellipse cx="12" cy="10.8" rx="1.7" ry="1" fill="#fcc624"/>' +
              '<ellipse cx="9" cy="21.6" rx="2" ry="1" fill="#fcc624"/><ellipse cx="15" cy="21.6" rx="2" ry="1" fill="#fcc624"/>',
        shape: [[0,0],[0,1]]
      }
    ];

    // Turn SVG markup into an image URL the canvas can draw
    function logoUrl(inner) {
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + inner + '</svg>';
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    (function () {
      // ---------- Setup ----------
      var COLS = 10, ROWS = 18, CELL = 34;
      var W = COLS * CELL, H = ROWS * CELL;
      var DPR = Math.min(2, window.devicePixelRatio || 1);

      var win      = document.getElementById('tkWindow');
      var canvas   = document.getElementById('tkCanvas');
      var ctx      = canvas.getContext('2d');
      var nextCv   = document.getElementById('tkNext');
      var nctx     = nextCv.getContext('2d');
      var overlay  = document.getElementById('tkOver');
      var ovTitle  = document.getElementById('tkOvTitle');
      var ovText   = document.getElementById('tkOvText');
      var ovBtn    = document.getElementById('tkOvBtn');
      var scoreEl  = document.getElementById('tkScore');
      var linesEl  = document.getElementById('tkLines');
      var levelEl  = document.getElementById('tkLevel');
      var bestEl   = document.getElementById('tkBest');
      var bestTop  = document.getElementById('tkBestTop');
      var kitEl    = document.getElementById('tkKit');
      var pauseBtn = document.getElementById('tkPause');
      var resetBtn = document.getElementById('tkReset');

      canvas.width = W * DPR;
      canvas.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      nextCv.width = 88 * DPR;
      nextCv.height = 88 * DPR;
      nctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      // ---------- Logo images ----------
      var imgs = {};
      TOOLS.forEach(function (t) {
        var im = new Image();
        im.src = logoUrl(t.logo);
        imgs[t.key] = im;
      });

      // ---------- State ----------
      var board, cur, nextT;
      var score = 0, lines = 0, level = 1, best = 0;
      var state = 'ready';            // ready | playing | paused | over
      var acc = 0, last = 0;
      var clearRows = null, clearUntil = 0;

      try { best = +localStorage.getItem('tkBest') || 0; } catch (e) {}

      // ---------- Helpers ----------
      function emptyBoard() {
        var b = [];
        for (var r = 0; r < ROWS; r++) b.push(new Array(COLS).fill(null));
        return b;
      }

      function randTool() {
        return TOOLS[Math.floor(Math.random() * TOOLS.length)];
      }

      function normalize(shape) {
        var mr = Infinity, mc = Infinity;
        shape.forEach(function (d) { mr = Math.min(mr, d[0]); mc = Math.min(mc, d[1]); });
        return shape.map(function (d) { return [d[0] - mr, d[1] - mc]; });
      }

      function rotate(shape) {
        return normalize(shape.map(function (d) { return [d[1], -d[0]]; }));
      }

      function width(shape)  { return Math.max.apply(null, shape.map(function (d) { return d[1]; })) + 1; }
      function height(shape) { return Math.max.apply(null, shape.map(function (d) { return d[0]; })) + 1; }

      function fits(shape, r, c) {
        return shape.every(function (d) {
          var rr = r + d[0], cc = c + d[1];
          return rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && !board[rr][cc];
        });
      }

      // ---------- Piece actions ----------
      function spawn() {
        cur = {
          tool: nextT,
          shape: nextT.shape.map(function (d) { return d.slice(); }),
          r: 0,
          c: 0
        };
        cur.c = Math.floor((COLS - width(cur.shape)) / 2);
        nextT = randTool();
        if (!fits(cur.shape, cur.r, cur.c)) { gameOver(); return; }
      }

      function move(dc) {
        if (cur && fits(cur.shape, cur.r, cur.c + dc)) cur.c += dc;
      }

      function rotateCur() {
        if (!cur) return;
        var s = rotate(cur.shape);
        var kicks = [0, -1, 1, -2, 2];
        for (var i = 0; i < kicks.length; i++) {
          if (fits(s, cur.r, cur.c + kicks[i])) {
            cur.shape = s;
            cur.c += kicks[i];
            return;
          }
        }
      }

      function stepDown() {
        if (!cur) return false;
        if (fits(cur.shape, cur.r + 1, cur.c)) { cur.r++; return true; }
        lock();
        return false;
      }

      function softDrop() {
        if (stepDown()) { score += 1; updateHud(); }
      }

      function hardDrop() {
        if (!cur) return;
        var n = 0;
        while (fits(cur.shape, cur.r + 1, cur.c)) { cur.r++; n++; }
        score += n * 2;
        updateHud();
        lock();
      }

      function ghostRow() {
        var r = cur.r;
        while (fits(cur.shape, r + 1, cur.c)) r++;
        return r;
      }

      function lock() {
        cur.shape.forEach(function (d) {
          board[cur.r + d[0]][cur.c + d[1]] = cur.tool;
        });
        cur = null;

        var full = [];
        for (var r = 0; r < ROWS; r++) {
          if (board[r].every(Boolean)) full.push(r);
        }

        if (full.length) {
          clearRows = full;
          clearUntil = performance.now() + 260;
        } else {
          spawn();
        }
      }

      function finishClear() {
        var n = clearRows.length;
        board = board.filter(function (row, i) { return clearRows.indexOf(i) < 0; });
        while (board.length < ROWS) board.unshift(new Array(COLS).fill(null));
        clearRows = null;

        lines += n;
        level = Math.floor(lines / 8) + 1;
        score += [0, 100, 300, 500, 800][n] * level;
        updateHud();
        spawn();
      }

      // ---------- Game flow ----------
      function start() {
        board = emptyBoard();
        score = 0; lines = 0; level = 1;
        clearRows = null; acc = 0;
        nextT = randTool();
        state = 'playing';
        hideOverlay();
        spawn();
        updateHud();
        win.focus({ preventScroll: true });
      }

      function togglePause() {
        if (state === 'playing') {
          state = 'paused';
          showOverlay('Paused', 'Press P or Resume to keep stacking.', 'Resume ▶');
        } else if (state === 'paused') {
          state = 'playing';
          hideOverlay();
          last = performance.now();
          acc = 0;
        }
        pauseBtn.textContent = state === 'paused' ? 'Resume' : 'Pause';
      }

      function gameOver() {
        state = 'over';
        cur = null;
        updateHud();
        showOverlay('Out of space', 'Final score: ' + score, 'Play again ↻');
      }

      function showOverlay(title, text, btn) {
        ovTitle.textContent = title;
        ovText.textContent = text;
        ovBtn.textContent = btn;
        overlay.classList.add('show');
      }
      function hideOverlay() { overlay.classList.remove('show'); }

      function updateHud() {
        if (score > best) {
          best = score;
          try { localStorage.setItem('tkBest', best); } catch (e) {}
        }
        scoreEl.textContent = score;
        linesEl.textContent = lines;
        levelEl.textContent = level;
        bestEl.textContent = best;
        bestTop.textContent = best;
      }

      // One action handler for keyboard, touch pad, and buttons
      function act(a) {
        if (a === 'start') {
          if (state === 'paused') togglePause();
          else start();
          return;
        }
        if (a === 'pause') {
          if (state === 'playing' || state === 'paused') togglePause();
          return;
        }
        if (state !== 'playing' || clearRows) return;
        if (a === 'left')   move(-1);
        if (a === 'right')  move(1);
        if (a === 'down')   softDrop();
        if (a === 'rotate') rotateCur();
        if (a === 'drop')   hardDrop();
      }

      // ---------- Drawing ----------
      // Draws one block: a rounded tile, the logo, and a short label
      function drawBlock(g, x, y, s, tool, withLabel) {
        var pad = 1.5, w = s - pad * 2;

        g.fillStyle = tool.color;
        g.beginPath();
        g.roundRect(x + pad, y + pad, w, w, 6);
        g.fill();

        g.strokeStyle = tool.edge;
        g.lineWidth = 1.5;
        g.stroke();

        var img = imgs[tool.key];
        var ls = s * (withLabel ? 0.5 : 0.62);
        var ly = withLabel ? y + s * 0.1 : y + (s - ls) / 2;
        if (img && img.complete && img.naturalWidth) {
          g.drawImage(img, x + (s - ls) / 2, ly, ls, ls);
        }

        if (withLabel) {
          g.fillStyle = '#2b1a24';
          g.font = '700 ' + (s * 0.17).toFixed(1) + 'px Inter, sans-serif';
          g.textAlign = 'center';
          g.textBaseline = 'alphabetic';
          g.fillText(tool.label, x + s / 2, y + s * 0.9);
        }
      }

      function draw() {
        ctx.clearRect(0, 0, W, H);

        // Faint grid
        ctx.strokeStyle = 'rgba(155, 163, 187, .12)';
        ctx.lineWidth = 1;
        for (var c = 1; c < COLS; c++) {
          ctx.beginPath(); ctx.moveTo(c * CELL + .5, 0); ctx.lineTo(c * CELL + .5, H); ctx.stroke();
        }
        for (var r = 1; r < ROWS; r++) {
          ctx.beginPath(); ctx.moveTo(0, r * CELL + .5); ctx.lineTo(W, r * CELL + .5); ctx.stroke();
        }

        // Landed blocks
        for (var rr = 0; rr < ROWS; rr++) {
          for (var cc = 0; cc < COLS; cc++) {
            var cell = board[rr][cc];
            if (cell) drawBlock(ctx, cc * CELL, rr * CELL, CELL, cell, true);
          }
        }

        if (cur && state === 'playing') {
          // Dashed outline showing where the piece will land
          var gr = ghostRow();
          if (gr !== cur.r) {
            ctx.save();
            ctx.globalAlpha = .55;
            ctx.strokeStyle = cur.tool.edge;
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 3]);
            cur.shape.forEach(function (d) {
              ctx.strokeRect((cur.c + d[1]) * CELL + 3, (gr + d[0]) * CELL + 3, CELL - 6, CELL - 6);
            });
            ctx.restore();
          }

          // Falling piece
          cur.shape.forEach(function (d) {
            drawBlock(ctx, (cur.c + d[1]) * CELL, (cur.r + d[0]) * CELL, CELL, cur.tool, true);
          });
        }

        // White flash on rows that are about to clear
        if (clearRows) {
          var t = Math.max(0, (clearUntil - performance.now()) / 260);
          ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.7 * t).toFixed(2) + ')';
          clearRows.forEach(function (row) { ctx.fillRect(0, row * CELL, W, CELL); });
        }
      }

      function drawNext() {
        nctx.clearRect(0, 0, 88, 88);
        if (!nextT) return;
        var S = 24;
        var w = width(nextT.shape), h = height(nextT.shape);
        var ox = (88 - w * S) / 2, oy = (88 - h * S) / 2;
        nextT.shape.forEach(function (d) {
          drawBlock(nctx, ox + d[1] * S, oy + d[0] * S, S, nextT, false);
        });
      }

      // ---------- Main loop ----------
      function frame(ts) {
        if (state === 'playing') {
          if (clearRows) {
            if (ts >= clearUntil) finishClear();
          } else {
            // Gets faster each level, with a floor so it stays playable
            var interval = Math.max(90, 800 - (level - 1) * 70);
            acc += ts - last;
            if (acc >= interval) {
              acc = 0;
              stepDown();
            }
          }
        }
        last = ts;
        draw();
        drawNext();
        requestAnimationFrame(frame);
      }

      // ---------- Toolbox list ----------
      TOOLS.forEach(function (t) {
        var li = document.createElement('li');
        var img = document.createElement('img');
        img.src = logoUrl(t.logo);
        img.alt = '';
        var span = document.createElement('span');
        span.textContent = t.name;
        li.appendChild(img);
        li.appendChild(span);
        kitEl.appendChild(li);
      });

      // ---------- Input ----------
      var KEYMAP = {
        'ArrowLeft': 'left', 'ArrowRight': 'right', 'ArrowDown': 'down',
        'ArrowUp': 'rotate', 'x': 'rotate', 'X': 'rotate',
        ' ': 'drop', 'p': 'pause', 'P': 'pause'
      };

      win.addEventListener('keydown', function (e) {
        var a = KEYMAP[e.key];
        if (!a) return;
        e.preventDefault();
        if (state !== 'playing' && state !== 'paused') {
          if (e.key === ' ' || e.key === 'Enter') start();
          return;
        }
        act(a);
      });

      win.querySelectorAll('[data-act]').forEach(function (b) {
        b.addEventListener('click', function () { act(b.dataset.act); });
      });

      pauseBtn.addEventListener('click', function () { act('pause'); });
      resetBtn.addEventListener('click', start);
      ovBtn.addEventListener('click', function () {
        if (state === 'paused') togglePause();
        else start();
      });

      // ---------- Init ----------
      board = emptyBoard();
      nextT = randTool();
      cur = null;
      state = 'ready';
      updateHud();
      last = performance.now();
      requestAnimationFrame(frame);
    })();

      // Shift a shape so its top-left cell sits at (0, 0)
      function normalize(shape) {
        var mr = Infinity, mc = Infinity;
        shape.forEach(function (d) { mr = Math.min(mr, d[0]); mc = Math.min(mc, d[1]); });
        return shape.map(function (d) { return [d[0] - mr, d[1] - mc]; });
      }

      // Rotate 90 degrees
      function rotate(shape) {
        return normalize(shape.map(function (d) { return [d[1], -d[0]]; }));
      }

      function width(shape)  { return Math.max.apply(null, shape.map(function (d) { return d[1]; })) + 1; }
      function height(shape) { return Math.max.apply(null, shape.map(function (d) { return d[0]; })) + 1; }

      // True when the shape fits at (r, c) without hitting walls or landed blocks
      function fits(shape, r, c) {
        return shape.every(function (d) {
          var rr = r + d[0], cc = c + d[1];
          return rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && !board[rr][cc];
        });
      }

      // ---------- Piece actions ----------
      function spawn() {
        cur = {
          tech: nextT,
          shape: nextT.shape.map(function (d) { return d.slice(); }),
          r: 0,
          c: 0
        };
        cur.c = Math.floor((COLS - width(cur.shape)) / 2);
        nextT = randTech();
        if (!fits(cur.shape, cur.r, cur.c)) {
          gameOver();
          return;
        }
        drawNext();
      }

      function move(dc) {
        if (cur && fits(cur.shape, cur.r, cur.c + dc)) cur.c += dc;
      }

      // Try the rotation, then nudge left or right if it hits a wall
      function rotateCur() {
        if (!cur) return;
        var s = rotate(cur.shape);
        var kicks = [0, -1, 1, -2, 2];
        for (var i = 0; i < kicks.length; i++) {
          if (fits(s, cur.r, cur.c + kicks[i])) {
            cur.shape = s;
            cur.c += kicks[i];
            return;
          }
        }
      }

      // Move down one row. Locks the piece if it can't move.
      function stepDown() {
        if (!cur) return false;
        if (fits(cur.shape, cur.r + 1, cur.c)) { cur.r++; return true; }
        lock();
        return false;
      }

      function softDrop() {
        if (stepDown()) { score += 1; updateHud(); }
      }

      function hardDrop() {
        if (!cur) return;
        var n = 0;
        while (fits(cur.shape, cur.r + 1, cur.c)) { cur.r++; n++; }
        score += n * 2;
        updateHud();
        lock();
      }

      function ghostRow() {
        var r = cur.r;
        while (fits(cur.shape, r + 1, cur.c)) r++;
        return r;
      }

      // Write the piece into the board, then check for full rows
      function lock() {
        cur.shape.forEach(function (d) {
          board[cur.r + d[0]][cur.c + d[1]] = { name: cur.tech.name, color: cur.tech.color };
        });
        cur = null;

        var full = [];
        for (var r = 0; r < ROWS; r++) {
          if (board[r].every(Boolean)) full.push(r);
        }

        if (full.length) {
          // Short flash before the rows are removed
          clearRows = full;
          clearUntil = performance.now() + 260;
        } else {
          spawn();
        }
      }

      // Remove the flashing rows, add score, and bring in the next piece
      function finishClear() {
        var n = clearRows.length;
        board = board.filter(function (row, i) { return clearRows.indexOf(i) < 0; });
        while (board.length < ROWS) board.unshift(new Array(COLS).fill(null));
        clearRows = null;

        lines += n;
        level = Math.floor(lines / 8) + 1;
        score += [0, 100, 300, 500, 800][n] * level;
        updateHud();
        spawn();
      }

      // ---------- Game flow ----------
      function start() {
        board = emptyBoard();
        score = 0; lines = 0; level = 1;
        clearRows = null; acc = 0;
        nextT = randTech();
        state = 'playing';
        hideOverlay();
        spawn();
        updateHud();
        box.focus({ preventScroll: true });
      }

      function togglePause() {
        if (state === 'playing') {
          state = 'paused';
          showOverlay('Paused', 'Press P or Resume to keep stacking.', 'Resume ▶');
        } else if (state === 'paused') {
          state = 'playing';
          hideOverlay();
          last = performance.now();
          acc = 0;
        }
        pauseBtn.textContent = state === 'paused' ? 'Resume' : 'Pause';
      }

      function gameOver() {
        state = 'over';
        cur = null;
        if (score > best) {
          best = score;
          try { localStorage.setItem('tbBest', best); } catch (e) {}
        }
        updateHud();
        showOverlay('Out of space', 'Final score: ' + score, 'Play again ↻');
      }

      function showOverlay(title, text, btnLabel) {
        ovTitle.textContent = title;
        ovText.textContent = text;
        ovBtn.textContent = btnLabel;
        overlay.classList.add('show');
      }
      function hideOverlay() { overlay.classList.remove('show'); }

      function updateHud() {
        scoreEl.textContent = score;
        linesEl.textContent = lines;
        levelEl.textContent = level;
        if (score > best) {
          best = score;
          try { localStorage.setItem('tbBest', best); } catch (e) {}
        }
        bestEl.textContent = best;
        bestTop.textContent = 'best ' + best;
      }

      // Central action handler: keyboard, touch pad, and buttons all use this
      function act(a) {
        if (a === 'start') {
          if (state === 'paused') togglePause();
          else start();
          return;
        }
        if (a === 'pause') { if (state === 'playing' || state === 'paused') togglePause(); return; }
        if (state !== 'playing' || clearRows) return;
        if (a === 'left')   move(-1);
        if (a === 'right')  move(1);
        if (a === 'down')   softDrop();
        if (a === 'rotate') rotateCur();
        if (a === 'drop')   hardDrop();
      }

      // ---------- Drawing ----------
      function drawBlock(g, x, y, size, color, label, alpha) {
        g.save();
        if (alpha != null) g.globalAlpha = alpha;
        var pad = 1, s = size - pad * 2;

        g.fillStyle = color;
        g.beginPath();
        g.roundRect(x + pad, y + pad, s, s, 6);
        g.fill();

        // Light stripe along the top for a tile look
        g.fillStyle = 'rgba(255, 255, 255, .35)';
        g.beginPath();
        g.roundRect(x + pad + 2, y + pad + 2, s - 4, s * 0.22, 4);
        g.fill();

        g.fillStyle = '#2b1a24';
        g.font = '600 ' + (size * 0.26).toFixed(1) + 'px Inter, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(label, x + size / 2, y + size / 2 + 1);
        g.restore();
      }

      function draw() {
        var W = COLS * CELL, H = ROWS * CELL;
        ctx.clearRect(0, 0, W, H);

        // Faint grid
        ctx.strokeStyle = 'rgba(155, 163, 187, .12)';
        ctx.lineWidth = 1;
        for (var c = 1; c < COLS; c++) {
          ctx.beginPath(); ctx.moveTo(c * CELL + .5, 0); ctx.lineTo(c * CELL + .5, H); ctx.stroke();
        }
        for (var r = 1; r < ROWS; r++) {
          ctx.beginPath(); ctx.moveTo(0, r * CELL + .5); ctx.lineTo(W, r * CELL + .5); ctx.stroke();
        }

        // Landed blocks
        for (var rr = 0; rr < ROWS; rr++) {
          for (var cc = 0; cc < COLS; cc++) {
            var cell = board[rr][cc];
            if (cell) drawBlock(ctx, cc * CELL, rr * CELL, CELL, cell.color, cell.name);
          }
        }

        // Ghost outline showing where the piece will land
        if (cur && state === 'playing') {
          var gr = ghostRow();
          if (gr !== cur.r) {
            ctx.save();
            ctx.globalAlpha = .55;
            ctx.strokeStyle = cur.tech.color;
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 3]);
            cur.shape.forEach(function (d) {
              var x = (cur.c + d[1]) * CELL, y = (gr + d[0]) * CELL;
              ctx.strokeRect(x + 3, y + 3, CELL - 6, CELL - 6);
            });
            ctx.restore();
          }
          // Falling piece
          cur.shape.forEach(function (d) {
            drawBlock(ctx, (cur.c + d[1]) * CELL, (cur.r + d[0]) * CELL, CELL, cur.tech.color, cur.tech.name);
          });
        }

        // Flash rows that are about to clear
        if (clearRows) {
          var t = Math.max(0, (clearUntil - performance.now()) / 260);
          ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.7 * t).toFixed(2) + ')';
          clearRows.forEach(function (row) { ctx.fillRect(0, row * CELL, W, CELL); });
        }
      }

      function drawNext() {
        var S = 22;
        nctx.clearRect(0, 0, 88, 88);
        if (!nextT) return;
        var w = width(nextT.shape), h = height(nextT.shape);
        var ox = (88 - w * S) / 2, oy = (88 - h * S) / 2;
        nextT.shape.forEach(function (d) {
          drawBlock(nctx, ox + d[1] * S, oy + d[0] * S, S, nextT.color, nextT.name);
        });
      }

      // ---------- Main loop ----------
      function frame(ts) {
        if (state === 'playing') {
          if (clearRows) {
            if (ts >= clearUntil) finishClear();
          } else {
            // Speeds up every level, with a floor so it never gets too fast
            var interval = Math.max(90, 800 - (level - 1) * 70);
            acc += ts - last;
            if (acc >= interval) {
              acc = 0;
              stepDown();
            }
          }
        }
        last = ts;
        draw();
        requestAnimationFrame(frame);
      }

      // ---------- Toolkit legend (the box contents) ----------
      TECH.forEach(function (t) {
        var li = document.createElement('li');
        li.innerHTML = '<span class="swatch" style="background:' + t.color + '"></span>' + t.name;
        kitEl.appendChild(li);
      });

      // ---------- Input ----------
      var KEYMAP = {
        'ArrowLeft': 'left', 'ArrowRight': 'right', 'ArrowDown': 'down',
        'ArrowUp': 'rotate', 'x': 'rotate', 'X': 'rotate', 'z': 'rotate', 'Z': 'rotate',
        ' ': 'drop', 'p': 'pause', 'P': 'pause'
      };

      box.addEventListener('keydown', function (e) {
        var a = KEYMAP[e.key];
        if (!a) return;
        e.preventDefault();
        if (state !== 'playing' && state !== 'paused') {
          // Space or Enter starts a new game from the start or game-over screen
          if (e.key === ' ' || e.key === 'Enter') start();
          return;
        }
        act(a);
      });

      // Pad buttons and the side buttons
      document.querySelectorAll('[data-act]').forEach(function (b) {
        b.addEventListener('click', function () { act(b.dataset.act); });
      });

      pauseBtn.addEventListener('click', function () { act('pause'); });
      resetBtn.addEventListener('click', start);
      ovBtn.addEventListener('click', function () {
        if (state === 'paused') togglePause();
        else start();
      });

      // ---------- Init ----------
      board = emptyBoard();
      nextT = randTech();
      cur = null;
      updateHud();
      drawNext();
      last = performance.now();
      requestAnimationFrame(frame);
    })();


    (function () {
      var SIZE = 8;

      var TECH = [
        { name: 'SQL',    icon: 'i-sql',    color: '#f7e08a', shape: [[0,0],[0,1],[1,0]] },
        { name: 'NoSQL',  icon: 'i-nosql',  color: '#a7dcc4', shape: [[0,0],[0,1],[0,2]] },
        { name: 'HTML',   icon: 'i-html',   color: '#f6b8a0', shape: [[0,0],[0,1],[1,1],[1,2]] },
        { name: 'CSS',    icon: 'i-css',    color: '#9fd0e8', shape: [[0,0],[0,1],[0,2],[0,3]] },
        { name: 'Git',    icon: 'i-git',    color: '#f08a8a', shape: [[0,0],[1,0],[1,1],[1,2]] },
        { name: 'GitHub', icon: 'i-github', color: '#d9c6f0', shape: [[0,0],[0,1],[1,0],[1,1]] },
        { name: 'Java',   icon: 'i-java',   color: '#f2a7bd', shape: [[0,1],[1,0],[1,1],[1,2]] },
        { name: 'Linux',  icon: 'i-linux',  color: '#ffe3a3', shape: [[0,0]] },
        { name: 'Redis',  icon: 'i-redis',  color: '#ffb4a2', shape: [[0,0],[0,1],[1,0],[1,1],[2,0]] },
        { name: 'Python', icon: 'i-python', color: '#bfe6d3', shape: [[0,0],[1,0],[2,0]] }
      ];

      var boardEl  = document.getElementById('bbBoard');
      var trayEl   = document.getElementById('bbTray');
      var scoreEl  = document.getElementById('bbScore');
      var bestEl   = document.getElementById('bbBest');
      var linesEl  = document.getElementById('bbLines');
      var piecesEl = document.getElementById('bbPieces');
      var overEl   = document.getElementById('bbOver');
      var overScore = document.getElementById('bbOverScore');
      var resetBtns = document.querySelectorAll('[data-bb-reset]');

      var board, tray, score, lines, busy, drag, gen = 0;
      var best = 0;
      var previewed = [];
      try { best = +localStorage.getItem('bbBest') || 0; } catch (e) {}

      function makePiece(t) {
        var maxR = 0, maxC = 0;
        t.shape.forEach(function (d) { maxR = Math.max(maxR, d[0]); maxC = Math.max(maxC, d[1]); });
        return { tech: t, shape: t.shape, w: maxC + 1, h: maxR + 1 };
      }

      function randomPiece() {
        return makePiece(TECH[Math.floor(Math.random() * TECH.length)]);
      }

      function emptyBoard() {
        var b = [];
        for (var r = 0; r < SIZE; r++) b.push(new Array(SIZE).fill(null));
        return b;
      }

      function hasCell(p, r, c) {
        return p.shape.some(function (d) { return d[0] === r && d[1] === c; });
      }

      function canPlace(shape, r0, c0) {
        return shape.every(function (d) {
          var r = r0 + d[0], c = c0 + d[1];
          return r >= 0 && r < SIZE && c >= 0 && c < SIZE && !board[r][c];
        });
      }

      function fitsAnywhere(shape) {
        for (var r = 0; r < SIZE; r++)
          for (var c = 0; c < SIZE; c++)
            if (canPlace(shape, r, c)) return true;
        return false;
      }

      function icon(id) {
        return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#' + id + '"/></svg>';
      }

      function renderBoard() {
        boardEl.innerHTML = '';
        for (var r = 0; r < SIZE; r++) {
          for (var c = 0; c < SIZE; c++) {
            var v = board[r][c];
            var d = document.createElement('div');
            d.className = 'cell';
            if (v) {
              d.classList.add('tile');
              if (v.clear) d.classList.add('clear');
              d.style.setProperty('--c', v.color);
              d.innerHTML = icon(v.icon) + (v.anchor ? '<span class="lbl">' + v.name + '</span>' : '');
            }
            boardEl.appendChild(d);
          }
        }
      }

      function renderTray() {
        trayEl.innerHTML = '';
        tray.forEach(function (p, i) {
          var el = document.createElement('div');
          if (!p) {
            el.className = 'piece empty';
            trayEl.appendChild(el);
            return;
          }
          el.className = 'piece';
          el.dataset.idx = i;
          var mini = '<div class="mini" style="grid-template-columns:repeat(' + p.w + ',14px)">';
          for (var r = 0; r < p.h; r++) {
            for (var c = 0; c < p.w; c++) {
              mini += '<span class="mc' + (hasCell(p, r, c) ? ' on' : '') +
                      '" style="--c:' + p.tech.color + '"></span>';
            }
          }
          mini += '</div>';
          el.innerHTML = mini + '<span class="piece-chip">' + icon(p.tech.icon) + p.tech.name + '</span>';
          trayEl.appendChild(el);
        });
        piecesEl.textContent = tray.filter(Boolean).length;
      }

      function updateHud() {
        scoreEl.textContent = score;
        bestEl.textContent = best;
        linesEl.textContent = lines;
      }

      function addScore(n) {
        score += n;
        if (score > best) {
          best = score;
          try { localStorage.setItem('bbBest', best); } catch (e) {}
        }
        updateHud();
      }

      function refill() {
        tray = [randomPiece(), randomPiece(), randomPiece()];
      }

      // Hover preview: highlight the cells under the dragged piece
      function clearPreview() {
        previewed.forEach(function (el) { el.classList.remove('ok', 'bad'); });
        previewed = [];
      }

      function showPreview(shape, r0, c0, ok) {
        clearPreview();
        shape.forEach(function (d) {
          var r = r0 + d[0], c = c0 + d[1];
          if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) return;
          if (board[r][c]) return;
          var el = boardEl.children[r * SIZE + c];
          el.classList.add(ok ? 'ok' : 'bad');
          previewed.push(el);
        });
      }

      function metrics() {
        var first = boardEl.children[0].getBoundingClientRect();
        var gap = parseFloat(getComputedStyle(boardEl).rowGap) || 4;
        return { x0: first.left, y0: first.top, size: first.width, step: first.width + gap, gap: gap };
      }

      function makeGhost(p, size) {
        var g = document.createElement('div');
        g.className = 'ghost';
        g.style.setProperty('--cell', size + 'px');
        g.style.gridTemplateColumns = 'repeat(' + p.w + ', ' + size + 'px)';
        for (var r = 0; r < p.h; r++) {
          for (var c = 0; c < p.w; c++) {
            var cell = document.createElement('div');
            cell.className = 'cell';
            if (hasCell(p, r, c)) {
              cell.classList.add('tile');
              cell.style.setProperty('--c', p.tech.color);
              cell.innerHTML = icon(p.tech.icon);
            } else {
              cell.style.visibility = 'hidden';
            }
            g.appendChild(cell);
          }
        }
        document.body.appendChild(g);
        return g;
      }

      function moveDrag(x, y) {
        var p = drag.p, m = metrics();
        var gw = p.w * m.size + (p.w - 1) * m.gap;
        var gh = p.h * m.size + (p.h - 1) * m.gap;
        drag.ghost.style.left = (x - gw / 2) + 'px';
        drag.ghost.style.top  = (y - gh / 2) + 'px';

        // The piece is centred on the pointer, then snapped to the nearest cell
        var c0 = Math.round((x - m.x0) / m.step - p.w / 2);
        var r0 = Math.round((y - m.y0) / m.step - p.h / 2);
        var ok = canPlace(p.shape, r0, c0);
        drag.target = { r0: r0, c0: c0, ok: ok };
        showPreview(p.shape, r0, c0, ok);
      }

      function endDrag(cancel) {
        var d = drag;
        drag = null;
        clearPreview();
        d.ghost.remove();
        d.el.classList.remove('lifted');
        document.body.classList.remove('dragging');
        if (!cancel && d.target && d.target.ok) place(d.idx, d.target.r0, d.target.c0);
      }

      function findFull() {
        var cells = {}, n = 0, r, c;
        for (r = 0; r < SIZE; r++) {
          if (board[r].every(Boolean)) {
            n++;
            for (c = 0; c < SIZE; c++) cells[r + ',' + c] = true;
          }
        }
        for (c = 0; c < SIZE; c++) {
          var all = true;
          for (r = 0; r < SIZE; r++) if (!board[r][c]) { all = false; break; }
          if (all) {
            n++;
            for (r = 0; r < SIZE; r++) cells[r + ',' + c] = true;
          }
        }
        return { cells: Object.keys(cells), lines: n };
      }

      function place(idx, r0, c0) {
        var p = tray[idx];
        var token = gen;
        busy = true;

        p.shape.forEach(function (d, i) {
          board[r0 + d[0]][c0 + d[1]] = {
            color: p.tech.color, icon: p.tech.icon, name: p.tech.name, anchor: i === 0
          };
        });
        tray[idx] = null;
        addScore(p.shape.length);

        var full = findFull();
        renderBoard();
        renderTray();

        if (!full.cells.length) {
          busy = false;
          afterMove();
          return;
        }

        // Line-clear animation: mark cells, pause, then remove them
        lines += full.lines;
        full.cells.forEach(function (k) {
          var rc = k.split(',');
          board[+rc[0]][+rc[1]].clear = true;
        });
        renderBoard();

        setTimeout(function () {
          if (token !== gen) return;   // the board was reset during the animation
          full.cells.forEach(function (k) {
            var rc = k.split(',');
            board[+rc[0]][+rc[1]] = null;
          });
          addScore(full.lines * 100 + (full.lines > 1 ? (full.lines - 1) * 50 : 0));
          renderBoard();
          busy = false;
          afterMove();
        }, 380);
      }

      function afterMove() {
        if (tray.every(function (p) { return !p; })) refill();
        renderTray();
        var stuck = !tray.some(function (p) { return p && fitsAnywhere(p.shape); });
        if (stuck) {
          overScore.textContent = score;
          overEl.classList.add('show');
        }
      }

      function reset() {
        if (drag) endDrag(true);
        gen++;
        board = emptyBoard();
        score = 0;
        lines = 0;
        busy = false;
        overEl.classList.remove('show');
        refill();
        renderBoard();
        renderTray();
        updateHud();
      }

      // Pointer events cover mouse, touch, and pen
      trayEl.addEventListener('pointerdown', function (e) {
        if (busy) return;
        var el = e.target.closest('.piece');
        if (!el || el.classList.contains('empty')) return;
        var idx = +el.dataset.idx;
        var p = tray[idx];
        if (!p) return;
        e.preventDefault();
        drag = { idx: idx, p: p, el: el, ghost: makeGhost(p, metrics().size), target: null };
        el.classList.add('lifted');
        document.body.classList.add('dragging');
        moveDrag(e.clientX, e.clientY);
      });

      window.addEventListener('pointermove', function (e) {
        if (drag) moveDrag(e.clientX, e.clientY);
      });
      window.addEventListener('pointerup', function () {
        if (drag) endDrag(false);
      });
      window.addEventListener('pointercancel', function () {
        if (drag) endDrag(true);
      });

      resetBtns.forEach(function (b) { b.addEventListener('click', reset); });

      reset();
    })();


    (function () {
      var GENRES = {
        opm: { label: 'OPM / Indie', color: '#f2a7bd' },
        rnb: { label: 'R&B / Soul',  color: '#b9a2d8' },
        pop: { label: 'Pop / Alt',   color: '#a7dcc4' },
        hip: { label: 'Hip-Hop',     color: '#f7d56b' }
      };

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

      var stage = document.getElementById('mbStage');
      var speedInput = document.getElementById('mbSpeed');
      var nowLabel = document.getElementById('mbNowLabel');
      var nowTitle = document.getElementById('mbNowTitle');
      var nowSub   = document.getElementById('mbNowSub');
      var nowPlay  = document.getElementById('mbPlay');
      var nowOpen  = document.getElementById('mbOpen');

      var audio = new Audio();
      var playing = null;     // item whose preview is loaded
      var pinned = null;      // last clicked item
      var shown = null;       // item currently shown in the now card
      var W = 0, H = 0;
      var speed = 1;
      var last = performance.now();

      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
        speed = .15;
        speedInput.value = .15;
      }

      var items = MUSIC.map(function (t) {
        var el = document.createElement('button');
        el.type = 'button';
        el.className = 'cover';
        el.setAttribute('aria-label', t.name + ' by ' + t.artist + '. Press to play or open.');
        el.innerHTML = '<img src="' + t.img + '" alt="" loading="lazy" />';
        stage.appendChild(el);

        var angle = Math.random() * Math.PI * 2;
        var sp = .35 + Math.random() * .45;
        return {
          data: t, el: el,
          k: .85 + Math.random() * .25,   // size variation
          size: 0, x: 0, y: 0, placed: false,
          vx: Math.cos(angle) * sp, vy: Math.sin(angle) * sp,
          paused: false
        };
      });

      // Measure the stage and keep covers inside its bounds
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
        var dt = Math.min(ts - last, 50) / 16.67;
        last = ts;
        var k = speed * dt;

        items.forEach(function (it) {
          if (!it.paused) {
            it.x += it.vx * k;
            it.y += it.vy * k;
            var mx = Math.max(0, W - it.size);
            var my = Math.max(0, H - it.size);
            if (it.x < 0)  { it.x = 0;  it.vx = Math.abs(it.vx); }
            if (it.x > mx) { it.x = mx; it.vx = -Math.abs(it.vx); }
            if (it.y < 0)  { it.y = 0;  it.vy = Math.abs(it.vy); }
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
        nowPlay.textContent = (playing === it && !audio.paused) ? '❚❚ pause' : '▶ preview';
      }

      function togglePreview(it) {
        if (playing === it && !audio.paused) {
          audio.pause();
          return;
        }
        if (playing !== it) {
          audio.src = it.data.preview;
          playing = it;
        }
        audio.play().catch(function () {});
      }

      function activate(it) {
        pinned = it;
        it.el.classList.add('playing');
        if (it.data.preview) togglePreview(it);
        else window.open(it.data.url, '_blank', 'noopener');
        showNow(it, 'pin');
      }

      items.forEach(function (it) {
        var el = it.el;
        function hover() {
          it.paused = true;
          el.classList.add('hot');
          showNow(it, 'hover');
        }
        function leave() {
          it.paused = false;
          el.classList.remove('hot');
          showNow(pinned, 'pin');
        }
        el.addEventListener('pointerenter', hover);
        el.addEventListener('pointerleave', leave);
        el.addEventListener('focus', hover);
        el.addEventListener('blur', leave);
        el.addEventListener('click', function () { activate(it); });
      });

      nowPlay.addEventListener('click', function () {
        if (shown && shown.data.preview) togglePreview(shown);
      });

      // Keep the play button and cover state in sync with the audio element
      audio.addEventListener('play', function () {
        items.forEach(function (x) { x.el.classList.toggle('playing', x === playing && !audio.paused); });
        if (shown) showNow(shown, 'pin');
      });
      audio.addEventListener('pause', function () {
        items.forEach(function (x) { x.el.classList.remove('playing'); });
        if (shown) showNow(shown, 'pin');
      });
      audio.addEventListener('ended', function () {
        items.forEach(function (x) { x.el.classList.remove('playing'); });
        playing = null;
        if (shown) showNow(shown, 'pin');
      });

      speedInput.addEventListener('input', function () { speed = +speedInput.value; });
      window.addEventListener('resize', measure);

      showNow(null);
      measure();
      requestAnimationFrame(function (ts) { last = ts; frame(ts); });
    })();

    // ==========================================================
    // 5. FOOTER YEAR
    // ==========================================================
    document.getElementById('year').textContent = new Date().getFullYear();

    // ==========================================================
    // 6. THEME TOGGLE
    // ==========================================================
    (function () {
      var root = document.documentElement;
      var btn = document.getElementById('themeBtn');
      btn.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
      });
    })();

    // ==========================================================
    // 7. HERO PIXEL ART (1 = pink pixel, 0 = empty)
    // ==========================================================
    (function () {
      var art = [
        "0110110",
        "1111111",
        "1111111",
        "0111110",
        "0011100",
        "0001000"
      ];
      var canvas = document.getElementById('pixelArt');
      var ctx = canvas.getContext('2d');
      var size = 14;
      var gap = 3;
      canvas.width = art[0].length * size;
      canvas.height = art.length * size;
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--pink').trim() || '#f2a7bd';
      art.forEach(function (row, y) {
        row.split('').forEach(function (cell, x) {
          if (cell === '1') {
            ctx.fillRect(x * size + gap / 2, y * size + gap / 2, size - gap, size - gap);
          }
        });
      });
    })();
