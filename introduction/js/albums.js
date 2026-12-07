// ==========================================================
// ALBUM DATA
// - Named songs are filled in. For the rest, use the "slots" helper,
//   which creates numbered placeholders. Replace them with real
//   titles, or write the array out in full, e.g.
//   tracks: ['Track One', 'Track Two', ...]
// - cover: replace the placeholder URL with the album art (for example "images/icon.jpg")
// ==========================================================
var ARTISTS = {
  sb19:   'SB19',
  brent:  'Brent Faiyaz',
  caesar: 'Daniel Caesar',
  clairo: 'Clairo'
};

// Creates numbered placeholder track names: "Track 1", "Track 2", ...
function slots(n, named) {
  named = named || [];
  var list = [];
  for (var i = 0; i < n; i++) {
    list.push(named[i] || ('Track ' + (i + 1)));
  }
  return list;
}

var ALBUMS = [
  // ---------- SB19 ----------
  { artist: 'sb19', title: 'Get In The Zone', year: '2020 · Debut studio album',
    cover: 'https://placehold.co/400x400/f2a7bd/2b1a24?text=Get+In+The+Zone',
    tracks: slots(9) },
  { artist: 'sb19', title: 'Pagsibol', year: '2021 · EP · written by Pablo',
    cover: 'https://placehold.co/400x400/ffb4a2/2b1a24?text=Pagsibol',
    tracks: slots(4, ['What?', 'Mapa', 'Bazinga']) },
  { artist: 'sb19', title: 'Pagtatag!', year: '2023 · EP',
    cover: 'https://placehold.co/400x400/bfe6d3/2b1a24?text=Pagtatag',
    tracks: slots(4, ['GENTO']) },
  { artist: 'sb19', title: 'Simula at Wakas', year: 'April 2025 · EP',
    cover: 'https://placehold.co/400x400/d9c6f0/2b1a24?text=Simula+at+Wakas',
    tracks: slots(5) },
  { artist: 'sb19', title: 'Wakas at Simula', year: 'March 2026 · Full-length album',
    cover: 'https://placehold.co/400x400/9fd0e8/2b1a24?text=Wakas+at+Simula',
    tracks: slots(24) },

  // ---------- Brent Faiyaz ----------
  { artist: 'brent', title: 'Icon', year: 'Album',
    cover: 'https://placehold.co/400x400/b9a2d8/2b1a24?text=Icon',
    tracks: slots(12) },
  { artist: 'brent', title: 'CASE STUDY 01', year: 'Album',
    cover: 'https://placehold.co/400x400/ffe3a3/2b1a24?text=Case+Study+01',
    tracks: slots(12) },

  // ---------- Daniel Caesar ----------
  { artist: 'caesar', title: 'Freudian', year: 'Album',
    cover: 'https://placehold.co/400x400/e58fa6/2b1a24?text=Freudian',
    tracks: slots(14, ['Get You', 'Best Part (feat. H.E.R.)']) },

  // ---------- Clairo ----------
  { artist: 'clairo', title: 'Immunity', year: 'Debut studio album',
    cover: 'https://placehold.co/400x400/a7dcc4/2b1a24?text=Immunity',
    tracks: slots(11, ['Sofia', 'Bags']) },
  { artist: 'clairo', title: 'Sling', year: 'Second studio album',
    cover: 'https://placehold.co/400x400/f6e7a8/2b1a24?text=Sling',
    tracks: slots(10, ['Blouse']) },
  { artist: 'clairo', title: 'Charm', year: '2024 · Third studio album · Clairo Records',
    cover: 'https://placehold.co/400x400/f9c6d6/2b1a24?text=Charm',
    tracks: slots(10, ['Sexy to Someone', 'Nomad', 'Juna']) }
];

