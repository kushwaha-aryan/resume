(function () {
    'use strict';

    var root = document.documentElement;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var header = document.getElementById('site-header');
    var progress = document.getElementById('scroll-progress');
    var navToggle = document.getElementById('nav-toggle');
    var mobileNav = document.getElementById('mobile-nav');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav-link]'));
    var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));

    var year = document.getElementById('year');
    if (year) {
        year.textContent = String(new Date().getFullYear());
    }

    /* Header state, scroll progress and active section -------------------- */

    var ticking = false;

    function updateOnScroll() {
        var y = window.scrollY || window.pageYOffset;
        var max = root.scrollHeight - window.innerHeight;

        if (header) {
            header.classList.toggle('is-scrolled', y > 24);
        }

        if (progress) {
            var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
            progress.style.setProperty('--progress', ratio.toFixed(4));
            progress.classList.toggle('is-active', y > 8);
        }

        var threshold = y + (header ? header.offsetHeight : 64) + 72;
        var activeId = null;

        sections.forEach(function (section) {
            if (threshold >= section.offsetTop) {
                activeId = section.id;
            }
        });

        navLinks.forEach(function (link) {
            if (activeId && link.getAttribute('href') === '#' + activeId) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
        });

        ticking = false;
    }

    function requestScrollUpdate() {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateOnScroll);
        }
    }

    window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    window.addEventListener('resize', requestScrollUpdate, { passive: true });
    updateOnScroll();

    /* Mobile navigation --------------------------------------------------- */

    function setMenu(open) {
        if (!navToggle || !mobileNav) {
            return;
        }

        mobileNav.hidden = !open;
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
        document.body.classList.toggle('menu-open', open);

        if (open) {
            var first = mobileNav.querySelector('a');
            if (first) {
                first.focus();
            }
        }
    }

    if (navToggle && mobileNav) {
        navToggle.addEventListener('click', function () {
            var open = navToggle.getAttribute('aria-expanded') !== 'true';
            setMenu(open);
        });

        Array.prototype.slice.call(mobileNav.querySelectorAll('a')).forEach(function (link) {
            link.addEventListener('click', function () {
                setMenu(false);
            });
        });

        document.addEventListener('click', function (event) {
            if (navToggle.getAttribute('aria-expanded') !== 'true') {
                return;
            }
            if (navToggle.contains(event.target) || mobileNav.contains(event.target)) {
                return;
            }
            setMenu(false);
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
                setMenu(false);
                navToggle.focus();
            }
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth >= 900 && navToggle.getAttribute('aria-expanded') === 'true') {
                setMenu(false);
            }
        }, { passive: true });
    }

    /* Reveal on scroll ---------------------------------------------------- */

    var reveals = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

    if (reduced || !('IntersectionObserver' in window)) {
        reveals.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

        reveals.forEach(function (el) { observer.observe(el); });
    }

    /* Subtle schematic parallax on fine pointers only -------------------- */

    var hero = document.querySelector('.hero');
    var parallax = hero && hero.querySelector('[data-parallax]');

    if (parallax && !reduced && window.matchMedia('(pointer: fine)').matches) {
        hero.addEventListener('pointermove', function (event) {
            var rect = hero.getBoundingClientRect();
            var x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            var y = ((event.clientY - rect.top) / rect.height) * 2 - 1;

            parallax.style.setProperty('--tx', Math.max(-1, Math.min(1, x)).toFixed(3));
            parallax.style.setProperty('--ty', Math.max(-1, Math.min(1, y)).toFixed(3));
        }, { passive: true });

        hero.addEventListener('pointerleave', function () {
            parallax.style.setProperty('--tx', '0');
            parallax.style.setProperty('--ty', '0');
        }, { passive: true });
    }
})();
