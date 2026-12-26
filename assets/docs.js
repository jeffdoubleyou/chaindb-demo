(() => {
  const sidebar = document.getElementById("docsSidebar");
  const toggle = document.getElementById("sidebarToggle");
  const scrim = document.getElementById("sidebarScrim");
  const closeSidebar = () => {
    sidebar?.classList.remove("is-open");
    scrim?.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
  };
  const openSidebar = () => {
    sidebar?.classList.add("is-open");
    scrim?.classList.add("is-open");
    toggle?.setAttribute("aria-expanded", "true");
  };
  toggle?.addEventListener("click", () => {
    if (sidebar?.classList.contains("is-open")) closeSidebar();
    else openSidebar();
  });
  scrim?.addEventListener("click", closeSidebar);
  document.querySelectorAll(".nav-doc-link").forEach((link) => link.addEventListener("click", closeSidebar));

  // Reading progress
  const progress = document.getElementById("docsProgress");
  const updateProgress = () => {
    if (!progress) return;
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    progress.style.width = max > 0 ? `${Math.min(100, (doc.scrollTop / max) * 100)}%` : "0";
  };
  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });

  // Copy buttons
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  };
  document.addEventListener("click", async (event) => {
    const btn = event.target.closest(".copy-btn");
    if (!btn) return;
    const shell = btn.closest(".code-shell");
    const code = shell ? shell.querySelector("pre code") : null;
    if (!code) return;
    const original = btn.textContent;
    try {
      await copyText(code.textContent || "");
      btn.textContent = "Copied!";
      btn.classList.add("is-copied");
    } catch {
      btn.textContent = "Failed";
    }
    setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove("is-copied");
    }, 1600);
  });

  // Sidebar search filter
  const search = document.getElementById("docsSearch");
  const empty = document.getElementById("sidebarEmpty");
  const filterNav = () => {
    const q = (search?.value || "").trim().toLowerCase();
    let visibleCount = 0;
    document.querySelectorAll(".nav-group").forEach((group) => {
      let groupVisible = 0;
      group.querySelectorAll(".nav-doc-link").forEach((link) => {
        const text = link.textContent.toLowerCase();
        const show = !q || text.includes(q);
        link.parentElement.hidden = !show;
        link.style.display = show ? "" : "none";
        if (show) groupVisible++;
      });
      group.hidden = groupVisible === 0;
      visibleCount += groupVisible;
    });
    if (empty) empty.hidden = visibleCount !== 0;
  };
  search?.addEventListener("input", filterNav);

  // Active section highlighting
  const navLinks = [...document.querySelectorAll(".nav-doc-link")];
  const sections = navLinks
    .map((link) => {
      const href = link.getAttribute("href") || "";
      return href.startsWith("#") ? document.getElementById(href.slice(1)) : null;
    })
    .filter(Boolean);
  const setActive = (id) => {
    navLinks.forEach((link) => {
      const on = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", on);
    });
  };
  if ("IntersectionObserver" in window && sections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: [0.05, 0.2, 0.5] },
    );
    sections.forEach((s) => io.observe(s));
    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1));
      if (document.getElementById(id)) setActive(id);
    }
  }
})();
