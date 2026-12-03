document.documentElement.classList.add("js");

const header = document.querySelector(".header");
const burger = document.querySelector(".header__burger");
const nav = document.querySelector(".header__nav");
const logo = document.querySelector(".header__logo");
const photo = document.querySelector(".intro__photo");
const media = document.querySelector(".intro__media");
const main = document.querySelector("main");
const footer = document.querySelector(".footer");
const stage = document.querySelector(".contact__stage");
const choices = [...document.querySelectorAll(".contact__choice")];
const panels = [...document.querySelectorAll(".contact__panel")];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktopNav = window.matchMedia("(min-width: 768px)");
const siteConfig = window.BRO_CONFIG || {};
const formspreeEndpoint = String(siteConfig.formspreeEndpoint || "").trim();
const mailTo = String(siteConfig.contactEmail || "bromotion.mission@gmail.com").trim();
const formspreeReady = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/i.test(formspreeEndpoint);

let menuLocked = false;

function syncNavInert() {
  const mobile = !desktopNav.matches;
  const open = header.classList.contains("is-open");
  nav.inert = mobile && !open;
}

function setMenuOpen(open) {
  header.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", String(open));
  document.documentElement.classList.toggle("is-locked", open);
  document.body.classList.toggle("is-locked", open);
  if (main) main.inert = open;
  if (footer) footer.inert = open;
  syncNavInert();
  menuLocked = open;
}

function closeNav() {
  if (!header.classList.contains("is-open")) return;
  setMenuOpen(false);
}

burger.addEventListener("click", () => {
  setMenuOpen(!header.classList.contains("is-open"));
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeNav);
});

logo.addEventListener("click", closeNav);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.classList.contains("is-open")) {
    closeNav();
    burger.focus();
  }
});

desktopNav.addEventListener("change", () => {
  if (desktopNav.matches) closeNav();
  syncNavInert();
});

function preventBackgroundScroll(event) {
  if (!menuLocked || nav.contains(event.target)) return;
  event.preventDefault();
}

document.addEventListener("touchmove", preventBackgroundScroll, { passive: false });
document.addEventListener("wheel", preventBackgroundScroll, { passive: false });

syncNavInert();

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
    const maxShift = window.innerWidth < 768 ? 10 : 18;
    const shift = Math.max(-maxShift, Math.min(maxShift, progress * -18));
    photo.style.setProperty("--shift", `${shift}px`);
  };

  window.addEventListener("scroll", updateParallax, { passive: true });
  updateParallax();
}

if (stage) {
function activePanel() {
  return stage.querySelector(".contact__panel.is-active");
}

let lockHeight = false;

function setStageHeight(height, animate) {
  if (!animate || reduceMotion) {
    stage.style.transition = "none";
    stage.style.height = `${height}px`;
    requestAnimationFrame(() => {
      stage.style.transition = "";
    });
    return;
  }

  stage.style.height = `${height}px`;
}

function syncStageHeight() {
  const panel = activePanel();
  if (!panel || lockHeight) return;
  setStageHeight(panel.offsetHeight, false);
}

function selectForm(id) {
  const next = document.getElementById(id);
  const current = activePanel();
  if (!next || next === current) return;

  const fromHeight = current.offsetHeight;

  choices.forEach((choice) => {
    const selected = choice.getAttribute("aria-controls") === id;
    choice.classList.toggle("is-active", selected);
    choice.setAttribute("aria-selected", String(selected));
    choice.tabIndex = selected ? 0 : -1;
  });

  current.classList.remove("is-active");
  current.setAttribute("aria-hidden", "true");
  current.inert = true;

  next.classList.add("is-active");
  next.setAttribute("aria-hidden", "false");
  next.inert = false;

  if (!stage.classList.contains("is-ready") || reduceMotion) {
    setStageHeight(next.offsetHeight, false);
    return;
  }

  lockHeight = true;
  stage.style.transition = "none";
  stage.style.height = `${fromHeight}px`;
  stage.getBoundingClientRect();
  stage.style.transition = "";
  stage.style.height = `${next.offsetHeight}px`;

  const release = () => {
    lockHeight = false;
    stage.removeEventListener("transitionend", onEnd);
  };
  const onEnd = (event) => {
    if (event.propertyName !== "height") return;
    release();
  };

  stage.addEventListener("transitionend", onEnd);
  window.setTimeout(release, 700);
}

choices.forEach((choice, index) => {
  choice.addEventListener("click", () => {
    selectForm(choice.getAttribute("aria-controls"));
  });

  choice.addEventListener("keydown", (event) => {
    let target = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      target = choices[(index + 1) % choices.length];
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      target = choices[(index - 1 + choices.length) % choices.length];
    } else if (event.key === "Home") {
      target = choices[0];
    } else if (event.key === "End") {
      target = choices[choices.length - 1];
    }

    if (!target) return;
    event.preventDefault();
    selectForm(target.getAttribute("aria-controls"));
    target.focus();
  });
});

