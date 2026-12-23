/* ==========================================================================
   Deepali Nagwade — Portfolio Interactive Behavior
   Zero-dependency Vanilla JavaScript
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;

  /* ------------------------------------------------------------------------
     1. Theme Switcher (Light / Dark)
     ------------------------------------------------------------------------ */
  const themeButtons = Array.from(
    document.querySelectorAll("[data-theme-choice]")
  );

  function applyTheme(theme, persist) {
    const isDark = theme === "dark";
    if (isDark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }

    themeButtons.forEach((btn) => {
      const active = btn.dataset.themeChoice === (isDark ? "dark" : "light");
      btn.setAttribute("aria-pressed", String(active));
    });

    if (persist) {
      try {
        localStorage.setItem("dn-theme", isDark ? "dark" : "light");
      } catch (e) {}
    }
  }

  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light", false);

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(btn.dataset.themeChoice || "light", true);
    });
  });

  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSchemeChange = (event) => {
      try {
        if (!localStorage.getItem("dn-theme")) {
          applyTheme(event.matches ? "dark" : "light", false);
        }
      } catch (e) {}
    };
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onSchemeChange);
    }
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  function setDrawerOpen(open) {
    if (!mobileToggle || !mobileDrawer) return;
    mobileToggle.setAttribute("aria-expanded", String(open));
    mobileToggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
    mobileDrawer.classList.toggle("is-open", open);
  }

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.contains("is-open");
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setDrawerOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     3. Active Section Scroll-Spy
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(
    document.querySelectorAll(".primary-nav .nav-link")
  );
  const trackedSections = navLinks
    .map((link) => {
      const href = link.getAttribute("href");
      return href && href.startsWith("#") ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  if (trackedSections.length && "IntersectionObserver" in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const matches = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("is-active", matches);
          });
        });
      },
      { rootMargin: "-30% 0px -58% 0px", threshold: 0 }
    );

    trackedSections.forEach((section) => spyObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     4. Selected Systems Category Filtering
     ------------------------------------------------------------------------ */
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const systemCards = Array.from(document.querySelectorAll(".system-card"));
  const systemsCount = document.getElementById("systems-count");

  function applyProjectFilter(category) {
    let visible = 0;
    systemCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(/\s+/);
      const show = category === "all" || categories.includes(category);
      card.classList.toggle("is-hidden", !show);
      if (show) visible += 1;
    });

    filterTabs.forEach((tab) => {
      tab.setAttribute("aria-pressed", String(tab.dataset.filter === category));
    });

    if (systemsCount) {
      systemsCount.textContent = `Showing ${visible} of ${systemCards.length} systems`;
    }
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      applyProjectFilter(tab.dataset.filter || "all");
    });
  });

  /* ------------------------------------------------------------------------
     5. Expandable Architecture Notes
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".arch-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const panelId = button.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
    });
  });

  /* ------------------------------------------------------------------------
     6. Interactive Technical Skills Filter & Highlight
     ------------------------------------------------------------------------ */
  const skillInput = document.getElementById("skill-search-input");
  const skillItems = Array.from(document.querySelectorAll(".skill-item"));
  const skillGroups = Array.from(document.querySelectorAll(".skill-group"));
  const skillStatus = document.getElementById("skills-status");
  const quickChips = Array.from(document.querySelectorAll(".quick-chip"));

  const quickAliases = {
    mcp: ["mcp", "claude", "agentic", "codex"],
    gcp: ["gcp", "firebase", "firestore"],
  };

  function filterSkills(rawQuery) {
    const query = rawQuery.trim().toLowerCase();

    quickChips.forEach((chip) => {
      const chipVal = (chip.dataset.quickSkill || "").toLowerCase();
      chip.classList.toggle("is-active", Boolean(query) && query === chipVal);
    });

    if (!query) {
      skillItems.forEach((item) => {
        item.classList.remove("is-match", "is-muted");
      });
      skillGroups.forEach((group) => group.classList.remove("is-dimmed"));
      if (skillStatus) skillStatus.textContent = "";
      return;
    }

    const terms = quickAliases[query] || [query];
    let matchCount = 0;

    skillGroups.forEach((group) => {
      const groupTitle = (
        group.querySelector(".skill-group-title")?.textContent || ""
      ).toLowerCase();
      const items = Array.from(group.querySelectorAll(".skill-item"));
      let groupMatches = 0;

      items.forEach((item) => {
        const text = (item.textContent || "").toLowerCase();
        const isMatch = terms.some(
          (term) => text.includes(term) || groupTitle.includes(term)
        );
        item.classList.toggle("is-match", isMatch);
        item.classList.toggle("is-muted", !isMatch);
        if (isMatch) {
          groupMatches += 1;
          matchCount += 1;
        }
      });

      group.classList.toggle("is-dimmed", groupMatches === 0);
    });

    if (skillStatus) {
      skillStatus.textContent =
        matchCount > 0
          ? `Highlighted ${matchCount} matching ${matchCount === 1 ? "skill" : "skills"} for "${rawQuery.trim()}"`
          : `No skills matched "${rawQuery.trim()}". Try React, Kafka, Spring, GCP, or MCP.`;
    }
  }

  if (skillInput) {
    skillInput.addEventListener("input", () => filterSkills(skillInput.value));
  }

  quickChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const value = chip.dataset.quickSkill || "";
      const isAlreadyActive = chip.classList.contains("is-active");
      const nextValue = isAlreadyActive ? "" : value;
      if (skillInput) skillInput.value = nextValue;
      filterSkills(nextValue);
    });
  });

  /* ------------------------------------------------------------------------
     7. Copy Email + Toast Notification
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email || "deepali.nagwade04@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard`);
      } catch (err) {
        const temp = document.createElement("textarea");
        temp.value = email;
        temp.setAttribute("readonly", "");
        temp.style.position = "absolute";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        showToast(`Copied ${email} to clipboard`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Subtle Scroll Reveal
     ------------------------------------------------------------------------ */
  const revealNodes = Array.from(document.querySelectorAll(".reveal"));
  const reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    revealNodes.forEach((node) => revealObserver.observe(node));
  }

  /* ------------------------------------------------------------------------
     9. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
