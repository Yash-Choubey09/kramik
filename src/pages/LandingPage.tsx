import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Activity, ArrowRight, ArrowUpRight, BarChart3, CalendarDays, Check,
    ChevronDown, CircleDot, Compass, Eye, FileText, HeartHandshake,
    Home, Layers3, Linkedin, Mail, Phone, PlayCircle, Sparkles, Users, UsersRound,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';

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
        q: '01. How does KRAMIK integrate with standard IEP frameworks?',
        a: 'KRAMIK organizes individualized developmental goals alongside structured intervention sessions and longitudinal learner observations. It helps educators translate broader objectives into manageable micro-steps and track progress over time.',
    },
    {
        q: '02. Does KRAMIK replace the teacher or therapist’s professional judgment?',
        a: 'No. KRAMIK is designed to support educators and allied professionals, not replace them. Its intelligence layer helps organize observations, identify potential patterns and suggest possible next steps for professional review. All intervention decisions remain with qualified professionals.',
    },
    {
        q: '03. How do families and allied specialists (SLP, OT) collaborate?',
        a: 'KRAMIK aims to create a more connected intervention journey by allowing relevant learner context and progress information to be shared across educators, therapists and families through appropriate role-based access.',
    },
    {
        q: '04. How is student data safeguarded and kept compliant?',
        a: 'KRAMIK is designed with learner privacy, controlled access and responsible data handling as important considerations. Security and regulatory compliance claims should only be published when the corresponding technical and legal requirements have been implemented and verified.',
    },
    {
        q: '05. How can our school or institution onboard educators to KRAMIK?',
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
            <a className="skip" href="#main">Skip to content</a>

            {/* SECTION 01 — NAVIGATION */}
            <header className="krmk-nav">
                <a className="krmk-nav__brand" href="#top" aria-label="KRAMIK home">
                    <BrandMark />
                    <span>KRAMIK<sup>®</sup></span>
                </a>

                <nav aria-label="Primary">
                    <ul className="krmk-nav__links">
                        <li><a href="#approach">Our Approach</a></li>
                        <li><a href="#platform">Platform</a></li>
                        <li><a href="#specialists">Specialists &amp; Care</a></li>
                        <li><a href="#cycle">Intervention Cycle</a></li>
                        <li><a href="#quantum-engine">Quantum Intelligence</a></li>
                    </ul>
                </nav>

                <button
                    type="button"
                    className="krmk-btn krmk-btn--tomato krmk-btn--sm krmk-nav__cta"
                    onClick={() => navigate('/login?role=teacher')}
                >
                    Educator Portal <span className="arrow" aria-hidden="true">→</span>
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
                        <li><a href="#quantum-engine" onClick={() => setMenuOpen(false)}>Quantum Intelligence</a></li>
                        <li>
                            <button type="button" onClick={() => { setMenuOpen(false); navigate('/login?role=teacher'); }}>
                                Educator Portal →
                            </button>
                        </li>
                    </ul>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                        KRAMIK — Adaptive Intervention Intelligence Platform
                    </div>
                </div>
            )}

            <main id="main">
                {/* SECTION 02 — HERO */}
                <section className="krmk-hero" id="top" aria-label="Introduction">
                    <div className="krmk-stagebox" data-stage-box>
                        <img
                            src="/krmk-media/hero-stage.jpg"
                            alt="Sunlit inclusive special education learning studio"
                            className="krmk-stagebox__bg"
                        />
                        <div className="krmk-stagebox__scrim" aria-hidden="true" />
                        <svg className="krmk-orbit" data-orbit viewBox="0 0 1200 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                            <ellipse cx="640" cy="310" rx="430" ry="145" transform="rotate(-10 640 310)" fill="none" stroke="#3B5B92" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="7 8" />
                            <ellipse cx="640" cy="310" rx="290" ry="100" transform="rotate(-10 640 310)" fill="none" stroke="#2F6E67" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="5 7" />
                            <circle cx="990" cy="220" r="12" fill="#E26D5A" data-planet="0" />
                            <circle cx="330" cy="370" r="9" fill="#3B5B92" data-planet="1" />
                            <circle cx="780" cy="400" r="8" fill="#5FA8A0" data-planet="2" />
                        </svg>

                        <div className="krmk-sunlabel" aria-hidden="true">
                            <span className="krmk-sunlabel__dot" />
                            <span>Educator-Led Intelligence</span>
                        </div>

                        <div className="krmk-stagebox__content">
                            <div className="krmk-stagebox__top">
                                <span className="krmk-eyebrow krmk-eyebrow--hero">CLINICAL-GRADE SPECIAL EDUCATION PLATFORM</span>
                                <h1 className="krmk-h1 krmk-hero__title">
                                    Precision support<br />for <em>every</em><br />exceptional learner.
                                </h1>
                            </div>

                            <div className="krmk-tags" aria-label="Highlights">
                                <span className="krmk-tag krmk-tag--0">Adaptive IEP Planning</span>
                                <span className="krmk-tag krmk-tag--1">Progress Telemetry</span>
                                <span className="krmk-tag krmk-tag--2">Care Coordination</span>
                            </div>
                        </div>
                    </div>

                    <div className="krmk-hero__bar krmk-container">
                        <p className="krmk-lead">
                            KRAMIK unifies IEP milestones, sensory-attuned session workflows, and continuous behavioural telemetry into an evidence-informed intelligence system for special educators.
                        </p>

                        <div className="krmk-hero__ctas">
                            <button type="button" className="krmk-btn krmk-btn--tomato" onClick={() => navigate('/login?role=teacher')}>
                                Launch Educator Suite <span className="arrow" aria-hidden="true">→</span>
                            </button>
                            <a className="krmk-btn krmk-btn--ghost" href="#dashboard-preview">
                                <PlayCircle size={18} /> Interactive Preview
                            </a>
                        </div>

                        <form className="krmk-finder" onSubmit={handleFinderSubmit} style={{ background: 'var(--surface-white)', border: '1.5px solid var(--ink-hairline)', boxShadow: 'var(--shadow-card)' }}>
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
                    </div>

                    <div className="krmk-container krmk-hero-features">
                        <div className="krmk-feature-tile">
                            <span className="krmk-feature-tile__icon"><Layers3 size={18} /></span>
                            <div><b>Adaptive IEP Planning</b><small>Curated micro-steps</small></div>
                        </div>
                        <div className="krmk-feature-tile">
                            <span className="krmk-feature-tile__icon"><BarChart3 size={18} /></span>
                            <div><b>Progress Telemetry</b><small>Structured observations</small></div>
                        </div>
                        <div className="krmk-feature-tile">
                            <span className="krmk-feature-tile__icon"><UsersRound size={18} /></span>
                            <div><b>Family &amp; Allied Sync</b><small>Shared learner context</small></div>
                        </div>
                        <div className="krmk-feature-tile">
                            <span className="krmk-feature-tile__icon"><HeartHandshake size={18} /></span>
                            <div><b>Care Coordination</b><small>OT &amp; Speech aligned</small></div>
                        </div>
                    </div>
                </section>

                {/* SECTION 03 — PRODUCT DASHBOARD PREVIEW */}
                <section className="krmk-sec" id="dashboard-preview" aria-label="Product dashboard preview">
                    <div className="krmk-container">
                        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 24 }}>
                            <div>
                                <span className="krmk-eyebrow">SPECIALIST SESSION HUB</span>
                                <h2 className="krmk-h2" style={{ marginTop: 10 }}>Today’s interventions &amp; <em>developmental</em> trajectory.</h2>
                            </div>
                            <span className="krmk-eyebrow krmk-eyebrow--white">Illustrative sample workspace</span>
                        </div>

                        <div className="krmk-dash-frame">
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
                                    {dashTabs.map(({ id, icon: Icon }) => (
                                        <button
                                            key={id}
                                            type="button"
                                            className={activeDashTab === id ? 'is-active' : ''}
                                            onClick={() => setActiveDashTab(id)}
                                        >
                                            <Icon size={15} />
                                            <span>{id}</span>
                                        </button>
                                    ))}
                                </aside>

                                <div className="krmk-dash-main">
                                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                                        <div>
                                            <h3 className="krmk-h3">Specialist Session Hub</h3>
                                            <p className="krmk-lead" style={{ fontSize: '0.95rem' }}>Viewing: {activeDashTab} · Sample learner context</p>
                                        </div>
                                        <button type="button" className="krmk-btn krmk-btn--tomato krmk-btn--sm" onClick={() => navigate('/login?role=teacher')}>
                                            Open live demo <ArrowRight size={15} />
                                        </button>
                                    </div>

                                    <div className="krmk-dash-actions">
                                        <div className="krmk-dash-action">
                                            <CalendarDays size={18} color="#3B5B92" />
                                            <strong style={{ display: 'block', marginTop: 8 }}>New Structured Session</strong>
                                            <small style={{ color: 'var(--muted)', fontWeight: 600 }}>Evidence-backed plan.</small>
                                        </div>
                                        <div className="krmk-dash-action">
                                            <Check size={18} color="#B23F2D" />
                                            <strong style={{ display: 'block', marginTop: 8 }}>Micro-Observation</strong>
                                            <small style={{ color: 'var(--muted)', fontWeight: 600 }}>Capture live milestones.</small>
                                        </div>
                                        <div className="krmk-dash-action">
                                            <BarChart3 size={18} color="#2F6E67" />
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
                                        <span className="krmk-prog__badge krmk-prog__badge--teal">Ready to Begin</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION 04 — WHO KRAMIK SERVES */}
                <section className="krmk-serve-strip" aria-label="Who KRAMIK serves">
                    <div className="krmk-container krmk-serve-grid">
                        <div className="krmk-serve-item">
                            <Compass size={20} color="#B23F2D" />
                            <h3 className="krmk-h3" style={{ marginTop: 10 }}>Students</h3>
                            <p className="krmk-prog__desc" style={{ marginTop: 6 }}>
                                Individualized support that respects every learner’s developmental journey.
                            </p>
                        </div>
                        <div className="krmk-serve-item">
                            <Sparkles size={20} color="#3B5B92" />
                            <h3 className="krmk-h3" style={{ marginTop: 10 }}>Educators</h3>
                            <p className="krmk-prog__desc" style={{ marginTop: 6 }}>
                                Smarter planning, structured interventions and meaningful progress tracking.
                            </p>
                        </div>
                        <div className="krmk-serve-item">
                            <Eye size={20} color="#2F6E67" />
                            <h3 className="krmk-h3" style={{ marginTop: 10 }}>Therapists</h3>
                            <p className="krmk-prog__desc" style={{ marginTop: 6 }}>
                                Aligned, data-informed care across allied specialists.
                            </p>
                        </div>
                        <div className="krmk-serve-item">
                            <HeartHandshake size={20} color="#B23F2D" />
                            <h3 className="krmk-h3" style={{ marginTop: 10 }}>Families</h3>
                            <p className="krmk-prog__desc" style={{ marginTop: 6 }}>
                                Stay involved, informed and connected with the learner’s progress.
                            </p>
                        </div>
                    </div>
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
                                <span className="krmk-prog__badge krmk-prog__badge--blue">Learner profiles</span>
                                <p className="krmk-prog__desc" style={{ marginTop: 10 }}>Needs, strengths, and sensory context kept apart.</p>
                            </div>
                            <div className="krmk-fragment-card">
                                <span className="krmk-prog__badge krmk-prog__badge--tomato">Session notes</span>
                                <p className="krmk-prog__desc" style={{ marginTop: 10 }}>What happened today stays in isolated notebooks.</p>
                            </div>
                            <div className="krmk-fragment-card">
                                <span className="krmk-prog__badge krmk-prog__badge--teal">Developmental goals</span>
                                <p className="krmk-prog__desc" style={{ marginTop: 10 }}>IEP targets separated from daily room practice.</p>
                            </div>
                            <div className="krmk-fragment-card">
                                <span className="krmk-prog__badge krmk-prog__badge--blue">Progress records</span>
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

                        <div className="krmk-approach-nodes">
                            <div className="krmk-approach-node">Learner Context</div>
                            <div className="krmk-approach-node">Goals</div>
                            <div className="krmk-approach-node">Sessions</div>
                            <div className="krmk-approach-node">Observations</div>
                            <div className="krmk-approach-node is-highlight">Better-informed Next Steps</div>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 22 }}>
                            <span className="krmk-eyebrow">ONE LEARNER RECORD</span>
                            <span className="krmk-eyebrow">CONTEXT THAT CARRIES FORWARD</span>
                            <span className="krmk-eyebrow">EDUCATOR-LED DECISIONS</span>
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

                {/* SECTION 09 — QUANTUM ENGINE */}
                <section className="krmk-rain" id="quantum-engine" style={{ background: 'var(--cream)' }}>
                    <div className="krmk-container krmk-rain__grid">
                        <div className="krmk-rain__card" style={{ background: 'var(--beech)' }}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                <span className="krmk-eyebrow krmk-eyebrow--white">THE QUANTUM ENGINE</span>
                                <span className="krmk-eyebrow">AN EDUCATOR-LED LOOP</span>
                            </div>
                            <h2 className="krmk-h2">Meet the <em>Quantum</em> Engine.</h2>
                            <p className="krmk-lead">
                                KRAMIK’s adaptive intelligence layer is designed to connect observations over time, notice patterns, and surface possible next steps for educators to consider.
                            </p>
                            <p style={{ fontWeight: 800, color: 'var(--ink)', margin: 0 }}>
                                The educator stays in control. Insights inform professional judgment; they do not make decisions for a child.
                            </p>
                            <div className="krmk-rain__gauge">
                                <span className="krmk-rain__gauge-tag">LEARNER CONTEXT</span>
                                <span>→ PROFESSIONAL JUDGMENT</span>
                            </div>
                        </div>

                        <div className="krmk-quantum-flow">
                            <article className="krmk-quantum-node">
                                <span className="krmk-prog__badge krmk-prog__badge--teal">01 / NOTICE</span>
                                <h3 className="krmk-h3" style={{ marginTop: 10 }}>Observations</h3>
                                <p className="krmk-prog__desc" style={{ marginTop: 6 }}>Responses and support used.</p>
                            </article>
                            <article className="krmk-quantum-node is-focus">
                                <span className="krmk-prog__badge" style={{ background: 'var(--sunflower)', color: 'var(--ink)' }}>02 / CONNECT</span>
                                <h3 className="krmk-h3" style={{ marginTop: 10, color: 'var(--cream)' }}>Patterns</h3>
                                <p style={{ marginTop: 6, fontSize: '0.92rem', color: 'var(--cream-muted)', fontWeight: 600 }}>What may be changing.</p>
                            </article>
                            <article className="krmk-quantum-node">
                                <span className="krmk-prog__badge krmk-prog__badge--tomato">03 / CONSIDER</span>
                                <h3 className="krmk-h3" style={{ marginTop: 10 }}>Next Step</h3>
                                <p className="krmk-prog__desc" style={{ marginTop: 6 }}>For educator review.</p>
                            </article>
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
                                <a className="krmk-member" style={{ background: 'var(--surface-white)' }} href="/overview/why-special-ed">
                                    <h3 className="krmk-member__name">Why Individualized Education Matters</h3>
                                    <span className="krmk-member__years">Read more →</span>
                                </a>
                                <a className="krmk-member" style={{ background: 'var(--surface-white)' }} href="/overview/nearby-ngos">
                                    <h3 className="krmk-member__name">Inclusive Education Resources</h3>
                                    <span className="krmk-member__years">Read more →</span>
                                </a>
                                <a className="krmk-member" style={{ background: 'var(--surface-white)' }} href="/overview/champion-schools">
                                    <h3 className="krmk-member__name">Evidence-Informed Intervention</h3>
                                    <span className="krmk-member__years">Read more →</span>
                                </a>
                                <a className="krmk-member" style={{ background: 'var(--surface-white)' }} href="/overview/careers-competitions">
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

                            <div style={{ display: 'grid', gap: 10 }}>
                                {faqs.map((faq, idx) => {
                                    const isOpen = openFaq === idx;
                                    return (
                                        <div key={faq.q} style={{ background: 'var(--surface-white)', border: '1.5px solid var(--ink-hairline)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                                            <button
                                                type="button"
                                                onClick={() => setOpenFaq(isOpen ? null : idx)}
                                                aria-expanded={isOpen}
                                                style={{
                                                    width: '100%',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    gap: 12,
                                                    padding: '15px 18px',
                                                    background: 'transparent',
                                                    border: 0,
                                                    textAlign: 'left',
                                                    fontWeight: 800,
                                                    fontSize: '0.95rem',
                                                    cursor: 'pointer',
                                                    color: 'var(--ink)',
                                                }}
                                            >
                                                <span>{faq.q}</span>
                                                <ChevronDown size={18} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 180ms ease', flexShrink: 0 }} />
                                            </button>
                                            {isOpen && (
                                                <div style={{ padding: '0 18px 16px', color: 'var(--muted)', fontSize: '0.92rem', fontWeight: 600 }}>
                                                    {faq.a}
                                                </div>
                                            )}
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
                    <div className="krmk-container" style={{ position: 'relative', zIndex: 2 }}>
                        <span className="krmk-eyebrow krmk-eyebrow--white">A more connected way forward</span>
                        <h2 className="krmk-h2">Every learner has a <em>next step.</em></h2>
                        <p>Help every next step feel more intentional.</p>
                        <button
                            type="button"
                            className="krmk-btn krmk-btn--tomato"
                            onClick={() => navigate('/login?role=teacher')}
                        >
                            Explore KRAMIK <span className="arrow" aria-hidden="true">→</span>
                        </button>
                    </div>
                </section>
            </main>

            {/* SECTION 14 — FOOTER */}
            <footer className="krmk-footer" id="contact">
                <div className="krmk-container">
                    <div className="krmk-footer-grid">
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem' }}>
                                <BrandMark />
                                <span>KRAMIK<sup>®</sup></span>
                            </div>
                            <p style={{ color: 'var(--cream-muted)', fontSize: '0.92rem', marginTop: 12, fontWeight: 600 }}>
                                Adaptive intervention intelligence for individualized special education. Every learner deserves a thoughtful next step.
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
                                <li><a href="#quantum-engine">Quantum Engine</a></li>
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
