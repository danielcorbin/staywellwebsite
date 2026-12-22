// Staywell Health - Main JavaScript
// Hamburger menu toggle - MUST be at top for onclick to work
function toggleMenu() {
  const navLinks = document.querySelector('.nav-links');
  if (navLinks) {
    navLinks.classList.toggle('active');
  }
}

// Header, menu, and phone layout shared by every main page.
// Runs as soon as this file loads, before translations are applied, so anything
// added here with a data-i18n key is translated by js/i18n.js like the rest of the page.
const MEET_AND_GREET_URL = 'https://staywellforlife.hint.com/booking?appointment-type=appty-fc881b06ab392a22';

function setUpSharedHeader() {
  const links = document.querySelector('nav .nav-links');
  const button = document.querySelector('nav .hamburger');
  if (!links || !button) return;

  // Pages normally link css/shared.css and the booking button themselves. This covers
  // pages that do not, such as the scheduled blog.html snapshots in blog/_scheduled.
  if (!document.querySelector('link[href$="css/shared.css"]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'css/shared.css';
    document.head.appendChild(css);
  }
  if (!links.querySelector('.nav-book')) {
    const item = document.createElement('li');
    item.innerHTML = '<a class="nav-book" data-i18n="nav.book" target="_blank">Free Meet &amp; Greet</a>';
    item.firstChild.href = MEET_AND_GREET_URL;
    links.appendChild(item);
  }

  // Tell screen readers whether the phone menu is open. Each page's inline script
  // opens and closes it; this keeps aria-expanded in step.
  links.id = links.id || 'site-menu';
  button.type = 'button';
  button.setAttribute('aria-controls', links.id);
  const sync = () => button.setAttribute('aria-expanded', String(links.classList.contains('active')));
  sync();
  button.addEventListener('click', sync);
  links.addEventListener('click', sync);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links.classList.contains('active')) {
      links.classList.remove('active');
      sync();
      button.focus();
    }
  });
  // "Resources" is only a heading, so tapping it should not close the phone menu.
  links.addEventListener('click', (e) => {
    if (e.target.closest('a.dropbtn[href="#"]')) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // Mark the page the visitor is on
  const here = window.location.pathname.split('/').pop() || 'index.html';
  links.querySelectorAll('a[href="' + here + '"]').forEach((a) => a.setAttribute('aria-current', 'page'));
}

// Lets css/shared.css keep floating buttons off the first screen and above the cookie notice.
function setUpFloatingButtons() {
  const root = document.documentElement;
  const markTop = () => root.classList.toggle('at-top', window.scrollY < window.innerHeight * 0.6);
  markTop();
  window.addEventListener('scroll', markTop, { passive: true });
  window.addEventListener('resize', () => { markTop(); measureCookieBanner(); });
  document.addEventListener('staywell:langchange', measureCookieBanner);
}

function measureCookieBanner() {
  const banner = document.getElementById('cookie-banner');
  const height = banner ? banner.offsetHeight : 0;
  document.documentElement.style.setProperty('--cookie-h', height + 'px');
}

setUpSharedHeader();
setUpFloatingButtons();

// Navigation and site functionality
class SiteNavigation {
  constructor() {
    this.init();
  }
  
  init() {
    this.setupMobileMenu();
    this.setupSmoothScroll();
    this.trackAnalytics();
  }
  
  setupMobileMenu() {
    // Mobile menu is handled by inline script in HTML
    // This prevents duplicate event listeners
  }
  
  setupSmoothScroll() {
    // Dropdown headers that have no page of their own (e.g. "Resources") should not jump to the top of the page
    document.querySelectorAll('a.dropbtn[href="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) { e.preventDefault(); });
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) {
            const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            target.scrollIntoView({ 
              behavior: calm ? 'auto' : 'smooth',
              block: 'start'
            });
          }
        }
      });
    });
  }
  
  trackAnalytics() {
    // Track CTA button clicks
    document.querySelectorAll('.btn-primary, .btn-secondary').forEach(button => {
      button.addEventListener('click', (e) => {
        const buttonText = e.target.textContent.trim();
        if (typeof gtag !== 'undefined') {
          gtag('event', 'click', {
            'event_category': 'CTA',
            'event_label': buttonText
          });
        }
      });
    });
    
    // Track phone number clicks
    document.querySelectorAll('a[href^="tel:"], a[href^="sms:"]').forEach(link => {
      link.addEventListener('click', (e) => {
        if (typeof gtag !== 'undefined') {
          gtag('event', 'click', {
            'event_category': 'Contact',
            'event_label': 'Phone Click'
          });
        }
      });
    });
    
    // Track outbound links
    document.querySelectorAll('a[target="_blank"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const url = e.target.href;
        if (typeof gtag !== 'undefined') {
          gtag('event', 'click', {
            'event_category': 'Outbound Link',
            'event_label': url
          });
        }
      });
    });
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new SiteNavigation();
  
  // Add lazy loading to images
  if ('loading' in HTMLImageElement.prototype) {
    const images = document.querySelectorAll('img[loading="lazy"]');
    images.forEach(img => {
      img.src = img.dataset.src || img.src;
    });
  }
});

// Cookie consent (simple version)
function initCookieConsent() {
  const cookieConsent = localStorage.getItem('cookieConsent');
  if (!cookieConsent) {
    const banner = document.getElementById('cookie-banner');
    if (banner) {
      banner.style.display = 'block';
    }
  }
  measureCookieBanner();
}

function acceptCookies() {
  localStorage.setItem('cookieConsent', 'true');
  const banner = document.getElementById('cookie-banner');
  if (banner) {
    banner.style.display = 'none';
  }
  measureCookieBanner();
}

// Initialize cookie consent on load
document.addEventListener('DOMContentLoaded', initCookieConsent);
