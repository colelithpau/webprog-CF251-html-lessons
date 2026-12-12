/* ==========================================================
   SOUNDTRACK.JS
   YouTube album players. Pick a cover to load its player.
   Replace each PASTE_ID with a YouTube playlist ID (list=...)
   or video ID (v=...). Use "playlist" for full albums.
   ========================================================== */
(function () {
  'use strict';

  var ALBUMS = [
    { title: 'Get In The Zone', artist: 'SB19', cover: 'images/albums/get-in-the-zone.jpg', type: 'playlist', id: 'PASTE_ID' },
    { title: 'Pagsibol', artist: 'SB19', cover: 'images/albums/pagsibol.jpg', type: 'playlist', id: 'PASTE_ID' },
    { title: 'Pagtatag!', artist: 'SB19', cover: 'images/albums/pagtatag.jpg', type: 'playlist', id: 'PASTE_ID' },
    { title: 'Simula at Wakas', artist: 'SB19', cover: 'images/albums/simula-at-wakas.jpg', type: 'playlist', id: 'PASTE_ID' },
    { title: 'Icon', artist: 'Brent Faiyaz', cover: 'images/albums/icon.jpg', type: 'playlist', id: 'PASTE_ID' },
    { title: 'CASE STUDY 01', artist: 'Brent Faiyaz', cover: 'images/albums/case-study-01.jpg', type: 'playlist', id: 'PASTE_ID' },
    { title: 'Freudian', artist: 'Daniel Caesar', cover: 'images/albums/freudian.jpg', type: 'playlist', id: 'PASTE_ID' },
    { title: 'Immunity', artist: 'Clairo', cover: 'images/albums/immunity.jpg', type: 'playlist', id: 'PASTE_ID' },
    { title: 'Sling', artist: 'Clairo', cover: 'images/albums/sling.jpg', type: 'playlist', id: 'PASTE_ID' },
    { title: 'Charm', artist: 'Clairo', cover: 'images/albums/charm.jpg', type: 'playlist', id: 'PASTE_ID' }
  ];

  var grid = document.getElementById('sxGrid');
  var frame = document.getElementById('sxFrame');
  var empty = document.getElementById('sxEmpty');
  if (!grid || !frame) return;

  function isReady(album) {
    return !!album.id && album.id.indexOf('PASTE') !== 0;
  }

  function embedUrl(album) {
    var base = 'https://www.youtube-nocookie.com/embed/';
    return album.type === 'playlist'
      ? base + 'videoseries?list=' + album.id
      : base + album.id;
  }

  function select(index) {
    var album = ALBUMS[index];
    var ready = isReady(album);

    if (ready) {
      frame.src = embedUrl(album);
    } else {
      frame.removeAttribute('src');
    }
    frame.hidden = !ready;
    empty.hidden = ready;
    empty.textContent = 'Add the YouTube ID for "' + album.title + '" in js/soundtrack.js to load its player.';

    Array.prototype.forEach.call(grid.children, function (card, i) {
      card.classList.toggle('is-on', i === index);
      card.setAttribute('aria-pressed', i === index ? 'true' : 'false');
    });
  }

  ALBUMS.forEach(function (album, i) {
    var card = document.createElement('button');
    card.type = 'button';
    card.className = 'sx-card';
    card.innerHTML =
      '<img src="' + album.cover + '" alt="' + album.title + ' cover" loading="lazy" />' +
      '<div class="sx-card-body"><p class="sx-card-title"></p><p class="sx-card-sub"></p></div>';
    card.querySelector('.sx-card-title').textContent = album.title;
    card.querySelector('.sx-card-sub').textContent = album.artist;
    card.addEventListener('click', function () { select(i); });
    grid.appendChild(card);
  });

  select(0);
})();
