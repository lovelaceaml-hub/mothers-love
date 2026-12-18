'use client';
import { usePathname } from 'next/navigation';
import { NEW_ADDRESS, movingDay, showsNotice } from './moving-notice';

export function MovingNotice() {
  const pathname = usePathname() ?? '/';
  const day = movingDay(process.env.NEXT_PUBLIC_ML_MOVING_DATE);
  if (!day || !showsNotice(pathname)) return null;
  return (
    <aside className="moving-notice" role="note">
      Mother&apos;s Love is moving to <a href={NEW_ADDRESS}>lvz.app/mothers-love</a> on {day}. Anything you send here before then moves with it.
    </aside>
  );
}
