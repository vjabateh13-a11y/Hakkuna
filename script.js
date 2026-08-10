/* =====================================================================
   HAKUNA MATAATA HOLDINGS INC. — MAIN SCRIPT
   Premium interactive behavior layer for index.html / style.css
   Vanilla JS + GSAP/ScrollTrigger (progressive enhancement)
===================================================================== */

/* =====================================================================
   01. CONFIGURATION
===================================================================== */

// EmailJS credentials — replace placeholders with real values from
// https://dashboard.emailjs.com before going live.
const EMAILJS_PUBLIC_KEY = "YOUR_PUBLIC_KEY";
const EMAILJS_SERVICE_ID = "YOUR_SERVICE_ID";
const EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID";

// Optional second template for the newsletter form. Leave as placeholder
// to keep the newsletter in "coming soon" mode (see section 16).
const EMAILJS_NEWSLETTER_TEMPLATE_ID = "YOUR_NEWSLETTER_TEMPLATE_ID";

const COMPANY_EMAIL = "Hakunamataataholdings@gmail.com";
const WHATSAPP_NUMBER = "231771651765";
const WHATSAPP_BASE_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
const WHATSAPP_DEFAULT_GREETING =
  "Hello Hakuna Mataata Holdings. I visited your website and would like to discuss a project.";

const SITE = {
  headerScrollThreshold: 40,
  backToTopThreshold: 600,
  submissionCooldownMs: 15000,
  // Single source of truth for the desktop <-> mobile nav breakpoint.
  // Must match the CSS breakpoint used to hide .main-nav / show .hamburger.
  mobileBreakpoint: 1024,
  isTouch: window.matchMedia("(pointer: coarse)").matches,
  isFinePointer: window.matchMedia("(pointer: fine)").matches,
  prefersReducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  mobileMql: window.matchMedia("(max-width: 1024px)"),
  isMobileWidth: window.matchMedia("(max-width: 1024px)").matches,
  gsapReady: typeof window.gsap !== "undefined",
  scrollTriggerReady: typeof window.ScrollTrigger !== "undefined",
};

/* =====================================================================
   02. DOM REFERENCES
===================================================================== */

const dom = {
  preloader: document.getElementById("preloader"),
  topbar: document.getElementById("topbar"),
  header: document.getElementById("siteHeader"),
  hamburgerBtn: document.getElementById("hamburgerBtn"),
  mobileNav: document.getElementById("mobileNav"),
  mobileNavOverlay: document.getElementById("mobileNavOverlay"),
  mainNavLinks: Array.from(document.querySelectorAll(".main-nav a")),
  mobileNavLinks: Array.from(document.querySelectorAll(".mobile-nav a")),
  allNavLinks: Array.from(document.querySelectorAll('a[href^="#"]')),
  backToTopBtn: document.getElementById("backToTop"),
  inquiryForm: document.getElementById("inquiryForm"),
  formStatus: document.getElementById("formStatus"),
  whatsappBtn: document.getElementById("sendViaWhatsapp"),
  newsletterForm: document.getElementById("newsletterForm"),
  sections: Array.from(document.querySelectorAll("main section[id]")),
  heroHex: {
    hex1: document.querySelector(".hex-1"),
    hex2: document.querySelector(".hex-2"),
    hex3: document.querySelector(".hex-3"),
    hex4: document.querySelector(".hex-4"),
    hex5: document.querySelector(".hex-5"),
    dots: Array.from(document.querySelectorAll(".floating-dot")),
  },
};

const gsapAvailable = SITE.gsapReady && !!window.gsap;
const scrollTriggerAvailable = gsapAvailable && SITE.scrollTriggerReady && !!window.ScrollTrigger;

if (gsapAvailable && scrollTriggerAvailable) {
  gsap.registerPlugin(ScrollTrigger);
}

/* =====================================================================
   03. UTILITY FUNCTIONS
===================================================================== */

/** Debounce a function call. */
function debounce(fn, wait = 150) {
  let timeout;
  return function debounced(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn.apply(this, args), wait);
  };
}

/** Throttle a function using requestAnimationFrame. */
function rafThrottle(fn) {
  let ticking = false;
  return function throttled(...args) {
    if (!ticking) {
      requestAnimationFrame(() => {
        fn.apply(this, args);
        ticking = false;
      });
      ticking = true;
    }
  };
}

/** Safe query helper — never throws if the element is missing. */
function safeQuery(selector, root = document) {
  try {
    return root.querySelector(selector);
  } catch (err) {
    return null;
  }
}

function safeQueryAll(selector, root = document) {
  try {
    return Array.from(root.querySelectorAll(selector));
  } catch (err) {
    return [];
  }
}

/** Reasonable, permissive email validation (supports international domains). */
function isValidEmail(value) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return re.test(String(value).trim());
}

/** Wraps a function so a thrown error can never break the whole script. */
function guarded(fn, label = "script") {
  return function guardedFn(...args) {
    try {
      return fn.apply(this, args);
    } catch (err) {
      console.error(`[HMH] ${label} failed:`, err);
      return undefined;
    }
  };
}

/* =====================================================================
   04. PRELOADER
===================================================================== */

function initPreloader() {
  if (!dom.preloader) return;

  const finishPreload = () => {
    dom.preloader.classList.add("is-hidden");
    document.body.classList.remove("is-loading");
    setTimeout(() => {
      if (dom.preloader && dom.preloader.parentNode) {
        dom.preloader.setAttribute("aria-hidden", "true");
      }
    }, 700);
    runHeroEntrance();
  };

  document.body.classList.add("is-loading");

  if (!gsapAvailable || SITE.prefersReducedMotion) {
    // Fallback: hide preloader quickly without animation.
    window.setTimeout(finishPreload, SITE.prefersReducedMotion ? 200 : 900);
    return;
  }

  const logo = safeQuery(".preloader-logo");
  const name = safeQuery(".preloader-name");
  const barFill = safeQuery(".preloader-bar-fill");
  const tagline = safeQuery(".preloader-tagline");

  const tl = gsap.timeline({
    defaults: { ease: "power2.out" },
    onComplete: finishPreload,
  });

  if (logo) tl.fromTo(logo, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.6 });
  if (name) tl.fromTo(name, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, "-=0.25");
  if (barFill) tl.fromTo(barFill, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power1.inOut", transformOrigin: "left" }, "-=0.1");
  if (tagline) tl.fromTo(tagline, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45 }, "-=0.3");

  tl.to({}, { duration: 0.25 }); // brief hold so the sequence doesn't feel rushed
  tl.to(dom.preloader, { opacity: 0, duration: 0.5, ease: "power2.inOut" });

  // Safety net: never let visitors wait more than ~4s even if something stalls.
  window.setTimeout(() => {
    if (dom.preloader && !dom.preloader.classList.contains("is-hidden")) {
      tl.kill();
      finishPreload();
    }
  }, 4000);
}

