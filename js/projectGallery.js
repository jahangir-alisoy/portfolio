(function () {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var galleries = Array.prototype.slice.call(document.querySelectorAll('.project-gallery'));

    galleries.forEach(function (gallery) {
        var track = gallery.querySelector('.project-gallery__track');
        var slides = Array.prototype.slice.call(gallery.querySelectorAll('.project-gallery__slide'));
        var prevBtn = gallery.querySelector('.project-gallery__nav--prev');
        var nextBtn = gallery.querySelector('.project-gallery__nav--next');
        var dotsContainer = gallery.querySelector('.project-gallery__dots');
        if (!track || slides.length === 0) return;

        if (slides.length === 1) {
            if (prevBtn) prevBtn.remove();
            if (nextBtn) nextBtn.remove();
            if (dotsContainer) dotsContainer.remove();
            return;
        }

        var dots = slides.map(function (slide, index) {
            var dot = document.createElement('button');
            dot.className = 'project-gallery__dot';
            dot.type = 'button';
            dot.setAttribute('aria-label', 'Go to image ' + (index + 1));
            dot.addEventListener('click', function () { goTo(index); });
            dotsContainer.appendChild(dot);
            return dot;
        });

        function setActiveDot(index) {
            dots.forEach(function (dot, i) { dot.classList.toggle('is-active', i === index); });
        }

        function currentIndex() {
            return Math.round(track.scrollLeft / track.clientWidth);
        }

        function goTo(index) {
            var clamped = Math.max(0, Math.min(slides.length - 1, index));
            track.scrollTo({ left: clamped * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
        }

        prevBtn.addEventListener('click', function () { goTo(currentIndex() - 1); });
        nextBtn.addEventListener('click', function () { goTo(currentIndex() + 1); });

        var ticking = false;
        track.addEventListener('scroll', function () {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(function () {
                setActiveDot(currentIndex());
                ticking = false;
            });
        }, { passive: true });

        setActiveDot(0);
    });
})();