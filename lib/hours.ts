import { DAYS_ON, HOURS } from "./site";

export type Status = {
  open: boolean;
  /** "Hapur tani · deri në 20:00" */
  label: string;
  /** "Hapur" / "Mbyllur" */
  short: string;
  /** weekday in Pejë, 0 = Sunday */
  day: number;
};

const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** Current weekday + minutes in Pejë (Kosovo uses Europe/Belgrade time). */
function nowInPeja() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Belgrade",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day: day < 0 ? new Date().getDay() : day, mins: Number(get("hour")) * 60 + Number(get("minute")) };
}

export function getStatus(): Status {
  const { day, mins } = nowInPeja();
  const today = HOURS[day];
  if (today && mins >= today[0] * 60 && mins < today[1] * 60) {
    return { open: true, short: "Hapur", label: `Hapur tani · deri në ${hh(today[1])}`, day };
  }
  if (today && mins < today[0] * 60) {
    return { open: false, short: "Mbyllur", label: `Mbyllur · hapet në ${hh(today[0])}`, day };
  }
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const h = HOURS[d];
    if (!h) continue;
    const when = i === 1 ? "nesër" : DAYS_ON[d];
    return { open: false, short: "Mbyllur", label: `Mbyllur · hapet ${when} në ${hh(h[0])}`, day };
  }
  return { open: false, short: "Mbyllur", label: "Mbyllur", day };
}

/** "Hën–Sht 09–20" style summary for places where live status isn't known yet (SSR). */
export const HOURS_SHORT = "Hën–Sht 09:00–20:00";
