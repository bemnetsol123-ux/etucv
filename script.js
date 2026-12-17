(() => {
  // Mobile drawer toggle
  const navToggle = document.querySelector('.nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  const closeDrawer = () => {
    if (!navToggle || !mobileDrawer) return;
    mobileDrawer.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    mobileDrawer.setAttribute('aria-hidden', 'true');
  };

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        closeDrawer();
        navToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 780 && mobileDrawer.classList.contains('open')) {
        closeDrawer();
      }
    });
  }

  // Print / Save as PDF button
  const printBtn = document.getElementById('print-cv-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  // Experience timeline filter
  const filterTabs = document.querySelectorAll('.filter-tab');
  const timelineEntries = document.querySelectorAll('.timeline-entry');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-filter');

      filterTabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      const visibleEntries = [];
      timelineEntries.forEach((entry) => {
        const tier = entry.getAttribute('data-tier');
        const show = filter === 'all' || tier === filter;
        entry.classList.toggle('is-hidden', !show);
        entry.classList.remove('is-first-visible', 'is-last-visible');
        if (show) {
          visibleEntries.push(entry);
        }
      });

      if (visibleEntries.length) {
        visibleEntries[0].classList.add('is-first-visible');
        visibleEntries[visibleEntries.length - 1].classList.add('is-last-visible');
      }
    });
  });

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
    }, 2200);
  };

  // Copy to clipboard for email & phone
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        const original = btn.textContent;
        btn.textContent = 'Copied';
        btn.classList.add('copied');
        showToast(`Copied ${text}`);
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('copied');
        }, 1800);
      } catch {
        const range = document.createRange();
        const siblingLink = btn.previousElementSibling;
        if (siblingLink) {
          range.selectNodeContents(siblingLink);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          showToast('Selected text — press Ctrl+C to copy');
        }
      }
    });
  });

  // Active nav link highlighting
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.site-nav a');

  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-32% 0px -58% 0px' }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  // Top scroll progress bar
  const progressEl = document.querySelector('.scroll-progress');
  if (progressEl) {
    let ticking = false;
    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      progressEl.style.transform = `scaleX(${ratio})`;
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateProgress);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // Theme toggle (light / dark)
  const themeToggle = document.getElementById('theme-toggle');
  const syncThemeButton = (isDark) => {
    if (!themeToggle) return;
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  };

  if (themeToggle) {
    syncThemeButton(document.documentElement.getAttribute('data-theme') === 'dark');

    themeToggle.addEventListener('click', () => {
      const nextDark = document.documentElement.getAttribute('data-theme') !== 'dark';
      if (nextDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
        try { localStorage.setItem('theme', 'dark'); } catch {}
      } else {
        document.documentElement.removeAttribute('data-theme');
        try { localStorage.setItem('theme', 'light'); } catch {}
      }
      syncThemeButton(nextDark);
    });
  }

  // Deter casual right-click or drag saving on personal portraits
  document.querySelectorAll('.portrait-frame, .about-portrait').forEach((container) => {
    container.addEventListener('contextmenu', (e) => e.preventDefault());
    container.addEventListener('dragstart', (e) => e.preventDefault());
  });

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
