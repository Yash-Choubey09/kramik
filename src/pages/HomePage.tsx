import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowRight, ArrowUpRight, Check, ChevronDown, Filter, Plus,
    Search, Users, Target, Activity, Clock3, Sparkles, Layers3, TrendingUp,
} from 'lucide-react';
import { useChildren } from '@/hooks/useChildren';
import { useAuth } from '@/context/AuthContext';
import { getEngineChildId, getEngineGoalId, getKramikEngine } from '@/lib/kramikEngine';
import { BrandMark } from '@/components/BrandMark';

type SortBy = 'alpha' | 'goals';

export function HomePage() {
    const { children, addChild } = useChildren();
    const { currentTeacher, currentSchool } = useAuth();
    const navigate = useNavigate();
    const [adding, setAdding] = useState(false);
    const [name, setName] = useState('');
    const [goalText, setGoalText] = useState('');
    const [query, setQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortBy>('alpha');

    const activeChild = children.find((child) => child.goals.length > 0) || children[0];
    const activeGoal = activeChild?.goals[0];
    const engine = getKramikEngine();
    const telemetry = activeChild && activeGoal
        ? engine.QuantumEngine.evaluateGoal(getEngineGoalId(activeChild.id, activeGoal.text) || '')
        : null;
    const learnerIds = useMemo(() => new Set(children
        .map((child) => getEngineChildId(child.id))
        .filter((id): id is string => Boolean(id))), [children]);
    const recordedSessions = engine.storage.db.sessions.filter((session) => learnerIds.has(session.studentId));
    const totalGoals = children.reduce((total, child) => total + child.goals.length, 0);
    const visibleChildren = [...children]
        .filter((child) => `${child.name} ${child.goals.map((goal) => goal.text).join(' ')}`.toLowerCase().includes(query.toLowerCase()))
        .sort((a, b) => sortBy === 'alpha' ? a.name.localeCompare(b.name) : b.goals.length - a.goals.length);

    const handleAdd = (event: React.FormEvent) => {
        event.preventDefault();
        if (!name.trim() || !goalText.trim()) return;
        addChild(name.trim(), undefined, [goalText.trim()]);
        setName('');
        setGoalText('');
        setAdding(false);
    };

    return (
        <div className="workspace-home">
            <header className="page-heading">
                <div>
                    <h1>Good morning{currentTeacher?.name ? `, ${currentTeacher.name.split(' ')[0]}` : ''}.</h1>
                    <p>See each learner’s next step and keep today's support moving.</p>
                </div>
            </header>

            <section className="home-overview-grid" aria-label="Intervention workspace overview">
                <div className="home-hero-card">
                    <div className="home-hero-copy">
                        <div className="home-hero-brand"><BrandMark /><span>Kramik</span></div>
                        <h2>Adaptive intervention intelligence for every learner.</h2>
                        <p>Plan, deliver, monitor, and adapt individualized support with each learner’s goals and observations in view.</p>
                        <div className="home-hero-actions">
                            <button type="button" className="action-primary" onClick={() => navigate('/app/assistant')}><Sparkles size={16} /> Create a session</button>
                            <button type="button" className="action-secondary" onClick={() => setAdding(true)}><Plus size={16} /> Add learner</button>
                        </div>
                    </div>
                    <div className="home-hero-art" aria-hidden="true">
                        <span className="home-art-orb home-art-orb-one" /><span className="home-art-orb home-art-orb-two" />
                        <div className="home-art-stack"><Layers3 size={62} strokeWidth={1.3} /><span><i /><i /><i /></span></div>
                        <Sparkles className="home-art-spark home-art-spark-one" size={25} /><Sparkles className="home-art-spark home-art-spark-two" size={17} />
                    </div>
                </div>
                <aside className="home-cycle-card">
                    <div className="home-cycle-title"><span><Layers3 size={19} /></span><div><h2>The intervention cycle</h2><p>One connected learner journey</p></div></div>
                    <div className="home-cycle-visual" aria-label="Learner profile, goals, session planning, delivery, observation, progress review, and adaptation">
                        <div className="home-cycle-ring" />
                        <div className="home-cycle-center"><BrandMark /></div>
                        {['Profile', 'Set goals', 'Plan session', 'Deliver', 'Observe', 'Review progress', 'Adapt'].map((stage, index) => <span className={`home-cycle-node home-cycle-node-${index + 1}`} key={stage}>{stage}</span>)}
                    </div>
                </aside>
            </section>

            {adding && (
                <form className="surface home-add-form" onSubmit={handleAdd}>
                    <div className="section-heading">
                        <div><h2>Add a learner profile</h2><p>Start with a learner and one current learning goal.</p></div>
                        <button type="button" className="action-quiet" onClick={() => setAdding(false)}>Close</button>
                    </div>
                    <label><span className="field-label">Learner name</span><input value={name} onChange={(event) => setName(event.target.value)} required placeholder="Enter learner name" /></label>
                    <label><span className="field-label">First learning goal</span><input value={goalText} onChange={(event) => setGoalText(event.target.value)} required placeholder="Describe a measurable goal" /></label>
                    <button className="action-primary" type="submit" disabled={!name.trim() || !goalText.trim()}><Check size={16} /> Save profile</button>
                </form>
            )}

            <section className="metric-grid home-metrics" aria-label="Caseload summary">
                <div className="metric-card"><div className="metric-label"><Users size={15} /> Learners in your care</div><div className="metric-value">{children.length}</div><div className="metric-note">Current educator caseload</div></div>
                <div className="metric-card"><div className="metric-label"><Activity size={15} /> Recorded sessions</div><div className="metric-value">{recordedSessions.length}</div><div className="metric-note">Stored in this workspace</div></div>
                <div className="metric-card"><div className="metric-label"><Target size={15} /> Individualized goals</div><div className="metric-value">{totalGoals}</div><div className="metric-note">Across assigned learners</div></div>
                <div className="metric-card"><div className="metric-label"><TrendingUp size={15} /> Goal progress</div><div className="metric-value">{telemetry?.currentIndependenceRate ?? 0}%</div><div className="metric-note">{activeChild?.name || 'Selected learner'} · independence</div></div>
            </section>

            {activeChild && activeGoal ? (
                <section className="home-focus-grid">
                    <div className="surface home-focus">
                        <div className="section-heading">
                            <div><h2>Continue an intervention</h2><p>Your learner, goal, and current step in one place.</p></div>
                            <button type="button" className="action-quiet" onClick={() => navigate(`/app/child/${activeChild.id}`)}>View profile <ArrowUpRight size={15} /></button>
                        </div>
                        <div className="home-learner-row">
                            <div className="avatar">{activeChild.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div>
                            <div className="home-learner-details"><strong>{activeChild.name}</strong><span>{activeGoal.text}</span></div>
                            <span className="status-chip status-chip-warm">{recordedSessions.some((session) => session.studentId === getEngineChildId(activeChild.id)) ? 'Review next step' : 'Ready to plan'}</span>
                        </div>
                        <div className="cycle-path" aria-label="Intervention cycle">
                            {['Profile', 'Goal', 'Plan', 'Deliver', 'Observe', 'Review', 'Adapt'].map((step, index) => {
                                const currentIndex = recordedSessions.some((session) => session.studentId === getEngineChildId(activeChild.id)) ? 5 : 2;
                                return <div key={step} className={`cycle-step ${index < currentIndex ? 'is-done' : ''} ${index === currentIndex ? 'is-current' : ''}`}>{step}</div>;
                            })}
                        </div>
                        <div className="home-evidence-row">
                            <div>
                                <strong>Progress signal</strong>
                                <p>{telemetry?.trajectory || 'Baseline pending'} · {telemetry?.sessionsCount ?? 0} sessions recorded</p>
                            </div>
                            <div className="home-evidence-rate">
                                <span>Independent responses</span>
                                <strong>{telemetry?.currentIndependenceRate ?? 0}%</strong>
                            </div>
                        </div>
                        <button type="button" className="action-primary" onClick={() => navigate(`/app/prepare/${activeChild.id}?goalId=${activeGoal.id}`)}>
                            {recordedSessions.length ? 'Review and plan next session' : 'Prepare this session'} <ArrowRight size={16} />
                        </button>
                    </div>

                    <aside className="surface home-next-panel">
                        <div className="section-heading"><div><h2>Coming up</h2><p>Keep the next actions within reach.</p></div><Clock3 size={17} /></div>
                        <button type="button" className="home-action-row" onClick={() => navigate('/app/studio')}>
                            <span className="home-action-marker" aria-hidden="true" /><span><strong>Run a live session</strong><small>Record prompts and learner responses</small></span><ArrowRight size={15} />
                        </button>
                        <button type="button" className="home-action-row" onClick={() => navigate(`/app/log/${activeChild.id}`)}>
                            <span className="home-action-marker" aria-hidden="true" /><span><strong>Log an observation</strong><small>Capture what happened after a session</small></span><ArrowRight size={15} />
                        </button>
                        <button type="button" className="home-action-row" onClick={() => navigate(`/app/timeline/${activeChild.id}`)}>
                            <span className="home-action-marker" aria-hidden="true" /><span><strong>Review progress</strong><small>See the learner’s recent session history</small></span><ArrowRight size={15} />
                        </button>
                        <p className="home-workspace-note">{currentSchool?.name || 'Kramik workspace'} · Sample workspace data</p>
                    </aside>
                </section>
            ) : (
                <section className="empty-state home-empty">
                    <h2>Start with a learner profile</h2>
                    <p>Add a learner and an individualized goal to begin planning sessions and tracking observations.</p>
                    <button type="button" className="action-primary" onClick={() => setAdding(true)}><Plus size={16} /> Add learner</button>
                </section>
            )}

            <section className="home-caseload">
                <div className="section-heading">
                    <div><h2>Your learners</h2><p>Open a profile to review goals, strengths, and support needs.</p></div>
                    <button type="button" className="action-secondary" onClick={() => navigate('/app/students')}>All learners <ArrowRight size={15} /></button>
                </div>
                <div className="home-caseload-tools">
                    <label className="home-search"><Search size={16} /><input aria-label="Search learners" placeholder="Search learners or goals" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
                    <div className="home-sort" aria-label="Sort learners">
                        <Filter size={15} />
                        <button type="button" aria-pressed={sortBy === 'alpha'} onClick={() => setSortBy('alpha')}>Name</button>
                        <button type="button" aria-pressed={sortBy === 'goals'} onClick={() => setSortBy('goals')}>Goals <ChevronDown size={13} /></button>
                    </div>
                </div>
                {visibleChildren.length ? (
                    <div className="home-learner-list">
                        {visibleChildren.slice(0, 6).map((child) => (
                            <button type="button" className="home-learner-list-row" key={child.id} onClick={() => navigate(`/app/child/${child.id}`)}>
                                <span className="avatar">{child.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span>
                                <span className="home-list-name"><strong>{child.name}</strong><small>{child.goals[0]?.text || 'No current learning goal'}</small></span>
                                <span className="home-list-count">{child.goals.length} {child.goals.length === 1 ? 'goal' : 'goals'}</span>
                                <ArrowUpRight size={16} />
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state"><h3>No learners match that search</h3><p>Try a different name or goal.</p></div>
                )}
            </section>
        </div>
    );
}
