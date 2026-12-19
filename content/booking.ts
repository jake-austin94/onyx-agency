export const windows = [
  "Any time",
  "09:00–12:00",
  "12:00–15:00",
  "15:00–17:00",
];
export function londonDay() {
  const model = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    month: "2-digit",
    year: "numeric",
    day: "2-digit",
  });
  return model.format(new Date()).split("/").reverse().join("-");
}
export function possibleDate(date: string) {
  const d = new Date(date + "T12:00:00Z");
  return (
    /^\d{4}-\d\d-\d\d$/.test(date) &&
    Number.isFinite(d.getTime()) &&
    d.toISOString().slice(0, 10) === date &&
    date > londonDay() &&
    ![6, 0].includes(d.getUTCDay())
  );
}
