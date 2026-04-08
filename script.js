'use strict';

// ============================================
// DOM References
// ============================================
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');
const backToTop = document.getElementById('back-to-top');
const contactForm = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');
const formAnnouncer = document.getElementById('form-announcer');
const submitBtn = document.getElementById('submit-btn');

// ============================================
// Navbar Scroll Behavior
// ============================================
let lastScroll = 0;
let ticking = false;

function updateNavbar() {
  const scrollY = window.scrollY;
  if (scrollY > 80) {
    navbar.classList.add('navbar--scrolled');
  } else {
    navbar.classList.remove('navbar--scrolled');
  }

  // Back to top visibility
  if (scrollY > 500) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }

  ticking = false;
}

window.addEventListener('scroll', function () {
  if (!ticking) {
    requestAnimationFrame(updateNavbar);
    ticking = true;
  }
});

// Initial check
updateNavbar();

// ============================================
// Mobile Menu Toggle
// ============================================
navToggle.addEventListener('click', function () {
  const isOpen = navLinks.classList.toggle('active');
  navToggle.classList.toggle('active');
  navToggle.setAttribute('aria-expanded', isOpen);
  navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menu' : 'Abrir menu');
});

// Close menu on link click
navLinks.querySelectorAll('a').forEach(function (link) {
  link.addEventListener('click', function () {
    navLinks.classList.remove('active');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Abrir menu');
  });
});

// Close menu on outside click
document.addEventListener('click', function (e) {
  if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) {
    navLinks.classList.remove('active');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
  }
});

// ============================================
// Smooth Scrolling with Offset
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();
    const navHeight = navbar.offsetHeight;
    const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;

    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  });
});

// ============================================
// Active Nav Link Tracking
// ============================================
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a:not(.btn)');

const sectionObserver = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(function (a) {
          a.classList.remove('active');
          if (a.getAttribute('href') === '#' + id) {
            a.classList.add('active');
          }
        });
      }
    });
  },
  { rootMargin: '-20% 0px -70% 0px' }
);

sections.forEach(function (section) {
  sectionObserver.observe(section);
});

// ============================================
// Scroll Animations
// ============================================
const animatedElements = document.querySelectorAll('.animate-on-scroll');

const animationObserver = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        // Stagger delay for siblings
        const parent = entry.target.parentElement;
        const siblings = parent.querySelectorAll('.animate-on-scroll');
        let index = 0;
        siblings.forEach(function (sib, i) {
          if (sib === entry.target) index = i;
        });

        setTimeout(function () {
          entry.target.classList.add('visible');
        }, index * 80);

        animationObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

animatedElements.forEach(function (el) {
  animationObserver.observe(el);
});

// ============================================
// Counter Animation
// ============================================
const statNumbers = document.querySelectorAll('.stat-number');
let countersAnimated = false;

const counterObserver = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !countersAnimated) {
        countersAnimated = true;
        animateCounters();
        counterObserver.disconnect();
      }
    });
  },
  { threshold: 0.3 }
);

statNumbers.forEach(function (el) {
  counterObserver.observe(el);
});

function animateCounters() {
  statNumbers.forEach(function (counter) {
    const target = parseInt(counter.getAttribute('data-target'), 10);
    const suffix = counter.getAttribute('data-suffix') || '';
    const duration = 2000;
    const startTime = performance.now();

    function easeOutExpo(t) {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutExpo(progress);
      const current = Math.round(target * eased);

      counter.textContent = current + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  });
}

// ============================================
// FAQ Accordion
// ============================================
const faqItems = document.querySelectorAll('.faq-item');

faqItems.forEach(function (item) {
  const question = item.querySelector('.faq-question');
  const answer = item.querySelector('.faq-answer');
  const answerInner = item.querySelector('.faq-answer-inner');

  question.addEventListener('click', function () {
    const isActive = item.classList.contains('active');

    // Close all others
    faqItems.forEach(function (other) {
      if (other !== item) {
        other.classList.remove('active');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-answer').style.maxHeight = '0';
      }
    });

    // Toggle current
    if (isActive) {
      item.classList.remove('active');
      question.setAttribute('aria-expanded', 'false');
      answer.style.maxHeight = '0';
    } else {
      item.classList.add('active');
      question.setAttribute('aria-expanded', 'true');
      answer.style.maxHeight = answerInner.scrollHeight + 24 + 'px';
    }
  });

  // Keyboard support
  question.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      question.click();
    }
  });
});

// ============================================
// Product Card CTA -> Contact Form
// ============================================
document.querySelectorAll('.product-card .btn').forEach(function (btn) {
  btn.addEventListener('click', function (e) {
    const service = this.getAttribute('data-service');
    if (service) {
      const serviceSelect = document.getElementById('service');
      if (serviceSelect) {
        serviceSelect.value = service;
      }
    }
  });
});

// ============================================
// Contact Form Validation & Submission
// ============================================
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showError(fieldId, errorId) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  if (field) field.classList.add('error');
  if (error) error.style.display = 'block';
}

function clearError(fieldId, errorId) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  if (field) field.classList.remove('error');
  if (error) error.style.display = 'none';
}

// Clear errors on input
['name', 'company', 'email', 'service'].forEach(function (fieldId) {
  var field = document.getElementById(fieldId);
  if (field) {
    field.addEventListener('input', function () {
      clearError(fieldId, fieldId + '-error');
    });
    field.addEventListener('change', function () {
      clearError(fieldId, fieldId + '-error');
    });
  }
});

if (contactForm) {
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    let valid = true;

    // Validate name
    if (!document.getElementById('name').value.trim()) {
      showError('name', 'name-error');
      valid = false;
    }

    // Validate company
    if (!document.getElementById('company').value.trim()) {
      showError('company', 'company-error');
      valid = false;
    }

    // Validate email
    if (!validateEmail(document.getElementById('email').value.trim())) {
      showError('email', 'email-error');
      valid = false;
    }

    // Validate service
    if (!document.getElementById('service').value) {
      showError('service', 'service-error');
      valid = false;
    }

    if (!valid) {
      formAnnouncer.textContent = 'Por favor corrija los errores en el formulario.';
      return;
    }

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="animation:spin 1s linear infinite"><circle cx="12" cy="12" r="10"/></svg> Enviando...';

    // Add spin animation
    if (!document.getElementById('spin-style')) {
      const style = document.createElement('style');
      style.id = 'spin-style';
      style.textContent = '@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}';
      document.head.appendChild(style);
    }

    // Simulate submission
    setTimeout(function () {
      contactForm.style.display = 'none';
      formSuccess.style.display = 'block';
      formAnnouncer.textContent = 'Su mensaje ha sido enviado exitosamente.';
    }, 1500);
  });
}

// ============================================
// Back to Top
// ============================================
backToTop.addEventListener('click', function () {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
