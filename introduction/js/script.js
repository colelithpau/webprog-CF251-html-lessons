(function () {
      var saved = null;
      try { saved = localStorage.getItem('theme'); } catch (e) {}
      document.documentElement.setAttribute('data-theme', saved || 'dark');
    })();
