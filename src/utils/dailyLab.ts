/**
 * Computes a deterministic calendar-day index (using local calendar date)
 * and selects one READY experiment to feature in "Lab of the Day", rotating daily.
 */
export function getCalendarDayNumber(date: Date = new Date()): number {
  const utcDayMs = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  return Math.floor(utcDayMs / 86_400_000);
}

export function selectDailyFeaturedExperiment<T>(
  readyExperiments: readonly T[],
  date: Date = new Date()
): T | null {
  if (readyExperiments.length === 0) return null;
  const dayNum = getCalendarDayNumber(date);
  const index =
    ((dayNum % readyExperiments.length) + readyExperiments.length) %
    readyExperiments.length;
  return readyExperiments[index];
}
