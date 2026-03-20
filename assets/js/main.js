/**
 * PORTFOLIO — main.js
 * Ritvik Personal Portfolio
 * ─────────────────────────────────────────────────────────
 * Modules:
 *   1. Navbar scroll behaviour
 *   2. Active nav link on scroll (Intersection Observer)
 *   3. Scroll reveal animations
 *   4. Project card keyboard accessibility
 *   5. Project filter system
 *   6. Contact form validation
 *   7. Misc (year in footer, etc.)
 * ─────────────────────────────────────────────────────────
 */

'use strict';

/* ─────────────────────────────────────────────────────────
   1. NAVBAR — Add .scrolled class after scrolling past hero
   ───────────────────────────────────────────────────────── */
(function initNavbar() {
  const nav = document.getElementById('mainNav');
  if (!nav) return;

  const threshold = 80;

  function onScroll() {
    if (window.scrollY > threshold) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on load
})();


/* ─────────────────────────────────────────────────────────
   2. ACTIVE NAV LINK — highlight link for visible section
   ───────────────────────────────────────────────────────── */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('#mainNav .nav-link[href^="#"]');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            const href = link.getAttribute('href').replace('#', '');
            link.classList.toggle('active-section', href === id);
          });
        }
      });
    },
    {
      rootMargin: '-40% 0px -55% 0px',
      threshold: 0,
    }
  );

  sections.forEach((section) => observer.observe(section));
})();


/* ─────────────────────────────────────────────────────────
   3. SCROLL REVEAL — animate elements on enter
   ───────────────────────────────────────────────────────── */
(function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-right');
  if (!revealEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // animate only once
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -60px 0px',
    }
  );

  revealEls.forEach((el) => observer.observe(el));
})();


/* ─────────────────────────────────────────────────────────
   4. PROJECT CARDS — keyboard (Enter / Space) triggers modal
   ───────────────────────────────────────────────────────── */
(function initCardKeyboard() {
  const cards = document.querySelectorAll('.project-card[role="button"]');
  cards.forEach((card) => {
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click(); // Bootstrap data-bs-toggle handles the modal
      }
    });
  });
})();


/* ─────────────────────────────────────────────────────────
   5. PROJECT FILTER
   ───────────────────────────────────────────────────────── */
(function initProjectFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectItems = document.querySelectorAll('.project-item');

  if (!filterBtns.length || !projectItems.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update active button
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      // Show / hide items
      projectItems.forEach((item) => {
        const category = item.dataset.category;
        const shouldShow = filter === 'all' || category === filter;

        if (shouldShow) {
          item.classList.remove('hidden');
          // Re-trigger reveal animation for newly shown items
          const revealEl = item.querySelector('.reveal-up');
          if (revealEl) {
            revealEl.classList.remove('visible');
            requestAnimationFrame(() => {
              requestAnimationFrame(() => revealEl.classList.add('visible'));
            });
          }
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });
})();


/* ─────────────────────────────────────────────────────────
   6. CONTACT FORM VALIDATION
   ───────────────────────────────────────────────────────── */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('submitBtn');
  const successMsg = document.getElementById('formSuccess');
  const errorMsg = document.getElementById('formError');

  /** Show an inline field error */
  function setFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (!field || !errorEl) return;
    field.classList.add('is-invalid');
    errorEl.textContent = message;
  }

  /** Clear all field errors */
  function clearErrors() {
    form.querySelectorAll('.form-control').forEach((f) => f.classList.remove('is-invalid'));
    form.querySelectorAll('.invalid-feedback').forEach((e) => (e.textContent = ''));
    successMsg.classList.remove('visible');
    errorMsg.classList.remove('visible');
  }

  /** Basic email regex */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  /** Validate all fields, return true if valid */
  function validateForm() {
    const name = document.getElementById('formName').value.trim();
    const email = document.getElementById('formEmail').value.trim();
    const message = document.getElementById('formMessage').value.trim();
    let valid = true;

    if (!name || name.length < 2) {
      setFieldError('formName', 'nameError', 'Please enter your full name (at least 2 characters).');
      valid = false;
    }

    if (!email) {
      setFieldError('formEmail', 'emailError', 'Email address is required.');
      valid = false;
    } else if (!isValidEmail(email)) {
      setFieldError('formEmail', 'emailError', 'Please enter a valid email address.');
      valid = false;
    }

    if (!message || message.length < 10) {
      setFieldError('formMessage', 'messageError', 'Message must be at least 10 characters.');
      valid = false;
    }

    return valid;
  }

  /** Simulate async form submission */
  function fakeSubmit() {
    return new Promise((resolve) => setTimeout(resolve, 1500));
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    if (!validateForm()) return;

    // Loading state
    submitBtn.classList.add('loading');
    submitBtn.querySelector('.btn-text').textContent = 'Sending…';

    try {
      await fakeSubmit();

      // Success
      form.reset();
      successMsg.textContent = '✓ Message sent! I\'ll get back to you within 24 hours.';
      successMsg.classList.add('visible');
      submitBtn.querySelector('.btn-text').textContent = 'Send Message';
    } catch {
      errorMsg.textContent = '✕ Something went wrong. Please try again or email me directly.';
      errorMsg.classList.add('visible');
      submitBtn.querySelector('.btn-text').textContent = 'Send Message';
    } finally {
      submitBtn.classList.remove('loading');
    }
  });

  // Live validation — clear error on input
  form.querySelectorAll('.form-control').forEach((field) => {
    field.addEventListener('input', () => {
      field.classList.remove('is-invalid');
    });
  });
})();


/* ─────────────────────────────────────────────────────────
   7. SMOOTH SCROLL for same-page anchor links
   ───────────────────────────────────────────────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      // Close mobile nav if open
      const navMenu = document.getElementById('navMenu');
      const bsCollapse = window.bootstrap?.Collapse.getInstance(navMenu);
      bsCollapse?.hide();

      const navH = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-h') || '72'
      );
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ─────────────────────────────────────────────────────────
   8. DYNAMIC YEAR in footer (if element exists)
   ───────────────────────────────────────────────────────── */
(function setYear() {
  const el = document.getElementById('currentYear');
  if (el) el.textContent = new Date().getFullYear();
})();
