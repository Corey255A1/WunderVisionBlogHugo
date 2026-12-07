(function () {
  const THEME_KEY = "wv-theme";
  const root = document.documentElement;

  // 1. Theme toggle
  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (_) {}
      themeBtn.setAttribute("aria-label", `Switch to ${next === "dark" ? "light" : "dark"} mode`);
    });
  }

  // 2. Mobile menu toggle
  const menuBtn = document.getElementById("mobile-menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  // 3. Code block copy buttons
  document.querySelectorAll(".highlight").forEach((block) => {
    const code = block.querySelector("code");
    if (!code) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "code-copy-btn";
    btn.textContent = "Copy";
    btn.setAttribute("aria-label", "Copy code to clipboard");
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.innerText);
        btn.textContent = "Copied!";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("copied");
        }, 1800);
      } catch (_) {
        btn.textContent = "Error";
      }
    });
    block.appendChild(btn);
  });

  // 4. Client-side search modal
  const searchBackdrop = document.getElementById("search-backdrop");
  const searchInput = document.getElementById("search-input");
  const searchResults = document.getElementById("search-results");
  let searchIndex = null;

  async function loadSearchIndex() {
    if (searchIndex !== null) return searchIndex;
    try {
      const res = await fetch("/index.json");
      searchIndex = res.ok ? await res.json() : [];
    } catch (_) {
      searchIndex = [];
    }
    return searchIndex;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderResults(query) {
    if (!searchResults || !searchIndex) return;
    const q = query.trim().toLowerCase();
    const terms = q ? q.split(/\s+/) : [];
    const matches = terms.length === 0
      ? searchIndex.slice(0, 8)
      : searchIndex.filter((item) => {
          const hay = `${item.title} ${item.summary} ${(item.tags || []).join(" ")} ${item.section}`.toLowerCase();
          return terms.every((t) => hay.includes(t));
        }).slice(0, 15);

    if (matches.length === 0) {
      searchResults.innerHTML = `<li class="search-empty">No results for "${escapeHtml(query)}".</li>`;
      return;
    }

    searchResults.innerHTML = matches
      .map(
        (item) => `
        <li>
          <a class="search-result-link" href="${escapeHtml(item.permalink)}">
            <div class="search-result-title">
              <span>${escapeHtml(item.title)}</span>
              <span class="tag-count">${escapeHtml(item.date || item.section)}</span>
            </div>
            ${item.summary ? `<div class="search-result-summary">${escapeHtml(item.summary)}</div>` : ""}
          </a>
        </li>`
      )
      .join("");
  }

  async function openSearch() {
    if (!searchBackdrop || !searchInput) return;
    searchBackdrop.classList.add("open");
    searchInput.value = "";
    searchInput.focus();
    await loadSearchIndex();
    renderResults("");
  }

  function closeSearch() {
    if (searchBackdrop) searchBackdrop.classList.remove("open");
  }

  document.querySelectorAll("[data-open-search]").forEach((el) => {
    el.addEventListener("click", openSearch);
  });

  if (searchBackdrop) {
    searchBackdrop.addEventListener("click", (e) => {
      if (e.target === searchBackdrop) closeSearch();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => renderResults(e.target.value));
  }

  // 5. Image lightbox
  const lightbox = document.getElementById("image-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  if (lightbox && lightboxImg) {
    document.querySelectorAll(".blog-img img").forEach((img) => {
      img.addEventListener("click", () => {
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt || "";
        lightbox.classList.add("open");
      });
    });
    lightbox.addEventListener("click", () => {
      lightbox.classList.remove("open");
    });
  }

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (searchBackdrop && searchBackdrop.classList.contains("open")) {
        closeSearch();
      } else {
        openSearch();
      }
    } else if (e.key === "Escape") {
      closeSearch();
      if (lightbox) lightbox.classList.remove("open");
      if (mobileNav) {
        mobileNav.classList.remove("open");
        if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
      }
    }
  });
})();
