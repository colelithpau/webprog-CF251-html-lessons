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
