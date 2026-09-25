(function () {
  var msNodes = Array.prototype.slice.call(document.querySelectorAll('.js-ms'));
  var rpsNode = document.getElementById('jsRps');
  var bootTimeNode = document.getElementById('jsBootTime');
  if (!msNodes.length && !rpsNode && !bootTimeNode) return;

  if (bootTimeNode) {
    bootTimeNode.textContent = (2.1 + Math.random() * 1.3).toFixed(3);
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function jitter(base) {
    var delta = Math.round(base * 0.35 * (Math.random() - 0.5) * 2);
    return Math.max(1, base + delta);
  }

  setInterval(function () {
    msNodes.forEach(function (node) {
      node.textContent = jitter(Number(node.dataset.base));
    });
    if (rpsNode) {
      rpsNode.textContent = (1.1 + Math.random() * 0.3).toFixed(1) + 'k';
    }
  }, 2200);
})();
