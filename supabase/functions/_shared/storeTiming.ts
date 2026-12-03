export const recoveryMinutes = (config: any) => Math.max(1, Math.min(10080, Number(config?.recovery_minutes) || 5));
export const recoveryDueAt = (activity: string, config: any) => new Date(Date.parse(activity) + recoveryMinutes(config) * 60000).toISOString();
export function commercialWindow(config: any, date = new Date()) {
  const hour = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hourCycle: 'h23' }).format(date));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' }).format(date));
  const start = Math.max(0, Math.min(23, Number(config.start_hour ?? 9)));
  const end = Math.max(0, Math.min(23, Number(config.end_hour ?? 18)));
  const days = Array.isArray(config.weekdays) ? config.weekdays : [1, 2, 3, 4, 5];
  return days.includes(day) && (start < end ? hour >= start && hour < end : hour >= start || hour < end);
}
// Calculate a deadline locally; never poll the database to wait for a send window.
export function nextCommercialWindow(config: any, from = new Date()): string | null {
  if (commercialWindow(config, from)) return from.toISOString();
  const firstHour = Math.floor(from.getTime() / 3600000) * 3600000 + 3600000;
  for (let h = 0; h < 8 * 24; h++) {
    const at = new Date(firstHour + h * 3600000);
    if (commercialWindow(config, at)) return at.toISOString();
  }
  return null;
}