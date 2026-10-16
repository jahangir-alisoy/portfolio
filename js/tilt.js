(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var defaultMaxTilt = 6;
  var tiltProperties = ['--tilt-x', '--tilt-y', '--glare-x', '--glare-y'];

  function clamp(value) {
    return Math.min(Math.max(value, 0), 1);
  }

  function bind(element) {
    var maxTilt = Number(element.dataset.tilt) || defaultMaxTilt;

    element.addEventListener('pointermove', function (event) {
      var bounds = element.getBoundingClientRect();
      var x = clamp((event.clientX - bounds.left) / bounds.width);
      var y = clamp((event.clientY - bounds.top) / bounds.height);
      element.style.setProperty('--tilt-x', ((0.5 - y) * maxTilt).toFixed(2) + 'deg');
      element.style.setProperty('--tilt-y', ((x - 0.5) * maxTilt).toFixed(2) + 'deg');
      element.style.setProperty('--glare-x', (x * 100).toFixed(1) + '%');
      element.style.setProperty('--glare-y', (y * 100).toFixed(1) + '%');
    });

    element.addEventListener('pointerleave', function () {
      tiltProperties.forEach(function (name) {
        element.style.removeProperty(name);
      });
    });
  }

  Array.prototype.slice.call(document.querySelectorAll('[data-tilt]')).forEach(bind);
})();
