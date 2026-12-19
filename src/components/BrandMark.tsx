export function BrandMark({ className = '' }: { className?: string }) {
    return (
        <span className={`brand-mark ${className}`} aria-hidden="true">
            <img src="/branding/kramik-symbol.webp" alt="" />
        </span>
    );
}
