/* ==========================================================
   ALBUMS.JS
   Album browser: filters, floating cards, and tracklist dialog.
   Edit ALBUMS to change the music shown.
   ========================================================== */
(function () {
  'use strict';

  var ARTISTS = {
    sb19: 'SB19',
    brent: 'Brent Faiyaz',
    caesar: 'Daniel Caesar',
    clairo: 'Clairo'
  };

  // Numbered placeholder tracks, with named songs filled in first
  function slots(n, named) {
    named = named || [];
    var out = [];
    for (var i = 0; i < n; i++) out.push(named[i] || ('Track ' + (i + 1)));
    return out;
  }

  var ALBUMS = [
    { artist: 'sb19', title: 'Get In The Zone', year: '2020 · Debut studio album',
      cover: 'https://placehold.co/400x400/f2a7bd/2b1a24?text=Get+In+The+Zone', tracks: slots(9) },
    { artist: 'sb19', title: 'Pagsibol', year: '2021 · EP · written by Pablo',
      cover: 'https://placehold.co/400x400/ffb4a2/2b1a24?text=Pagsibol', tracks: slots(4, ['What?', 'Mapa', 'Bazinga']) },
    { artist: 'sb19', title: 'Pagtatag!', year: '2023 · EP',
      cover: 'https://placehold.co/400x400/bfe6d3/2b1a24?text=Pagtatag', tracks: slots(4, ['GENTO']) },
    { artist: 'sb19', title: 'Simula at Wakas', year: 'April 2025 · EP',
      cover: 'https://placehold.co/400x400/d9c6f0/2b1a24?text=Simula+at+Wakas', tracks: slots(5) },
    { artist: 'sb19', title: 'Wakas at Simula', year: 'March 2026 · Full-length album',
      cover: 'https://placehold.co/400x400/9fd0e8/2b1a24?text=Wakas+at+Simula', tracks: slots(24) },

    { artist: 'brent', title: 'Icon', year: 'Album',
      cover: 'https://placehold.co/400x400/b9a2d8/2b1a24?text=Icon', tracks: slots(12) },
    { artist: 'brent', title: 'CASE STUDY 01', year: 'Album',
      cover: 'https://placehold.co/400x400/ffe3a3/2b1a24?text=Case+Study+01', tracks: slots(12) },

    { artist: 'caesar', title: 'Freudian', year: 'Album',
      cover: 'https://placehold.co/400x400/e58fa6/2b1a24?text=Freudian',
      tracks: slots(14, ['Get You', 'Best Part (feat. H.E.R.)', 'Hold Me Down', 'Neu Roses', 'Loose', 'We Find Love', 'Blessed', 'Transoform', 'Freudian']) },

    { artist: 'clairo', title: 'Immunity', year: 'Debut studio album',
      cover: 'https://placehold.co/400x400/a7dcc4/2b1a24?text=Immunity', tracks: slots(11, ['Sofia', 'Bags', 'Closer to you', 'North', 'Softly', 'White Flag', 'Feel Something']) },
    { artist: 'clairo', title: 'Sling', year: 'Second studio album',
      cover: 'https://placehold.co/400x400/f6e7a8/2b1a24?text=Sling', tracks: slots(10, ['Blouse']) },
    { artist: 'clairo', title: 'Charm', year: '2024 · Third studio album · Clairo Records',
      cover: 'https://placehold.co/400x400/f9c6d6/2b1a24?text=Charm',
      tracks: slots(10, ['Sexy to Someone', 'Nomad', 'Juna', 'Second Nature', 'Slow Dance', 'Echo', 'Glory of the Snow']) }
  ];

  var grid = document.getElementById('alGrid');
  var chips = document.querySelectorAll('.al-chip');
  var dialog = document.getElementById('alDialog');
  var closeBtn = document.getElementById('alClose');
  var dCover = document.getElementById('alDetailCover');
  var dArtist = document.getElementById('alDetailArtist');
  var dTitle = document.getElementById('alDialogTitle');
  var dMeta = document.getElementById('alDetailMeta');
  var dTracks = document.getElementById('alTracks');

  if (!grid || !dialog) return;

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var filter = 'all';
  var motion = [];
  var last = performance.now();
  var playingLi = null;

  // Each card drifts on its own slow loop, so the grid never moves in sync
  function makeMotion(el) {
    return {
      el: el,
      t: Math.random() * 100,
      sx: .6 + Math.random() * .5,
      sy: .5 + Math.random() * .5,
      ax: 5 + Math.random() * 5,
      ay: 4 + Math.random() * 4,
      rot: (Math.random() - .5) * 3,
      paused: false
    };
  }

  function frame(ts) {
    var dt = Math.min(ts - last, 50) / 1000;
    last = ts;
    motion.forEach(function (m) {
      if (!m.paused) m.t += dt;
      var x = Math.sin(m.t * m.sx) * m.ax;
      var y = Math.cos(m.t * m.sy) * m.ay;
      var r = Math.sin(m.t * .5) * m.rot;
      m.el.style.transform =
        'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + r.toFixed(2) + 'deg)';
    });
    requestAnimationFrame(frame);
  }

  function renderGrid() {
    grid.innerHTML = '';
    motion = [];

    ALBUMS.forEach(function (album) {
      if (filter !== 'all' && album.artist !== filter) return;

      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'al-card';
      card.innerHTML =
        '<img src="' + album.cover + '" alt="' + album.title + ' cover" loading="lazy" />' +
        '<div class="al-card-body"><p class="al-card-title"></p><p class="al-card-sub"></p></div>';
      card.querySelector('.al-card-title').textContent = album.title;
      card.querySelector('.al-card-sub').textContent =
        ARTISTS[album.artist] + ' · ' + album.tracks.length + ' tracks';
      card.addEventListener('click', function () { openAlbum(album); });
      grid.appendChild(card);

      if (!reduceMotion) {
        var m = makeMotion(card);
        motion.push(m);
        var pause = function () { m.paused = true; card.classList.add('is-hover'); };
        var resume = function () { m.paused = false; card.classList.remove('is-hover'); };
        card.addEventListener('pointerenter', pause);
        card.addEventListener('pointerleave', resume);
        card.addEventListener('focus', pause);
        card.addEventListener('blur', resume);
      }
    });
  }

  function openAlbum(album) {
    dCover.src = album.cover;
    dCover.alt = album.title + ' cover';
    dArtist.textContent = ARTISTS[album.artist];
    dTitle.textContent = album.title;
    dMeta.textContent = album.year + ' · ' + album.tracks.length + ' tracks';

    dTracks.innerHTML = '';
    album.tracks.forEach(function (name) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = 'https://open.spotify.com/search/' + encodeURIComponent(name + ' ' + ARTISTS[album.artist]);
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = name;
      li.appendChild(a);
      dTracks.appendChild(li);
    });

    dialog.showModal();
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      filter = chip.dataset.artist;
      chips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
      renderGrid();
    });
  });

  dTracks.addEventListener('click', function (e) {
    var li = e.target.closest('li');
    if (!li) return;
    if (playingLi) playingLi.classList.remove('is-playing');
    li.classList.add('is-playing');
    playingLi = li;
  });

  closeBtn.addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', function () {
    if (playingLi) playingLi.classList.remove('is-playing');
    playingLi = null;
  });

  renderGrid();
  if (!reduceMotion) requestAnimationFrame(frame);
})();
