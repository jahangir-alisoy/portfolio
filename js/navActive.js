(function () {
  var nav = document.getElementById('primaryNav');
  var indicator = document.getElementById('navIndicator');
  if (!nav) return;

  var dragThreshold = 4;
  var settleDelay = 400;
  var scrollIdle = 150;
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[data-target]'));
  var sections = links.map(function (link) {
    return document.getElementById(link.dataset.target);
  });
  var gesture = null;
  var suppressClick = false;
  var pending = null;
  var settleTimer = null;

  function place(left, width) {
    indicator.style.width = width + 'px';
    indicator.style.setProperty('--lens-x', left + 'px');
  }

  function moveIndicator(link) {
    if (!indicator || !link) return;
    place(link.offsetLeft, link.offsetWidth);
  }

  function setActive(link) {
    links.forEach(function (l) { l.classList.remove('is-active'); });
    link.classList.add('is-active');
    if (!gesture || !gesture.dragging) moveIndicator(link);
  }

  function lensVisible() {
    return indicator && indicator.offsetParent !== null;
  }

  function linkAt(clientX) {
    var nearest = links[0];
    var nearestDistance = Infinity;
    links.forEach(function (link) {
      var rect = link.getBoundingClientRect();
      var distance = clientX < rect.left ? rect.left - clientX : clientX > rect.right ? clientX - rect.right : 0;
      if (distance < nearestDistance) {
        nearest = link;
        nearestDistance = distance;
      }
    });
    return nearest;
  }

  function follow(clientX) {
    var link = linkAt(clientX);
    var width = link.offsetWidth;
    var origin = nav.getBoundingClientRect().left + nav.clientLeft;
    var first = links[0];
    var last = links[links.length - 1];
    var left = Math.min(Math.max(clientX - origin - width / 2, first.offsetLeft), last.offsetLeft + last.offsetWidth - width);
    place(left, width);
    links.forEach(function (l) { l.classList.toggle('is-under-lens', l === link); });
  }

  function settle() {
    pending = null;
  }

  function holdFor(delay) {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(settle, delay);
  }

  function go(link) {
    var target = document.getElementById(link.dataset.target);
    if (!target) return;
    pending = link;
    holdFor(settleDelay);
    setActive(link);
    target.scrollIntoView({ behavior: 'smooth' });
  }

  function endDrag(event, commit) {
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    var dragging = gesture.dragging;
    gesture = null;
    if (!dragging) return;
    if (nav.hasPointerCapture(event.pointerId)) nav.releasePointerCapture(event.pointerId);
    nav.classList.remove('is-dragging');
    links.forEach(function (l) { l.classList.remove('is-under-lens'); });
    if (!commit) {
      moveIndicator(nav.querySelector('a.is-active'));
      return;
    }
    suppressClick = true;
    go(linkAt(event.clientX));
  }

  links.forEach(function (link) {
    link.draggable = false;
    link.addEventListener('click', function (event) {
      event.preventDefault();
      if (suppressClick && event.detail > 0) {
        suppressClick = false;
        return;
      }
      go(link);
    });
  });

  nav.addEventListener('pointerdown', function (event) {
    suppressClick = false;
    if (event.button !== 0 || !event.isPrimary || !lensVisible()) return;
    gesture = { pointerId: event.pointerId, startX: event.clientX, dragging: false };
  });

  nav.addEventListener('pointermove', function (event) {
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    if (!gesture.dragging) {
      if (Math.abs(event.clientX - gesture.startX) < dragThreshold) return;
      gesture.dragging = true;
      nav.setPointerCapture(event.pointerId);
      nav.classList.add('is-dragging');
    }
    follow(event.clientX);
  });

  nav.addEventListener('pointerup', function (event) { endDrag(event, true); });
  nav.addEventListener('pointercancel', function (event) { endDrag(event, false); });
  nav.addEventListener('lostpointercapture', function (event) {
    if (event.target === nav) endDrag(event, false);
  });

  window.addEventListener('scroll', function () {
    if (pending) holdFor(scrollIdle);
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      if (pending) return;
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
    if (active && (!gesture || !gesture.dragging)) moveIndicator(active);
  }

  window.addEventListener('resize', refreshIndicator);
  if (document.fonts) document.fonts.ready.then(refreshIndicator);

  setActive(links[0]);
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () { nav.classList.add('is-ready'); });
  });
})();
