import { todayInMalaysia, dayInMilliseconds } from "../market-dates.js";

const markets = Array.from(document.querySelectorAll("[data-market-deadlines]"));
const earlyBird = document.getElementById("farmers-early-bird");
const vendorForm = document.getElementById("farmers-vendor-form");

function updateDeadlines() {
  const today = todayInMalaysia();

  for (const market of markets) {
    const cutoffs = Array.from(market.querySelectorAll("time[data-application-cutoff]"));
    const remaining = cutoffs.find(time => Date.parse(time.dateTime) >= today);
    const badge = market.querySelector("[data-deadline-status]");
    if (!remaining) {
      badge.textContent = "Deadline passed";
    } else {
      const days = (Date.parse(remaining.dateTime) - today) / dayInMilliseconds;
      badge.textContent = days === 0 ? "Closes today" : `${days} ${days === 1 ? "day" : "days"} to apply`;
    }

    for (const cutoff of cutoffs) {
      cutoff.closest("li").classList.toggle("deadline-past", Date.parse(cutoff.dateTime) < today);
    }

    if (market.id === "farmers-market-deadlines") vendorForm.hidden = !remaining;
  }

  const earlyBirdEnded = Date.parse(earlyBird.querySelector("time").dateTime) < today;
  earlyBird.querySelector("strong").textContent = earlyBirdEnded ? "Early Bird rate ended" : "Early Bird rate until";
}

updateDeadlines();
setInterval(updateDeadlines, 60_000);
