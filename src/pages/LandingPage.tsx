import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
    Activity, ArrowRight, ArrowUpRight, BarChart3, CalendarDays, Check,
    ChevronDown, CircleDot, Compass, FileText, GraduationCap, HeartHandshake,
    Home, Layers, Linkedin, Mail, NotebookPen, Phone, PlayCircle, ShieldCheck,
    Stethoscope, Target, TrendingUp, UserCheck, Users,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { BrandLogo } from '@/components/BrandLogo';

const cycleSteps = [
    {
        num: '01',
        title: 'Understand',
        highlight: 'whole learner.',
        detail: 'Start with the whole learner: strengths, needs, context, and what matters to them.',
        img: '/krmk-media/intro-learner.jpg',
    },
    {
        num: '02',
        title: 'Set Goals',
        highlight: 'individual direction.',
        detail: 'Give each intervention a clear, individual direction.',
        img: '/krmk-media/role-educator.jpg',
    },
    {
        num: '03',
        title: 'Plan',
        highlight: 'evidence so far.',
        detail: 'Shape a structured session around the learner and the evidence so far.',
        img: '/krmk-media/hero-stage.jpg',
    },
    {
        num: '04',
        title: 'Deliver',
        highlight: 'educator in control.',
        detail: 'Bring the plan into the room, with the educator in control.',
        img: '/krmk-media/role-school.jpg',
    },
    {
        num: '05',
        title: 'Observe',
        highlight: 'meaningful moments.',
        detail: 'Capture responses, support used, and meaningful moments.',
        img: '/krmk-media/role-family.jpg',
    },
    {
        num: '06',
        title: 'Adapt',
        highlight: 'informed next step.',
        detail: 'Carry what you learned into a more informed next step.',
        img: '/krmk-media/intro-learner.jpg',
    },
];

const faqs = [
    {
        q: 'How does KRAMIK support IEP planning?',
        a: 'KRAMIK organizes individualized developmental goals alongside structured intervention sessions and longitudinal learner observations. It helps educators translate broader objectives into manageable micro-steps and track progress over time.',
    },
    {
        q: 'Does KRAMIK replace professional judgment?',
        a: 'No. KRAMIK is a planning and documentation workspace for educators and allied professionals. It organizes learner information and suggested activities for review; all intervention decisions remain with qualified professionals.',
    },
    {
        q: 'How do families and specialists collaborate?',
        a: 'KRAMIK aims to create a more connected intervention journey by allowing relevant learner context and progress information to be shared across educators, therapists and families through appropriate role-based access.',
    },
    {
        q: 'How is learner information protected?',
        a: 'KRAMIK is designed with learner privacy, controlled access and responsible data handling as important considerations. Security and regulatory compliance claims should only be published when the corresponding technical and legal requirements have been implemented and verified.',
    },
    {
        q: 'How can an institution adopt KRAMIK?',
        a: 'Institutions can explore KRAMIK’s educator and institutional workflows to understand how learner records, intervention planning and progress tracking can fit into their existing support processes.',
    },
];

const dashTabs = [
    { id: 'Home', icon: Home },
    { id: 'Learners', icon: Users },
    { id: 'Sessions', icon: CalendarDays },
    { id: 'Observations', icon: CircleDot },
    { id: 'Metrics', icon: BarChart3 },
    { id: 'IEP Reports', icon: FileText },
];

