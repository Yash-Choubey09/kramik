import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { BrandLogo } from '@/components/BrandLogo';
import {
    ArrowLeft, ArrowRight, BookOpen, Building2, Check, Heart,
    KeyRound, Mail, ShieldCheck, Users,
} from 'lucide-react';

type LoginTab = 'admin' | 'teacher' | 'parent';

const demoAccounts: Array<{
    label: string;
    name: string;
    email: string;
    password: string;
    role: LoginTab;
    icon: typeof ShieldCheck;
}> = [
    { label: 'School administrator', name: 'Dr. Savita Ramanathan', email: 'admin@sunriseacademy.edu.in', password: 'admin123', role: 'admin', icon: ShieldCheck },
    { label: 'Class educator', name: 'Ananya Sharma', email: 'ananya.sharma@sunriseacademy.edu.in', password: 'teacher123', role: 'teacher', icon: BookOpen },
    { label: 'Academic coordinator', name: 'Radhika Deshmukh', email: 'radhika.coordinator@sunriseacademy.edu.in', password: 'teacher123', role: 'teacher', icon: Users },
    { label: 'Family', name: 'Meera Sharma', email: 'meera.vance@gmail.com', password: 'parent123', role: 'parent', icon: Heart },
    { label: 'Therapist', name: 'Dr. Arjun Roy', email: 'dr.arjun.therapist@cadabams.org', password: 'therapist123', role: 'parent', icon: Heart },
];

export function LoginPage() {
    const { loginCredentials, registerInstitution } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const requestedRole = searchParams.get('role');
    const [activeTab, setActiveTab] = useState<LoginTab>(requestedRole === 'parent' ? 'parent' : requestedRole === 'school' || requestedRole === 'admin' ? 'admin' : 'teacher');
    const [registerMode, setRegisterMode] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [demoLoaded, setDemoLoaded] = useState('');

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        setError('');
        setLoading(true);
        window.setTimeout(() => {
            if (registerMode) {
                const result = registerInstitution(name, email, password);
                if (!result.success) setError(result.error || 'Unable to register institution. Check the details and try again.');
                else navigate('/app');
            } else {
                const result = loginCredentials(email, password);
                if (!result.success) setError(result.error || 'Unable to sign in. Check your email and password.');
                else navigate('/app');
            }
            setLoading(false);
        }, 250);
    };

    const quickFill = (account: typeof demoAccounts[number]) => {
        setEmail(account.email);
        setPassword(account.password);
        setActiveTab(account.role);
        setDemoLoaded(account.label);
        setError('');
    };

    const tabs: Array<{ id: LoginTab; label: string; icon: typeof ShieldCheck }> = [
        { id: 'admin', label: 'School', icon: ShieldCheck },
        { id: 'teacher', label: 'Educator', icon: BookOpen },
        { id: 'parent', label: 'Family', icon: Heart },
    ];

    return (
        <main className="login-page">
            <section className="login-context">
                <button type="button" className="login-brand" onClick={() => navigate('/')} aria-label="Kramik home">
                    <BrandLogo className="brand-logo--on-dark" />
                </button>
                <div className="login-context-copy">
                    <h1>Keep every learner’s next step in view.</h1>
                    <p>Plan, deliver, and reflect on individualized support in one connected workspace.</p>
                </div>
                <div className="login-context-flow" aria-label="Intervention workflow">
                    {['Learner', 'Goal', 'Session', 'Observation', 'Next step'].map((step, index) => (
                        <div className="login-flow-step" key={step}>
                            <span className={index < 2 ? 'is-current' : ''} />
                            <small>{step}</small>
                        </div>
                    ))}
                </div>
                <p className="login-context-note">Built around educator judgment, learner goals, and useful observations.</p>
            </section>

            <section className="login-panel-wrap">
                <div className="login-panel">
                    <div className="login-panel-head">
                        <div>
                            <h2>{registerMode ? 'Create a school workspace' : 'Welcome to KRAMIK'}</h2>
                            <p>{registerMode ? 'Set up your institution to begin organizing learner support.' : 'Choose your workspace, then sign in.'}</p>
                        </div>
                        <button type="button" className="action-quiet login-back" onClick={() => navigate('/')}><ArrowLeft size={15} /> Home</button>
                    </div>

                    <div className="login-mode-tabs" role="group" aria-label="Sign in or register">
                        <button type="button" aria-pressed={!registerMode} onClick={() => { setRegisterMode(false); setError(''); }}>Sign in</button>
                        <button type="button" aria-pressed={registerMode} onClick={() => { setRegisterMode(true); setActiveTab('admin'); setError(''); }}>Register school</button>
                    </div>

                    {!registerMode && <div className="login-role-tabs" role="group" aria-label="Choose account type">
                        {tabs.map(({ id, label, icon: Icon }) => (
                            <button key={id} type="button" aria-pressed={activeTab === id} onClick={() => { setActiveTab(id); setError(''); }}>
                                <Icon size={15} /> {label}
                            </button>
                        ))}
                    </div>}

                    <form className="login-form" onSubmit={handleSubmit}>
                        {registerMode && <label><span className="field-label">Institution name</span><span className="login-input-wrap"><Building2 size={16} /><input required autoComplete="organization" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your school or organization" /></span></label>}
                        <label><span className="field-label">Email address</span><span className="login-input-wrap"><Mail size={16} /><input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@institution.org" /></span></label>
                        <label><span className="field-label">Password</span><span className="login-input-wrap"><KeyRound size={16} /><input required type="password" autoComplete={registerMode ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" /></span></label>
                        {error && <p role="alert" className="login-message login-error">{error}</p>}
                        {demoLoaded && !registerMode && <p role="status" className="login-message login-success"><Check size={15} /> Demo details loaded for {demoLoaded}.</p>}
                        <button className="action-primary login-submit" disabled={loading} type="submit">
                            {loading ? 'Connecting…' : registerMode ? 'Create school workspace' : `Sign in as ${activeTab === 'admin' ? 'school administrator' : activeTab === 'parent' ? 'family' : 'educator'}`}
                            {!loading && <ArrowRight size={16} />}
                        </button>
                    </form>

                    {!registerMode && <div className="login-demo-list">
                        <div className="section-heading"><div><h3>Explore a demo workspace</h3><p>Use a sample account to see the role-specific experience.</p></div></div>
                        {demoAccounts.map((account) => {
                            const Icon = account.icon;
                            return <button key={account.email} type="button" className={`login-demo-row ${demoLoaded === account.label ? 'is-selected' : ''}`} onClick={() => quickFill(account)}>
                                <span className="login-demo-icon"><Icon size={15} /></span>
                                <span><strong>{account.name}</strong><small>{account.label}</small></span>
                                <ArrowRight size={14} />
                            </button>;
                        })}
                        <p className="login-demo-note">Sample credentials are preconfigured for local exploration.</p>
                    </div>}
                </div>
            </section>
        </main>
    );
}
