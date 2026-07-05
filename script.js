/**
 * Anandu EP Portfolio Logic
 * Includes: Preloader, Canvas Particles, Typing Animation, Scroll Reveal, Form Security
 */

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initParticles();
  initTypewriter();
  initScrollReveal();
  initNavigation();
  initContactForm();
  initCertModals();
});

// ==========================================
// 1. Custom Preloader Sequence
// ==========================================
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const progressBar = document.querySelector('.loader-bar');
  const percentText = document.getElementById('percent-count');
  const terminalBody = document.querySelector('.terminal-body');

  const logs = [
    "Establishing secure network socket...",
    "Querying student repository: Anandu EP...",
    "Specialization: BCA [AI & Data Science]...",
    "Resolving Flagship asset: InfinityKit...",
    "Compiling core stylesheet & logic...",
    "Initializing neural particle canvas...",
    "Portfolio build successful. Launching UI..."
  ];

  let currentPercent = 0;
  let logIndex = 0;
  const totalDuration = 1800; // ms
  const intervalTime = 18; // update every 18ms

  // Print logs sequentially
  const logInterval = setInterval(() => {
    if (logIndex < logs.length) {
      const logLine = document.createElement('div');
      logLine.textContent = `> ${logs[logIndex]}`;
      terminalBody.appendChild(logLine);
      terminalBody.scrollTop = terminalBody.scrollHeight;
      logIndex++;
    }
  }, totalDuration / logs.length);

  // Numerical counter
  const progressInterval = setInterval(() => {
    currentPercent += 1;
    if (currentPercent > 100) {
      currentPercent = 100;
    }
    
    progressBar.style.width = `${currentPercent}%`;
    percentText.textContent = `${currentPercent}%`;

    if (currentPercent >= 100) {
      clearInterval(progressInterval);
      clearInterval(logInterval);
      
      // Clear final logs and close
      setTimeout(() => {
        preloader.style.opacity = '0';
        setTimeout(() => {
          preloader.style.display = 'none';
        }, 600);
      }, 300);
    }
  }, intervalTime);
}

