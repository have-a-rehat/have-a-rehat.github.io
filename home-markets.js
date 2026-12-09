import { todayInMalaysia, readMarketEvents, dateRange, dayInMilliseconds } from "./market-dates.js";

const upcoming = document.getElementById("home-next-market");
const visitURL = new URL(upcoming.getAttribute("href"), location.href);
const bar = document.getElementById("home-market-bar");
const barLink = document.getElementById("home-market-bar-link");
const seenKey = "have-a-rehat:market-countdown-seen";
const wordmark = document.querySelector(".site-mast .wordmark");

function isFirstView() {
  try {
    return !sessionStorage.getItem(seenKey);
  } catch {
    return true;
  }
}

function rememberView() {
  try {
    sessionStorage.setItem(seenKey, "1");
  } catch {
    // The countdown still works when the browser blocks session storage.
  }
}

let canShowBar = isFirstView();

function updateScrollPadding() {
  document.documentElement.style.setProperty("--home-market-offset", `${bar.offsetHeight}px`);
}

document.getElementById("home-market-bar-close").addEventListener("click", () => {
  bar.hidden = true;
  upcoming.hidden = false;
  updateScrollPadding();
  wordmark.focus({ preventScroll: true });
});

addEventListener("resize", updateScrollPadding);
if ("ResizeObserver" in window) new ResizeObserver(updateScrollPadding).observe(bar);

function updateCountdown(prefix, link, event, days) {
  const eventURL = new URL(visitURL);
  eventURL.hash = event.row.id;
  link.href = eventURL.href;
  document.getElementById(`${prefix}-label`).textContent = days ? "Next market" : "Happening today";
  document.getElementById(`${prefix}-name`).textContent = event.title;
  document.getElementById(`${prefix}-date`).textContent = dateRange(event);
  document.getElementById(`${prefix}-days`).textContent =
    days === 0 ? "Today" : `${days} ${days === 1 ? "day" : "days"} to go`;
}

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
    if (!event) {
      bar.hidden = true;
      upcoming.hidden = true;
      updateScrollPadding();
      return;
    }

    const days = Math.max(0, (event.start - today) / dayInMilliseconds);
    updateCountdown("home-next-market", upcoming, event, days);

    if (!bar.hidden || canShowBar) {
      updateCountdown("home-market-bar", barLink, event, days);
      bar.hidden = false;
      if (canShowBar) rememberView();
      canShowBar = false;
      updateScrollPadding();
    }

    upcoming.hidden = !bar.hidden;
  }

  render();
  setInterval(render, 60_000);
}

loadMarketCountdown().catch(() => {
  // The normal Plan a Visit link stays available if the schedule cannot load.
});
