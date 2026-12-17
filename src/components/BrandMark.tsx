export function BrandMark({ className = '' }: { className?: string }) {
    return (
        <span className={`brand-mark ${className}`} aria-hidden="true">
            <svg viewBox="0 0 36 36" width="32" height="32" fill="none">
                <circle cx="18" cy="18" r="6.5" fill="#F2C14E" />
                <ellipse
                    cx="18"
                    cy="18"
                    rx="15"
                    ry="6.5"
                    transform="rotate(-22 18 18)"
                    stroke="#3B5B92"
                    strokeWidth="2.2"
                />
                <circle cx="30" cy="13" r="3" fill="#E26D5A" />
                <circle cx="7" cy="24" r="2.5" fill="#5FA8A0" />
            </svg>
        </span>
    );
}
