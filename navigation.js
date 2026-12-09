function openLinkedSection() {
  const section = document.getElementById(location.hash.slice(1));
  if (section instanceof HTMLDetailsElement && !section.open) {
    section.open = true;
    section.scrollIntoView();
  }
}

addEventListener("hashchange", openLinkedSection);
openLinkedSection();

function setContextualReturnLink() {
  const crumb = document.querySelector(".crumb");
  const languageSwitch = document.querySelector("[data-other-language]");
  if (!crumb || !languageSwitch) return;

  const home = new URL(document.querySelector(".wordmark").href);
  const page = location.pathname.slice(home.pathname.length).split("/")[0];
  const english = document.documentElement.lang === "en";
  const marketPage = page.endsWith("-market");
  const storePage = ["gaigai", "cny-exclusive-cookie-lane", "new-year-wardrobe"].includes(page);
  const programmePage = ["new-year-workshop", "farmers-table"].includes(page);
  const festivalPage = page === "2027-new-year-festival";
  const planSection = storePage ? "curated-store-visits" : marketPage ? "visit-markets-title" : "campaign-visits";
  const programmeRecruitment = programmePage || festivalPage;
  const recruitmentSection = programmeRecruitment ? "programme-collaborations" : storePage ? "curated-store" : "markets";
  const festivalLanguage = english ? "en/" : "";
  const destinations = {
    "plan-a-visit/": [`plan-a-visit/#${planSection}`, "Plan a Visit"],
    "book-an-experience/": ["book-an-experience/#programmes", "Book an Experience"],
    "recruitment/": [`recruitment/#${recruitmentSection}`, programmeRecruitment ? "Programme Collaboration" : "Become a Vendor"],
    "curated-store/": ["curated-store/", "Curated Store"],
    "2027-new-year-festival/": storePage ? [`2027-new-year-festival/${festivalLanguage}#seasonal-retail`, "2027 New Year Festival"] : null,
    home: marketPage ? ["#markets", "HAVE A REHAT · Market"] :
      storePage ? ["#curated-store", "HAVE A REHAT · Curated Store"] :
      programmePage ? ["#programme-collaboration", "Programme Collaboration"] : null,
  };

  const referrer = document.referrer ? new URL(document.referrer) : null;
  const source = referrer?.origin === home.origin && referrer.pathname.startsWith(home.pathname)
    ? referrer.pathname.slice(home.pathname.length).replace(/index\.html$/, "").replace(/\/en\/$/, "/") || "home"
    : "";
  const carriedSource = new URLSearchParams(location.search).get("from");
  const sourceKey = Object.hasOwn(destinations, carriedSource) ? carriedSource : source;
  if (!Object.hasOwn(destinations, sourceKey) || !destinations[sourceKey]) return;

  const [path, label] = destinations[sourceKey];
  crumb.href = new URL(path, home);
  crumb.textContent = english ? `← Back to ${label}` : `← 返回 ${label}`;
  const translatedPage = new URL(languageSwitch.href);
  translatedPage.searchParams.set("from", sourceKey);
  languageSwitch.href = translatedPage;
}

setContextualReturnLink();

const homeNav = document.querySelector(".home-nav");

if (homeNav) {
  const dropdowns = Array.from(homeNav.querySelectorAll("details"));

  for (const dropdown of dropdowns) {
    dropdown.addEventListener("toggle", () => {
      if (!dropdown.open) return;
      for (const other of dropdowns) {
        if (other !== dropdown) other.open = false;
      }
    });
  }

  document.addEventListener("click", event => {
    for (const dropdown of dropdowns) {
      if (!dropdown.contains(event.target) || event.target.closest("a")) dropdown.open = false;
    }
  });

  homeNav.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const dropdown = homeNav.querySelector("details[open]");
    if (!dropdown) return;
    dropdown.open = false;
    dropdown.querySelector("summary").focus();
  });
}
