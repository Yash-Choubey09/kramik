import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, HeartHandshake, Award, Trophy } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ParticleBackground } from '@/components/ParticleBackground';

const overviewConfig: Record<string, { title: string; subtitle: string; description: string; cards: { title: string; body: string; icon: React.ReactNode; }[]; buttonText: string; }> = {
    'nearby-ngos': {
        title: 'Nearby NGOs Map',
        subtitle: 'Locate inclusive education support close to your community.',
        description: 'Preview a curated map of nearby NGOs, therapy centers, and special schools that are empowering neurodivergent learners. This introduction helps families and educators find local partners before signing in.',
        cards: [
            { title: 'Local Support', body: 'See NGOs and schools that offer personalized learning, speech therapy, and sensory-friendly classrooms nearby.', icon: <MapPin size={20} /> },
            { title: 'Community Connections', body: 'Learn how to connect with local referral networks, parent groups, and outreach programs.', icon: <HeartHandshake size={20} /> },
            { title: 'No Sign-In Needed', body: 'This preview is available publicly so you can explore support options immediately.', icon: <Award size={20} /> },
        ],
        buttonText: 'Explore the map preview',
    },
    'why-special-ed': {
        title: 'Why Special Education Matters',
        subtitle: 'Understand the power of inclusive learning for every child.',
        description: 'Discover why investing in specialized learning paths is essential for early development, social confidence, and long-term independence for students with diverse abilities.',
        cards: [
            { title: 'Early Intervention', body: 'Early support builds communication, self-regulation, and learning readiness that last a lifetime.', icon: <HeartHandshake size={20} /> },
            { title: 'Equity in Education', body: 'Inclusive classrooms ensure every child can participate, contribute, and thrive.', icon: <Award size={20} /> },
            { title: 'Stronger Communities', body: 'When schools celebrate difference, families feel supported and communities grow more resilient.', icon: <MapPin size={20} /> },
        ],
        buttonText: 'Read the full impact story',
    },
    'champion-schools': {
        title: 'Champion Your School',
        subtitle: 'Celebrate the schools that do more than teach—they transform lives.',
        description: 'These schools deserve praise for their creativity, advocacy, and commitment to making special education accessible and joyful for every learner.',
        cards: [
            { title: 'Creative Classrooms', body: 'Discover examples of sensory-friendly spaces, visual learning tools, and student-led routines.', icon: <Award size={20} /> },
            { title: 'Teacher Champions', body: 'Learn how educators are using empathy, structure, and adaptive strategies to help students succeed.', icon: <HeartHandshake size={20} /> },
            { title: 'Celebrated Outcomes', body: 'See the measurable ways inclusive schools build confidence, independence, and family trust.', icon: <Trophy size={20} /> },
        ],
        buttonText: 'Celebrate these schools',
    },
    'careers-competitions': {
        title: 'Careers & Competitions',
        subtitle: 'Explore pathways that empower students for future work and recognition.',
        description: 'Learn about career readiness programs, skills-based competitions, and inclusive pathways that help neurodivergent students discover their strengths and opportunities.',
        cards: [
            { title: 'Skill Building', body: 'Support students in developing practical life skills, creativity, and confidence.', icon: <Trophy size={20} /> },
            { title: 'Inclusive Events', body: 'Find competitions and showcases designed to highlight student achievement in a supportive environment.', icon: <Award size={20} /> },
            { title: 'Pathway Guidance', body: 'Explore coaching resources for meaningful work, volunteering, and creative careers.', icon: <MapPin size={20} /> },
        ],
        buttonText: 'Discover meaningful student pathways',
    },
};

