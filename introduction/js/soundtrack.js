/* SOUNDTRACK.JS */
(function () {
  'use strict';

  var ALBUMS = [
    { title: 'Get In The Zone', artist: 'SB19', cover: 'introduction/images/albums/get-in-the-zone.png', type: 'playlist', id: 'https://youtube.com/playlist?list=PLIoNzCe1T28zdNMC3jxOehD4R2Lr4l4jy&si=p_OOvnFnNcRFMqMh' },
    { title: 'Pagsibol', artist: 'SB19', cover: 'introduction/images/albums/pagsibol.png', type: 'playlist', id: 'https://youtube.com/playlist?list=PLcpY2CfZkOCmBBgasJYECIrjDwTyFqCXn&si=OXEd5z-d3MACHIOu' },
    { title: 'Pagtatag!', artist: 'SB19', cover: 'introduction/images/albums/pagtatag.png', type: 'playlist', id: 'https://youtube.com/playlist?list=PLxPlPn89QnKKuMCMX4AL47P6TgJQ8Tl3a&si=SP2dH3DniKicfVG3' },
    { title: 'Simula at Wakas', artist: 'SB19', cover: 'introduction/images/albums/simula at wakas.png', type: 'playlist', id: 'https://youtube.com/playlist?list=PLATwCcQLoywwheYrHx6hRTMX9OpFLYL2O&si=LR5L9iyZNAMJjTrA' },
    { title: 'Icon', artist: 'Brent Faiyaz', cover: 'introduction/images/albums/icon.png', type: 'playlist', id: 'https://youtu.be/La0fFFPu6wQ' },
    { title: 'CASE STUDY 01', artist: 'Brent Faiyaz', cover: 'introduction/images/albums/wasteland.png', type: 'playlist', id: 'https://youtube.com/playlist?list=PLuy3zhKYot9gXv8_2HeXL6hxfMKAuTngL&si=41FYwDY3zGV56RpI' },
    { title: 'Freudian', artist: 'Daniel Caesar', cover: 'introduction/images/albums/freudian.png', type: 'playlist', id: 'https://youtube.com/playlist?list=PLh5u0Y_Am68UkyV6gU35apQF_JmcIgBNU&si=zfsUjq2vhRJGMoXo' },
    { title: 'Immunity', artist: 'Clairo', cover: 'introduction/images/albums/immunity.png', type: 'playlist', id: 'https://youtube.com/playlist?list=PLfHX4l760W5cTGfvR8VI9g3sGvwVBTFUD&si=UQ8E0jb1Rt_6OYrn },
    { title: 'Sling', artist: 'Clairo', cover: 'introduction/images/albums/sling.png', type: 'playlist', id: 'https://youtube.com/playlist?list=OLAK5uy_kgqE2GGXIqHGjiUEcTb5a67yBBfiBmSvo&si=41tqnPlkb4gcY0dd' },
    { title: 'Charm', artist: 'Clairo', cover: 'introduction/images/albums/charm.png', type: 'playlist', id: 'https://youtube.com/playlist?list=PLfHX4l760W5eTDrVWEVR_1_eD_y57gEWB&si=kSIhgqoEHXoGPwl0' }
  ];

function isReady(album) {
    return !!album.id && album.id.indexOf('PASTE') !== 0;
  }

  function embedUrl(album) {
    var base = 'https://www.youtube-nocookie.com/embed/';
    return album.type === 'playlist'
      ? base + 'videoseries?list=' + album.id
      : base + album.id;
  }

  function init() {
    var grid = document.getElementById('sxGrid');
    var frame = document.getElementById('sxFrame');
    var empty = document.getElementById('sxEmpty');

    if (!grid || !frame || !empty) {
      console.warn('soundtrack.js: missing #sxGrid, #sxFrame or #sxEmpty in index.html');
      return;
    }

    // Shows a message and a YouTube search link when an album has no ID yet
    function showMessage(album) {
      empty.textContent = '';
      var text = document.createTextNode('Add the YouTube ID for "' + album.title + '" in js/soundtrack.js, or ');
      var link = document.createElement('a');
      link.href = 'https://www.youtube.com/results?search_query=' +
        encodeURIComponent(album.title + ' ' + album.artist + ' full album');
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'search it on YouTube';
      empty.append(text, link, '.');
    }

    function select(index) {
      var album = ALBUMS[index];
      var ready = isReady(album);

      if (ready) {
        frame.src = embedUrl(album);
        frame.hidden = false;
        empty.hidden = true;
      } else {
        frame.removeAttribute('src');
        frame.hidden = true;
        empty.hidden = false;
        showMessage(album);
      }

      Array.prototype.forEach.call(grid.children, function (card, i) {
        card.classList.toggle('is-on', i === index);
        card.setAttribute('aria-pressed', i === index ? 'true' : 'false');
      });
    }

    ALBUMS.forEach(function (album, i) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'sx-card';

      var img = document.createElement('img');
      img.src = album.cover;
      img.alt = album.title + ' cover';
      img.loading = 'lazy';
      img.onerror = function () { img.style.background = '#1c2540'; };

      var body = document.createElement('div');
      body.className = 'sx-card-body';
      var t = document.createElement('p');
      t.className = 'sx-card-title';
      t.textContent = album.title;
      var s = document.createElement('p');
      s.className = 'sx-card-sub';
      s.textContent = album.artist;
      body.append(t, s);

      card.append(img, body);
      card.addEventListener('click', function () { select(i); });
      grid.appendChild(card);
    });

    select(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
