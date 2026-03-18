// HANYANG Architects — Main JS

document.addEventListener('DOMContentLoaded', () => {

  // --- Header scroll behavior ---
  const header = document.querySelector('header');
  if (header) {
    const updateHeader = () => {
      if (window.scrollY > 60) {
        header.classList.remove('transparent');
        header.classList.add('solid');
      } else {
        header.classList.add('transparent');
        header.classList.remove('solid');
      }
    };
    window.addEventListener('scroll', updateHeader);
    updateHeader();
  }

  // --- Mobile nav ---
  const hamburger = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      mobileNav.classList.toggle('open');
      const spans = hamburger.querySelectorAll('span');
      if (mobileNav.classList.contains('open')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans[0].style.transform = '';
        spans[1].style.opacity = '';
        spans[2].style.transform = '';
      }
    });
    mobileNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => mobileNav.classList.remove('open'));
    });
  }

  // --- Active nav link ---
  const navLinks = document.querySelectorAll('nav a, .mobile-nav a');
  navLinks.forEach(link => {
    if (link.href === window.location.href) {
      link.classList.add('active');
    }
  });

  // --- Project filter (projects page) ---
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectItems = document.querySelectorAll('.project-item');

  if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        projectItems.forEach(item => {
          if (filter === 'all' || item.dataset.type === filter) {
            item.classList.remove('hidden');
          } else {
            item.classList.add('hidden');
          }
        });
      });
    });
  }

  // --- Language toggle ---
  const langBtn = document.querySelector('.lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      const isKo = document.documentElement.lang === 'ko';
      document.documentElement.lang = isKo ? 'en' : 'ko';
      langBtn.textContent = isKo ? 'KO' : 'EN';
      // Simple show/hide of .lang-ko and .lang-en elements
      document.querySelectorAll('.lang-ko').forEach(el => {
        el.style.display = isKo ? 'none' : '';
      });
      document.querySelectorAll('.lang-en').forEach(el => {
        el.style.display = isKo ? '' : 'none';
      });
    });
  }

  // --- Scroll reveal ---
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => observer.observe(el));
  }

  // --- Counter animation ---
  const counters = document.querySelectorAll('.counter');
  if (counters.length > 0) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.target);
          const duration = 1500;
          const start = performance.now();
          const animate = (time) => {
            const elapsed = time - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target);
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
          counterObserver.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(el => counterObserver.observe(el));
  }

  // --- Lightbox ---
  const lightbox = document.createElement('div');
  lightbox.id = 'lightbox';
  lightbox.innerHTML = `
    <div id="lightbox-overlay"></div>
    <button id="lightbox-close">&#x2715;</button>
    <div id="lightbox-zoom-btns">
      <button id="lightbox-zoom-in">+</button>
      <button id="lightbox-zoom-out">−</button>
      <button id="lightbox-zoom-reset">Reset</button>
    </div>
    <div id="lightbox-canvas">
      <img id="lightbox-img" src="" alt="" />
    </div>
  `;
  document.body.appendChild(lightbox);

  const lightboxEl    = document.getElementById('lightbox');
  const lightboxImg   = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxOverlay = document.getElementById('lightbox-overlay');
  const lightboxCanvas  = document.getElementById('lightbox-canvas');

  let scale = 1, originX = 0, originY = 0;
  let dragging = false, dragStartX, dragStartY, dragOriginX, dragOriginY;

  function applyTransform(animate) {
    lightboxImg.style.transition = animate ? 'transform 0.15s ease' : 'none';
    lightboxImg.style.transform = `translate(${originX}px, ${originY}px) scale(${scale})`;
    lightboxCanvas.style.cursor = scale > 1 ? (dragging ? 'grabbing' : 'grab') : 'default';
  }

  function resetZoom() {
    scale = 1; originX = 0; originY = 0;
    applyTransform(true);
  }

  function openLightbox(src, alt) {
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    resetZoom();
    lightboxEl.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightboxEl.classList.remove('active');
    document.body.style.overflow = '';
    resetZoom();
  }

  // Buttons
  document.getElementById('lightbox-zoom-in').addEventListener('click', () => {
    scale = Math.min(scale + 0.5, 5);
    applyTransform(true);
  });
  document.getElementById('lightbox-zoom-out').addEventListener('click', () => {
    scale = Math.max(scale - 0.5, 1);
    if (scale === 1) { originX = 0; originY = 0; }
    applyTransform(true);
  });
  document.getElementById('lightbox-zoom-reset').addEventListener('click', resetZoom);

  // Scroll wheel zoom
  lightboxCanvas.addEventListener('wheel', e => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    scale = Math.min(Math.max(scale + delta, 1), 5);
    if (scale === 1) { originX = 0; originY = 0; }
    applyTransform(true);
  }, { passive: false });

  // Drag to pan — snaps back to center on release
  lightboxCanvas.addEventListener('mousedown', e => {
    if (scale <= 1) return;
    dragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    applyTransform(false);
  });
  window.addEventListener('mousemove', e => {
    if (!dragging) return;
    originX = e.clientX - dragStartX;
    originY = e.clientY - dragStartY;
    applyTransform(false);
  });
  function stopDrag() {
    if (!dragging) return;
    dragging = false;
    originX = 0;
    originY = 0;
    applyTransform(true);
  }
  window.addEventListener('mouseup', stopDrag);
  window.addEventListener('mouseleave', stopDrag);

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxOverlay.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === '+' || e.key === '=') { scale = Math.min(scale + 0.5, 5); applyTransform(true); }
    if (e.key === '-') { scale = Math.max(scale - 0.5, 1); if (scale === 1) { originX = 0; originY = 0; } applyTransform(true); }
  });

  // Attach to project containers (overlay sits on top of img, so listen on the card)
  document.querySelectorAll('.project-item, .project-card').forEach(card => {
    card.style.cursor = 'zoom-in';
    card.addEventListener('click', () => {
      const img = card.querySelector('.project-item-img, .project-card-img');
      if (img && img.src) openLightbox(img.src, img.alt);
    });
  });

});

// Add reveal CSS
const style = document.createElement('style');
style.textContent = `
  .reveal { opacity: 0; transform: translateY(30px); transition: opacity 0.7s ease, transform 0.7s ease; }
  .reveal.visible { opacity: 1; transform: translateY(0); }
  .reveal:nth-child(2) { transition-delay: 0.1s; }
  .reveal:nth-child(3) { transition-delay: 0.2s; }
  .reveal:nth-child(4) { transition-delay: 0.3s; }
  .reveal:nth-child(5) { transition-delay: 0.4s; }
`;
document.head.appendChild(style);
