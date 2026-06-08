(function () {
    'use strict';

    // ── Navbar: transparent -> glassmorphism on scroll ────────
    const navbar = document.getElementById('navbar');

    function handleScroll() {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // ── Hamburger toggle with backdrop ────────────────────────
    const hamburger = document.getElementById('hamburger');
    const navLinks  = document.getElementById('navLinks');
    const navBackdrop = document.getElementById('navBackdrop');

    // Only setup if elements exist
    if (hamburger && navLinks && navBackdrop) {
        // Helper function to close menu
        function closeMenu() {
            hamburger.classList.remove('open');
            navLinks.classList.remove('open');
            navBackdrop.classList.remove('open');
            document.body.style.overflow = '';
            hamburger.setAttribute('aria-expanded', 'false');
        }

        // Toggle menu on hamburger click
        hamburger.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            const isOpen = hamburger.classList.toggle('open');
            navLinks.classList.toggle('open', isOpen);
            navBackdrop.classList.toggle('open', isOpen);
            document.body.style.overflow = isOpen ? 'hidden' : '';
            hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        // Close menu when a link is clicked
        navLinks.querySelectorAll('.nav-link').forEach(function (link) {
            link.addEventListener('click', function () {
                closeMenu();
            });
        });

        // Close menu when backdrop is clicked
        navBackdrop.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            closeMenu();
        });

        // Close menu when Escape key is pressed
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && hamburger.classList.contains('open')) {
                closeMenu();
            }
        });
    }

    // ── Active nav link on scroll (IntersectionObserver) ──────
    const sections = document.querySelectorAll('section[id], footer[id]');
    const navItems  = document.querySelectorAll('.nav-link[href^="#"]');

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                navItems.forEach(function (item) {
                    item.classList.remove('active');
                });
                var target = document.querySelector('.nav-link[href="#' + entry.target.id + '"]');
                if (target) target.classList.add('active');
            }
        });
    }, {
        rootMargin: '-' + getComputedStyle(document.documentElement)
                          .getPropertyValue('--nav-height').trim() + ' 0px -55% 0px',
        threshold: 0
    });

    sections.forEach(function (section) { observer.observe(section); });


    // ── About section: floating image gallery ────────────────
    (function initAboutGallery() {

        var gallery = document.getElementById('aboutGallery');
        if (!gallery) return;

        var images = [
            'img/driver-blue-truck-shirt-cell-brought-goods.jpg',
            'img/man-car-delivering-package-close-up.jpg',
            'img/professional-female-driver-with-van-wagon-car.jpg',
            'img/side-view-man-car-delivering-package.jpg',
            'img/side-view-man-holding-clipboard.jpg',
            'img/side-view-woman-working-as-driver.jpg',
            'img/side-view-woman-working2-as-driver.jpg',
        ];

        // Tracks: [xPercent, direction, widthPx, heightPx, durationS]
        // Left cluster  (0 – 28%)  |  Right cluster (72 – 100%)
        var tracks = [
            [  2, 'up',    108, 136, 48],
            [  9, 'down',   96, 122, 64],
            [ 16, 'up',    130,  98, 40],
            [ 23, 'down',  104, 140, 58],
            [ 73, 'up',    118, 150, 44],
            [ 80, 'down',  100, 118, 60],
            [ 87, 'up',    112, 140, 36],
            [ 93, 'down',  132, 104, 70],
        ];

        var imgIdx = 0;
        var CARDS  = 3; // cards per track (staggered phase)

        tracks.forEach(function (track) {
            var xPct = track[0], dir = track[1],
                w    = track[2], h  = track[3], dur = track[4];

            for (var i = 0; i < CARDS; i++) {
                var card = document.createElement('div');
                card.className = 'float-card';
                card.style.width  = w + 'px';
                card.style.height = h + 'px';

                // Slight random horizontal jitter within the track
                var jitter = Math.round((Math.random() - 0.5) * 36);
                card.style.left = 'calc(' + xPct + '% + ' + jitter + 'px)';

                // Phase offset: spread cards across the animation cycle
                var phaseDelay = -(i * dur / CARDS);

                if (dir === 'up') {
                    // Start below section, drift upward
                    card.style.top = 'calc(100vh + 50px)';
                    card.style.animation =
                        'driftUp ' + dur + 's linear ' + phaseDelay + 's infinite';
                } else {
                    // Start above section, drift downward
                    card.style.top = '-' + (h + 50) + 'px';
                    card.style.animation =
                        'driftDown ' + dur + 's linear ' + phaseDelay + 's infinite';
                }

                var img = document.createElement('img');
                img.src      = images[imgIdx % images.length];
                img.alt      = '';
                img.loading  = 'lazy';
                img.draggable = false;
                imgIdx++;

                card.appendChild(img);
                gallery.appendChild(card);
            }
        });

        // Pause animations when section is off-screen (performance)
        var section = document.getElementById('about');
        if (section && 'IntersectionObserver' in window) {
            var perfObserver = new IntersectionObserver(function (entries) {
                var state = entries[0].isIntersecting ? 'running' : 'paused';
                gallery.querySelectorAll('.float-card').forEach(function (c) {
                    c.style.animationPlayState = state;
                });
            }, { threshold: 0 });
            perfObserver.observe(section);
        }

    }());


    // ── Reveal on scroll (generic, reused by all sections) ───
    (function initReveal() {
        var els = document.querySelectorAll('[data-reveal]');
        if (!els.length) return;

        if (!('IntersectionObserver' in window)) {
            els.forEach(function (el) { el.classList.add('revealed'); });
            return;
        }

        var ro = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el    = entry.target;
                var delay = parseFloat(el.dataset.delay || 0) * 150;
                setTimeout(function () { el.classList.add('revealed'); }, delay);
                ro.unobserve(el);
            });
        }, { threshold: 0.12 });

        els.forEach(function (el) { ro.observe(el); });
    }());

    // ── PS section: live timestamp clock ─────────────────────
    (function initPSTimestamp() {
        var el = document.getElementById('psTimestamp');
        if (!el) return;
        function tick() {
            var now = new Date();
            el.textContent =
                String(now.getHours()).padStart(2,'0') + ':' +
                String(now.getMinutes()).padStart(2,'0') + ':' +
                String(now.getSeconds()).padStart(2,'0');
        }
        tick();
        setInterval(tick, 1000);
    }());

    // ── Contact form: prevent default & show success state ───
    (function initContactForm() {
        var form = document.getElementById('contactForm');
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            var btn = form.querySelector('.contact-submit');
            if (!btn) return;

            // Simple required-field validation
            var required = form.querySelectorAll('[required]');
            var valid = true;
            required.forEach(function (field) {
                field.style.borderColor = '';
                if (!field.value.trim()) {
                    field.style.borderColor = 'rgba(255,77,77,0.65)';
                    valid = false;
                }
            });
            if (!valid) return;

            // Success feedback
            btn.textContent = '¡Solicitud enviada!';
            btn.style.background = 'rgba(14,107,168,0.85)';
            btn.disabled = true;

            setTimeout(function () {
                btn.textContent = 'Solicitar demostración';
                btn.style.background = '';
                btn.disabled = false;
                form.reset();
            }, 4000);
        });
    }());

}());



const form = document.getElementById('contactForm');
const phone= document.getElementById('cf-phone');
const email= document.getElementById('cf-email');

phone.addEventListener('input', () =>{
    if (phone.validity.patternMismatch) {
        phone.setCustomValidity('Por favor, ingresa un número de teléfono válido.');
    } else {
        phone.setCustomValidity('');
    }
});


email.addEventListener('input', () =>{
    if (email.validity.typeMismatch) {
        email.setCustomValidity('Por favor, ingresa una dirección de correo electrónico válida.');
    } else {        
        email.setCustomValidity('');
    }
});


phone.addEventListener('input', () => {
    phone.value = phone.value.replace(/[^+\d\s]/g, '');
    if (phone.validity.patternMismatch) {
        phone.setCustomValidity('Por favor, ingresa un número de teléfono válido.');
    } else {
        phone.setCustomValidity('');
    }

    
});
