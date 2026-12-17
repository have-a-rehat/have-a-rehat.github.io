for (const card of document.querySelectorAll(".vendor-card")) {
  const cover = card.querySelector("summary");

  card.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || card.open) return;

    card.setAttribute("data-preview", "");
    card.open = true;
  });

  card.addEventListener("pointerleave", () => {
    if (!card.hasAttribute("data-preview")) return;

    card.removeAttribute("data-preview");
    card.open = false;
  });

  cover.addEventListener("click", (event) => {
    if (!card.hasAttribute("data-preview")) return;

    // Keep the preview open when visitors click the cover.
    event.preventDefault();
    card.removeAttribute("data-preview");
  });

  card.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !card.open) return;

    card.removeAttribute("data-preview");
    card.open = false;
  });
}
