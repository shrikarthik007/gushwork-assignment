/**
 * Gushwork Assignment — Interactive Features
 * Features: Sticky Header, Image Carousel with Zoom, FAQ Accordion,
 *           Industries Carousel, Mobile Navigation, Smooth Scroll
 */

document.addEventListener('DOMContentLoaded', () => {
    initStickyHeader();
    initHeroCarousel();
    initIndustriesCarousel();
    initFaqAccordion();
    initMobileNav();
});

/* ============================================
   1. STICKY HEADER — appears after hero, hides on scroll up
   ============================================ */
function initStickyHeader() {
    const sticky = document.getElementById('sticky-header');
    const hero = document.getElementById('hero');
    if (!sticky || !hero) return;

    let lastScrollY = window.scrollY;
    let ticking = false;

    function update() {
        const currentScrollY = window.scrollY;
        const heroBottom = hero.offsetTop + hero.offsetHeight;

        if (currentScrollY > heroBottom) {
            // Past the hero — show/hide based on scroll direction
            if (currentScrollY < lastScrollY) {
                // Scrolling UP → show sticky
                sticky.classList.add('visible');
            } else {
                // Scrolling DOWN → hide sticky
                sticky.classList.remove('visible');
            }
        } else {
            sticky.classList.remove('visible');
        }
        lastScrollY = currentScrollY;
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(update);
            ticking = true;
        }
    }, { passive: true });
}

/* ============================================
   2. HERO IMAGE CAROUSEL with ZOOM on hover
   ============================================ */
function initHeroCarousel() {
    const carousel = document.getElementById('hero-carousel');
    if (!carousel) return;

    const track = carousel.querySelector('.carousel-track');
    const slides = carousel.querySelectorAll('.carousel-slide');
    const prevBtn = carousel.querySelector('.carousel-prev');
    const nextBtn = carousel.querySelector('.carousel-next');
    const dots = document.querySelectorAll('.carousel-dots .dot');
    const zoomPreview = document.getElementById('zoom-preview');
    let currentIndex = 0;
    const total = slides.length;

    function goToSlide(index) {
        if (index < 0) index = total - 1;
        if (index >= total) index = 0;
        currentIndex = index;
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
        dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
    }

    prevBtn?.addEventListener('click', () => goToSlide(currentIndex - 1));
    nextBtn?.addEventListener('click', () => goToSlide(currentIndex + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => goToSlide(i)));

    // Auto-play
    let autoplay = setInterval(() => goToSlide(currentIndex + 1), 4000);
    carousel.addEventListener('mouseenter', () => clearInterval(autoplay));
    carousel.addEventListener('mouseleave', () => {
        autoplay = setInterval(() => goToSlide(currentIndex + 1), 4000);
    });

    // ZOOM on hover (required feature)
    const viewport = carousel.querySelector('.carousel-viewport');
    if (!viewport || !zoomPreview) return;

    viewport.addEventListener('mousemove', (e) => {
        const activeSlide = slides[currentIndex];
        const img = activeSlide?.querySelector('img');
        if (!img) return;

        const rect = viewport.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Position the zoom preview
        const previewSize = 200;
        let previewX = x + 20;
        let previewY = y - previewSize / 2;

        // Keep within viewport bounds
        if (previewX + previewSize > rect.width) previewX = x - previewSize - 20;
        if (previewY < 0) previewY = 0;
        if (previewY + previewSize > rect.height) previewY = rect.height - previewSize;

        // Calculate background position for zoomed view
        const bgX = (x / rect.width) * 100;
        const bgY = (y / rect.height) * 100;

        zoomPreview.style.left = `${previewX}px`;
        zoomPreview.style.top = `${previewY}px`;
        zoomPreview.style.backgroundImage = `url(${img.src})`;
        zoomPreview.style.backgroundPosition = `${bgX}% ${bgY}%`;
        zoomPreview.classList.add('active');
    });

    viewport.addEventListener('mouseleave', () => {
        zoomPreview.classList.remove('active');
    });
}

/* ============================================
   3. INDUSTRIES CAROUSEL
   ============================================ */
function initIndustriesCarousel() {
    const track = document.querySelector('.industries-track');
    const prevBtn = document.getElementById('ind-prev');
    const nextBtn = document.getElementById('ind-next');
    if (!track) return;

    let scrollAmount = 0;

    function getCardWidth() {
        const card = track.querySelector('.industry-card');
        if (!card) return 400;
        return card.offsetWidth + 24; // card width + gap
    }

    function getMaxScroll() {
        return Math.max(0, track.scrollWidth - track.parentElement.offsetWidth);
    }

    prevBtn?.addEventListener('click', () => {
        scrollAmount = Math.max(0, scrollAmount - getCardWidth());
        track.style.transform = `translateX(-${scrollAmount}px)`;
    });

    nextBtn?.addEventListener('click', () => {
        scrollAmount = Math.min(getMaxScroll(), scrollAmount + getCardWidth());
        track.style.transform = `translateX(-${scrollAmount}px)`;
    });

    // Touch swipe support
    let touchStartX = 0;
    let touchDelta = 0;

    track.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchmove', (e) => {
        touchDelta = e.touches[0].clientX - touchStartX;
    }, { passive: true });

    track.addEventListener('touchend', () => {
        if (Math.abs(touchDelta) > 50) {
            if (touchDelta < 0) {
                scrollAmount = Math.min(getMaxScroll(), scrollAmount + getCardWidth());
            } else {
                scrollAmount = Math.max(0, scrollAmount - getCardWidth());
            }
            track.style.transform = `translateX(-${scrollAmount}px)`;
        }
        touchDelta = 0;
    });
}

/* ============================================
   4. FAQ ACCORDION
   ============================================ */
function initFaqAccordion() {
    const items = document.querySelectorAll('.faq-item');
    items.forEach(item => {
        const question = item.querySelector('.faq-question');
        question?.addEventListener('click', () => {
            const wasActive = item.classList.contains('active');
            // Close all items
            items.forEach(i => {
                i.classList.remove('active');
                i.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
            });
            // Toggle current
            if (!wasActive) {
                item.classList.add('active');
                question.setAttribute('aria-expanded', 'true');
            }
        });
    });
}

/* ============================================
   5. MOBILE NAVIGATION
   ============================================ */
function initMobileNav() {
    const toggle = document.getElementById('mobile-toggle');
    const nav = document.getElementById('main-nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        nav.classList.toggle('open');
        document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    });

    // Close on nav link click
    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            toggle.classList.remove('active');
            nav.classList.remove('open');
            document.body.style.overflow = '';
        });
    });
}
