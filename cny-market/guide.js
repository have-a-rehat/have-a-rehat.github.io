const otherLanguage = document.querySelector("[data-other-language]");
const otherLanguagePage = otherLanguage.href;

function keepSectionWhenSwitchingLanguage() {
  otherLanguage.href = otherLanguagePage + location.hash;
}

keepSectionWhenSwitchingLanguage();
addEventListener("hashchange", keepSectionWhenSwitchingLanguage);