/* =====================================================================
   05. NAVIGATION (header, mobile nav, active section)
===================================================================== */

function initHeaderScrollState() {
  if (!dom.header) return;

  const updateHeader = () => {
    const scrolled = window.scrollY > SITE.headerScrollThreshold;
    dom.header.classList.toggle("is-scrolled", scrolled);
  };

  updateHeader();
  window.addEventListener("scroll", rafThrottle(updateHeader), { passive: true });
}

// Remembered scroll offset while the body is locked, so we can restore the
// exact page position when the mobile menu closes (position:fixed technique,
// which is the only reliable way to stop background scroll on iOS Safari).
let lockedScrollY = 0;

function lockBodyScroll(lock) {
  const { body } = document;
  if (lock) {
    lockedScrollY = window.scrollY || window.pageYOffset || 0;
    body.style.position = "fixed";
    body.style.top = `-${lockedScrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.classList.add("nav-open");
  } else {
    body.style.position = "";
    body.style.top = "";
    body.style.left = "";
    body.style.right = "";
    body.classList.remove("nav-open");
    // Restore the exact scroll position without an animated/smooth jump.
    window.scrollTo({ top: lockedScrollY, left: 0, behavior: "auto" });
  }
}

function initMobileNav() {
  const { hamburgerBtn, mobileNav, mobileNavOverlay } = dom;
  if (!hamburgerBtn || !mobileNav) return;

  const focusableSelector =
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const setInertWhenClosed = (isOpen) => {
    // Keep hidden nav links out of the tab order. `inert` covers modern
    // browsers; the tabindex fallback covers older Safari/Firefox.
    if (isOpen) {
      mobileNav.removeAttribute("inert");
    } else if ("inert" in HTMLElement.prototype) {
      mobileNav.setAttribute("inert", "");
    }
    safeQueryAll(focusableSelector, mobileNav).forEach((el) => {
      if (isOpen) el.removeAttribute("tabindex");
      else el.setAttribute("tabindex", "-1");
    });
  };

  const openMenu = () => {
    if (mobileNav.classList.contains("is-open")) return;
    mobileNav.classList.add("is-open");
    mobileNav.setAttribute("aria-hidden", "false");
    if (mobileNavOverlay) {
      mobileNavOverlay.classList.add("is-open");
      mobileNavOverlay.setAttribute("aria-hidden", "false");
    }
    hamburgerBtn.setAttribute("aria-expanded", "true");
    hamburgerBtn.setAttribute("aria-label", "Close menu");
    setInertWhenClosed(true);
    lockBodyScroll(true);
    const firstLink = safeQuery("a", mobileNav);
    if (firstLink) firstLink.focus({ preventScroll: true });
  };

  const closeMenu = ({ returnFocus = false } = {}) => {
    if (!mobileNav.classList.contains("is-open")) return;
    mobileNav.classList.remove("is-open");
    mobileNav.setAttribute("aria-hidden", "true");
    if (mobileNavOverlay) {
      mobileNavOverlay.classList.remove("is-open");
      mobileNavOverlay.setAttribute("aria-hidden", "true");
    }
    hamburgerBtn.setAttribute("aria-expanded", "false");
    hamburgerBtn.setAttribute("aria-label", "Open menu");
    setInertWhenClosed(false);
    lockBodyScroll(false);
    if (returnFocus) hamburgerBtn.focus({ preventScroll: true });
  };

  const toggleMenu = () => {
    const isOpen = mobileNav.classList.contains("is-open");
    if (isOpen) closeMenu({ returnFocus: true });
    else openMenu();
  };

  // Single click listener; guarded so a stray error elsewhere can't disable
  // the hamburger, and won't create duplicate handlers on re-init.
  hamburgerBtn.addEventListener("click", guarded(toggleMenu, "toggleMenu"));

  // Closing via a nav link is handled here; the actual smooth-scroll to the
  // target section is handled separately by initSmoothScrolling().
  // dom.mobileNavLinks already matches every `.mobile-nav a`, which covers
  // the nav items as well as the "Start a Conversation" and "WhatsApp Us"
  // CTAs, so one listener set is enough — no duplicate handlers needed.
  dom.mobileNavLinks.forEach((link) => {
    link.addEventListener("click", () => closeMenu());
  });

  // Tap/click the backdrop to close.
  if (mobileNavOverlay) {
    mobileNavOverlay.addEventListener(
      "click",
      guarded(() => closeMenu(), "mobileNavOverlay click")
    );
  }

  // Escape closes the menu and returns focus to the hamburger button.
  document.addEventListener(
    "keydown",
    guarded((e) => {
      if (e.key !== "Escape" || !mobileNav.classList.contains("is-open")) return;
      closeMenu({ returnFocus: true });
    }, "handleEscape")
  );

  // Lightweight focus trap: while open, Tab/Shift+Tab cycle within the drawer
  // (hamburger button counts as part of the trapped set so it stays reachable).
  document.addEventListener(
    "keydown",
    guarded((e) => {
      if (e.key !== "Tab" || !mobileNav.classList.contains("is-open")) return;
      const focusable = [
        hamburgerBtn,
        ...safeQueryAll(focusableSelector, mobileNav),
      ].filter(Boolean);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }, "trapFocus")
  );

  // Close the menu automatically if the viewport grows past the shared
  // mobile breakpoint (e.g. rotating a tablet, or resizing past 1024px).
  // matchMedia's change event fires immediately and reliably for this,
  // including on orientation change, without relying on a second value.
  const handleBreakpointChange = guarded((e) => {
    if (!e.matches && mobileNav.classList.contains("is-open")) {
      closeMenu();
    }
  }, "handleResize");

  if (typeof SITE.mobileMql.addEventListener === "function") {
    SITE.mobileMql.addEventListener("change", handleBreakpointChange);
  } else if (typeof SITE.mobileMql.addListener === "function") {
    // Safari <14 fallback.
    SITE.mobileMql.addListener(handleBreakpointChange);
  }

  // Belt-and-braces resize handler for browsers/edge cases where the
  // matchMedia change event above doesn't fire (e.g. some in-app browsers).
  window.addEventListener(
    "resize",
    debounce(() => {
      if (
        window.innerWidth > SITE.mobileBreakpoint &&
        mobileNav.classList.contains("is-open")
      ) {
        closeMenu();
      }
    }, 150)
  );

  // Start with hidden nav links out of the tab order.
  setInertWhenClosed(false);
}

function initActiveSectionNav() {
  if (!("IntersectionObserver" in window) || dom.sections.length === 0) return;

  const setActive = (id) => {
    dom.mainNavLinks.forEach((link) => {
      const match = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", match);
      if (match) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    },
    { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
  );

  dom.sections.forEach((section) => observer.observe(section));
}

/* =====================================================================
   06. SMOOTH SCROLLING
===================================================================== */

function getHeaderOffset() {
  const topbarHeight = dom.topbar ? dom.topbar.getBoundingClientRect().height : 0;
  const headerHeight = dom.header ? dom.header.getBoundingClientRect().height : 0;
  // Topbar can scroll away with the page, so measure only what's currently sticky.
  return headerHeight + (window.scrollY < topbarHeight ? 0 : 0) + 16;
}

function initSmoothScrolling() {
  dom.allNavLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || href === "#" || href.length < 2) return;

    link.addEventListener("click", (e) => {
      const target = safeQuery(href);
      if (!target) return; // let the browser handle it normally

      e.preventDefault();
      const offset = getHeaderOffset();
      const top = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({
        top,
        behavior: SITE.prefersReducedMotion ? "auto" : "smooth",
      });

      // Move focus for accessibility once the scroll settles.
      window.setTimeout(() => {
        if (!target.hasAttribute("tabindex")) {
          target.setAttribute("tabindex", "-1");
        }
        target.focus({ preventScroll: true });
      }, SITE.prefersReducedMotion ? 0 : 500);
    });
  });
}

/* =====================================================================
   07. GSAP ANIMATIONS — HERO ENTRANCE
===================================================================== */

function runHeroEntrance() {
  if (!gsapAvailable || SITE.prefersReducedMotion) return;

  const eyebrow = safeQuery(".hero .eyebrow");
  const headlineLines = safeQueryAll(".hero-headline .line");
  const sub = safeQuery(".hero-sub");
  const ctas = safeQuery(".hero-ctas");
  const hexes = safeQueryAll(".hex");
  const dots = safeQueryAll(".floating-dot");
  const lines = safeQueryAll(".line-draw");
  const scrollIndicator = safeQuery(".scroll-indicator");

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  if (eyebrow) tl.fromTo(eyebrow, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, 0.1);
  if (headlineLines.length) {
    tl.fromTo(
      headlineLines,
      { opacity: 0, y: 34 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 },
      0.25
    );
  }
  if (sub) tl.fromTo(sub, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7 }, 0.65);
  if (ctas) tl.fromTo(ctas.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0.8);
  if (hexes.length) {
    tl.fromTo(
      hexes,
      { opacity: 0, scale: 0.9, y: 24 },
      { opacity: 1, scale: 1, y: 0, duration: 0.9, stagger: 0.09, ease: "power2.out" },
      0.5
    );
  }
  if (dots.length) tl.fromTo(dots, { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.1 }, 1.1);
  if (lines.length) {
    tl.fromTo(
      lines,
      { opacity: 0, drawProgress: 0 },
      { opacity: 0.6, duration: 0.8, stagger: 0.15 },
      1.0
    );
  }
  if (scrollIndicator) tl.fromTo(scrollIndicator, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 1.3);

  initHeroParallax();
}

/* =====================================================================
   HERO IMAGE MOVEMENT (subtle float / parallax)
===================================================================== */

function initHeroParallax() {
  if (!gsapAvailable || SITE.prefersReducedMotion || SITE.isMobileWidth) return;

  const { hex1, hex2, hex3, hex4, hex5, dots } = dom.heroHex;

  if (hex1) gsap.to(hex1, { y: -14, duration: 4.5, ease: "sine.inOut", repeat: -1, yoyo: true });
  if (hex2) gsap.to(hex2, { x: 10, duration: 5, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 0.3 });
  if (hex3) gsap.to(hex3, { rotate: 2, duration: 6, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 0.6 });
  if (hex4) gsap.to(hex4, { y: 10, x: -6, duration: 5.5, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 0.2 });
  if (hex5) gsap.to(hex5, { rotate: -1.5, duration: 7, ease: "sine.inOut", repeat: -1, yoyo: true });

  dots.forEach((dot, i) => {
    gsap.to(dot, {
      y: i % 2 === 0 ? -10 : 10,
      x: i % 2 === 0 ? 6 : -6,
      duration: 4 + i,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
      delay: i * 0.2,
    });
  });
}

/* =====================================================================
   08. SCROLL REVEALS
===================================================================== */

function initScrollReveals() {
  if (SITE.prefersReducedMotion) return;

  if (gsapAvailable && scrollTriggerAvailable) {
    initGsapScrollReveals();
  } else {
    initFallbackScrollReveals();
  }
}

function initGsapScrollReveals() {
  const revealConfigs = [
    { selector: ".section-label", y: 16, duration: 0.6 },
    { selector: ".section-headline", y: 28, duration: 0.75 },
    { selector: ".section-text", y: 22, duration: 0.7 },
  ];

  revealConfigs.forEach(({ selector, y, duration }) => {
    safeQueryAll(selector).forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none none" },
        }
      );
    });
  });

  const staggerGroups = [
    ".capabilities-grid .cap-card",
    ".values-grid .value-card",
    ".team-grid .team-card",
    ".model-grid .model-card",
    ".impact-grid .impact-card",
    ".why-list .why-item",
    ".cs-grid .cs-item",
    ".cs-grid-icons .cs-icon-card",
    ".product-grid .product-card",
  ];

  staggerGroups.forEach((selector) => {
    const items = safeQueryAll(selector);
    if (!items.length) return;
    const container = items[0].closest("[class$='-grid'], [class*='grid']") || items[0].parentElement;
    gsap.fromTo(
      items,
      { opacity: 0, y: 30, scale: 0.97 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.65,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: container, start: "top 85%", toggleActions: "play none none none" },
      }
    );
  });

  // Sector cards — quick scale + fade, slightly faster stagger for density.
  safeQueryAll(".sectors-grid").forEach((grid) => {
    const cards = safeQueryAll(".sector-card", grid);
    if (!cards.length) return;
    gsap.fromTo(
      cards,
      { opacity: 0, scale: 0.96 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.55,
        stagger: 0.05,
        ease: "power2.out",
        scrollTrigger: { trigger: grid, start: "top 88%", toggleActions: "play none none none" },
      }
    );
  });

  // Image reveal masks.
  safeQueryAll(".image-reveal").forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      onEnter: () => {
        el.classList.add("is-visible");
        const img = safeQuery("img", el);
        if (img) {
          gsap.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 1, ease: "power2.out", delay: 0.15 });
        }
      },
      once: true,
    });
  });

  // Generic .reveal-* utility classes present in the stylesheet.
  safeQueryAll(".reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-scale, .fade-in").forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      onEnter: () => el.classList.add("is-visible"),
      once: true,
    });
  });

  // Contact form + footer.
  const contactForm = safeQuery(".contact-form-wrap");
  if (contactForm) {
    gsap.fromTo(
      contactForm,
      { opacity: 0, y: 26 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: { trigger: contactForm, start: "top 85%", toggleActions: "play none none none" },
      }
    );
  }
  const footerGrid = safeQuery(".footer-grid");
  if (footerGrid) {
    gsap.fromTo(
      footerGrid.children,
      { opacity: 0, y: 22 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: footerGrid, start: "top 92%", toggleActions: "play none none none" },
      }
    );
  }

  initTextReveal();
  initTimelineScrollBehavior();
  initConnectImplementTransform();
}

/** No-GSAP fallback using IntersectionObserver + the CSS .is-visible hooks. */
function initFallbackScrollReveals() {
  if (!("IntersectionObserver" in window)) {
    safeQueryAll(".reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-scale, .fade-in, .image-reveal").forEach(
      (el) => el.classList.add("is-visible")
    );
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  safeQueryAll(
    ".reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-scale, .fade-in, .image-reveal, .cap-card, .value-card, .team-card, .sector-card"
  ).forEach((el) => observer.observe(el));
}

/* =====================================================================
   TEXT REVEAL — [data-reveal-text]
===================================================================== */

function initTextReveal() {
  const targets = safeQueryAll("[data-reveal-text]");
  if (!targets.length) return;

  targets.forEach((el) => {
    // Preserve original text for screen readers; animate a visual clone of words.
    const originalText = el.textContent;
    const words = originalText.split(/\s+/).filter(Boolean);
    if (!words.length) return;

    el.setAttribute("aria-label", originalText);
    el.innerHTML = words
      .map((word) => `<span class="reveal-word" style="display:inline-block; opacity:0; transform:translateY(100%);" aria-hidden="true">${word}&nbsp;</span>`)
      .join("");

    const wordSpans = safeQueryAll(".reveal-word", el);

    if (!gsapAvailable) {
      wordSpans.forEach((span) => {
        span.style.opacity = "1";
        span.style.transform = "none";
      });
      return;
    }

    const animation = () =>
      gsap.to(wordSpans, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.03,
        ease: "power2.out",
      });

    if (scrollTriggerAvailable) {
      ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        onEnter: animation,
        once: true,
      });
    } else {
      animation();
    }
  });
}

/* =====================================================================
   09. COUNTER ANIMATION
===================================================================== */

function initCounters() {
  const counterEls = safeQueryAll("[data-counter]");
  if (!counterEls.length) return;

  const animateCounter = (el) => {
    const raw = el.getAttribute("data-counter") || el.textContent;
    const numericMatch = raw.match(/\d+/);
    if (!numericMatch) return;

    const targetValue = parseInt(numericMatch[0], 10);
    const isYear = targetValue >= 1900 && targetValue <= 2100 && numericMatch[0].length === 4;

    if (isYear || !gsapAvailable || SITE.prefersReducedMotion) {
      // Years read oddly counting from zero — use a settle/fade treatment instead.
      if (gsapAvailable && !SITE.prefersReducedMotion) {
        gsap.fromTo(el, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" });
      }
      el.textContent = raw;
      return;
    }

    const counterObj = { value: 0 };
    gsap.to(counterObj, {
      value: targetValue,
      duration: 1.4,
      ease: "power1.out",
      onUpdate: () => {
        el.textContent = raw.replace(numericMatch[0], Math.round(counterObj.value).toString());
      },
      onComplete: () => {
        el.textContent = raw;
      },
    });
  };

  if (scrollTriggerAvailable) {
    counterEls.forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        onEnter: () => animateCounter(el),
        once: true,
      });
    });
  } else if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counterEls.forEach((el) => observer.observe(el));
  } else {
    counterEls.forEach(animateCounter);
  }
}

/* =====================================================================
   10. INTERACTIVE CARDS (tilt + magnetic buttons + custom cursor)
===================================================================== */

function initCardTilt() {
  if (SITE.isTouch || !SITE.isFinePointer || SITE.prefersReducedMotion) return;

  const cards = safeQueryAll(".cap-card, .value-card, .model-card, .product-card");
  const MAX_ROTATE = 2;

  cards.forEach((card) => {
    let bounds;

    const handleMove = (e) => {
      bounds = bounds || card.getBoundingClientRect();
      const relX = (e.clientX - bounds.left) / bounds.width;
      const relY = (e.clientY - bounds.top) / bounds.height;
      const rotateY = (relX - 0.5) * MAX_ROTATE * 2;
      const rotateX = (0.5 - relY) * MAX_ROTATE * 2;

      if (gsapAvailable) {
        gsap.to(card, {
          rotateX,
          rotateY,
          transformPerspective: 800,
          duration: 0.4,
          ease: "power2.out",
        });
      }
    };

    const reset = () => {
      bounds = null;
      if (gsapAvailable) {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.5, ease: "power2.out" });
      }
    };

    card.addEventListener("mouseenter", () => (bounds = card.getBoundingClientRect()));
    card.addEventListener("mousemove", handleMove);
    card.addEventListener("mouseleave", reset);
  });
}

function initMagneticButtons() {
  if (SITE.isTouch || SITE.prefersReducedMotion || !gsapAvailable) return;

  const magneticEls = safeQueryAll("[data-magnetic]");
  const MAX_TRANSLATE = 7;

  magneticEls.forEach((el) => {
    const handleMove = (e) => {
      const bounds = el.getBoundingClientRect();
      const relX = (e.clientX - bounds.left) / bounds.width - 0.5;
      const relY = (e.clientY - bounds.top) / bounds.height - 0.5;

      gsap.to(el, {
        x: relX * MAX_TRANSLATE * 2,
        y: relY * MAX_TRANSLATE * 2,
        duration: 0.3,
        ease: "power2.out",
      });
    };

    const reset = () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.4, ease: "power2.out" });
    };

    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", reset);
  });
}

function initCustomCursor() {
  if (SITE.isTouch || !SITE.isFinePointer || SITE.isMobileWidth || SITE.prefersReducedMotion) return;

  const cursor = document.createElement("div");
  cursor.className = "custom-cursor";
  cursor.setAttribute("aria-hidden", "true");
  document.body.appendChild(cursor);
  document.body.classList.add("has-custom-cursor");

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let cursorX = mouseX;
  let cursorY = mouseY;

  const render = () => {
    cursorX += (mouseX - cursorX) * 0.18;
    cursorY += (mouseY - cursorY) * 0.18;
    cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);

  window.addEventListener(
    "mousemove",
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    },
    { passive: true }
  );

  const hoverTargets = safeQueryAll("a, button, .cap-card, .sector-card, [data-magnetic]");
  hoverTargets.forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
  });

  const viewTargets = safeQueryAll(".sector-card img, .project-media img, .flagship-media img");
  viewTargets.forEach((img) => {
    img.addEventListener("mouseenter", () => cursor.classList.add("is-view"));
    img.addEventListener("mouseleave", () => cursor.classList.remove("is-view"));
  });

  document.addEventListener("mouseleave", () => cursor.style.opacity = "0");
  document.addEventListener("mouseenter", () => cursor.style.opacity = "1");
}

/* =====================================================================
   SECTOR HOVER EFFECT
===================================================================== */

function initSectorHover() {
  if (SITE.isTouch || !SITE.isFinePointer) return;

  safeQueryAll(".sector-card").forEach((card) => {
    const img = safeQuery("img", card);
    if (!img || !gsapAvailable) return;

    card.addEventListener("mousemove", (e) => {
      const bounds = card.getBoundingClientRect();
      const relX = (e.clientX - bounds.left) / bounds.width - 0.5;
      const relY = (e.clientY - bounds.top) / bounds.height - 0.5;

      gsap.to(img, {
        x: relX * 12,
        y: relY * 12,
        duration: 0.5,
        ease: "power2.out",
      });
    });

    card.addEventListener("mouseleave", () => {
      gsap.to(img, { x: 0, y: 0, duration: 0.6, ease: "power2.out" });
    });
  });
}

/* =====================================================================
   11. TEAM INTERACTIONS
===================================================================== */

function initTeamSocialLinks() {
  const socialLinks = safeQueryAll(".team-social a, .footer-social a, .topbar-social a");

  socialLinks.forEach((link) => {
    const href = link.getAttribute("href");
    const isPlaceholder = !href || href.trim() === "#" || href.trim() === "";

    if (isPlaceholder) {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        console.warn("Social link placeholder — add real URL.");
      });
    }
    // Real URLs (LinkedIn, WhatsApp, mailto, etc.) are left to behave normally.
  });
}

/* =====================================================================
   12. PROJECT SYSTEM TIMELINE (process-timeline)
===================================================================== */

function initTimelineScrollBehavior() {
  const steps = safeQueryAll(".process-step");
  if (!steps.length) return;

  if (gsapAvailable && scrollTriggerAvailable) {
    gsap.fromTo(
      steps,
      { opacity: 0, y: 26 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".process-timeline",
          start: "top 82%",
          toggleActions: "play none none none",
        },
      }
    );

    steps.forEach((step) => {
      ScrollTrigger.create({
        trigger: step,
        start: "top 70%",
        end: "bottom 40%",
        onToggle: (self) => step.classList.toggle("is-active-step", self.isActive),
      });
    });
  } else if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-active-step", entry.isIntersecting);
        });
      },
      { threshold: 0.5 }
    );
    steps.forEach((step) => observer.observe(step));
  }

  // Approach timeline (numbered list, similar treatment).
  const approachSteps = safeQueryAll(".approach-timeline li");
  if (approachSteps.length && gsapAvailable && scrollTriggerAvailable) {
    gsap.fromTo(
      approachSteps,
      { opacity: 0, x: -24 },
      {
        opacity: 1,
        x: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".approach-timeline",
          start: "top 85%",
          toggleActions: "play none none none",
        },
      }
    );
  }
}

/* =====================================================================
   CONNECT / IMPLEMENT / TRANSFORM
===================================================================== */

function initConnectImplementTransform() {
  const items = safeQueryAll(".cit-item");
  if (!items.length || !gsapAvailable) return;

  items.forEach((item, i) => {
    const heading = safeQuery("h2", item);
    const copy = safeQuery("p", item);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: item,
        start: "top 78%",
        toggleActions: "play none none none",
      },
    });

    if (heading) {
      tl.fromTo(
        heading,
        { opacity: 0, x: i % 2 === 0 ? -30 : 30, letterSpacing: "0.02em" },
        { opacity: 1, x: 0, duration: 0.7, ease: "power3.out" }
      );
    }
    if (copy) {
      tl.fromTo(copy, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, "-=0.3");
    }
  });
}

/* =====================================================================
   FLAGSHIP PROJECT METRICS
===================================================================== */

function initFlagshipProject() {
  const metrics = safeQueryAll(".fm-item");
  const media = safeQuery(".flagship-media");

  if (metrics.length && gsapAvailable) {
    const trigger = scrollTriggerAvailable
      ? { scrollTrigger: { trigger: ".flagship-metrics", start: "top 85%", toggleActions: "play none none none" } }
      : {};

    gsap.fromTo(
      metrics,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.12, ease: "power2.out", ...trigger }
    );
  }

  const meta = safeQueryAll(".flagship-meta > div");
  if (meta.length && gsapAvailable) {
    const trigger = scrollTriggerAvailable
      ? { scrollTrigger: { trigger: ".flagship-meta", start: "top 85%", toggleActions: "play none none none" } }
      : {};
    gsap.fromTo(
      meta,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out", ...trigger }
    );
  }

  // Subtle parallax on the two project images — the status text ("Currently
  // in Implementation") is never modified programmatically.
  if (media && gsapAvailable && !SITE.prefersReducedMotion && !SITE.isMobileWidth && scrollTriggerAvailable) {
    const images = safeQueryAll("img", media);
    images.forEach((img, i) => {
      gsap.to(img, {
        y: i % 2 === 0 ? -18 : 18,
        ease: "none",
        scrollTrigger: {
          trigger: media,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    });
  }
}

/* =====================================================================
   13. WHATSAPP
===================================================================== */

function buildWhatsAppMessage(fields) {
  const {
    fullName, company, email, phone, country,
    sector, inquiryType, budget, subject, message, preferredContact,
  } = fields;

  const lines = [
    "Hello Hakuna Mataata Holdings,",
    "",
    "I would like to make an inquiry through your website.",
    "",
    `Name: ${fullName || "-"}`,
    `Company: ${company || "-"}`,
    `Email: ${email || "-"}`,
    `Phone: ${phone || "-"}`,
    `Country: ${country || "-"}`,
    `Sector: ${sector || "-"}`,
    `Inquiry Type: ${inquiryType || "-"}`,
    `Budget: ${budget || "-"}`,
    `Subject: ${subject || "-"}`,
    "",
    "Project / Inquiry Details:",
    message || "-",
    "",
    "Preferred Contact Method:",
    preferredContact || "-",
    "",
    "Thank you.",
  ];

  return lines.join("\n");
}

function openWhatsApp(message) {
  const url = `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function initWhatsAppFormButton() {
  if (!dom.whatsappBtn || !dom.inquiryForm) return;

  dom.whatsappBtn.addEventListener(
    "click",
    guarded(() => {
      const fields = collectFormFields(dom.inquiryForm);
      const requiredCheck = validateRequiredForWhatsApp(fields);

      if (!requiredCheck.valid) {
        showFormStatus(`Please complete: ${requiredCheck.missing.join(", ")}.`, "error");
        const firstInvalid = dom.inquiryForm.querySelector(`[name="${requiredCheck.firstField}"]`);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const message = buildWhatsAppMessage(fields);
      openWhatsApp(message);
    }, "initWhatsAppFormButton")
  );
}

function initGlobalWhatsAppLinks() {
  // Floating WhatsApp CTA gets a tooltip + gentle occasional pulse if present.
  const floatBtn = safeQuery(".whatsapp-float, .float-whatsapp, .floating-whatsapp");
  if (!floatBtn) return;

  if (!floatBtn.hasAttribute("title")) {
    floatBtn.setAttribute("title", "Chat with us");
  }

  if (gsapAvailable && !SITE.prefersReducedMotion) {
    gsap.to(floatBtn, {
      scale: 1.08,
      duration: 0.6,
      ease: "power1.inOut",
      repeat: -1,
      yoyo: true,
      repeatDelay: 6,
    });
  }
}

/* =====================================================================
   14. CONTACT FORM — validation + submission UX
===================================================================== */

let lastSubmissionTime = 0;

function collectFormFields(form) {
  const data = new FormData(form);
  return {
    fullName: (data.get("fullName") || "").toString().trim(),
    company: (data.get("company") || "").toString().trim(),
    email: (data.get("email") || "").toString().trim(),
    phone: (data.get("phone") || "").toString().trim(),
    country: (data.get("country") || "").toString().trim(),
    sector: (data.get("sector") || "").toString().trim(),
    inquiryType: (data.get("inquiryType") || "").toString().trim(),
    budget: (data.get("budget") || "").toString().trim(),
    subject: (data.get("subject") || "").toString().trim(),
    message: (data.get("message") || "").toString().trim(),
    preferredContact: (data.get("preferredContact") || "").toString().trim(),
    consent: data.get("consent") ? true : false,
    honeypot: (data.get("website") || "").toString().trim(),
  };
}

function validateInquiryForm(fields) {
  const errors = {};

  if (!fields.fullName) errors.fullName = "Full name is required.";
  if (!fields.email || !isValidEmail(fields.email)) errors.email = "Enter a valid email address.";
  if (!fields.phone) errors.phone = "Phone / WhatsApp number is required.";
  if (!fields.inquiryType) errors.inquiryType = "Please select an inquiry type.";
  if (!fields.subject) errors.subject = "Subject is required.";
  if (!fields.message || fields.message.length < 10) errors.message = "Please provide at least 10 characters.";
  if (!fields.consent) errors.consent = "Consent is required before we can respond.";

  return errors;
}

function validateRequiredForWhatsApp(fields) {
  const requiredMap = {
    fullName: "Full Name",
    email: "Email",
    phone: "Phone",
    message: "Message",
  };
  const missing = [];
  let firstField = null;

  Object.entries(requiredMap).forEach(([key, label]) => {
    if (!fields[key]) {
      missing.push(label);
      if (!firstField) firstField = key === "email" ? "email" : key;
    }
  });

  return { valid: missing.length === 0, missing, firstField };
}

function clearFieldErrors(form) {
  safeQueryAll(".field-error", form).forEach((el) => el.remove());
  safeQueryAll("[aria-invalid='true']", form).forEach((el) => el.removeAttribute("aria-invalid"));
}

function showFieldErrors(form, errors) {
  clearFieldErrors(form);

  Object.entries(errors).forEach(([field, message]) => {
    const input = form.querySelector(`[name="${field}"]`);
    if (!input) return;

    input.setAttribute("aria-invalid", "true");

    const errorEl = document.createElement("span");
    errorEl.className = "field-error";
    errorEl.textContent = message;
    errorEl.style.display = "block";
    errorEl.style.color = "#c0392b";
    errorEl.style.fontSize = ".8rem";
    errorEl.style.marginTop = "6px";

    const container = input.closest(".form-group, fieldset") || input.parentElement;
    if (container) container.appendChild(errorEl);
  });
}

function showFormStatus(message, type) {
  if (!dom.formStatus) return;
  dom.formStatus.textContent = message;
  dom.formStatus.className = type || "";
}

function setSubmitButtonState(form, isSubmitting) {
  const submitBtn = form.querySelector(".btn-submit[type='submit']");
  if (!submitBtn) return;

  if (isSubmitting) {
    submitBtn.dataset.originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span> SENDING...';
  } else {
    submitBtn.disabled = false;
    submitBtn.textContent = submitBtn.dataset.originalText || "SEND INQUIRY";
  }
}

function initContactForm() {
  if (!dom.inquiryForm) return;

  dom.inquiryForm.addEventListener(
    "submit",
    guarded(async (e) => {
      e.preventDefault();

      const fields = collectFormFields(dom.inquiryForm);

      // Honeypot — silently drop likely spam without alerting the bot.
      if (fields.honeypot) {
        showFormStatus("Thank you. Your inquiry has been sent successfully. Our team will contact you soon.", "success");
        dom.inquiryForm.reset();
        return;
      }

      // Submission cooldown to prevent rapid repeat submits.
      const now = Date.now();
      if (now - lastSubmissionTime < SITE.submissionCooldownMs) {
        showFormStatus("Please wait a moment before submitting again.", "error");
        return;
      }

      const errors = validateInquiryForm(fields);
      if (Object.keys(errors).length > 0) {
        showFieldErrors(dom.inquiryForm, errors);
        showFormStatus("Please correct the highlighted fields.", "error");
        const firstErrorField = dom.inquiryForm.querySelector("[aria-invalid='true']");
        if (firstErrorField) firstErrorField.focus();
        return;
      }

      clearFieldErrors(dom.inquiryForm);
      lastSubmissionTime = now;
      setSubmitButtonState(dom.inquiryForm, true);
      showFormStatus("Sending your inquiry...", "loading");

      try {
        await sendInquiryEmail(fields);
        showFormStatus(
          "Thank you. Your inquiry has been sent successfully. Our team will contact you soon.",
          "success"
        );
        dom.inquiryForm.reset();
      } catch (err) {
        console.error("[HMH] EmailJS send failed:", err);
        showFormStatus(
          "We couldn't send your inquiry right now. Please try again or contact us on WhatsApp.",
          "error"
        );
        renderWhatsAppFallback(fields);
      } finally {
        setSubmitButtonState(dom.inquiryForm, false);
      }
    }, "contactFormSubmit")
  );

  // Live-clear individual field errors as the user edits.
  safeQueryAll("input, select, textarea", dom.inquiryForm).forEach((input) => {
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") {
        input.removeAttribute("aria-invalid");
        const container = input.closest(".form-group, fieldset");
        const errorEl = container ? container.querySelector(".field-error") : null;
        if (errorEl) errorEl.remove();
      }
    });
  });
}

