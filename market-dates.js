export const dayInMilliseconds = 86_400_000;

const malaysiaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kuala_Lumpur",
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
});

export const longDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", day: "numeric", month: "long", year: "numeric"
});

export function todayInMalaysia() {
  const parts = Object.fromEntries(malaysiaDate.formatToParts().map(({ type, value }) => [type, value]));
  return Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
}

export function readMarketEvents(container) {
  return Array.from(container.querySelectorAll(".visit-row[data-start]"), row => {
    const heading = row.querySelector("h3 a");
    return {
      row,
      heading,
      start: Date.parse(row.dataset.start),
      end: Date.parse(row.dataset.end),
      title: (heading.querySelector(".visit-title-name") || heading).textContent.trim()
    };
  });
}

export function dateRange(event) {
  if (event.start === event.end) return longDate.format(event.start);
  if (typeof longDate.formatRange === "function") return longDate.formatRange(event.start, event.end);
  return `${longDate.format(event.start)} – ${longDate.format(event.end)}`;
}

export function daysUntil(time, today) {
  return (Date.parse(time?.dateTime) - today) / dayInMilliseconds;
}

export function daysText(days, suffix) {
  return `${days} ${days === 1 ? "day" : "days"} ${suffix}`;
}
