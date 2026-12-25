import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Printer, Image as ImageIcon, Star, Grid, ThermometerSun, FastForward, BookHeart, LayoutTemplate, MessageSquare } from 'lucide-react';
import { useChildren } from '@/hooks/useChildren';
import { getEngineGoalId, getEngineChildId, getKramikEngine } from '@/lib/kramikEngine';

export function ResourceStudioPage() {
    const { children } = useChildren();
    const activeChild = children[0];
    const activeGoal = activeChild?.goals[0];
    const catalog = activeChild && activeGoal
        ? getKramikEngine().ResourceStudio.getCatalog(getEngineChildId(activeChild.id) || undefined, getEngineGoalId(activeChild.id, activeGoal.text) || undefined)
        : [];
    const [selectedResource, setSelectedResource] = useState<string | null>(null);
    const [variationIndex, setVariationIndex] = useState<number>(0);

    const resources = [
        { id: 'flashcards', name: 'Vocabulary Cards', icon: <ImageIcon size={24} />, desc: 'Generate printable matching cards.' },
        { id: 'reward', name: 'Token Reward Chart', icon: <Star size={24} />, desc: 'Visual 5/10 star token boards.' },
        { id: 'schedule', name: 'Visual Schedule', icon: <Grid size={24} />, desc: 'Routine sequence tracking boards.' },
        { id: 'emotion_meter', name: 'Emotion Thermometer', icon: <ThermometerSun size={24} />, desc: 'Self-regulation visual aid.' },
        { id: 'first_then', name: 'First-Then Board', icon: <FastForward size={24} />, desc: 'Behavioral contingency mapping.' },
        { id: 'social_story', name: 'Social Story Pages', icon: <BookHeart size={24} />, desc: 'Scripted behavioral narratives.' },
        { id: 'choice_board', name: 'Choice Board', icon: <LayoutTemplate size={24} />, desc: 'Options for structured choice.' },
        { id: 'core_board', name: 'AAC Core Board', icon: <MessageSquare size={24} />, desc: 'Basic functional communication.' }
    ];

    // Data structures for variations (Fail-Proof Hackathon Fallbacks)
    const resourceData: Record<string, any> = {
        flashcards: {
            variations: ["Core Emotions", "Sight Words", "Action Verbs", "Everyday Objects"],
            content: [
                ['Happy', 'Sad', 'Angry', 'Surprised', 'Tired', 'Excited'],
                ['Look', 'See', 'Come', 'Go', 'Here', 'There'],
                ['Jump', 'Run', 'Sit', 'Stand', 'Push', 'Pull'],
                ['Cup', 'Spoon', 'Book', 'Ball', 'Shoe', 'Chair']
            ]
        },
        reward: {
            variations: ["5 Stars Target", "10 Stars Target", "8 Steps Journey", "3 Strikes Rule"],
            content: [5, 10, 8, 3]
        },
        schedule: {
            variations: ["Morning Routine", "Bedtime Routine", "Therapy Session", "Classroom Blocks"],
            content: [
                ['Backpack Away', 'Hang Jacket', 'Wash Hands', 'Desk', 'Greeting'],
                ['Brush Teeth', 'Pajamas', 'Read Book', 'Lights Out', 'Sleep'],
                ['Greeting', 'Table Work', 'Sensory Break', 'Puzzle', 'Goodbye'],
                ['Math', 'Reading', 'Recess', 'Lunch', 'Art']
            ]
        },
        emotion_meter: {
            variations: ["Standard (1-5)", "Weather Analogy", "Traffic Light"],
            content: [
                [{ level: 5, color: 'bg-red-500', text: 'Out of Control' }, { level: 4, color: 'bg-orange-400', text: 'Frustrated' }, { level: 3, color: 'bg-yellow-300', text: 'Silly / Fast' }, { level: 2, color: 'bg-green-400', text: 'Happy / Focused' }, { level: 1, color: 'bg-blue-400', text: 'Tired / Sad' }],
                [{ level: 'Storm', color: 'bg-indigo-700', text: 'Furious / Crying' }, { level: 'Rain', color: 'bg-blue-500', text: 'Sad / Let Down' }, { level: 'Cloudy', color: 'bg-gray-400', text: 'Confused / Unsure' }, { level: 'Sunny', color: 'bg-yellow-400', text: 'Happy / Ready' }],
                [{ level: 'Red', color: 'bg-red-500', text: 'Stop & Breathe' }, { level: 'Yellow', color: 'bg-yellow-400', text: 'Slow Down / Warning' }, { level: 'Green', color: 'bg-green-500', text: 'Ready to Learn' }]
            ]
        },
        first_then: {
            variations: ["First Work, Then Play", "First Toilet, Then Snack", "First Clean, Then iPad", "First Sit, Then Walk"],
            content: [
                { first: 'Work at Desk', then: 'Playtime Center' },
                { first: 'Use Bathroom', then: 'Eat Snack' },
                { first: 'Clean Up Toys', then: 'iPad Time' },
                { first: 'Sit on Chair', then: 'Take a Walk' }
            ]
        },
        social_story: {
            variations: ["Saying Hello", "Sharing Toys", "Washing Hands", "Feeling Frustrated"],
            content: [
                ['When I see my friend, I can say "Hello".', 'I can wave my hand.', 'Saying hello makes people feel happy.'],
                ['Sometimes I want a toy someone else has.', 'I need to wait my turn.', 'I can ask "Can I play?".'],
                ['My hands get dirty when I play.', 'I use soap and water to wash them.', 'Clean hands keep me healthy.'],
                ['Sometimes I feel mad or frustrated.', 'It is not okay to hit.', 'I can take deep breaths to calm down.']
            ]
        },
        choice_board: {
            variations: ["Snack Time", "Free Play", "Sensory Break", "Reading Nook"],
            content: [
                ['Apple', 'Crackers', 'Juice', 'Yogurt', 'Pretzels', 'Water'],
                ['Blocks', 'Cars', 'Puzzle', 'Playdough', 'Train', 'Doll'],
                ['Swing', 'Trampoline', 'Bean Bag', 'Fidget Toy', 'Headphones', 'Squeeze Blanket'],
                ['Dinosaur Book', 'Animals Book', 'Space Book', 'Trains Book', 'Fairy Tale', 'Science']
            ]
        },
        core_board: {
            variations: ["Basic Requests", "Feelings", "Playground", "Mealtime"],
            content: [
                ['I', 'Want', 'More', 'Stop', 'Go', 'Help', 'Yes', 'No', 'Finished'],
                ['Happy', 'Sad', 'Mad', 'Tired', 'Sick', 'Hungry', 'Thirsty', 'Scared', 'Confused'],
                ['Swing', 'Slide', 'Run', 'Jump', 'Push', 'Up', 'Down', 'Fast', 'Slow'],
                ['Eat', 'Drink', 'More', 'Finished', 'Yummy', 'Yucky', 'Spoon', 'Fork', 'Napkin']
            ]
        }
    };

    // Sub-components for templates
    const TemplateFlashcards = () => (
        <div className="grid grid-cols-2 gap-8">
            {resourceData['flashcards'].content[variationIndex].map((word: string, i: number) => (
                <div key={i} className="flex border-4 border-gray-300 rounded-xl overflow-hidden h-32">
                    <div className="w-1/2 border-r-4 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 p-2">
                        <span className="text-gray-400 font-semibold italic text-xs text-center">Draw picture here</span>
                    </div>
                    <div className="w-1/2 flex items-center justify-center bg-white">
                        <span className="text-3xl font-bold tracking-wide text-gray-800">{word}</span>
                    </div>
                </div>
            ))}
        </div>
    );

    const TemplateReward = () => {
        const count = resourceData['reward'].content[variationIndex];
        return (
            <div>
                <h2 className="text-xl text-center mb-16 pb-4 border-b-2 border-gray-200 text-gray-600 font-medium max-w-xl mx-auto">
                    I am working for: <span className="inline-block w-48 border-b-2 border-dashed border-gray-400"></span>
                </h2>
                <div className="flex flex-wrap justify-center gap-6 px-4 sm:px-12 mb-16">
                    {Array.from({ length: count }).map((_, i) => (
                        <div key={i} className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-dashed border-gray-300 flex items-center justify-center shadow-inner bg-gray-50">
                            <span className="text-gray-300 font-bold text-2xl">{i + 1}</span>
                        </div>
                    ))}
                </div>
            </div>
        )
    };

    const TemplateSchedule = () => (
        <div className="max-w-2xl mx-auto space-y-4">
            {resourceData['schedule'].content[variationIndex].map((task: string, i: number) => (
                <div key={i} className="flex items-center gap-6 border-b-2 border-dashed border-gray-200 pb-4">
                    <div className="w-12 h-12 rounded-lg border-2 border-gray-400 flex-shrink-0 bg-gray-50"></div>
                    <span className="text-2xl font-semibold text-gray-700 uppercase tracking-wide">{task}</span>
                </div>
            ))}
        </div>
    );

    const TemplateEmotion = () => (
        <div className="max-w-md mx-auto flex flex-col space-y-2 border-4 border-gray-900 rounded-full overflow-hidden p-2 bg-white shadow-xl">
            {resourceData['emotion_meter'].content[variationIndex].map((level: any, i: number) => (
                <div key={i} className={`h-24 ${level.color} rounded-full flex items-center justify-center border-2 border-gray-900/20`}>
                    <span className="text-xl font-bold text-gray-900 bg-white/70 px-4 py-1 rounded-full">{level.level} : {level.text}</span>
                </div>
            ))}
        </div>
    );

    const TemplateFirstThen = () => {
        const data = resourceData['first_then'].content[variationIndex];
        return (
            <div className="flex border-4 border-gray-800 rounded-3xl overflow-hidden min-h-[300px]">
                <div className="w-1/2 border-r-4 border-gray-800 flex flex-col">
                    <div className="bg-red-500 text-white text-center py-4 font-black uppercase text-3xl tracking-widest border-b-4 border-gray-800">First</div>
                    <div className="flex-1 bg-gray-50 flex items-center justify-center p-8 text-center">
                        <span className="text-4xl text-gray-800 font-bold">{data.first}</span>
                    </div>
                </div>
                <div className="w-1/2 flex flex-col">
                    <div className="bg-green-500 text-white text-center py-4 font-black uppercase text-3xl tracking-widest border-b-4 border-gray-800">Then</div>
                    <div className="flex-1 bg-white flex items-center justify-center p-8 text-center">
                        <span className="text-4xl text-gray-800 font-bold">{data.then}</span>
                    </div>
                </div>
            </div>
        );
    };

    const TemplateSocialStory = () => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {resourceData['social_story'].content[variationIndex].map((line: string, i: number) => (
                <div key={i} className="border-4 border-gray-300 rounded-2xl overflow-hidden flex flex-col h-64 bg-white">
                    <div className="flex-1 border-b-4 border-dashed border-gray-300 flex items-center justify-center bg-gray-50">
                        <span className="text-gray-400 italic text-sm">Draw illustration</span>
                    </div>
                    <div className="p-4 text-center flex items-center justify-center min-h-[5rem]">
                        <span className="text-lg font-bold text-gray-800">{line}</span>
                    </div>
                </div>
            ))}
        </div>
    );

    const TemplateChoiceBoard = () => (
        <div className="grid grid-cols-3 gap-6 bg-blue-50 p-6 rounded-3xl border-4 border-blue-200">
            {resourceData['choice_board'].content[variationIndex].map((choice: string, i: number) => (
                <div key={i} className="aspect-square border-4 border-blue-400 bg-white rounded-2xl flex flex-col items-center justify-center p-4">
                    <div className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-xl mb-4 bg-gray-50"></div>
                    <span className="font-bold text-xl text-blue-900 text-center uppercase">{choice}</span>
                </div>
            ))}
        </div>
    );

    const TemplateCoreBoard = () => (
        <div className="grid grid-cols-3 gap-4 border border-[var(--color-border)] bg-[var(--surface-soft)] p-4 rounded-xl">
            {resourceData['core_board'].content[variationIndex].map((word: string, i: number) => (
                <div key={i} className="aspect-square bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg flex flex-col items-center justify-center p-2 shadow-sm">
                    <span className="text-gray-400 italic text-xs mb-2">Symbol</span>
                    <span className="font-bold text-lg text-gray-800 uppercase">{word}</span>
                </div>
            ))}
        </div>
    );

    return (
        <div className="py-6 sm:py-10 px-4 sm:px-0">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10 no-print text-center">
                <div className="mx-auto bg-[var(--color-primary)] text-white w-16 h-16 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-[var(--color-primary)]/20 relative">
                    <Printer size={32} className="relative z-10" />
                </div>
                <h1 className="font-headline text-3xl sm:text-4xl leading-tight text-[var(--color-text)] mb-3">Resource Studio</h1>
                <p className="text-[var(--color-text-muted)] max-w-xl mx-auto">Choose and print visual supports for routines, communication, regulation, and classroom activities.</p>
            </motion.div>

            {catalog.length > 0 && (
                <div className="resource-suggestions no-print">
                    <div className="flex items-center justify-between mb-4">
                        <div><h2 className="font-headline text-xl">Session-based ideas for {activeChild?.name}</h2><p>Prototype suggestions based on local session data. Review them against the learner’s current goal and your observations.</p></div>
                    </div>
                    <div className="resource-suggestions-list">
                        {catalog.slice(0, 3).map((item) => <div key={item.id} className="resource-suggestion-row">
                            <span>{item.category}</span>
                            <h3>{item.title}</h3>
                            <p>Starting point to adapt to the learner’s goal and preferences.</p>
                        </div>)}
                    </div>
                </div>
            )}

            {/* Redesigned 4-Column Grid for Resources */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 no-print">
                {resources.map((res, i) => (
                    <motion.div key={res.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                        <button
                            onClick={() => { setSelectedResource(res.id); setVariationIndex(0); }}
                            className={`w-full h-full text-left p-5 rounded-2xl border transition-all flex flex-col ${selectedResource === res.id ? 'border-[var(--color-primary)] bg-[var(--color-surface)] shadow-md ring-2 ring-[var(--color-primary)]/20' : 'border-[var(--color-border)] bg-[var(--color-bg-base)] hover:border-[var(--color-primary)]/50'}`}
                        >
                            <div className={`p-3 rounded-full mb-3 self-start transition-colors ${selectedResource === res.id ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-surface)] text-[var(--color-primary)] border border-[var(--color-border)]'}`}>
                                {res.icon}
                            </div>
                            <h3 className="font-headline text-md font-bold mb-1 leading-snug">{res.name}</h3>
                            <p className="text-xs text-[var(--color-text-muted)] mt-auto">{res.desc}</p>
                        </button>
                    </motion.div>
                ))}
            </div>

            {/* Generated Preview UI */}
            <AnimatePresence mode="wait">
                {selectedResource && (
                    <motion.div key={selectedResource} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pb-32 print:pb-0">
                        {/* Control Bar (No Print) */}
                        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 mb-8 no-print shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">

                            {/* Fallbacks / Variations Selector */}
                            <div className="flex-1 w-full">
                                <p className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">Choose a starting template</p>
                                <div className="flex flex-wrap gap-2">
                                    {resourceData[selectedResource].variations.map((v: string, idx: number) => (
                                        <button
                                            key={idx}
                                            onClick={() => setVariationIndex(idx)}
                                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${variationIndex === idx ? 'bg-[var(--color-primary)] text-white shadow-md' : 'bg-[var(--color-bg-base)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-primary)]/50'}`}
                                        >
                                            {v}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="md:border-l md:border-[var(--color-border)] md:pl-6 flex items-center justify-end w-full md:w-auto">
                                <button type="button" onClick={() => window.print()} className="action-primary">
                                    <Printer size={17} /> Print template
                                </button>
                            </div>
                        </div>

                        {/* Actual Printable Page content */}
                        <div className="bg-white text-black p-8 sm:p-12 rounded-[var(--radius-lg)] shadow-2xl border border-gray-200 min-h-[842px] max-w-[800px] mx-auto print:border-none print:shadow-none print:max-w-none print:min-h-0 print:p-0">

                            {/* Template Header */}
                            <div className="text-center mb-10 border-b-4 border-gray-800 pb-6 print:border-black">
                                <h1 className="text-4xl font-black uppercase tracking-widest text-gray-900">
                                    {resourceData[selectedResource].variations[variationIndex]}
                                </h1>
                                <p className="text-gray-500 font-semibold uppercase tracking-widest text-sm mt-3">{resources.find(r => r.id === selectedResource)?.name}</p>
                            </div>

                            {/* Render Logic */}
                            {selectedResource === 'flashcards' && <TemplateFlashcards />}
                            {selectedResource === 'reward' && <TemplateReward />}
                            {selectedResource === 'schedule' && <TemplateSchedule />}
                            {selectedResource === 'emotion_meter' && <TemplateEmotion />}
                            {selectedResource === 'first_then' && <TemplateFirstThen />}
                            {selectedResource === 'social_story' && <TemplateSocialStory />}
                            {selectedResource === 'choice_board' && <TemplateChoiceBoard />}
                            {selectedResource === 'core_board' && <TemplateCoreBoard />}

                            {/* Template Footer */}
                            <div className="mt-16 pt-8 border-t-2 border-dashed border-gray-300 text-center text-xs font-semibold text-gray-400 uppercase tracking-widest">
                                Prepared in KRAMIK Resource Studio · Review and adapt before use
                            </div>

                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

