(function () {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var scrollBehavior = reduceMotion ? 'auto' : 'smooth';
    var swipeDistance = 50;

    function toArray(list) {
        return Array.prototype.slice.call(list);
    }

    function clamp(index, total) {
        return Math.max(0, Math.min(total - 1, index));
    }

    function wrap(index, total) {
        return (index + total) % total;
    }

    function pad(value) {
        return value < 10 ? '0' + value : String(value);
    }

    function formatPosition(index, total) {
        return pad(index + 1) + ' / ' + pad(total);
    }

    function readPhoto(slide) {
        var image = slide.querySelector('img');
        var caption = slide.querySelector('figcaption');
        return {
            src: image.src,
            full: image.dataset.full || image.src,
            alt: image.alt,
            caption: caption ? caption.textContent.trim() : ''
        };
    }

    function createImage(photo, className) {
        var image = document.createElement('img');
        image.className = className;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.src = photo.src;
        return image;
    }

    function addBackdrop(slide, photo) {
        var backdrop = createImage(photo, 'showcase__backdrop');
        backdrop.setAttribute('aria-hidden', 'true');
        slide.insertBefore(backdrop, slide.firstChild);
    }

    function createThumbs(container, photos, onSelect) {
        return photos.map(function (photo, index) {
            var thumb = document.createElement('button');
            thumb.type = 'button';
            thumb.className = 'showcase__thumb';
            thumb.setAttribute('aria-label', 'Show photo ' + (index + 1));
            thumb.appendChild(createImage(photo, 'showcase__thumb-image'));
            thumb.addEventListener('click', function () { onSelect(index); });
            container.appendChild(thumb);
            return thumb;
        });
    }

    function centerThumb(container, thumb) {
        var left = thumb.offsetLeft - (container.clientWidth - thumb.offsetWidth) / 2;
        container.scrollTo({ left: left, behavior: scrollBehavior });
    }

    function bindKeys(element, actions) {
        element.addEventListener('keydown', function (event) {
            var action = actions[event.key];
            if (!action) return;
            event.preventDefault();
            action();
        });
    }

    function onSwipe(element, handler) {
        var startX = null;

        element.addEventListener('touchstart', function (event) {
            startX = event.changedTouches[0].clientX;
        }, { passive: true });

        element.addEventListener('touchend', function (event) {
            if (startX === null) return;
            var distance = event.changedTouches[0].clientX - startX;
            startX = null;
            if (Math.abs(distance) >= swipeDistance) handler(distance < 0 ? 1 : -1);
        }, { passive: true });
    }

    function createLightbox(dialog, photos, onClose) {
        var figure = dialog.querySelector('.lightbox__figure');
        var image = document.createElement('img');
        var caption = dialog.querySelector('.lightbox__caption');
        var counter = dialog.querySelector('.lightbox__counter');
        var prevButton = dialog.querySelector('.lightbox__nav--prev');
        var nextButton = dialog.querySelector('.lightbox__nav--next');
        var closeButton = dialog.querySelector('.lightbox__close');
        var index = 0;

        function show(target) {
            var photo = photos[target];
            index = target;
            image.src = photo.full;
            image.alt = photo.alt;
            caption.textContent = photo.caption;
            caption.hidden = !photo.caption;
            counter.textContent = formatPosition(index, photos.length);
            if (!reduceMotion) image.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
        }

        function step(direction) {
            show(wrap(index + direction, photos.length));
        }

        function showPrevious() {
            step(-1);
        }

        function showNext() {
            step(1);
        }

        image.className = 'lightbox__image';
        figure.insertBefore(image, caption);

        prevButton.addEventListener('click', showPrevious);
        nextButton.addEventListener('click', showNext);
        closeButton.addEventListener('click', function () { dialog.close(); });

        dialog.addEventListener('click', function (event) {
            if (event.target === dialog) dialog.close();
        });

        dialog.addEventListener('close', function () { onClose(index); });

        bindKeys(dialog, { ArrowLeft: showPrevious, ArrowRight: showNext });
        onSwipe(dialog, step);

        return {
            open: function (target) {
                show(clamp(target, photos.length));
                dialog.showModal();
            }
        };
    }

    function initShowcase(root) {
        var track = root.querySelector('.showcase__track');
        var slides = toArray(root.querySelectorAll('.showcase__slide'));
        if (!track || slides.length === 0) return;

        var prevButton = root.querySelector('.showcase__nav--prev');
        var nextButton = root.querySelector('.showcase__nav--next');
        var expandButton = root.querySelector('.showcase__expand');
        var caption = root.querySelector('.showcase__caption');
        var counter = root.querySelector('.showcase__counter');
        var thumbsContainer = root.querySelector('.showcase__thumbs');
        var photos = slides.map(readPhoto);
        var thumbs = photos.length > 1 ? createThumbs(thumbsContainer, photos, goTo) : [];
        var lightbox = createLightbox(root.querySelector('.lightbox'), photos, jumpTo);
        var activeIndex = -1;
        var ticking = false;

        function scrollToIndex(index, behavior) {
            track.scrollTo({ left: clamp(index, photos.length) * track.clientWidth, behavior: behavior });
        }

        function goTo(index) {
            scrollToIndex(index, scrollBehavior);
        }

        function jumpTo(index) {
            scrollToIndex(index, 'auto');
        }

        function showPrevious() {
            goTo(wrap(activeIndex - 1, photos.length));
        }

        function showNext() {
            goTo(wrap(activeIndex + 1, photos.length));
        }

        function openViewer() {
            lightbox.open(activeIndex);
        }

        function currentIndex() {
            return clamp(Math.round(track.scrollLeft / track.clientWidth), photos.length);
        }

        function render(index) {
            if (index === activeIndex) return;
            activeIndex = index;
            caption.textContent = photos[index].caption;
            counter.textContent = formatPosition(index, photos.length);
            thumbs.forEach(function (thumb, i) { thumb.setAttribute('aria-current', String(i === index)); });
            if (thumbs[index]) centerThumb(thumbsContainer, thumbs[index]);
        }

        slides.forEach(function (slide, index) {
            addBackdrop(slide, photos[index]);
            slide.addEventListener('click', function () { lightbox.open(index); });
        });

        prevButton.addEventListener('click', showPrevious);
        nextButton.addEventListener('click', showNext);
        expandButton.addEventListener('click', openViewer);
        bindKeys(track, { ArrowLeft: showPrevious, ArrowRight: showNext, Enter: openViewer });

        track.addEventListener('scroll', function () {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(function () {
                render(currentIndex());
                ticking = false;
            });
        }, { passive: true });

        root.classList.toggle('showcase--single', photos.length === 1);
        render(0);
    }

    toArray(document.querySelectorAll('[data-showcase]')).forEach(initShowcase);
})();