function renderWhatsAppFallback(fields) {
  if (!dom.formStatus) return;

  const existingFallback = document.getElementById("whatsappFallbackLink");
  if (existingFallback) existingFallback.remove();

  const link = document.createElement("a");
  link.id = "whatsappFallbackLink";
  link.href = `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(buildWhatsAppMessage(fields))}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.className = "btn btn-whatsapp";
  link.style.marginTop = "12px";
  link.style.display = "inline-flex";
  link.innerHTML = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Continue on WhatsApp';

  dom.formStatus.insertAdjacentElement("afterend", link);
}

/* =====================================================================
   15. EMAILJS
===================================================================== */

function isEmailJsConfigured() {
  return (
    EMAILJS_PUBLIC_KEY !== "YOUR_PUBLIC_KEY" &&
    EMAILJS_SERVICE_ID !== "YOUR_SERVICE_ID" &&
    EMAILJS_TEMPLATE_ID !== "YOUR_TEMPLATE_ID"
  );
}

function initEmailJs() {
  if (typeof window.emailjs === "undefined") {
    console.warn("EmailJS SDK not found — the contact form will fall back to WhatsApp on submit.");
    return;
  }

  if (!isEmailJsConfigured()) {
    console.warn("EmailJS configuration is incomplete. Add PUBLIC_KEY, SERVICE_ID and TEMPLATE_ID.");
  }

  try {
    // Modern EmailJS Browser SDK (v3/v4) accepts an options object.
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  } catch (err) {
    // Fallback for older SDK versions that expect a bare string.
    try {
      emailjs.init(EMAILJS_PUBLIC_KEY);
    } catch (innerErr) {
      console.error("[HMH] EmailJS init failed:", innerErr);
    }
  }
}

/**
 * Sends the inquiry via EmailJS.
 *
 * IMPORTANT: The EmailJS template (EMAILJS_TEMPLATE_ID) must contain
 * matching variable placeholders, e.g.:
 *   {{from_name}} {{company}} {{from_email}} {{phone}} {{country}}
 *   {{sector}} {{inquiry_type}} {{budget}} {{subject}} {{message}}
 *   {{preferred_contact}} {{to_email}}
 *
 * Recommended subject: New Website Inquiry — {{subject}}
 */
async function sendInquiryEmail(fields) {
  if (typeof window.emailjs === "undefined" || !isEmailJsConfigured()) {
    throw new Error("EmailJS is not configured.");
  }

  const templateParams = {
    from_name: fields.fullName,
    company: fields.company,
    from_email: fields.email,
    phone: fields.phone,
    country: fields.country,
    sector: fields.sector,
    inquiry_type: fields.inquiryType,
    budget: fields.budget,
    subject: fields.subject,
    message: fields.message,
    preferred_contact: fields.preferredContact,
    to_email: COMPANY_EMAIL,
  };

  return emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
}

/* =====================================================================
   16. NEWSLETTER
===================================================================== */

function isNewsletterConfigured() {
  return EMAILJS_NEWSLETTER_TEMPLATE_ID !== "YOUR_NEWSLETTER_TEMPLATE_ID" && typeof window.emailjs !== "undefined";
}

function initNewsletterForm() {
  if (!dom.newsletterForm) return;

  dom.newsletterForm.addEventListener(
    "submit",
    guarded(async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById("newsletterEmail");
      const email = emailInput ? emailInput.value.trim() : "";
      const submitBtn = dom.newsletterForm.querySelector("button[type='submit']");

      if (!email || !isValidEmail(email)) {
        renderNewsletterMessage("Please enter a valid email address.", "error");
        if (emailInput) emailInput.focus();
        return;
      }

      if (!isNewsletterConfigured()) {
        renderNewsletterMessage("Newsletter integration is being configured.", "info");
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.dataset.originalText = submitBtn.textContent;
        submitBtn.textContent = "SENDING...";
      }

      try {
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_NEWSLETTER_TEMPLATE_ID, {
          subscriber_email: email,
          to_email: COMPANY_EMAIL,
        });
        renderNewsletterMessage("You're subscribed. Thank you for staying connected.", "success");
        dom.newsletterForm.reset();
      } catch (err) {
        console.error("[HMH] Newsletter send failed:", err);
        renderNewsletterMessage("We couldn't process that right now. Please try again later.", "error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitBtn.dataset.originalText || "Subscribe";
        }
      }
    }, "newsletterSubmit")
  );
}

function renderNewsletterMessage(message, type) {
  let statusEl = document.getElementById("newsletterStatus");
  if (!statusEl) {
    statusEl = document.createElement("p");
    statusEl.id = "newsletterStatus";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");
    statusEl.style.marginTop = "10px";
    statusEl.style.fontSize = ".85rem";
    dom.newsletterForm.insertAdjacentElement("afterend", statusEl);
  }
  statusEl.textContent = message;
  statusEl.style.color = type === "error" ? "#c0392b" : type === "success" ? "#1a8f4c" : "inherit";
}

/* =====================================================================
   17. BACK TO TOP
===================================================================== */

function initBackToTop() {
  if (!dom.backToTopBtn) return;

  const updateVisibility = () => {
    dom.backToTopBtn.classList.toggle("is-visible", window.scrollY > SITE.backToTopThreshold);
  };

  updateVisibility();
  window.addEventListener("scroll", rafThrottle(updateVisibility), { passive: true });

  dom.backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: SITE.prefersReducedMotion ? "auto" : "smooth" });
  });
}

/* =====================================================================
   PARTNER LOGO MARQUEE
===================================================================== */

function initLogoMarquee() {
  // CSS already drives the marquee animation and hover-pause; JS just
  // ensures reduced-motion visitors get a static, readable strip.
  const track = safeQuery(".logo-track");
  if (!track) return;

  if (SITE.prefersReducedMotion) {
    track.style.animation = "none";
  }
}

/* =====================================================================
   IMAGE FALLBACK
===================================================================== */

function initImageFallback() {
  const images = safeQueryAll("img");

  images.forEach((img) => {
    img.addEventListener(
      "error",
      () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = "true";

        const wrapper = document.createElement("div");
        wrapper.className = "image-missing";
        wrapper.setAttribute("role", "img");
        wrapper.setAttribute("aria-label", img.alt || "Image placeholder");
        wrapper.style.display = "flex";
        wrapper.style.alignItems = "center";
        wrapper.style.justifyContent = "center";
        wrapper.style.width = "100%";
        wrapper.style.height = "100%";
        wrapper.style.minHeight = "120px";
        wrapper.style.background = "rgba(10,33,68,0.06)";
        wrapper.style.color = "rgba(10,33,68,0.45)";
        wrapper.style.fontSize = ".72rem";
        wrapper.style.fontWeight = "600";
        wrapper.style.letterSpacing = ".08em";
        wrapper.style.textAlign = "center";
        wrapper.style.padding = "8px";
        wrapper.textContent = "IMAGE PLACEHOLDER";

        if (img.parentNode) {
          img.parentNode.replaceChild(wrapper, img);
        }
      },
      { once: true }
    );
  });
}

/* =====================================================================
   18. ACCESSIBILITY + RESIZE HANDLING
===================================================================== */

function initResizeHandling() {
  const handleResize = debounce(() => {
    SITE.isMobileWidth = SITE.mobileMql.matches;
    if (scrollTriggerAvailable) {
      ScrollTrigger.refresh();
    }
  }, 200);

  window.addEventListener("resize", handleResize);
  window.addEventListener("orientationchange", handleResize);
}

function initReducedMotionSafety() {
  if (!SITE.prefersReducedMotion) return;
  document.documentElement.classList.add("reduced-motion");
  if (gsapAvailable) {
    gsap.globalTimeline.timeScale(50); // effectively skip lingering tweens
  }
}

/* =====================================================================
   19. INITIALIZATION
===================================================================== */

function init() {
  initReducedMotionSafety();
  initPreloader();
  initHeaderScrollState();
  initMobileNav();
  initActiveSectionNav();
  initSmoothScrolling();
  initScrollReveals();
  initCounters();
  initCardTilt();
  initMagneticButtons();
  initCustomCursor();
  initSectorHover();
  initTeamSocialLinks();
  initFlagshipProject();
  initWhatsAppFormButton();
  initGlobalWhatsAppLinks();
  initEmailJs();
  initContactForm();
  initNewsletterForm();
  initBackToTop();
  initLogoMarquee();
  initImageFallback();
  initResizeHandling();
}

document.addEventListener("DOMContentLoaded", guarded(init, "init"));
