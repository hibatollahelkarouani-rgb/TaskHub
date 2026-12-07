import { useEffect, useState } from 'react';

export default function Typewriter({ text, className = '', speed = 50, onDone }) {
  const [shown, setShown] = useState('');

  useEffect(() => {
    setShown('');
    if (!text) return undefined;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(id);
        onDone?.();
      }
    }, speed);
    return () => clearInterval(id);
  }, [text, speed, onDone]);

  const done = shown.length >= (text?.length || 0);

  return (
    <span className={className}>
      {shown}
      {!done && (
        <span className="ml-0.5 inline-block h-[0.85em] w-[2px] translate-y-[0.06em] animate-pulse bg-indigo-500" />
      )}
    </span>
  );
}