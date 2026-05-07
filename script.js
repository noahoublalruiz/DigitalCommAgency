/* =============================================
   DIGITAL COMM AGENCY — script.js
   ============================================= */

gsap.registerPlugin(ScrollTrigger);

/* ---- Helpers ---- */
const qs  = (s, ctx = document) => ctx.querySelector(s);
const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const lerp = (a, b, n) => a + (b - a) * n;

/* =============================================
   1. PRELOADER
   ============================================= */
function initPreloader() {
    const numEl   = qs('#plNumber');
    const top     = qs('.pl-top');
    const bottom  = qs('.pl-bottom');
    const content = qs('.pl-content');
    const pre     = qs('#preloader');

    let count = 0;
    const duration = 1600;
    const steps    = 100;
    const interval = duration / steps;
    let t0 = performance.now();

    function tick(now) {
        const elapsed = now - t0;
        count = Math.min(100, Math.round((elapsed / duration) * 100));
        numEl.textContent = count;

        if (count < 100) {
            requestAnimationFrame(tick);
        } else {
            numEl.textContent = '100';
            setTimeout(reveal, 200);
        }
    }
    requestAnimationFrame(tick);

    function reveal() {
        gsap.to(content, { opacity: 0, duration: 0.3 });
        gsap.to(top,    { yPercent: -100, duration: 0.9, ease: 'power3.inOut', delay: 0.15 });
        gsap.to(bottom, {
            yPercent: 100,
            duration: 0.9,
            ease: 'power3.inOut',
            delay: 0.15,
            onComplete() {
                pre.style.display = 'none';
                animateHeroIn();
            }
        });
    }
}

/* =============================================
   2. HERO ENTRANCE
   ============================================= */
function animateHeroIn() {
    const badge   = qs('#heroBadge');
    const line1   = qs('#heroLine1');
    const line2   = qs('#heroLine2');
    const sub     = qs('#heroSub');
    const actions = qs('#heroActions');
    const scroll  = qs('#heroScroll');

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.to(badge,   { opacity: 1, y: 0, duration: 0.7 }, 0.1)
      .to(line1,   { y: '0%', duration: 0.8 }, 0.25)
      .to(line2,   { y: '0%', duration: 0.8 }, 0.38)
      .to(sub,     { opacity: 1, y: 0, duration: 0.7 }, 0.55)
      .to(actions, { opacity: 1, y: 0, duration: 0.7 }, 0.7)
      .to(scroll,  { opacity: 1, duration: 0.6 }, 1.0);
}

/* =============================================
   3. CANVAS PARTICLES
   ============================================= */
function initCanvas() {
    const canvas = qs('#heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    function resize() {
        W = canvas.width  = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() { this.reset(true); }
        reset(init) {
            this.x  = Math.random() * W;
            this.y  = init ? Math.random() * H : Math.random() * H;
            this.vx = (Math.random() - 0.5) * 0.25;
            this.vy = (Math.random() - 0.5) * 0.25;
            this.r  = Math.random() * 1.8 + 0.4;
            this.a  = Math.random() * 0.45 + 0.05;
            this.color = Math.random() > 0.65
                ? `rgba(139,92,246,${this.a})`
                : `rgba(167,139,250,${this.a * 0.7})`;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < -10 || this.x > W + 10 || this.y < -10 || this.y > H + 10) this.reset();
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    function connect() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const d  = Math.sqrt(dx * dx + dy * dy);
                if (d < 140) {
                    ctx.save();
                    ctx.globalAlpha = (1 - d / 140) * 0.07;
                    ctx.strokeStyle = '#8B5CF6';
                    ctx.lineWidth   = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                    ctx.restore();
                }
            }
        }
    }

    function init() {
        const count = Math.min(90, Math.floor(W * H / 14000));
        particles = Array.from({ length: count }, () => new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
        connect();
        requestAnimationFrame(animate);
    }

    resize();
    init();
    animate();
    window.addEventListener('resize', () => { resize(); init(); });
}

/* =============================================
   4. SMOOTH CURSOR
   ============================================= */
function initCursor() {
    const dot    = qs('#cDot');
    const ring   = qs('#cRing');
    if (!dot || !ring) return;

    const isMobile = matchMedia('(hover: none)').matches;
    if (isMobile) {
        dot.style.display = ring.style.display = 'none';
        return;
    }

    let mx = -100, my = -100;
    let rx = -100, ry = -100;

    document.addEventListener('mousemove', e => {
        mx = e.clientX;
        my = e.clientY;
        dot.style.left = mx + 'px';
        dot.style.top  = my + 'px';
    });

    (function animRing() {
        rx = lerp(rx, mx, 0.1);
        ry = lerp(ry, my, 0.1);
        ring.style.left = rx + 'px';
        ring.style.top  = ry + 'px';
        requestAnimationFrame(animRing);
    })();

    const clickables = qsa('a, button, input, textarea, .tilt-card, .p-row');
    clickables.forEach(el => {
        el.addEventListener('mouseenter', () => { dot.classList.add('hovered'); ring.classList.add('hovered'); });
        el.addEventListener('mouseleave', () => { dot.classList.remove('hovered'); ring.classList.remove('hovered'); });
    });

    document.addEventListener('mousedown', () => ring.classList.add('clicking'));
    document.addEventListener('mouseup',   () => ring.classList.remove('clicking'));
}

