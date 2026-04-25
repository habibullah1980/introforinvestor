// ===== PARTICLE CANVAS =====
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function Particle() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.size = Math.random() * 1.5 + 0.3;
    this.speedX = (Math.random() - 0.5) * 0.3;
    this.speedY = (Math.random() - 0.5) * 0.3;
    this.opacity = Math.random() * 0.5 + 0.1;
  }
  Particle.prototype.update = function () {
    this.x += this.speedX;
    this.y += this.speedY;
    if (this.x < 0) this.x = W;
    if (this.x > W) this.x = 0;
    if (this.y < 0) this.y = H;
    if (this.y > H) this.y = 0;
  };
  Particle.prototype.draw = function () {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(168,85,247,${this.opacity})`;
    ctx.fill();
  };

  for (let i = 0; i < 120; i++) particles.push(new Particle());

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(124,58,237,${0.12 * (1 - dist / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }
  animate();
})();

// ===== NAV SCROLL =====
const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  nav.style.background = window.scrollY > 40
    ? 'rgba(8,8,16,0.95)'
    : 'rgba(8,8,16,0.75)';
});

// ===== HAMBURGER =====
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// ===== TYPEWRITER =====
const words = ['Upwork.', 'Meta Ads.', 'PPC.', 'Bark.', 'Production Systems.'];
let wordIndex = 0, charIndex = 0, deleting = false;
const el = document.getElementById('typewriter');

function typewrite() {
  const word = words[wordIndex];
  if (!deleting) {
    el.textContent = word.slice(0, charIndex + 1);
    charIndex++;
    if (charIndex === word.length) {
      deleting = true;
      setTimeout(typewrite, 1400);
      return;
    }
  } else {
    el.textContent = word.slice(0, charIndex - 1);
    charIndex--;
    if (charIndex === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
    }
  }
  setTimeout(typewrite, deleting ? 60 : 90);
}
setTimeout(typewrite, 1200);

// ===== SCROLL REVEAL =====
const fadeEls = document.querySelectorAll('.fade-in');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const delay = parseFloat(getComputedStyle(el).animationDelay) || 0;
      setTimeout(() => {
        el.classList.add('visible');
        // Animate progress bars if inside
        el.querySelectorAll('.progress-fill').forEach(bar => {
          const w = bar.style.width;
          bar.style.width = '0';
          setTimeout(() => { bar.style.width = w; }, 100);
        });
      }, delay * 1000);
      observer.unobserve(el);
    }
  });
}, { threshold: 0.15 });
fadeEls.forEach(el => observer.observe(el));

// ===== COUNTER ANIMATION =====
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const duration = 1800;
  const start = performance.now();
  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('[data-target]').forEach(animateCounter);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

document.querySelectorAll('.hero-stats, .traction-metrics').forEach(el => {
  counterObserver.observe(el);
});

// ===== TABS =====
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// ===== CHART =====
function drawChart() {
  const svg = document.getElementById('growthChart');
  if (!svg) return;

  const W = 700, H = 220;
  const pad = { top: 20, bottom: 10, left: 20, right: 20 };
  const data = [0, 800, 2500, 5500, 9000, 15000];
  const maxVal = 15000;
  const months = data.length;

  const xStep = (W - pad.left - pad.right) / (months - 1);
  const yScale = (H - pad.top - pad.bottom) / maxVal;

  const points = data.map((v, i) => ({
    x: pad.left + i * xStep,
    y: H - pad.bottom - v * yScale
  }));

  // Smooth curve using bezier
  function pathD(pts) {
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const cpx = (pts[i - 1].x + pts[i].x) / 2;
      d += ` C ${cpx} ${pts[i - 1].y}, ${cpx} ${pts[i].y}, ${pts[i].x} ${pts[i].y}`;
    }
    return d;
  }

  const lineD = pathD(points);
  const fillD = lineD + ` L ${points[points.length - 1].x} ${H - pad.bottom} L ${points[0].x} ${H - pad.bottom} Z`;

  document.getElementById('chartLine').setAttribute('d', '');
  document.getElementById('chartFill').setAttribute('d', '');

  // Animate
  setTimeout(() => {
    document.getElementById('chartFill').setAttribute('d', fillD);
    const linePath = document.getElementById('chartLine');
    linePath.setAttribute('d', lineD);
    const len = linePath.getTotalLength();
    linePath.style.strokeDasharray = len;
    linePath.style.strokeDashoffset = len;
    linePath.style.transition = 'stroke-dashoffset 2s cubic-bezier(0.4,0,0.2,1)';
    setTimeout(() => { linePath.style.strokeDashoffset = '0'; }, 50);
  }, 300);
}

const chartObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      drawChart();
      chartObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const chartEl = document.getElementById('growthChart');
if (chartEl) chartObserver.observe(chartEl.closest('.chart-wrap') || chartEl);

// ===== ACTIVE NAV LINK on SCROLL =====
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  navLinks.forEach(a => {
    a.style.color = a.getAttribute('href') === '#' + current ? '#fff' : '';
  });
});

// ===== PIPELINE STEP INTERACTION =====
document.querySelectorAll('.pipeline-step').forEach((step, i) => {
  step.addEventListener('mouseenter', () => {
    document.querySelectorAll('.pipeline-step').forEach((s, j) => {
      s.style.opacity = j <= i ? '1' : '0.4';
    });
  });
  step.addEventListener('mouseleave', () => {
    document.querySelectorAll('.pipeline-step').forEach(s => {
      s.style.opacity = '1';
    });
  });
});
