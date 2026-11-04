import { ArrowRight, ArrowUpRight, BarChart3, CalendarDays, Check, CheckCircle2, ChevronDown, CircleHelp, CircleDot, Compass, Eye, FileText, HeartHandshake, Home, Layers3, Linkedin, Mail, Menu, Phone, PlayCircle, Sparkles, Users, UsersRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandMark } from '@/components/BrandMark';

const cycle = [
    { title: 'Understand', detail: 'Start with the whole learner: strengths, needs, context, and what matters to them.' },
    { title: 'Set goals', detail: 'Give each intervention a clear, individual direction.' },
    { title: 'Plan', detail: 'Shape a structured session around the learner and the evidence so far.' },
    { title: 'Deliver', detail: 'Bring the plan into the room, with the educator in control.' },
    { title: 'Observe', detail: 'Capture responses, support used, and meaningful moments.' },
    { title: 'Adapt', detail: 'Carry what you learned into a more informed next step.' },
];

const faqs = [
    {
        q: 'How does KRAMIK integrate with standard IEP (Individualized Education Program) frameworks?',
        a: 'KRAMIK structures longitudinal developmental milestones directly alongside real-time classroom sessions. It translates broad annual IEP goals into measurable micro-steps that special educators and therapy specialists can log in seconds without clinical overhead.'
    },
    {
        q: 'Does KRAMIK replace the teacher or therapist\'s clinical judgment?',
        a: 'Never. KRAMIK is an educator-first co-pilot. Our Quantum Intelligence layer computes behavioral responses, sensory triggers, and engagement patterns to surface proactive suggestions, but every diagnostic and instructional decision stays strictly with the educator.'
    },
    {
        q: 'How do families and allied specialists (SLP, OT) collaborate?',
        a: 'Families receive a dedicated portal that reflects qualitative highlights, celebrated progress, and sensory-friendly routines for home. Speech-language pathologists and occupational therapists access aligned session telemetry to maintain single-truth consistency.'
    },
    {
        q: 'How is student data safeguarded and kept compliant?',
        a: 'KRAMIK is built with strict role-based access control, encrypted at rest and in transit. Student profiles are compartmentalized so only verified educators, verified specialists, and authenticated parents access relevant records.'
    },
    {
        q: 'How can our school or institution onboard educators to KRAMIK?',
        a: 'Institutional administrators can deploy KRAMIK across classrooms through our dedicated school admin portal. Reach out to our leadership directly via the contact details below to schedule an onboarding consultation.'
    }
];

