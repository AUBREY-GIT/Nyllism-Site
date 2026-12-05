(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const config = window.NYLLISM_SITE || {};

  /* ---------- App status and version ---------- */
  const releaseApi = String(config.releaseApi || "").trim();
  const setReleaseText = (selector, value) => {
    if (!value) return;
    $$(selector).forEach((node) => {
      node.textContent = value;
    });
  };
  const formatVersion = (value) => {
    const version = String(value || "").trim();
    if (!version) return "";
    return /^v/i.test(version) ? version : `v${version}`;
  };
  const formatReleaseDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC"
    }).format(date);
  };

  const applyRelease = (release) => {
    if (!release || typeof release !== "object") return;

    const version = formatVersion(release.version);
    const status = String(release.status || "Live").trim();
    const published = formatReleaseDate(release.publishedAt);

    setReleaseText("[data-app-version]", version);
    setReleaseText("[data-app-status]", status);
    setReleaseText("[data-app-released]", published);

    const schema = document.getElementById("app-schema");
    if (!schema || !version) return;
    try {
      const data = JSON.parse(schema.textContent);
      data.softwareVersion = version.replace(/^v/i, "");
      if (published) data.datePublished = new Date(release.publishedAt).toISOString().slice(0, 10);
      schema.textContent = JSON.stringify(data, null, 2);
    } catch (error) {
      // Keep the static structured data if it cannot be parsed.
    }
  };

  const fetchPublishedRelease = () => {
    if (!releaseApi) return Promise.resolve(null);
    return fetch(releaseApi, {
      cache: "no-store",
      headers: { Accept: "application/vnd.github+json" }
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((release) => {
        if (!release || !release.tag_name) return null;
        return {
          version: release.tag_name,
          status: release.draft ? "In development" : release.prerelease ? "Preview" : "Live",
          publishedAt: release.published_at
        };
      })
      .catch(() => null);
  };

  /* ---------- Admin site status ---------- */
  const authFirebase = (config.auth && config.auth.firebase) || {};
  const firebaseApiKey = String(authFirebase.apiKey || "").trim();
  const firebaseProjectId = String(authFirebase.projectId || "").trim();
  const statusEnabled = Boolean(config.auth && config.auth.statusEnabled);
  const siteStatusUrl = statusEnabled && firebaseApiKey && firebaseProjectId
    ? `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseProjectId)}/databases/(default)/documents:batchGet?key=${encodeURIComponent(firebaseApiKey)}`
    : "";
  const siteStatusDocument = `projects/${firebaseProjectId}/databases/(default)/documents/site/status`;
  const siteStatusLabels = { online: "Online", updating: "Updating", offline: "Offline", problem: "Problem" };
  const siteStatusMessages = {
    updating: "Nyllism is updating. Some services may be briefly unavailable.",
    offline: "Nyllism is offline right now. Check back soon.",
    problem: "There's a problem. We're looking into it."
  };
  const siteStatusNote = $("[data-site-status-note]");

  const applySiteStatus = (status) => {
    if (!status || !siteStatusLabels[status.state]) return;
    document.documentElement.dataset.siteState = status.state;

    $$("[data-app-status]").forEach((node) => {
      node.textContent = siteStatusLabels[status.state];
      node.setAttribute("title", status.message || siteStatusMessages[status.state] || "");
    });

    if (siteStatusNote) {
      const message = status.message || siteStatusMessages[status.state] || "";
      siteStatusNote.textContent = message;
      siteStatusNote.hidden = status.state === "online" || !message;
    }
  };

  const fetchSiteStatus = () => {
    if (!siteStatusUrl) return Promise.resolve(null);
    return fetch(siteStatusUrl, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documents: [siteStatusDocument] })
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((results) => {
        const first = Array.isArray(results) ? results[0] : null;
        const fields = first && first.found && first.found.fields;
        const state = fields && fields.state && fields.state.stringValue;
        const message = fields && fields.message && fields.message.stringValue;
        if (!state || !siteStatusLabels[state]) return null;
        return { state, message: message || "" };
      })
      .catch(() => null);
  };

  const releasePromise = releaseApi ? fetchPublishedRelease() : Promise.resolve(null);
  releasePromise
    .then((release) => {
      applyRelease(release);
      return fetchSiteStatus();
    })
    .then(applySiteStatus)
    .catch(() => {
      // Static status and version in the HTML remain as the fallback.
    });

  /* ---------- Back to top ---------- */
  $$(".to-top").forEach((link) => {
    const href = link.getAttribute("href") || "";
    if (!href.startsWith("#")) return; // real navigation (e.g. app page -> hub)
    link.addEventListener("click", (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (history.replaceState) history.replaceState(null, "", window.location.pathname + window.location.search);
    });
  });

  const header = $(".site-header");
  const updateHeader = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* ---------- Mobile menu ---------- */
  const menuButton = $(".nav-toggle");
  const mobileMenu = $("#mobile-menu");
  const menuIcon = menuButton ? $("use", menuButton) : null;
  let menuOpen = false;

  const setMenu = (open) => {
    if (!menuButton || !mobileMenu) return;
    menuOpen = open;
    mobileMenu.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
    if (menuIcon) menuIcon.setAttribute("href", open ? "#i-x" : "#i-menu");
  };

  if (menuButton) {
    menuButton.addEventListener("click", () => setMenu(!menuOpen));
  }
  if (mobileMenu) {
    $$("a", mobileMenu).forEach((link) => link.addEventListener("click", () => setMenu(false)));
  }
  window.addEventListener("resize", () => {
    if (window.innerWidth > 980 && menuOpen) setMenu(false);
  });

  /* ---------- Download dialog ---------- */
  const dialog = $("#download-dialog");
  const downloadStatus = $("[data-download-status]");
  const downloads = config.downloads || {};
  const downloadOptions = $$("[data-download]");

  const detectPlatform = () => {
    const ua = navigator.userAgent || "";
    if (/CrOS/i.test(ua)) return "chromeos";
    if (/Mac/i.test(navigator.platform || "") || /Mac OS X/i.test(ua)) return "mac";
    if (/Linux/i.test(navigator.platform || "") || /Linux/i.test(ua)) return "linux";
    return "windows";
  };
  const platform = detectPlatform();
  const platformTitles = {
    windows: "Download Nyllism for Windows",
    mac: "Download Nyllism for macOS",
    linux: "Download Nyllism for Linux",
    chromeos: "Download Nyllism for ChromeOS"
  };
  const featuredKey = platform === "linux" ? "linux" : platform === "chromeos" ? "chromeos" : platform;
  const titleNode = $("[data-download-title]");
  if (titleNode) titleNode.textContent = platformTitles[platform] || "Download Nyllism";
  downloadOptions.forEach((link) => {
    link.classList.toggle("is-featured", link.getAttribute("data-download") === featuredKey);
  });

  const unavailableMessage = "Direct downloads are coming online. Join the Discord for the latest build.";

  downloadOptions.forEach((link) => {
    const key = link.getAttribute("data-download");
    const url = String(downloads[key] || "").trim();
    if (url) {
      link.setAttribute("href", url);
      link.setAttribute("download", "");
      link.removeAttribute("aria-disabled");
    } else {
      link.setAttribute("href", "#");
      link.setAttribute("aria-disabled", "true");
    }
    link.addEventListener("click", (event) => {
      if (!url) {
        event.preventDefault();
        if (downloadStatus) downloadStatus.textContent = unavailableMessage;
      }
    });
  });

  const openDownload = (event) => {
    if (event) event.preventDefault();
    if (!dialog) return;
    if (downloadStatus) downloadStatus.textContent = "";
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    document.body.classList.add("modal-open");
  };

  const closeDownload = () => {
    if (!dialog) return;
    if (typeof dialog.close === "function") {
      if (dialog.open) dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
    document.body.classList.remove("modal-open");
  };

  $$("[data-open-download]").forEach((button) => button.addEventListener("click", openDownload));
  $$("[data-close-download]").forEach((button) => button.addEventListener("click", closeDownload));

  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDownload();
    });
    dialog.addEventListener("close", () => document.body.classList.remove("modal-open"));
  }

  /* ---------- Studio tabs ---------- */
  const tabs = $$(".studio-tab");
  const panels = $$(".studio-panel");
  const studioWindow = $("[data-studio-window]");
  const studioNote = $("[data-studio-note]");
  const studioIndex = $("[data-studio-index]");
  const studioProject = $("[data-studio-project]");

  const modeFor = { photo: "photo", timeline: "timeline", motion: "motion", text: "timeline" };
  const projectFor = {
    photo: "Portrait Study",
    timeline: "Nightfall / Cut 03",
    motion: "Transition Lab",
    text: "Title Pass"
  };

  const activateTab = (tab, moveFocus = false) => {
    if (!tab) return;
    const key = tab.getAttribute("data-tab");

    tabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });

    panels.forEach((panel) => {
      const selected = panel.getAttribute("data-panel") === key;
      panel.hidden = !selected;
      panel.classList.toggle("is-active", selected);
    });

    if (studioNote) studioNote.textContent = tab.getAttribute("data-note") || "";
    if (studioIndex) studioIndex.textContent = String(tabs.indexOf(tab) + 1).padStart(2, "0");
    if (studioProject) studioProject.textContent = projectFor[key] || "Untitled project";

    if (studioWindow) {
      $$("[data-mode-for]", studioWindow).forEach((mode) => {
        mode.classList.toggle("is-active", mode.getAttribute("data-mode-for") === modeFor[key]);
      });
    }

    if (moveFocus) tab.focus();
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      const index = tabs.indexOf(tab);
      let next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = tabs[(index + 1) % tabs.length];
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (event.key === "Home") next = tabs[0];
      if (event.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        event.preventDefault();
        activateTab(next, true);
      }
    });
  });

  /* ---------- Tier checkout ---------- */
  const checkout = config.checkout || {};
  const checkoutToast = $("[data-checkout-toast]");
  let checkoutTimer = 0;

  const showCheckoutNotice = (message) => {
    if (!checkoutToast) return;
    checkoutToast.textContent = message;
    checkoutToast.classList.add("is-visible");
    window.clearTimeout(checkoutTimer);
    checkoutTimer = window.setTimeout(() => {
      checkoutToast.classList.remove("is-visible");
    }, 4800);
  };

  $$("[data-checkout]").forEach((link) => {
    const key = link.getAttribute("data-checkout");
    const url = String(checkout[key] || "").trim();
    if (url) {
      link.setAttribute("href", url);
      link.setAttribute("rel", "noopener");
    } else {
      link.setAttribute("href", "#");
      link.setAttribute("aria-disabled", "true");
    }
    link.addEventListener("click", (event) => {
      if (url) return;
      event.preventDefault();
      showCheckoutNotice("Checkout is coming online soon. Join the Discord to be first in line.");
    });
  });

  /* ---------- Configurable Discord links ---------- */
  const discord = String(config.discord || "").trim();
  if (discord) {
    $$('a[href*="discord.gg"]').forEach((link) => {
      link.setAttribute("href", discord);
    });
  }

  /* ---------- FAQ accordion ---------- */
  const faqItems = $$(".faq-list details");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Scroll spy ---------- */
  const navLinks = $$(".main-nav a");
  const navSections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  let spyFrame = 0;
  const updateSpy = () => {
    spyFrame = 0;
    let current = null;
    const marker = window.scrollY + window.innerHeight * 0.35;
    navSections.forEach((section) => {
      if (section.offsetTop <= marker) current = section.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", current !== null && link.getAttribute("href") === `#${current}`);
    });
  };
  const requestSpy = () => {
    if (spyFrame) return;
    spyFrame = window.requestAnimationFrame(updateSpy);
  };
  updateSpy();
  window.addEventListener("scroll", requestSpy, { passive: true });
  window.addEventListener("resize", requestSpy);

  /* ---------- Reveal on scroll ---------- */
  const revealElements = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealElements.forEach((element) => {
      if (element.getBoundingClientRect().top < window.innerHeight * 0.92) {
        element.classList.add("in");
      } else {
        revealObserver.observe(element);
      }
    });
  } else {
    revealElements.forEach((element) => element.classList.add("in"));
  }

  /* ---------- Restrained card light ---------- */
  $$(".bento-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });

  /* ---------- Escape closes the menu ---------- */
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) {
      setMenu(false);
      if (menuButton) menuButton.focus();
    }
  });
})();
