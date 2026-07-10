import { useEffect, useRef } from 'react';

export function ParticleBackground({ fullPage = false }: { fullPage?: boolean }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;

        let width = window.innerWidth;
        // Limit height strictly to hero section area unless fullPage is true
        let height = fullPage ? window.innerHeight : Math.min(window.innerHeight, 750);
        canvas.width = width;
        canvas.height = height;

        const maxLeaves = 40;
        const leaves: Leaf[] = [];

        class Leaf {
            x: number;
            y: number;
            size: number;
            vx: number;
            vy: number;
            rotation: number;
            rotationSpeed: number;
            color: string;
            swayPhase: number;
            swaySpeed: number;
            swayAmount: number;

            constructor() {
                this.x = Math.random() * width;
                // Start slightly above the top or anywhere on screen initially
                this.y = Math.random() * height - 100;
                this.size = Math.random() * 8 + 6; // varying sizes

                // Very gentle falling/floating speeds
                this.vy = Math.random() * 0.4 + 0.2;
                this.vx = 0;

                this.rotation = Math.random() * Math.PI * 2;
                this.rotationSpeed = (Math.random() - 0.5) * 0.02;

                this.swayPhase = Math.random() * Math.PI * 2;
                this.swaySpeed = Math.random() * 0.01 + 0.01;
                this.swayAmount = Math.random() * 1.5 + 0.5;

                // Subtle emerald, mint, and sage greens to match Kramik theme
                const colors = ['#10b981', '#34d399', '#059669', '#6ee7b7', '#a7f3d0'];
                this.color = colors[Math.floor(Math.random() * colors.length)];
            }

            draw() {
                if (!ctx) return;
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.rotation);

                ctx.fillStyle = this.color;
                ctx.beginPath();

                // Draw a cute, organic leaf shape
                ctx.moveTo(0, -this.size);
                // Right side of the leaf
                ctx.bezierCurveTo(this.size, -this.size / 2, this.size, this.size / 2, 0, this.size);
                // Left side of the leaf
                ctx.bezierCurveTo(-this.size, this.size / 2, -this.size, -this.size / 2, 0, -this.size);

                ctx.fill();

                // Draw subtle center vein
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(0, -this.size * 0.9);
                ctx.lineTo(0, this.size * 0.8);
                ctx.stroke();

                ctx.restore();
            }

            update() {
                // Swaying motion using sine wave
                this.swayPhase += this.swaySpeed;
                this.vx = Math.sin(this.swayPhase) * this.swayAmount;

                this.x += this.vx;
                this.y += this.vy;
                this.rotation += this.rotationSpeed;

                // Infinite loop: if leaf falls off the bottom or drifts off sides, reset it
                if (this.y > height + this.size + 20) {
                    this.y = -this.size - 20;
                    this.x = Math.random() * width;
                }
                if (this.x > width + this.size + 20) {
                    this.x = -this.size - 20;
                } else if (this.x < -this.size - 20) {
                    this.x = width + this.size + 20;
                }
            }
        }

        const createLeaves = () => {
            leaves.length = 0;
            for (let i = 0; i < maxLeaves; i++) {
                leaves.push(new Leaf());
            }
        };

        const render = () => {
            if (!ctx) return;
            ctx.clearRect(0, 0, width, height);

            // Soft opacity across all leaves so they stay in background
            ctx.globalAlpha = 0.4;

            for (let i = 0; i < leaves.length; i++) {
                leaves[i].update();
                leaves[i].draw();
            }

            ctx.globalAlpha = 1.0;
            animationFrameId = requestAnimationFrame(render);
        };

        const handleResize = () => {
            width = window.innerWidth;
            height = fullPage ? window.innerHeight : Math.min(window.innerHeight, 750);
            canvas.width = width;
            canvas.height = height;
            createLeaves();
        };

        window.addEventListener('resize', handleResize);
        createLeaves();
        render();

        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className={fullPage ? "fixed top-0 left-0 w-full h-full pointer-events-none -z-10" : "absolute top-0 left-0 w-full h-[750px] pointer-events-none -z-10"}
        />
    );
}
