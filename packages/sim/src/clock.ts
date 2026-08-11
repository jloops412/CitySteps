import type { GameClock, GameMinute } from "./types.js";

export const MINUTES_PER_DAY = 1440;
export const MINUTES_PER_WEEK = 7 * MINUTES_PER_DAY;
export const WEEKDAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export interface ClockView {
  dayIndex: number;
  dayNumber: number;
  weekday: (typeof WEEKDAY_NAMES)[number];
  hour: number;
  minute: number;
  label: string;
}

export function getClockView(clockOrMinute: GameClock | GameMinute): ClockView {
  const absoluteMinute = typeof clockOrMinute === "number" ? clockOrMinute : clockOrMinute.minute;
  const weekMinute = ((absoluteMinute % MINUTES_PER_WEEK) + MINUTES_PER_WEEK) % MINUTES_PER_WEEK;
  const dayIndex = Math.floor(weekMinute / MINUTES_PER_DAY);
  const minuteOfDay = weekMinute % MINUTES_PER_DAY;
  const hour = Math.floor(minuteOfDay / 60);
  const minute = minuteOfDay % 60;
  const displayHour = hour % 12 || 12;
  const suffix = hour >= 12 ? "PM" : "AM";
  return {
    dayIndex,
    dayNumber: dayIndex + 1,
    weekday: WEEKDAY_NAMES[dayIndex]!,
    hour,
    minute,
    label: `${WEEKDAY_NAMES[dayIndex]!} ${displayHour}:${String(minute).padStart(2, "0")} ${suffix}`,
  };
}

export function setClockSpeed(clock: GameClock, speed: GameClock["speed"]): GameClock {
  return { ...clock, speed };
}

export function isWeekComplete(clock: GameClock): boolean {
  return clock.minute >= clock.dayLimit * MINUTES_PER_DAY;
}

export function minutesUntil(clock: GameClock, targetMinute: GameMinute): number {
  return Math.max(0, targetMinute - clock.minute);
}
