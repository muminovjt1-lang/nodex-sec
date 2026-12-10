"use client";

import React, { useEffect, useRef } from "react";

interface Bird {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  wingAngle: number;
  wingSpeed: number;
  maxSpeed: number;
}

export default function BirdFlockCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove);

    // Qushlar soni 75 taga ko'paytirildi
    const birdCount = 75;
    const birds: Bird[] = Array.from({ length: birdCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 2.5,
      vy: (Math.random() - 0.5) * 2.5,
      size: Math.random() * 4.5 + 5.5,
      wingAngle: Math.random() * Math.PI * 2,
      wingSpeed: 0.1 + Math.random() * 0.05,
      maxSpeed: 3.5,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Matrix Grid background
      ctx.strokeStyle = "rgba(16, 185, 129, 0.035)";
      ctx.lineWidth = 1;
      const gridSize = 45;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Qushlar fizikasi va Cursor repulsiyasi
      birds.forEach((b) => {
        const dx = b.x - mouseRef.current.x;
        const dy = b.y - mouseRef.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 0 && dist < 180) {
          const force = (180 - dist) / 180;
          b.vx += (dx / dist) * force * 1.3;
          b.vy += (dy / dist) * force * 1.3;
        }

        const speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
        if (speed > b.maxSpeed) {
          b.vx = (b.vx / speed) * b.maxSpeed;
          b.vy = (b.vy / speed) * b.maxSpeed;
        }

        b.vx *= 0.98;
        b.vy *= 0.98;
        b.x += b.vx + 0.7;
        b.y += b.vy;

        b.wingAngle += b.wingSpeed;

        if (b.x > width + 25) b.x = -25;
        if (b.x < -25) b.x = width + 25;
        if (b.y > height + 25) b.y = -25;
        if (b.y < -25) b.y = height + 25;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(Math.atan2(b.vy, b.vx + 0.7));

        const wingY = Math.sin(b.wingAngle) * (b.size * 0.75);

        ctx.beginPath();
        ctx.moveTo(-b.size, 0);
        ctx.quadraticCurveTo(0, -wingY - b.size * 0.4, b.size, 0);
        ctx.quadraticCurveTo(0, wingY + b.size * 0.2, -b.size, 0);

        ctx.fillStyle = dist < 180 ? "rgba(16, 185, 129, 0.9)" : "rgba(255, 255, 255, 0.28)";
        ctx.fill();
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas aria-hidden="true" data-testid="flock-background" ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
}