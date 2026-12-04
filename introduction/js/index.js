// Footer year
    document.getElementById('year').textContent = new Date().getFullYear();

    // Theme toggle: switches data-theme and remembers the choice
    (function () {
      var root = document.documentElement;
      var btn = document.getElementById('themeBtn');
      btn.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
      });
    })();

    // Pixel-art heart drawn on the canvas. 1 = pink pixel, 0 = empty.
    // Edit the rows to draw your own design.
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
      var size = 14;            // size of each pixel block
      var gap = 3;              // space between pixels for a "dotted" look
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
