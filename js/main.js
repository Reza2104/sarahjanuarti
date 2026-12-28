/* Sarah Januarti - Site Interactions */
(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  /* 1. Sticky Header Scroll Hairline */
  var header = document.querySelector(".site-header");
  if (header) {
    var syncHeaderBorder = function () {
      if (window.scrollY > 12) {
        header.classList.add("is-scrolled");
      } else {
        header.classList.remove("is-scrolled");
      }
    };
    syncHeaderBorder();
    window.addEventListener("scroll", syncHeaderBorder, { passive: true });
  }

  /* 2. Accessible Mobile Navigation Drawer */
  var menuToggle = document.getElementById("menu-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  if (menuToggle && mobileNav) {
    var setMenuState = function (open) {
      menuToggle.setAttribute("aria-expanded", String(open));
      mobileNav.classList.toggle("is-open", open);
      mobileNav.hidden = !open;
    };

    setMenuState(false);

    menuToggle.addEventListener("click", function () {
      var isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isOpen);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 768 && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuState(false);
      }
    });
  }

  /* 3. Purposeful One-Time Scroll Reveal (Honors Reduced Motion) */
  var revealNodes = document.querySelectorAll("[data-reveal]");
  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealNodes.length > 0) {
    var revealAllVisibleOrAbove = function () {
      var viewHeight = window.innerHeight || document.documentElement.clientHeight;
      revealNodes.forEach(function (node) {
        if (!node.classList.contains("is-visible")) {
          var rect = node.getBoundingClientRect();
          if (rect.top <= viewHeight + 40) {
            node.classList.add("is-visible");
          }
        }
      });
    };

    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealNodes.forEach(function (node) {
        node.classList.add("is-visible");
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: "0px 0px 20px 0px" }
      );

      revealNodes.forEach(function (node) {
        observer.observe(node);
      });

      revealAllVisibleOrAbove();
      window.addEventListener("scroll", revealAllVisibleOrAbove, { passive: true });
    }
  }

  /* 4. Blog Topic Filter with Accessible Live Status & Empty State */
  var filterButtons = document.querySelectorAll("[data-blog-filter]");
  var blogEntries = document.querySelectorAll("[data-blog-category]");
  var filterStatus = document.getElementById("blog-filter-status");
  var emptyState = document.getElementById("blog-empty-state");
  var resetFilterBtn = document.getElementById("blog-reset-filter");

  if (filterButtons.length > 0 && blogEntries.length > 0) {
    var applyFilter = function (category) {
      var visibleCount = 0;

      filterButtons.forEach(function (btn) {
        var active = btn.getAttribute("data-blog-filter") === category;
        btn.setAttribute("aria-pressed", String(active));
      });

      blogEntries.forEach(function (item) {
        var itemCat = item.getAttribute("data-blog-category");
        var matches = category === "semua" || itemCat === category;
        item.hidden = !matches;
        if (matches) {
          visibleCount += 1;
        }
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }

      if (filterStatus) {
        filterStatus.textContent = "Menampilkan " + visibleCount + " tulisan.";
      }
    };

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-blog-filter"));
      });
    });

    if (resetFilterBtn) {
      resetFilterBtn.addEventListener("click", function () {
        applyFilter("semua");
      });
    }
  }

  /* 5. Contact Copy-to-Clipboard with Polite Live Feedback */
  var copyButtons = document.querySelectorAll("[data-copy-value]");
  var copyFeedback = document.getElementById("copy-feedback");

  if (copyButtons.length > 0) {
    var showFeedback = function (message) {
      if (copyFeedback) {
        copyFeedback.textContent = message;
      }
    };

    copyButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.getAttribute("data-copy-value");
        var label = btn.getAttribute("data-copy-label") || "Teks";
        if (!value) {
          return;
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(value)
            .then(function () {
              showFeedback(label + " berhasil disalin: " + value);
            })
            .catch(function () {
              showFeedback("Gagal menyalin otomatis. Silakan salin manual: " + value);
            });
        } else {
          var temp = document.createElement("textarea");
          temp.value = value;
          temp.setAttribute("readonly", "");
          temp.style.position = "absolute";
          temp.style.left = "-9999px";
          document.body.appendChild(temp);
          temp.select();
          try {
            document.execCommand("copy");
            showFeedback(label + " berhasil disalin: " + value);
          } catch (err) {
            showFeedback("Silakan salin manual: " + value);
          }
          document.body.removeChild(temp);
        }
      });
    });
  }
})();
