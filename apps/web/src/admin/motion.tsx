import { useEffect, useRef, useState } from 'react';

const DURATION = 900;
const stillMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Counts up to `value` on load, and on from the number on screen when it changes. Screen readers only get the final value. */
export function Count({ value, format }: { value: number; format: (n: number) => string }) {
  const [shown, setShown] = useState(() => (stillMotion() ? value : 0));
  const current = useRef(shown);
  useEffect(() => {
    const from = current.current;
    const show = (n: number) => { current.current = n; setShown(n); };
    if (from === value) return;
    if (stillMotion()) return show(value);
    let frame = 0;
    let start: number | undefined;
    const tick = (now: number) => {
      start ??= now;
      const t = Math.min((now - start) / DURATION, 1);
      show(t === 1 ? value : Math.round(from + (value - from) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <><span aria-hidden="true">{format(shown)}</span><span className="sr-only">{format(value)}</span></>;
}

/** Turns true once the element has scrolled into view, so a chart lower down doesn't animate unseen. */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setSeen(true);
      watcher.disconnect();
    }, { threshold: 0.3 });
    if (ref.current) watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, []);
  return [ref, seen] as const;
}