export function LandingPage() {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const ribbonSvgRef = useRef<SVGSVGElement>(null);
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const openWorkspace = () => navigate('/login?role=teacher');
    const closeMenu = () => setMenuOpen(false);

    useEffect(() => {
        const revealItems = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
        if (!('IntersectionObserver' in window)) {
            revealItems.forEach(el => el.classList.add('is-visible'));
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05, rootMargin: '50px 0px 50px 0px' });

        revealItems.forEach((item) => observer.observe(item));
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const story = document.querySelector<HTMLElement>('.kramik-story');
        if (!story || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        let frame = 0;
        const updateParallax = () => {
            frame = 0;
            story.style.setProperty('--story-scroll', `${Math.min(window.scrollY * 0.08, 48)}px`);
        };
        const handleScroll = () => {
            if (!frame) frame = window.requestAnimationFrame(updateParallax);
        };

        updateParallax();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
            if (frame) window.cancelAnimationFrame(frame);
        };
    }, []);

    useEffect(() => {
        const svg = ribbonSvgRef.current;
        const section = svg?.closest<HTMLElement>('.story-approach');
        const path = svg?.querySelector<SVGPathElement>('.ribbon-path-line');
        const pointer = svg?.querySelector<SVGCircleElement>('.ribbon-pointer');
        const pointerGlow = svg?.querySelector<SVGCircleElement>('.ribbon-pointer-glow');
        if (!svg || !section || !path || !pointer || !pointerGlow || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const pathLength = path.getTotalLength();
        let frame = 0;
        const updateRibbon = () => {
            frame = 0;
            const bounds = section.getBoundingClientRect();
            const sectionTop = bounds.top + window.scrollY;
            const travelStart = sectionTop - window.innerHeight * 0.65;
            const travelDistance = bounds.height + window.innerHeight * 0.65;
            const travel = Math.min(1, Math.max(0, (window.scrollY - travelStart) / travelDistance));
            const point = path.getPointAtLength(pathLength * travel);
            pointer.setAttribute('cx', String(point.x));
            pointer.setAttribute('cy', String(point.y));
            pointerGlow.setAttribute('cx', String(point.x));
            pointerGlow.setAttribute('cy', String(point.y));
            path.style.strokeDashoffset = String(pathLength * (1 - travel));
            section.style.setProperty('--ribbon-progress', String(travel));
            svg.style.setProperty('--ribbon-progress', String(travel));
        };
        const handleScroll = () => {
            if (!frame) frame = window.requestAnimationFrame(updateRibbon);
        };

        updateRibbon();
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleScroll);
        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
            if (frame) window.cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <div className="kramik-story">
            <a className="story-skip" href="#story-main">Skip to content</a>
            <header className="story-nav">
                <a className="story-brand" href="#top" aria-label="KRAMIK home">
                    <BrandMark />
                    <span>KRAMIK</span>
                    <i>®</i>
                </a>
                <button className="story-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="story-navigation" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>
                    {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
                <nav id="story-navigation" className={`story-nav-links ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
                    <a href="#approach" onClick={closeMenu}>Our Approach</a>
                    <a className="story-nav-platform" href="#workspace" onClick={closeMenu}>Platform</a>
                    <a href="#people" onClick={closeMenu}>Specialists & Care</a>
                    <a href="#cycle" onClick={closeMenu}>Intervention Cycle</a>
                    <a href="#quantum-engine" onClick={closeMenu}>Quantum Intelligence</a>
                    <button className="story-signin" type="button" onClick={() => navigate('/login?role=teacher')}>
                        <span>Educator Portal</span>
                        <ArrowUpRight size={14} />
                    </button>
                </nav>
            </header>

            <main id="story-main">
                <section className="story-hero" id="top" aria-labelledby="story-title">
                    <div className="story-hero-copy">
                        <div className="story-badge-pill">
                            <span className="story-badge-dot" />
                            <span>Clinical-Grade Special Education Platform</span>
                        </div>
                        <h1 id="story-title">
                            <span className="story-hero-line">Precision support</span>
                            <em>for every exceptional learner.</em>
                        </h1>
                        <p className="story-hero-description">
                            KRAMIK unifies IEP milestones, sensory-attuned session workflows, and continuous behavioral telemetry into an evidence-based clinical intelligence system for special educators.
                        </p>
                        <div className="story-hero-actions">
                            <button className="story-cta" type="button" onClick={openWorkspace}>
                                Launch Educator Suite <ArrowRight size={16} />
                            </button>
                            <a className="story-demo-link" href="#workspace">
                                <PlayCircle size={18} /> Interactive preview
                            </a>
                        </div>
                        <div className="story-hero-features">
                            <div className="hero-feature-item">
                                <span className="hero-feature-icon"><Layers3 size={18} /></span>
                                <div>
                                    <b>Adaptive IEP Planning</b>
                                    <small>Curated micro-steps</small>
                                </div>
                            </div>
                            <div className="hero-feature-item">
                                <span className="hero-feature-icon"><BarChart3 size={18} /></span>
                                <div>
                                    <b>Progress Telemetry</b>
                                    <small>Zero friction observations</small>
                                </div>
                            </div>
                            <div className="hero-feature-item">
                                <span className="hero-feature-icon"><UsersRound size={18} /></span>
                                <div>
                                    <b>Family & Allied Sync</b>
                                    <small>Shared longitudinal care</small>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="journey-art" role="img" aria-label="KRAMIK live intervention dashboard preview">
                        <div className="hero-float-card hero-float-care">
                            <span className="float-icon-wrap"><HeartHandshake size={20} /></span>
                            <div className="float-card-text">
                                <strong>Care Coordination</strong>
                                <small>OT & Speech aligned</small>
                            </div>
                        </div>

                        <div className="hero-float-card hero-float-chart">
                            <span className="float-icon-wrap float-icon-green"><BarChart3 size={20} /></span>
                            <div className="float-card-text">
                                <strong>84% Mastery</strong>
                                <small>Fine-motor retention</small>
                            </div>
                        </div>

                        <div className="hero-laptop">
                            <div className="hero-laptop-screen">
                                <div className="dashboard-rail">
                                    <span className="dashboard-logo"><BrandMark /></span>
                                    <span className="dashboard-active"><Home size={14} /> <small>Home</small></span>
                                    <span><Users size={14} /> <small>Learners</small></span>
                                    <span><CheckCircle2 size={14} /> <small>Sessions</small></span>
                                    <span><CircleDot size={14} /> <small>Observations</small></span>
                                    <span><BarChart3 size={14} /> <small>Metrics</small></span>
                                    <span><FileText size={14} /> <small>IEP Reports</small></span>
                                </div>
                                <div className="dashboard-main">
                                    <div className="dashboard-greeting">
                                        <div>
                                            <div className="dashboard-status-tag">ACTIVE CLINICAL ROSTER</div>
                                            <strong>Specialist Session Hub</strong>
                                            <small>Today's interventions & developmental trajectory</small>
                                        </div>
                                        <div className="dashboard-user-badge">
                                            <span className="dashboard-status-indicator" />
                                            <span>Dr. Rachel K. · Special Educator</span>
                                        </div>
                                    </div>
                                    <div className="dashboard-actions">
                                        <div className="dash-action-btn">
                                            <div className="dash-icon-chip"><CalendarDays size={16} /></div>
                                            <b>New Structured Session</b>
                                            <span>Evidence-backed plan</span>
                                        </div>
                                        <div className="dash-action-btn">
                                            <div className="dash-icon-chip dash-icon-amber"><Check size={16} /></div>
                                            <b>Micro-Observation</b>
                                            <span>Capture live milestone</span>
                                        </div>
                                        <div className="dash-action-btn">
                                            <div className="dash-icon-chip dash-icon-green"><BarChart3 size={16} /></div>
                                            <b>Growth Analytics</b>
                                            <span>Cross-session trends</span>
                                        </div>
                                    </div>
                                    <div className="dashboard-section-header">
                                        <strong className="dashboard-focus-title">Active Learner Focus</strong>
                                        <span className="dashboard-focus-count">Session Scheduled 10:30 AM</span>
                                    </div>
                                    <div className="dashboard-learner">
                                        <span className="dashboard-avatar">AS</span>
                                        <div className="dashboard-learner-info">
                                            <div className="dashboard-learner-head">
                                                <b>Aarav S.</b>
                                                <span className="iep-tag">IEP Tier II</span>
                                            </div>
                                            <small>Sensory-Motor Integration · Visual Communication Prompts</small>
                                        </div>
                                        <span className="dashboard-session-pill">
                                            Ready to Begin <ArrowRight size={12} />
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="hero-laptop-base" />
                        </div>
                    </div>
                </section>

                <div className="story-audience-strip" data-reveal="audience">
                    <div><Compass size={22} /><span><strong>Students</strong><small>Individualized support</small></span></div>
                    <div><Sparkles size={22} /><span><strong>Educators</strong><small>Smarter planning & tracking</small></span></div>
                    <div><Eye size={22} /><span><strong>Therapists</strong><small>Aligned, data-informed care</small></span></div>
                    <div><Layers3 size={22} /><span><strong>Families</strong><small>Stay involved, stay informed</small></span></div>
                </div>

                <section className="story-challenge" id="challenge" data-reveal="section">
                    <div className="challenge-statement"><h2>Good support can get lost <em>between sessions.</em></h2></div>
                    <div className="challenge-copy"><p>Plans live in one place. Notes in another. Progress is remembered, reconstructed, or missed altogether.</p><p>When the details don’t travel with the learner, it becomes harder to keep each intervention consistent, intentional, and responsive.</p><a href="#approach" className="story-text-link">A more connected way <ArrowRight size={15} /></a></div>
                    <div className="fragment-map" aria-label="Fragmented workflow: profiles, session plans, observations and progress kept apart">
                        <div className="fragment-paper fragment-one"><span>LEARNER PROFILE</span><i /><i /><i /><small>needs + strengths</small></div>
                        <div className="fragment-paper fragment-two"><span>SESSION NOTES</span><i /><i /><i /><small>what happened today</small></div>
                        <div className="fragment-paper fragment-three"><span>GOALS</span><i /><i /><i /><small>where to focus</small></div>
                        <div className="fragment-paper fragment-four"><span>PROGRESS</span><i /><i /><i /><small>what’s changing</small></div>
                        <span className="fragment-connector connector-one" /><span className="fragment-connector connector-two" /><span className="fragment-connector connector-three" />
                        <span className="fragment-center"><CircleHelp size={21} /><span>Context<br />gets lost</span></span>
                    </div>
                </section>

                <section className="story-approach" id="approach" data-reveal="section">
                    <div className="approach-heading"><div><h2>Everything learned becomes part of what comes next.</h2></div><p>Bring learner context, goals, sessions, and observations into one continuous practice—so educators can build on what they already know.</p></div>
                    <div className="approach-ribbon" aria-label="From an individual learner profile, through goals, sessions, observations, to an adaptive next step">
                        <div className="ribbon-origin"><BrandMark /><span>Learner<br />context</span></div>
                        <svg ref={ribbonSvgRef} viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden="true">
                            <path className="ribbon-path ribbon-path-base" d="M0 80C155 5 180 155 335 80S515 5 670 80s175 75 330 0" fill="none" stroke="#B9A5D2" strokeWidth="22" strokeLinecap="round" />
                            <path className="ribbon-path ribbon-path-paper" d="M0 80C155 5 180 155 335 80S515 5 670 80s175 75 330 0" fill="none" stroke="#F5EFE5" strokeWidth="16" strokeLinecap="round" />
                            <path className="ribbon-path ribbon-path-line" d="M0 80C155 5 180 155 335 80S515 5 670 80s175 75 330 0" fill="none" stroke="#6A4D78" strokeWidth="1.5" strokeDasharray="2 7" />
                            <circle className="ribbon-pointer-glow" cx="0" cy="80" r="13" />
                            <circle className="ribbon-pointer" cx="0" cy="80" r="6" />
                        </svg>
                        <span className="ribbon-node node-goal">GOALS</span><span className="ribbon-node node-session">SESSIONS</span><span className="ribbon-node node-observe">OBSERVATIONS</span>
                        <div className="ribbon-destination"><span>Better-informed</span><strong>next steps</strong><ArrowRight size={19} /></div>
                    </div>
                    <div className="approach-caption"><span>ONE LEARNER RECORD</span><span>CONTEXT THAT CARRIES FORWARD</span><span>EDUCATOR-LED DECISIONS</span></div>
                </section>

                <section className="story-cycle" id="cycle" data-reveal="section">
                    <div className="cycle-intro"><h2>Small observations.<br /><em>More thoughtful next steps.</em></h2><p>A practical rhythm that connects what educators know about a learner to what they do next.</p><div className="cycle-control-note"><Sparkles size={17} /><span>Support for educator judgment, never a replacement for it.</span></div></div>
                    <div className="cycle-steps">
                        {cycle.map((step, index) => <article className={`cycle-step cycle-step-${index + 1}`} key={step.title}><span className="cycle-step-index">{String(index + 1).padStart(2, '0')}</span><div className="cycle-step-content"><h3>{step.title}</h3><p>{step.detail}</p></div><span className="cycle-step-link" aria-hidden="true"><ArrowUpRight size={16} /></span></article>)}
                    </div>
                </section>

                <section className="story-workspace" id="workspace" data-reveal="section">
                    <div className="workspace-copy"><h2>A workspace that keeps the learner in view.</h2><p>Bring goals, session preparation, and observations together without losing sight of the individual behind the record.</p><button className="story-cta story-cta-light" type="button" onClick={openWorkspace}>Explore the educator workspace <ArrowRight size={16} /></button></div>
                    <div className="workspace-stage" aria-label="Illustrative sample of an educator workspace">
                        <div className="workspace-window">
                            <div className="workspace-topbar"><span className="workspace-window-brand"><BrandMark /> KRAMIK</span><span>Illustrative sample workspace</span><span className="workspace-avatar">ED</span></div>
                            <div className="workspace-body"><aside className="workspace-rail"><span className="rail-active"><Compass size={14} /> Overview</span><span><Layers3 size={14} /> Learners</span><span><Check size={14} /> Sessions</span><span><Sparkles size={14} /> Progress</span></aside>
                                <div className="workspace-content"><div className="workspace-greeting"><div><span>YOUR WORKSPACE</span><h3>Keep the next step close.</h3></div><span className="workspace-date">Today’s plan</span></div>
                                    <div className="learner-context"><span className="learner-monogram">M</span><div><small>LEARNER PROFILE</small><strong>Meher Patel</strong><span>Strengths, needs & support context</span></div><ArrowUpRight size={15} /></div>
                                    <div className="workspace-focus"><div className="focus-label"><span>ACTIVE GOAL</span><span className="focus-state">In progress</span></div><strong>Build independence with fine-motor tasks</strong><p>Use structured practice with support adjusted to the learner’s response.</p><div className="session-line"><span><b>SESSION PLAN</b><small>Goal-led activity sequence</small></span><span className="focus-arrow"><ArrowRight size={15} /></span></div></div>
                                    <div className="workspace-observation"><span className="observation-mark"><Check size={13} /></span><div><small>RECENT OBSERVATION</small><strong>Independent placement during practice</strong><span>Carry this response into the next plan</span></div></div>
                                </div>
                            </div>
                        </div>
                        <div className="workspace-float-note"><span><Sparkles size={16} /></span><div><small>CONNECTED CONTEXT</small><strong>Observation → next session</strong></div><ArrowRight size={15} /></div>
                    </div>
                </section>

                <section className="story-engine" id="quantum-engine" data-reveal="section">
                    <div className="engine-graphic" role="img" aria-label="Three connected stages: session observations inform patterns for educators to consider when planning what comes next.">
                        <div className="engine-scene-head"><span>THE QUANTUM ENGINE</span><span>AN EDUCATOR-LED LOOP</span></div>
                        <div className="engine-flow">
                            <article className="engine-stage"><span>01 / NOTICE</span><strong>Observations</strong><small>Responses and support used</small></article>
                            <ArrowRight className="engine-flow-arrow" size={18} aria-hidden="true" />
                            <article className="engine-stage engine-stage-focus"><span>02 / CONNECT</span><strong>Patterns</strong><small>What may be changing</small></article>
                            <ArrowRight className="engine-flow-arrow" size={18} aria-hidden="true" />
                            <article className="engine-stage"><span>03 / CONSIDER</span><strong>Next step</strong><small>For educator review</small></article>
                        </div>
                        <div className="engine-scene-foot"><span>LEARNER CONTEXT</span><span className="engine-foot-line" /><span>PROFESSIONAL JUDGMENT</span></div>
                    </div>
                    <div className="engine-copy"><h2>Meet the <em>Quantum Engine.</em></h2><p>KRAMIK’s adaptive intelligence layer is designed to connect observations over time, notice patterns, and surface possible next steps for educators to consider.</p><p className="engine-truth">The educator stays in control. Insights inform professional judgment; they do not make decisions for a child.</p><a href="#people" className="story-text-link">See how each role fits <ArrowRight size={15} /></a></div>
                </section>

                <section className="story-people" id="people" data-reveal="section">
                    <div className="people-heading"><h2>Better continuity, across the people who care.</h2><p>KRAMIK gives each person a role in the intervention journey, with educators at its center.</p></div>
                    <div className="people-roles">
                        <article className="people-role role-educator"><span className="role-symbol"><Compass size={21} /></span><div><span className="role-label">PRIMARY WORKSPACE</span><h3>Educators & therapists</h3><p>Shape goals, prepare sessions, record observations, and guide each next step.</p><button type="button" onClick={() => navigate('/login?role=teacher')}>Educator sign in <ArrowRight size={15} /></button></div></article>
                        <article className="people-role role-family"><span className="role-symbol"><Eye size={21} /></span><div><span className="role-label">SUPPORTING VIEW</span><h3>Families</h3><p>Follow meaningful progress and stay connected to a learner’s support journey.</p><button type="button" onClick={() => navigate('/login?role=parent')}>Family access <ArrowRight size={15} /></button></div></article>
                        <article className="people-role role-institution"><span className="role-symbol"><Layers3 size={21} /></span><div><span className="role-label">PROGRAM OVERSIGHT</span><h3>Institutions</h3><p>Oversee educator accounts, intervention records, and institutional activity.</p><button type="button" onClick={() => navigate('/login?role=school')}>Institution access <ArrowRight size={15} /></button></div></article>
                    </div>
                    <div className="people-links"><a href="/overview/why-special-ed">Why individualized support matters <ArrowUpRight size={14} /></a><a href="/overview/nearby-ngos">Inclusive education resources <ArrowUpRight size={14} /></a></div>
                </section>

                <section className="story-faqs" id="faqs" data-reveal="section">
                    <div className="faqs-header">
                        <div className="story-badge-pill">
                            <span className="story-badge-dot" />
                            <span>Frequently Asked Questions</span>
                        </div>
                        <h2>Clear answers for educators, therapists & leadership.</h2>
                        <p>Everything you need to know about adopting KRAMIK in clinical, classroom, and home support routines.</p>
                    </div>
                    <div className="faqs-list">
                        {faqs.map((faq, idx) => {
                            const isOpen = openFaq === idx;
                            return (
                                <div key={idx} className={`faq-card ${isOpen ? 'is-expanded' : ''}`}>
                                    <button 
                                        type="button" 
                                        className="faq-question-btn" 
                                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                                        aria-expanded={isOpen}
                                    >
                                        <span className="faq-index">0{idx + 1}</span>
                                        <span className="faq-question-text">{faq.q}</span>
                                        <ChevronDown className={`faq-chevron ${isOpen ? 'rotate-180' : ''}`} size={18} />
                                    </button>
                                    {isOpen && (
                                        <div className="faq-answer-panel">
                                            <p>{faq.a}</p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="story-final-cta">
                    <div className="final-cta-inner">
                        <div className="final-cta-mark"><BrandMark /><span>Every learner has a next step.</span></div>
                        <div className="final-cta-copy"><span className="story-overline"><span /> A more connected way forward</span><h2>Help every next step feel <em>more intentional.</em></h2></div>
                        <button className="story-cta" type="button" onClick={openWorkspace}>Explore KRAMIK <ArrowRight size={17} /></button>
                    </div>
                </section>
            </main>

            <footer className="kramik-editorial-footer" id="contact">
                <div className="footer-grain-overlay" aria-hidden="true" />
                <div className="footer-container">
                    <div className="footer-grid">
                        {/* Brand Column */}
                        <div className="footer-col-brand">
                            <a className="footer-brand-logo" href="#top" aria-label="KRAMIK home">
                                <BrandMark />
                                <span>KRAMIK</span>
                                <i>®</i>
                            </a>
                            <div className="footer-mission-wrap">
                                <span className="footer-accent-line" />
                                <p className="footer-mission-text">
                                    Adaptive intervention intelligence for individualized special education.
                                </p>
                            </div>
                            <h3 className="footer-editorial-quote">
                                Every learner deserves a <em>thoughtful next step.</em>
                            </h3>
                            <div className="footer-un-ssit-badge">
                                <span className="un-badge-dot" />
                                <span>Aligned with UN SDG 4 (Quality Education) & SSIT Global Standards</span>
                            </div>
                        </div>

                        {/* Navigation Columns */}
                        <div className="footer-nav-grid">
                            {/* Column 1: Platform & Logins */}
                            <div className="footer-col">
                                <div className="footer-col-head">
                                    <h4>PLATFORM</h4>
                                    <span className="footer-orange-bar" />
                                </div>
                                <ul className="footer-links">
                                    <li>
                                        <button type="button" onClick={() => navigate('/login?role=teacher')}>
                                            For Educators <ArrowRight size={13} />
                                        </button>
                                    </li>
                                    <li>
                                        <button type="button" onClick={() => navigate('/login?role=parent')}>
                                            For Families <ArrowRight size={13} />
                                        </button>
                                    </li>
                                    <li>
                                        <button type="button" onClick={() => navigate('/login?role=school')}>
                                            For Institutions <ArrowRight size={13} />
                                        </button>
                                    </li>
                                    <li>
                                        <button type="button" onClick={() => navigate('/app')}>
                                            Live Demo Sandbox <ArrowRight size={13} />
                                        </button>
                                    </li>
                                </ul>
                            </div>

                            {/* Column 2: Explore */}
                            <div className="footer-col">
                                <div className="footer-col-head">
                                    <h4>EXPLORE</h4>
                                    <span className="footer-orange-bar" />
                                </div>
                                <ul className="footer-links">
                                    <li>
                                        <a href="#approach">
                                            Our Approach <ArrowRight size={13} />
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#cycle">
                                            Intervention Cycle <ArrowRight size={13} />
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#quantum-engine">
                                            Quantum Engine <ArrowRight size={13} />
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#people">
                                            Impact & Roles <ArrowRight size={13} />
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            {/* Column 3: Resources & Community */}
                            <div className="footer-col">
                                <div className="footer-col-head">
                                    <h4>RESOURCES</h4>
                                    <span className="footer-orange-bar" />
                                </div>
                                <ul className="footer-links">
                                    <li>
                                        <a href="/overview/why-special-ed">
                                            Inclusive Education <ArrowRight size={13} />
                                        </a>
                                    </li>
                                    <li>
                                        <a href="/overview/nearby-ngos">
                                            Support & NGOs <ArrowRight size={13} />
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#faqs">
                                            FAQs <ArrowRight size={13} />
                                        </a>
                                    </li>
                                    <li>
                                        <a href="/overview/champion-schools">
                                            Champion Schools <ArrowRight size={13} />
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            {/* Column 4: Contact & Leadership */}
                            <div className="footer-col">
                                <div className="footer-col-head">
                                    <h4>CONNECT</h4>
                                    <span className="footer-orange-bar" />
                                </div>
                                <div className="footer-contact-block">
                                    <a 
                                        href="mailto:yashchoubey70@gmail.com" 
                                        className="footer-contact-item"
                                        title="Email Yash Choubey"
                                    >
                                        <Mail size={16} />
                                        <span>yashchoubey70@gmail.com</span>
                                    </a>
                                    <a 
                                        href="https://www.linkedin.com/in/yashchoubey09" 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="footer-contact-item"
                                        title="Yash Choubey LinkedIn"
                                    >
                                        <Linkedin size={16} />
                                        <span>LinkedIn Profile <ArrowUpRight size={12} /></span>
                                    </a>
                                    <a 
                                        href="tel:8447904432" 
                                        className="footer-contact-item"
                                        title="Direct Helpline"
                                    >
                                        <Phone size={16} />
                                        <span>+91 8447904432</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Bar */}
                    <div className="footer-bottom-bar">
                        <div className="footer-legal-copy">
                            <span>© 2026 KRAMIK Inc. All rights reserved.</span>
                            <span className="legal-divider">|</span>
                            <a href="#faqs">Privacy Policy</a>
                            <span className="legal-divider">|</span>
                            <a href="#faqs">Terms & Conditions</a>
                        </div>
                        <div className="footer-tagline">
                            <em>Educator-led. Learner-centered.</em>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
