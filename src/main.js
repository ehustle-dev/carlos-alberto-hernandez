const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function digits(value) {
  return String(value || "").replace(/\D/g, "");
}

function setError(field, message) {
  const error = field.querySelector(".field-error");
  const control = field.querySelector("input, select, textarea");
  if (error) error.textContent = message || "";
  if (control) {
    if (message) control.setAttribute("aria-invalid", "true");
    else control.removeAttribute("aria-invalid");
  }
}

function paneValue(form) {
  return form.querySelector('input[name="cleaning"]:checked')?.value || "";
}

function syncPane(form) {
  const value = paneValue(form);
  const hint = form.querySelector(".pane-hint");
  const hints = {
    Inside: "House cleaning, room by room.",
    Outside: "Pressure washing, surface by surface.",
    Both: "The house cleaned and something washed outside.",
    "Not sure yet": "Tell us what's going on and Carlos will work out the rest.",
  };
  if (hint) hint.textContent = hints[value] || "Pick a pane to start.";
  const inside = form.querySelector(".group-inside");
  const outside = form.querySelector(".group-outside");
  if (inside) inside.hidden = !(value === "Inside" || value === "Both");
  if (outside) outside.hidden = !(value === "Outside" || value === "Both");
}

function validateForm(form) {
  let first = null;
  const mark = (field, message) => {
    if (!field) return;
    setError(field, message);
    if (message && !first) first = field.querySelector("input, select, textarea") || field;
  };

  const paneField = form.querySelector(".pane-field");
  const paneError = form.querySelector(".pane-error");
  if (paneError) paneError.textContent = paneValue(form) ? "" : "Pick a pane: Inside, Outside, Both or Not sure yet.";
  if (!paneValue(form) && !first) first = form.querySelector(".panes");

  const nameField = form.querySelector(".field-name");
  const name = nameField?.querySelector("input")?.value.trim() || "";
  mark(nameField, name ? "" : "Please add your name.");

  const phoneField = form.querySelector(".field-phone");
  const phone = digits(phoneField?.querySelector("input")?.value);
  let phoneMsg = "";
  if (!phone) phoneMsg = "Please add a phone number.";
  else if (phone.length < 10 || (phone.length === 11 && phone[0] !== "1") || phone.length > 11) {
    phoneMsg = "That number looks short. Check it has all 10 digits.";
  } else if (phone.length === 11 && phone[0] === "1") phoneMsg = "";
  else if (phone.length !== 10) phoneMsg = "That number looks short. Check it has all 10 digits.";
  mark(phoneField, phoneMsg);

  const emailField = form.querySelector(".field-email");
  const email = emailField?.querySelector("input")?.value.trim() || "";
  const emailRequired = form.dataset.emailRequired === "true";
  let emailMsg = "";
  if (emailRequired && !email) emailMsg = "That email doesn't look right. Check it and try again.";
  else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) emailMsg = "That email doesn't look right. Check it and try again.";
  mark(emailField, emailMsg);

  const zipField = form.querySelector(".field-zip");
  const zip = zipField?.querySelector("input")?.value.trim() || "";
  mark(zipField, /^\d{5}$/.test(zip) ? "" : "ZIP codes are 5 digits. Try again.");

  const surfaceNote = form.querySelector(".surface-note");
  const outsideOn = paneValue(form) === "Outside" || paneValue(form) === "Both";
  const ticked = form.querySelectorAll('input[name="surface"]:checked').length;
  if (surfaceNote) {
    surfaceNote.textContent = outsideOn && ticked === 0 ? "Tick what needs washing, or tell us below." : "";
  }

  const photoField = form.querySelector(".field-photos");
  const files = photoField?.querySelector("input")?.files;
  let photoMsg = "";
  if (files) {
    for (const file of files) {
      const okType = /image\/(jpeg|png|heic|heif)/i.test(file.type) || /\.(jpe?g|png|heic|heif)$/i.test(file.name);
      if (!okType) photoMsg = "Photos need to be JPG, PNG or HEIC.";
      else if (file.size > 8 * 1024 * 1024) photoMsg = "That photo is too big to send. Try a smaller one, or send it after Carlos replies.";
    }
  }
  mark(photoField, photoMsg);

  const honeypot = form.querySelector('input[name="bot-field"]');
  if (honeypot && honeypot.value) {
    const banner = form.closest(".house")?.querySelector(".form-error");
    if (banner) banner.hidden = false;
    return false;
  }

  if (first) {
    if (first.classList?.contains("panes")) form.querySelector(".details-toggle")?.focus();
    first.focus?.();
    return false;
  }
  return true;
}