export function LandingPage() {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeDashTab, setActiveDashTab] = useState('Home');
    const [activeCycle, setActiveCycle] = useState(0);
    const [activeWorkspaceTab, setActiveWorkspaceTab] = useState('Overview');
    const [selectedRole, setSelectedRole] = useState('teacher');
    const [finderNote, setFinderNote] = useState('');
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const heroRef = useRef<HTMLElement>(null);
    const previewRef = useRef<HTMLElement>(null);

    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

    // Apple-style Hero scroll parallax
    const { scrollYProgress: heroProgress } = useScroll({
        target: heroRef,
        offset: ['start start', 'end start'],
    });
    const heroImgScale = useTransform(heroProgress, [0, 1], [1, 1.1]);
    const heroImgY = useTransform(heroProgress, [0, 1], ['0%', '8%']);
    const heroTextY = useTransform(heroProgress, [0, 1], [0, -28]);
    const heroTextOpacity = useTransform(heroProgress, [0, 0.72], [1, 0.2]);

    // Apple-style 3D perspective reveal for Dashboard Preview
    const { scrollYProgress: previewProgress } = useScroll({
        target: previewRef,
        offset: ['start end', 'center center'],
    });
    const previewRotateX = useTransform(previewProgress, [0, 1], [12, 0]);
    const previewScale = useTransform(previewProgress, [0, 1], [0.93, 1]);
    const previewOpacity = useTransform(previewProgress, [0, 0.65], [0.55, 1]);
    const smoothRotateX = useSpring(previewRotateX, { stiffness: 180, damping: 28 });
    const smoothScale = useSpring(previewScale, { stiffness: 180, damping: 28 });

    useEffect(() => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) return;

        // 1. Hero SVG orbital planets + pointer repulsion (from krmk/scripts/orbit.js)
        const stage = document.querySelector<HTMLElement>('[data-stage-box]');
        const svg = document.querySelector<SVGSVGElement>('[data-orbit]');
        let orbitRaf = 0;
        let pointerX = -9999;
        let pointerY = -9999;
        let inView = true;

        const planets = svg
            ? [
                { el: svg.querySelector<SVGCircleElement>('[data-planet="0"]'), rx: 430, ry: 145, speed: 0.24, phase: 0.2 },
                { el: svg.querySelector<SVGCircleElement>('[data-planet="1"]'), rx: 430, ry: 145, speed: 0.24, phase: 3.3 },
                { el: svg.querySelector<SVGCircleElement>('[data-planet="2"]'), rx: 290, ry: 100, speed: -0.36, phase: 1.5 },
            ].filter((p): p is { el: SVGCircleElement; rx: number; ry: number; speed: number; phase: number } => Boolean(p.el))
            : [];

        const onPointerMove = (e: PointerEvent) => {
            if (!svg) return;
            const rect = svg.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            pointerX = ((e.clientX - rect.left) / rect.width) * 1200;
            pointerY = ((e.clientY - rect.top) / rect.height) * 660;
        };
        const onPointerLeave = () => {
            pointerX = -9999;
            pointerY = -9999;
        };

        const cx = 640;
        const cy = 310;
        const tilt = (-10 * Math.PI) / 180;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);

        const tickOrbit = (now: number) => {
            if (!inView || document.hidden) {
                orbitRaf = 0;
                return;
            }
            const t = now * 0.001;
            planets.forEach((p) => {
                const angle = t * p.speed + p.phase;
                const lx = Math.cos(angle) * p.rx;
                const ly = Math.sin(angle) * p.ry;
                let x = cx + lx * cosT - ly * sinT;
                let y = cy + lx * sinT + ly * cosT;
                const dx = x - pointerX;
                const dy = y - pointerY;
                const dist = Math.hypot(dx, dy);
                if (dist > 0 && dist < 120) {
                    const push = ((120 - dist) / 120) * 42;
                    x += (dx / dist) * push;
                    y += (dy / dist) * push;
                }
                p.el.setAttribute('cx', x.toFixed(1));
                p.el.setAttribute('cy', y.toFixed(1));
                p.el.setAttribute('opacity', Math.sin(angle) < 0 ? '0.58' : '1');
            });
            orbitRaf = requestAnimationFrame(tickOrbit);
        };

        if (stage && planets.length) {
            stage.addEventListener('pointermove', onPointerMove, { passive: true });
            stage.addEventListener('pointerleave', onPointerLeave);
            orbitRaf = requestAnimationFrame(tickOrbit);
        }

        // 2. Sticky horizontal scroll-scrubbed Intervention Cycle (from krmk/scripts/day-scroll.js)
        const daySec = document.querySelector<HTMLElement>('[data-day]');
        const track = daySec?.querySelector<HTMLElement>('[data-day-track]');
        const panels = daySec ? Array.from(daySec.querySelectorAll<HTMLElement>('[data-day-panel]')) : [];
        const pxImgs = daySec ? Array.from(daySec.querySelectorAll<HTMLElement>('[data-day-px]')) : [];
        const barEl = daySec?.querySelector<HTMLElement>('[data-day-bar]');
        const pxVertical = Array.from(document.querySelectorAll<HTMLElement>('[data-px]'));
        let scrollTicking = false;

        const updateScrollEffects = () => {
            scrollTicking = false;
            if (daySec && track && panels.length) {
                const rect = daySec.getBoundingClientRect();
                const scrollable = daySec.offsetHeight - window.innerHeight;
                if (scrollable > 0 && window.innerWidth > 720) {
                    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
                    const maxShift = Math.max(0, track.scrollWidth - window.innerWidth);
                    const shift = -progress * maxShift;
                    track.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
                    if (barEl) barEl.style.width = `${Math.max(8, progress * 100).toFixed(1)}%`;
                    const activeIdx = Math.min(panels.length - 1, Math.max(0, Math.round(progress * (panels.length - 1))));
                    setActiveCycle(activeIdx);
                    pxImgs.forEach((img, idx) => {
                        const panelCenter = idx / Math.max(1, panels.length - 1);
                        const delta = (progress - panelCenter) * 10;
                        const clamped = Math.max(-6, Math.min(6, delta));
                        img.style.transform = `translate3d(${clamped.toFixed(2)}%, 0, 0)`;
                    });
                }
            }

            const vh = window.innerHeight || 900;
            pxVertical.forEach((el) => {
                const range = Number(el.getAttribute('data-px')) || 5;
                const rect = el.getBoundingClientRect();
                if (rect.bottom < -40 || rect.top > vh + 40) return;
                const center = rect.top + rect.height / 2;
                const norm = ((center / vh) - 0.5) * 2;
                const offset = Math.max(-range, Math.min(range, norm * range));
                el.style.transform = `translate3d(0, ${offset.toFixed(2)}%, 0) scale(1.08)`;
            });
        };

        const onScroll = () => {
            if (!scrollTicking) {
                scrollTicking = true;
                requestAnimationFrame(updateScrollEffects);
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', updateScrollEffects, { passive: true });
        updateScrollEffects();

        return () => {
            if (orbitRaf) cancelAnimationFrame(orbitRaf);
            if (stage) {
                stage.removeEventListener('pointermove', onPointerMove);
                stage.removeEventListener('pointerleave', onPointerLeave);
            }
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', updateScrollEffects);
        };
    }, []);

    const scrollToCycleStep = (idx: number) => {
        setActiveCycle(idx);
        const daySec = document.querySelector<HTMLElement>('[data-day]');
        if (!daySec || window.innerWidth <= 720) return;
        const scrollable = daySec.offsetHeight - window.innerHeight;
        const targetProgress = idx / Math.max(1, cycleSteps.length - 1);
        const secTop = daySec.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: secTop + scrollable * targetProgress, behavior: 'smooth' });
    };

    const handleFinderSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedRole === 'teacher') {
            setFinderNote('Educator Workspace — IEP goals, sessions & observations.');
        } else if (selectedRole === 'parent') {
            setFinderNote('Family Portal — learner timeline & home routines.');
        } else {
            setFinderNote('Institution Portal — educator onboarding & oversight.');
        }
    };

    const currentCycle = cycleSteps[activeCycle];

    return (
        <div className="krmk-page">
            <motion.div className="kramik-scroll-rail" style={{ scaleX }} aria-hidden="true" />
            <a className="skip" href="#main">Skip to content</a>

            {/* SECTION 01 — NAVIGATION */}
            <header className="krmk-nav">
                <a className="krmk-nav__brand" href="#top" aria-label="KRAMIK home">
                    <BrandLogo />
                </a>

                <nav aria-label="Primary">
                    <ul className="krmk-nav__links">
                        <li><a href="#approach">Our Approach</a></li>
                        <li><a href="#platform">Platform</a></li>
                        <li><a href="#specialists">Specialists &amp; Care</a></li>
                        <li><a href="#cycle">Intervention Cycle</a></li>
                    </ul>
                </nav>

                <button
                    type="button"
                    className="krmk-btn krmk-btn--tomato krmk-btn--sm krmk-nav__cta kramik-sheen-btn"
                    onClick={() => navigate('/login?role=teacher')}
                >
                    <span>Educator Portal</span> <span className="arrow" aria-hidden="true">→</span>
                </button>

                <button
                    className="krmk-burger"
                    type="button"
                    aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <span style={{ display: 'block', width: 18, height: 2.5, background: 'var(--ink)', borderRadius: 2 }} />
                    <span style={{ display: 'block', width: 18, height: 2.5, background: 'var(--ink)', borderRadius: 2 }} />
                </button>
            </header>

            {menuOpen && (
                <div className="krmk-menu">
                    <ul className="krmk-menu__links">
                        <li><a href="#approach" onClick={() => setMenuOpen(false)}>Our Approach</a></li>
                        <li><a href="#platform" onClick={() => setMenuOpen(false)}>Platform</a></li>
                        <li><a href="#specialists" onClick={() => setMenuOpen(false)}>Specialists &amp; Care</a></li>
                        <li><a href="#cycle" onClick={() => setMenuOpen(false)}>Intervention Cycle</a></li>
                        <li>
                            <button type="button" onClick={() => { setMenuOpen(false); navigate('/login?role=teacher'); }}>
                                Educator Portal →
                            </button>
                        </li>
                    </ul>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                        KRAMIK — Individualized Learning Support
                    </div>
                </div>
            )}

            <main id="main">
                {/* SECTION 02 — HERO */}
                <section ref={heroRef} className="krmk-hero" id="top" aria-label="Introduction">
                    <div className="krmk-stagebox" data-stage-box>
                        <motion.img
                            src="/krmk-media/hero-stage.jpg"
                            alt="Sunlit inclusive special education learning studio"
                            className="krmk-stagebox__bg"
                            style={{ scale: heroImgScale, y: heroImgY }}
                            initial={{ scale: 1.08, opacity: 0.7 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                        />
                        <div className="krmk-stagebox__scrim" aria-hidden="true" />
                        <svg className="krmk-orbit" data-orbit viewBox="0 0 1200 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                            <ellipse cx="640" cy="310" rx="430" ry="145" transform="rotate(-10 640 310)" fill="none" stroke="var(--blue)" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="7 8" />
                            <ellipse cx="640" cy="310" rx="290" ry="100" transform="rotate(-10 640 310)" fill="none" stroke="var(--teal-ink)" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="5 7" />
                            <circle cx="990" cy="220" r="12" fill="var(--sunflower)" data-planet="0" />
                            <circle cx="330" cy="370" r="9" fill="var(--blue)" data-planet="1" />
                            <circle cx="780" cy="400" r="8" fill="var(--teal)" data-planet="2" />
                        </svg>

                        <motion.div
                            className="krmk-sunlabel"
                            aria-hidden="true"
                            initial={{ opacity: 0, y: -10, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.55, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        >
                            <span className="krmk-sunlabel__dot" />
                            <span>Educator-Led Support</span>
                        </motion.div>

                        <div className="krmk-stagebox__content">
                            <motion.div
                                className="krmk-stagebox__top"
                                style={{ y: heroTextY, opacity: heroTextOpacity }}
                            >
                                <motion.span
                                    className="krmk-eyebrow krmk-eyebrow--hero"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    SPECIAL EDUCATION WORKSPACE
                                </motion.span>
                                <motion.h1
                                    className="krmk-h1 krmk-hero__title"
                                    initial={{ opacity: 0, y: 22 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    Precision support<br />for <em>every</em><br />exceptional learner.
                                </motion.h1>
                            </motion.div>

                            <motion.div
                                className="krmk-tags"
                                aria-label="Highlights"
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <span className="krmk-tag krmk-tag--0 kramik-float-0 inline-flex items-center gap-2">
                                    <Target size={14} strokeWidth={2.2} aria-hidden="true" />
                                    Individualized IEP Planning
                                </span>
                                <span className="krmk-tag krmk-tag--1 kramik-float-1 inline-flex items-center gap-2">
                                    <TrendingUp size={14} strokeWidth={2.2} aria-hidden="true" />
                                    Progress Tracking
                                </span>
                                <span className="krmk-tag krmk-tag--2 kramik-float-2 inline-flex items-center gap-2">
                                    <Users size={14} strokeWidth={2.2} aria-hidden="true" />
                                    Care Coordination
                                </span>
                            </motion.div>
                        </div>
                    </div>

                    <motion.div
                        className="krmk-hero__bar krmk-container"
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.65, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <p className="krmk-lead">
                            KRAMIK brings IEP goals, session plans, daily observations, and progress reports into one organized workspace for educators and care teams.
                        </p>

                        <div className="krmk-hero__ctas">
                            <button type="button" className="krmk-btn krmk-btn--tomato kramik-sheen-btn" onClick={() => navigate('/login?role=teacher')}>
                                <span>Launch Educator Suite</span> <span className="arrow" aria-hidden="true">→</span>
                            </button>
                            <a className="krmk-btn krmk-btn--ghost" href="#dashboard-preview">
                                <PlayCircle size={18} /> Interactive Preview
                            </a>
                        </div>

                        <form className="krmk-finder" onSubmit={handleFinderSubmit}>
                            <label className="krmk-finder__label" htmlFor="hero-role-finder" style={{ color: 'var(--teal-ink)' }}>Who are you supporting today?</label>
                            <div className="krmk-finder__row">
                                <select
                                    id="hero-role-finder"
                                    className="krmk-finder__input"
                                    value={selectedRole}
                                    onChange={(e) => setSelectedRole(e.target.value)}
                                >
                                    <option value="teacher">Special Educator</option>
                                    <option value="parent">Parent / Family</option>
                                    <option value="school">Institution Admin</option>
                                </select>
                                <button className="krmk-btn krmk-btn--sunflower krmk-btn--sm" type="submit">Find portal</button>
                            </div>
                            {finderNote && (
                                <p className="krmk-finder__out" aria-live="polite">
                                    {finderNote}{' '}
                                    <button type="button" onClick={() => navigate(`/login?role=${selectedRole}`)} style={{ background: 'none', border: 0, color: 'var(--tomato-ink)', fontWeight: 800, textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>
                                        Open →
                                    </button>
                                </p>
                            )}
                        </form>
                    </motion.div>

                </section>

                {/* SECTION 03 — PRODUCT DASHBOARD PREVIEW */}
                <section ref={previewRef} className="krmk-sec kramik-perspective-stage" id="dashboard-preview" aria-label="Product dashboard preview">
                    <div className="krmk-container">
                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.35 }}
                            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                            style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 24 }}
                        >
                            <div>
                                <span className="krmk-eyebrow">SPECIALIST SESSION HUB</span>
                                <h2 className="krmk-h2" style={{ marginTop: 10 }}>Today’s interventions &amp; <em>developmental</em> trajectory.</h2>
                            </div>
                            <span className="krmk-eyebrow krmk-eyebrow--white">Illustrative sample workspace</span>
                        </motion.div>

                        <motion.div
                            className="krmk-dash-frame kramik-tilt-card"
                            style={{
                                rotateX: smoothRotateX,
                                scale: smoothScale,
                                opacity: previewOpacity,
                                transformOrigin: '50% 80%',
                            }}
                        >
                            <div className="krmk-dash-bar">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800 }}>
                                    <BrandMark />
                                    <span>ACTIVE CLINICAL ROSTER</span>
                                </div>
                                <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--teal-ink)' }}>
                                    Dr. Rachel K. · Special Educator
                                </span>
                            </div>

                            <div className="krmk-dash-grid">
                                <aside className="krmk-dash-rail" aria-label="Dashboard preview navigation">
                                    {dashTabs.map(({ id, icon: Icon }) => {
                                        const isActive = activeDashTab === id;
                                        return (
                                            <button
                                                key={id}
                                                type="button"
                                                className={isActive ? 'is-active' : ''}
                                                onClick={() => setActiveDashTab(id)}
                                            >
                                                {isActive && (
                                                    <motion.span
                                                        layoutId="kramik-dash-preview-tab"
                                                        className="app-nav-pill"
                                                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                                    />
                                                )}
                                                <Icon size={15} />
                                                <span>{id}</span>
                                            </button>
                                        );
                                    })}
                                </aside>

                                <div className="krmk-dash-main">
                                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={activeDashTab}
                                                initial={{ opacity: 0, y: 6 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -4 }}
                                                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                                            >
                                                <h3 className="krmk-h3">Specialist Session Hub</h3>
                                                <p className="krmk-lead" style={{ fontSize: '0.95rem' }}>Viewing: {activeDashTab} · Sample learner context</p>
                                            </motion.div>
                                        </AnimatePresence>
                                        <button type="button" className="krmk-btn krmk-btn--tomato krmk-btn--sm kramik-sheen-btn" onClick={() => navigate('/login?role=teacher')}>
                                            <span>Open live demo</span> <ArrowRight size={15} />
                                        </button>
                                    </div>

                                    <div className="krmk-dash-actions">
                                        <div className="krmk-dash-action kramik-interactive-card">
                                            <CalendarDays size={18} color="var(--blue)" />
                                            <strong style={{ display: 'block', marginTop: 8 }}>New Structured Session</strong>
                                            <small style={{ color: 'var(--muted)', fontWeight: 600 }}>Evidence-backed plan.</small>
                                        </div>
                                        <div className="krmk-dash-action kramik-interactive-card">
                                            <Check size={18} color="var(--teal-ink)" />
                                            <strong style={{ display: 'block', marginTop: 8 }}>Micro-Observation</strong>
                                            <small style={{ color: 'var(--muted)', fontWeight: 600 }}>Capture live milestones.</small>
                                        </div>
                                        <div className="krmk-dash-action kramik-interactive-card">
                                            <BarChart3 size={18} color="var(--tomato)" />
                                            <strong style={{ display: 'block', marginTop: 8 }}>Growth Analytics</strong>
                                            <small style={{ color: 'var(--muted)', fontWeight: 600 }}>Cross-session trends.</small>
                                        </div>
                                    </div>

                                    <div className="krmk-dash-learner">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                            <span className="avatar" style={{ width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center' }}>AS</span>
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <strong style={{ fontSize: '1.05rem' }}>Aarav S.</strong>
                                                    <span className="krmk-prog__badge krmk-prog__badge--blue">IEP Tier II</span>
                                                </div>
                                                <small style={{ color: 'var(--muted)', fontWeight: 700 }}>
                                                    Sensory-Motor Integration · Visual Communication Prompts
                                                </small>
                                            </div>
                                        </div>
                                        <span className="krmk-prog__badge krmk-prog__badge--teal inline-flex items-center gap-1.5">
                                            <span className="kramik-pulse-dot text-emerald-600" aria-hidden="true" />
                                            Ready to Begin
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* SECTION 04 — WHO KRAMIK SERVES */}
                <section className="krmk-serve-strip" aria-label="Who KRAMIK serves">
                    <motion.div
                        className="krmk-container krmk-serve-grid"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div className="krmk-serve-item">
                            <span className="kramik-saas-icon kramik-saas-icon--amber" aria-hidden="true">
                                <GraduationCap size={18} strokeWidth={2.1} />
                            </span>
                            <h3 className="krmk-h3" style={{ marginTop: 12 }}>Students</h3>
                            <p className="krmk-prog__desc" style={{ marginTop: 6 }}>
                                Individualized support that respects every learner’s developmental journey.
                            </p>
                        </div>
                        <div className="krmk-serve-item">
                            <span className="kramik-saas-icon kramik-saas-icon--blue" aria-hidden="true">
                                <Compass size={18} strokeWidth={2.1} />
                            </span>
                            <h3 className="krmk-h3" style={{ marginTop: 12 }}>Educators</h3>
                            <p className="krmk-prog__desc" style={{ marginTop: 6 }}>
                                Practical planning, structured interventions, and meaningful progress tracking.
                            </p>
                        </div>
                        <div className="krmk-serve-item">
                            <span className="kramik-saas-icon kramik-saas-icon--teal" aria-hidden="true">
                                <Stethoscope size={18} strokeWidth={2.1} />
                            </span>
                            <h3 className="krmk-h3" style={{ marginTop: 12 }}>Therapists</h3>
                            <p className="krmk-prog__desc" style={{ marginTop: 6 }}>
                                Aligned, data-informed care across allied specialists.
                            </p>
                        </div>
                        <div className="krmk-serve-item">
                            <span className="kramik-saas-icon kramik-saas-icon--teal" aria-hidden="true">
                                <HeartHandshake size={18} strokeWidth={2.1} />
                            </span>
                            <h3 className="krmk-h3" style={{ marginTop: 12 }}>Families</h3>
                            <p className="krmk-prog__desc" style={{ marginTop: 6 }}>
                                Stay involved, informed and connected with the learner’s progress.
                            </p>
                        </div>
                    </motion.div>
                </section>

                {/* SECTION 05 — THE PROBLEM */}
                <section className="krmk-sec" id="challenge">
                    <div className="krmk-container krmk-problem-grid">
                        <div>
                            <span className="krmk-eyebrow">THE CHALLENGE</span>
                            <h2 className="krmk-h2" style={{ marginTop: 12 }}>Good support can get lost <em>between</em> sessions.</h2>
                            <p className="krmk-lead" style={{ marginTop: 16 }}>
                                Plans live in one place. Notes in another. Progress is remembered, reconstructed, or missed altogether.
                            </p>
                            <p className="krmk-lead" style={{ marginTop: 12 }}>
                                When the details don’t travel with the learner, it becomes harder to keep each intervention consistent, intentional, and responsive.
                            </p>
                            <div style={{ marginTop: 22 }}>
                                <a href="#approach" className="krmk-tlink">A more connected way <ArrowRight size={15} /></a>
                            </div>
                        </div>

                        <div className="krmk-fragment-grid" aria-label="Disconnected records lead to lost context">
                            <div className="krmk-fragment-card">
                                <span className="krmk-prog__badge krmk-prog__badge--blue inline-flex items-center gap-1.5">
                                    <UserCheck size={13} strokeWidth={2.2} aria-hidden="true" /> Learner profiles
                                </span>
                                <p className="krmk-prog__desc" style={{ marginTop: 10 }}>Needs, strengths, and sensory context kept apart.</p>
                            </div>
                            <div className="krmk-fragment-card">
                                <span className="krmk-prog__badge krmk-prog__badge--tomato inline-flex items-center gap-1.5">
                                    <NotebookPen size={13} strokeWidth={2.2} aria-hidden="true" /> Session notes
                                </span>
                                <p className="krmk-prog__desc" style={{ marginTop: 10 }}>What happened today stays in isolated notebooks.</p>
                            </div>
                            <div className="krmk-fragment-card">
                                <span className="krmk-prog__badge krmk-prog__badge--teal inline-flex items-center gap-1.5">
                                    <Target size={13} strokeWidth={2.2} aria-hidden="true" /> Developmental goals
                                </span>
                                <p className="krmk-prog__desc" style={{ marginTop: 10 }}>IEP targets separated from daily room practice.</p>
                            </div>
                            <div className="krmk-fragment-card">
                                <span className="krmk-prog__badge krmk-prog__badge--blue inline-flex items-center gap-1.5">
                                    <BarChart3 size={13} strokeWidth={2.2} aria-hidden="true" /> Progress records
                                </span>
                                <p className="krmk-prog__desc" style={{ marginTop: 10 }}>Context gets lost between sessions and specialists.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION 06 — THE KRAMIK APPROACH */}
                <section className="krmk-sec" id="approach" style={{ background: 'var(--cream)' }}>
                    <div className="krmk-container">
                        <div className="krmk-intro__grid">
                            <div className="krmk-intro__copy">
                                <span className="krmk-eyebrow">A MORE CONNECTED WAY</span>
                                <h2 className="krmk-h2">Everything learned becomes part of what comes <em>next.</em></h2>
                                <p className="krmk-lead">
                                    Bring learner context, goals, sessions, and observations into one continuous practice—so educators can build on what they already know.
                                </p>
                                <div className="krmk-stats">
                                    <div className="krmk-stat">
                                        <span className="krmk-stat__num">6</span>
                                        <span className="krmk-stat__label">connected cycle stages</span>
                                    </div>
                                    <div className="krmk-stat">
                                        <span className="krmk-stat__num">1 : 1</span>
                                        <span className="krmk-stat__label">individualized learner focus</span>
                                    </div>
                                    <div className="krmk-stat">
                                        <span className="krmk-stat__num">3 roles</span>
                                        <span className="krmk-stat__label">educators, families &amp; schools</span>
                                    </div>
                                </div>
                            </div>

                            <div className="krmk-intro__fig">
                                <div className="krmk-blob">
                                    <img src="/krmk-media/intro-learner.jpg" alt="Special educator guiding a learner with tactile materials" data-px="5" />
                                </div>
                                <div className="krmk-sticker" aria-hidden="true">
                                    <strong>100%</strong>
                                    <span>educator-led</span>
                                </div>
                            </div>
                        </div>

                        <div className="krmk-approach-nodes" aria-label="How learner context informs the next step">
                            <div className="krmk-approach-node">Learner Context</div>
                            <div className="krmk-approach-node">Goals</div>
                            <div className="krmk-approach-node">Sessions</div>
                            <div className="krmk-approach-node">Observations</div>
                            <div className="krmk-approach-node is-highlight">Better-informed Next Steps</div>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 22 }}>
                            <span className="krmk-eyebrow inline-flex items-center gap-1.5">
                                <Layers size={13} strokeWidth={2.2} aria-hidden="true" /> ONE LEARNER RECORD
                            </span>
                            <span className="krmk-eyebrow inline-flex items-center gap-1.5">
                                <ArrowUpRight size={13} strokeWidth={2.2} aria-hidden="true" /> CONTEXT THAT CARRIES FORWARD
                            </span>
                            <span className="krmk-eyebrow inline-flex items-center gap-1.5">
                                <ShieldCheck size={13} strokeWidth={2.2} aria-hidden="true" /> EDUCATOR-LED DECISIONS
                            </span>
                        </div>
                    </div>
                </section>

                {/* SECTION 07 — INTERVENTION CYCLE (Sticky Horizontal Scroll-Scrubbed Track) */}
                <section className="krmk-day-scroll" id="cycle" aria-label="Intervention cycle" data-day>
                    <div className="krmk-day__stage">
                        <div className="krmk-day__head-float">
                            <span className="krmk-eyebrow krmk-eyebrow--white">EDUCATOR-LED INTERVENTION</span>
                        </div>

                        <div className="krmk-day__track" data-day-track>
                            {cycleSteps.map((step) => (
                                <article className="krmk-panel" key={step.num} data-day-panel>
                                    <img src={step.img} alt={`${step.title} illustration`} className="krmk-panel__img" data-day-px />
                                    <div className="krmk-panel__card">
                                        <span className="krmk-day__time">{step.num} — {step.title}</span>
                                        <h3 className="krmk-h3" style={{ fontSize: 'clamp(1.55rem, 2.2vw, 2.25rem)', marginBottom: 10 }}>
                                            {step.title}: <em>{step.highlight}</em>
                                        </h3>
                                        <p className="krmk-lead" style={{ fontSize: '0.94rem', marginBottom: 10 }}>{step.detail}</p>
                                        <p style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--teal-ink)', margin: 0 }}>
                                            Support for educator judgment, never a replacement for it.
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <div className="krmk-day__rail krmk-day__rail--sticky" role="tablist" aria-label="Intervention cycle steps">
                            <span className="krmk-day__clock">{currentCycle.num} / 06</span>
                            <div className="krmk-day__bar-wrap">
                                <div className="krmk-day__bar" data-day-bar style={{ width: '16.6%' }} />
                            </div>
                            {cycleSteps.map((step, index) => (
                                <button
                                    key={step.num}
                                    type="button"
                                    role="tab"
                                    aria-selected={activeCycle === index}
                                    className={`krmk-day__pill ${activeCycle === index ? 'is-active' : ''}`}
                                    style={activeCycle === index ? { background: 'var(--teal-ink)', borderColor: 'var(--teal-ink)' } : undefined}
                                    onClick={() => scrollToCycleStep(index)}
                                >
                                    {step.num} · {step.title}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                {/* SECTION 08 — EDUCATOR WORKSPACE */}
                <section className="krmk-sec" id="platform" style={{ background: 'var(--beech)' }}>
                    <div className="krmk-container">
                        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 18, marginBottom: 24 }}>
                            <div>
                                <span className="krmk-eyebrow krmk-eyebrow--white">YOUR WORKSPACE</span>
                                <h2 className="krmk-h2" style={{ marginTop: 12 }}>A workspace that keeps the <em>learner</em> in view.</h2>
                                <p className="krmk-lead" style={{ marginTop: 10 }}>
                                    Bring goals, session preparation, and observations together without losing sight of the individual behind the record.
                                </p>
                            </div>
                            <button type="button" className="krmk-btn krmk-btn--tomato" onClick={() => navigate('/login?role=teacher')}>
                                Explore the Educator Workspace <ArrowRight size={16} />
                            </button>
                        </div>

                        <div className="krmk-dash-frame">
                            <div className="krmk-dash-bar">
                                <span style={{ fontWeight: 800 }}>KRAMIK Workspace Preview</span>
                                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--muted)' }}>Illustrative sample interface</span>
                            </div>
                            <div className="krmk-dash-grid">
                                <aside className="krmk-dash-rail">
                                    {['Overview', 'Learners', 'Sessions', 'Progress'].map((tab) => (
                                        <button
                                            key={tab}
                                            type="button"
                                            className={activeWorkspaceTab === tab ? 'is-active' : ''}
                                            onClick={() => setActiveWorkspaceTab(tab)}
                                        >
                                            <Activity size={14} />
                                            <span>{tab}</span>
                                        </button>
                                    ))}
                                </aside>
                                <div className="krmk-dash-main">
                                    <div className="krmk-dash-learner">
                                        <div>
                                            <span className="krmk-prog__badge krmk-prog__badge--blue">LEARNER PROFILE</span>
                                            <h3 className="krmk-h3" style={{ marginTop: 6 }}>Meher Patel</h3>
                                            <small style={{ color: 'var(--muted)', fontWeight: 700 }}>Strengths, needs &amp; support context.</small>
                                        </div>
                                        <span className="krmk-prog__badge krmk-prog__badge--teal">In Progress</span>
                                    </div>

                                    <div className="krmk-dash-actions" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                                        <div className="krmk-dash-action">
                                            <span className="krmk-prog__badge krmk-prog__badge--tomato">ACTIVE GOAL</span>
                                            <strong style={{ display: 'block', marginTop: 8 }}>Build independence with fine-motor tasks.</strong>
                                            <small style={{ color: 'var(--muted)', fontWeight: 600 }}>Use structured practice with support adjusted to the learner’s response.</small>
                                        </div>
                                        <div className="krmk-dash-action">
                                            <span className="krmk-prog__badge krmk-prog__badge--blue">SESSION PLAN</span>
                                            <strong style={{ display: 'block', marginTop: 8 }}>Goal-led activity sequence.</strong>
                                            <small style={{ color: 'var(--muted)', fontWeight: 600 }}>CONNECTED CONTEXT: Observation → Next Session.</small>
                                        </div>
                                    </div>

                                    <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius-md)', padding: 16, border: '1.5px solid var(--ink-hairline)' }}>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--teal-ink)' }}>RECENT OBSERVATION</span>
                                        <strong style={{ display: 'block', marginTop: 4 }}>Independent placement during practice.</strong>
                                        <small style={{ color: 'var(--muted)', fontWeight: 600 }}>Carry this response into the next plan.</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION 10 — SPECIALISTS AND CARE */}
                <section className="krmk-sec" id="specialists">
                    <div className="krmk-container">
                        <div className="krmk-progs__head">
                            <div>
                                <span className="krmk-eyebrow">CONNECTED CARE</span>
                                <h2 className="krmk-h2" style={{ marginTop: 12 }}>Better continuity, across the <em>people</em> who care.</h2>
                            </div>
                            <div style={{ maxWidth: 360 }}>
                                <p className="krmk-lead">
                                    KRAMIK gives each person a role in the intervention journey, with educators at its center.
                                </p>
                            </div>
                        </div>

                        <div className="krmk-progs__grid">
                            <article className="krmk-prog">
                                <div className="krmk-prog__img">
                                    <img src="/krmk-media/role-educator.jpg" alt="Educators and therapists workspace" />
                                </div>
                                <div className="krmk-prog__body">
                                    <span className="krmk-prog__badge krmk-prog__badge--teal">01 — PRIMARY WORKSPACE</span>
                                    <h3 className="krmk-h3">Educators &amp; Therapists</h3>
                                    <p className="krmk-prog__desc">Shape goals, prepare sessions, record observations, and guide each next step.</p>
                                    <div className="krmk-prog__meta">
                                        <button type="button" className="krmk-btn krmk-btn--tomato krmk-btn--sm" onClick={() => navigate('/login?role=teacher')}>
                                            Educator Sign In →
                                        </button>
                                    </div>
                                </div>
                            </article>

                            <article className="krmk-prog krmk-prog--mid">
                                <div className="krmk-prog__img">
                                    <img src="/krmk-media/role-family.jpg" alt="Families supporting view" />
                                </div>
                                <div className="krmk-prog__body">
                                    <span className="krmk-prog__badge krmk-prog__badge--tomato">02 — SUPPORTING VIEW</span>
                                    <h3 className="krmk-h3">Families</h3>
                                    <p className="krmk-prog__desc">Follow meaningful progress and stay connected to a learner’s support journey.</p>
                                    <div className="krmk-prog__meta">
                                        <button type="button" className="krmk-btn krmk-btn--ghost krmk-btn--sm" onClick={() => navigate('/login?role=parent')}>
                                            Family Access →
                                        </button>
                                    </div>
                                </div>
                            </article>

                            <article className="krmk-prog">
                                <div className="krmk-prog__img">
                                    <img src="/krmk-media/role-school.jpg" alt="Institutions program oversight" />
                                </div>
                                <div className="krmk-prog__body">
                                    <span className="krmk-prog__badge krmk-prog__badge--blue">03 — PROGRAM OVERSIGHT</span>
                                    <h3 className="krmk-h3">Institutions</h3>
                                    <p className="krmk-prog__desc">Oversee educator accounts, intervention records, and institutional activity.</p>
                                    <div className="krmk-prog__meta">
                                        <button type="button" className="krmk-btn krmk-btn--ghost krmk-btn--sm" onClick={() => navigate('/login?role=school')}>
                                            Institution Access →
                                        </button>
                                    </div>
                                </div>
                            </article>
                        </div>
                    </div>
                </section>

                {/* SECTION 11 — RESOURCES & SECTION 12 — FAQS */}
                <section className="krmk-sec" id="resources" style={{ background: 'var(--beech)' }}>
                    <div className="krmk-container krmk-teach__grid">
                        <div>
                            <span className="krmk-eyebrow krmk-eyebrow--white">RESOURCES</span>
                            <h2 className="krmk-h2" style={{ marginTop: 12 }}>Why <em>individualized</em> support matters.</h2>
                            <div className="krmk-team" style={{ marginTop: 20 }}>
                                <a className="krmk-member" href="/overview/why-special-ed">
                                    <h3 className="krmk-member__name">Why Individualized Education Matters</h3>
                                    <span className="krmk-member__years">Read more →</span>
                                </a>
                                <a className="krmk-member" href="/overview/nearby-ngos">
                                    <h3 className="krmk-member__name">Inclusive Education Resources</h3>
                                    <span className="krmk-member__years">Read more →</span>
                                </a>
                                <a className="krmk-member" href="/overview/champion-schools">
                                    <h3 className="krmk-member__name">Evidence-Informed Intervention</h3>
                                    <span className="krmk-member__years">Read more →</span>
                                </a>
                                <a className="krmk-member" href="/overview/careers-competitions">
                                    <h3 className="krmk-member__name">Technology for Accessible Learning</h3>
                                    <span className="krmk-member__years">Read more →</span>
                                </a>
                            </div>
                            <div style={{ marginTop: 22 }}>
                                <a className="krmk-btn krmk-btn--tomato krmk-btn--sm" href="/overview/why-special-ed">
                                    Explore Resources <ArrowRight size={15} />
                                </a>
                            </div>
                        </div>

                        <div id="faqs">
                            <span className="krmk-eyebrow krmk-eyebrow--white">FREQUENTLY ASKED QUESTIONS</span>
                            <h2 className="krmk-h2" style={{ marginTop: 12 }}>Clear answers for educators, therapists &amp; <em>leadership.</em></h2>
                            <p className="krmk-lead" style={{ marginTop: 10, marginBottom: 20 }}>
                                Everything you need to know about adopting KRAMIK in clinical, classroom, and home support routines.
                            </p>

                            <div className="krmk-faq-list">
                                {faqs.map((faq, idx) => {
                                    const isOpen = openFaq === idx;
                                    return (
                                        <div className="krmk-faq-item" key={faq.q}>
                                            <button
                                                type="button"
                                                onClick={() => setOpenFaq(isOpen ? null : idx)}
                                                aria-expanded={isOpen}
                                                className="krmk-faq-question"
                                            >
                                                <span>{faq.q}</span>
                                                <ChevronDown size={18} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 180ms ease', flexShrink: 0 }} />
                                            </button>
                                            <AnimatePresence initial={false}>
                                            {isOpen && (
                                                <motion.div
                                                    key="faq-answer"
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="krmk-faq-answer">
                                                        {faq.a}
                                                    </div>
                                                </motion.div>
                                            )}
                                            </AnimatePresence>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION 13 — FINAL CTA */}
                <section className="krmk-closing">
                    <div className="krmk-closing__orb krmk-closing__orb--sun" aria-hidden="true" />
                    <div className="krmk-closing__orb krmk-closing__orb--tom" aria-hidden="true" />
                    <motion.div
                        className="krmk-container"
                        style={{ position: 'relative', zIndex: 2 }}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.35 }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <span className="krmk-eyebrow krmk-eyebrow--white">A more connected way forward</span>
                        <h2 className="krmk-h2">Every learner has a <em>next step.</em></h2>
                        <p>Help every next step feel more intentional.</p>
                        <button
                            type="button"
                            className="krmk-btn krmk-btn--tomato kramik-sheen-btn"
                            onClick={() => navigate('/login?role=teacher')}
                        >
                            <span>Explore KRAMIK</span> <span className="arrow" aria-hidden="true">→</span>
                        </button>
                    </motion.div>
                </section>
            </main>

            {/* SECTION 14 — FOOTER */}
            <footer className="krmk-footer" id="contact">
                <div className="krmk-container">
                    <div className="krmk-footer-grid">
                        <div>
                            <BrandLogo className="brand-logo--footer brand-logo--on-dark" />
                            <p style={{ color: 'var(--cream-muted)', fontSize: '0.92rem', marginTop: 12, fontWeight: 600 }}>
                                Individualized learning support for special educators, families, therapists, and schools.
                            </p>
                            <p style={{ color: 'var(--sunflower)', fontSize: '0.82rem', marginTop: 10, fontWeight: 700 }}>
                                Aligned with UN SDG 4 (Quality Education) &amp; SSIT Global Standards.
                            </p>
                        </div>

                        <div>
                            <h4>PLATFORM</h4>
                            <ul>
                                <li><button type="button" onClick={() => navigate('/login?role=teacher')}>For Educators</button></li>
                                <li><button type="button" onClick={() => navigate('/login?role=parent')}>For Families</button></li>
                                <li><button type="button" onClick={() => navigate('/login?role=school')}>For Institutions</button></li>
                                <li><button type="button" onClick={() => navigate('/app')}>Live Demo Sandbox</button></li>
                            </ul>
                        </div>

                        <div>
                            <h4>EXPLORE</h4>
                            <ul>
                                <li><a href="#approach">Our Approach</a></li>
                                <li><a href="#cycle">Intervention Cycle</a></li>
                                <li><a href="#specialists">Impact &amp; Roles</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4>RESOURCES</h4>
                            <ul>
                                <li><a href="/overview/why-special-ed">Inclusive Education</a></li>
                                <li><a href="/overview/nearby-ngos">Support &amp; NGOs</a></li>
                                <li><a href="#faqs">FAQs</a></li>
                                <li><a href="/overview/champion-schools">Champion Schools</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4>CONNECT</h4>
                            <ul>
                                <li><a href="mailto:yashchoubey70@gmail.com"><Mail size={13} style={{ display: 'inline', marginRight: 6 }} />yashchoubey70@gmail.com</a></li>
                                <li><a href="https://www.linkedin.com/in/yashchoubey09" target="_blank" rel="noopener noreferrer"><Linkedin size={13} style={{ display: 'inline', marginRight: 6 }} />LinkedIn Profile <ArrowUpRight size={12} style={{ display: 'inline' }} /></a></li>
                                <li><a href="tel:8447904432"><Phone size={13} style={{ display: 'inline', marginRight: 6 }} />+91 8447904432</a></li>
                            </ul>
                        </div>
                    </div>

                    <div className="krmk-wordmark" aria-hidden="true">kramik</div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingTop: 12, fontSize: '0.85rem', color: 'var(--cream-muted)' }}>
                        <div>
                            © 2026 KRAMIK. All rights reserved. · <a href="/overview/privacy-policy">Privacy Policy</a> | <a href="/overview/terms">Terms &amp; Conditions</a>
                        </div>
                        <div style={{ fontWeight: 800, color: 'var(--sunflower)' }}>
                            Educator-led. Learner-centered.
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
