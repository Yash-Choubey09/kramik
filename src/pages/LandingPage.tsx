import { ArrowDown, ArrowRight, ArrowUpRight, Check, CircleHelp, Compass, Eye, Layers3, Menu, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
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

export function LandingPage() {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const openWorkspace = () => navigate('/login?role=teacher');
    const closeMenu = () => setMenuOpen(false);

    return (
        <div className="kramik-story">
            <a className="story-skip" href="#story-main">Skip to content</a>
            <header className="story-nav">
                <a className="story-brand" href="#top" aria-label="KRAMIK home"><BrandMark /><span>KRAMIK</span><i>®</i></a>
                <button className="story-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="story-navigation" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>
                    {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
                <nav id="story-navigation" className={`story-nav-links ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
                    <a href="#approach" onClick={closeMenu}>Our approach</a>
                    <a href="#workspace" onClick={closeMenu}>The workspace</a>
                    <a href="#people" onClick={closeMenu}>Who it’s for</a>
                    <button className="story-signin" type="button" onClick={() => navigate('/login?role=teacher')}>Sign in <ArrowUpRight size={15} /></button>
                </nav>
            </header>

            <main id="story-main">
                <section className="story-hero" id="top" aria-labelledby="story-title">
                    <div className="story-hero-copy">
                        <p className="story-overline"><span /> Adaptive intervention intelligence</p>
                        <h1 id="story-title"><span className="story-hero-line">Every child moves forward.</span><em>In their own way.</em></h1>
                        <p className="story-hero-description">KRAMIK helps special educators turn individual learner needs into structured interventions, meaningful observations and better-informed next steps.</p>
                        <div className="story-hero-actions">
                            <button className="story-cta" type="button" onClick={openWorkspace}>Explore KRAMIK <ArrowRight size={17} /></button>
                            <a className="story-text-link" href="#cycle">Discover the intervention cycle <ArrowDown size={15} /></a>
                        </div>
                        <p className="story-hero-note"><Eye size={14} /> Built for educators. Guided by each learner.</p>
                    </div>
                    <div className="journey-art" role="img" aria-label="Illustrative intervention folio showing learner context, an individual goal, a planned session, and an observation to carry forward">
                        <div className="folio-shadow" />
                        <div className="folio-board">
                            <div className="folio-topline"><span className="folio-brand"><BrandMark /> KRAMIK <i> / INTERVENTION FOLIO</i></span><span>ILLUSTRATIVE SAMPLE&nbsp;&nbsp;·&nbsp;&nbsp;01</span></div>
                            <div className="folio-spread">
                                <section className="folio-cover">
                                    <span className="folio-overline">A WHOLE-LEARNER VIEW</span>
                                    <h2>Support that carries <em>forward.</em></h2>
                                    <p>Keep what matters close, from learner context to the next considered step.</p>
                                </section>
                                <section className="folio-detail">
                                    <div className="folio-detail-meta"><span>SESSION PLAN&nbsp;&nbsp; / &nbsp;&nbsp;02</span><span className="folio-status"><i /> EDUCATOR-LED</span></div>
                                    <div className="folio-focus"><span>THIS SESSION’S FOCUS</span><strong>Build communication through choice</strong><small>Offer clear choices, then notice which cues help.</small></div>
                                    <div className="folio-sequence"><span className="folio-sequence-title">A SIMPLE SESSION RHYTHM</span><div><i>01</i><span>Set up a familiar choice</span></div><div><i>02</i><span>Pause and invite a response</span></div><div><i>03</i><span>Record support that helped</span></div></div>
                                    <div className="folio-observation"><span className="folio-observation-mark"><Check size={12} /></span><span><small>OBSERVATION TO CARRY FORWARD</small><strong>What helped the learner take part?</strong></span><ArrowRight size={15} /></div>
                                </section>
                            </div>
                        </div>
                    </div>
                    <a className="hero-scroll" href="#challenge" aria-label="Scroll to the challenge"><span>Scroll to explore</span><ArrowDown size={15} /></a>
                </section>

                <section className="story-challenge" id="challenge">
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

                <section className="story-approach" id="approach">
                    <div className="approach-heading"><div><h2>Everything learned becomes part of what comes next.</h2></div><p>Bring learner context, goals, sessions, and observations into one continuous practice—so educators can build on what they already know.</p></div>
                    <div className="approach-ribbon" aria-label="From an individual learner profile, through goals, sessions, observations, to an adaptive next step">
                        <div className="ribbon-origin"><BrandMark /><span>Learner<br />context</span></div>
                        <svg viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80C155 5 180 155 335 80S515 5 670 80s175 75 330 0" fill="none" stroke="#B9A5D2" strokeWidth="22" strokeLinecap="round" /><path d="M0 80C155 5 180 155 335 80S515 5 670 80s175 75 330 0" fill="none" stroke="#F5EFE5" strokeWidth="16" strokeLinecap="round" /><path d="M0 80C155 5 180 155 335 80S515 5 670 80s175 75 330 0" fill="none" stroke="#6A4D78" strokeWidth="1.5" strokeDasharray="2 7" /></svg>
                        <span className="ribbon-node node-goal">GOALS</span><span className="ribbon-node node-session">SESSIONS</span><span className="ribbon-node node-observe">OBSERVATIONS</span>
                        <div className="ribbon-destination"><span>Better-informed</span><strong>next steps</strong><ArrowRight size={19} /></div>
                    </div>
                    <div className="approach-caption"><span>ONE LEARNER RECORD</span><span>CONTEXT THAT CARRIES FORWARD</span><span>EDUCATOR-LED DECISIONS</span></div>
                </section>

                <section className="story-cycle" id="cycle">
                    <div className="cycle-intro"><h2>Small observations.<br /><em>More thoughtful next steps.</em></h2><p>A practical rhythm that connects what educators know about a learner to what they do next.</p><div className="cycle-control-note"><Sparkles size={17} /><span>Support for educator judgment, never a replacement for it.</span></div></div>
                    <div className="cycle-steps">
                        {cycle.map((step, index) => <article className={`cycle-step cycle-step-${index + 1}`} key={step.title}><span className="cycle-step-index">{String(index + 1).padStart(2, '0')}</span><div className="cycle-step-content"><h3>{step.title}</h3><p>{step.detail}</p></div><span className="cycle-step-link" aria-hidden="true"><ArrowUpRight size={16} /></span></article>)}
                    </div>
                </section>

                <section className="story-workspace" id="workspace">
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

                <section className="story-engine" id="quantum-engine">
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

                <section className="story-people" id="people">
                    <div className="people-heading"><h2>Better continuity, across the people who care.</h2><p>KRAMIK gives each person a role in the intervention journey, with educators at its center.</p></div>
                    <div className="people-roles">
                        <article className="people-role role-educator"><span className="role-symbol"><Compass size={21} /></span><div><span className="role-label">PRIMARY WORKSPACE</span><h3>Educators & therapists</h3><p>Shape goals, prepare sessions, record observations, and guide each next step.</p><button type="button" onClick={() => navigate('/login?role=teacher')}>Educator sign in <ArrowRight size={15} /></button></div></article>
                        <article className="people-role role-family"><span className="role-symbol"><Eye size={21} /></span><div><span className="role-label">SUPPORTING VIEW</span><h3>Families</h3><p>Follow meaningful progress and stay connected to a learner’s support journey.</p><button type="button" onClick={() => navigate('/login?role=parent')}>Family access <ArrowRight size={15} /></button></div></article>
                        <article className="people-role role-institution"><span className="role-symbol"><Layers3 size={21} /></span><div><span className="role-label">PROGRAM OVERSIGHT</span><h3>Institutions</h3><p>Oversee educator accounts, intervention records, and institutional activity.</p><button type="button" onClick={() => navigate('/login?role=school')}>Institution access <ArrowRight size={15} /></button></div></article>
                    </div>
                    <div className="people-links"><a href="/overview/why-special-ed">Why individualized support matters <ArrowUpRight size={14} /></a><a href="/overview/nearby-ngos">Inclusive education resources <ArrowUpRight size={14} /></a></div>
                </section>

                <section className="story-final-cta">
                    <div className="final-cta-inner">
                        <div className="final-cta-mark"><BrandMark /><span>Every learner has a next step.</span></div>
                        <div className="final-cta-copy"><span className="story-overline"><span /> A more connected way forward</span><h2>Help every next step feel <em>more intentional.</em></h2></div>
                        <button className="story-cta" type="button" onClick={openWorkspace}>Explore KRAMIK <ArrowRight size={17} /></button>
                    </div>
                </section>
            </main>

            <footer className="story-footer"><div className="story-footer-inner"><a className="story-brand" href="#top"><BrandMark /><span>KRAMIK</span><i>®</i></a><p>Adaptive intervention intelligence for individualized special education.</p><nav aria-label="Footer navigation"><a href="/overview/why-special-ed">Our mission</a><a href="/overview/nearby-ngos">Resources</a><button type="button" onClick={openWorkspace}>Sign in <ArrowUpRight size={14} /></button></nav><small>Educator-led. Learner-centered.</small></div></footer>
        </div>
    );
}
