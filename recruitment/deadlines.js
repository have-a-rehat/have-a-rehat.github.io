import { todayInMalaysia, dayInMilliseconds } from "../market-dates.js";

const markets = Array.from(document.querySelectorAll("[data-market-deadlines]"));
const programmes = document.querySelectorAll("[data-programme-deadline]");
const earlyBird = document.getElementById("farmers-early-bird");

function daysUntil(time, today) {
  return (Date.parse(time.dateTime) - today) / dayInMilliseconds;
}

function daysText(days, suffix) {
  return `${days} ${days === 1 ? "day" : "days"} ${suffix}`;
}

function updateDeadlines() {
  const today = todayInMalaysia();

  for (const market of markets) {
    const cutoffs = Array.from(market.querySelectorAll("time[data-application-cutoff]"));
    const remaining = cutoffs.find(time => daysUntil(time, today) >= 0);
    const status = market.querySelector("[data-deadline-status]");
    if (remaining) {
      const days = daysUntil(remaining, today);
      status.textContent = days === 0 ? "Closes today" : daysText(days, "to apply");
      market.dataset.deadlineState = days <= 3 ? "urgent" : "open";
    } else {
      status.textContent = "Applications closed";
      market.dataset.deadlineState = "closed";
    }

    for (const cutoff of cutoffs) {
      const row = cutoff.closest("li");
      row.classList.toggle("deadline-past", daysUntil(cutoff, today) < 0);
      row.classList.toggle("deadline-next", cutoff === remaining);
    }

    market.querySelector("[data-application-link]").hidden = !remaining;
  }

  for (const programme of programmes) {
    const cutoff = programme.querySelector("[data-programme-cutoff]");
    const ended = daysUntil(cutoff, today) < 0;
    programme.dataset.closed = ended;
    cutoff.closest(".programme-application-note").hidden = ended;
    programme.querySelector("[data-programme-closed]").hidden = !ended;
    for (const application of programme.querySelectorAll("[data-programme-application]")) {
      application.hidden = ended;
    }
  }

  const earlyBirdDays = daysUntil(earlyBird.querySelector("time"), today);
  const earlyBirdTitle = earlyBird.querySelector("[data-early-bird-title]");
  const earlyBirdCountdown = earlyBird.querySelector("[data-early-bird-countdown]");
  earlyBird.dataset.ended = earlyBirdDays < 0;
  earlyBirdTitle.textContent = earlyBirdDays < 0 ? "Early Bird rate ended" : "Early Bird rate";
  earlyBirdCountdown.hidden = earlyBirdDays < 0;
  earlyBirdCountdown.textContent = earlyBirdDays === 0 ? "Ends today" : daysText(earlyBirdDays, "left");
}

updateDeadlines();
setInterval(updateDeadlines, 60_000);
