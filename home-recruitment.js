import { dayInMilliseconds, daysText, daysUntil, todayInMalaysia } from "./market-dates.js";

const highlightWindow = 30;
const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", timeZone: "UTC"
});

function readMarkets(page, events) {
  const sessions = new Map(events.map(event => [event.row.id, event]));

  return Array.from(page.querySelectorAll("[data-market-deadlines]"), market => {
    const cutoffs = Array.from(market.querySelectorAll("[data-application-cutoff]"), time => ({
      time,
      session: sessions.get(time.dataset.marketSession)
    }));

    return {
      id: market.id,
      name: market.querySelector("h3").textContent,
      cutoffs,
      earlyBird: market.querySelector("[data-early-bird-cutoff]"),
      application: market.querySelector("[data-application-link]")
    };
  });
}

function renderCard(template, { market, session, earlyBirdDays, today }) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.querySelector("h3").textContent = market.name.trim();
  const timing = card.querySelector("[data-market-timing]");

  if (session) {
    const sessionName = market.cutoffs.length > 1 ? session.event.title + " · " : "";
    const opens = session.days === 0 ? "Market today" : daysText(session.days, "until market");
    const apply = session.applyDays === 0 ? "Applications close today" : daysText(session.applyDays, "to apply");
    timing.querySelector("span").textContent = sessionName + opens;
    timing.querySelector("strong").textContent = apply;
    if (session.applyDays <= 3) card.dataset.urgent = "true";
  } else {
    timing.hidden = true;
  }

  if (earlyBirdDays >= 0) {
    const badge = card.querySelector("[data-market-early]");
    badge.hidden = false;
    badge.querySelector("strong").textContent = earlyBirdDays === 0 ? "Ends today" : daysText(earlyBirdDays, "left");
    const cutoff = badge.querySelector("time");
    cutoff.dateTime = market.earlyBird.dateTime;
    cutoff.textContent = shortDate.format(today + earlyBirdDays * dayInMilliseconds);
  }

  card.querySelector(".home-recruitment-action").append(market.application.cloneNode(true));
  return card;
}

export async function loadRecruitmentHighlights(schedule) {
  const section = document.getElementById("recruitment-highlights");
  const list = section.querySelector("ul");
  const template = document.getElementById("home-recruitment-card");
  const cards = new Map(Array.from(document.querySelectorAll("[data-recruitment-market]"), card => [
    card.dataset.recruitmentMarket, card.querySelector(".recruit-badge")
  ]));
  const [response, events] = await Promise.all([fetch("recruitment/"), schedule]);
  if (!response.ok) return;

  const page = new DOMParser().parseFromString(await response.text(), "text/html");
  const markets = readMarkets(page, events);
  let lastDay;

  function update() {
    const today = todayInMalaysia();
    if (today === lastDay) return;
    lastDay = today;

    const highlights = [];
    for (const market of markets) {
      const open = market.cutoffs.filter(cutoff => daysUntil(cutoff.time, today) >= 0);
      const badge = cards.get(market.id);
      const isRecruiting = open.length > 0 && Boolean(market.application);
      if (badge) badge.hidden = !isRecruiting;
      if (!isRecruiting) continue;

      const next = open.find(({ session }) => session && session.start >= today);
      const daysToMarket = next ? (next.session.start - today) / dayInMilliseconds : Infinity;
      const session = daysToMarket <= highlightWindow ? {
        event: next.session,
        days: daysToMarket,
        applyDays: daysUntil(next.time, today)
      } : null;
      const earlyBirdDays = daysUntil(market.earlyBird, today);
      if (session || earlyBirdDays >= 0) highlights.push({ market, session, earlyBirdDays, today });
    }

    highlights.sort((a, b) => {
      if (a.session && b.session) return a.session.days - b.session.days;
      if (a.session || b.session) return a.session ? -1 : 1;
      return a.earlyBirdDays - b.earlyBirdDays;
    });
    list.replaceChildren(...highlights.map(highlight => renderCard(template, highlight)));
    section.hidden = highlights.length === 0;
  }

  update();
  setInterval(update, 60_000);
}
