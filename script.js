(() => {
  'use strict';

  // 1. Dynamic Footer Year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 1b. Graceful Image Fallback for External/Missing Previews
  document.querySelectorAll('img[data-fallback-target]').forEach((img) => {
    const activateFallback = () => {
      const target = document.getElementById(img.dataset.fallbackTarget);
      const hideParent = img.dataset.hideParent
        ? document.getElementById(img.dataset.hideParent)
        : null;
      if (target) {
        img.hidden = true;
        if (hideParent) hideParent.hidden = true;
        target.hidden = false;
      }
    };
    img.addEventListener('error', activateFallback);
    if (img.complete && img.naturalWidth === 0) {
      activateFallback();
    }
  });

  // 2. Mobile Navigation Drawer
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  const setMobileMenu = (open) => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileNav.hidden = !open;
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });
  }

  // 3. Active Nav Link Highlighting on Scroll
  const navLinks = document.querySelectorAll('.nav-desktop .nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 140;
    let currentId = '';

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('is-active', href === `#${currentId}`);
    });
  };

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  window.addEventListener('load', updateActiveNav);

  // 4. Email Copy + Toast Notification
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  };

  document.querySelectorAll('.email-copy-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const email = trigger.dataset.email || 'shehabahmed2020all@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(email)
          .then(() => showToast('Copied!'))
          .catch(() => {});
      }
    });
  });

  // 5. Certification Category Filters
  const filterButtons = document.querySelectorAll('.filter-btn');
  const certCards = Array.from(document.querySelectorAll('.cert-card'));

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      certCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.hidden = !matches;
      });
    });
  });

  // 6. Certificate Lightbox Modal
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxIssuer = document.getElementById('lightbox-issuer');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activeCertIndex = -1;
  let lastFocusedEl = null;

  const getVisibleCerts = () => certCards.filter((card) => !card.hidden);

  const renderLightboxCert = (index) => {
    const visible = getVisibleCerts();
    if (!visible.length) return;
    const normalized = (index + visible.length) % visible.length;
    activeCertIndex = normalized;
    const card = visible[normalized];

    lightboxImg.src = card.dataset.img || '';
    lightboxImg.alt = card.dataset.title || 'Certificate preview';
    lightboxTitle.textContent = card.dataset.title || '';
    lightboxIssuer.textContent = card.dataset.issuer || '';
  };

  const openLightbox = (card) => {
    if (!lightbox) return;
    const visible = getVisibleCerts();
    const index = visible.indexOf(card);
    lastFocusedEl = document.activeElement;
    renderLightboxCert(index >= 0 ? index : 0);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    lightboxImg.src = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  };

  certCards.forEach((card) => {
    card.addEventListener('click', () => openLightbox(card));
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => renderLightboxCert(activeCertIndex - 1));
  lightboxNext?.addEventListener('click', () => renderLightboxCert(activeCertIndex + 1));

  document.querySelectorAll('[data-close-lightbox]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightboxCert(activeCertIndex - 1);
    if (e.key === 'ArrowRight') renderLightboxCert(activeCertIndex + 1);
  });

  // 7. Contact Form Validation & Web3Forms Submission
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const formStatus = document.getElementById('form-status');

  const setFieldError = (fieldId, message) => {
    const input = document.getElementById(fieldId);
    const errorEl = document.getElementById(`error-${fieldId}`);
    if (input) input.classList.toggle('is-invalid', Boolean(message));
    if (errorEl) errorEl.textContent = message || '';
  };

  const validateForm = () => {
    let valid = true;
    const name = document.getElementById('name')?.value.trim() || '';
    const email = document.getElementById('email')?.value.trim() || '';
    const message = document.getElementById('message')?.value.trim() || '';

    if (name.length < 2) {
      setFieldError('name', 'Please enter your name.');
      valid = false;
    } else {
      setFieldError('name', '');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setFieldError('email', 'Please enter a valid email address.');
      valid = false;
    } else {
      setFieldError('email', '');
    }

    if (message.length < 10) {
      setFieldError('message', 'Please enter a message of at least 10 characters.');
      valid = false;
    } else {
      setFieldError('message', '');
    }

    return valid;
  };

  if (contactForm) {
    ['name', 'email', 'message'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => {
        setFieldError(id, '');
      });
    });

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (formStatus) {
        formStatus.textContent = '';
        formStatus.className = 'form-status';
      }

      if (!validateForm()) return;

      const formData = new FormData(contactForm);
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();

        if (response.ok && data.success) {
          contactForm.reset();
          if (formStatus) {
            formStatus.textContent = 'Message sent! I will get back to you soon.';
            formStatus.classList.add('is-success');
          }
        } else {
          throw new Error(data.message || 'Submission failed.');
        }
      } catch (err) {
        if (formStatus) {
          formStatus.textContent =
            'Could not send message right now. Please email shehabahmed2020all@gmail.com directly.';
          formStatus.classList.add('is-error');
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Message';
        }
      }
    });
  }
})();
