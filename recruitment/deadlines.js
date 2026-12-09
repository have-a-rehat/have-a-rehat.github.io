import { todayInMalaysia, dayInMilliseconds } from "../market-dates.js";

const markets = Array.from(document.querySelectorAll("[data-market-deadlines]"));
const programmes = document.querySelectorAll("[data-programme-deadline]");
const earlyBird = document.getElementById("farmers-early-bird");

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

    market.querySelector("[data-application-link]").hidden = !remaining;
  }

  for (const programme of programmes) {
    const cutoff = programme.querySelector("[data-programme-cutoff]");
    const ended = Date.parse(cutoff.dateTime) < today;
    programme.querySelector("[data-programme-closed]").hidden = !ended;
    for (const application of programme.querySelectorAll("[data-programme-application]")) {
      application.hidden = ended;
    }
  }

  const earlyBirdEnded = Date.parse(earlyBird.querySelector("time").dateTime) < today;
  earlyBird.querySelector("strong").textContent = earlyBirdEnded ? "Early Bird rate ended" : "Early Bird rate until";
}

updateDeadlines();
setInterval(updateDeadlines, 60_000);
