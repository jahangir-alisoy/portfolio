(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var elements = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (reduceMotion || !('IntersectionObserver' in window)) {
    elements.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  var siblingCounts = new Map();
  elements.forEach(function (el) {
    var parent = el.parentElement;
    var count = siblingCounts.get(parent) || 0;
    el.dataset.revealDelay = count * 70;
    siblingCounts.set(parent, count + 1);
  });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      el.style.transitionDelay = (el.dataset.revealDelay || 0) + 'ms';
      el.classList.add('is-visible');
      observer.unobserve(el);
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -10% 0px' });

  elements.forEach(function (el) { observer.observe(el); });
})();
