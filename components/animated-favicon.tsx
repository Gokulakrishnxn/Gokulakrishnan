"use client";

import { useEffect } from "react";
import { GK_G_CENTER, GK_PATHS, GK_VIEWBOX, gkFrame } from "@/lib/gk-mark";

const SIZE = 64;
const FPS = 24;

// Browsers don't animate SVG favicons, so redraw the GK mark on a canvas and swap the
// tab icon each frame while it moves; it idles on a still frame the rest of the loop.
export function AnimatedFavicon() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const paths = {
      g: new Path2D(GK_PATHS.g),
      arm: new Path2D(GK_PATHS.arm),
      leg: new Path2D(GK_PATHS.leg),
    };
    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    const scale = (SIZE * 0.92) / GK_VIEWBOX.w;
    const offsetY = (SIZE - GK_VIEWBOX.h * scale) / 2;
    const offsetX = (SIZE - GK_VIEWBOX.w * scale) / 2;

    // Our own icon link goes last, and every other icon link (Next's static SVG) gets the
    // same frames, since some browsers prefer an SVG icon and would otherwise never update.
    let link = document.querySelector<HTMLLinkElement>("link#gk-favicon");
    if (!link) {
      link = document.createElement("link");
      link.id = "gk-favicon";
      link.rel = "icon";
      document.head.appendChild(link);
    }
    const setIcon = (href: string) => {
      document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((el) => {
        el.dataset.gk = "";
        el.type = "image/png";
        el.removeAttribute("sizes");
        el.href = href;
      });
    };

    const start = performance.now();
    let wasMoving = true;
    let current = "";

    const draw = () => {
      const frame = gkFrame(performance.now() - start);
      if (!frame.moving && !wasMoving) {
        // navigation can bring back Next's static icon link; point it at the current frame
        const stale = document.querySelector<HTMLLinkElement>('link[rel~="icon"]:not([data-gk])');
        if (stale && current) setIcon(current);
        return;
      }
      wasMoving = frame.moving;

      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);
      ctx.translate(-GK_VIEWBOX.x, -GK_VIEWBOX.y);
      ctx.fillStyle = dark.matches ? "#ececec" : "#111111";

      ctx.save();
      ctx.translate(GK_G_CENTER.x, GK_G_CENTER.y);
      ctx.rotate((frame.rotate * Math.PI) / 180);
      ctx.translate(-GK_G_CENTER.x, -GK_G_CENTER.y);
      ctx.fill(paths.g);
      ctx.restore();

      ctx.save();
      ctx.translate(frame.arm.x, frame.arm.y);
      ctx.fill(paths.arm);
      ctx.restore();

      ctx.save();
      ctx.translate(frame.leg.x, frame.leg.y);
      ctx.fill(paths.leg);
      ctx.restore();

      ctx.restore();
      current = canvas.toDataURL("image/png");
      setIcon(current);
    };

    draw();
    const id = window.setInterval(draw, 1000 / FPS);
    return () => window.clearInterval(id);
  }, []);

  return null;
}