export function OverviewPage() {
    const { topic } = useParams();
    const navigate = useNavigate();
    const mapRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const meta = topic ? overviewConfig[topic] : null;

    useEffect(() => {
        if (topic === 'nearby-ngos' && mapRef.current) {
            const mapContainer = mapRef.current;
            mapContainer.innerHTML = `
                <iframe
                    width="100%"
                    height="520"
                    frameborder="0"
                    scrolling="no"
                    marginheight="0"
                    marginwidth="0"
                    src="https://www.openstreetmap.org/export/embed.html?bbox=77.5601%2C12.9103%2C77.6547%2C12.9747&layer=mapnik&marker=12.9425%2C77.6074"
                    title="Nearby NGOs Map Preview"
                    allowfullscreen>
                </iframe>
                <div class='mt-3 text-sm opacity-70'>OpenStreetMap preview centered on a sample city area. Zoom, pan, and explore nearby inclusive education partners.</div>
            `;
        }
    }, [topic]);

    if (!meta) {
        return (
            <div className="min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text)] px-6 sm:px-12 py-24">
                <div className="max-w-3xl mx-auto bg-[var(--color-surface)] rounded-3xl p-10 border border-[var(--color-border)] shadow-lg text-center">
                    <h1 className="text-4xl font-headline mb-4">Page not found</h1>
                    <p className="opacity-70 mb-8">The section you requested does not exist. Please return to the homepage to explore other preview content.</p>
                    <button onClick={() => navigate('/')} className="bg-[var(--color-primary)] text-white px-6 py-3 rounded-full">Back to Home</button>
                </div>
            </div>
        );
    }

    return (
        <div className="relative z-0 min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text)]">
            <ParticleBackground fullPage={true} />
            <nav className="sticky top-0 z-50 bg-[var(--color-bg-base)] bg-opacity-95 backdrop-blur-md border-b border-[var(--color-border)]">
                <div className="max-w-7xl mx-auto px-6 sm:px-12 py-4 flex items-center justify-between gap-4">
                    <button onClick={() => navigate('/')} className="text-[var(--color-primary)] font-semibold hover:underline">Back to home</button>
                    <ThemeToggle />
                </div>
            </nav>

            <section className="relative overflow-hidden py-24">
                <div className="relative max-w-6xl mx-auto px-6 sm:px-12">
                    <div className="max-w-3xl mx-auto text-center mb-16">
                        <p className="text-sm uppercase tracking-[0.35em] text-[var(--color-primary)] mb-4">Explore the preview</p>
                        <h1 className="text-5xl sm:text-6xl font-headline leading-tight mb-6">{meta.title}</h1>
                        <p className="text-xl opacity-80 leading-relaxed">{meta.subtitle}</p>
                    </div>

                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="grid gap-6 lg:grid-cols-3">
                        {meta.cards.map((card) => (
                            <div key={card.title} className="bg-[var(--color-surface)] rounded-3xl border border-[var(--color-border)] p-8 shadow-lg hover:shadow-xl transition-shadow">
                                <div className="w-14 h-14 rounded-full bg-[var(--color-primary)] bg-opacity-15 text-[var(--color-primary)] flex items-center justify-center mb-6">
                                    {card.icon}
                                </div>
                                <h2 className="text-2xl font-headline mb-3">{card.title}</h2>
                                <p className="opacity-75 leading-relaxed">{card.body}</p>
                            </div>
                        ))}
                    </motion.div>

                    {topic === 'nearby-ngos' && (
                        <div className="mt-16">
                            <div className="overflow-hidden rounded-[32px] border border-[var(--color-border)] shadow-xl bg-white">
                                <div ref={mapRef} className="w-full h-[520px] bg-gray-100" />
                            </div>
                            <div className="mt-6 text-center">
                                <p className="text-sm opacity-70">The map is loaded via OpenStreetMap embed for a real, interactive experience. Move around the map to preview nearby inclusive education partners.</p>
                            </div>
                        </div>
                    )}

                    <div className="mt-14 max-w-4xl mx-auto bg-[var(--color-surface)] rounded-[32px] border border-[var(--color-border)] p-10 shadow-xl">
                        <div className="flex flex-col gap-6">
                            <p className="text-lg opacity-80 leading-relaxed">{meta.description}</p>
                            <button onClick={() => {
                                if (topic === 'nearby-ngos' && mapRef.current) {
                                    mapRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                } else if (contentRef.current) {
                                    contentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }
                            }} className="inline-flex items-center gap-2 self-start bg-[var(--color-primary)] text-white px-6 py-3 rounded-full font-semibold hover:bg-[var(--color-primary-hover)] transition-colors">
                                {topic === 'nearby-ngos' ? 'Scroll to map preview' : meta.buttonText}
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>

                    {topic === 'why-special-ed' && (
                        <div ref={contentRef} className="mt-20 max-w-4xl mx-auto bg-[var(--color-surface)] rounded-[32px] p-10 shadow-xl border border-[var(--color-border)]">
                            <h3 className="text-3xl font-headline mb-6 text-[var(--color-primary)]">The Transformative Power of Early Intervention</h3>
                            <div className="space-y-6 text-lg opacity-90 leading-relaxed">
                                <p>Research consistently shows that early intervention services can change a child's developmental path and improve outcomes for children, families, and communities.</p>
                                <p>When children with developmental delays receive targeted support during their most formative years, they build critical neural pathways for communication, emotional regulation, and social engagement. This early foundation reduces the need for intensive support later in life.</p>
                                <div className="bg-[var(--color-bg-base)] p-6 rounded-2xl border-l-4 border-yellow-500 mt-4">
                                    <h4 className="font-bold text-yellow-600 dark:text-yellow-400 mb-2">Did you know?</h4>
                                    <p className="text-base text-[var(--color-text-muted)]">Inclusive classrooms not only benefit neurodivergent students, but also help neurotypical students develop greater empathy, collaboration skills, and cognitive flexibility.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {topic === 'champion-schools' && (
                        <div ref={contentRef} className="mt-20 max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
                            <div className="bg-[var(--color-surface)] p-8 rounded-3xl border border-[var(--color-border)] shadow-lg hover:-translate-y-1 transition-transform">
                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-500 mb-2 block">Featured School</span>
                                <h3 className="text-2xl font-headline mb-3">Oakwood Inclusive Academy</h3>
                                <p className="opacity-80 mb-4">Pioneering a student-led, sensory-friendly campus design where learning spaces adapt to students, not the other way around.</p>
                                <div className="flex gap-2 flex-wrap">
                                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-medium">Sensory Gardens</span>
                                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-medium">Adapted Sports</span>
                                </div>
                            </div>
                            <div className="bg-[var(--color-surface)] p-8 rounded-3xl border border-[var(--color-border)] shadow-lg hover:-translate-y-1 transition-transform">
                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-500 mb-2 block">Innovation Award 2025</span>
                                <h3 className="text-2xl font-headline mb-3">Bright Horizons Center</h3>
                                <p className="opacity-80 mb-4">Recognized for their groundbreaking integration of assistive tech and community-based vocational training programs.</p>
                                <div className="flex gap-2 flex-wrap">
                                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-medium">Vocational Training</span>
                                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-medium">Tech Integration</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {topic === 'careers-competitions' && (
                        <div ref={contentRef} className="mt-20 max-w-4xl mx-auto">
                            <div className="bg-gradient-to-br from-purple-500/5 to-indigo-500/5 border border-purple-500/20 rounded-[32px] p-8 sm:p-10 shadow-lg">
                                <h3 className="text-3xl font-headline mb-8 text-purple-600 dark:text-purple-400">Upcoming Opportunities</h3>
                                <div className="space-y-4">
                                    <div className="bg-[var(--color-surface)] p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-md transition-shadow border border-[var(--color-border)]">
                                        <div>
                                            <h4 className="text-xl font-bold mb-1">National Inclusive Tech Fair</h4>
                                            <p className="opacity-70 text-sm">A platform for young minds to showcase assistive technology prototypes and creative coding projects.</p>
                                        </div>
                                        <button onClick={() => alert('Applications for the Inclusive Tech Fair open next month! Stay tuned.')} className="px-5 py-2 bg-purple-500/10 text-purple-600 dark:text-purple-300 rounded-full font-semibold whitespace-nowrap hover:bg-purple-500/20 transition-colors">Learn More</button>
                                    </div>
                                    <div className="bg-[var(--color-surface)] p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-md transition-shadow border border-[var(--color-border)]">
                                        <div>
                                            <h4 className="text-xl font-bold mb-1">Vocational Skill Building Workshop</h4>
                                            <p className="opacity-70 text-sm">A hands-on weekend workshop partnering with local businesses to practice real-world work skills.</p>
                                        </div>
                                        <button onClick={() => alert('Spots format for the Workshop will be available soon.')} className="px-5 py-2 bg-purple-500/10 text-purple-600 dark:text-purple-300 rounded-full font-semibold whitespace-nowrap hover:bg-purple-500/20 transition-colors">Learn More</button>
                                    </div>
                                    <div className="bg-[var(--color-surface)] p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-md transition-shadow border border-[var(--color-border)]">
                                        <div>
                                            <h4 className="text-xl font-bold mb-1">Creative Arts Showcase</h4>
                                            <p className="opacity-70 text-sm">An annual gallery event celebrating the artistic talents of neurodivergent expressors in our community.</p>
                                        </div>
                                        <button onClick={() => alert('Gallery submissions for the Arts Showcase will open in early Spring.')} className="px-5 py-2 bg-purple-500/10 text-purple-600 dark:text-purple-300 rounded-full font-semibold whitespace-nowrap hover:bg-purple-500/20 transition-colors">Learn More</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
