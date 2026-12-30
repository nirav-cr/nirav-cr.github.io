"use strict";

(() => {
  const ALLOWED_THEMES = new Set(["dark", "light"]);
  const ALLOWED_URL_PREFIXES = [
    "https://github.com/OCA/",
    "https://github.com/odoo/",
    "https://github.com/nirav-cr/",
  ];

  // Verified snapshot of Nirav Rathod's public OSS contributions.
  const CONTRIBUTIONS = [
    {
      repo: "OCA/account-financial-tools",
      number: 2500,
      kind: "pr",
      title: "purchase_unreconciled — Reworked & migrated to 19.0",
      note: "Redesigned for Odoo 19 accruals without interim accounts",
      highlight: "Reworked",
      state: "open",
      url: "https://github.com/OCA/account-financial-tools/pull/2500",
    },
    {
      repo: "OCA/account-financial-tools",
      number: 2502,
      kind: "pr",
      title: "account_cash_deposit — Migration to 19.0",
      note: "Financial tools migration tracker #2155",
      state: "open",
      url: "https://github.com/OCA/account-financial-tools/pull/2502",
    },
    {
      repo: "OCA/account-financial-tools",
      number: 2501,
      kind: "pr",
      title: "account_asset_number — Migration to 19.0",
      note: "Financial tools migration tracker #2155",
      state: "open",
      url: "https://github.com/OCA/account-financial-tools/pull/2501",
    },
    {
      repo: "OCA/account-financial-tools",
      number: 2499,
      kind: "pr",
      title: "account_sequence_option — Migration to 19.0",
      note: "Depends on OCA/server-tools#3925",
      state: "open",
      url: "https://github.com/OCA/account-financial-tools/pull/2499",
    },
    {
      repo: "OCA/account-financial-tools",
      number: 2498,
      kind: "pr",
      title: "account_dashboard_banner_mis_builder — Migration to 19.0",
      note: "Financial tools migration tracker #2155",
      state: "open",
      url: "https://github.com/OCA/account-financial-tools/pull/2498",
    },
    {
      repo: "OCA/server-tools",
      number: 3926,
      kind: "pr",
      title: "base_m2m_custom_field — Migration to 19.0",
      note: "Server tools migration tracker #3400",
      state: "open",
      url: "https://github.com/OCA/server-tools/pull/3926",
    },
    {
      repo: "OCA/server-tools",
      number: 3925,
      kind: "pr",
      title: "base_sequence_option — Migration to 19.0",
      note: "Server tools migration tracker #3400",
      state: "open",
      url: "https://github.com/OCA/server-tools/pull/3925",
    },
    {
      repo: "OCA/server-tools",
      number: 3728,
      kind: "pr",
      title: "autovacuum_message_attachment — Migration to 19.0",
      note: "Adapted to Odoo 19 safe_eval, domain & mail.message APIs",
      highlight: "First PR",
      state: "open",
      url: "https://github.com/OCA/server-tools/pull/3728",
    },
    {
      repo: "OCA/web",
      number: 3893,
      kind: "pr",
      title: "web_systray_button_init_action — Migration to 19.0",
      note: "Web migration tracker #3295",
      state: "open",
      url: "https://github.com/OCA/web/pull/3893",
    },
    {
      repo: "OCA/web",
      number: 3892,
      kind: "pr",
      title: "web_disable_export_group — Migration to 19.0",
      note: "Web migration tracker #3295",
      state: "open",
      url: "https://github.com/OCA/web/pull/3892",
    },
    {
      repo: "odoo/odoo",
      number: 289926,
      kind: "issue",
      title:
        "[20.0] account: OwlError when clicking payment info on a fully paid invoice",
      note: "Reported with repro steps & traceback · closed as completed",
      state: "closed",
      url: "https://github.com/odoo/odoo/issues/289926",
    },
  ];

  function isSafeGitHubUrl(rawUrl) {
    if (typeof rawUrl !== "string") {
      return false;
    }
    return ALLOWED_URL_PREFIXES.some((prefix) => rawUrl.startsWith(prefix));
  }

  // Theme handling (non-sensitive UI preference only).
  function applyTheme(theme) {
    const safeTheme = ALLOWED_THEMES.has(theme) ? theme : "dark";
    document.documentElement.setAttribute("data-theme", safeTheme);
    try {
      window.localStorage.setItem("nr-theme", safeTheme);
    } catch {
      // Storage may be unavailable in restricted contexts.
    }
  }

  function initTheme() {
    let saved = "dark";
    try {
      const candidate = window.localStorage.getItem("nr-theme");
      if (ALLOWED_THEMES.has(candidate)) {
        saved = candidate;
      }
    } catch {
      saved = "dark";
    }
    applyTheme(saved);

    const toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        applyTheme(current === "light" ? "dark" : "light");
      });
    }
  }

  // Mobile nav toggle.
  function initMenu() {
    const btn = document.getElementById("menu-toggle");
    const links = document.getElementById("nav-links");
    if (!btn || !links) {
      return;
    }
    btn.addEventListener("click", () => {
      const isOpen = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
    links.querySelectorAll("a").forEach((anchor) => {
      anchor.addEventListener("click", () => {
        links.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Avatar fallback if external image fails.
  function initAvatarFallback() {
    const img = document.getElementById("github-avatar");
    const fallback = document.getElementById("avatar-fallback");
    if (!img || !fallback) {
      return;
    }
    img.addEventListener("error", () => {
      img.hidden = true;
      fallback.hidden = false;
    });
  }

  // Render contribution items strictly via safe DOM APIs (no innerHTML).
  let activeFilter = "all";

  function stateLabel(state) {
    if (state === "merged") {
      return "merged";
    }
    if (state === "closed") {
      return "closed";
    }
    return "open";
  }

  function renderContributions() {
    const list = document.getElementById("oss-list");
    if (!list) {
      return;
    }
    const items =
      activeFilter === "all"
        ? CONTRIBUTIONS
        : CONTRIBUTIONS.filter((item) => item.repo === activeFilter);

    const fragment = document.createDocumentFragment();
    for (const item of items) {
      if (!isSafeGitHubUrl(item.url)) {
        continue;
      }
      const link = document.createElement("a");
      link.className = "oss-item";
      link.href = item.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      const badge = document.createElement("span");
      const label = stateLabel(item.state);
      badge.className = `oss-badge state-${label}`;
      badge.textContent = label;

      const main = document.createElement("div");
      main.className = "oss-main";

      const title = document.createElement("span");
      title.className = "oss-title";
      title.textContent = item.title;

      const meta = document.createElement("div");
      meta.className = "oss-meta";

      const repo = document.createElement("span");
      repo.className = "oss-repo";
      repo.textContent = item.repo;
      meta.appendChild(repo);

      const note = document.createElement("span");
      note.textContent = item.note;
      meta.appendChild(note);

      if (item.highlight) {
        const pill = document.createElement("span");
        pill.className = "oss-highlight";
        pill.textContent = item.highlight;
        meta.appendChild(pill);
      }

      main.appendChild(title);
      main.appendChild(meta);

      const num = document.createElement("span");
      num.className = "oss-num";
      num.textContent =
        item.kind === "issue" ? `Issue #${item.number}` : `PR #${item.number}`;

      link.appendChild(badge);
      link.appendChild(main);
      link.appendChild(num);
      fragment.appendChild(link);
    }

    list.replaceChildren(fragment);
  }

  function initFilters() {
    const container = document.getElementById("oss-filters");
    if (!container) {
      return;
    }
    const buttons = container.querySelectorAll(".filter-pill");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-filter") || "all";
        buttons.forEach((other) => {
          const isCurrent = other === btn;
          other.classList.toggle("active", isCurrent);
          other.setAttribute("aria-selected", String(isCurrent));
        });
        renderContributions();
      });
    });
  }

  // Sync live PR/issue state from GitHub public REST API (with graceful fallback).
  async function syncLiveStatuses() {
    const statusEl = document.getElementById("live-status");
    const prStatEl = document.getElementById("stat-prs");
    try {
      const prUrl =
        "https://api.github.com/search/issues?q=author:nirav-cr+type:pr&per_page=50";
      const res = await fetch(prUrl, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) {
        throw new Error("GitHub API unavailable");
      }
      const data = await res.json();
      if (!data || !Array.isArray(data.items)) {
        throw new Error("Unexpected response");
      }
      const stateByUrl = new Map();
      for (const entry of data.items) {
        if (typeof entry.html_url !== "string") {
          continue;
        }
        let nextState = "open";
        if (entry.pull_request && entry.pull_request.merged_at) {
          nextState = "merged";
        } else if (entry.state === "closed") {
          nextState = "closed";
        }
        stateByUrl.set(entry.html_url, nextState);
      }

      let openCount = 0;
      for (const item of CONTRIBUTIONS) {
        if (item.kind === "pr") {
          const live = stateByUrl.get(item.url);
          if (live) {
            item.state = live;
          }
          if (item.state === "open") {
            openCount += 1;
          }
        }
      }
      if (prStatEl && data.items.length > 0) {
        prStatEl.textContent = String(openCount);
      }
      renderContributions();
      if (statusEl) {
        statusEl.textContent = "Live status synced from GitHub";
      }
    } catch {
      if (statusEl) {
        statusEl.textContent = "Showing verified snapshot";
      }
    }
  }

  // Copy business email helper (no alert()).
  function initCopyEmail() {
    const btn = document.getElementById("copy-email");
    const feedback = document.getElementById("copy-feedback");
    if (!btn || !feedback) {
      return;
    }
    let timerId = null;
    btn.addEventListener("click", async () => {
      if (timerId) {
        window.clearTimeout(timerId);
      }
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
          throw new Error("Clipboard API unavailable");
        }
        await Promise.race([
          navigator.clipboard.writeText("nirav.r@candidroot.com"),
          new Promise((_, reject) => {
            window.setTimeout(() => reject(new Error("Clipboard timeout")), 1500);
          }),
        ]);
        feedback.textContent = "Copied nirav.r@candidroot.com to clipboard.";
      } catch {
        feedback.textContent = "Email: nirav.r@candidroot.com (select to copy)";
      }
      timerId = window.setTimeout(() => {
        feedback.textContent = "";
      }, 5000);
    });
  }

  // Scroll reveal — never leave skipped anchor sections stuck at opacity: 0.
  function initReveal() {
    const elements = Array.from(document.querySelectorAll(".reveal"));
    const revealPassed = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      for (const el of elements) {
        if (el.classList.contains("is-visible")) {
          continue;
        }
        if (el.getBoundingClientRect().top < vh + 80) {
          el.classList.add("is-visible");
        }
      }
    };

    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08 }
    );
    elements.forEach((el) => observer.observe(el));

    revealPassed();
    window.addEventListener("scroll", revealPassed, { passive: true });
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", () => {
        window.setTimeout(revealPassed, 350);
        elements.forEach((el) => el.classList.add("is-visible"));
      });
    });
  }

  function initYear() {
    const el = document.getElementById("year");
    if (el) {
      el.textContent = String(new Date().getFullYear());
    }
  }

  initTheme();
  initMenu();
  initAvatarFallback();
  renderContributions();
  initFilters();
  initCopyEmail();
  initReveal();
  initYear();
  syncLiveStatuses();
})();
