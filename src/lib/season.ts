export type Season = "christmas" | "newYear";

/** Tree from 1 to 26 December, rocket from 27 December to 1 January. */
export function getSeason(date: Date): Season | null {
  const month = date.getMonth();
  const day = date.getDate();
  if (month === 11) return day <= 26 ? "christmas" : "newYear";
  if (month === 0 && day === 1) return "newYear";
  return null;
}
