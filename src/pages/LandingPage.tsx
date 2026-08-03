import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, BookOpen, Layers, LineChart, X, MapPin, HeartHandshake, Award, Trophy } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ParticleBackground } from '@/components/ParticleBackground';
import { useState, useEffect } from 'react';

export function LandingPage() {
    const navigate = useNavigate();
    const { scrollY } = useScroll();
    const y1 = useTransform(scrollY, [0, 500], [0, 100]);
    const opacity1 = useTransform(scrollY, [0, 300], [1, 0]);

    const [logoBlink, setLogoBlink] = useState(false);
    useEffect(() => {
        const interval = setInterval(() => {
            setLogoBlink(b => !b);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    // Feature Modal State
    const [selectedFeature, setSelectedFeature] = useState<{ title: string, use: string, features: string[], wayToUse: string } | null>(null);

    const featureDetails = {
        assistant: {
            title: 'AI Intervention Assistant',
            use: 'Architect perfectly tailored 5-30 minute special education intervention sessions without doing any manual planning.',
            features: ['Configurable Time Blocks (5, 15, 30 min)', 'Targeted Difficulty Scaling (Beginner/Intermediate)', 'Dynamic Behavior & Motivation Injections', 'Observation Vocabulary Lists'],
            wayToUse: 'Go to the Intervention Hub -> Select a student -> Pick a session length and difficulty -> Print or follow the AI-generated blueprint live in class.'
        },
        iep: {
            title: 'Student Profile & IEP Manager',
            use: 'Digitize and manage all active academic and behavioral IEP goals in one unified dashboard.',
            features: ['Live Goal Tracking', 'Strengths & Motivators Database', 'Trigger & Challenge Identification', 'Automatic Student Profiles'],
            wayToUse: 'Open the IEP Manager -> Click "+" to add a child -> Define their primary learning objective (e.g., "Improve joint attention") -> Use the profile as the anchor for all AI tools.'
        },
        studio: {
            title: 'Resource Studio',
            use: 'Instantly generate physical, A4-printable classroom accommodations like token boards and flashcards.',
            features: ['Vocabulary Flashcards', 'Visual Schedules', '5-Star Reward Token Boards', 'A4 Native Browser Printing'],
            wayToUse: 'Open Resource Studio -> Select your desired format (e.g., Token Board) -> Connect to any standard printer -> Press Print.'
        },
        reports: {
            title: 'Parent Reports & Dashboard',
            use: 'Close the loop with parents by converting short-hand session notes into warm, professional progress updates.',
            features: ['Neuro-affirming AI translation engine', 'Dopamine-driven progression timeline UI', 'Parent Access Codes', 'Zero-friction Parent Login Portal'],
            wayToUse: 'After completing a session, navigate to Parent Reports -> Pick the student -> Type a 5-word shorthand note -> Let the AI expand it -> Parents log in securely from home to read it on a beautiful timeline.'
        }
    };

    return (
        <div className="min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text)] font-sans overflow-hidden">

            {/* ── Navbar ── */}
            <nav className="fixed top-0 left-0 right-0 h-16 sm:h-20 flex items-center justify-between px-6 sm:px-12 z-50 bg-[var(--color-bg-base)] bg-opacity-90 backdrop-blur-md border-b border-[var(--color-border)] transition-colors">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
                    <img src="/logo.png" alt="Kramik Logo" className={`h-10 object-contain transition-opacity duration-1000 ${logoBlink ? 'opacity-100' : 'opacity-80'}`} />
                </div>
                <div className="flex items-center gap-4 sm:gap-6">
                    <ThemeToggle />
                    <a href="#about" className="hidden sm:block text-sm font-medium opacity-60 hover:opacity-100 transition-opacity">About</a>
                    <a href="#features" className="hidden sm:block text-sm font-medium opacity-60 hover:opacity-100 transition-opacity">Features</a>

                    <button
                        onClick={() => navigate('/login?role=school')}
                        className="hidden sm:block text-sm font-medium opacity-60 hover:opacity-100 transition-opacity"
                    >
                        School Login
                    </button>
                    <button
                        onClick={() => navigate('/login?role=parent')}
                        className="hidden sm:block text-sm font-medium opacity-60 hover:opacity-100 transition-opacity"
                    >
                        Parent Login
                    </button>
                    <button
                        onClick={() => navigate('/login?role=teacher')}
                        className="bg-[var(--color-primary)] text-white px-5 py-2 rounded-full text-sm font-medium shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
                    >
                        Teacher Login
                    </button>
                </div>
            </nav>

            {/* ── Hero Section ── */}
            <section className="relative pt-32 sm:pt-48 pb-20 sm:pb-32 px-6 sm:px-12 w-full flex flex-col items-center text-center z-10">
                <ParticleBackground />
                <motion.div style={{ y: y1, opacity: opacity1 }} className="absolute inset-0 -z-10 pointer-events-none flex justify-center items-center">
                    <div className="w-[500px] h-[500px] bg-[var(--color-primary)] opacity-10 blur-[100px] rounded-full" />
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: "easeOut" }} className="w-full max-w-4xl mx-auto relative z-10">
                    <span className="text-sm font-semibold uppercase tracking-widest text-[var(--color-primary)] mb-6 block">Dedicated to Dedicated People</span>
                    <h1 className="text-5xl sm:text-7xl leading-[1.1] font-headline tracking-tight mb-6">
                        Empowering Special Educators.
                    </h1>
                    <p className="text-xl sm:text-3xl opacity-70 max-w-3xl mx-auto mb-10 leading-relaxed font-serif italic">
                        One personalized learning journey at a time.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <button
                            onClick={() => navigate('/login?role=teacher')}
                            className="w-full sm:w-auto bg-[var(--color-text)] text-[var(--color-bg-base)] px-8 py-4 rounded-full text-lg font-medium shadow-md hover:shadow-xl transition-all flex items-center justify-center gap-2 group"
                        >
                            Sign In To Workspace
                            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </motion.div>

                {/* Hero image strip */}
                <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3 }} className="mt-20 w-full grid grid-cols-1 md:grid-cols-3 gap-6 rounded-3xl overflow-hidden shadow-2xl">
                    <img src="https://images.unsplash.com/photo-1734542021477-15bbc93f6f32?q=80&w=900&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Inclusive classroom with children learning together" className="h-64 md:h-80 w-full object-cover rounded-3xl" />
                    <img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=900&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Teacher guiding students in a supportive classroom" className="h-64 md:h-80 w-full object-cover hidden md:block rounded-3xl" />
                    <img src="https://images.unsplash.com/photo-1734542021477-15bbc93f6f32?q=80&w=900&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Special needs school classroom activity" className="h-64 md:h-80 w-full object-cover hidden md:block rounded-3xl" />
                </motion.div>
            </section>

            {/* ── Expanded Storyline Section (About & The Gap) ── */}
            <section id="about" className="px-6 sm:px-12 py-24 sm:py-32 bg-[var(--color-surface)] border-y border-[var(--color-border)] relative">
                <div className="max-w-6xl mx-auto space-y-32">

                    {/* Part 1: The Why & The Gap */}
                    <div className="grid md:grid-cols-2 gap-16 items-center">
                        <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }}>
                            <h3 className="text-sm font-semibold uppercase tracking-widest text-red-500 mb-3">The Crisis in Special Ed</h3>
                            <h2 className="text-4xl sm:text-5xl font-headline mb-6">Our Core Motivation</h2>
                            <p className="opacity-80 leading-relaxed text-lg mb-6">
                                Special educators and NGOs are fighting a grueling, uphill battle. They dedicate their lives to neurodivergent students, yet they are forced to run their classrooms on paper-based IEPs, scattered WhatsApp groups, and relentless manual lesson planning.
                            </p>
                            <p className="opacity-80 leading-relaxed text-lg">
                                <strong className="text-[var(--color-text)]">The Gap we are solving:</strong> When a child moves from the therapist to the classroom, and then back home, the continuity of care breaks. Critical data is lost in translation. Teachers burn out spending 15+ hours a week manually adapting lessons, and parents are left completely in the dark.
                            </p>
                        </motion.div>
                        <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }} className="relative h-[300px] sm:h-[450px]">
                            <img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=900&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Supportive special education classroom" className="absolute inset-0 w-full h-full object-cover rounded-3xl shadow-xl grayscale contrast-125 opacity-80" />
                            <div className="absolute inset-0 bg-red-900 bg-opacity-20 rounded-3xl mix-blend-overlay"></div>
                        </motion.div>
                    </div>

                    {/* Part 2: The Kramik Solution & Difference */}
                    <div className="grid md:grid-cols-2 gap-16 items-center">
                        <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }} className="md:order-2">
                            <h3 className="text-sm font-semibold uppercase tracking-widest text-[var(--color-success)] mb-3">The Kramik Difference</h3>
                            <h2 className="text-4xl sm:text-5xl font-headline mb-6">How are we different?</h2>
                            <p className="opacity-80 leading-relaxed text-lg mb-6">
                                Existing ed-tech platforms are just glorified filing cabinets—built for administrators to log compliance data, not for teachers to actively teach.
                            </p>
                            <p className="opacity-80 leading-relaxed text-lg mb-6">
                                <strong className="text-[var(--color-text)]">Kramik is an active co-pilot, not a database.</strong> We don't just store IEP data; we act on it. Kramik uses Contextual AI to instantly architect targeted session plans based on a child's unique triggers and goals, drastically closing the time-cost of manual planning.
                            </p>
                            <ul className="space-y-4 opacity-90 text-lg">
                                <li className="flex items-center gap-3"><Sparkles size={20} className="text-[var(--color-primary)] shrink-0" /> <span><strong>Intervention-First:</strong> Built to execute, not just store.</span></li>
                                <li className="flex items-center gap-3"><Sparkles size={20} className="text-[var(--color-primary)] shrink-0" /> <span><strong>Neuro-Affirming:</strong> Translated reports focus on growth, not deficits.</span></li>
                            </ul>
                        </motion.div>
                        <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }} className="md:order-1 h-[300px] sm:h-[450px]">
                            <img src="https://images.unsplash.com/photo-1734542021477-15bbc93f6f32?q=80&w=900&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Children learning in an inclusive special needs school" className="w-full h-full object-cover rounded-3xl shadow-xl" />
                        </motion.div>
                    </div>

                    {/* Part 3: Why Use It */}
                    <div className="text-center max-w-4xl mx-auto pt-10 border-t border-[var(--color-border)]">
                        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }}>
                            <h3 className="text-sm font-semibold uppercase tracking-widest text-[var(--color-primary)] mb-3">Why You Should Use It</h3>
                            <h2 className="text-4xl sm:text-5xl font-headline mb-6">Because educators deserve to educate.</h2>
                            <p className="text-xl opacity-80 leading-relaxed mb-10">
                                By adopting Kramik, schools reclaim thousands of hours of administrative burn-out. Teachers get instantaneous, differentiated lesson plans and physical offline resources. Parents get a transparent, dopamine-driven progression timeline seamlessly synced to their phones. We eliminate the busywork so you can focus entirely on the human connection.
                            </p>
                            <button onClick={() => navigate('/login?role=school')} className="bg-[var(--color-text)] text-[var(--color-bg-base)] px-8 py-4 rounded-full font-bold shadow-md hover:scale-105 transition-transform flex items-center justify-center gap-2 mx-auto">
                                Deploy in Your Institution Today <ArrowRight size={20} />
                            </button>
                        </motion.div>
                    </div>

                </div>
            </section>

            {/* ── Public Preview & Community Highlights ── */}
            <section id="preview" className="px-6 sm:px-12 py-24 sm:py-32 max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-4xl sm:text-5xl font-headline mb-4">Explore without signing in.</h2>
                    <p className="text-xl opacity-60 max-w-2xl mx-auto">See the impact, celebrate the community, and discover why inclusive education matters.</p>
                </div>

                <div className="grid lg:grid-cols-4 gap-6">
                    <motion.button
                        onClick={() => navigate('/overview/nearby-ngos')}
                        whileHover={{ y: -6, scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                        className="group bg-[var(--color-surface)] rounded-3xl border border-[var(--color-border)] shadow-sm hover:shadow-md transition-shadow text-left overflow-hidden flex flex-col"
                    >
                        <div className="w-full h-40 overflow-hidden relative mb-6">
                            <img src="https://images.unsplash.com/photo-1734542021477-15bbc93f6f32?q=80&w=900&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Inclusive school classroom" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] to-transparent opacity-80" />
                            <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-[var(--color-primary)] text-white shadow-lg flex items-center justify-center backdrop-blur-sm bg-opacity-90">
                                <MapPin size={20} />
                            </div>
                        </div>
                        <div className="px-8 pb-8 flex-1 flex flex-col">
                            <h3 className="text-2xl font-headline mb-3">Nearby NGOs Map</h3>
                            <p className="opacity-70 leading-relaxed mb-4 flex-1">Discover special education NGOs, therapy centers, and inclusive schools near you with a live preview map—no account required.</p>
                            <span className="text-sm font-semibold text-[var(--color-primary)] group-hover:underline">Preview local support networks →</span>
                        </div>
                    </motion.button>

                    <motion.button
                        onClick={() => navigate('/overview/why-special-ed')}
                        whileHover={{ y: -6, scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                        className="group bg-[var(--color-surface)] rounded-3xl border border-[var(--color-border)] shadow-sm hover:shadow-md transition-shadow text-left overflow-hidden flex flex-col"
                    >
                        <div className="w-full h-40 overflow-hidden relative mb-6">
                            <img src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=900&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Children learning and playing together" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] to-transparent opacity-80" />
                            <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-yellow-500 text-white shadow-lg flex items-center justify-center backdrop-blur-sm bg-opacity-90">
                                <HeartHandshake size={20} />
                            </div>
                        </div>
                        <div className="px-8 pb-8 flex-1 flex flex-col">
                            <h3 className="text-2xl font-headline mb-3">Why Special Ed Matters</h3>
                            <p className="opacity-70 leading-relaxed mb-4 flex-1">Read an inspiring, research-backed overview of how early support and inclusive learning unlock lifelong potential for neurodivergent students.</p>
                            <span className="text-sm font-semibold text-yellow-500 group-hover:underline">Learn why every child deserves access →</span>
                        </div>
                    </motion.button>

                    <motion.button
                        onClick={() => navigate('/overview/champion-schools')}
                        whileHover={{ y: -6, scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                        className="group bg-[var(--color-surface)] rounded-3xl border border-[var(--color-border)] shadow-sm hover:shadow-md transition-shadow text-left overflow-hidden flex flex-col"
                    >
                        <div className="w-full h-40 overflow-hidden relative mb-6">
                            <img src="https://images.unsplash.com/photo-1734542021477-15bbc93f6f32?q=80&w=900&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Special needs school community" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] to-transparent opacity-80" />
                            <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-emerald-500 text-white shadow-lg flex items-center justify-center backdrop-blur-sm bg-opacity-90">
                                <Award size={20} />
                            </div>
                        </div>
                        <div className="px-8 pb-8 flex-1 flex flex-col">
                            <h3 className="text-2xl font-headline mb-3">Champion Your School</h3>
                            <p className="opacity-70 leading-relaxed mb-4 flex-1">See why inclusive schools should be celebrated for their creativity, resilience, and the life-changing support they provide for families.</p>
                            <span className="text-sm font-semibold text-emerald-500 group-hover:underline">Explore school success stories →</span>
                        </div>
                    </motion.button>

                    <motion.button
                        onClick={() => navigate('/overview/careers-competitions')}
                        whileHover={{ y: -6, scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                        className="group bg-[var(--color-surface)] rounded-3xl border border-[var(--color-border)] shadow-sm hover:shadow-md transition-shadow text-left overflow-hidden flex flex-col"
                    >
                        <div className="w-full h-40 overflow-hidden relative mb-6">
                            <img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=900&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Inclusive learning and guidance" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] to-transparent opacity-80" />
                            <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-purple-500 text-white shadow-lg flex items-center justify-center backdrop-blur-sm bg-opacity-90">
                                <Trophy size={20} />
                            </div>
                        </div>
                        <div className="px-8 pb-8 flex-1 flex flex-col">
                            <h3 className="text-2xl font-headline mb-3">Careers & Competitions</h3>
                            <p className="opacity-70 leading-relaxed mb-4 flex-1">Discover meaningful career paths and student competitions designed to celebrate ability, skill-building, and future independence.</p>
                            <span className="text-sm font-semibold text-purple-500 group-hover:underline">See opportunities for students →</span>
                        </div>
                    </motion.button>
                </div>
            </section>

            {/* ── Core Modules (Linear style bento grid) ── */}
            <section id="features" className="px-6 sm:px-12 py-24 sm:py-32 max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-4xl sm:text-5xl font-headline mb-4">The Complete Swiss Army Knife.</h2>
                    <p className="text-xl opacity-60 max-w-2xl mx-auto">An intelligent teaching companion that helps teachers dedicate more time to meaningful student interactions.</p>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    <div
                        onClick={() => setSelectedFeature(featureDetails.assistant)}
                        className="md:col-span-2 bg-[var(--color-surface)] rounded-3xl border border-[var(--color-border)] hover:border-[var(--color-primary)] transition-colors cursor-pointer group overflow-hidden flex flex-col shadow-sm hover:shadow-md"
                    >
                        <div className="w-full h-48 sm:h-64 overflow-hidden relative mb-6">
                            <img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Teacher supporting special needs children" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] to-transparent opacity-80" />
                            <div className="absolute top-6 left-6 sm:top-8 sm:left-8 w-12 h-12 rounded-full bg-[var(--color-primary)] text-white shadow-lg flex items-center justify-center backdrop-blur-sm bg-opacity-90">
                                <Sparkles size={24} />
                            </div>
                        </div>
                        <div className="px-8 sm:px-12 pb-8 sm:pb-12 flex-1 flex flex-col">
                            <h3 className="text-3xl font-headline mb-4">AI Intervention Assistant</h3>
                            <p className="text-lg opacity-70 leading-relaxed max-w-2xl mb-6 flex-1">
                                Simply select your student, goal, session time, and difficulty. The AI instantly generates a structured classroom session, giving you back hours of lesson planning without losing control.
                            </p>
                            <span className="text-sm font-semibold text-[var(--color-primary)] group-hover:underline">Click to view how to use →</span>
                        </div>
                    </div>

                    <div
                        onClick={() => setSelectedFeature(featureDetails.iep)}
                        className="bg-[var(--color-surface)] rounded-3xl border border-[var(--color-border)] hover:border-blue-500 transition-colors cursor-pointer group overflow-hidden flex flex-col shadow-sm hover:shadow-md"
                    >
                        <div className="w-full h-40 sm:h-56 overflow-hidden relative mb-6">
                            <img src="https://images.unsplash.com/photo-1734542021477-15bbc93f6f32?q=80&w=900&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Special education classroom profile" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] to-transparent opacity-80" />
                            <div className="absolute top-6 left-6 sm:top-8 sm:left-8 w-12 h-12 rounded-full bg-blue-500 text-white shadow-lg flex items-center justify-center backdrop-blur-sm bg-opacity-90">
                                <BookOpen size={24} />
                            </div>
                        </div>
                        <div className="px-8 sm:px-10 pb-8 sm:pb-10 flex-1 flex flex-col">
                            <h3 className="text-2xl font-headline mb-3">Student Profile & IEP Manager</h3>
                            <p className="opacity-70 leading-relaxed mb-6 flex-1">
                                Track individual learning strengths, challenges, and goals efficiently.
                            </p>
                            <span className="text-sm font-semibold text-blue-500 group-hover:underline">Click to view how to use →</span>
                        </div>
                    </div>

                    <div
                        onClick={() => setSelectedFeature(featureDetails.studio)}
                        className="bg-[var(--color-surface)] rounded-3xl border border-[var(--color-border)] hover:border-emerald-500 transition-colors cursor-pointer group overflow-hidden flex flex-col shadow-sm hover:shadow-md"
                    >
                        <div className="w-full h-40 sm:h-56 overflow-hidden relative mb-6">
                            <img src="https://images.unsplash.com/photo-1734542021477-15bbc93f6f32?q=80&w=900&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Children using learning resources" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] to-transparent opacity-80" />
                            <div className="absolute top-6 left-6 sm:top-8 sm:left-8 w-12 h-12 rounded-full bg-emerald-500 text-white shadow-lg flex items-center justify-center backdrop-blur-sm bg-opacity-90">
                                <Layers size={24} />
                            </div>
                        </div>
                        <div className="px-8 sm:px-10 pb-8 sm:pb-10 flex-1 flex flex-col">
                            <h3 className="text-2xl font-headline mb-3">Resource Studio</h3>
                            <p className="opacity-70 leading-relaxed mb-6 flex-1">
                                Generate and instantly print tailored flashcards, visual schedules, and token boards.
                            </p>
                            <span className="text-sm font-semibold text-emerald-500 group-hover:underline">Click to view how to use →</span>
                        </div>
                    </div>

                    <div
                        onClick={() => setSelectedFeature(featureDetails.reports)}
                        className="md:col-span-2 bg-[var(--color-surface)] rounded-3xl border border-[var(--color-border)] hover:border-purple-500 transition-colors cursor-pointer group overflow-hidden flex flex-col shadow-sm hover:shadow-md"
                    >
                        <div className="w-full h-48 sm:h-64 overflow-hidden relative mb-6">
                            <img src="https://images.unsplash.com/photo-1734542021477-15bbc93f6f32?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Inclusive classroom progress dashboard" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] to-transparent opacity-80" />
                            <div className="absolute top-6 left-6 sm:top-8 sm:left-8 w-12 h-12 rounded-full bg-purple-500 text-white shadow-lg flex items-center justify-center backdrop-blur-sm bg-opacity-90">
                                <LineChart size={24} />
                            </div>
                        </div>
                        <div className="px-8 sm:px-12 pb-8 sm:pb-12 flex-1 flex flex-col">
                            <h3 className="text-3xl font-headline mb-4">AI Parent Reports & Dashboard</h3>
                            <p className="text-lg opacity-70 leading-relaxed max-w-2xl mb-6 flex-1">
                                Automatically convert short teacher observations into professional, encouraging parent reports. Monitor historic growth timelines with Duolingo-style progression charts.
                            </p>
                            <span className="text-sm font-semibold text-purple-500 group-hover:underline">Click to view how to use →</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── How It Works (Step-by-Step) ── */}
            <section id="how-it-works" className="px-6 sm:px-12 py-24 sm:py-32 bg-[var(--color-bg-base)] border-t border-[var(--color-border)] relative overflow-hidden">
                <div className="absolute top-1/2 left-0 w-96 h-96 bg-[var(--color-primary)] rounded-full blur-[120px] opacity-10 -translate-y-1/2 pointer-events-none" />

                <div className="max-w-4xl mx-auto relative z-10">
                    <div className="text-center mb-20">
                        <h3 className="text-sm font-semibold uppercase tracking-widest text-[var(--color-primary)] mb-3">Implementation Flow</h3>
                        <h2 className="text-4xl sm:text-5xl font-headline mb-4">How Kramik Works</h2>
                        <p className="text-xl opacity-60 max-w-2xl mx-auto">From institutional setup to daily classroom success in four simple steps.</p>
                    </div>

                    <div className="relative border-l-4 border-[var(--color-primary)]/20 ml-6 md:ml-12 pl-8 md:pl-16 space-y-12">
                        <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.5 }} className="relative bg-[var(--color-surface)] p-8 md:p-10 rounded-3xl border border-[var(--color-border)] shadow-sm hover:shadow-md transition-shadow">
                            <div className="absolute -left-[48px] md:-left-[80px] top-10 w-8 h-8 rounded-full bg-[var(--color-primary)] border-4 border-[var(--color-bg-base)] shadow-sm flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                            </div>
                            <span className="text-[var(--color-primary)] font-bold tracking-widest uppercase text-sm mb-3 block">Step 01</span>
                            <h3 className="text-2xl sm:text-3xl font-headline mb-4">School Registration</h3>
                            <p className="text-lg opacity-70 leading-relaxed">
                                The School Administrator creates a master account and registers the institution on the Kramik platform, establishing a secure organizational workspace.
                            </p>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.5, delay: 0.1 }} className="relative bg-[var(--color-surface)] p-8 md:p-10 rounded-3xl border border-[var(--color-border)] shadow-sm hover:shadow-md transition-shadow">
                            <div className="absolute -left-[48px] md:-left-[80px] top-10 w-8 h-8 rounded-full bg-blue-500 border-4 border-[var(--color-bg-base)] shadow-sm flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                            </div>
                            <span className="text-blue-500 font-bold tracking-widest uppercase text-sm mb-3 block">Step 02</span>
                            <h3 className="text-2xl sm:text-3xl font-headline mb-4">Teacher Provisioning</h3>
                            <p className="text-lg opacity-70 leading-relaxed">
                                The Administrator uses the School Dashboard to add educators to the system. Each teacher securely receives credentials linking them to the master workspace.
                            </p>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.5, delay: 0.2 }} className="relative bg-[var(--color-surface)] p-8 md:p-10 rounded-3xl border border-[var(--color-border)] shadow-sm hover:shadow-md transition-shadow">
                            <div className="absolute -left-[48px] md:-left-[80px] top-10 w-8 h-8 rounded-full bg-emerald-500 border-4 border-[var(--color-bg-base)] shadow-sm flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                            </div>
                            <span className="text-emerald-500 font-bold tracking-widest uppercase text-sm mb-3 block">Step 03</span>
                            <h3 className="text-2xl sm:text-3xl font-headline mb-4">Caseload & Profile Setup</h3>
                            <p className="text-lg opacity-70 leading-relaxed">
                                Teachers log in and build their student database. They digitize actionable IEPs, inputting individual learning strengths, sensory triggers, and targeted behavioral goals.
                            </p>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.5, delay: 0.3 }} className="relative bg-[var(--color-surface)] p-8 md:p-10 rounded-3xl border border-[var(--color-border)] shadow-sm hover:shadow-md transition-shadow">
                            <div className="absolute -left-[48px] md:-left-[80px] top-10 w-8 h-8 rounded-full bg-purple-500 border-4 border-[var(--color-bg-base)] shadow-sm flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                            </div>
                            <span className="text-purple-500 font-bold tracking-widest uppercase text-sm mb-3 block">Step 04</span>
                            <h3 className="text-2xl sm:text-3xl font-headline mb-4">AI Execution & Continuity</h3>
                            <p className="text-lg opacity-70 leading-relaxed">
                                Teachers instantly generate daily intervention plans and printable resources. After a session, they log brief shorthand notes, and Contextual AI crafts beautiful progress reports for parents.
                            </p>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ── Footer ── */}
            <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-16 px-6 sm:px-12 flex flex-col items-center text-center">

                <div className="flex items-center gap-2 mb-8 cursor-pointer group" onClick={() => window.scrollTo(0, 0)}>
                    <img src="/logo.png" alt="Kramik Logo" className="h-14 object-contain group-hover:scale-105 transition-transform" />
                </div>

                <div className="max-w-2xl mx-auto space-y-6 opacity-80 mb-12">
                    <p className="text-xl font-serif italic text-[var(--color-text-muted)]">
                        Empowering Special Educators,<br />
                        One Personalized Learning Journey at a Time.
                    </p>
                    <p className="text-[var(--color-text)] leading-relaxed text-lg">
                        Designed to reduce paperwork,<br />
                        streamline intervention planning,<br />
                        and help every child progress—one step at a time.
                    </p>
                </div>

                <div className="w-full max-w-4xl border-t border-[var(--color-border)] opacity-50 mb-8"></div>

                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm font-bold tracking-wider uppercase text-[var(--color-primary)] mb-8">
                    <span>AI Session Builder</span>
                    <span className="hidden sm:inline opacity-50 text-[var(--color-text)]">•</span>
                    <span>IEP Workspace</span>
                    <span className="hidden sm:inline opacity-50 text-[var(--color-text)]">•</span>
                    <span>Resource Studio</span>
                    <span className="hidden sm:inline opacity-50 text-[var(--color-text)]">•</span>
                    <span>Parent Reports</span>
                </div>

                <div className="w-full max-w-4xl border-t border-[var(--color-border)] opacity-50 mb-10"></div>

                <div className="space-y-2 opacity-60 text-sm">
                    <p className="font-semibold uppercase tracking-wide">Built for Special Schools, NGOs & Inclusive Education</p>
                    <p>© 2026 Kramik. All rights reserved.</p>
                </div>

            </footer>
            {/* Feature Detailed Modal Popup */}
            <AnimatePresence>
                {selectedFeature && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedFeature(null)}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[var(--color-surface)] border border-[var(--color-border)] w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden relative"
                        >
                            <div className="p-8 sm:p-10">
                                <button
                                    onClick={() => setSelectedFeature(null)}
                                    className="absolute top-6 right-6 p-2 rounded-full hover:bg-[var(--color-bg-base)] transition-colors text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                                >
                                    <X size={24} />
                                </button>

                                <h2 className="text-3xl font-headline mb-6 pr-8 border-b border-[var(--color-border)] pb-6">{selectedFeature.title}</h2>

                                <div className="space-y-6">
                                    <div>
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)] mb-2">Core Purpose</h4>
                                        <p className="text-[var(--color-text)] leading-relaxed italic">{selectedFeature.use}</p>
                                    </div>

                                    <div>
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-blue-500 mb-2">Key Features</h4>
                                        <ul className="list-disc pl-5 space-y-1">
                                            {selectedFeature.features.map(f => (
                                                <li key={f} className="text-[var(--color-text)] opacity-90">{f}</li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="bg-[var(--color-bg-base)] p-4 rounded-xl border border-[var(--color-border)]">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-2">How to Use It</h4>
                                        <p className="text-[var(--color-text)] text-sm leading-relaxed opacity-90 font-mono">
                                            {selectedFeature.wayToUse}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
