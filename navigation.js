function openLinkedSection() {
  const section = document.getElementById(location.hash.slice(1));
  if (section instanceof HTMLDetailsElement && !section.open) {
    section.open = true;
    section.scrollIntoView();
  }
}

addEventListener("hashchange", openLinkedSection);
openLinkedSection();

const navigationMenu = document.querySelector(".site-nav details");

if (navigationMenu) {
  document.addEventListener("click", event => {
    if (navigationMenu.open && (!navigationMenu.contains(event.target) || event.target.closest("a"))) {
      navigationMenu.open = false;
    }
  });

  navigationMenu.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !navigationMenu.open) return;
    navigationMenu.open = false;
    navigationMenu.querySelector("summary").focus();
  });
}

const siteHeader = document.querySelector(".site-mast");

if (siteHeader) {
  const root = document.documentElement;
  const wideLayout = matchMedia("(min-width: 1024px)");
  let lastScroll = Math.max(0, window.scrollY);
  let scheduled = false;

  function measureHeader() {
    root.style.setProperty("--site-header-height", `${siteHeader.offsetHeight}px`);
  }

  function syncHeader() {
    scheduled = false;
    const scroll = Math.max(0, window.scrollY);
    const marketOffset = parseFloat(getComputedStyle(root).getPropertyValue("--home-market-offset")) || 0;
    const active = document.activeElement;
    const focused = siteHeader.contains(active) &&
      (!CSS.supports("selector(:focus-visible)") || active.matches(":focus-visible"));

    if (wideLayout.matches || scroll <= siteHeader.offsetHeight + marketOffset || navigationMenu?.open || focused) {
      siteHeader.classList.remove("site-mast-hidden");
    } else if (Math.abs(scroll - lastScroll) >= 8) {
      siteHeader.classList.toggle("site-mast-hidden", scroll > lastScroll);
    } else {
      return;
    }
    lastScroll = scroll;
  }

  addEventListener("scroll", () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(syncHeader);
    }
  }, { passive: true });

  function updateLayout() {
    measureHeader();
    if (wideLayout.matches && navigationMenu) navigationMenu.open = false;
    syncHeader();
  }

  updateLayout();
  addEventListener("resize", updateLayout);
  wideLayout.addEventListener?.("change", updateLayout);
  if ("ResizeObserver" in window) new ResizeObserver(measureHeader).observe(siteHeader);
}
