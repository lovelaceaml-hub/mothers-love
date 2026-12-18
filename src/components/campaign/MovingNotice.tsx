'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { NEW_ADDRESS, movingDay, showsNotice } from './moving-notice';

export function MovingNotice() {
  const pathname = usePathname() ?? '/';
  const day = movingDay(process.env.NEXT_PUBLIC_ML_MOVING_DATE);
  const shown = !!day && showsNotice(pathname);
  const ref = useRef<HTMLElement>(null);
  // Full-height pages (the phone home) leave room for the notice through --ml-notice-h.
  useEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!shown || !el) { root.style.removeProperty('--ml-notice-h'); return; }
    const set = () => root.style.setProperty('--ml-notice-h', `${el.offsetHeight}px`);
    set();
    const observer = new ResizeObserver(set);
    observer.observe(el);
    return () => { observer.disconnect(); root.style.removeProperty('--ml-notice-h'); };
  }, [shown]);
  if (!shown) return null;
  return (
    <aside ref={ref} className="moving-notice" role="note">
      Mother&apos;s Love is moving to <a href={NEW_ADDRESS}>lvz.app/mothers-love</a> on {day}. Anything you send here before then moves with it.
    </aside>
  );
}
