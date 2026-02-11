/**
 * Booking hours validation (mirrors backend)
 * Mon-Fri: 8 AM - 8 PM
 * Sat-Sun: 8 AM - 12 PM
 */

export function isOutsideHours(datetime) {
  if (!datetime) return { outside: false };
  const d = new Date(datetime);
  const hour = d.getHours();
  const day = d.getDay(); // 0=Sun, 6=Sat

  if (hour < 8) return { outside: true, reason: 'Hospital opens at 8 AM' };
  if (day === 0 || day === 6) {
    if (hour >= 12) return { outside: true, reason: 'Weekend hours: 8 AM – 12 PM only', isWeekendAfternoon: true };
  } else {
    if (hour >= 20) return { outside: true, reason: 'Weekday hours: 8 AM – 8 PM' };
  }
  return { outside: false };
}

export function isWeekendAfternoon(datetime) {
  const r = isOutsideHours(datetime);
  return r.outside && r.isWeekendAfternoon;
}

export function getBookingHoursHint() {
  return 'Mon–Fri: 8 AM–8 PM | Sat–Sun: 8 AM–12 PM';
}

export const AMBULANCE_NUMBER = '100';