function setupForms() {
  document.querySelectorAll(".quote-form").forEach((form) => {
    form.querySelectorAll('input[name="cleaning"]').forEach((input) => {
      input.addEventListener("change", () => syncPane(form));
    });
    syncPane(form);

    const toggle = form.querySelector(".details-toggle");
    if (toggle) {
      toggle.addEventListener("click", () => {
        const open = form.classList.toggle("is-expanded");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.textContent = open ? "Fewer details" : "Add more details";
      });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const house = form.closest(".house");
      const banner = house?.querySelector(".form-error");
      if (banner) banner.hidden = true;
      validateForm(form);
      /* Max wires sending. A valid form stays on the page until that handler exists. */
    });
  });
}

function setupZip() {
  const widget = document.querySelector(".zip-form");
  if (!widget) return;
  const input = widget.querySelector("input");
  const answer = widget.querySelector(".zip-answer");
  const link = widget.querySelector(".zip-go a");
  widget.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = input.value.trim();
    let text = "ZIP codes are 5 digits. Try again.";
    if (/^\d{5}$/.test(value)) {
      text = value === "34480" ? "That's home base." : "Send it anyway. Carlos will tell you straight away.";
      const target = document.querySelector('#quote-form input[name="zip"]');
      if (target) target.value = value;
    }
    answer.textContent = text;
    if (link) link.hidden = false;
  });
  link?.addEventListener("click", () => {
    const value = input.value.trim();
    const target = document.querySelector('#quote-form input[name="zip"]');
    if (target && /^\d{5}$/.test(value)) {
      target.value = value;
      target.focus();
    }
  });
}

function setupMenu() {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".mobile-menu");
  if (!toggle || !menu) return;
  const close = () => {
    document.body.classList.remove("menu-open");
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  };
  toggle.addEventListener("click", () => {
    const open = !document.body.classList.contains("menu-open");
    document.body.classList.toggle("menu-open", open);
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", close));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
}

function setupHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function setupBar() {
  const bar = document.querySelector(".mobile-bar");
  const hero = document.querySelector(".hero, .page-intro, .lost");
  if (!bar || !hero) return;
  const onScroll = () => {
    const past = hero.getBoundingClientRect().bottom < 80;
    bar.classList.toggle("is-on", past);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function setupSteps() {
  const steps = document.querySelectorAll(".step");
  if (!steps.length) return;
  if (reduce || !("IntersectionObserver" in window)) {
    steps.forEach((step) => step.classList.add("is-in"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-in");
    });
  }, { threshold: 0.55 });
  steps.forEach((step) => observer.observe(step));
}

function setupDraw() {
  document.querySelectorAll("[data-draw]").forEach((node) => {
    if (reduce) {
      node.classList.add("is-drawn");
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-drawn");
          observer.disconnect();
        }
      });
    }, { threshold: 0.35 });
    observer.observe(node);
  });
}

function setupPlan() {
  const plan = document.querySelector("[data-plan]");
  if (!plan) return;
  const prompt = plan.querySelector(".plan-prompt");
  const buttons = [...plan.querySelectorAll(".room-btn")];
  const articles = [...plan.querySelectorAll(".room-article")];

  const select = (room) => {
    buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.room === room)));
    articles.forEach((article) => article.classList.toggle("is-on", article.dataset.room === room));
    plan.querySelectorAll("[data-room]").forEach((node) => {
      if (node.closest(".plan-svg")) node.classList.toggle("is-on", node.dataset.room === room);
    });
    prompt?.classList.add("is-gone");
  };

  buttons.forEach((button) => button.addEventListener("click", () => select(button.dataset.room)));
  plan.querySelectorAll(".plan-svg [data-room]").forEach((node) => {
    node.addEventListener("click", () => select(node.dataset.room));
  });
}

setupHeader();
setupMenu();
setupBar();
setupForms();
setupZip();
setupSteps();
setupDraw();
setupPlan();