panels.forEach((panel) => {
  const active = panel.classList.contains("is-active");
  panel.setAttribute("aria-hidden", String(!active));
  panel.inert = !active;
});

syncStageHeight();
stage.classList.add("is-ready");
syncStageHeight();

window.addEventListener("resize", syncStageHeight);

if ("ResizeObserver" in window) {
  const panelObserver = new ResizeObserver(() => {
    syncStageHeight();
  });
  panels.forEach((panel) => panelObserver.observe(panel));
}

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(syncStageHeight);
}
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function fieldMessage(control) {
  if (control.type === "checkbox" || control.type === "radio") return "";

  const value = control.value.trim();

  if (control.required && value === "") return "Bitte dieses Feld ausfüllen.";
  if (!value) return "";

  if (control.type === "email" && !emailPattern.test(value)) {
    return "Bitte eine gültige E-Mail-Adresse eingeben.";
  }

  if (control.type === "tel" && value.replace(/\D/g, "").length < 6) {
    return "Bitte eine gültige Telefonnummer eingeben.";
  }

  return "";
}

function showFieldError(control, message) {
  const describedBy = (control.getAttribute("aria-describedby") || "").split(/\s+/)[0];
  const error = describedBy ? document.getElementById(describedBy) : null;
  control.classList.toggle("is-invalid", Boolean(message));
  control.setAttribute("aria-invalid", message ? "true" : "false");
  if (!error || !error.classList.contains("contact__error")) return;
  error.textContent = message;
  error.hidden = !message;
}

