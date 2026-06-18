import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import landingPageCss from './LandingPage.css?raw';

gsap.registerPlugin(ScrollTrigger);

export const LandingPage: React.FC = () => {
    const navigate = useNavigate();

    // Dynamically inject LandingPage CSS so it's removed on unmount (prevents style leaking)
    useEffect(() => {
        const styleEl = document.createElement('style');
        styleEl.id = 'landing-page-styles';
        styleEl.textContent = landingPageCss;
        document.head.appendChild(styleEl);

        const prevOverflow = document.body.style.overflow;
        const prevAlignItems = document.body.style.alignItems;
        const prevJustifyContent = document.body.style.justifyContent;
        const prevDisplay = document.body.style.display;
        document.body.style.overflow = 'auto';
        document.body.style.alignItems = 'unset';
        document.body.style.justifyContent = 'unset';
        document.body.style.display = 'block';
        document.body.classList.add('landing-page-root');

        return () => {
            styleEl.remove();
            document.body.style.overflow = prevOverflow;
            document.body.style.alignItems = prevAlignItems;
            document.body.style.justifyContent = prevJustifyContent;
            document.body.style.display = prevDisplay;
            document.body.classList.remove('landing-page-root');
        };
    }, []);

    useEffect(() => {
        (window as any).gsap = gsap;
        (window as any).ScrollTrigger = ScrollTrigger;

        try {
            // DOM is already ready inside useEffect - run scripts directly
            (() => {
                const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

                function cssMs(varName: string, fallback: number): number {
                    const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
                    if (!raw) return fallback;
                    if (raw.endsWith('ms')) return parseFloat(raw);
                    if (raw.endsWith('s')) return parseFloat(raw) * 1000;
                    return parseFloat(raw) || fallback;
                }

                function swapText(el: HTMLElement, nextText: string) {
                    if (!el || el.textContent === nextText) return;
                    if (prefersReduced) {
                        el.textContent = nextText;
                        return;
                    }
                    const duration = cssMs('--text-swap-dur', 200);
                    el.classList.add('is-exit');
                    window.setTimeout(() => {
                        el.textContent = nextText;
                        el.classList.remove('is-exit');
                        el.classList.add('is-enter-start');
                        void el.offsetWidth;
                        el.classList.remove('is-enter-start');
                    }, duration);
                }

                document.querySelectorAll<HTMLElement>('[data-text-swap]').forEach((el, i) => {
                    let states: string[] = [];
                    try {
                        states = JSON.parse(el.getAttribute('data-texts') || '[]');
                    } catch (error) {
                        states = (el.getAttribute('data-texts') || '').split('|').filter(Boolean);
                    }
                    if (states.length < 2) return;
                    let index = Math.max(0, states.indexOf(el.textContent?.trim() || ''));
                    const run = () => {
                        index = (index + 1) % states.length;
                        swapText(el, states[index]);
                        if (states[index].includes('완료')) {
                            const check = el.closest('.dashboard-pop-card')?.querySelector<HTMLElement>('.t-success-check');
                            if (check) check.dataset.state = 'in';
                        }
                    };
                    window.setTimeout(() => {
                        run();
                        window.setInterval(run, 3000 + i * 450);
                    }, 1300 + i * 500);
                });

                document.querySelectorAll<HTMLElement>('[data-icon-swap-hover]').forEach(trigger => {
                    const swap = trigger.querySelector<HTMLElement>('.t-icon-swap');
                    if (!swap) return;
                    const setState = (state: string) => { swap.dataset.state = state; };
                    trigger.addEventListener('mouseenter', () => setState('b'));
                    trigger.addEventListener('mouseleave', () => setState('a'));
                    trigger.addEventListener('focusin', () => setState('b'));
                    trigger.addEventListener('focusout', () => setState('a'));
                });

                function digitize(el: HTMLElement) {
                    const value = el.dataset.digitValue || el.textContent?.trim() || '';
                    el.dataset.digitValue = value;
                    el.classList.remove('is-animating');
                    el.textContent = '';
                    Array.from(value).forEach((char, index) => {
                        const span = document.createElement('span');
                        span.className = 't-digit';
                        span.textContent = char === ' ' ? '\u00a0' : char;
                        span.style.setProperty('--stagger-index', String(Math.min(index, 7)));
                        if (index === 1 || index === 2) span.dataset.stagger = String(index);
                        el.appendChild(span);
                    });
                }

                function replayDigit(el: HTMLElement) {
                    digitize(el);
                    void el.offsetWidth;
                    el.classList.add('is-animating');
                }

                const digitGroups = Array.from(document.querySelectorAll<HTMLElement>('[data-digit-pop]'));
                digitGroups.forEach(digitize);

                function openBadges(root: Element) {
                    const badges = root.querySelectorAll<HTMLElement>('.t-badge[data-open]');
                    badges.forEach((badge, index) => {
                        window.setTimeout(() => {
                            badge.dataset.open = 'true';
                        }, prefersReduced ? 0 : index * 120);
                    });
                }

                function enterChecks(root: Element) {
                    const checks = root.querySelectorAll<HTMLElement>('.t-success-check[data-state="out"]');
                    checks.forEach((check, index) => {
                        window.setTimeout(() => {
                            check.dataset.state = 'in';
                        }, prefersReduced ? 0 : index * 120);
                    });
                }

                if ((window as any).gsap && (window as any).ScrollTrigger) {
                    gsap.registerPlugin(ScrollTrigger);

                    digitGroups.forEach(el => {
                        ScrollTrigger.create({
                            trigger: el.closest('section') || el,
                            start: 'top 88%',
                            once: true,
                            onEnter: () => replayDigit(el),
                        });
                    });

                    document.querySelectorAll<HTMLElement>('.hero-motion-strip, #use-cases, #ranking').forEach(root => {
                        ScrollTrigger.create({
                            trigger: root,
                            start: 'top 88%',
                            once: true,
                            onEnter: () => openBadges(root),
                        });
                    });

                    document.querySelectorAll<HTMLElement>('#how-it-works .double-bezel, #device-showcase .dashboard-pop-card').forEach(root => {
                        ScrollTrigger.create({
                            trigger: root,
                            start: 'top 84%',
                            once: true,
                            onEnter: () => enterChecks(root),
                        });
                    });

                    ScrollTrigger.create({
                        trigger: '#device-showcase',
                        start: 'top 68%',
                        once: true,
                        onEnter: () => {
                            document.querySelectorAll<HTMLElement>('#device-showcase .dashboard-pop-card').forEach((card, index) => {
                                gsap.fromTo(card,
                                    { opacity: 0, y: 18, scale: 0.985, filter: 'blur(4px)' },
                                    { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', delay: index * 0.08, duration: 0.58, ease: 'power3.out' }
                                );
                            });
                        },
                    });
                } else {
                    const io = new IntersectionObserver((entries, observer) => {
                        entries.forEach(entry => {
                            if (!entry.isIntersecting) return;
                            entry.target.querySelectorAll<HTMLElement>('[data-digit-pop]').forEach(replayDigit);
                            openBadges(entry.target);
                            enterChecks(entry.target);
                            observer.unobserve(entry.target);
                        });
                    }, { threshold: 0.12 });

                    document.querySelectorAll('section').forEach(section => io.observe(section));
                }
            })();

            // ── GSAP device showcase timeline ──
            (() => {
                if (!(window as any).gsap || !(window as any).ScrollTrigger) return;
                gsap.registerPlugin(ScrollTrigger);
                // ── Initial states ────────────────────────────────
                const dsPanels = gsap.utils.toArray<HTMLElement>('#ds-device .desktop-shell > .grid > aside, #ds-device .desktop-shell > .grid > main');
                gsap.set('#ds-device',   { scale: 0.62, opacity: 0.35, y: 36, filter: 'blur(6px)' });
                gsap.set('#ds-caption',  { opacity: 0, y: 16 });
                gsap.set('#ds-glow',     { opacity: 0.18, scale: 0.55 });
                gsap.set(dsPanels,       { opacity: 0.75, y: 10 });

                // ── Master timeline, scrubbed to scroll ───────────
                const dsTl = gsap.timeline({
                    scrollTrigger: {
                        trigger: '#device-showcase',
                        start: 'top top',
                        end: 'bottom bottom',
                        scrub: 1.8,           // smooth lag behind scroll
                    }
                });

                dsTl
                    // — Phase 0→40%: headline fades up and out ———————
                    .to('#ds-headline', {
                        opacity: 0,
                        y: -90,
                        ease: 'none',
                        duration: 0.52
                    }, 0)

                    // — Phase 0→65%: device scales in and rises ———————
                    .to('#ds-device', {
                        scale: 1,
                        opacity: 1,
                        y: 0,
                        filter: 'blur(0px)',
                        ease: 'none',
                        duration: 0.76
                    }, 0)

                    // — Phase 10→70%: ambient glow expands ————————————
                    .to('#ds-glow', {
                        opacity: 0.74,
                        scale: 1.35,
                        ease: 'none',
                        duration: 0.6
                    }, 0.1)

                    // — Phase 62→80%: dashboard panels settle softly —————
                    .to(dsPanels, {
                        opacity: 1,
                        y: 0,
                        stagger: 0.1,
                        ease: 'none',
                        duration: 0.18
                    }, 0.62)

                    // — Phase 65→85%: subtle device nudge up ——————————
                    .to('#ds-device', {
                        y: -6,
                        ease: 'none',
                        duration: 0.18
                    }, 0.65)

                    // — Phase 70→100%: caption fades in ——————————————
                    .to('#ds-caption', {
                        opacity: 1,
                        y: 0,
                        ease: 'none',
                        duration: 0.3
                    }, 0.7)

                    // — Phase 85→100%: glow dims slightly at rest ——————
                    .to('#ds-glow', {
                        opacity: 0.5,
                        ease: 'none',
                        duration: 0.15
                    }, 0.85);

                // ── Responsive: adjust dashboard frame scale on small screens ──
                const mq = window.matchMedia('(max-width: 640px)');
                function applyMobile(e: MediaQueryList | MediaQueryListEvent) {
                    const s = e.matches ? 0.78 : 1;
                    gsap.set('#ds-device', { transformOrigin: 'center center' });
                    const frame = document.querySelector<HTMLElement>('#ds-device .desktop-shell');
                    if (frame) frame.style.transform = `scale(${s})`;
                }
                mq.addEventListener('change', applyMobile);
                applyMobile(mq);
            })();

            // ── GSAP apple-style scroll interactions ──
            (() => {
                /* ══════════════════════════════════════════════════════
                   FALLBACK — IntersectionObserver (if GSAP fails)
                ══════════════════════════════════════════════════════ */
                if (!(window as any).gsap || !(window as any).ScrollTrigger) {
                    const obs = new IntersectionObserver(
                        (entries, o) => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('active'); o.unobserve(e.target); } }),
                        { rootMargin: '0px 0px -60px 0px', threshold: 0.08 }
                    );
                    document.querySelectorAll('.reveal').forEach(el => {
                        if (el.getBoundingClientRect().top < window.innerHeight) {
                            el.classList.add('active');
                        } else {
                            obs.observe(el);
                        }
                    });
                    return;
                }

                /* ══════════════════════════════════════════════════════
                   GSAP — Apple-style full-page scroll interactions
                ══════════════════════════════════════════════════════ */
                gsap.registerPlugin(ScrollTrigger);
                // Hand control to GSAP — disable CSS-driven reveal
                document.body.classList.add('gsap-active');

                // Shared easing presets (Apple uses deceleration curves)
                const E = 'power3.out';
                const EX = 'expo.out';
                const BACK = 'back.out(1.4)';

                /* ── Utility: split text into per-word <span> wrappers ── */
                function wrapWords(el: HTMLElement) {
                    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
                    const nodes: Node[] = [];
                    let n: Node | null;
                    while ((n = walker.nextNode())) nodes.push(n);
                    nodes.forEach(tn => {
                        const frag = document.createDocumentFragment();
                        if (tn.textContent) {
                            tn.textContent.split(/(\s+)/).forEach(tok => {
                                if (!tok) return;
                                if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); return; }
                                const s = document.createElement('span');
                                s.className = 'gs-w'; s.textContent = tok;
                                frag.appendChild(s);
                            });
                        }
                        if (tn.parentNode) {
                            tn.parentNode.replaceChild(frag, tn);
                        }
                    });
                    return el.querySelectorAll('.gs-w');
                }

                /* ══ 0. Hero — immediate reveal (above the fold) ════════ */
                document.querySelectorAll<HTMLElement>('section:first-of-type .reveal').forEach(el => {
                    gsap.fromTo(el,
                        { opacity: 0, y: 40, filter: 'blur(8px)' },
                        { opacity: 1, y: 0, filter: 'blur(0px)',
                          duration: 1, ease: E,
                          delay: (parseFloat(el.style.transitionDelay) || 0) / 1000 + 0.1 }
                    );
                });

                /* ══ 1. Section H2 — word-by-word reveal ════════════════ */
                document.querySelectorAll<HTMLElement>('section h2').forEach(h2 => {
                    // Skip device showcase internal headings
                    if (h2.closest('#device-showcase')) return;
                    const words = wrapWords(h2);
                    if (!words.length) return;
                    gsap.fromTo(words,
                        { opacity: 0, y: 44, filter: 'blur(8px)' },
                        { opacity: 1, y: 0, filter: 'blur(0px)',
                          stagger: 0.05, duration: 0.75, ease: E,
                          scrollTrigger: { trigger: h2, start: 'top 86%', once: true } }
                    );
                });

                /* ══ 2. Eyebrow labels — letter-spacing sweep ════════════ */
                document.querySelectorAll<HTMLElement>('.eyebrow, .eyebrow-accent').forEach(el => {
                    if (el.closest('#device-showcase')) return;
                    gsap.fromTo(el,
                        { opacity: 0, letterSpacing: '0.55em' },
                        { opacity: 1, letterSpacing: '',
                          duration: 1, ease: E,
                          scrollTrigger: { trigger: el, start: 'top 88%', once: true } }
                    );
                });

                /* ══ 3. Generic reveals (hero excluded, sections handle own) */
                const handledSections = ['#problem','#how-it-works','#features','#report','#compare','#start'];
                const handledSet = new Set<Element>();
                handledSections.forEach(s => {
                    document.querySelectorAll(`${s} .reveal`).forEach(el => handledSet.add(el));
                });
                const genericReveals = [...document.querySelectorAll<HTMLElement>('.reveal')].filter(el =>
                    !handledSet.has(el) && !el.closest('section:first-of-type') && !el.closest('#device-showcase')
                );
                if (genericReveals.length) {
                    ScrollTrigger.batch(genericReveals, {
                        start: 'top 88%',
                        onEnter: batch => gsap.fromTo(batch,
                            { opacity: 0, y: 50, filter: 'blur(10px)' },
                            { opacity: 1, y: 0, filter: 'blur(0px)', stagger: 0.09, duration: 0.95, ease: E }
                        ),
                        once: true,
                    });
                }

                /* ══ 4. PROBLEM — alternating card slides ════════════════ */
                document.querySelectorAll<HTMLElement>('#problem .double-bezel').forEach((card, i) => {
                    gsap.fromTo(card,
                        { opacity: 0, y: 24, filter: 'blur(4px)' },
                        { opacity: 1, y: 0, filter: 'blur(0px)',
                          duration: 0.82, ease: E, delay: i * 0.09,
                          scrollTrigger: { trigger: card, start: 'top 86%', once: true } }
                    );
                });

                /* ══ 5. HOW IT WORKS — scale + stagger reveal ════════════ */
                const steps = gsap.utils.toArray<HTMLElement>('#how-it-works .double-bezel');
                if (steps.length) {
                    const howMobile = window.matchMedia('(max-width: 768px)').matches;
                    const howLine = document.querySelector<HTMLElement>('#how-it-works .grid > div:first-child');
                    const howTl = gsap.timeline({
                        scrollTrigger: { trigger: '#how-it-works', start: 'top 65%', once: true }
                    });

                    howTl.fromTo(steps,
                        howMobile
                            ? { opacity: 0, y: 20 }
                            : { opacity: 0, y: 24, scale: 0.98, filter: 'blur(4px)' },
                        howMobile
                            ? { opacity: 1, y: 0, stagger: 0.09, duration: 0.68, ease: E }
                            : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', stagger: 0.1, duration: 0.78, ease: E },
                        0
                    );

                    if (!howMobile) {
                        if (howLine) {
                            howTl.fromTo(howLine,
                                { scaleX: 0.35, opacity: 0.45, transformOrigin: 'left center', filter: 'drop-shadow(0 0 0 rgba(99,102,241,0))' },
                                { scaleX: 1, opacity: 1, filter: 'drop-shadow(0 0 8px rgba(99,102,241,0.18))',
                                  duration: 0.7, ease: 'power2.out' },
                                0.05
                            );
                        }
                        steps.forEach((step, i) => {
                            const accent = step.querySelector<HTMLElement>('.text-gradient, iconify-icon');
                            if (!accent) return;
                            howTl.fromTo(accent,
                                { filter: 'drop-shadow(0 0 0 rgba(99,102,241,0))' },
                                { filter: 'drop-shadow(0 0 8px rgba(99,102,241,0.28))',
                                  duration: 0.22, repeat: 1, yoyo: true, ease: 'power2.out' },
                                0.16 + i * 0.1
                            );
                        });
                    }
                }

                /* ══ 6. PUSH SEQUENCE — cards fly in from sides ══════════ */
                let pushLeft: HTMLElement | null = null, pushRight: HTMLElement | null = null;
                document.querySelectorAll<HTMLElement>('.double-bezel').forEach(c => {
                    if (c.textContent && c.textContent.includes('NEW PUSH'))          pushLeft = c;
                    if (c.textContent && c.textContent.includes('ANALYSIS COMPLETE')) pushRight = c;
                });
                if (pushLeft) gsap.fromTo(pushLeft,
                    { opacity: 0, x: -110, filter: 'blur(12px)' },
                    { opacity: 1, x: 0, filter: 'blur(0px)',
                      duration: 1.2, ease: EX,
                      scrollTrigger: { trigger: pushLeft, start: 'top 80%', once: true } }
                );
                if (pushRight) gsap.fromTo(pushRight,
                    { opacity: 0, x: 110, filter: 'blur(12px)' },
                    { opacity: 1, x: 0, filter: 'blur(0px)',
                      duration: 1.2, ease: EX, delay: 0.25,
                      scrollTrigger: { trigger: pushRight, start: 'top 80%', once: true } }
                );

                /* ══ 7. FEATURES BENTO — directional slides ══════════════ */
                const bigCard = document.querySelector<HTMLElement>('#features .md\\:col-span-7');
                if (bigCard) {
                    gsap.fromTo(bigCard,
                        { opacity: 0, x: -90, filter: 'blur(14px)' },
                        { opacity: 1, x: 0, filter: 'blur(0px)', duration: 1.3, ease: EX,
                          scrollTrigger: { trigger: '#features', start: 'top 70%', once: true } }
                    );
                }
                gsap.utils.toArray<HTMLElement>('#features .md\\:col-span-5 .double-bezel').forEach((c, i) => {
                    gsap.fromTo(c,
                        { opacity: 0, x: 90, filter: 'blur(14px)' },
                        { opacity: 1, x: 0, filter: 'blur(0px)',
                          duration: 1.3, ease: EX, delay: 0.18 + i * 0.18,
                          scrollTrigger: { trigger: '#features', start: 'top 70%', once: true } }
                    );
                });
                // Milestone rows cascade in
                gsap.utils.toArray<HTMLElement>('#features [class*="border-l-"]').forEach((row, i) => {
                    gsap.fromTo(row,
                        { opacity: 0, x: -24 },
                        { opacity: 1, x: 0, duration: 0.55, ease: E, delay: 0.5 + i * 0.05,
                          scrollTrigger: { trigger: row, start: 'top 90%', once: true } }
                    );
                });

                /* ══ 8. RADAR CHART — SVG stroke draw ════════════════════ */
                const radarPoly = document.querySelector<SVGPolygonElement>('#report svg polygon:last-of-type');
                if (radarPoly) {
                    // Calculate polygon perimeter dynamically
                    const ptsAttr = radarPoly.getAttribute('points');
                    const pts = ptsAttr ? ptsAttr.trim().split(/\s+/).map(p => {
                        const [x, y] = p.split(',').map(Number); return { x, y };
                    }) : [];
                    let perim = 0;
                    pts.forEach((p, i) => {
                        const q = pts[(i + 1) % pts.length];
                        perim += Math.hypot(q.x - p.x, q.y - p.y);
                    });

                    gsap.set(radarPoly, { strokeDasharray: perim, strokeDashoffset: perim });

                    const radarTrigger = { trigger: '#report', start: 'top 65%', once: true };

                    // Draw the polygon outline
                    gsap.to(radarPoly, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', scrollTrigger: radarTrigger });
                    // Fade in fill
                    gsap.fromTo(radarPoly, { fillOpacity: 0 }, { fillOpacity: 0.18, duration: 2, ease: 'power2.out', delay: 0.6, scrollTrigger: radarTrigger });

                    // Dots scale + pulse in
                    gsap.utils.toArray<SVGCircleElement>('#report svg circle').forEach((dot, i) => {
                        gsap.fromTo(dot,
                            { scale: 0, opacity: 0, transformOrigin: 'center center' },
                            { scale: 1, opacity: 1, duration: 0.5, ease: BACK, delay: 1.2 + i * 0.09,
                              scrollTrigger: radarTrigger }
                        );
                    });

                    // Center score number count-up
                    const scoreText = document.querySelector<SVGTextElement>('#report svg text[font-size="16"]');
                    if (scoreText && scoreText.textContent) {
                        const target = parseFloat(scoreText.textContent);
                        gsap.to({ v: 0 }, {
                            v: target,
                            onUpdate: function() {
                                scoreText.textContent = (this as any).targets()[0].v.toFixed(1);
                            },
                            duration: 2,
                            ease: 'power2.out',
                            delay: 1,
                            scrollTrigger: radarTrigger
                        });
                    }
                }

                /* ══ 9. SCORE BARS — width animation ════════════════════ */
                document.querySelectorAll<HTMLElement>('#report .score-card').forEach((card, i) => {
                    // Slide card in
                    gsap.fromTo(card,
                        { opacity: 0, x: 60, filter: 'blur(6px)' },
                        { opacity: 1, x: 0, filter: 'blur(0px)',
                          duration: 0.75, ease: E, delay: i * 0.065,
                          scrollTrigger: { trigger: card, start: 'top 88%', once: true } }
                    );
                    // Animate the inner progress bar
                    const bar = card.querySelector<HTMLElement>('[class*="rounded-full"]:last-child, .h-full');
                    if (bar) {
                        const tw = bar.style.width;
                        gsap.fromTo(bar, { width: '0%' },
                            { width: tw, duration: 1.4, ease: 'power2.out', delay: i * 0.065 + 0.2,
                              scrollTrigger: { trigger: card, start: 'top 88%', once: true } }
                        );
                    }
                });

                /* ══ 10. COMPARISON TABLE — row-by-row stagger ═══════════ */
                // Header
                gsap.fromTo('.cmp-table thead tr',
                    { opacity: 0, y: -20 },
                    { opacity: 1, y: 0, duration: 0.7, ease: E,
                      scrollTrigger: { trigger: '.cmp-table', start: 'top 78%', once: true } }
                );
                // Body rows
                gsap.utils.toArray<HTMLElement>('.cmp-table tbody tr').forEach((row, i) => {
                    gsap.fromTo(row,
                        { opacity: 0, x: -36, filter: 'blur(4px)' },
                        { opacity: 1, x: 0, filter: 'blur(0px)',
                          duration: 0.65, ease: E, delay: 0.15 + i * 0.1,
                          scrollTrigger: { trigger: '.cmp-table', start: 'top 78%', once: true } }
                    );
                });

                /* ══ 11. FINAL CTA — scale + glow ═══════════════════════ */
                const ctaBox = document.querySelector<HTMLElement>('#start .double-bezel');
                if (ctaBox) {
                    gsap.fromTo(ctaBox,
                        { opacity: 0, scale: 0.88, filter: 'blur(20px)' },
                        { opacity: 1, scale: 1, filter: 'blur(0px)',
                          duration: 1.5, ease: EX,
                          scrollTrigger: { trigger: '#start', start: 'top 75%', once: true } }
                    );
                }
                const ctaBtn = document.querySelector<HTMLElement>('#start .cta-btn');
                if (ctaBtn) {
                    gsap.fromTo(ctaBtn,
                        { opacity: 0, scale: 0.85, y: 20 },
                        { opacity: 1, scale: 1, y: 0,
                          duration: 1, ease: BACK, delay: 0.55,
                          scrollTrigger: { trigger: '#start', start: 'top 75%', once: true } }
                    );
                }

                /* ══ 12. FOOTER — column stagger ════════════════════════ */
                gsap.fromTo('footer .grid > *',
                    { opacity: 0, y: 40, filter: 'blur(6px)' },
                    { opacity: 1, y: 0, filter: 'blur(0px)',
                      stagger: 0.1, duration: 0.85, ease: E,
                      scrollTrigger: { trigger: 'footer', start: 'top 85%', once: true } }
                );

                /* ══ 13. PARALLAX — ambient backgrounds ═════════════════ */
                gsap.to('.ambient-orb', {
                    y: -160, ease: 'none',
                    scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 2.5 }
                });

                /* ══ 14. NAV — glass tint intensifies on scroll ══════════ */
                const navPill = document.querySelector<HTMLElement>('nav > div');
                if (navPill) {
                    ScrollTrigger.create({
                        start: 'top -60',
                        onToggle: self => {
                            navPill.style.background = self.isActive
                                ? 'rgba(5,5,5,0.85)' : 'rgba(10,10,10,0.65)';
                            navPill.style.boxShadow = self.isActive
                                ? 'inset 0 1px 0 rgba(255,255,255,0.06), 0 8px 40px rgba(0,0,0,0.7)'
                                : '';
                        }
                    });
                }

                /* ══ 15. SECTION TRANSITIONS — subtle scrub parallax ═════ */
                document.querySelectorAll<HTMLElement>('main > section:not(#device-showcase)').forEach(sec => {
                    gsap.fromTo(sec,
                        { '--sec-blur': '0px' } as any,
                        { ease: 'none',
                          scrollTrigger: {
                              trigger: sec, start: 'top bottom', end: 'top top',
                              scrub: 1,
                              onUpdate: self => {
                                  // Fade section slightly as it enters from below
                                  const prog = 1 - self.progress;
                                  if (prog > 0.05) sec.style.opacity = String(0.3 + prog * 0.7);
                                  else sec.style.opacity = '';
                              }
                          }
                        }
                    );
                });
            })();
        } catch (e) {
            console.error('LandingPage script error:', e);
        }

        return () => {
            ScrollTrigger.getAll().forEach(t => t.kill());
            document.body.classList.remove('gsap-active');
        };
    }, []);

    const handleLoginClick = (e: React.MouseEvent) => {
        e.preventDefault();
        navigate('/login');
    };

    return (
        <>
            {/* Noise texture overlay */}
            <div className="noise" aria-hidden="true"></div>

  {/* Top ambient glow (sections below hero) */}
  <div className="ambient-orb w-[600px] h-[600px]"
       style={{ top: "100vh", left: "50%", transform: "translateX(-50%)", background: "radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 65%)", filter: "blur(120px)" }}
       aria-hidden="true"></div>

  {/* ═══════════════════════════════════════════════════\n       NAVIGATION\n  ═══════════════════════════════════════════════════ */}
  <nav className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4" aria-label="Main navigation">
    <div className="glass-pill rounded-full px-5 py-3 flex items-center gap-6 t">
      {/* Logo */}
      <div className="flex items-center gap-2.5 shrink-0">
        <iconify-icon icon="solar:code-square-bold-duotone" className="text-[#6366f1] text-[22px]"></iconify-icon>
        <span className="font-bold text-[17px] tracking-tight">DevXP</span>
        <span className="hidden sm:inline-block font-mono text-[10px] tracking-widest uppercase text-white/55 border border-white/10 rounded-full px-2 py-0.5">
          Capstone · 2026
        </span>
      </div>
      {/* Links */}
      <div className="hidden md:flex items-center gap-5 text-sm text-gray-400 font-medium">
        <a href="#how-it-works" className="hover:text-white t">작동 방식</a>
        <a href="#features" className="hover:text-white t">대시보드</a>
        <a href="#learning" className="hover:text-white t">학습 자료</a>
        <a href="#qa" className="hover:text-white t">질문 게시판</a>
        <a href="#report" className="hover:text-white t">AI 리포트</a>
        <a href="#ranking" className="hover:text-white t">XP 랭킹</a>
      </div>
      {/* CTA */}
      <a href="#start" onClick={handleLoginClick}
         className="cta-btn motion-cta hidden md:flex items-center gap-2 bg-[#6366f1] text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-[#4f46e5]"
         data-icon-swap-hover>
        <span className="t-icon-swap" data-state="a" aria-hidden="true">
          <iconify-icon className="t-icon" data-icon="a" icon="solar:github-bold"></iconify-icon>
          <iconify-icon className="t-icon" data-icon="b" icon="solar:check-circle-bold"></iconify-icon>
        </span>
        <span>GitHub 연동</span>
        <span className="motion-arrow" aria-hidden="true">
          <iconify-icon icon="solar:arrow-right-linear"></iconify-icon>
        </span>
      </a>
    </div>
  </nav>

  <main>
    {/* ═══════════════════════════════════════════════════\n         SECTION 1 · HERO\n    ═══════════════════════════════════════════════════ */}
    <section className="hero-section relative flex flex-col items-center justify-center text-center min-h-[100dvh] px-4"
             style={{ overflow: "visible" }}>

      {/* ── Custom Hero Effect: watermark-free ambient motion ── */}
      <div className="absolute z-0" aria-hidden="true" id="hero-effect-wrap"
           style={{ inset: "-12% 0 -6% 0" }}>
        <div className="hero-effect-shell">
          <div className="hero-flow"></div>
          <div className="hero-beam hero-beam-a"></div>
          <div className="hero-beam hero-beam-b"></div>
          <div className="hero-orb hero-orb-a"></div>
          <div className="hero-orb hero-orb-b"></div>
          <div className="hero-orb hero-orb-c"></div>
          <div className="hero-sparkles"></div>
        </div>
        {/* 레이어 1: 방사형 비네팅 — 가장자리를 어둡게, 중앙은 이펙트 노출 */}
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 95% 80% at 50% 44%,\n            rgba(5,5,5,0.00) 25%,\n            rgba(5,5,5,0.20) 70%,\n            rgba(5,5,5,0.55) 100%\n          )" }}></div>
        {/* 레이어 2: 하단 선형 페이드 — 다음 섹션과 자연스럽게 연결 */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom,\n            rgba(5,5,5,0.10)  0%,\n            rgba(5,5,5,0.00) 15%,\n            rgba(5,5,5,0.00) 55%,\n            rgba(5,5,5,0.60) 78%,\n            rgba(5,5,5,1.00) 96%\n          )" }}></div>
      </div>

      {/* ── 텍스트 뒤 depth glow: 카드 없이 가독성 확보 ── */}
      <div aria-hidden="true" style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -52%)", width: "min(820px, 92vw)", height: "520px", background: "radial-gradient(ellipse at center,\n          rgba(5,5,5,0.40) 0%,\n          rgba(5,5,5,0.15) 45%,\n          transparent 72%\n        )", pointerEvents: "none", zIndex: "1", filter: "blur(18px)" }}></div>

      {/* ── 콘텐츠: 이펙트 속에 녹아든 텍스트 ── */}
      <div className="reveal relative z-10 w-full max-w-3xl mx-auto"
           style={{ transitionDelay: "80ms", marginTop: "-30px" }}>

        {/* Eyebrow */}
        <div className="inline-flex flex-wrap items-center justify-center max-w-full gap-2 bg-[#6366f1]/10 text-[#a5b4fc] border border-[#6366f1]/20 rounded-full px-4 py-1.5 mb-8">
          <span className="font-mono text-xs uppercase tracking-[0.2em] font-medium">
            LXP for Developers
          </span>
          <span className="w-1 h-1 rounded-full bg-[#6366f1]"></span>
          <span className="font-mono text-xs uppercase tracking-[0.2em] font-medium opacity-70">
            Learning Experience Platform
          </span>
        </div>

        {/* Headline */}
        <h1 className="text-[2.15rem] sm:text-6xl lg:text-[4.5rem] font-bold leading-[1.08] text-gradient-soft mb-6">
          GitHub 프로젝트를<br/>AI 로드맵으로 성장 관리
        </h1>

        {/* Sub copy */}
        <p className="text-base sm:text-lg text-white/50 max-w-[22rem] sm:max-w-md mx-auto leading-relaxed mb-10">
          레포 연결 → AI 분석 →<br className="sm:hidden"/> 로드맵/리포트/퀘스트/XP 흐름을<br className="hidden sm:block"/>
          데스크탑 대시보드에서 확인합니다.
        </p>

        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/25 px-4 py-2 mb-4 text-xs sm:text-sm text-white/70 backdrop-blur-xl">
          <iconify-icon icon="ph:robot-bold" className="text-[#a5b4fc]"></iconify-icon>
          <span
            className="t-text-swap font-medium"
            data-text-swap
            data-texts='["AI가 레포 구조를 분석 중", "로드맵 후보를 정렬 중", "AI 리포트 생성 준비 완료"]'>AI가 레포 구조를 분석 중</span>
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a href="#start" onClick={handleLoginClick}
             className="cta-btn motion-cta w-full max-w-[358px] sm:w-auto sm:max-w-none bg-[#6366f1] text-white rounded-full px-8 py-3.5 flex items-center justify-center gap-3 text-base font-bold hover:bg-[#4f46e5]"
             data-icon-swap-hover>
            <span className="t-icon-swap text-lg" data-state="a" aria-hidden="true">
              <iconify-icon className="t-icon" data-icon="a" icon="solar:github-bold"></iconify-icon>
              <iconify-icon className="t-icon" data-icon="b" icon="solar:rocket-2-bold"></iconify-icon>
            </span>
            <span>GitHub으로 시작하기</span>
            <span className="cta-icon-wrap motion-arrow w-6 h-6 rounded-full bg-black/15 flex items-center justify-center">
              <iconify-icon icon="solar:arrow-right-linear" className="text-sm"></iconify-icon>
            </span>
          </a>
          <a href="#how-it-works"
             className="w-full max-w-[358px] sm:w-auto sm:max-w-none rounded-full px-8 py-3.5 flex items-center justify-center gap-2 text-base font-medium
                    text-white/60 hover:text-white border border-white/10 hover:border-white/22 t">
            <iconify-icon icon="solar:play-circle-linear" className="text-lg"></iconify-icon>
            작동 방식 보기
          </a>
        </div>
      </div>

      {/* Indigo Glow Bar: Hero ↔ Problem 전환 글로우 */}
      <div aria-hidden="true" style={{ position: "absolute", bottom: "-80px", left: "50%", transform: "translateX(-50%)", width: "70%", height: "200px", zIndex: "2", pointerEvents: "none", background: "radial-gradient(ellipse 60% 50% at 50% 50%,\n          rgba(99,102,241,0.40) 0%,\n          rgba(168,85,247,0.22) 38%,\n          rgba(56,189,248,0.10) 60%,\n          transparent 80%)", filter: "blur(40px)", animation: "heroGlowPulse 6s ease-in-out infinite alternate" }}></div>

      {/* Bleed: 다음 섹션과 자연스럽게 연결 */}
      <div className="hero-fade-bottom" aria-hidden="true" style={{ position: "absolute", bottom: "-220px", left: "-6%", right: "-6%", height: "440px", zIndex: "1", pointerEvents: "none", background: "radial-gradient(ellipse 82% 60% at 32% 10%, rgba(99,102,241,0.34) 0%, rgba(99,102,241,0.13) 46%, transparent 76%),\n          radial-gradient(ellipse 72% 60% at 74% 24%, rgba(168,85,247,0.26) 0%, rgba(56,189,248,0.14) 50%, transparent 78%),\n          linear-gradient(105deg, transparent 16%, rgba(99,102,241,0.10) 38%, rgba(56,189,248,0.08) 50%, rgba(168,85,247,0.10) 62%, transparent 84%),\n          linear-gradient(to bottom, rgba(5,5,5,0) 0%, rgba(5,5,5,0.28) 44%, rgba(5,5,5,0.84) 78%, #050505 100%)", filter: "blur(28px)", WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 14%, #000 82%, transparent 100%)", maskImage: "linear-gradient(to bottom, transparent 0%, #000 14%, #000 82%, transparent 100%)" }}></div>
    </section>





    {/* ═══════════════════════════════════════════════════\n         SECTION 2 · PROBLEM\n    ═══════════════════════════════════════════════════ */}
    <section id="problem" className="py-24 md:py-40 px-4 max-w-7xl mx-auto relative z-10">
      {/* Aurora glow: Hero 의 잔향이 살짝 남아있는 듯한 효과 */}
      <div aria-hidden="true" className="absolute -top-44 left-1/2 -translate-x-1/2 w-[min(1040px,96vw)] h-80 pointer-events-none -z-10"
           style={{ background: "radial-gradient(ellipse 62% 52% at 36% 34%, rgba(99,102,241,0.22) 0%, rgba(99,102,241,0.09) 46%, transparent 76%), radial-gradient(ellipse 58% 46% at 70% 42%, rgba(168,85,247,0.18) 0%, rgba(56,189,248,0.10) 48%, transparent 78%)", filter: "blur(48px)" }}></div>

      <div className="reveal mb-14">
        <div className="eyebrow mb-4">// THE PROBLEM</div>
        <h2 className="text-3xl md:text-5xl font-bold leading-snug">혹시 이런 적, 있으세요?</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Pain 1 */}
        <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "100ms" }}>
          <div className="double-bezel-inner p-8 h-full flex items-start gap-5">
            <div className="shrink-0 mt-0.5 w-11 h-11 rounded-2xl bg-[#6366f1]/10 border border-[#6366f1]/20 flex items-center justify-center text-[#6366f1]"
                 style={{ boxShadow: "0 0 16px rgba(99,102,241,0.12)" }}>
              <iconify-icon icon="solar:graph-down-linear" className="text-xl"></iconify-icon>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-2 leading-snug">"코드는 매일 짰는데 내가 얼마나 성장했는지 모르겠다"</h3>
              <p className="text-gray-400 text-sm leading-relaxed">GitHub 잔디는 채워지는데, 정작 무엇을 배웠는지 증명할 길이 없습니다.</p>
            </div>
          </div>
        </div>

        {/* Pain 2 */}
        <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "200ms" }}>
          <div className="double-bezel-inner p-8 h-full flex items-start gap-5">
            <div className="shrink-0 mt-0.5 w-11 h-11 rounded-2xl bg-[#6366f1]/10 border border-[#6366f1]/20 flex items-center justify-center text-[#6366f1]"
                 style={{ boxShadow: "0 0 16px rgba(99,102,241,0.12)" }}>
              <iconify-icon icon="solar:document-text-linear" className="text-xl"></iconify-icon>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-2 leading-snug">방치되는 노션·트렐로 체크리스트</h3>
              <p className="text-gray-400 text-sm leading-relaxed">작성하는 것조차 일이 됩니다. 절반은 비어있고, 절반은 거짓말입니다.</p>
            </div>
          </div>
        </div>

        {/* Pain 3 */}
        <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "300ms" }}>
          <div className="double-bezel-inner p-8 h-full flex items-start gap-5">
            <div className="shrink-0 mt-0.5 w-11 h-11 rounded-2xl bg-[#6366f1]/10 border border-[#6366f1]/20 flex items-center justify-center text-[#6366f1]"
                 style={{ boxShadow: "0 0 16px rgba(99,102,241,0.12)" }}>
              <iconify-icon icon="solar:hourglass-line-linear" className="text-xl"></iconify-icon>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-2 leading-snug">리팩토링 타이밍을 놓친다</h3>
              <p className="text-gray-400 text-sm leading-relaxed">코드가 무거워진 줄도 몰랐다가, 새 기능을 못 붙여 멈춥니다.</p>
            </div>
          </div>
        </div>

        {/* Pain 4 */}
        <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "400ms" }}>
          <div className="double-bezel-inner p-8 h-full flex items-start gap-5">
            <div className="shrink-0 mt-0.5 w-11 h-11 rounded-2xl bg-[#6366f1]/10 border border-[#6366f1]/20 flex items-center justify-center text-[#6366f1]"
                 style={{ boxShadow: "0 0 16px rgba(99,102,241,0.12)" }}>
              <iconify-icon icon="solar:chat-square-linear" className="text-xl"></iconify-icon>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-2 leading-snug">코드 리뷰는 받고 싶은데 받을 곳이 없다</h3>
              <p className="text-gray-400 text-sm leading-relaxed">시니어도, 동료도, 멘토도 없는 1인 사이드 프로젝트의 외로움.</p>
              {/* ⬇️ 추가 */}
              <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#a5b4fc]">
                <iconify-icon icon="solar:arrow-right-linear"></iconify-icon>
                <a href="#qa" className="hover:text-white transition-colors">질문 게시판에서 질문하기</a>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>


    {/* ═══════════════════════════════════════════════════\n         SECTION 3 · HOW IT WORKS\n    ═══════════════════════════════════════════════════ */}
    <section id="how-it-works" className="py-24 md:py-40 px-4 relative z-10">
      <div className="max-w-7xl mx-auto">

        <div className="reveal text-center mb-20">
          <div className="eyebrow-accent mb-4">// HOW IT WORKS</div>
          <h2 className="text-3xl md:text-5xl font-bold leading-snug">
            분석 결과를 <span className="text-gradient">한 화면에서 확인합니다.</span><br />프로젝트 흐름을 놓치지 마세요.
          </h2>
        </div>

        {/* Steps grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative">

          {/* Desktop connecting line */}
          <div className="motion-step-line hidden lg:block absolute top-[3.75rem] left-[calc(12.5%+2rem)] right-[calc(12.5%+2rem)] h-px
                      bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none"></div>

          {/* Step 01 */}
          <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "100ms" }}>
            <div className="double-bezel-inner p-7 flex flex-col h-full relative">
              <span className="t-success-check step-check" data-state="out" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <div className="font-mono text-4xl font-bold text-gradient mb-7 leading-none">01</div>
              <iconify-icon icon="solar:add-folder-linear" className="text-2xl text-gray-400 mb-4"></iconify-icon>
              <h3 className="text-lg font-bold mb-3">프로젝트 등록</h3>
              <p className="text-gray-400 text-sm leading-relaxed">프로젝트 정보와 GitHub 저장소, 브랜치를 선택해 프로젝트를 생성합니다.</p>
            </div>
          </div>

          {/* Step 02 */}
          <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "200ms" }}>
            <div className="double-bezel-inner p-7 flex flex-col h-full relative">
              <span className="t-success-check step-check" data-state="out" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <div className="font-mono text-4xl font-bold text-gradient mb-7 leading-none">02</div>
              <iconify-icon icon="solar:diagram-down-linear" className="text-2xl text-[#6366f1] mb-4"></iconify-icon>
              <h3 className="text-lg font-bold mb-3">로드맵 자동 생성</h3>
              <p className="text-gray-400 text-sm leading-relaxed">AI 분석 결과 기반 phase와 milestone 로드맵을 제공합니다.</p>
            </div>
          </div>

          {/* Step 03 */}
          <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "300ms" }}>
            <div className="double-bezel-inner p-7 flex flex-col h-full relative">
              <span className="t-success-check step-check" data-state="out" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <div className="font-mono text-4xl font-bold text-gradient mb-7 leading-none">03</div>
              <iconify-icon icon="solar:upload-square-linear" className="text-2xl text-gray-400 mb-4"></iconify-icon>
              <h3 className="text-lg font-bold mb-3">개발 및 Push</h3>
              <p className="text-gray-400 text-sm leading-relaxed">별도 작성·체크 없이 평소처럼 코드를 푸시하세요.</p>
            </div>
          </div>

          {/* Step 04 */}
          <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "400ms" }}>
            <div className="double-bezel-inner p-7 flex flex-col h-full relative">
              <span className="t-success-check step-check" data-state="out" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <div className="font-mono text-4xl font-bold text-gradient mb-7 leading-none">04</div>
              <iconify-icon icon="solar:check-circle-bold-duotone" className="text-2xl text-[#6366f1] mb-4"></iconify-icon>
              <h3 className="text-lg font-bold mb-3">AI 분석 결과 확인</h3>
              <p className="text-gray-400 text-sm leading-relaxed">분석 완료 후 로드맵 상태와 프로젝트 리포트를 확인합니다.</p>
            </div>
          </div>

        </div>
      </div>
    </section>


    {/* ═══════════════════════════════════════════════════\n         SECTION · USE CASES\n    ═══════════════════════════════════════════════════ */}
    <section id="use-cases" className="py-20 md:py-28 px-4 max-w-7xl mx-auto relative z-10">

  <div className="reveal mb-12 text-center">
    <div className="eyebrow mb-4">// FOR EVERYONE</div>
    <h2 className="text-3xl md:text-4xl font-bold leading-snug">
      <span className="text-gradient">개인부터 팀까지,</span><br/>
      성장이 필요한 모든 개발자에게.
    </h2>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

    {/* Use Case 1: Solo */}
    <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "100ms" }}>
      <div className="double-bezel-inner p-7 h-full flex flex-col">
        <div className="w-12 h-12 rounded-2xl bg-[#6366f1]/10 border border-[#6366f1]/20 flex items-center justify-center text-[#6366f1] mb-5">
          <iconify-icon icon="solar:user-bold-duotone" className="text-xl"></iconify-icon>
        </div>
        <div className="font-mono text-xs uppercase tracking-widest text-[#a5b4fc] mb-2">SOLO</div>
        <h3 className="text-lg font-bold mb-3">사이드 프로젝트 개인 개발자</h3>
        <p className="text-gray-400 text-sm leading-relaxed mb-4 flex-1">
          혼자 만드는 프로젝트도 진척과 성장을 측정 가능합니다.
          분석 결과를 자기 성장 기록으로 확인할 수 있습니다.
        </p>
        <div className="flex flex-wrap gap-1.5">
          <span className="text-xs font-mono px-2 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-gray-400">취준생</span>
          <span className="text-xs font-mono px-2 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-gray-400">주니어</span>
          <span className="text-xs font-mono px-2 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-gray-400">사이드 프로젝트</span>
        </div>
      </div>
    </div>

    {/* Use Case 2: Team */}
    <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "200ms" }}>
      <div className="double-bezel-inner p-7 h-full flex flex-col relative overflow-hidden">
        {/* Recommended ribbon */}
        <span className="t-badge use-reco-badge" data-open="false">
          <span className="t-badge-dot">추천</span>
        </span>
        <div className="w-12 h-12 rounded-2xl bg-[#a855f7]/10 border border-[#a855f7]/20 flex items-center justify-center text-[#a855f7] mb-5">
          <iconify-icon icon="solar:users-group-rounded-bold-duotone" className="text-xl"></iconify-icon>
        </div>
        <div className="font-mono text-xs uppercase tracking-widest text-[#c4b5fd] mb-2">TEAM</div>
        <h3 className="text-lg font-bold mb-3">캡스톤·동아리·사이드 팀</h3>
        <p className="text-gray-400 text-sm leading-relaxed mb-4 flex-1">
          팀원 초대, 11종 역할 선택, 프로젝트 단위 로드맵과 팀원 초대 흐름을 함께 확인.
        </p>
        <div className="flex flex-wrap gap-1.5">
          <span className="text-xs font-mono px-2 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-gray-400">캡스톤</span>
          <span className="text-xs font-mono px-2 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-gray-400">동아리</span>
          <span className="text-xs font-mono px-2 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-gray-400">팀 프로젝트</span>
        </div>
      </div>
    </div>

    {/* Use Case 3: Bootcamp */}
    <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "300ms" }}>
      <div className="double-bezel-inner p-7 h-full flex flex-col">
        <div className="w-12 h-12 rounded-2xl bg-[#10b981]/10 border border-[#10b981]/20 flex items-center justify-center text-[#10b981] mb-5">
          <iconify-icon icon="solar:book-2-bold-duotone" className="text-xl"></iconify-icon>
        </div>
        <div className="font-mono text-xs uppercase tracking-widest text-[#6ee7b7] mb-2">EDUCATION</div>
        <h3 className="text-lg font-bold mb-3">부트캠프·대학 수업</h3>
        <p className="text-gray-400 text-sm leading-relaxed mb-4 flex-1">
          학생은 프로젝트 분석 결과와 학습 라이브러리로 약점을 보완.
          프로젝트 분석 결과를 바탕으로 학습 방향을 확인.
        </p>
        <div className="flex flex-wrap gap-1.5">
          <span className="text-xs font-mono px-2 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-gray-400">부트캠프</span>
          <span className="text-xs font-mono px-2 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-gray-400">대학 수업</span>
          <span className="text-xs font-mono px-2 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-gray-400">PBL 수업</span>
        </div>
      </div>
    </div>

  </div>

    </section>

    {/* ═══════════════════════════════════════════════════\n         SECTION 1.5 · DESKTOP DASHBOARD SHOWCASE\n    ═══════════════════════════════════════════════════ */}
    <section id="device-showcase" style={{ height: "240vh", marginTop: "-80px" }} className="relative">
      <div id="device-pin" className="sticky top-0 h-screen overflow-hidden flex items-center justify-center"
           style={{ background: "var(--bg-body)" }}>

        <div id="ds-glow" className="absolute rounded-full pointer-events-none"
             style={{ width: "700px", height: "700px", background: "radial-gradient(circle,rgba(99,102,241,0.22) 0%,transparent 65%)", filter: "blur(90px)", opacity: "0" }}></div>

        <div id="ds-headline" className="absolute z-20 text-center max-w-2xl px-6 pointer-events-none select-none">
          <div className="eyebrow-accent mb-5">// 데스크탑 대시보드</div>
          <h2 className="text-4xl sm:text-6xl font-bold leading-tight tracking-tight">
            <span className="text-gradient-soft">레포 연결부터 성장 지표까지</span><br />
            <span style={{ color: "#fff" }}>한 화면에서 확인합니다.</span>
          </h2>
        </div>

        <div id="ds-device" className="relative z-10 w-[min(1400px,96vw)]">
          <div className="desktop-shell rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0a0a12]"
               style={{ boxShadow: "0 50px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)" }}>

            {/* 윈도우 타이틀바 */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#0f0f18] border-b border-white/[0.10]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
              </div>
              <div className="text-xs text-gray-400 font-medium">DevXP Master Dashboard</div>
              <div className="text-xs text-gray-500">React · Vite · TypeScript</div>
            </div>

            {/* 3컬럼 본문 */}
            <div className="grid grid-cols-[220px_1fr_340px] min-h-[620px]">

              {/* ═══ 좌측 사이드바 ═══ */}
              <aside className="bg-[#0f0f18] border-r border-white/[0.08] p-4 flex flex-col justify-between">
                <div>
                  {/* 로고 */}
                  <div className="flex items-center gap-2 mb-5 px-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                      <iconify-icon icon="ph:cube-bold" width="18" className="text-white"></iconify-icon>
                    </div>
                    <span className="text-white font-bold text-sm">DevXP</span>
                  </div>

                  {/* 메인 로비로 돌아가기 버튼 */}
                  <button className="w-full text-left text-xs text-gray-400 py-2.5 px-3 mb-4 rounded-lg bg-white/[0.05] hover:bg-white/[0.06] transition border border-white/[0.08]">
                    메인 로비로 돌아가기
                  </button>

                  {/* 메뉴 */}
                  <nav className="space-y-1">
                    {/* 액티브: 마스터 대시보드 */}
                    <div className="relative">
                      <div className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-indigo-400 rounded-r"></div>
                      <button className="w-full text-left text-sm font-semibold text-white py-2 px-3 rounded-lg bg-indigo-500/15">
                        마스터 대시보드  <span className="text-xs text-gray-400 float-right">▾</span>
                      </button>
                    </div>

                    {/* 서브메뉴 (들여쓰기) */}
                    <div className="pl-3 pt-1 space-y-0.5">
                      <button className="w-full text-left text-xs text-gray-400 py-1.5 px-3 rounded-md hover:bg-white/[0.04]">프로젝트 로드맵 </button>
                      <button className="w-full text-left text-xs text-gray-400 py-1.5 px-3 rounded-md hover:bg-white/[0.04]">퀘스트 ⚔️</button>
                      <button className="w-full text-left text-xs text-gray-400 py-1.5 px-3 rounded-md hover:bg-white/[0.04]">AI 정밀 코칭 리포트 </button>
                      <button className="w-full text-left text-xs text-gray-400 py-1.5 px-3 rounded-md hover:bg-white/[0.04]">학습 라이브러리 </button>
                    </div>
                  </nav>
                </div>

                {/* 로그아웃 */}
                <button className="text-left text-xs text-red-400 py-2 px-3 rounded-md hover:bg-red-500/10 transition">
                  로그아웃 
                </button>
              </aside>

              {/* ═══ 중앙 메인 콘텐츠 ═══ */}
              <main className="p-7 space-y-5 overflow-hidden bg-[#14141c]">
                {/* 페이지 헤더 */}
                <header>
                  <h3 className="text-2xl font-bold text-white mb-1">대시보드 <span></span></h3>
                  <p className="text-xs text-gray-400">나의 학습 현황과 AI 코칭 분석을 한눈에 확인하세요.</p>
                </header>

                {/* 카드 1: 프로젝트 로드맵 */}
                <div className="dashboard-pop-card rounded-xl border border-white/[0.10] bg-white/[0.045] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-white">프로젝트 로드맵 </h4>
                    <button className="text-xs text-indigo-300 hover:text-indigo-200">전체 로드맵 보기 ›</button>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-400">전체 달성률</span>
                    <span className="text-xs font-bold text-indigo-300 t-digit-group" data-digit-pop data-digit-value="0%">0%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.05] overflow-hidden mb-4">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" style={{ width: "0%" }}></div>
                  </div>
                  <div className="text-center text-xs text-gray-400 py-2">모든 Phase를 완료했습니다! </div>
                </div>

                {/* 카드 2: AI 정밀 코칭 리포트 */}
                <div className="dashboard-pop-card rounded-xl border border-white/[0.10] bg-white/[0.045] p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500/30 to-violet-500/30 flex items-center justify-center">
                        <iconify-icon icon="ph:robot-bold" width="20" className="text-indigo-300"></iconify-icon>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">AI 정밀 코칭 리포트</h4>
                        <p className="text-xs text-gray-400 mt-0.5">아직 정밀 분석 리포트가 없습니다</p>
                      </div>
                    </div>
                    <button className="text-xs px-3 py-1.5 rounded-md bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-medium">전체 리포트 분석</button>
                  </div>
                  <div className="mt-4 pt-4 border-t border-white/[0.08]">
                    <div className="flex items-start gap-2 mb-2">
                      <span className="t-success-check dashboard-check" data-state="out" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                          <path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      <div>
                        <p className="text-xs font-bold text-white">
                          <span
                            className="t-text-swap"
                            data-text-swap
                            data-texts='["AI가 프로젝트를 분석하고 있습니다", "성장 데이터를 정규화하는 중", "분석 완료 · 리포트 준비됨"]'>AI가 프로젝트를 분석하고 있습니다</span>
                        </p>
                        <p className="text-xs text-gray-400 mt-1">첫 분석은 최대 2분 정도 소요됩니다. 잠시만 기다려 주세요.</p>
                      </div>
                    </div>
                    <button className="text-xs text-indigo-300 mt-2">새로고침</button>
                  </div>
                </div>
              </main>

              {/* ═══ 우측 사이드 위젯 ═══ */}
              <aside className="bg-[#0f0f18] border-l border-white/[0.08] p-4 space-y-4">

                {/* 위젯 1: XP 게이지 */}
                <div className="dashboard-pop-card rounded-xl border border-white/[0.10] bg-white/[0.045] p-4">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                      <span className="w-2 h-2 rounded-full bg-indigo-400/60"></span>
                      <span className="w-2 h-2 rounded-full bg-indigo-400/40"></span>
                      <span className="w-2 h-2 rounded-full bg-indigo-400/30"></span>
                      <span className="w-2 h-2 rounded-full bg-indigo-400/20"></span>
                    </div>
                    <div className="flex gap-1 items-center">
                      <span className="text-xs px-1.5 py-0.5 rounded bg-white/[0.05] text-white font-bold">Lv.1</span>
                      <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">상위 20%</span>
                    </div>
                  </div>
                  <div className="h-1 rounded-full bg-white/[0.05] mb-1.5">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" style={{ width: "0%" }}></div>
                  </div>
                  <p className="text-xs text-gray-400 text-right">
                    <span className="t-digit-group" data-digit-pop data-digit-value="0 / 100 XP">0 / 100 XP</span>
                  </p>
                </div>

                {/* 위젯 2: 성장 데이터 분석 */}
                <div className="dashboard-pop-card rounded-xl border border-white/[0.10] bg-white/[0.045] p-4">
                  <h5 className="text-xs font-bold text-white mb-3 flex items-center gap-1.5">
                    성장 데이터 분석 <span></span>
                  </h5>
                  <p className="text-xs text-gray-400 mb-3 leading-relaxed">AI 분석 완료 후 카테고리별 점수가 표시됩니다.</p>

                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-400">카테고리별 점수</span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300">분석 대기</span>
                  </div>

                  {/* 5개 카테고리 칩 (가로 균등) */}
                  <div className="grid grid-cols-5 gap-1 mb-3">
                    <div className="text-center py-1.5 px-0.5 rounded bg-white/[0.05] text-xs text-gray-400">아키텍처</div>
                    <div className="text-center py-1.5 px-0.5 rounded bg-white/[0.05] text-xs text-gray-400">코드품질</div>
                    <div className="text-center py-1.5 px-0.5 rounded bg-white/[0.05] text-xs text-gray-400">성능</div>
                    <div className="text-center py-1.5 px-0.5 rounded bg-white/[0.05] text-xs text-gray-400">테스트</div>
                    <div className="text-center py-1.5 px-0.5 rounded bg-white/[0.05] text-xs text-gray-400">신뢰성</div>
                  </div>

                  <div className="pt-2 border-t border-white/[0.08] flex items-start gap-1.5">
                    <span className="text-indigo-400 text-xs">✨</span>
                    <p className="text-xs text-gray-400 leading-relaxed">AI 정밀 분석 후 카테고리별 개선 인사이트가 표시됩니다.</p>
                  </div>
                </div>

                {/* 위젯 3: AI 퀘스트 제안 */}
                <div className="dashboard-pop-card rounded-xl border border-white/[0.10] bg-white/[0.045] p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="text-xs font-bold text-white flex items-center gap-1.5">AI 퀘스트 제안 <span></span></h5>
                    <button className="text-xs text-indigo-300">전체 보기 ›</button>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">AI가 코드를 분석하고 개선 퀘스트를 제안합니다.</p>
                  <p className="text-xs text-gray-400 text-center py-3">현재 AI 제안 퀘스트가 없습니다.</p>
                </div>

              </aside>
            </div>

            {/* 하단 푸터 (Reset Flow) */}
            <div className="flex justify-end px-4 py-2 bg-[#0a0a12] border-t border-white/[0.08]">
              <button className="text-xs text-gray-400 px-2 py-1 rounded hover:bg-white/[0.04]">⊙ Reset Flow</button>
            </div>

          </div>
        </div>

        <div id="ds-caption" className="absolute bottom-12 z-20 text-center pointer-events-none select-none">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-400 font-semibold">
            실제 서비스는 데스크탑 우선 웹 대시보드입니다.
          </p>
          <div className="flex justify-center gap-2 mt-4">
            <div className="w-1.5 h-1.5 rounded-full bg-[#6366f1]/60"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-[#6366f1]/30"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-[#6366f1]/15"></div>
          </div>
        </div>

      </div>
    </section>


    {/* ═══════════════════════════════════════════════════\n         SECTION 6 · CORE FEATURES (BENTO GRID)\n    ═══════════════════════════════════════════════════ */}
    <section id="features" className="py-24 md:py-40 px-4 max-w-7xl mx-auto relative z-10">

      <div className="reveal mb-14">
        <div className="eyebrow mb-4">// CORE SYSTEM</div>
        <h2 className="text-3xl md:text-5xl font-bold leading-snug">
          AI 분석과 게이미피케이션을 결합한<br />개발자 성장 대시보드.
        </h2>
      </div>

      {/* Bento grid: 12 col */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">

        {/* Big card (7 col) — AI Roadmap */}
        <div id="roadmap" className="reveal md:col-span-7 double-bezel motion-card t-resize scroll-mt-28" style={{ transitionDelay: "100ms" }}>
          <div className="double-bezel-inner p-8 md:p-10 h-full flex flex-col">

            <div className="mb-8">
              <div className="w-12 h-12 rounded-2xl bg-[#6366f1]/10 border border-[#6366f1]/20 flex items-center justify-center text-[#6366f1] mb-6"
                   style={{ boxShadow: "0 0 20px rgba(99,102,241,0.1)" }}>
                <iconify-icon icon="solar:diagram-down-linear" className="text-xl"></iconify-icon>
              </div>
              <h3 className="text-2xl font-bold mb-4">AI 자동 생성 로드맵</h3>
              <p className="text-gray-400 leading-relaxed text-base max-w-md">
                AI가 프로젝트 흐름을 읽고,
                지금 끝낸 일과 다음에 할 일을
                <strong className="text-white">Phase와 Milestone</strong>으로 정리합니다.
              </p>
            </div>

            {/* Phase + Milestone tree */}
            <div className="mt-auto">
              <div className="relative pl-4 border-l border-white/[0.08] space-y-5">

                {/* Phase 1 — complete */}
                <div className="relative">
                  <div className="absolute -left-[19px] top-5 w-4 h-px bg-white/[0.08]"></div>
                  <div className="bg-white/[0.05] border border-white/[0.07] rounded-2xl p-5">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-bold text-sm text-white">PHASE 1 — 핵심 흐름 성립</span>
                      <span className="font-mono text-xs text-emerald-400">[✓ 완료]</span>
                    </div>
                    <div className="space-y-2 pl-2">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-px bg-white/[0.08]"></div>
                        <div className="flex-1 bg-black/50 border border-white/[0.08] border-l-2 border-l-emerald-500 rounded-xl px-4 py-2.5 flex justify-between items-center">
                          <span className="text-xs text-gray-300">M1. push 수신 시 내부 작업 단위 생성</span>
                          <span className="font-mono text-xs text-emerald-400 ml-3 shrink-0">[ACHIEVED]</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-px bg-white/[0.08]"></div>
                        <div className="flex-1 bg-black/50 border border-white/[0.08] border-l-2 border-l-emerald-500 rounded-xl px-4 py-2.5 flex justify-between items-center">
                          <span className="text-xs text-gray-300">M2. repository 맥락 검증 통과</span>
                          <span className="font-mono text-xs text-emerald-400 ml-3 shrink-0">[ACHIEVED]</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Phase 2 — in progress */}
                <div className="relative">
                  <div className="absolute -left-[19px] top-5 w-4 h-px bg-white/[0.08]"></div>
                  <div className="bg-white/[0.05] border border-white/[0.07] rounded-2xl p-5">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-bold text-sm text-white">PHASE 2 — 처리 결과 제공</span>
                      <span className="font-mono text-xs text-[#6366f1] animate-pulse">[⚡ 진행 중 · 1/2]</span>
                    </div>
                    <div className="space-y-2 pl-2">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-px bg-white/[0.08]"></div>
                        <div className="flex-1 bg-black/50 border border-white/[0.08] border-l-2 border-l-emerald-500 rounded-xl px-4 py-2.5 flex justify-between items-center">
                          <span className="text-xs text-gray-300">M3. 분석 결과를 사용자가 조회할 수 있다</span>
                          <span className="font-mono text-xs text-emerald-400 ml-3 shrink-0">[ACHIEVED]</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-px bg-white/[0.08]"></div>
                        <div className="flex-1 bg-black/50 border border-[#6366f1]/20 border-l-2 border-l-[#6366f1] rounded-xl px-4 py-2.5 flex justify-between items-center"
                             style={{ boxShadow: "inset 0 0 12px rgba(99,102,241,0.04)" }}>
                          <span className="text-xs text-white font-medium">M4. 결과 캐싱 및 재요청 흐름 동작</span>
                          <span className="font-mono text-xs text-[#6366f1] animate-pulse ml-3 shrink-0">[IN_PROGRESS]</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>

        {/* Right small cards (5 col) */}
        <div className="md:col-span-5 grid grid-rows-2 gap-5">

          {/* Card: Push 자동 분석 */}
          <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "200ms" }}>
            <div className="double-bezel-inner p-8 h-full flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#6366f1]/10 border border-[#6366f1]/20 flex items-center justify-center text-[#6366f1] mb-6">
                  <iconify-icon icon="solar:branching-paths-up-linear" className="text-xl"></iconify-icon>
                </div>
                <h3 className="text-xl font-bold mb-3">Push 후 분석 확인</h3>
                <p className="text-gray-400 leading-relaxed text-sm">
                  GitHub에 푸시하면 코드와 구조를 분석해
                  <strong className="text-white">진척 상태와 개선 포인트</strong>를 바로 보여줍니다.
                </p>
              </div>
            </div>
          </div>

          {/* Card: AI 리팩토링 퀘스트 */}
          <div id="quests" className="reveal double-bezel card-hover motion-card t-resize scroll-mt-28" style={{ transitionDelay: "300ms" }}>
            <div className="double-bezel-inner p-8 h-full flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-gray-300 mb-6">
                  <iconify-icon icon="solar:flag-linear" className="text-xl"></iconify-icon>
                </div>
                <h3 className="text-xl font-bold mb-3">AI 리팩토링 퀘스트</h3>
                <p className="text-gray-400 leading-relaxed text-sm mb-5">
                  코드 품질이 흔들리는 지점을 찾아
                  바로 실행할 수 있는 <strong className="text-white">개선 퀘스트</strong>로 바꿉니다.
                </p>
                {/* Category chips */}
                <div className="flex flex-wrap gap-1.5">
                  <span className="chip chip-arch">아키텍처</span>
                  <span className="chip chip-perf">성능</span>
                  <span className="chip chip-quality">코드품질</span>
                  <span className="chip chip-test">테스트</span>
                  <span className="chip chip-relia">신뢰성</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>


    {/* SECTION · LEARNING LIBRARY */}
    <section id="learning" className="py-24 md:py-40 px-4 max-w-7xl mx-auto relative z-10">

  {/* Section Header */}
  <div className="reveal mb-14">
    <div className="eyebrow mb-4">// LEARNING LIBRARY</div>
    <h2 className="text-3xl md:text-5xl font-bold leading-snug">
      약점이 발견된 순간,<br/>
      <span className="text-gradient">정답으로 가는 길</span>이 열립니다.
    </h2>
    <p className="mt-6 text-base md:text-lg text-gray-400 max-w-2xl leading-relaxed">
      AI/백엔드 추천 학습 자료 목록을 확인할 수 있습니다. "공부해야 한다"는 막연함<br/>
      대신, <strong className="text-white">"이걸 보면 된다"</strong>는 명확한 길을 받으세요.
    </p>
  </div>

  {/* Content cards grid */}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

    {/* Card 1: Course */}
    <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "100ms" }}>
      <div className="double-bezel-inner h-full flex flex-col">
        {/* Thumbnail */}
        <div className="relative h-40 bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center overflow-hidden rounded-t-[calc(2rem-0.375rem)]">
          <iconify-icon icon="solar:book-bookmark-bold-duotone" className="text-white text-5xl opacity-90"></iconify-icon>
          <div className="absolute top-3 left-3 font-mono text-xs uppercase tracking-widest font-bold text-white bg-black/40 backdrop-blur px-2 py-1 rounded-full">
            COURSE
          </div>
        </div>
        {/* Content */}
        <div className="p-5 flex flex-col flex-1">
          <h4 className="font-bold text-base mb-2 leading-snug">Zustand를 활용한 안전한 전역 상태 관리</h4>
          <p className="text-gray-400 text-xs leading-relaxed mb-4 flex-1">
            React 프로젝트에서 Zustand로 전역 상태를 모델링하는 방법을 배웁니다.
          </p>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#a5b4fc] font-semibold">Inflearn</span>
            <span className="text-gray-500 font-mono">45분 강의</span>
          </div>
        </div>
      </div>
    </div>

    {/* Card 2: Video */}
    <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "200ms" }}>
      <div className="double-bezel-inner h-full flex flex-col">
        <div className="relative h-40 bg-gradient-to-br from-[#3b82f6] to-[#06b6d4] flex items-center justify-center overflow-hidden rounded-t-[calc(2rem-0.375rem)]">
          <iconify-icon icon="solar:videocamera-record-bold-duotone" className="text-white text-5xl opacity-90"></iconify-icon>
          <div className="absolute top-3 left-3 font-mono text-xs uppercase tracking-widest font-bold text-white bg-black/40 backdrop-blur px-2 py-1 rounded-full">
            VIDEO
          </div>
        </div>
        <div className="p-5 flex flex-col flex-1">
          <h4 className="font-bold text-base mb-2 leading-snug">Spring Boot 트랜잭션 전파 속성 완전 정복</h4>
          <p className="text-gray-400 text-xs leading-relaxed mb-4 flex-1">
            @Transactional 전파 속성별 동작 차이를 실습으로 확인합니다.
          </p>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#67e8f9] font-semibold">YouTube</span>
            <span className="text-gray-500 font-mono">25분 영상</span>
          </div>
        </div>
      </div>
    </div>

    {/* Card 3: Article */}
    <div className="reveal double-bezel card-hover motion-card t-resize" style={{ transitionDelay: "300ms" }}>
      <div className="double-bezel-inner h-full flex flex-col">
        <div className="relative h-40 bg-gradient-to-br from-[#10b981] to-[#06b6d4] flex items-center justify-center overflow-hidden rounded-t-[calc(2rem-0.375rem)]">
          <iconify-icon icon="solar:document-text-bold-duotone" className="text-white text-5xl opacity-90"></iconify-icon>
          <div className="absolute top-3 left-3 font-mono text-xs uppercase tracking-widest font-bold text-white bg-black/40 backdrop-blur px-2 py-1 rounded-full">
            ARTICLE
          </div>
        </div>
        <div className="p-5 flex flex-col flex-1">
          <h4 className="font-bold text-base mb-2 leading-snug">효과적인 코드 리뷰 문화 만들기</h4>
          <p className="text-gray-400 text-xs leading-relaxed mb-4 flex-1">
            팀의 코드 리뷰 품질을 끌어올리는 실천 가이드입니다.
          </p>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#6ee7b7] font-semibold">Medium</span>
            <span className="text-gray-500 font-mono">15분 분량</span>
          </div>
        </div>
      </div>
    </div>

  </div>

  {/* Bottom caption */}
  <div className="reveal mt-12 text-center" style={{ transitionDelay: "500ms" }}>
    <p className="font-mono text-xs text-gray-500 tracking-wide">
      // 코드 분석 결과 → 학습 콘텐츠 매칭은 모두 자동입니다.
    </p>
  </div>

