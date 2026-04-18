'use client';

import { useEffect, useState } from 'react';

export function Countdown({
  endsAt,
  onExpire,
}: {
  endsAt: number; // epoch ms
  onExpire?: () => void;
}) {
  const [remaining, setRemaining] = useState(() => Math.max(0, endsAt - Date.now()));

  useEffect(() => {
    const id = setInterval(() => {
      const left = Math.max(0, endsAt - Date.now());
      setRemaining(left);
      if (left === 0) {
        clearInterval(id);
        onExpire?.();
      }
    }, 200);
    return () => clearInterval(id);
  }, [endsAt, onExpire]);

  const seconds = Math.ceil(remaining / 1000);
  const mm = Math.floor(seconds / 60);
  const ss = seconds % 60;
  const urgent = seconds <= 15;

  return (
    <div
      className={`font-mono text-2xl tabular-nums ${
        urgent ? 'text-bad' : 'text-ink'
      }`}
    >
      {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
    </div>
  );
}
