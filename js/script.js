/* ============================================
   AETHER — Vanilla JS
   Theme, Navigation, Animations, Interactions
   ============================================ */

(function () {
  'use strict';

  // ---------- Theme System ----------
  const THEME_KEY = 'aether-theme';

  function getSystemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    const root = document.documentElement;
    if (theme === 'system') {
      root.removeAttribute('data-theme');
      // Let CSS media query handle it
    } else {
      root.setAttribute('data-theme', theme);
    }
    localStorage.setItem(THEME_KEY, theme);
    updateThemeUI(theme);
  }

  function updateThemeUI(theme) {
    document.querySelectorAll('.theme-option').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === theme);
    });
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'system';
    applyTheme(saved);

    // Listen for system changes when in system mode
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (localStorage.getItem(THEME_KEY) === 'system') {
        applyTheme('system');
      }
    });
  }

  // ---------- Settings Panel ----------
  function initSettings() {
    const toggle = document.querySelector('.btn-settings');
    const panel = document.querySelector('.settings-panel');
    const overlay = document.querySelector('.settings-overlay');

    if (!toggle || !panel) return;

    function open() {
      panel.classList.add('open');
      overlay.classList.add('open');
      toggle.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function close() {
      panel.classList.remove('open');
      overlay.classList.remove('open');
      toggle.classList.remove('active');
      document.body.style.overflow = '';
    }

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (panel.classList.contains('open')) close();
      else open();
    });

    overlay.addEventListener('click', close);

    document.querySelectorAll('.theme-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyTheme(btn.dataset.theme);
      });
    });

    // Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('open')) close();
    });
  }

  // ---------- Mobile Menu ----------
  function initMobileMenu() {
    const toggle = document.querySelector('.menu-toggle');
    const links = document.querySelector('.nav-links');

    if (!toggle || !links) return;

    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
      toggle.classList.toggle('active');
    });

    // Close on link click
    links.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        links.classList.remove('open');
        toggle.classList.remove('active');
      });
    });
  }

  // ---------- Navbar scroll ----------
  function initNavbar() {
    const nav = document.querySelector('.navbar');
    if (!nav) return;

    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ---------- IntersectionObserver reveals ----------
  function initReveals() {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-scale, .intro-statement');
    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Stagger words if intro
            if (entry.target.classList.contains('intro-statement')) {
              const words = entry.target.querySelectorAll('.word');
              words.forEach((w, i) => {
                w.style.transitionDelay = `${i * 0.06}s`;
              });
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    els.forEach((el) => observer.observe(el));
  }

  // ---------- Project filtering ----------
  function initFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('[data-category]');

    if (!buttons.length || !cards.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;

        cards.forEach((card) => {
          const cats = card.dataset.category.split(' ');
          const match = filter === 'all' || cats.includes(filter);

          if (match) {
            card.style.display = '';
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            requestAnimationFrame(() => {
              card.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            });
          } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(10px)';
            setTimeout(() => {
              card.style.display = 'none';
            }, 300);
          }
        });
      });
    });
  }

  // ---------- Process timeline progress ----------
  function initProcess() {
    const steps = document.querySelectorAll('.process-step');
    const progress = document.querySelector('.process-progress');
    if (!steps.length || !progress) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
            // Update progress line roughly
            const index = Array.from(steps).indexOf(entry.target);
            const pct = ((index + 1) / steps.length) * 100;
            progress.style.height = `${pct}%`;
          }
        });
      },
      { threshold: 0.4 }
    );

    steps.forEach((s) => observer.observe(s));
  }

  // ---------- Magnetic buttons (desktop) ----------
  function initMagnetic() {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches === false) return;

    document.querySelectorAll('.btn-magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // ---------- Custom cursor for projects ----------
  function initCursor() {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches === false) return;

    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    cursor.textContent = 'VIEW\nPROJECT';
    document.body.appendChild(cursor);

    let mouseX = 0, mouseY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top = mouseY + 'px';
    });

    document.querySelectorAll('.project-image-wrap, .project-loop-item').forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('visible'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('visible'));
    });
  }

  // ---------- Contact form validation ----------
  function initForm() {
    const form = document.querySelector('#contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      form.querySelectorAll('[required]').forEach((input) => {
        const group = input.closest('.form-group');
        if (!input.value.trim()) {
          group.classList.add('error');
          valid = false;
        } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
          group.classList.add('error');
          valid = false;
        } else {
          group.classList.remove('error');
        }
      });

      if (valid) {
        const btn = form.querySelector('button[type="submit"]');
        const original = btn.textContent;
        btn.textContent = 'Message Sent ✓';
        btn.disabled = true;
        form.reset();
        setTimeout(() => {
          btn.textContent = original;
          btn.disabled = false;
        }, 3000);
      }
    });

    form.querySelectorAll('input, textarea, select').forEach((input) => {
      input.addEventListener('input', () => {
        input.closest('.form-group')?.classList.remove('error');
      });
    });
  }

  // ---------- Smooth active nav link ----------
  function setActiveNav() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach((a) => {
      const href = a.getAttribute('href');
      if (href === path || (path === '' && href === 'index.html')) {
        a.classList.add('active');
      }
    });
  }

  // ---------- Init all ----------
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initSettings();
    initMobileMenu();
    initNavbar();
    initReveals();
    initFilters();
    initProcess();
    initMagnetic();
    initCursor();
    initForm();
    setActiveNav();
  });
})();