/* =============================================
   5. SCROLL PROGRESS BAR
   ============================================= */
function initScrollBar() {
    const bar = qs('#scrollBar');
    window.addEventListener('scroll', () => {
        const prog = window.scrollY / (document.body.scrollHeight - window.innerHeight);
        bar.style.width = (prog * 100) + '%';
    }, { passive: true });
}

/* =============================================
   6. HEADER SHRINK
   ============================================= */
function initHeader() {
    const h = qs('#header');
    window.addEventListener('scroll', () => {
        h.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
}

/* =============================================
   7. MOBILE MENU
   ============================================= */
function initMobileMenu() {
    const burger = qs('#burger');
    const nav    = qs('#navLinks');
    if (!burger || !nav) return;

    burger.addEventListener('click', () => {
        burger.classList.toggle('active');
        nav.classList.toggle('open');
        document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    });

    qsa('.nav-link, .nav-cta', nav).forEach(a => {
        a.addEventListener('click', () => {
            burger.classList.remove('active');
            nav.classList.remove('open');
            document.body.style.overflow = '';
        });
    });
}

/* =============================================
   8. SMOOTH ANCHOR SCROLL
   ============================================= */
function initSmoothLinks() {
    qsa('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const target = qs(a.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            const offset = target.getBoundingClientRect().top + window.scrollY - 80;
            window.scrollTo({ top: offset, behavior: 'smooth' });
        });
    });
}

/* =============================================
   9. MARQUEE SPEED ON SCROLL
   ============================================= */
function initMarquee() {
    const track = qs('#marqueeTrack');
    if (!track) return;

    let speed = 25;
    let target = 25;
    let lastY   = window.scrollY;

    window.addEventListener('scroll', () => {
        const delta = Math.abs(window.scrollY - lastY);
        target = Math.max(25, Math.min(8, 25 - delta * 0.2));
        lastY  = window.scrollY;
    }, { passive: true });

    (function anim() {
        speed = lerp(speed, 25, 0.05);
        track.style.animationDuration = speed + 's';
        requestAnimationFrame(anim);
    })();
}

/* =============================================
   10. TILT CARDS
   ============================================= */
function initTilt() {
    qsa('.tilt-card').forEach(card => {
        const glow = qs('.card-glow', card);

        card.addEventListener('mousemove', e => {
            const rect   = card.getBoundingClientRect();
            const x      = e.clientX - rect.left;
            const y      = e.clientY - rect.top;
            const cx     = rect.width  / 2;
            const cy     = rect.height / 2;
            const rotX   = ((cy - y) / cy) * 10;
            const rotY   = ((x - cx) / cx) * 10;

            gsap.to(card, {
                rotateX: rotX,
                rotateY: rotY,
                scale: 1.02,
                duration: 0.4,
                ease: 'power2.out',
                transformPerspective: 800,
            });

            if (glow) {
                glow.style.background =
                    `radial-gradient(circle at ${x}px ${y}px, rgba(139,92,246,0.25), transparent 65%)`;
            }
        });

        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotateX: 0, rotateY: 0, scale: 1,
                duration: 0.6,
                ease: 'power3.out',
            });
        });
    });
}

/* =============================================
   11. MAGNETIC BUTTONS
   ============================================= */
function initMagnetic() {
    qsa('.magnetic').forEach(el => {
        el.addEventListener('mousemove', e => {
            const rect = el.getBoundingClientRect();
            const x = (e.clientX - rect.left - rect.width  / 2) * 0.28;
            const y = (e.clientY - rect.top  - rect.height / 2) * 0.28;
            gsap.to(el, { x, y, duration: 0.35, ease: 'power2.out' });
        });
        el.addEventListener('mouseleave', () => {
            gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.5)' });
        });
    });
}

/* =============================================
   12. SCROLL REVEAL (GSAP ScrollTrigger)
   ============================================= */
