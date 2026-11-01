function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + days);
  return formatLocalDate(date);
}

export function getInstagramWeekStart(today = new Date()) {
  const day = today.getDay();
  const daysFromMonday = day === 0 ? -1 : day - 1;
  return addDays(formatLocalDate(today), -daysFromMonday);
}
