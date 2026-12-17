export function KramikOrbitIcon({ size = 18 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="4" fill="#F2C14E" />
            <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-22 12 12)" stroke="#3B5B92" strokeWidth="1.8" />
            <circle cx="19.5" cy="8.5" r="2" fill="#E26D5A" />
            <circle cx="4.5" cy="15.5" r="1.8" fill="#5FA8A0" />
        </svg>
    );
}

export function KramikMilestoneIcon({ completed = true, size = 18 }: { completed?: boolean; size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill={completed ? '#2F6E67' : '#F3E3C3'} stroke={completed ? '#2F6E67' : '#3B5B92'} strokeWidth="1.8" />
            {completed ? (
                <path d="M8 12.2L10.8 15L16.2 9.2" stroke="#FBF4E6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
                <circle cx="12" cy="12" r="3" fill="#E26D5A" />
            )}
        </svg>
    );
}

export function KramikQuantumNodeIcon({ size = 18 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="3.2" fill="#3B5B92" />
            <circle cx="5" cy="7" r="2.2" fill="#E26D5A" />
            <circle cx="19" cy="7" r="2.2" fill="#5FA8A0" />
            <circle cx="12" cy="20" r="2.2" fill="#F2C14E" />
            <path d="M6.8 8.2L10 10.6M17.2 8.2L14 10.6M12 15.2V17.8" stroke="#2A2622" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}
