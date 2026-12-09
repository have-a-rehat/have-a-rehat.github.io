import { todayInMalaysia, readMarketEvents, dateRange, dayInMilliseconds } from "./market-dates.js";

const upcoming = document.getElementById("home-next-market");
const visitURL = new URL(upcoming.getAttribute("href"), location.href);

async function loadMarketCountdown() {
  const response = await fetch(visitURL);
  if (!response.ok) return;
  const page = new DOMParser().parseFromString(await response.text(), "text/html");
  const timeline = page.getElementById("visit-timeline");
  if (!timeline) return;
  const events = readMarketEvents(timeline);

  function render() {
    const today = todayInMalaysia();
    const event = events.find(item => item.end >= today);
    upcoming.hidden = !event;
    if (!event) return;

    const days = Math.max(0, (event.start - today) / dayInMilliseconds);
    const eventURL = new URL(visitURL);
    eventURL.hash = event.row.id;
    upcoming.href = eventURL.href;
    document.getElementById("home-next-market-label").textContent = days ? "Next market" : "Market dates";
    document.getElementById("home-next-market-name").textContent = event.title;
    document.getElementById("home-next-market-date").textContent = dateRange(event);
    document.getElementById("home-next-market-days").textContent =
      days === 0 ? "Today" : `${days} ${days === 1 ? "day" : "days"} to go`;
  }

  render();
  setInterval(render, 60_000);
}

loadMarketCountdown().catch(() => {
  // The normal Plan a Visit link stays available if the schedule cannot load.
});
