/* ==========================================================================
   MAHREEN INDONESIA — script.js
   Scroll Reveal · Counter Animation · Navbar · Mobile Menu · Progress Bar
   Geometry Particles with Cursor Repel
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ---- 0. GEOMETRY PARTICLE CANVAS ----
    const canvas = document.getElementById('geoCanvas');
    const ctx = canvas.getContext('2d');

    let W = canvas.width  = window.innerWidth;
    let H = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        W = canvas.width  = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }, { passive: true });

    // Color palette matching the design
    const COLORS = [
        'rgba(245, 200, 66,',   // gold
        'rgba(232, 19, 46,',    // red indo
        'rgba(12, 242, 208,',   // cyan
        'rgba(0, 110, 255,',    // blue
        'rgba(155, 93, 229,',   // purple
    ];

    const SHAPES = ['triangle', 'square', 'hexagon', 'diamond'];

    // Mouse position
    let mx = -999, my = -999;
    window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    window.addEventListener('mouseleave', () => { mx = -999; my = -999; });

    // Create particles
    const PARTICLE_COUNT = 28;
    const particles = [];

    class Geo {
        constructor() { this.reset(true); }

        reset(initial = false) {
            this.x  = Math.random() * W;
            this.y  = initial ? Math.random() * H : -80;
            this.size   = 14 + Math.random() * 28;
            this.shape  = SHAPES[Math.floor(Math.random() * SHAPES.length)];
            this.color  = COLORS[Math.floor(Math.random() * COLORS.length)];
            this.alpha  = 0.08 + Math.random() * 0.18;
            this.vx     = (Math.random() - 0.5) * 0.5;
            this.vy     = 0.25 + Math.random() * 0.45;
            this.rot    = Math.random() * Math.PI * 2;
            this.rotSpeed = (Math.random() - 0.5) * 0.02;
            // Repel state
            this.rx = 0; this.ry = 0;  // repel velocity
        }

        update() {
            // Natural drift
            this.x  += this.vx;
            this.y  += this.vy;
            this.rot += this.rotSpeed;

            // Cursor repel
            const dx = this.x - mx;
            const dy = this.y - my;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const repelRadius = 130;

            if (dist < repelRadius && dist > 0) {
                const force  = (repelRadius - dist) / repelRadius;
                const accel  = force * 3.5;
                this.rx += (dx / dist) * accel;
                this.ry += (dy / dist) * accel;
            }

            // Apply repel with damping (spring back)
            this.x  += this.rx;
            this.y  += this.ry;
            this.rx *= 0.88;
            this.ry *= 0.88;

            // Wrap horizontally, reset when off bottom
            if (this.x < -80)  this.x = W + 80;
            if (this.x > W + 80) this.x = -80;
            if (this.y > H + 80) this.reset();
        }

        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rot);
            ctx.strokeStyle = this.color + this.alpha + ')';
            ctx.fillStyle   = this.color + (this.alpha * 0.18) + ')';
            ctx.lineWidth   = 1.5;

            ctx.beginPath();
            this._path();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        _path() {
            const s = this.size;
            switch (this.shape) {
                case 'triangle':
                    ctx.moveTo(0, -s);
                    ctx.lineTo(s * 0.866, s * 0.5);
                    ctx.lineTo(-s * 0.866, s * 0.5);
                    ctx.closePath();
                    break;
                case 'square':
                    ctx.rect(-s * 0.7, -s * 0.7, s * 1.4, s * 1.4);
                    break;
                case 'hexagon':
                    for (let i = 0; i < 6; i++) {
                        const a = (Math.PI / 3) * i - Math.PI / 6;
                        i === 0 ? ctx.moveTo(Math.cos(a)*s, Math.sin(a)*s)
                                : ctx.lineTo(Math.cos(a)*s, Math.sin(a)*s);
                    }
                    ctx.closePath();
                    break;
                case 'diamond':
                    ctx.moveTo(0, -s);
                    ctx.lineTo(s * 0.6, 0);
                    ctx.lineTo(0, s);
                    ctx.lineTo(-s * 0.6, 0);
                    ctx.closePath();
                    break;
            }
        }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Geo());

    function animateGeo() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animateGeo);
    }
    animateGeo();



    // ---- 1. NAVBAR SCROLL STATE ----
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });


    // ---- 2. MOBILE HAMBURGER MENU ----
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');

    hamburger.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.toggle('open');
        hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close menu on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
            hamburger.setAttribute('aria-expanded', 'false');
        });
    });


    // ---- 3. SCROLL REVEAL (IntersectionObserver) ----
    const revealEls = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    revealEls.forEach(el => revealObserver.observe(el));


    // ---- 4. COUNTER ANIMATION ----
    const counterEls = document.querySelectorAll('.counter');

    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    const animateCounter = (el) => {
        const target = parseInt(el.dataset.target, 10);
        const duration = 1800;
        let startTime = null;

        const step = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const elapsed = timestamp - startTime;
            const progress = Math.min(elapsed / duration, 1);
            el.textContent = Math.round(easeOut(progress) * target);
            if (progress < 1) requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
    };

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counterEls.forEach(el => counterObserver.observe(el));


    // ---- 5. PROGRESS BAR (Hero Card) ----
    const progressFill = document.querySelector('.progress-fill');
    if (progressFill) {
        setTimeout(() => {
            progressFill.style.width = '72%';
        }, 800);
    }


    // ---- 6. SUBTLE CURSOR-AWARE ORBS ----
    const orbs = document.querySelectorAll('.orb');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    }, { passive: true });

    let rafId;
    const moveOrbs = () => {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        const dx = (mouseX - cx) / cx;
        const dy = (mouseY - cy) / cy;

        orbs.forEach((orb, i) => {
            const strength = (i + 1) * 18;
            const sign = i % 2 === 0 ? 1 : -1;
            orb.style.transform = `translate(${dx * strength * sign}px, ${dy * strength * sign}px)`;
        });

        rafId = requestAnimationFrame(moveOrbs);
    };

    moveOrbs();

    // Pause animation when tab is hidden
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            cancelAnimationFrame(rafId);
        } else {
            moveOrbs();
        }
    });

});