(function () {
  var grid = document.getElementById('alGrid');
  var chips = document.querySelectorAll('.al-chip');
  var dialog = document.getElementById('alDialog');
  var closeBtn = document.getElementById('alClose');
  var detailCover = document.getElementById('alDetailCover');
  var detailArtist = document.getElementById('alDetailArtist');
  var detailTitle = document.getElementById('alDialogTitle');
  var detailMeta = document.getElementById('alDetailMeta');
  var trackList = document.getElementById('alTracks');

  var activeFilter = 'all';
  var playingLi = null;

  // ---------- Floating motion ----------
  // Each card gets its own slow loop: a sideways and up-down drift
  // plus a slight tilt. Limits are kept small so neighboring covers
  // never overlap.
  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var motion = [];
  var last = performance.now();

  function makeMotion(el) {
    return {
      el: el,
      t: Math.random() * 100,            // random start, so cards aren't in sync
      sx: .6 + Math.random() * .5,       // horizontal speed
      sy: .5 + Math.random() * .5,       // vertical speed
      ax: 5 + Math.random() * 5,         // horizontal range in px
      ay: 4 + Math.random() * 4,         // vertical range in px
      rot: (Math.random() - .5) * 3,     // max tilt in degrees
      paused: false
    };
  }

  function frame(ts) {
    var dt = Math.min(ts - last, 50) / 1000;   // seconds since last frame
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

  // Build one card per album, shown or hidden by the filter
  function renderGrid() {
    grid.innerHTML = '';
    motion = [];

    ALBUMS.forEach(function (album, index) {
      if (activeFilter !== 'all' && album.artist !== activeFilter) return;

      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'al-card';
      card.dataset.index = index;
      card.innerHTML =
        '<img src="' + album.cover + '" alt="' + album.title + ' cover" loading="lazy" />' +
        '<div class="al-card-body">' +
          '<p class="al-card-title"></p>' +
          '<p class="al-card-sub"></p>' +
        '</div>';
      card.querySelector('.al-card-title').textContent = album.title;
      card.querySelector('.al-card-sub').textContent =
        ARTISTS[album.artist] + ' · ' + album.tracks.length + ' tracks';
      grid.appendChild(card);

      if (!reduceMotion) {
        var m = makeMotion(card);
        motion.push(m);

        // Hovering stops this card and highlights it
        card.addEventListener('pointerenter', function () {
          m.paused = true;
          card.classList.add('is-hover');
        });
        card.addEventListener('pointerleave', function () {
          m.paused = false;
          card.classList.remove('is-hover');
        });
        card.addEventListener('focus', function () {
          m.paused = true;
          card.classList.add('is-hover');
        });
        card.addEventListener('blur', function () {
          m.paused = false;
          card.classList.remove('is-hover');
        });
      }
    });
  }

  // Fill and open the dialog for one album
  function openAlbum(album) {
    detailCover.src = album.cover;
    detailCover.alt = album.title + ' cover';
    detailArtist.textContent = ARTISTS[album.artist];
    detailTitle.textContent = album.title;
    detailMeta.textContent = album.year + ' · ' + album.tracks.length + ' tracks';

    trackList.innerHTML = '';
    album.tracks.forEach(function (name) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      // Opens a search for the track. Swap in direct links if you have them.
      a.href = 'https://open.spotify.com/search/' + encodeURIComponent(name + ' ' + ARTISTS[album.artist]);
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = name;
      li.appendChild(a);
      trackList.appendChild(li);
    });

    dialog.showModal();
  }

  // Highlight a track when it is clicked
  trackList.addEventListener('click', function (e) {
    var li = e.target.closest('li');
    if (!li) return;
    if (playingLi) playingLi.classList.remove('is-playing');
    li.classList.add('is-playing');
    playingLi = li;
  });

  // Filter chips
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      activeFilter = chip.dataset.artist;
      chips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
      renderGrid();
    });
  });

  // Open a card
  grid.addEventListener('click', function (e) {
    var card = e.target.closest('.al-card');
    if (!card) return;
    openAlbum(ALBUMS[+card.dataset.index]);
  });

  // Close button, and click on the backdrop
  closeBtn.addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) dialog.close();
  });

  // Clear the highlighted track when the dialog closes
  dialog.addEventListener('close', function () {
    if (playingLi) playingLi.classList.remove('is-playing');
    playingLi = null;
  });

  renderGrid();
  if (!reduceMotion) requestAnimationFrame(frame);
})();
