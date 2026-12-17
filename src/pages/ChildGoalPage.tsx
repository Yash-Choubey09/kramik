import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Heart, LineChart, ClipboardList, Target, Trash2 } from 'lucide-react';
import { useChildren } from '@/hooks/useChildren';

export function ChildGoalPage() {
    const { childId } = useParams();
    const navigate = useNavigate();
    const { children, deleteChild } = useChildren();
    const child = children.find((item) => item.id === childId);

    if (!child) return <div className="empty-state"><h2>Learner not found</h2><p>This profile may have been removed from the workspace.</p><button className="action-secondary" onClick={() => navigate('/app/students')}>Back to learners</button></div>;

    const handleDelete = () => {
        if (confirm(`Remove ${child.name}'s profile and data?`)) {
            deleteChild(child.id);
            navigate('/app/students');
        }
    };

    return (
        <div className="learner-profile-page">
            <div className="page-heading">
                <div>
                    <button className="action-quiet learner-back" onClick={() => navigate('/app/students')}><ArrowLeft size={16} /> All learners</button>
                    <h1>{child.name}</h1>
                    <p>{child.age ? `Age ${child.age} · ` : ''}{child.goals.length} active learning goal{child.goals.length === 1 ? '' : 's'}</p>
                </div>
                <button className="action-secondary" onClick={handleDelete}><Trash2 size={16} /> Remove profile</button>
            </div>

            <div className="cycle-path" aria-label="Intervention workflow">
                {['Learner profile', 'Goal setting', 'Session planning', 'Delivery', 'Observation', 'Progress', 'Next session'].map((step, index) => <span key={step} className={`cycle-step ${index < 2 ? 'is-done' : index === 2 ? 'is-current' : ''}`}>{step}</span>)}
            </div>

            <section className="learner-profile-summary surface">
                <div className="learner-profile-summary-copy"><span className="avatar">{child.name.slice(0, 1).toUpperCase()}</span><div><h2>Learning snapshot</h2><p>Use this context to shape goals and plan a helpful next session.</p></div></div>
                <div className="learner-profile-facts">
                    <div><span><Heart size={15} /> Strengths and interests</span><p>{child.strengths?.join(', ') || 'Not recorded yet'}</p></div>
                    <div><span><Target size={15} /> Support needs</span><p>{child.challenges?.join(', ') || 'Not recorded yet'}</p></div>
                </div>
            </section>

            <div className="learner-goals-heading"><div><h2>Individual goals</h2><p>Choose a goal to plan an intervention session.</p></div><span className="status-chip">{child.goals.length} goals</span></div>
            <div className="learner-goal-list">
                {child.goals.map((goal, index) => <article key={goal.id} className="learner-goal-row surface">
                    <div className="learner-goal-number">{String(index + 1).padStart(2, '0')}</div><div className="learner-goal-copy"><span>Learning goal</span><p>{goal.text}</p></div>
                    <button className="action-primary" onClick={() => navigate(`/app/prepare/${child.id}?goalId=${goal.id}`)}><ClipboardList size={15} /> Plan session <ArrowRight size={15} /></button>
                </article>)}
            </div>
            <div className="learner-profile-links">
                <button className="action-secondary" onClick={() => navigate(`/app/progress/${child.id}`)}><LineChart size={16} /> View progress</button>
                <button className="action-secondary" onClick={() => navigate(`/app/timeline/${child.id}`)}><BookOpen size={16} /> Session history</button>
            </div>
        </div>
    );
}
