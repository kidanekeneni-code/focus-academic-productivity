import React, { useEffect, useRef } from 'react';

interface OrbCanvas3DProps {
  isRunning: boolean;
  isPaused: boolean;
  isOnBreak: boolean;
  progress: number; // 0 to 1
  reducedMotion: boolean;
}

export const OrbCanvas3D: React.FC<OrbCanvas3DProps> = ({
  isRunning,
  isPaused,
  isOnBreak,
  progress,
  reducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const rotationRef = useRef<number>(0);
  const tiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = window.devicePixelRatio || 1;
    const resize = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    };
    resize();
    window.addEventListener('resize', resize);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      tiltRef.current = { x: Math.max(-1, Math.min(1, dx)), y: Math.max(-1, Math.min(1, dy)) };
    };
    window.addEventListener('mousemove', handleMouseMove);

    const render = () => {
      if (!canvas || !ctx) return;
      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.38;

      ctx.clearRect(0, 0, width, height);

      // Advance rotation slowly if running and not reduced motion
      if (!reducedMotion && isRunning && !isPaused) {
        rotationRef.current += 0.015;
      }

      const rot = rotationRef.current;
      const tiltX = tiltRef.current.x * (reducedMotion ? 0 : 25);
      const tiltY = tiltRef.current.y * (reducedMotion ? 0 : 25);

      // Outer ambient glow ring
      const glowGrad = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius * 1.35);
      if (isOnBreak) {
        glowGrad.addColorStop(0, 'rgba(180, 192, 213, 0.25)'); // Movie Magic
        glowGrad.addColorStop(1, 'rgba(16, 22, 26, 0)');
      } else if (isPaused) {
        glowGrad.addColorStop(0, 'rgba(86, 102, 128, 0.2)'); // Dana
        glowGrad.addColorStop(1, 'rgba(16, 22, 26, 0)');
      } else {
        glowGrad.addColorStop(0, 'rgba(142, 156, 183, 0.32)'); // Periwinkle Blossom
        glowGrad.addColorStop(1, 'rgba(16, 22, 26, 0)');
      }
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // 3D Glass Sphere Body
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      // Sphere base gradient (Black Is Back into Dana & Periwinkle)
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.35 + tiltX,
        cy - radius * 0.35 + tiltY,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      if (isOnBreak) {
        sphereGrad.addColorStop(0, '#DAE1EE'); // Timid Blue highlight
        sphereGrad.addColorStop(0.4, '#B4C0D5'); // Movie Magic
        sphereGrad.addColorStop(0.85, '#566680'); // Dana
        sphereGrad.addColorStop(1, '#10161A'); // Black Is Back
      } else if (isPaused) {
        sphereGrad.addColorStop(0, '#B4C0D5');
        sphereGrad.addColorStop(0.4, '#566680');
        sphereGrad.addColorStop(1, '#10161A');
      } else {
        sphereGrad.addColorStop(0, '#DAE1EE'); // Timid Blue
        sphereGrad.addColorStop(0.3, '#8E9CB7'); // Periwinkle Blossom
        sphereGrad.addColorStop(0.75, '#566680'); // Dana
        sphereGrad.addColorStop(1, '#10161A'); // Black Is Back
      }
      ctx.fillStyle = sphereGrad;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      // Layered internal translucent rotating geometric rings for 3D depth
      const ringCount = 3;
      for (let i = 0; i < ringCount; i++) {
        const ringAngle = rot + (i * Math.PI) / ringCount;
        const scaleX = Math.cos(ringAngle);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scaleX, 1);
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 0.75, radius * 0.75, (i * Math.PI) / 6, 0, Math.PI * 2);
        ctx.strokeStyle = isOnBreak
          ? 'rgba(180, 192, 213, 0.45)'
          : isPaused
          ? 'rgba(86, 102, 128, 0.3)'
          : 'rgba(218, 225, 238, 0.45)';
        ctx.lineWidth = 1.5 * dpr;
        ctx.stroke();
        ctx.restore();
      }

      // Specular highlight spot (Glass refraction reflection)
      const specGrad = ctx.createRadialGradient(
        cx - radius * 0.45 + tiltX,
        cy - radius * 0.45 + tiltY,
        0,
        cx - radius * 0.45 + tiltX,
        cy - radius * 0.45 + tiltY,
        radius * 0.5
      );
      specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
      specGrad.addColorStop(0.4, 'rgba(218, 225, 238, 0.3)');
      specGrad.addColorStop(1, 'rgba(218, 225, 238, 0)');
      ctx.fillStyle = specGrad;
      ctx.beginPath();
      ctx.arc(cx - radius * 0.45 + tiltX, cy - radius * 0.45 + tiltY, radius * 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Rim light at bottom right
      const rimGrad = ctx.createRadialGradient(
        cx + radius * 0.6,
        cy + radius * 0.6,
        radius * 0.3,
        cx,
        cy,
        radius
      );
      rimGrad.addColorStop(0, 'rgba(142, 156, 183, 0.4)');
      rimGrad.addColorStop(1, 'rgba(16, 22, 26, 0)');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Outer Progress Arc Ring
      const progressRadius = radius * 1.16;
      ctx.beginPath();
      ctx.arc(cx, cy, progressRadius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(86, 102, 128, 0.25)'; // Dana subtle track
      ctx.lineWidth = 4 * dpr;
      ctx.stroke();

      if (progress > 0) {
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + Math.PI * 2 * Math.min(1, Math.max(0, progress));
        ctx.beginPath();
        ctx.arc(cx, cy, progressRadius, startAngle, endAngle);
        ctx.strokeStyle = isOnBreak ? '#B4C0D5' : '#8E9CB7'; // Periwinkle or Movie Magic
        ctx.lineWidth = 5 * dpr;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Tip glowing head dot
        const tipX = cx + Math.cos(endAngle) * progressRadius;
        const tipY = cy + Math.sin(endAngle) * progressRadius;
        ctx.beginPath();
        ctx.arc(tipX, tipY, 4 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = '#DAE1EE'; // Timid Blue
        ctx.fill();
      }

      if (!reducedMotion) {
        animFrameRef.current = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isRunning, isPaused, isOnBreak, progress, reducedMotion]);

  return (
    <div className="relative w-full max-w-[320px] aspect-square mx-auto flex items-center justify-center pointer-events-none">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};
