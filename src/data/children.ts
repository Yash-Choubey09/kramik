import type { Child } from '@/types';

export const seedChildren: Child[] = [
    {
        id: 'child-aarav',
        name: 'Aarav',
        age: 7,
        goals: [
            { id: 'goal-aarav-1', text: 'Maintains eye contact during greeting' },
            { id: 'goal-aarav-2', text: 'Sits through a 10-minute activity' },
            { id: 'goal-aarav-3', text: 'Uses 2-word phrases to request items' },
        ],
    },
    {
        id: 'child-meher',
        name: 'Meher',
        age: 9,
        goals: [
            { id: 'goal-meher-1', text: 'Matches colors independently' },
            { id: 'goal-meher-2', text: 'Follows a 2-step instruction' },
            { id: 'goal-meher-3', text: 'Tolerates loud sounds during assembly' },
        ],
    },
    {
        id: 'child-ishaan',
        name: 'Ishaan',
        age: 6,
        goals: [
            { id: 'goal-ishaan-1', text: 'Points to desired object instead of crying' },
            { id: 'goal-ishaan-2', text: 'Imitates a peer\'s action' },
            { id: 'goal-ishaan-3', text: 'Transitions between activities without distress' },
        ],
    },
];
