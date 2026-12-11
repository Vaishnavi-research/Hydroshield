const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const expanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!expanded));
    navigation.classList.toggle("is-open", !expanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    }
  });
}

const rotatingWord = document.querySelector(".rotating-word");

if (rotatingWord && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const words = Array.from(rotatingWord.querySelectorAll("em"));
  let activeIndex = words.findIndex((word) => word.classList.contains("is-active"));

  window.setInterval(() => {
    words[activeIndex].classList.remove("is-active");
    activeIndex = (activeIndex + 1) % words.length;
    words[activeIndex].classList.add("is-active");
  }, 2800);
}
