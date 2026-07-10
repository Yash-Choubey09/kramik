import { useState } from 'react';
import { Plus, X, Trash2, Pencil, Sparkles } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useChildren } from '@/hooks/useChildren';
import type { Child, Goal } from '@/types';

let formIdCounter = Date.now();

export function StudentsPage() {
    const { children, addChild, updateChild, deleteChild } = useChildren();
    const [showForm, setShowForm] = useState(false);
    const [editingChild, setEditingChild] = useState<Child | null>(null);
    const reducedMotion = useReducedMotion();
    const navigate = useNavigate();

    const handleAdd = () => {
        setEditingChild(null);
        setShowForm(true);
    };

    const handleEdit = (child: Child) => {
        setEditingChild(child);
        setShowForm(true);
    };

    const handleSave = (name: string, age: number | undefined, goalTexts: string[]) => {
        if (editingChild) {
            const goals: Goal[] = goalTexts.map((text, i) => ({
                id: editingChild.goals[i]?.id ?? `goal-${(formIdCounter++).toString(36)}`,
                text,
            }));
            updateChild(editingChild.id, { name, age, goals });
        } else {
            addChild(name, age, goalTexts);
        }
        setShowForm(false);
        setEditingChild(null);
    };

    const handleDelete = (id: string) => {
        deleteChild(id);
        if (editingChild?.id === id) {
            setShowForm(false);
            setEditingChild(null);
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingChild(null);
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-5">
                <div>
                    <h2 className="font-headline text-2xl font-semibold text-[var(--color-primary)]">
                        Students
                    </h2>
                    <p className="text-sm text-[var(--color-text-muted)] mt-0.5">
                        {children.length} child{children.length !== 1 ? 'ren' : ''}
                    </p>
                </div>
                {!showForm && (
                    <button
                        onClick={handleAdd}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-[var(--radius)]
              bg-[var(--color-primary)] text-white text-sm font-medium
              hover:bg-[var(--color-primary-hover)] transition-colors
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
                        aria-label="Add new child"
                    >
                        <Plus size={16} />
                        Add Child
                    </button>
                )}
            </div>

            {/* Form */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={reducedMotion ? {} : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={reducedMotion ? {} : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden mb-5"
                    >
                        <ChildForm
                            initial={editingChild}
                            onSave={handleSave}
                            onCancel={handleCancel}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Child list */}
            {children.length === 0 ? (
                <div className="text-center py-16 text-[var(--color-text-muted)]">
                    <p className="text-sm">No children added yet.</p>
                    <p className="text-sm mt-1">Tap "Add Child" to get started.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {children.map((child) => (
                        <motion.div
                            key={child.id}
                            layout
                            className="bg-[var(--color-surface)] border border-[var(--color-border)]
                rounded-[var(--radius)] p-4 shadow-sm"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-headline text-lg font-semibold text-[var(--color-text)]">
                                        {child.name}
                                    </h3>
                                    {child.age && (
                                        <span className="font-mono text-xs text-[var(--color-text-muted)]">
                                            Age {child.age}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-1 ml-2">
                                    <button
                                        onClick={() => handleEdit(child)}
                                        className="p-1.5 rounded-lg text-[var(--color-text-muted)]
                      hover:text-[var(--color-text)] hover:bg-[var(--color-border)]
                      transition-colors
                      focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                                        aria-label={`Edit ${child.name}`}
                                    >
                                        <Pencil size={15} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(child.id)}
                                        className="p-1.5 rounded-lg text-[var(--color-text-muted)]
                      hover:text-[var(--color-danger)] hover:bg-[var(--color-border)]
                      transition-colors
                      focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                                        aria-label={`Delete ${child.name}`}
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            </div>

                            {/* Goals list */}
                            <ul className="mt-3 space-y-2">
                                {child.goals.map((goal) => (
                                    <li
                                        key={goal.id}
                                        className="flex items-center justify-between group pl-3 relative
                      before:content-[''] before:absolute before:left-0 before:top-[12px]
                      before:w-1.5 before:h-1.5 before:rounded-full before:bg-[var(--color-primary)]
                      before:opacity-40"
                                    >
                                        <span className="text-sm text-[var(--color-text-muted)] mt-0.5 leading-snug">
                                            {goal.text}
                                        </span>
                                        <button
                                            onClick={() => navigate(`/session-plan/${child.id}?goalId=${goal.id}`)}
                                            className="flex-shrink-0 ml-3 flex items-center gap-1 px-2 py-1 
                        bg-[var(--color-primary)] bg-opacity-10 text-[var(--color-primary)] hover:bg-opacity-20
                        rounded-lg text-xs font-medium transition-colors cursor-pointer
                        focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                                            aria-label={`Prepare session for goal: ${goal.text}`}
                                        >
                                            <Sparkles size={12} fill="currentColor" />
                                            Prepare
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}

/* ─── ChildForm ─── */
interface ChildFormProps {
    initial?: Child | null;
    onSave: (name: string, age: number | undefined, goalTexts: string[]) => void;
    onCancel: () => void;
}

function ChildForm({ initial, onSave, onCancel }: ChildFormProps) {
    const [name, setName] = useState(initial?.name ?? '');
    const [age, setAge] = useState(initial?.age?.toString() ?? '');
    const [goals, setGoals] = useState<string[]>(
        initial?.goals.map((g) => g.text) ?? ['', '', '']
    );

    const canSave =
        name.trim().length > 0 &&
        goals.filter((g) => g.trim().length > 0).length >= 1;

    const handleAddGoal = () => {
        if (goals.length < 5) setGoals([...goals, '']);
    };

    const handleRemoveGoal = (index: number) => {
        if (goals.length > 1) setGoals(goals.filter((_, i) => i !== index));
    };

    const handleGoalChange = (index: number, value: string) => {
        const updated = [...goals];
        updated[index] = value;
        setGoals(updated);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!canSave) return;
        const trimmedGoals = goals.filter((g) => g.trim().length > 0);
        const parsedAge = age.trim() ? parseInt(age, 10) : undefined;
        onSave(name.trim(), parsedAge && !isNaN(parsedAge) ? parsedAge : undefined, trimmedGoals);
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="bg-[var(--color-surface)] border border-[var(--color-border)]
        rounded-[var(--radius)] p-4 shadow-sm"
        >
            <h3 className="font-headline text-base font-semibold text-[var(--color-text)] mb-4">
                {initial ? 'Edit Child' : 'Add Child'}
            </h3>

            {/* Name */}
            <div className="mb-3">
                <label htmlFor="child-name" className="block text-xs font-medium text-[var(--color-text-muted)] mb-1">
                    Name <span className="text-[var(--color-danger)]">*</span>
                </label>
                <input
                    id="child-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Child's name"
                    className="w-full px-3 py-2 rounded-lg text-sm
            bg-[var(--color-bg)] border border-[var(--color-border)]
            text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] placeholder:opacity-50
            focus:border-[var(--color-primary)] focus:outline-none
            focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                    autoFocus
                />
            </div>

            {/* Age */}
            <div className="mb-4">
                <label htmlFor="child-age" className="block text-xs font-medium text-[var(--color-text-muted)] mb-1">
                    Age <span className="text-[var(--color-text-muted)] opacity-50">(optional)</span>
                </label>
                <input
                    id="child-age"
                    type="number"
                    min={1}
                    max={25}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g. 7"
                    className="w-24 px-3 py-2 rounded-lg text-sm font-mono
            bg-[var(--color-bg)] border border-[var(--color-border)]
            text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] placeholder:opacity-50
            focus:border-[var(--color-primary)] focus:outline-none
            focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                />
            </div>

            {/* Goals */}
            <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[var(--color-text-muted)]">
                        Goals <span className="text-[var(--color-danger)]">*</span>
                        <span className="opacity-50 ml-1">(1–5)</span>
                    </span>
                    {goals.length < 5 && (
                        <button
                            type="button"
                            onClick={handleAddGoal}
                            className="text-xs text-[var(--color-primary)] font-medium
                hover:underline focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                        >
                            + Add goal
                        </button>
                    )}
                </div>

                <div className="space-y-2">
                    {goals.map((goal, index) => (
                        <div key={index} className="flex items-center gap-2">
                            <input
                                type="text"
                                value={goal}
                                onChange={(e) => handleGoalChange(index, e.target.value)}
                                placeholder={`Goal ${index + 1}`}
                                aria-label={`Goal ${index + 1}`}
                                className="flex-1 px-3 py-2 rounded-lg text-sm
                  bg-[var(--color-bg)] border border-[var(--color-border)]
                  text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] placeholder:opacity-50
                  focus:border-[var(--color-primary)] focus:outline-none
                  focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                            />
                            {goals.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => handleRemoveGoal(index)}
                                    className="p-1 rounded text-[var(--color-text-muted)]
                    hover:text-[var(--color-danger)] transition-colors
                    focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                                    aria-label={`Remove goal ${index + 1}`}
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 justify-end">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-3.5 py-2 rounded-lg text-sm font-medium
            text-[var(--color-text-muted)] hover:bg-[var(--color-border)]
            transition-colors
            focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={!canSave}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-white
            bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)]
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-colors
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
                >
                    {initial ? 'Save Changes' : 'Add Child'}
                </button>
            </div>
        </form>
    );
}