function validateForm(form) {
  const controls = [...form.querySelectorAll("input, textarea, select")].filter(
    (control) =>
      control.name &&
      !control.name.startsWith("_") &&
      control.type !== "hidden" &&
      control.type !== "checkbox"
  );
  let firstInvalid = null;

  controls.forEach((control) => {
    const message = fieldMessage(control);
    showFieldError(control, message);
    if (message && !firstInvalid) firstInvalid = control;
  });

  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

function syncDateUnknownState(form) {
  const dateInput = form.querySelector('input[type="date"][name="Gewünschtes Datum"]');
  const unknown = form.querySelector("#team-date-unknown");
  if (!dateInput || !unknown) return;

  if (unknown.checked) {
    dateInput.value = "";
    dateInput.disabled = true;
    showFieldError(dateInput, "");
    return;
  }

  dateInput.disabled = false;
}

function setStatus(form, type, text) {
  const status = form.querySelector(".contact__status");
  if (!status) return;
  status.classList.remove("is-success", "is-error", "is-loading");
  if (type) status.classList.add(type);
  status.textContent = text;
}

function ensureHiddenInput(form, name) {
  let input = form.querySelector(`input[name="${name}"]`);
  if (!input) {
    input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    form.appendChild(input);
  }
  return input;
}

function setSubmitting(form, submitting) {
  const submitBtn = form.querySelector(".contact__submit");
  form.classList.toggle("is-sending", submitting);
  form.dataset.sending = submitting ? "true" : "false";

  if (!submitBtn) return;

  if (submitting) {
    submitBtn.dataset.label = submitBtn.dataset.label || submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.setAttribute("aria-busy", "true");
    submitBtn.textContent = "Wird gesendet…";
    return;
  }

  submitBtn.disabled = false;
  submitBtn.removeAttribute("aria-busy");
  submitBtn.textContent = submitBtn.dataset.label || "Anfragen";
}

/**
 * Subject prefixes come from the form section, not from free text:
 * - Team panel ("Frage jetzt ein Team…") → [TEAM-ANFRAGE]
 * - Mitarbeiter panel ("Anfrage für Mitarbeiter") → [MITARBEITER-ANFRAGE]
 * Applied in the form submit handler before Formspree receives the payload
 * (static hosting has no custom server; this handler is the source of truth).
 */
const SUBJECT_PREFIX_BY_KIND = {
  "Team / Unternehmen": "[TEAM-ANFRAGE]",
  Mitarbeiter: "[MITARBEITER-ANFRAGE]",
};

function resolveSubjectPrefix(form) {
  const fromDataset = String(form.dataset.subjectPrefix || "").trim();
  if (fromDataset) return fromDataset;
  return SUBJECT_PREFIX_BY_KIND[form.dataset.kind] || "[ANFRAGE]";
}

function buildMailSubject(form) {
  // No visible Betreff field: email subject is always the section prefix only.
  return resolveSubjectPrefix(form);
}

function collectFormPayload(form) {
  const email = form.querySelector('input[type="email"]');
  const kind = form.dataset.kind || "";
  const subject = buildMailSubject(form);
  const dateInput = form.querySelector('input[type="date"][name="Gewünschtes Datum"]');
  const dateUnknown = form.querySelector("#team-date-unknown");

  ensureHiddenInput(form, "_subject").value = subject;
  ensureHiddenInput(form, "_replyto").value = email ? email.value.trim() : "";
  ensureHiddenInput(form, "Anfrageart").value = kind;
  ensureHiddenInput(form, "Seite").value = `${window.location.origin}${window.location.pathname}`;

  // Disabled date inputs are omitted from FormData; re-enable briefly or set manually.
  if (dateInput && dateUnknown?.checked) {
    dateInput.disabled = false;
  }

  const payload = new FormData(form);

  if (dateInput && dateUnknown?.checked) {
    payload.set("Gewünschtes Datum", "Noch unbekannt");
    dateInput.disabled = true;
  } else if (dateInput && !dateInput.value) {
    payload.set("Gewünschtes Datum", "Nicht angegeben");
  }

  // Formspree uses _subject as the email Betreff / subject line.
  payload.set("_subject", subject);

  // Formspree Reply-To prefers a field named email.
  if (email && email.value.trim()) {
    payload.set("email", email.value.trim());
  }

  return { payload, subject };
}

async function parseFormspreeError(response) {
  try {
    const data = await response.json();
    if (Array.isArray(data.errors) && data.errors.length) {
      return data.errors.map((item) => item.message).filter(Boolean).join(" ");
    }
    if (data.error) return String(data.error);
    if (data.message) return String(data.message);
  } catch (_) {
    /* ignore non-JSON bodies */
  }
  return "";
}

document.querySelectorAll(".contact__form").forEach((form) => {
  form.noValidate = true;
  form.method = "post";
  form.setAttribute("method", "POST");

  if (formspreeReady) {
    form.action = formspreeEndpoint;
  }

  const dateInput = form.querySelector('input[type="date"][name="Gewünschtes Datum"]');
  const dateUnknown = form.querySelector("#team-date-unknown");
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }
  if (dateUnknown) {
    dateUnknown.addEventListener("change", () => syncDateUnknownState(form));
    syncDateUnknownState(form);
  }

  form.querySelectorAll("input, textarea, select").forEach((control) => {
    if (!control.name || control.name.startsWith("_") || control.type === "hidden") return;
    if (control.type === "checkbox") return;

    const refresh = () => {
      if (!control.classList.contains("is-invalid") && control.getAttribute("aria-invalid") !== "true") {
        return;
      }
      showFieldError(control, fieldMessage(control));
    };

    control.addEventListener("input", refresh);
    control.addEventListener("change", refresh);

    control.addEventListener("blur", () => {
      if (control.value.trim() === "" && !control.classList.contains("is-invalid")) return;
      showFieldError(control, fieldMessage(control));
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (form.dataset.sending === "true") return;

    setStatus(form, "", "");
    if (!validateForm(form)) return;

    const honey = form.querySelector('[name="_gotcha"]');
    if (honey && honey.value.trim() !== "") return;

    if (!formspreeReady) {
      setStatus(
        form,
        "is-error",
        `Formspree ist noch nicht eingerichtet. Bitte schreib vorerst direkt an ${mailTo}.`
      );
      return;
    }

    setSubmitting(form, true);
    setStatus(form, "is-loading", "Deine Anfrage wird gesendet…");

    try {
      const { payload, subject } = collectFormPayload(form);
      const response = await fetch(formspreeEndpoint, {
        method: "POST",
        body: payload,
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(20000),
      });

      if (!response.ok) {
        const apiMessage = await parseFormspreeError(response);
        throw new Error(
          apiMessage ||
            `Die Anfrage konnte nicht gesendet werden. Bitte versuch es erneut oder schreib an ${mailTo}.`
        );
      }

      form.reset();
      syncDateUnknownState(form);
      form.querySelectorAll("input, textarea, select").forEach((control) => {
        if (!control.name || control.name.startsWith("_") || control.type === "hidden") return;
        if (control.type === "checkbox") return;
        showFieldError(control, "");
      });

      setStatus(
        form,
        "is-success",
        `Vielen Dank für deine Anfrage. Deine Nachricht (${subject}) wurde erfolgreich gesendet. Wir melden uns in Kürze bei dir.`
      );
    } catch (error) {
      const timedOut = error.name === "TimeoutError" || error.name === "AbortError";
      setStatus(
        form,
        "is-error",
        timedOut
          ? `Die Anfrage hat zu lange gedauert. Bitte versuch es noch einmal oder schreib an ${mailTo}.`
          : error.message ||
              `Die Anfrage konnte nicht gesendet werden. Bitte versuch es erneut oder schreib an ${mailTo}.`
      );
    } finally {
      setSubmitting(form, false);
    }
  });
});