</section>


    {/* SECTION · QUESTION BOARD */}
    <section id="qa" className="py-20 md:py-28 px-4 max-w-6xl mx-auto relative z-10">

  {/* 섹션 헤더 */}
  <div className="mb-10 reveal">
    <div className="eyebrow mb-4">// QUESTION BOARD</div>
    <h2 className="text-3xl md:text-5xl font-bold leading-snug max-w-3xl mx-auto text-center">
      혼자 막힐 때,<br/>코드와 함께 질문하고 답변받으세요.
    </h2>
    <p className="mt-4 text-base md:text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed text-center">
      AI 분석으로 풀리지 않는 막힘은 사람에게. 마크다운 코드블록과 함께
      <strong className="text-white">질문하고 답변하는 게시판</strong>을 DevXP 안에서 사용할 수 있습니다.
    </p>
  </div>

  {/* ─── 게시판 상세 페이지 목업 ─── */}
  <div className="reveal double-bezel" style={{ transitionDelay: "200ms" }}>
    <div className="double-bezel-inner p-5 md:p-6 space-y-3">

      {/* 상단 액션 바 */}
      <div className="flex items-center justify-between">
        <button className="text-xs text-gray-400 py-2 px-3 rounded-lg bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] transition flex items-center gap-1.5">
          <span>←</span> 목록으로 돌아가기
        </button>
        <div className="flex items-center gap-2">
          <button className="text-xs text-gray-300 py-2 px-3 rounded-lg bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] transition">수정</button>
          <button className="text-xs text-red-300 py-2 px-3 rounded-lg bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 transition">삭제</button>
        </div>
      </div>

      {/* 제목 카드 */}
      <div className="rounded-2xl border border-white/[0.10] bg-white/[0.04] p-5">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-2xl font-bold text-white">출력 질문</h3>
          <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">내가 작성한 글</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-[10px] font-bold">근</div>
          <span className="text-white font-medium">근호</span>
          <span className="text-gray-500">·</span>
          <span>2026-05-16</span>
          <span className="text-gray-500">·</span>
          <span>조회 2</span>
        </div>
      </div>

      {/* 본문 + 목차 (좌 메인 + 우 사이드) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_180px] gap-3">

        {/* 좌측: 질문 본문 */}
        <div className="rounded-2xl border border-white/[0.10] bg-white/[0.04] p-5">

          {/* 코드 블록 (라인 번호 + 헤더) */}
          <div className="rounded-xl border border-white/[0.10] overflow-hidden mb-4">
            {/* 코드 헤더 */}
            <div className="flex items-center justify-between px-4 py-2 bg-[#0a0a12] border-b border-white/[0.10]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-green-500/80"></span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span>language c</span>
                <button className="hover:text-white transition flex items-center gap-1">
                  <iconify-icon icon="solar:copy-linear" className="text-xs"></iconify-icon>
                  복제코드
                </button>
                <span>▾</span>
              </div>
            </div>
            {/* 코드 본문 (라인 번호 포함) */}
            <div className="bg-[#0d0d18] font-mono text-xs leading-relaxed p-3">
              <div className="grid grid-cols-[24px_1fr] gap-3">
                <div className="text-right text-gray-500">1</div>
                <div><span className="text-[#a5b4fc]">#include</span> <span className="text-[#86efac]">&lt;stdio.h&gt;</span></div>
                <div className="text-right text-gray-500">2</div>
                <div><span className="text-[#a5b4fc]">int</span> <span className="text-white">main</span>(<span className="text-gray-400">void</span>) {"{"}</div>
                <div className="text-right text-gray-500">3</div>
                <div className="pl-4 text-gray-300">printf(<span className="text-[#86efac]">"Hello, world!\n"</span>);</div>
                <div className="text-right text-gray-500">4</div>
                <div className="pl-4 text-gray-300"><span className="text-[#a5b4fc]">return</span> 0;</div>
                <div className="text-right text-gray-500">5</div>
                <div>{"}"}</div>
              </div>
            </div>
          </div>

          {/* 질문 텍스트 */}
          <p className="text-sm text-gray-300 leading-relaxed">
            간단한 hello world인데 출력이 안 되는 이유를 모르겠어요. 어디가 문제일까요?
          </p>
        </div>

        {/* 우측: 목차 사이드 */}
        <aside className="rounded-2xl border border-white/[0.10] bg-white/[0.04] p-3 h-fit">
          <h4 className="text-sm font-bold text-white">목차</h4>
        </aside>

      </div>

      {/* 답변 카운터 */}
      <div className="flex items-center gap-2 pt-1">
        <h4 className="text-lg font-bold text-white">답변</h4>
        <span className="text-base font-bold text-indigo-400">1</span>
      </div>

      {/* 답변 카드 */}
      <div className="rounded-2xl border border-white/[0.10] bg-white/[0.04] p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-[10px] font-bold">서</div>
            <span className="text-white font-medium text-sm">서우</span>
          </div>
          <span className="text-xs text-gray-400">2026-05-16</span>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed">
          안녕하세요! 코드는 정상입니다. 컴파일 명령어가 잘못된 것 같아요. <code className="text-[#a5b4fc]">gcc hello.c -o hello && ./hello</code> 로 실행해보세요.
        </p>
      </div>

      {/* 답변 입력창 */}
      <div className="rounded-2xl border border-white/[0.10] bg-white/[0.04] p-5">
        <div className="rounded-xl bg-[#0d0d18] border border-white/[0.08] p-3 min-h-[72px] text-sm text-gray-500">
          답변 내용을 입력하세요. 마크다운 문법을 사용할 수 있습니다.
        </div>
        <div className="flex justify-end mt-3">
          <button className="px-5 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs font-bold hover:opacity-90 transition">답변 등록</button>
        </div>
      </div>

    </div>
  </div>

