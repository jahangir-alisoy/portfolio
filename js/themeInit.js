(function () {
  var stored = null;

  try {
    stored = localStorage.getItem('theme');
  } catch (error) {
    stored = null;
  }

  var prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  var theme = stored === 'light' || stored === 'dark' ? stored : (prefersLight ? 'light' : 'dark');

  document.documentElement.dataset.theme = theme;
})();
