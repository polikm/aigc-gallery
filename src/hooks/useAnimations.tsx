import { useEffect, useState, useRef } from 'react';

export function useCountUp(target: number, duration = 1500, start = false) {
  const [value, setValue] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!start) {
      setValue(0);
      return;
    }
    startTimeRef.current = null;

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(easeOut * target));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration, start]);

  return value;
}

export function useFadeInUp(delay = 0, start = false) {
  const [style, setStyle] = useState<React.CSSProperties>({
    opacity: 0,
    transform: 'translateY(20px)',
    transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
  });

  useEffect(() => {
    if (!start) {
      setStyle({
        opacity: 0,
        transform: 'translateY(20px)',
        transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
      });
      return;
    }
    const timer = setTimeout(() => {
      setStyle({
        opacity: 1,
        transform: 'translateY(0)',
        transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
      });
    }, delay);
    return () => clearTimeout(timer);
  }, [delay, start]);

  return style;
}

export function StatItem({ num, label, animated }: { num: number; label: string; animated: boolean }) {
  const displayNum = useCountUp(num, 1500, animated);
  return (
    <div className="text-center">
      <div
        className="text-3xl font-semibold leading-none"
        style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}
      >
        {displayNum}
      </div>
      <div
        className="text-xs mt-1 uppercase tracking-widest"
        style={{ color: 'var(--text-tertiary)' }}
      >
        {label}
      </div>
    </div>
  );
}
