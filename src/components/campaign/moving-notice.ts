// The visitor warning before Mother's Love moves into lvz.app (lvz.app one app plan ml-p09).
// Shows nothing until NEXT_PUBLIC_ML_MOVING_DATE is set to a day (YYYY-MM-DD), so merging this changes nothing.
export const NEW_ADDRESS = 'https://lvz.app/mothers-love';

export function movingDay(value: string | undefined): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }).format(date);
}

/** The TV, its renderer and the retired world keep their full screen. */
export function showsNotice(pathname: string): boolean {
  return !/^\/(display|world|color-polish)(\/|$)/.test(pathname);
}
