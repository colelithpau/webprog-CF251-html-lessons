      <script>
    // ==========================================================
    // 1. PHOTOS: replace the src and caption of each entry with your own.
    //    Any image URL works, such as "images/photo1.jpg".
    //    Keep portrait photos close to 4:5 for the best fit.
    // ==========================================================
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

      // Wrap an index so it loops past the first or last photo
      function wrap(i) {
        return (i + PHOTOS.length) % PHOTOS.length;
      }

      // Build one dot per photo
      PHOTOS.forEach(function (p, i) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'dot';
        dot.setAttribute('aria-label', 'Show photo ' + (i + 1));
        dot.addEventListener('click', function () { go(i); });
        dotsWrap.appendChild(dot);
      });

      // Update the notebook photo, caption, counter, and dots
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

      // Update the lightbox image to match the current photo
      function renderLightbox() {
        var p = PHOTOS[current];
        lbImg.src = p.src;
        lbImg.alt = p.alt;
        lbCaption.textContent = p.caption;
        lbCounter.textContent = (current + 1) + ' / ' + PHOTOS.length;
      }

      function go(i) {
        current = wrap(i);
        render();
      }

      function step(delta) {
        go(current + delta);
      }

      // Lightbox open and close, with focus management
      function openLightbox() {
        lastFocus = document.activeElement;
        renderLightbox();
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';   // stop the page behind from scrolling
        lbClose.focus();
      }

      function closeLightbox() {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
        if (lastFocus) lastFocus.focus();
      }

      // Swipe support: fires the callback with -1 (swipe right) or 1 (swipe left)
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
          // Only count mostly-horizontal swipes, so scrolling still works
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            cb(dx < 0 ? 1 : -1);
          }
        }, { passive: true });
      }

      // ---------- Event wiring ----------
      prevBtn.addEventListener('click', function () { step(-1); });
      nextBtn.addEventListener('click', function () { step(1); });
      openBtn.addEventListener('click', openLightbox);

      lbPrev.addEventListener('click', function () { step(-1); });
      lbNext.addEventListener('click', function () { step(1); });

      // Click the dark backdrop or the × button to close
      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox || e.target.closest('[data-close]')) closeLightbox();
      });

      // Keyboard: arrows on the focused gallery, arrows and Escape in the lightbox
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

      // Swipe on the notebook photo and inside the lightbox
      onSwipe(stage, step);
      onSwipe(lbFigure, step);

      // Preload every photo so arrow navigation feels instant
      PHOTOS.forEach(function (p) {
        var img = new Image();
        img.src = p.src;
      });

      render();
    })();

    // ==========================================================
    // 2. SPIRAL RINGS: generate the binding rings down the spine
    // ==========================================================
    (function () {
      var spine = document.getElementById('spine');
      for (var i = 0; i < 16; i++) {
        var ring = document.createElement('span');
        ring.className = 'ring';
        spine.appendChild(ring);
      }
    })();

    // ==========================================================
    // 3. FOOTER YEAR
    // ==========================================================
    document.getElementById('year').textContent = new Date().getFullYear();

    // ==========================================================
    // 4. THEME TOGGLE: switches between dark and light and remembers the choice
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
    // 5. PIXEL ART: draws the small pixel shape in the hero.
    //    1 = pink pixel, 0 = empty. Edit the rows to draw your own.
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
      var size = 14;   // size of each pixel block
      var gap = 3;     // space between pixels for a dotted look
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
  </script>
</body>
</html>
