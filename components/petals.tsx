"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#8f2740", "#b0485f", "#701a2e", "#d08f8f", "#e2c391"];

/** Rose petals drifting down the whole page. Off for guests who prefer reduced motion. */
export function Petals() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const random = (min: number, max: number) => min + Math.random() * (max - min);
    let width = 0;
    let height = 0;
    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      width = element.clientWidth;
      height = element.clientHeight;
      element.width = width * ratio;
      element.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();

    const petals = Array.from({ length: width < 700 ? 16 : 30 }, () => {
      const depth = random(0.35, 1);
      return {
        x: random(0, 1),
        y: random(-0.1, 1.1),
        size: 6 + depth * depth * 13,
        depth,
        fall: random(18, 34) * depth,
        sway: random(14, 46),
        phase: random(0, 6.3),
        spin: random(-0.5, 0.5),
        flip: random(0.5, 1.3),
        color: COLORS[Math.floor(random(0, COLORS.length))],
      };
    });

    let frame = 0;
    let last = performance.now();
    const draw = (now: number) => {
      const seconds = Math.min((now - last) / 1000, 0.05);
      last = now;
      const time = now / 1000;
      context.clearRect(0, 0, width, height);
      for (const petal of petals) {
        petal.y += (petal.fall * seconds) / height;
        if (petal.y > 1.06) {
          petal.y = -0.06;
          petal.x = random(0, 1);
        }
        const s = petal.size;
        context.save();
        context.translate(
          petal.x * width + Math.sin(time * 0.5 + petal.phase) * petal.sway,
          petal.y * height,
        );
        context.rotate(petal.phase + time * petal.spin);
        // Squeezing one axis reads as the petal tumbling in the air.
        context.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(time * petal.flip + petal.phase)));
        context.globalAlpha = 0.3 + petal.depth * 0.55;
        context.fillStyle = petal.color;
        context.beginPath();
        context.moveTo(0, s);
        context.bezierCurveTo(-s * 1.1, s * 0.4, -s * 0.9, -s, -s * 0.12, -s * 0.82);
        context.quadraticCurveTo(0, -s * 0.62, s * 0.12, -s * 0.82);
        context.bezierCurveTo(s * 0.9, -s, s * 1.1, s * 0.4, 0, s);
        context.fill();
        context.restore();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-[5] h-lvh w-full" />;
}
