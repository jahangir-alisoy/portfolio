(function () {
  var card = document.getElementById('heroTilt');
  if (!card) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  var maxTiltDegrees = 5;

  card.addEventListener('mousemove', function (event) {
    var rect = card.getBoundingClientRect();
    var relativeX = (event.clientX - rect.left) / rect.width - 0.5;
    var relativeY = (event.clientY - rect.top) / rect.height - 0.5;
    var rotateX = -relativeY * maxTiltDegrees;
    var rotateY = relativeX * maxTiltDegrees;
    card.style.transform = 'rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg)';
  });

  card.addEventListener('mouseleave', function () {
    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
})();
