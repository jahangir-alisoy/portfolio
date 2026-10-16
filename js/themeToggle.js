(function () {
  var root = document.documentElement;
  var button = document.getElementById('themeToggle');
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');
  var systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var storageKey = 'theme';
  var themingDuration = 400;
  var themingTimer = null;

  function currentTheme() {
    return root.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function oppositeOf(theme) {
    return theme === 'light' ? 'dark' : 'light';
  }

  function readStoredTheme() {
    try {
      return localStorage.getItem(storageKey);
    } catch (error) {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      localStorage.setItem(storageKey, theme);
    } catch (error) {
      return;
    }
  }

  function syncControls() {
    var theme = currentTheme();
    if (button) button.setAttribute('aria-label', 'Switch to ' + oppositeOf(theme) + ' theme');
    if (themeColorMeta) themeColorMeta.setAttribute('content', getComputedStyle(root).getPropertyValue('--color-bg').trim());
  }

  function smoothTransition() {
    if (reduceMotion) return;
    root.classList.add('is-theming');
    window.clearTimeout(themingTimer);
    themingTimer = window.setTimeout(function () {
      root.classList.remove('is-theming');
    }, themingDuration);
  }

  function applyTheme(theme) {
    smoothTransition();
    root.dataset.theme = theme;
    syncControls();
  }

  if (button) {
    button.addEventListener('click', function () {
      var next = oppositeOf(currentTheme());
      storeTheme(next);
      applyTheme(next);
    });
  }

  systemPrefersLight.addEventListener('change', function (event) {
    if (readStoredTheme()) return;
    applyTheme(event.matches ? 'light' : 'dark');
  });

  syncControls();
})();
