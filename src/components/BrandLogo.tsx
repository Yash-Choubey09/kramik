export function BrandLogo({ className = '' }: { className?: string }) {
    return (
        <span className={`brand-logo ${className}`} aria-hidden="true">
            <img className="brand-logo__symbol" src="/branding/kramik-symbol.webp" alt="" />
            <img className="brand-logo__wordmark" src="/branding/kramik-wordmark.webp" alt="" />
        </span>
    );
}
