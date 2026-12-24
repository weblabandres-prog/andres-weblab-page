/* =========================================================
   Andres WebLab \u00b7 app.js
   Sitio est\u00e1tico interactivo con cotizador y CTAs WhatsApp.
   ========================================================= */

const WHATSAPP_NUMBER = "18098937371";

const DEFAULT_WHATSAPP_MESSAGE =
  "Hola, vi tu p\u00e1gina web y quiero informaci\u00f3n sobre dise\u00f1o web o mantenimiento para mi negocio.";

const buildWhatsappUrl = (message) => {
  const cleanNumber = WHATSAPP_NUMBER.replace(/\D/g, "");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
};

// Mark JS as enabled so CSS can hide things only when JS is available
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const header = document.querySelector(".header");
  const scrollProgress = document.getElementById("scrollProgress");

  const menuBtn = document.getElementById("menuBtn");
  const closeMenuBtn = document.getElementById("closeMenu");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobilePanel = mobileMenu?.querySelector(".mobile-menu__panel");

  const mobileLinks = document.querySelectorAll(".mobile-link, .mobile-menu .btn");
  const desktopNavLinks = document.querySelectorAll(".desktop-nav a");
  const allInternalLinks = document.querySelectorAll('a[href^="#"]');

  const yearEl = document.getElementById("year");
  const contactForm = document.getElementById("contactForm");
  const whatsappFloat = document.querySelector(".whatsapp-float");
  const whatsappIntentLinks = document.querySelectorAll("[data-whatsapp-message]");
  const revealElements = document.querySelectorAll(".reveal");

  const cotizadorForm = document.getElementById("cotizadorForm");
  const summaryList = document.getElementById("summaryList");
  const sendQuoteBtn = document.getElementById("sendQuoteBtn");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let lastFocusedElement = null;
  let tickingScroll = false;

  /* ---------------- Mobile menu ---------------- */
  const isMenuOpen = () => mobileMenu?.classList.contains("is-open");

  const openMenu = () => {
    if (!mobileMenu || !menuBtn) return;
    lastFocusedElement = document.activeElement;
    mobileMenu.classList.add("is-open");
    mobileMenu.setAttribute("aria-hidden", "false");
    menuBtn.setAttribute("aria-expanded", "true");
    body.classList.add("menu-open");
    setTimeout(() => closeMenuBtn?.focus(), 80);
  };

  const closeMenu = () => {
    if (!mobileMenu || !menuBtn) return;
    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
    body.classList.remove("menu-open");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  };

  const trapFocusInsideMenu = (event) => {
    if (!isMenuOpen() || event.key !== "Tab" || !mobilePanel) return;
    const focusable = mobilePanel.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    }
    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  menuBtn?.addEventListener("click", () => (isMenuOpen() ? closeMenu() : openMenu()));
  closeMenuBtn?.addEventListener("click", closeMenu);
  mobileMenu?.addEventListener("click", (event) => {
    if (event.target === mobileMenu) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isMenuOpen()) closeMenu();
    trapFocusInsideMenu(event);
  });
  mobileLinks.forEach((link) => link.addEventListener("click", closeMenu));

  /* ---------------- Nav active state ---------------- */
  const updateActiveNav = (sectionId) => {
    desktopNavLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${sectionId}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  /* ---------------- Smooth scroll ---------------- */
  const smoothScrollTo = (target) => {
    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  allInternalLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetSection = document.querySelector(targetId);
      if (!targetSection) return;
      event.preventDefault();
      smoothScrollTo(targetSection);
      if (targetSection.id) {
        history.pushState(null, "", `#${targetSection.id}`);
        updateActiveNav(targetSection.id);
      }
      closeMenu();
    });
  });

  /* ---------------- Year + WhatsApp float ---------------- */
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  if (whatsappFloat) {
    whatsappFloat.href = buildWhatsappUrl(DEFAULT_WHATSAPP_MESSAGE);
    whatsappFloat.target = "_blank";
    whatsappFloat.rel = "noopener noreferrer";
  }

  whatsappIntentLinks.forEach((link) => {
    const message = link.getAttribute("data-whatsapp-message");
    if (!message) return;
    link.href = buildWhatsappUrl(message);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });

  /* ---------------- Scroll progress + header state ---------------- */
  const updateScrollState = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = percent + "%";
    header?.classList.toggle("is-scrolled", scrollTop > 24);
    tickingScroll = false;
  };

  updateScrollState();

  window.addEventListener(
    "scroll",
    () => {
      if (tickingScroll) return;
      tickingScroll = true;
      window.requestAnimationFrame(updateScrollState);
    },
    { passive: true }
  );

  /* ---------------- Contact form -> WhatsApp ---------------- */
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const projectType = String(formData.get("projectType") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !phone || !email || !message) {
      contactForm.reportValidity();
      return;
    }

    const whatsappMessage = [
      "Hola, vi tu p\u00e1gina web y quiero una propuesta.",
      "",
      `Nombre: ${name}`,
      `WhatsApp: ${phone}`,
      `Correo: ${email}`,
      `Tipo de proyecto: ${projectType || "No especificado"}`,
      "",
      "Idea del proyecto:",
      message,
    ].join("\n");

    window.open(buildWhatsappUrl(whatsappMessage), "_blank", "noopener,noreferrer");
    contactForm.reset();
  });

  /* ---------------- Reveal animations ---------------- */
  if ("IntersectionObserver" in window && revealElements.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            // Slight stagger when several elements appear together
            const delay = Math.min(index * 60, 240);
            setTimeout(() => entry.target.classList.add("is-visible"), delay);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -60px 0px",
      }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------------- Section active observer ---------------- */
  const sections = Array.from(desktopNavLinks)
    .map((link) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return null;
      return document.getElementById(href.slice(1));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length && desktopNavLinks.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) updateActiveNav(visible.target.id);
      },
      {
        threshold: [0.3, 0.6],
        rootMargin: "-20% 0px -45% 0px",
      }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ---------------- COTIZADOR ---------------- */
  if (cotizadorForm) {
    const selected = (name) =>
      Array.from(cotizadorForm.querySelectorAll(`input[name="${name}"]:checked`), (input) => input.value);

    const updateSummary = () => {
      if (!summaryList) return;
      const items = [
        ...selected("base"),
        ...selected("extra").map((extra) => `+ ${extra}`),
        ...selected("maintenance"),
        ...selected("urgency"),
      ];
      summaryList.innerHTML = items.map((item) => `<li><span>${item}</span></li>`).join("");
    };

    cotizadorForm.addEventListener("change", updateSummary);
    updateSummary();

    sendQuoteBtn?.addEventListener("click", () => {
      const extras = selected("extra");
      const message = [
        "Hola Andres, quiero cotizar este proyecto:",
        "",
        `\u2022 Tipo de proyecto: ${selected("base")[0] || "No especificado"}`,
        `\u2022 Extras: ${extras.length ? extras.join(", ") : "ninguno"}`,
        `\u2022 Mantenimiento: ${selected("maintenance")[0] || "No especificado"}`,
        `\u2022 Entrega: ${selected("urgency")[0] || "No especificado"}`,
      ].join("\n");
      window.open(buildWhatsappUrl(message), "_blank", "noopener,noreferrer");
    });
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("demoForm");
  if (!form) return;
  const { biz, kind } = form.elements;
  const color = () => form.querySelector('input[name="color"]:checked');
  const set = (id, text) => (document.getElementById(id).textContent = text);
  const update = () => {
    const option = kind.selectedOptions[0];
    set("demoName", biz.value.trim() || "Tu Negocio");
    set("demoLine", option.dataset.line);
    set("demoBtn", option.dataset.btn);
    document.querySelector(".phone").style.setProperty("--c", color().value);
  };
  const logo = document.getElementById("demoLogo");
  logo.addEventListener("change", () => {
    const img = document.getElementById("demoImg");
    const file = logo.files[0];
    img.hidden = !file;
    if (file) img.src = URL.createObjectURL(file);
  });
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  update();
  document.getElementById("demoSend").addEventListener("click", () => {
    const message = `Hola Andres, quiero una página para mi negocio.\nNombre: ${biz.value.trim() || "por definir"}\nTipo: ${kind.value}\nColor: ${color().dataset.name}${logo.files[0] ? "\nTengo logo, te lo envío por aquí." : ""}`;
    window.open(buildWhatsappUrl(message), "_blank", "noopener,noreferrer");
  });
});
