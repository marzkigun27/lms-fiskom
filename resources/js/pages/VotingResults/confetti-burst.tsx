import React, { useEffect, useRef } from 'react';

interface ConfettiBurstProps {
    colors: string[];
    active: boolean;
    reducedMotion: boolean;
}

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    rotation: number;
    rotationSpeed: number;
    shape: 'rect' | 'circle' | 'diamond';
    opacity: number;
}

export function ConfettiBurst({
    colors,
    active,
    reducedMotion,
}: ConfettiBurstProps): React.JSX.Element | null {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        if (!active || reducedMotion) {
            return;
        }

        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }

        const width = window.innerWidth;
        const height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;

        const palette =
            colors.length > 0
                ? colors
                : ['#FFE156', '#7BF1A8', '#FF85B3', '#5CE1E6'];
        const shapes: Array<Particle['shape']> = ['rect', 'circle', 'diamond'];
        const count = Math.min(95, Math.max(55, Math.floor(width / 18)));

        const particles: Particle[] = Array.from(
            { length: count },
            (_, idx) => {
                const fromLeft = idx % 2 === 0;
                const originX = fromLeft ? width * 0.18 : width * 0.82;
                const originY = height * 0.45;
                const spreadAngle = fromLeft
                    ? -Math.PI / 2 + (Math.random() * 0.9 - 0.15)
                    : -Math.PI / 2 - (Math.random() * 0.9 - 0.15);
                const speed = 7 + Math.random() * 11;

                return {
                    x: originX + (Math.random() - 0.5) * 80,
                    y: originY + (Math.random() - 0.5) * 50,
                    vx: Math.cos(spreadAngle) * speed,
                    vy: Math.sin(spreadAngle) * speed - 2,
                    size: 7 + Math.random() * 7,
                    color: palette[idx % palette.length],
                    rotation: Math.random() * Math.PI * 2,
                    rotationSpeed: (Math.random() - 0.5) * 0.22,
                    shape: shapes[idx % shapes.length],
                    opacity: 1,
                };
            },
        );

        let frameId = 0;
        let elapsedFrames = 0;
        const maxFrames = 175;

        const render = () => {
            elapsedFrames += 1;
            ctx.clearRect(0, 0, width, height);

            let aliveCount = 0;

            for (const p of particles) {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.26;
                p.vx *= 0.985;
                p.rotation += p.rotationSpeed;

                if (elapsedFrames > maxFrames * 0.65) {
                    p.opacity = Math.max(
                        0,
                        1 -
                            (elapsedFrames - maxFrames * 0.65) /
                                (maxFrames * 0.35),
                    );
                }

                if (p.opacity <= 0 || p.y > height + 40) {
                    continue;
                }

                aliveCount += 1;

                ctx.save();
                ctx.globalAlpha = p.opacity;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                ctx.fillStyle = p.color;
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 1.5;

                if (p.shape === 'circle') {
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                } else if (p.shape === 'diamond') {
                    const half = p.size * 0.6;
                    ctx.beginPath();
                    ctx.moveTo(0, -half);
                    ctx.lineTo(half, 0);
                    ctx.lineTo(0, half);
                    ctx.lineTo(-half, 0);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                } else {
                    ctx.fillRect(
                        -p.size * 0.6,
                        -p.size * 0.35,
                        p.size * 1.2,
                        p.size * 0.7,
                    );
                    ctx.strokeRect(
                        -p.size * 0.6,
                        -p.size * 0.35,
                        p.size * 1.2,
                        p.size * 0.7,
                    );
                }

                ctx.restore();
            }

            if (aliveCount > 0 && elapsedFrames < maxFrames) {
                frameId = window.requestAnimationFrame(render);
            } else {
                ctx.clearRect(0, 0, width, height);
            }
        };

        frameId = window.requestAnimationFrame(render);

        return () => {
            window.cancelAnimationFrame(frameId);
        };
    }, [active, colors, reducedMotion]);

    if (!active || reducedMotion) {
        return null;
    }

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-40 h-full w-full"
        />
    );
}
