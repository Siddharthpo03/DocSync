/**
 * Booking hours and validation helpers
 * Weekdays: 8 AM - 8 PM
 * Weekends: 8 AM - 12 PM
 */

function getDayOfWeek(date) {
  return date.getDay(); // 0 = Sunday, 6 = Saturday
}

function isWeekend(date) {
  const d = getDayOfWeek(date);
  return d === 0 || d === 6;
}

function getConsultationHoursStart(date) {
  return isWeekend(date) ? 8 : 8; // 8 AM both
}

function getConsultationHoursEnd(date) {
  return isWeekend(date) ? 12 : 20; // 12 PM weekends, 8 PM weekdays
}

function isWithinConsultationHours(datetime) {
  const d = new Date(datetime);
  const hour = d.getHours();
  const start = getConsultationHoursStart(d);
  const end = getConsultationHoursEnd(d);
  return hour >= start && hour < end;
}

/**
 * If datetime is after 8 PM on a weekday, returns next working day at 8 AM.
 * If datetime is on weekend after 12 PM, returns null (no consultation).
 */
function getNextWorkingSlot(datetime) {
  const d = new Date(datetime);
  const hour = d.getHours();
  const day = getDayOfWeek(d);

  if (day === 0 || day === 6) {
    if (hour >= 12) {
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      while (getDayOfWeek(next) === 0 || getDayOfWeek(next) === 6) {
        next.setDate(next.getDate() + 1);
      }
      next.setHours(8, 0, 0, 0);
      return next;
    }
  } else {
    if (hour >= 20) {
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      if (getDayOfWeek(next) === 6) {
        next.setDate(next.getDate() + 2);
      } else if (getDayOfWeek(next) === 0) {
        next.setDate(next.getDate() + 1);
      }
      next.setHours(8, 0, 0, 0);
      return next;
    }
  }
  return null;
}

/**
 * Check if the selected datetime is outside consultation hours.
 * Hours: Mon-Fri 8am-8pm, Sat-Sun 8am-12pm
 * Returns: { outside: boolean, reason: string }
 */
function validateBookingTime(datetime) {
  const d = new Date(datetime);
  const hour = d.getHours();
  const day = getDayOfWeek(d);

  // Before 8am (any day)
  if (hour < 8) {
    return { outside: true, reason: 'Hospital opens at 8 AM' };
  }
  // Weekend (Sat/Sun) after 12pm
  if (day === 0 || day === 6) {
    if (hour >= 12) {
      return { outside: true, reason: 'Weekend hours: 8 AM – 12 PM only. For emergencies call ambulance (100)' };
    }
  } else {
    // Weekday (Mon-Fri) after 8pm
    if (hour >= 20) {
      return { outside: true, reason: 'Weekday hours: 8 AM – 8 PM' };
    }
  }
  return { outside: false, reason: null };
}

module.exports = {
  isWeekend,
  isWithinConsultationHours,
  getNextWorkingSlot,
  validateBookingTime
};
