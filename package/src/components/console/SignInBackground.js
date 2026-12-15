import React, { useEffect, useRef } from "react";

import { CONSOLE_PRODUCTS } from "../../data/products";

// Slow animated background behind the Console sign-in card: small dots drift and
// link up with thin teal lines, with a few larger dots in the product colors.
// Drawn on a canvas, so it costs nothing to download. People who turn off motion
// in their device settings get a still frame.
const LINK_DISTANCE = 150;

const SignInBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return undefined;

    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const colors = CONSOLE_PRODUCTS.map((p) => p.color);
    let width = 0;
    let height = 0;
    let dots = [];
    let frame = 0;

    const makeDots = () => {
      // About one dot per 16,000 px², so phones get fewer.
      const count = Math.max(18, Math.min(70, Math.round((width * height) / 16000)));
      dots = Array.from({ length: count }, (_, i) => {
        const product = i < 8 ? colors[i % colors.length] : null;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          color: product,
          size: product ? 5 : 2 + Math.random() * 1.5,
        };
      });
    };

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      makeDots();
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < dots.length; i += 1) {
        for (let j = i + 1; j < dots.length; j += 1) {
          const d = Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y);
          if (d < LINK_DISTANCE) {
            ctx.strokeStyle = `rgba(12, 169, 197, ${(1 - d / LINK_DISTANCE) * 0.4})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(dots[i].x, dots[i].y);
            ctx.lineTo(dots[j].x, dots[j].y);
            ctx.stroke();
          }
        }
      }
      dots.forEach((dot) => {
        ctx.fillStyle = dot.color || "rgba(160, 210, 230, 0.55)";
        if (dot.color) {
          ctx.globalAlpha = 0.18;
          ctx.beginPath();
          ctx.arc(dot.x, dot.y, dot.size * 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.8;
        }
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });
    };

    const step = () => {
      dots.forEach((dot) => {
        dot.x = (dot.x + dot.vx + width) % width;
        dot.y = (dot.y + dot.vy + height) % height;
      });
      draw();
      frame = window.requestAnimationFrame(step);
    };

    resize();
    window.addEventListener("resize", resize);
    if (!still) frame = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="consoleLogin__bg" aria-hidden="true" />;
};

export default SignInBackground;
