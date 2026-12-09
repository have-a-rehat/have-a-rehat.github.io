const dayInMilliseconds = 86400000;
const marketDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kuala_Lumpur",
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
});
const monthName = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", month: "long", year: "numeric"
});
const longDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", day: "numeric", month: "long", year: "numeric"
});

const timeline = document.getElementById("visit-timeline");
const calendar = document.getElementById("visit-calendar");
const listButton = document.getElementById("visit-list-button");
const calendarButton = document.getElementById("visit-calendar-button");
const previousMonth = document.getElementById("visit-prev");
const nextMonth = document.getElementById("visit-next");
const monthTitle = document.getElementById("visit-month");
const monthDays = document.getElementById("visit-month-days");
const monthAgenda = document.getElementById("visit-month-agenda");
const countdown = document.getElementById("visit-countdown");
const events = Array.from(timeline.querySelectorAll(".visit-row"), row => {
  const heading = row.querySelector("h3 a");
  return {
    row,
    heading,
    start: Date.parse(row.dataset.start),
    end: Date.parse(row.dataset.end),
    title: (heading.querySelector(".visit-title-name") || heading).textContent.trim()
  };
});

function todayInMalaysia() {
  const parts = Object.fromEntries(marketDate.formatToParts().map(({ type, value }) => [type, value]));
  return Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
}

function firstOfMonth(day) {
  const date = new Date(day);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
}

function dateRange(event) {
  return longDate.formatRange(event.start, event.end);
}

const firstMonth = firstOfMonth(events[0].start);
const lastMonth = firstOfMonth(events.at(-1).end);
const upcoming = events.find(event => event.end >= todayInMalaysia());
let visibleMonth = upcoming ? firstOfMonth(upcoming.start) : lastMonth;

function showView(view) {
  const showCalendar = view === "calendar";
  timeline.hidden = showCalendar;
  calendar.hidden = !showCalendar;
  listButton.setAttribute("aria-pressed", String(!showCalendar));
  calendarButton.setAttribute("aria-pressed", String(showCalendar));
  if (showCalendar) renderCalendar();
}

function eventLink(event, label) {
  const link = document.createElement("a");
  link.href = "#" + event.row.id;
  if (label === undefined) {
    link.append(...event.heading.cloneNode(true).childNodes);
  } else {
    link.textContent = label;
  }
  link.addEventListener("click", click => {
    if (click.defaultPrevented || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return;
    click.preventDefault();
    showView("timeline");
    history.replaceState(null, "", link.hash);
    event.row.focus({ preventScroll: true });
    event.row.scrollIntoView({ block: "nearest" });
  });
  return link;
}

function renderCalendar() {
  const month = new Date(visibleMonth);
  const next = Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1);
  const startOffset = (month.getUTCDay() + 6) % 7;
  const days = (next - visibleMonth) / dayInMilliseconds;
  const today = todayInMalaysia();

  monthTitle.textContent = monthName.format(month);
  previousMonth.disabled = visibleMonth === firstMonth;
  nextMonth.disabled = visibleMonth === lastMonth;
  monthDays.replaceChildren();
  monthAgenda.replaceChildren();

  for (let offset = -startOffset; offset < days; offset += 7) {
    const week = monthDays.insertRow();
    for (let column = 0; column < 7; column += 1) {
      const index = offset + column;
      const cell = week.insertCell();
      if (index < 0 || index >= days) continue;
      const day = visibleMonth + index * dayInMilliseconds;
      const event = events.find(item => item.start <= day && item.end >= day);
      const number = String(index + 1);
      const marker = event ? eventLink(event, number) : document.createElement("span");
      if (event) marker.setAttribute("aria-label", longDate.format(day) + " · " + event.title);
      else marker.textContent = number;
      if (day === today) marker.setAttribute("aria-current", "date");
      cell.append(marker);
    }
  }

  const thisMonth = events.filter(event => event.start < next && event.end >= visibleMonth);
  for (const event of thisMonth) {
    const item = document.createElement("li");
    item.append(eventLink(event, dateRange(event) + " · " + event.title));
    monthAgenda.append(item);
  }
  document.getElementById("visit-no-events").hidden = thisMonth.length !== 0;
}

function changeMonth(offset) {
  const month = new Date(visibleMonth);
  visibleMonth = Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, 1);
  renderCalendar();
}

function updateCountdown() {
  const today = todayInMalaysia();
  const event = events.find(item => item.end >= today);
  countdown.hidden = !event;
  if (!event) return;

  const days = Math.max(0, (event.start - today) / dayInMilliseconds);
  const link = eventLink(event);
  link.id = "visit-next-link";
  document.getElementById("visit-next-link").replaceWith(link);
  document.getElementById("visit-next-label").textContent = days ? "Next market" : "Market dates";
  document.getElementById("visit-next-date").textContent = dateRange(event);
  document.getElementById("visit-days").textContent = days ? String(days) : "Today";
  document.getElementById("visit-days-label").textContent =
    days ? (days === 1 ? "day to go" : "days to go") : "Malaysia time";
}

listButton.addEventListener("click", () => showView("timeline"));
calendarButton.addEventListener("click", () => showView("calendar"));
previousMonth.addEventListener("click", () => changeMonth(-1));
nextMonth.addEventListener("click", () => changeMonth(1));
document.getElementById("visit-views").hidden = false;
updateCountdown();
setInterval(updateCountdown, 60_000);
