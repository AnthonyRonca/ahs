import { type Alert, current, type FollowUp, type Staff } from "./follow-up";

const localTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

// Provisional Las Vegas working hours, Monday to Friday 8 am–5 pm.
// Count in UTC, testing each hour against Nevada time so daylight changes are respected.
export function afterBusinessHours(start: string, hours: number) {
  let time = Date.parse(start);
  let remaining = hours * 60;
  while (true) {
    const parts = Object.fromEntries(
      localTime.formatToParts(time).map((part) => [part.type, part.value]),
    );
    const open =
      parts.weekday !== "Sat" &&
      parts.weekday !== "Sun" &&
      Number(parts.hour) >= 8 &&
      Number(parts.hour) < 17;
    if (open && !remaining) return new Date(time).toISOString();
    const step = open ? Math.min(remaining, 60 - Number(parts.minute)) : 60 - Number(parts.minute);
    if (open) remaining -= step;
    time += step * 60_000;
  }
}

// Local simulation is read-only. Always derive pending reminders from the current shared record.
export function reminders(log: FollowUp, created: string): Alert[] {
  const state = current(log);
  if (state.firstContact || state.outcome === "lost") return [];
  if (!state.priorityAt)
    return [
      {
        title: "Follow up",
        recipient: "anthony",
        channel: "email",
        at: afterBusinessHours(created, 9),
      },
    ];
  const result: Alert[] = [];
  for (const hours of [2, 4, 6]) {
    const at = afterBusinessHours(state.priorityAt, hours);
    result.push({ at, title: "Follow up", recipient: state.owner, channel: "push" });
    if (hours === 4 && state.owner === "jose")
      result.push({ at, title: "Still waiting on Jose", recipient: "anthony", channel: "email" });
  }
  return result;
}

export function delivery(alert: Alert, unavailable: Staff | "") {
  return alert.channel === "push" && alert.recipient === unavailable
    ? "email fallback"
    : alert.channel;
}
