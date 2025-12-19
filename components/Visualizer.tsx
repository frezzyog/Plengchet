
import React, { useEffect, useRef } from 'react';

export const Visualizer: React.FC<{ isActive: boolean; color?: string }> = ({ isActive, color = '#8b5cf6' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const bars = 32;
    const barWidth = canvas.width / bars;
    const heights = Array(bars).fill(10);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      for (let i = 0; i < bars; i++) {
        if (isActive) {
          // Simulate audio bars
          const target = Math.random() * canvas.height * 0.8 + 10;
          heights[i] += (target - heights[i]) * 0.2;
        } else {
          heights[i] += (5 - heights[i]) * 0.1;
        }

        ctx.fillStyle = color;
        ctx.globalAlpha = 0.6;
        const x = i * barWidth;
        const h = heights[i];
        const y = canvas.height - h;
        
        ctx.fillRect(x + 1, y, barWidth - 2, h);
      }
      
      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [isActive, color]);

  return <canvas ref={canvasRef} className="w-full h-24 rounded-lg" width={400} height={100} />;
};
