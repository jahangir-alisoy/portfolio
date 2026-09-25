(function () {
    var button = document.getElementById('backToTop');
    if (!button) return;

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function onScroll() {
        button.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6);
    }

    button.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
})();