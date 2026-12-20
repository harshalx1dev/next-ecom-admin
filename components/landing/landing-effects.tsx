"use client";

import { useEffect } from "react";

/**
 * Progressive enhancement for the landing page. Renders nothing.
 * - Scroll reveal: elements marked data-reveal that start below the fold are hidden,
 *   then shown once as they enter the viewport. Without JavaScript nothing is hidden.
 * - Hero screenshot: writes --p (0 to 1) on .lp-hero-shot while scrolling.
 * Both are skipped under prefers-reduced-motion.
 */
export function LandingEffects() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Scroll reveal
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).classList.remove("lp-hide");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    for (const el of targets) {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
        el.classList.add("lp-hide");
        observer.observe(el);
      }
    }

    // Hero screenshot flattens as you scroll
    const shot = document.querySelector<HTMLElement>(".lp-hero-shot");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!shot) return;
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.5)));
      shot.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
