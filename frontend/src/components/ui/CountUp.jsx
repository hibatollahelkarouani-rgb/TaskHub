import { useEffect, useState } from 'react';

export default function CountUp({ value = 0, duration = 900 }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    const end = Number(value) || 0;
    const start = performance.now();

    let frame;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - p) ** 3;
      setN(Math.round(end * eased));
      if (p < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return <span>{n}</span>;
}