function initReveal() {
    qsa('.reveal-up').forEach(el => {
        const delay = parseFloat(el.dataset.delay || 0) / 1000
            || parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;

        gsap.set(el, { y: 40 });

        ScrollTrigger.create({
            trigger: el,
            start: 'top 88%',
            once: true,
            onEnter() {
                gsap.to(el, {
                    opacity: 1,
                    y: 0,
                    duration: 0.85,
                    delay,
                    ease: 'power3.out',
                    clearProps: 'transform',
                });
            }
        });
    });

    /* Section title split reveal */
    qsa('.reveal-split').forEach(el => {
        ScrollTrigger.create({
            trigger: el,
            start: 'top 88%',
            once: true,
            onEnter() {
                gsap.to(el, {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    ease: 'power3.out',
                });
            }
        });
        gsap.set(el, { opacity: 0, y: 50 });
    });
}

/* =============================================
   13. COUNTER ANIMATION
   ============================================= */
function initCounters() {
    qsa('.counter').forEach(el => {
        const target = parseInt(el.dataset.target, 10);

        ScrollTrigger.create({
            trigger: el,
            start: 'top 85%',
            once: true,
            onEnter() {
                gsap.fromTo(
                    { val: 0 },
                    { val: target },
                    {
                        val: target,
                        duration: 2,
                        ease: 'power2.out',
                        onUpdate() {
                            el.textContent = Math.round(this.targets()[0].val);
                        }
                    }
                );
            }
        });
    });
}

/* =============================================
   14. PORTFOLIO HOVER IMAGE FOLLOWS CURSOR
   ============================================= */
function initPortfolio() {
    qsa('.p-row').forEach(row => {
        const img = qs('.p-hover-img', row);
        if (!img) return;

        let mx = 0, my = 0;
        let cx = 0, cy = 0;
        let active = false;

        row.addEventListener('mouseenter', () => { active = true; });
        row.addEventListener('mouseleave', () => { active = false; });

        row.addEventListener('mousemove', e => {
            mx = e.clientX;
            my = e.clientY;
        });

        (function followImg() {
            if (active) {
                cx = lerp(cx, mx, 0.12);
                cy = lerp(cy, my, 0.12);
                
                let x = cx + 24;
                let y = cy - 80;
                
                const imgW = 320;
                const imgH = 200;
                
                if (x + imgW > window.innerWidth - 20) {
                    x = cx - imgW - 24;
                }
                if (y + imgH > window.innerHeight - 20) {
                    y = window.innerHeight - imgH - 20;
                }
                if (y < 20) {
                    y = 20;
                }

                img.style.left = x + 'px';
                img.style.top  = y + 'px';
            }
            requestAnimationFrame(followImg);
        })();
    });
}

/* =============================================
   15. PARALLAX ORBS ON MOUSE MOVE
   ============================================= */
function initParallax() {
    const orbs = qsa('.orb');
    const speeds = [0.03, 0.05, 0.02];

    let tx = 0, ty = 0;
    let cx = 0, cy = 0;

    window.addEventListener('mousemove', e => {
        tx = (e.clientX / window.innerWidth  - 0.5) * 2;
        ty = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    (function animOrbs() {
        cx = lerp(cx, tx, 0.04);
        cy = lerp(cy, ty, 0.04);
        orbs.forEach((o, i) => {
            const s = (speeds[i] || 0.03) * 80;
            gsap.set(o, { x: cx * s, y: cy * s });
        });
        requestAnimationFrame(animOrbs);
    })();
}

/* =============================================
   16. CONTACT FORM
   ============================================= */
function initContactForm() {
    const form    = qs('#contactForm');
    const success = qs('#formSuccess');
    if (!form) return;

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const btn = form.querySelector('.form-btn span');
        btn.textContent = 'Envoi en cours…';

        const data = new FormData(form);
        data.append('access_key', 'ad0bd762-deaf-4fd1-930b-e96fb5de5f99');
        data.append('subject', 'Nouveau message depuis DigitalCommAgency');

        try {
            const res  = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
            const json = await res.json();
            if (json.success) {
                form.reset();
                if (success) { success.classList.add('visible'); }
                btn.textContent = 'Envoyer le message';
                setTimeout(() => success && success.classList.remove('visible'), 5000);
            } else {
                btn.textContent = 'Erreur — réessayer';
                setTimeout(() => { btn.textContent = 'Envoyer le message'; }, 3000);
            }
        } catch {
            btn.textContent = 'Erreur réseau';
            setTimeout(() => { btn.textContent = 'Envoyer le message'; }, 3000);
        }
    });
}

/* =============================================
   17. HERO PARALLAX ON SCROLL
   ============================================= */
function initHeroParallax() {
    gsap.to('.hero-inner', {
        yPercent: 15,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
        }
    });
}

/* =============================================
   INIT ALL
   ============================================= */
document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initCanvas();
    initCursor();
    initScrollBar();
    initHeader();
    initMobileMenu();
    initSmoothLinks();
    initMarquee();
    initReveal();
    initCounters();
    initTilt();
    initMagnetic();
    initPortfolio();
    initParallax();
    initHeroParallax();
    initContactForm();
});
