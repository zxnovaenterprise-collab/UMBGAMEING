// Utility helpers for currency, time calculation, countdowns, and formatting

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} mins`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  if (remainingMins === 0) {
    return `${hours} hr${hours > 1 ? 's' : ''}`;
  }
  return `${hours} hr ${remainingMins} min`;
}

export function calculateRemainingSeconds(endTimeIso: string): number {
  const end = new Date(endTimeIso).getTime();
  const now = Date.now();
  const diffSec = Math.floor((end - now) / 1000);
  return diffSec;
}

export function formatCountdown(totalSeconds: number): {
  text: string;
  isOvertime: boolean;
  isWarning: boolean;
} {
  const isOvertime = totalSeconds < 0;
  const absSec = Math.abs(totalSeconds);
  const mins = Math.floor(absSec / 60);
  const secs = absSec % 60;

  const paddedMins = String(mins).padStart(2, '0');
  const paddedSecs = String(secs).padStart(2, '0');

  const text = isOvertime
    ? `+${paddedMins}:${paddedSecs} (Over)`
    : `${paddedMins}:${paddedSecs}`;

  return {
    text,
    isOvertime,
    isWarning: !isOvertime && totalSeconds <= 300, // less than 5 mins
  };
}

export function generateTimeSlots(startHour: number = 10, endHour: number = 22, intervalMinutes: number = 30): string[] {
  const slots: string[] = [];
  for (let h = startHour; h < endHour; h++) {
    for (let m = 0; m < 60; m += intervalMinutes) {
      const hh = String(h).padStart(2, '0');
      const mm = String(m).padStart(2, '0');
      slots.push(`${hh}:${mm}`);
    }
  }
  return slots;
}

export function formatTimeSlotDisplay(timeSlot: string): string {
  const [hStr, mStr] = timeSlot.split(':');
  let h = parseInt(hStr, 10);
  const m = mStr || '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${m} ${ampm}`;
}