</section>


    {/* ═══════════════════════════════════════════════════\n         SECTION 7 · AI COACHING REPORT\n    ═══════════════════════════════════════════════════ */}
    <section id="report" className="py-24 md:py-40 px-4 relative z-10 overflow-hidden">
      {/* Subtle skew background */}
      <div className="absolute inset-0 -z-10"
           style={{ background: "linear-gradient(180deg, transparent 0%, rgba(99,102,241,0.04) 50%, transparent 100%)" }}></div>

      <div className="max-w-7xl mx-auto">

        <div className="reveal text-center mb-16">
          <div className="eyebrow-accent mb-4">// PRECISION COACHING</div>
          <h2 className="text-3xl md:text-5xl font-bold leading-snug mb-5">
            성장을 수치로 증명하는<br />정밀 코칭 리포트.
          </h2>
          <p className="text-gray-400 text-base md:text-lg max-w-xl mx-auto leading-relaxed">
            AI 분석 결과에서 프로젝트를 5가지 관점으로 확인합니다.<br />
            강점은 살리고, 약점은 다음 퀘스트의 출발점이 됩니다.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">

          {/* SVG Radar Chart (60%) */}
          <div className="reveal w-full lg:w-[55%] relative flex justify-center items-center" style={{ transitionDelay: "200ms" }}>
            {/* Glow behind chart */}
            <div className="absolute w-[70%] h-[70%] rounded-full pointer-events-none"
                 style={{ background: "radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)", filter: "blur(60px)" }}></div>

            <svg viewBox="0 0 200 200" className="w-full max-w-[440px] relative z-10 overflow-visible">
              <defs>
                <linearGradient id="radarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1"/>
                  <stop offset="100%" stopColor="#a855f7"/>
                </linearGradient>
                <filter id="glowFilter">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur"/>
                  <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>

              {/* Grid pentagon rings (r=20,40,60,80 from center 100,100) */}
              {/* r=20 */}
              <polygon points="100,80 119.02,93.82 111.76,116.18 88.24,116.18 80.98,93.82"
                       fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
              {/* r=40 */}
              <polygon points="100,60 138.04,87.64 123.51,132.36 76.49,132.36 61.96,87.64"
                       fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
              {/* r=60 */}
              <polygon points="100,40 157.06,81.46 135.27,148.54 64.73,148.54 42.94,81.46"
                       fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
              {/* r=80 (outer) */}
              <polygon points="100,20 176.08,75.27 147.02,164.72 52.98,164.72 23.92,75.27"
                       fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5"/>

              {/* Axis lines */}
              <line x1="100" y1="100" x2="100"    y2="20"    stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
              <line x1="100" y1="100" x2="176.08" y2="75.27" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
              <line x1="100" y1="100" x2="147.02" y2="164.72" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
              <line x1="100" y1="100" x2="52.98"  y2="164.72" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
              <line x1="100" y1="100" x2="23.92"  y2="75.27" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>

              {/*\n                Scores: 아키텍처=88, 코드품질=92, 성능=81, 테스트=78, 신뢰성=70\n                5-axis polygon, center (100,100), radius * (score/100)\n                아키텍처(0°):     r=70.4 → (100, 29.6)\n                코드품질(72°):    r=73.6 → (170.02, 77.26)\n                성능(144°):       r=64.8 → (138.07, 152.41)\n                테스트(216°):     r=62.4 → (63.32, 150.45)\n                신뢰성(288°):     r=56   → (46.74, 82.69)\n              */}
              <polygon
                points="100,29.6 170.02,77.26 138.07,152.41 63.32,150.45 46.74,82.69"
                fill="rgba(99,102,241,0.18)"
                stroke="url(#radarGrad)"
                strokeWidth="1.8"
                filter="url(#glowFilter)"/>

              {/* Glowing dots at data points */}
              <circle className="radar-dot" cx="100"    cy="29.6"   r="3" fill="#a5b4fc" filter="url(#glowFilter)"/>
              <circle className="radar-dot" cx="170.02" cy="77.26"  r="3" fill="#a5b4fc" filter="url(#glowFilter)"/>
              <circle className="radar-dot" cx="138.07" cy="152.41" r="3" fill="#a5b4fc" filter="url(#glowFilter)"/>
              <circle className="radar-dot" cx="63.32"  cy="150.45" r="3" fill="#a5b4fc" filter="url(#glowFilter)"/>
              <circle className="radar-dot" cx="46.74"  cy="82.69"  r="3" fill="#a5b4fc" filter="url(#glowFilter)"/>

              {/* Axis labels */}
              <text x="100"  y="12"  textAnchor="middle" fontFamily="Pretendard Variable, system-ui, sans-serif" fontSize="8" fill="rgba(255,255,255,0.68)">아키텍처</text>
              <text x="181"  y="73"  textAnchor="start"  fontFamily="Pretendard Variable, system-ui, sans-serif" fontSize="8" fill="rgba(255,255,255,0.68)">코드품질</text>
              <text x="146"  y="181" textAnchor="middle" fontFamily="Pretendard Variable, system-ui, sans-serif" fontSize="8" fill="rgba(255,255,255,0.68)">성능</text>
              <text x="54"   y="181" textAnchor="middle" fontFamily="Pretendard Variable, system-ui, sans-serif" fontSize="8" fill="rgba(255,255,255,0.68)">테스트</text>
              <text x="19"   y="73"  textAnchor="end"    fontFamily="Pretendard Variable, system-ui, sans-serif" fontSize="8" fill="rgba(255,255,255,0.68)">신뢰성</text>

              {/* Center score */}
              <text x="100" y="96" textAnchor="middle"
                    fontFamily="Pretendard Variable,sans-serif" fontWeight="700" fontSize="16"
                    fill="url(#radarGrad)">81.8</text>
              <text x="100" y="107" textAnchor="middle"
                    fontFamily="Pretendard Variable,sans-serif" fontSize="5.5"
                    fill="rgba(255,255,255,0.55)" letterSpacing="0.15em">OVERALL</text>
            </svg>
          </div>

          {/* Score cards (40%) */}
          <div className="reveal w-full lg:w-[45%] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5" style={{ transitionDelay: "400ms" }}>

            {/* 92 — 코드품질 — emerald */}
            <div className="score-card score-em bg-white/[0.04] border border-white/[0.08] rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-300">
                  <iconify-icon icon="solar:code-scan-bold" className="text-gray-400"></iconify-icon> 코드품질
                </div>
                <div className="font-mono text-sm text-emerald-400">92<span className="text-xs text-gray-500">/100</span></div>
              </div>
              <div className="w-full h-1 bg-white/[0.08] rounded-full overflow-hidden mb-2">
                <div className="h-full rounded-full bg-emerald-400" style={{ width: "92%" }}></div>
              </div>
              <p className="text-xs text-gray-400">함수 분리도와 명명이 양호합니다.</p>
            </div>

            {/* 88 — ARCH — emerald */}
            <div className="score-card score-em bg-white/[0.04] border border-white/[0.08] rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-300">
                  <iconify-icon icon="solar:structure-bold" className="text-gray-400"></iconify-icon> 아키텍처
                </div>
                <div className="font-mono text-sm text-emerald-400">88<span className="text-xs text-gray-500">/100</span></div>
              </div>
              <div className="w-full h-1 bg-white/[0.08] rounded-full overflow-hidden mb-2">
                <div className="h-full rounded-full bg-emerald-400" style={{ width: "88%" }}></div>
              </div>
              <p className="text-xs text-gray-400">계층 간 의존성 방향이 명확합니다.</p>
            </div>

            {/* 81 — PERF — emerald */}
            <div className="score-card score-em bg-white/[0.04] border border-white/[0.08] rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-300">
                  <iconify-icon icon="solar:tuning-square-2-bold" className="text-gray-400"></iconify-icon> 성능
                </div>
                <div className="font-mono text-sm text-emerald-400">81<span className="text-xs text-gray-500">/100</span></div>
              </div>
              <div className="w-full h-1 bg-white/[0.08] rounded-full overflow-hidden mb-2">
                <div className="h-full rounded-full bg-emerald-400" style={{ width: "81%" }}></div>
              </div>
              <p className="text-xs text-gray-400">캐싱 로직 적용으로 응답성이 우수합니다.</p>
            </div>

            {/* 78 — 테스트 — indigo */}
            <div className="score-card score-in bg-white/[0.04] border border-white/[0.08] rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-300">
                  <iconify-icon icon="solar:test-tube-bold" className="text-gray-400"></iconify-icon> 테스트
                </div>
                <div className="font-mono text-sm text-[#a5b4fc]">78<span className="text-xs text-gray-500">/100</span></div>
              </div>
              <div className="w-full h-1 bg-white/[0.08] rounded-full overflow-hidden mb-2">
                <div className="h-full rounded-full bg-[#a5b4fc]" style={{ width: "78%" }}></div>
              </div>
              <p className="text-xs text-gray-400">엣지 케이스 테스트 보강이 권장됩니다.</p>
            </div>

            {/* 70 — 신뢰성 — amber */}
            <div className="score-card score-am bg-white/[0.04] border border-white/[0.08] rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-300">
                  <iconify-icon icon="solar:shield-warning-bold" className="text-gray-400"></iconify-icon> 신뢰성
                </div>
                <div className="font-mono text-sm text-amber-400">70<span className="text-xs text-gray-500">/100</span></div>
              </div>
              <div className="w-full h-1 bg-white/[0.08] rounded-full overflow-hidden mb-2">
                <div className="h-full rounded-full bg-amber-400" style={{ width: "70%" }}></div>
              </div>
              <p className="text-xs text-gray-400">일부 에러 처리 누락이 발견되었습니다.</p>
            </div>

          </div>
        </div>
      </div>
    </section>


    {/* ═══════════════════════════════════════════════════\n         SECTION · XP RANKING\n    ═══════════════════════════════════════════════════ */}
    <section id="ranking" className="py-24 md:py-40 px-4 max-w-6xl mx-auto relative z-10">

      {/* ─── 섹션 헤더 ─── */}
      <div className="reveal mb-14">
        <div className="eyebrow-accent mb-4">// XP RANKING</div>
        <h2 className="text-3xl md:text-5xl font-bold leading-snug">
          퀘스트로 쌓은 경험치를<br />랭킹으로 확인합니다.
        </h2>
        <p className="mt-6 text-base md:text-lg text-gray-400 max-w-2xl leading-relaxed">
          DevXP 사용자들의 누적 XP 순위를 확인하고, 본인 레벨과 상위 비율을 게이미피케이션 지표로 받아봅니다.
        </p>
      </div>

      {/* ─── 랭킹 페이지 목업 ─── */}
      <div className="reveal double-bezel" style={{ transitionDelay: "150ms" }}>
        <div className="double-bezel-inner p-6 md:p-8">

          {/* 페이지 헤더: 좌측 타이틀 + 우측 본인 카드 */}
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
            <div>
              <h3 className="text-2xl md:text-3xl font-bold flex items-center gap-2 mb-1">
                XP 랭킹 <span className="text-2xl">🏆</span>
              </h3>
              <p className="text-sm text-gray-400">전체 DevXP 유저의 경험치 순위입니다.</p>
            </div>

            {/* 우측 본인 미니 카드 */}
            <div className="flex items-center gap-2">
              <button className="relative w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/[0.08] transition" aria-label="알림">
                <iconify-icon icon="solar:bell-bold" className="text-base"></iconify-icon>
                <span className="t-badge ranking-badge" data-open="false">
                  <span className="t-badge-dot">3</span>
                </span>
              </button>
              <button className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/[0.08] transition" aria-label="알림 설정">
                <iconify-icon icon="solar:bell-off-bold" className="text-base"></iconify-icon>
              </button>
              <button className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/[0.08] transition" aria-label="추가">
                <iconify-icon icon="solar:add-circle-bold" className="text-base"></iconify-icon>
              </button>

              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.08]">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold">근</div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white">근호</span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-white/[0.05] text-white font-bold">Lv. 10</span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">
                      상위 <span className="t-digit-group" data-digit-pop data-digit-value="20%">20%</span>
                    </span>
                  </div>
                  <div className="w-32 h-1 mt-1 rounded-full bg-white/[0.05]">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" style={{ width: "98%" }}></div>
                  </div>
                  <p className="text-xs text-gray-400 text-right mt-0.5">
                    <span className="t-digit-group" data-digit-pop data-digit-value="24,600 / 25,000 XP">24,600 / 25,000 XP</span>
                  </p>
                </div>
                <span className="text-gray-400">▾</span>
              </div>
            </div>
          </div>

          {/* ─── 내 정보 인디고 배너 ─── */}
          <div className="relative rounded-2xl overflow-hidden mb-6 border border-indigo-500/30"
               style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(168,85,247,0.12) 100%)" }}>
            <div className="flex items-center justify-between p-5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-xl font-bold">근</div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg font-bold text-white">근호</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 font-bold border border-indigo-400/30">Lv. 10</span>
                  </div>
                  <p className="text-xs text-gray-300">
                    총 <span className="t-digit-group" data-digit-pop data-digit-value="24,600 XP">24,600 XP</span>
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-400 to-slate-300 flex items-center justify-center text-base mb-1">🥈</div>
                <span className="text-xs text-gray-300 font-medium">내 순위</span>
              </div>
            </div>
          </div>

          {/* ─── 랭킹 테이블 ─── */}
          <div className="rounded-xl border border-white/[0.10] overflow-hidden">
            {/* 테이블 헤더 */}
            <div className="grid grid-cols-[44px_minmax(0,1fr)_62px_82px] sm:grid-cols-[60px_1fr_100px_120px] gap-2 sm:gap-4 px-3 sm:px-5 py-3 bg-white/[0.045] border-b border-white/[0.10] text-xs font-bold text-gray-400 uppercase tracking-wider">
              <div>순위</div>
              <div>닉네임</div>
              <div>레벨</div>
              <div className="text-right">총 XP</div>
            </div>

            {/* 1위 */}
            <div className="grid grid-cols-[44px_minmax(0,1fr)_62px_82px] sm:grid-cols-[60px_1fr_100px_120px] gap-2 sm:gap-4 px-3 sm:px-5 py-4 border-b border-white/[0.08] items-center hover:bg-white/[0.04] transition">
              <div className="flex items-center"><span className="text-2xl">🥇</span></div>
              <div className="font-semibold text-white min-w-0 truncate">frontend_master</div>
              <div><span className="text-xs px-2 py-1 rounded bg-amber-700/30 text-amber-300 font-bold border border-amber-600/20">Lv. 11</span></div>
              <div className="text-right font-bold text-white">
                <span className="t-digit-group" data-digit-pop data-digit-value="28,400 XP">28,400 XP</span>
              </div>
            </div>

            {/* 2위: 본인 행 (인디고 액센트) */}
            <div className="grid grid-cols-[44px_minmax(0,1fr)_62px_82px] sm:grid-cols-[60px_1fr_100px_120px] gap-2 sm:gap-4 px-3 sm:px-5 py-4 border-b border-white/[0.08] items-center relative"
                 style={{ background: "rgba(99,102,241,0.08)" }}>
              <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-indigo-400"></div>
              <div className="flex items-center"><span className="text-2xl">🥈</span></div>
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-white min-w-0 truncate">근호</span>
                <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-500/30 text-indigo-200 font-bold">나</span>
              </div>
              <div><span className="text-xs px-2 py-1 rounded bg-amber-700/30 text-amber-300 font-bold border border-amber-600/20">Lv. 10</span></div>
              <div className="text-right font-bold text-indigo-300">
                <span className="t-digit-group" data-digit-pop data-digit-value="24,600 XP">24,600 XP</span>
              </div>
            </div>

            {/* 3위 */}
            <div className="grid grid-cols-[44px_minmax(0,1fr)_62px_82px] sm:grid-cols-[60px_1fr_100px_120px] gap-2 sm:gap-4 px-3 sm:px-5 py-4 border-b border-white/[0.08] items-center hover:bg-white/[0.04] transition">
              <div className="flex items-center"><span className="text-2xl">🥉</span></div>
              <div className="font-semibold text-white min-w-0 truncate">api_builder</div>
              <div><span className="text-xs px-2 py-1 rounded bg-amber-700/30 text-amber-300 font-bold border border-amber-600/20">Lv. 9</span></div>
              <div className="text-right font-bold text-white">
                <span className="t-digit-group" data-digit-pop data-digit-value="22,100 XP">22,100 XP</span>
              </div>
            </div>

            {/* 4위 */}
            <div className="grid grid-cols-[44px_minmax(0,1fr)_62px_82px] sm:grid-cols-[60px_1fr_100px_120px] gap-2 sm:gap-4 px-3 sm:px-5 py-4 border-b border-white/[0.08] items-center hover:bg-white/[0.04] transition">
              <div className="flex items-center"><span className="text-base font-bold text-gray-400">#4</span></div>
              <div className="font-semibold text-white min-w-0 truncate">devxp_user</div>
              <div><span className="text-xs px-2 py-1 rounded bg-amber-700/30 text-amber-300 font-bold border border-amber-600/20">Lv. 8</span></div>
              <div className="text-right font-bold text-white">
                <span className="t-digit-group" data-digit-pop data-digit-value="18,700 XP">18,700 XP</span>
              </div>
            </div>

            {/* 5위 */}
            <div className="grid grid-cols-[44px_minmax(0,1fr)_62px_82px] sm:grid-cols-[60px_1fr_100px_120px] gap-2 sm:gap-4 px-3 sm:px-5 py-4 items-center hover:bg-white/[0.04] transition">
              <div className="flex items-center"><span className="text-base font-bold text-gray-400">#5</span></div>
              <div className="font-semibold text-white min-w-0 truncate">code_ninja</div>
              <div><span className="text-xs px-2 py-1 rounded bg-amber-700/30 text-amber-300 font-bold border border-amber-600/20">Lv. 7</span></div>
              <div className="text-right font-bold text-white">
                <span className="t-digit-group" data-digit-pop data-digit-value="14,200 XP">14,200 XP</span>
              </div>
            </div>
          </div>

          {/* ─── 페이지네이션 ─── */}
          <div className="flex items-center justify-center gap-3 mt-6">
            <button className="px-4 py-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-gray-400 hover:bg-white/[0.08] transition flex items-center gap-1">
              <span>←</span> 이전
            </button>
            <div className="px-4 py-2 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-xs text-indigo-200 font-bold">
              1페이지
            </div>
            <button className="px-4 py-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-gray-400 hover:bg-white/[0.08] transition flex items-center gap-1">
              다음 <span>→</span>
            </button>
          </div>

        </div>
      </div>

    </section>


    {/* ═══════════════════════════════════════════════════\n         SECTION 8 · COMPARISON TABLE\n    ═══════════════════════════════════════════════════ */}
    <section id="compare" className="py-24 md:py-40 px-4 max-w-5xl mx-auto relative z-10">

      <div className="reveal text-center mb-16">
        <div className="eyebrow mb-4">// WHY DEVXP</div>
        <h2 className="text-3xl md:text-5xl font-bold leading-snug">무엇이 다른가요?</h2>
      </div>

      <div className="reveal overflow-x-auto" style={{ transitionDelay: "200ms" }}>
        <table className="w-full text-left cmp-table min-w-[580px]">
          <thead>
            <tr>
              <th className="text-gray-400 font-medium text-sm w-[28%]">비교 항목</th>
              <th className="text-gray-400 font-medium w-[22%]">GitHub Insights</th>
              <th className="text-gray-400 font-medium w-[22%]">노션·트렐로</th>
              <th className="w-[28%] rounded-t-xl border border-[#6366f1]/25 border-b-0"
                  style={{ background: "linear-gradient(180deg, rgba(99,102,241,0.08) 0%, transparent 100%)" }}>
                <span className="text-gradient font-bold text-lg">DevXP</span>
              </th>
            </tr>
          </thead>
          <tbody className="text-sm md:text-[15px]">
            <tr>
              <td className="font-medium text-gray-300">프로젝트 로드맵</td>
              <td className="text-gray-400">❌ 없음</td>
              <td className="text-gray-400">수동 작성 필요</td>
              <td className="text-white font-semibold border-l border-r border-[#6366f1]/25" style={{ background: "rgba(99,102,241,0.05)" }}>
                <span className="flex items-center gap-2">
                  <iconify-icon icon="solar:check-read-linear" className="text-emerald-400 text-base shrink-0"></iconify-icon>
                  AI 자동 생성
                </span>
              </td>
            </tr>
            <tr>
              <td className="font-medium text-gray-300">진척도 추적</td>
              <td className="text-gray-400">커밋 수만 집계</td>
              <td className="text-gray-400">수동 체크박스</td>
              <td className="text-white font-semibold border-l border-r border-[#6366f1]/25" style={{ background: "rgba(99,102,241,0.05)" }}>
                <span className="flex items-center gap-2">
                  <iconify-icon icon="solar:check-read-linear" className="text-emerald-400 text-base shrink-0"></iconify-icon>
                  레포 기반 AI 분석
                </span>
              </td>
            </tr>
            <tr>
              <td className="font-medium text-gray-300">코드 품질 분석</td>
              <td className="text-gray-400">❌ 없음</td>
              <td className="text-gray-400">❌ 없음</td>
              <td className="text-white font-semibold border-l border-r border-[#6366f1]/25" style={{ background: "rgba(99,102,241,0.05)" }}>
                <span className="flex items-center gap-2">
                  <iconify-icon icon="solar:check-read-linear" className="text-emerald-400 text-base shrink-0"></iconify-icon>
                  5가지 관점 정밀 리포트
                </span>
              </td>
            </tr>
            <tr>
              <td className="font-medium text-gray-300">리팩토링 제안</td>
              <td className="text-gray-400">❌ 없음</td>
              <td className="text-gray-400">❌ 없음</td>
              <td className="text-white font-semibold border-l border-r border-[#6366f1]/25" style={{ background: "rgba(99,102,241,0.05)" }}>
                <span className="flex items-center gap-2">
                  <iconify-icon icon="solar:check-read-linear" className="text-emerald-400 text-base shrink-0"></iconify-icon>
                  카테고리별 AI 퀘스트
                </span>
              </td>
            </tr>
            <tr>
              <td className="font-medium text-gray-300 border-b-0">사용자 행동</td>
              <td className="text-gray-400 border-b-0">보기만</td>
              <td className="text-gray-400 border-b-0">매번 직접 작성</td>
              <td className="text-white font-semibold border-l border-r border-b border-[#6366f1]/25 rounded-b-xl"
                  style={{ background: "linear-gradient(180deg, rgba(99,102,241,0.05) 0%, transparent 100%)" }}>
                <span className="flex items-center gap-2">
                  <iconify-icon icon="solar:check-read-linear" className="text-emerald-400 text-base shrink-0"></iconify-icon>
                  대시보드에서 확인
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>


    {/* ═══════════════════════════════════════════════════\n         SECTION 9 · FINAL CTA\n    ═══════════════════════════════════════════════════ */}
    <section id="start" className="py-24 md:py-32 px-4 relative z-10">
      <div className="max-w-4xl mx-auto">
        <div className="reveal double-bezel">
          <div className="double-bezel-inner dot-bg py-20 px-6 md:px-20 text-center relative overflow-hidden">

            {/* Ambient orb inside CTA */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] rounded-full pointer-events-none"
                 style={{ background: "radial-gradient(ellipse, rgba(99,102,241,0.12) 0%, transparent 70%)", filter: "blur(60px)" }}></div>

            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-bold leading-snug mb-6 text-white">
                성장을 증명할 시간입니다.
              </h2>
              <p className="text-gray-400 mb-10 max-w-lg mx-auto leading-relaxed text-base md:text-lg">
                GitHub 저장소를 연결하고 프로젝트 분석 결과를 확인하세요.<br />
                로드맵, 리포트, 퀘스트, XP 흐름을 한 화면에서 이어서 볼 수 있습니다.
              </p>

              <a href="#start" onClick={handleLoginClick}
                 className="cta-btn mx-auto bg-[#6366f1] text-white rounded-full px-10 py-4 inline-flex items-center gap-4 text-lg font-bold hover:bg-[#4f46e5]">
                <iconify-icon icon="solar:github-bold" className="text-2xl"></iconify-icon>
                GitHub으로 시작하기
                <div className="cta-icon-wrap w-8 h-8 rounded-full bg-black/10 flex items-center justify-center">
                  <iconify-icon icon="solar:arrow-right-linear" className="text-lg"></iconify-icon>
                </div>
              </a>

              <p className="mt-7 font-mono text-xs text-gray-500 tracking-wide">
                GitHub 계정으로 시작하고 프로젝트를 연결하세요
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

  </main>


  {/* ═══════════════════════════════════════════════════\n       SECTION 10 · FOOTER\n  ═══════════════════════════════════════════════════ */}
  <footer className="border-t border-white/[0.10] pt-16 pb-10 px-4 relative z-10">
    <div className="max-w-7xl mx-auto">

      {/* 4-column grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-14">

        {/* Brand (col 1-2) */}
        <div className="col-span-2">
          <div className="flex items-center gap-2.5 mb-4">
            <iconify-icon icon="solar:code-square-bold-duotone" className="text-[#6366f1] text-2xl"></iconify-icon>
            <span className="font-bold text-xl tracking-tight">DevXP</span>
            <span className="font-mono text-[10px] tracking-widest uppercase text-white/50 border border-white/10 rounded-full px-2 py-0.5">
              Capstone · 2026
            </span>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed max-w-xs mb-4">
            GitHub 레포 분석 결과를 프로젝트 로드맵과 리포트로 확인하고,
            학습 라이브러리와 질문 게시판까지 연결하는 개발자 학습 경험 플랫폼(LXP).
          </p>
          <div className="text-xs text-gray-500 leading-relaxed">
            <strong className="text-gray-400">Team DevXP:</strong>
            김서우 · 박제민 · 이종엽 · 김근호
          </div>
        </div>

        {/* Project links */}
        <div>
          <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-gray-400 mb-5">Project</h4>
          <ul className="space-y-3 text-sm text-gray-400">
            <li><a href="#how-it-works" className="hover:text-white t">GitHub 연동</a></li>
            <li><a href="#report" className="hover:text-white t">AI 리포트</a></li>
            <li><a href="#features" className="hover:text-white t">로드맵/퀘스트</a></li>
            <li><a href="#learning" className="hover:text-white t">학습 라이브러리</a></li>
            <li><a href="#ranking" className="hover:text-white t">XP 랭킹</a></li>
            <li><a href="#qa" className="hover:text-white t">질문 게시판</a></li>
            <li><a href="#compare" className="hover:text-white t">비교</a></li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-gray-400 mb-5">Resources</h4>
          <ul className="space-y-3 text-sm text-gray-400">
            <li><a href="#" className="hover:text-white t">GitHub</a></li>
            <li><a href="#" className="hover:text-white t">문서</a></li>
            <li><a href="#" className="hover:text-white t">팀 소개</a></li>
          </ul>
        </div>

      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/[0.08] pt-7 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-500 font-mono">
        <span>© 2026 DevXP · Capstone Design Graduation Project</span>
        <span>Built with React · Vite · TypeScript</span>
      </div>

    </div>
  </footer>

  {/* ═══════════════════════════════════════════════════\n       GSAP — Apple-style device showcase scroll\n  ═══════════════════════════════════════════════════ */}
  {/* ═══════════════════════════════════════════════════\n       APPLE-STYLE SCROLL INTERACTIONS (GSAP)\n  ═══════════════════════════════════════════════════ */}
        </>
    );
};
