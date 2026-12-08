function openLinkedSection() {
  const section = document.getElementById(location.hash.slice(1));
  if (section instanceof HTMLDetailsElement && !section.open) {
    section.open = true;
    section.scrollIntoView();
  }
}

addEventListener("hashchange", openLinkedSection);
openLinkedSection();
