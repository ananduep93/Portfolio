/**
 * Anandu EP Portfolio Logic - High Performance & Interactive Animations Module
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initParticles();
  initTypewriter();
  initScrollReveal();
  initNavigation();
  initContactForm();
  initCertModals();
  initAnimeAnimations();
  initSpotlightShimmer();
  initClickBurst();
  initCard3DTilt();
  initMagneticButtons();
  initButtonMicroBounce();
});

// ==========================================
// 0. Light / Dark Mode Theme Toggle
// ==========================================
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';

  if (savedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      if (currentTheme === 'light') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('portfolio-theme', 'dark');
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('portfolio-theme', 'light');
      }
    });
  }
}

// ==========================================
// 1. Ambient 2D Floating Particles Background
// ==========================================
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let particlesArray = [];
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const particleCount = isTouchDevice ? 20 : 40; // High performance on mobile
  const connectionDistance = 110;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();

  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(resizeCanvas, 200);
  });

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 1;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4;
      this.color = Math.random() > 0.5 ? 'rgba(0, 242, 254, ' : 'rgba(168, 85, 247, ';
      this.opacity = Math.random() * 0.4 + 0.2;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
      if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }

    draw() {
      ctx.fillStyle = `${this.color}${this.opacity})`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function createParticles() {
    particlesArray = [];
    for (let i = 0; i < particleCount; i++) {
      particlesArray.push(new Particle());
    }
  }
  createParticles();

  const connectionDistanceSq = connectionDistance * connectionDistance;

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
      particlesArray[i].update();
      particlesArray[i].draw();

      for (let j = i + 1; j < particlesArray.length; j++) {
        let dx = particlesArray[i].x - particlesArray[j].x;
        let dy = particlesArray[i].y - particlesArray[j].y;
        let distSq = dx * dx + dy * dy;

        if (distSq < connectionDistanceSq) {
          let dist = Math.sqrt(distSq);
          let alpha = (1 - (dist / connectionDistance)) * 0.15;
          ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
          ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }
  animate();
}

// ==========================================
// 2. Typing Animation Effect for Hero Section
// ==========================================
function initTypewriter() {
  const element = document.querySelector('.typing-text') || document.getElementById('typing-text');
  if (!element) return;

  const words = [
    "Flutter & Mobile App Developer",
    "Python & Backend Developer",
    "Full-Stack Web Developer",
    "Cybersecurity & AI Enthusiast"
  ];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typeSpeed = 90;

  function type() {
    const currentWord = words[wordIndex];
    if (isDeleting) {
      element.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
      typeSpeed = 40;
    } else {
      element.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
      typeSpeed = 90;
    }

    if (!isDeleting && charIndex === currentWord.length) {
      isDeleting = true;
      typeSpeed = 2000;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      typeSpeed = 400;
    }

    setTimeout(type, typeSpeed);
  }

  type();
}

// ==========================================
// 3. Top Scroll Reading Progress Bar
// ==========================================
function initScrollReveal() {
  const progressBar = document.getElementById('scroll-progress-bar');
  let ticking = false;
  let maxScroll = document.documentElement.scrollHeight - window.innerHeight;

  window.addEventListener('resize', () => {
    maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  }, { passive: true });

  let isScrollingTimer = null;
  window.addEventListener('scroll', () => {
    if (!document.body.classList.contains('is-scrolling')) {
      document.body.classList.add('is-scrolling');
    }
    clearTimeout(isScrollingTimer);
    isScrollingTimer = setTimeout(() => {
      document.body.classList.remove('is-scrolling');
    }, 120);

    if (progressBar && !ticking) {
      requestAnimationFrame(() => {
        const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
        progressBar.style.transform = `scaleX(${progress})`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

// ==========================================
// 4. Mobile Hamburger Navigation Toggle & Smooth Link Click
// ==========================================
function initNavigation() {
  const toggle = document.querySelector('.mobile-menu-btn') || document.querySelector('.mobile-toggle-neo');
  const navLinks = document.querySelector('.nav-links') || document.querySelector('#nav-links-list') || document.querySelector('.nav-links-neo');
  const links = document.querySelectorAll('.nav-link');

  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      toggle.classList.toggle('active');
    });

    links.forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        toggle.classList.remove('active');
      });
    });
  }
}

// ==========================================
// 5. Contact Form Security & Confetti Burst
// ==========================================
function initContactForm() {
  const form = document.getElementById('contact-form');
  const modal = document.getElementById('contact-modal');
  const closeBtn = document.getElementById('modal-close-btn');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Trigger Confetti Burst
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 85,
        spread: 70,
        origin: { y: 0.7 },
        colors: ['#00f2fe', '#3b82f6', '#a855f7', '#38bdf8']
      });
    }

    if (modal) modal.classList.add('active');
    form.reset();
  });

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('active');
    });
  }
}

// ==========================================
// 6. Certificate Modal Viewer & Global Trigger
// ==========================================
window.openCertModal = function(imgSrc, certTitle, certIssue) {
  const modal = document.getElementById('cert-modal');
  const certImg = document.getElementById('cert-modal-img');
  const title = document.getElementById('cert-modal-title');
  const issue = document.getElementById('cert-modal-issue');

  if (certImg) certImg.src = imgSrc || 'profile.png';
  if (title && certTitle) title.textContent = certTitle;
  if (issue && certIssue) issue.textContent = certIssue;
  if (modal) modal.classList.add('active');

  if (typeof anime !== 'undefined' && modal) {
    anime({
      targets: modal.querySelector('.modal-content'),
      scale: [0.85, 1],
      opacity: [0, 1],
      duration: 350,
      easing: 'easeOutCubic'
    });
  }
};

function initCertModals() {
  const modal = document.getElementById('cert-modal');
  const closeBtn = document.getElementById('cert-modal-close');
  const overlay = document.getElementById('cert-modal-overlay');

  if (!modal) return;

  function closeCertModal() {
    modal.classList.remove('active');
  }

  if (closeBtn) closeBtn.addEventListener('click', closeCertModal);
  if (overlay) overlay.addEventListener('click', closeCertModal);
}

// ==========================================
// 7. Portfolio Scrolling & Staggered Animations
// ==========================================
function initAnimeAnimations() {
  if (typeof anime === 'undefined') return;

  // Floating Hero Badge
  const heroBadge = document.querySelector('.hero-neo-badge');
  if (heroBadge) {
    anime({
      targets: heroBadge,
      translateY: [-3, 3],
      duration: 2200,
      direction: 'alternate',
      loop: true,
      easing: 'easeInOutSine'
    });
  }

  // Smooth Staggered Scroll Reveals
  const revealElements = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        anime({
          targets: entry.target,
          translateY: [30, 0],
          opacity: [0, 1],
          duration: 750,
          easing: 'easeOutCubic',
          complete: () => {
            entry.target.style.transform = '';
          }
        });

        const childCards = entry.target.querySelectorAll('.neo-glass-card, .project-card-neo, .cert-card-neo, .status-card-neo, .timeline-card-neo, .skill-card-neo');
        if (childCards.length > 0) {
          anime({
            targets: childCards,
            translateY: [25, 0],
            opacity: [0, 1],
            delay: anime.stagger(100),
            duration: 700,
            easing: 'easeOutQuad',
            complete: () => {
              childCards.forEach(c => {
                c.style.transform = '';
              });
            }
          });
        }

        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach(el => observer.observe(el));

  // Skill Bar Fills
  const skillCards = document.querySelectorAll('.skill-card-neo');
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target.querySelector('.skill-progress-bar-neo');
        const percentText = entry.target.querySelector('.skill-percent');

        if (bar) {
          const targetPercent = parseInt(bar.getAttribute('data-percent'), 10) || 0;
          anime({
            targets: bar,
            width: [0, `${targetPercent}%`],
            duration: 1400,
            easing: 'easeOutQuart'
          });

          if (percentText) {
            const counterObj = { val: 0 };
            anime({
              targets: counterObj,
              val: targetPercent,
              round: 1,
              duration: 1400,
              easing: 'easeOutExpo',
              update: () => {
                percentText.textContent = `${counterObj.val}%`;
              }
            });
          }
        }
        skillObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  skillCards.forEach(card => skillObserver.observe(card));

  // Metric Roll-Up Counter
  const metricCards = document.querySelectorAll('.status-card-neo, .metric-card-neo');
  const metricObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const numEl = entry.target.querySelector('.status-value, .metric-num-neo');
        if (numEl) {
          const rawText = numEl.textContent.trim();
          const targetNum = parseInt(rawText.replace(/\D/g, ''), 10);
          if (!isNaN(targetNum) && targetNum > 0) {
            const suffix = rawText.replace(/[0-9]/g, '');
            const counterObj = { val: 0 };
            anime({
              targets: counterObj,
              val: targetNum,
              round: 1,
              duration: 1600,
              easing: 'easeOutExpo',
              update: () => {
                numEl.textContent = `${counterObj.val}${suffix}`;
              }
            });
          }
        }
        metricObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  metricCards.forEach(card => metricObserver.observe(card));
}

// ==========================================
// 8. Card Spotlight Glow Shimmer
// ==========================================
function initSpotlightShimmer() {
  const cards = document.querySelectorAll('.neo-glass-card, .project-card-neo, .cert-card-neo, .status-card-neo');
  cards.forEach(card => {
    let rect = null;
    let ticking = false;

    card.addEventListener('mouseenter', () => {
      rect = card.getBoundingClientRect();
    }, { passive: true });

    card.addEventListener('mousemove', (e) => {
      if (!rect) rect = card.getBoundingClientRect();
      if (!ticking) {
        requestAnimationFrame(() => {
          card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
          card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    card.addEventListener('mouseleave', () => {
      rect = null;
    }, { passive: true });
  });
}

// ==========================================
// 9. Interactive Click Ripple Burst Animation
// ==========================================
function initClickBurst() {
  window.addEventListener('click', (e) => {
    const clickRipple = document.createElement('div');
    clickRipple.className = 'click-ripple-effect';
    clickRipple.style.left = `${e.clientX}px`;
    clickRipple.style.top = `${e.clientY}px`;
    document.body.appendChild(clickRipple);

    if (typeof anime !== 'undefined') {
      anime({
        targets: clickRipple,
        width: [0, 80],
        height: [0, 80],
        opacity: [0.8, 0],
        duration: 650,
        easing: 'easeOutExpo',
        complete: () => clickRipple.remove()
      });
    } else {
      setTimeout(() => clickRipple.remove(), 650);
    }
  });
}

// ==========================================
// 10. Interactive 3D Card Parallax Tilt on Hover
// ==========================================
function initCard3DTilt() {
  if ('ontouchstart' in window) return;

  const cards = document.querySelectorAll('.neo-glass-card, .project-card-neo, .cert-card-neo, .status-card-neo');
  cards.forEach(card => {
    let rect = null;
    let ticking = false;

    card.addEventListener('mouseenter', () => {
      rect = card.getBoundingClientRect();
    }, { passive: true });

    card.addEventListener('mousemove', (e) => {
      if (!rect) rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      const rotateX = (-y / (rect.height / 2)) * 7;
      const rotateY = (x / (rect.width / 2)) * 7;

      if (!ticking) {
        requestAnimationFrame(() => {
          if (typeof anime !== 'undefined') {
            anime({
              targets: card,
              rotateX: rotateX,
              rotateY: rotateY,
              scale: 1.025,
              duration: 200,
              easing: 'easeOutCubic'
            });
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    card.addEventListener('mouseleave', () => {
      rect = null;
      if (typeof anime !== 'undefined') {
        anime({
          targets: card,
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          duration: 400,
          easing: 'easeOutCubic'
        });
      }
    }, { passive: true });
  });
}

// ==========================================
// 11. Interactive Magnetic Button Proximity Pull
// ==========================================
function initMagneticButtons() {
  if ('ontouchstart' in window) return;

  const magneticElements = document.querySelectorAll('.btn-neo, .social-btn-neo, .logo, .mobile-menu-btn');
  magneticElements.forEach(el => {
    let rect = null;
    let ticking = false;

    el.addEventListener('mouseenter', () => {
      rect = el.getBoundingClientRect();
    }, { passive: true });

    el.addEventListener('mousemove', (e) => {
      if (!rect) rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      if (!ticking) {
        requestAnimationFrame(() => {
          if (typeof anime !== 'undefined') {
            anime({
              targets: el,
              translateX: x * 0.28,
              translateY: y * 0.28,
              duration: 180,
              easing: 'easeOutQuad'
            });
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    el.addEventListener('mouseleave', () => {
      rect = null;
      if (typeof anime !== 'undefined') {
        anime({
          targets: el,
          translateX: 0,
          translateY: 0,
          duration: 450,
          easing: 'easeOutElastic(1, .4)'
        });
      }
    }, { passive: true });
  });
}

// ==========================================
// 12. Button Micro-Bounce on Click / Tap
// ==========================================
function initButtonMicroBounce() {
  const buttons = document.querySelectorAll('.btn-neo, .social-btn-neo, .nav-link, .mobile-menu-btn, .project-card-neo');
  buttons.forEach(btn => {
    btn.addEventListener('mousedown', () => {
      if (typeof anime !== 'undefined') {
        anime({
          targets: btn,
          scale: 0.94,
          duration: 120,
          easing: 'easeOutQuad'
        });
      }
    });

    btn.addEventListener('mouseup', () => {
      if (typeof anime !== 'undefined') {
        anime({
          targets: btn,
          scale: 1,
          duration: 350,
          easing: 'easeOutElastic(1, .5)'
        });
      }
    });
  });
}
