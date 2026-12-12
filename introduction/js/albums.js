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


})();
