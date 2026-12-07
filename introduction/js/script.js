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
var TOOLS = [
  {
    name: 'HTML', label: 'HTML',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg',
    blurb: 'The structure behind everything I build.'
  },
  {
    name: 'CSS', label: 'CSS',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg',
    blurb: 'Layout, color, and motion that make pages feel alive.'
  },
  {
    name: 'JavaScript', label: 'JS',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg',
    blurb: 'Interactive logic, from games to galleries.'
  },
  {
    name: 'Java', label: 'Java',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg',
    blurb: 'Object-oriented programming and data structures.'
  },
  {
    name: 'Python', label: 'Py',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg',
    blurb: 'Scripts, automation, and data work.'
  },
  {
    name: 'Redis', label: 'Redis',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/redis/redis-original.svg',
    blurb: 'Fast in-memory data for caching and real-time features.'
  },
  {
    name: 'MySQL', label: 'SQL',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg',
    blurb: 'Relational databases, tables, and queries.'
  }
];

(function () {
  var sphere = document.getElementById('skSphere');
  var scene  = document.getElementById('skScene');
  var grid   = document.getElementById('skGrid');
  var layer  = document.getElementById('zoomLayer');
  var zoomed = null;

  document.getElementById('skYear').textContent = new Date().getFullYear();

  // Fallback for a missing logo: show the tool's short label instead
  function makeIcon(tool) {
    var img = document.createElement('img');
    img.src = tool.icon;
    img.alt = '';
    img.loading = 'lazy';
    img.addEventListener('error', function () {
      var s = document.createElement('span');
      s.className = 'sk-fallback';
      s.textContent = tool.label;
      img.replaceWith(s);
    });
    return img;
  }

  // ---------- Place icons on a sphere ----------
  // The Fibonacci sphere spreads points evenly. Each point becomes a
  // rotation (lon, lat), then the icon is pushed out to the radius.
  var N = 28;                                   // icons on the sphere
  var R = Math.min(150, scene.clientWidth * .36);
  var GOLDEN = Math.PI * (3 - Math.sqrt(5));
  var RAD = 180 / Math.PI;

  sphere.style.setProperty('--r', R + 'px');

  for (var i = 0; i < N; i++) {
    var y = 1 - (i / (N - 1)) * 2;              // from top (1) to bottom (-1)
    var ring = Math.sqrt(1 - y * y);
    var theta = GOLDEN * i;
    var x = Math.cos(theta) * ring;
    var z = Math.sin(theta) * ring;

    var lon = Math.atan2(x, z) * RAD;
    var lat = -Math.asin(y) * RAD;

    var tool = TOOLS[i % TOOLS.length];         // cycle through the seven tools
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sk-item';
    btn.setAttribute('aria-label', tool.name + '. Click to zoom in.');
    btn.style.setProperty('--lon', lon.toFixed(2) + 'deg');
    btn.style.setProperty('--lat', lat.toFixed(2) + 'deg');
    btn.appendChild(makeIcon(tool));
    btn.addEventListener('click', makeZoomHandler(btn, tool));
    sphere.appendChild(btn);
  }

  // ---------- Tool cards below the sphere ----------
  TOOLS.forEach(function (tool) {
    var li = document.createElement('li');
    var card = document.createElement('button');
    card.type = 'button';
    card.className = 'sk-card';
    card.setAttribute('aria-label', tool.name + '. Click to zoom in.');

    var tile = document.createElement('span');
    tile.className = 'sk-tile';
    tile.appendChild(makeIcon(tool));

    var text = document.createElement('span');
    var name = document.createElement('span');
    name.className = 'sk-card-name';
    name.textContent = tool.name;
    var blurb = document.createElement('span');
    blurb.className = 'sk-card-blurb';
    blurb.textContent = tool.blurb;
    text.appendChild(name);
    text.appendChild(blurb);

    card.appendChild(tile);
    card.appendChild(text);
    card.addEventListener('click', makeZoomHandler(card, tool));
    li.appendChild(card);
    grid.appendChild(li);
  });

  // ---------- Zoom in from the clicked element ----------
  function makeZoomHandler(el, tool) {
    return function () { zoomIn(el, tool); };
  }

  function zoomIn(from, tool) {
    if (zoomed) return;

    var r = from.getBoundingClientRect();
    var vw = window.innerWidth, vh = window.innerHeight;

    // Final size: a large card in the middle of the screen
    var W = Math.min(320, vw * .82);
    var H = Math.min(W * 1.15, vh * .84);
    var end = {
      left: (vw - W) / 2,
      top: (vh - H) / 2,
      width: W,
      height: H
    };
    var start = { left: r.left, top: r.top, width: r.width, height: r.height };

    var card = document.createElement('div');
    card.className = 'zoom-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', tool.name);
    card.style.left = end.left + 'px';
    card.style.top = end.top + 'px';
    card.style.width = end.width + 'px';
    card.style.height = end.height + 'px';

    var logo = document.createElement('img');
    logo.src = tool.icon;
    logo.alt = tool.name + ' logo';
    logo.onerror = function () { logo.style.display = 'none'; };

    var h = document.createElement('h2');
    h.textContent = tool.name;
    var p = document.createElement('p');
    p.textContent = tool.blurb;
    var tag = document.createElement('span');
    tag.className = 'zoom-tag';
    tag.textContent = 'in my toolkit';
    var hint = document.createElement('span');
    hint.className = 'zoom-hint';
    hint.textContent = 'click anywhere to close';

    card.appendChild(logo);
    card.appendChild(h);
    card.appendChild(tag);
    card.appendChild(p);
    card.appendChild(hint);
    layer.appendChild(card);

    layer.classList.add('open');
    document.body.classList.add('zooming');
    zoomed = card;

    // Grow from the clicked icon to the center of the screen
    var grow = card.animate([
      { left: start.left + 'px', top: start.top + 'px', width: start.width + 'px', height: start.height + 'px', borderRadius: '16px' },
      { left: end.left + 'px',   top: end.top + 'px',   width: end.width + 'px',   height: end.height + 'px',   borderRadius: '26px' }
    ], { duration: 520, easing: 'cubic-bezier(.2, .8, .2, 1)' });

    layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    card.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 380 });
  }

  // Shrink the card and fade out the layer
  function zoomOut() {
    if (!zoomed) return;
    var card = zoomed;
    zoomed = null;

    var shrink = card.animate([
      { transform: 'scale(1)', opacity: 1 },
      { transform: 'scale(.7)', opacity: 0 }
    ], { duration: 260, easing: 'ease-in' });

    layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260 });

    shrink.onfinish = function () {
      card.remove();
      layer.classList.remove('open');
      document.body.classList.remove('zooming');
    };
  }

  layer.addEventListener('click', zoomOut);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') zoomOut();
  });
})();
      // ---------- Init ----------
      board = emptyBoard();
      nextT = randTool();
      cur = null;
      state = 'ready';
      updateHud();
      last = performance.now();
      requestAnimationFrame(frame);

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
