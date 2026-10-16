(function () {
  var nav = document.getElementById('primaryNav');
  var indicator = document.getElementById('navIndicator');
  if (!nav) return;

  var links = Array.prototype.slice.call(nav.querySelectorAll('a[data-target]'));
  var sections = links.map(function (link) {
    return document.getElementById(link.dataset.target);
  });

  function moveIndicator(link) {
    if (!indicator || !link) return;
    indicator.style.width = link.offsetWidth + 'px';
    indicator.style.transform = 'translateX(' + link.offsetLeft + 'px)';
  }

  function setActive(link) {
    links.forEach(function (l) { l.classList.remove('is-active'); });
    link.classList.add('is-active');
    moveIndicator(link);
  }

  links.forEach(function (link) {
    link.addEventListener('click', function (event) {
      var target = document.getElementById(link.dataset.target);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var index = sections.indexOf(entry.target);
        if (index !== -1) setActive(links[index]);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (section) {
      if (section) observer.observe(section);
    });
  }

  function refreshIndicator() {
    var active = nav.querySelector('a.is-active');
    if (active) moveIndicator(active);
  }

  window.addEventListener('resize', refreshIndicator);
  if (document.fonts) document.fonts.ready.then(refreshIndicator);

  setActive(links[0]);
})();
