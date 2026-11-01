export function formatTourTimeRange(time, duration) {
  if (!time) return "";

  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(time.trim());
  if (!match || !Number.isFinite(duration) || duration <= 0) return time;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return time;

  const endMinutes = Math.round(hours * 60 + minutes + duration);
  const endHours = String(Math.floor(endMinutes / 60) % 24).padStart(2, "0");
  const endMinute = String(endMinutes % 60).padStart(2, "0");
  const startTime = `${String(hours).padStart(2, "0")}:${match[2]}`;
  const nextDay = endMinutes >= 1440 ? " (+1 день)" : "";

  return `${startTime} - ${endHours}:${endMinute}${nextDay}`;
}
