const header = document.querySelector(".header");
const burger = document.querySelector(".header__burger");
const nav = document.querySelector(".header__nav");
const form = document.querySelector(".contact__form");
const photo = document.querySelector(".intro__photo");
const media = document.querySelector(".intro__media");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function closeNav() {
  header.classList.remove("is-open");
  burger.setAttribute("aria-expanded", "false");
  document.body.classList.remove("is-locked");
}

burger.addEventListener("click", () => {
  const open = header.classList.toggle("is-open");
  burger.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("is-locked", open);
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeNav);
});

function onScroll() {
  header.classList.toggle("is-scrolled", window.scrollY > 12);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const reveals = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !reduceMotion) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
  );

  reveals.forEach((el) => observer.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-visible"));
}

if (photo && media && !reduceMotion) {
  const updateParallax = () => {
    const rect = media.getBoundingClientRect();
    const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
    const shift = Math.max(-28, Math.min(28, progress * -36));
    photo.style.setProperty("--shift", `${shift}px`);
  };

  window.addEventListener("scroll", updateParallax, { passive: true });
  updateParallax();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const idea = String(data.get("idea") || "").trim();
  const subject = encodeURIComponent(`Anfrage von ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nE-Mail: ${email}\n\nDeine Idee:\n${idea}`);

  window.location.href = `mailto:bromotion.mission@gmail.com?subject=${subject}&body=${body}`;
});
