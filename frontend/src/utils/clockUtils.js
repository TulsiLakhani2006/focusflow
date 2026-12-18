export function parseTimeToMinutes(timeStr, fallbackMinutes) {
  if (!timeStr || typeof timeStr !== "string") return fallbackMinutes;
  const parts = timeStr.split(":");
  const hours = Number(parts[0]);
  const minutes = Number(parts[1] ?? 0);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return fallbackMinutes;
  return hours * 60 + minutes;
}

export function formatMinutesToDuration(totalMinutes) {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  return `${hrs}h ${String(mins).padStart(2, "0")}m`;
}

export function formatTimeShort(timeStr) {
  if (!timeStr) return "--:--";
  const parts = timeStr.split(":");
  const hours = Number(parts[0]);
  const minutes = Number(parts[1] ?? 0);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return timeStr;
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

export function computeShiftProgress(now, workStartTime, workEndTime) {
  const startMin = parseTimeToMinutes(workStartTime, 9 * 60);
  const endMin = parseTimeToMinutes(workEndTime, 18 * 60);
  const totalShiftMin = Math.max(1, endMin - startMin);

  const currentMin =
    now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;

  if (currentMin < startMin) {
    return {
      status: "Before Shift",
      percent: 0,
      elapsedMinutes: 0,
      remainingMinutes: Math.round(totalShiftMin),
      untilStartMinutes: Math.round(startMin - currentMin),
      totalShiftMinutes: totalShiftMin,
    };
  }

  if (currentMin >= endMin) {
    return {
      status: "Shift Completed",
      percent: 100,
      elapsedMinutes: totalShiftMin,
      remainingMinutes: 0,
      untilStartMinutes: 0,
      totalShiftMinutes: totalShiftMin,
    };
  }

  const elapsed = currentMin - startMin;
  const remaining = endMin - currentMin;
  const percent = Math.min(100, Math.max(0, Math.round((elapsed / totalShiftMin) * 100)));

  return {
    status: "Shift In Progress",
    percent,
    elapsedMinutes: Math.floor(elapsed),
    remainingMinutes: Math.ceil(remaining),
    untilStartMinutes: 0,
    totalShiftMinutes: totalShiftMin,
  };
}
