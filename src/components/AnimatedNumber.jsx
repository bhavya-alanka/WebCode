import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

export default function AnimatedNumber({
  value,
  formatter = (val) => String(Math.round(val)),
  duration = 0.32,
  className = '',
}) {
  const shouldReduceMotion = useReducedMotion();
  const target = Number.isFinite(Number(value)) ? Number(value) : 0;
  const previousRef = useRef(target);
  const [displayValue, setDisplayValue] = useState(target);

  useEffect(() => {
    const startValue = previousRef.current;
    if (shouldReduceMotion || startValue === target) {
      previousRef.current = target;
      setDisplayValue(target);
      return undefined;
    }

    const isWholeTarget = Number.isInteger(target) && Number.isInteger(startValue);
    const controls = animate(startValue, target, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(isWholeTarget ? Math.round(latest) : Math.round(latest * 100) / 100);
      },
      onComplete: () => {
        previousRef.current = target;
        setDisplayValue(target);
      },
    });

    return () => {
      previousRef.current = target;
      controls.stop();
    };
  }, [target, duration, shouldReduceMotion]);

  return <span className={className}>{formatter(displayValue)}</span>;
}