// ==========================================
// 2. Interactive Canvas Particles Background
// ==========================================
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let particlesArray = [];
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (navigator.msMaxTouchPoints > 0);
  const particleCount = isTouchDevice ? 30 : 85; // Less particles on mobile for speed
  const connectionDistance = isTouchDevice ? 100 : 120; // Shorter connection lines on mobile
  const mouse = {
    x: null,
    y: null,
    radius: 150
  };

  // Resize canvas
  let lastWidth = window.innerWidth;
  let lastHeight = window.innerHeight;

  function resizeCanvas() {
    const currentWidth = window.innerWidth;
    const currentHeight = window.innerHeight;
    
    // Only resize if the width has changed, or if there is a major height change (greater than 120px)
    // This prevents layout thrashing and shaking on mobile when the browser address bar collapses/expands.
    if (currentWidth !== lastWidth || Math.abs(currentHeight - lastHeight) > 120) {
      canvas.width = currentWidth;
      canvas.height = currentHeight;
      lastWidth = currentWidth;
      lastHeight = currentHeight;
      init();
    }
  }
  
  // Set initial dimensions
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  window.addEventListener('resize', resizeCanvas);

  // Mouse move listener (only active on non-touch devices to save performance)
  if (!isTouchDevice) {
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.x;
      mouse.y = e.y;
    });

    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });
  }

  // Particle Class
  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 1; // 1 to 3px
      this.speedX = (Math.random() - 0.5) * 0.45; // slightly slower for premium feel
      this.speedY = (Math.random() - 0.5) * 0.45;
      this.opacity = Math.random() * 0.5 + 0.3; // 0.3 to 0.8
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      // Bounce on walls
      if (this.x < 0 || this.x > canvas.width) this.speedX = -this.speedX;
      if (this.y < 0 || this.y > canvas.height) this.speedY = -this.speedY;

      // Mouse interactive push/pull (only on desktop/mouse devices)
      if (!isTouchDevice && mouse.x !== null && mouse.y !== null) {
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < mouse.radius) {
          const force = (mouse.radius - distance) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          // Gently push particles away
          this.x -= Math.cos(angle) * force * 1.5;
          this.y -= Math.sin(angle) * force * 1.5;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(14, 165, 233, ${this.opacity * 0.75})`; // Sky Blue particles
      ctx.fill();
    }
  }

  // Populate particles
  function init() {
    particlesArray = [];
    for (let i = 0; i < particleCount; i++) {
      particlesArray.push(new Particle());
    }
  }
  init();

  // Animation Loop
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let i = 0; i < particlesArray.length; i++) {
      particlesArray[i].update();
      particlesArray[i].draw();
    }
    
    connectParticles();
    requestAnimationFrame(animate);
  }
  animate();

  // Connect particles close to each other
  function connectParticles() {
    for (let a = 0; a < particlesArray.length; a++) {
      for (let b = a + 1; b < particlesArray.length; b++) {
        let dx = particlesArray[a].x - particlesArray[b].x;
        let dy = particlesArray[a].y - particlesArray[b].y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < connectionDistance) {
          // Fade connection line opacity based on distance
          let opacity = (1 - (distance / connectionDistance)) * 0.12;
          ctx.strokeStyle = `rgba(37, 99, 235, ${opacity * 0.8})`; // Blue connection line
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
          ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
          ctx.stroke();
        }
      }

      // Draw connection to mouse cursor (only on desktop/mouse devices)
      if (!isTouchDevice && mouse.x !== null && mouse.y !== null) {
        let dx = particlesArray[a].x - mouse.x;
        let dy = particlesArray[a].y - mouse.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < mouse.radius) {
          let opacity = (1 - (distance / mouse.radius)) * 0.22;
          ctx.strokeStyle = `rgba(99, 102, 241, ${opacity * 0.8})`; // Indigo connection to cursor
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }
  }
}

// ==========================================
// 3. Typewriter Subtitle Animation
// ==========================================
function initTypewriter() {
  const textEl = document.querySelector('.typing-text');
  if (!textEl) return;

  const roles = [
    "Second-Year BCA Student",
    "AI & Data Science Student",
    "Web Developer"
  ];
  
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 100;

  function type() {
    const currentRole = roles[roleIndex];
    
    if (isDeleting) {
      textEl.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 50; // faster deletion
    } else {
      textEl.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 120; // natural typing speed
    }

    if (!isDeleting && charIndex === currentRole.length) {
      isDeleting = true;
      typingSpeed = 2200; // wait at full text
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      typingSpeed = 400; // brief pause before next word
    }

    setTimeout(type, typingSpeed);
  }

  setTimeout(type, 1000); // delay start
}

// ==========================================
// 4. Scroll Reveal & Skill Progress Observables
// ==========================================
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  const progressBars = document.querySelectorAll('.skill-progress-bar');

  // Reveal elements on scroll
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
  });

  reveals.forEach(reveal => revealObserver.observe(reveal));

  // Animate skill bars when visible
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const targetPercent = bar.getAttribute('data-percent');
        bar.style.width = `${targetPercent}%`;
        skillObserver.unobserve(bar);
      }
    });
  }, {
    threshold: 0.2
  });

  progressBars.forEach(bar => skillObserver.observe(bar));
}

// ==========================================
// 5. Header Nav & Mobile Menu Trigger
// ==========================================
function initNavigation() {
  const header = document.querySelector('header');
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');
  const links = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');
  const backToTop = document.getElementById('back-to-top');

  // Change header styling on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
      backToTop.classList.add('visible');
    } else {
      header.classList.remove('scrolled');
      backToTop.classList.remove('visible');
    }

    // Nav link highlighting on scroll
    let current = "";
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (pageYOffset >= (sectionTop - 250)) {
        current = section.getAttribute('id');
      }
    });

    links.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href').slice(1) === current) {
        link.classList.add('active');
      }
    });
  });

  // Mobile Menu Toggle
  mobileMenuBtn.addEventListener('click', () => {
    const isOpened = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
    mobileMenuBtn.setAttribute('aria-expanded', !isOpened);
    navLinks.classList.toggle('active');
    
    // Toggle menu icon
    if (!isOpened) {
      mobileMenuBtn.innerHTML = '&#x2715;'; // Close sign
    } else {
      mobileMenuBtn.innerHTML = '&#x2630;'; // Hamburger
    }
  });

  // Close mobile menu on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
      mobileMenuBtn.innerHTML = '&#x2630;';
    });
  });

  // Back to top scroll click
  backToTop.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

// ==========================================
// 6. XSS Sanitization & Form Handling
// ==========================================
function initContactForm() {
  const form = document.getElementById('portfolio-contact-form');
  const modal = document.getElementById('success-modal');
  const modalClose = document.getElementById('modal-close-btn');
  const modalOverlay = document.querySelector('.modal-overlay');

  if (!form) return;

  // Sanitize values to prevent XSS
  function sanitizeInput(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;")
      .replace(/\//g, "&#x2F;");
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const subjectInput = document.getElementById('contact-subject');
    const messageInput = document.getElementById('contact-message');

    // Validation
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const subject = subjectInput.value.trim();
    const message = messageInput.value.trim();

    if (!name || !email || !subject || !message) {
      alert("Please fill in all inputs before submitting.");
      return;
    }

    // Email regex validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      alert("Please specify a valid email address.");
      return;
    }

    // Sanitize values
    const sanitizedData = {
      name: sanitizeInput(name),
      email: sanitizeInput(email),
      subject: sanitizeInput(subject),
      message: sanitizeInput(message)
    };

    console.log("Sanitized submission packet:", sanitizedData);

    // Mock submission successful feedback
    modal.classList.add('active');
    form.reset();
  });

  // Close feedback modal
  function closeModal() {
    modal.classList.remove('active');
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalOverlay) modalOverlay.addEventListener('click', closeModal);
}

// ==========================================
// 7. Interactive Certificate Image Modals
// ==========================================
function initCertModals() {
  const modal = document.createElement('div');
  modal.id = 'cert-image-modal';
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.innerHTML = `
    <div class="modal-overlay" tabindex="-1"></div>
    <div class="glass-card modal-content" style="max-width: 820px; width: 95%; padding: 24px; position: relative;">
      <button id="cert-modal-close" style="position: absolute; top: 12px; right: 16px; background: none; border: none; font-size: 1.8rem; cursor: pointer; color: var(--text-primary); z-index: 100; font-weight: bold; line-height: 1;" aria-label="Close Certificate">&times;</button>
      <img id="cert-modal-img" src="" alt="Certificate View" style="width: 100%; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.12); display: block; margin-top: 10px;">
    </div>
  `;
  document.body.appendChild(modal);

  const certImg = modal.querySelector('#cert-modal-img');
  const closeBtn = modal.querySelector('#cert-modal-close');
  const overlay = modal.querySelector('.modal-overlay');

  window.openCertModal = function(imagePath) {
    certImg.src = imagePath;
    modal.classList.add('active');
  };

  function closeCertModal() {
    modal.classList.remove('active');
    setTimeout(() => { certImg.src = ''; }, 300);
  }

  closeBtn.addEventListener('click', closeCertModal);
  overlay.addEventListener('click', closeCertModal);
}
