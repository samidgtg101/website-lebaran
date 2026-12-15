/**
 * main.js — Global UI Interactions, Lightbox & Navigation
 */

// Clean URLs on HTTP/HTTPS: remove .html and index.html from address bar
(function cleanUrlOnWebServer() {
  if (typeof window !== 'undefined' && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
    // Skip on local development servers (e.g. VS Code Live Server) that do not support URL rewriting
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) {
      return;
    }
    const path = window.location.pathname;
    if (path.endsWith('.html') || path.endsWith('/index') || path.endsWith('index')) {
      let clean = path.replace(/(\/)?index(\.html)?$/, '$1').replace(/\.html$/, '');
      if (!clean) clean = '/';
      window.history.replaceState(null, '', clean + window.location.search + window.location.hash);
    }
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  // 1. Announcement Banner & Session Storage
  const banner = document.getElementById('top-announcement-banner');
  const closeBannerBtn = document.getElementById('btn-close-banner');
  
  if (banner && sessionStorage.getItem('lb_announcement_closed') === 'true') {
    banner.style.display = 'none';
  }

  if (closeBannerBtn && banner) {
    closeBannerBtn.addEventListener('click', () => {
      banner.style.display = 'none';
      sessionStorage.setItem('lb_announcement_closed', 'true');
    });
  }

  // 2. Sticky Navbar Shadow on Scroll
  const navbar = document.querySelector('.navbar-lebaran');
  if (navbar) {
    const handleScroll = () => {
      if (window.scrollY > 8) {
        navbar.classList.add('navbar-scrolled');
      } else {
        navbar.classList.remove('navbar-scrolled');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  // 3. Dynamic Footer Year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 4. Portfolio Filter System
  const filterBtns = document.querySelectorAll('.lb-filter-btn');
  const portfolioItems = document.querySelectorAll('.lb-portfolio-item');

  if (filterBtns.length > 0 && portfolioItems.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active class
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        portfolioItems.forEach(item => {
          const category = item.getAttribute('data-category');
          if (filterValue === 'all' || category === filterValue || category.includes(filterValue)) {
            item.style.display = 'block';
            setTimeout(() => { item.style.opacity = '1'; }, 10);
          } else {
            item.style.opacity = '0';
            setTimeout(() => { item.style.display = 'none'; }, 200);
          }
        });
      });
    });
  }

  // 5. Native <dialog> Lightbox for Portfolio & Photos
  const lightbox = document.getElementById('portfolio-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxClose = document.getElementById('lightbox-close');

  if (lightbox) {
    document.querySelectorAll('.lb-open-lightbox').forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const title = trigger.getAttribute('data-title') || 'Detail Proyek';
        const desc = trigger.getAttribute('data-desc') || '';
        const imgSource = trigger.getAttribute('data-img') || '';

        if (lightboxTitle) lightboxTitle.textContent = title;
        if (lightboxDesc) lightboxDesc.textContent = desc;
        if (lightboxImg && imgSource) {
          lightboxImg.src = imgSource;
          lightboxImg.alt = title;
        }

        lightbox.showModal();
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', () => {
        lightbox.close();
      });
    }

    // Close when clicking outside modal backdrop
    lightbox.addEventListener('click', (e) => {
      const rect = lightbox.getBoundingClientRect();
      const isInDialog = (rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX && e.clientX <= rect.left + rect.width);
      if (!isInDialog) {
        lightbox.close();
      }
    });
  }

  // 6. Smooth Scroll for Table of Contents Links
  document.querySelectorAll('.lb-toc a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerOffset = 90;
        const elementPosition = targetEl.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // 7. Open all internal links in a new tab (_blank)
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
      return;
    }
    if (link.hasAttribute('data-bs-toggle')) {
      return;
    }
    try {
      const url = new URL(href, window.location.href);
      if (url.origin === window.location.origin || window.location.protocol === 'file:' && !/^https?:\/\//i.test(href)) {
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      }
    } catch (_) {
      if (!/^https?:\/\//i.test(href)) {
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      }
    }
  });
});
