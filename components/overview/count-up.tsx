"use client";

import { useEffect, useState } from "react";
import { priceFormatter } from "@/lib/utils";

interface CountUpProps {
  value: number;
  format?: "currency" | "integer";
  duration?: number;
  className?: string;
}

const formatValue = (value: number, format: "currency" | "integer") =>
  format === "currency" ? priceFormatter.format(value) : Math.round(value).toLocaleString("en-US");

/** Counts up from zero once on load. Screen readers get the final value straight away. */
export const CountUp = ({ value, format = "integer", duration = 1400, className }: CountUpProps) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || value === 0) {
      setCurrent(value);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min((now - start) / duration, 1);
      setCurrent(value * (1 - Math.pow(1 - k, 4)));
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return (
    <>
      <span className="sr-only">{formatValue(value, format)}</span>
      <span aria-hidden="true" className={className}>
        {formatValue(current, format)}
      </span>
    </>
  );
};
