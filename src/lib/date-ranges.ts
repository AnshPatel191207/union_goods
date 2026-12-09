export interface RevenueDateRanges {
  now: Date;
  todayStart: Date;
  yesterdayStart: Date;
  thisWeekStart: Date;
  lastWeekStart: Date;
  lastWeekEnd: Date;
}

/**
 * Computes consistent date boundaries for revenue reporting in server local time.
 * Week starts on Monday at 00:00:00.000.
 */
export function getRevenueDateRanges(referenceDate: Date = new Date()): RevenueDateRanges {
  const now = new Date(referenceDate);

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  // JS getDay(): 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const dayOfWeek = todayStart.getDay();
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  const thisWeekStart = new Date(todayStart);
  thisWeekStart.setDate(thisWeekStart.getDate() - daysSinceMonday);

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  const lastWeekEnd = new Date(thisWeekStart);

  return {
    now,
    todayStart,
    yesterdayStart,
    thisWeekStart,
    lastWeekStart,
    lastWeekEnd,
  };
}
