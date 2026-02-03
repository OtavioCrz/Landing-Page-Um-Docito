/**
 * UM DOCITO - JavaScript Principal
 */

// Configurações
const CONFIG = {
  loadingDuration: 600,
  particles: {
    count: 12,
    colors: ['#8B9A7D', '#C9A962', '#E8B4B8'],
  },
};

// Estado
const state = {
  isMenuOpen: false,
};

// Utilitários
function $(selector) {
  return document.querySelector(selector);
}

function $$(selector) {
  return document.querySelectorAll(selector);
}

// Loading Screen
function initLoadingScreen() {
  const loadingScreen = $('#loading-screen');
  if (!loadingScreen) return;
  
  setTimeout(() => {
    loadingScreen.style.opacity = '0';
    loadingScreen.style.pointerEvents = 'none';
    
    setTimeout(() => {
      loadingScreen.remove();
    }, 300);
  }, CONFIG.loadingDuration);
}

// Header Scroll
function handleHeaderScroll() {
  const header = $('#main-header');
  if (!header) return;
  
  if (window.scrollY > 50) {
    header.classList.add('scrolled');
    header.style.background = 'rgba(249, 245, 240, 0.95)';
    header.style.backdropFilter = 'blur(10px)';
    header.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
  } else {
    header.classList.remove('scrolled');
    header.style.background = 'transparent';
    header.style.backdropFilter = 'none';
    header.style.boxShadow = 'none';
  }
}

// Mobile Menu
function initMobileMenu() {
  const menuBtn = $('#mobile-menu-btn');
  const mobileMenu = $('#mobile-menu');
  
  if (!menuBtn || !mobileMenu) return;
  
  menuBtn.addEventListener('click', () => {
    state.isMenuOpen = !state.isMenuOpen;
    
    if (state.isMenuOpen) {
      mobileMenu.classList.remove('hidden');
      menuBtn.innerHTML = '<i data-lucide="x" class="w-6 h-6 text-docito-brown"></i>';
    } else {
      mobileMenu.classList.add('hidden');
      menuBtn.innerHTML = '<i data-lucide="menu" class="w-6 h-6 text-docito-brown"></i>';
    }
    
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  });
  
  // Fecha ao clicar em link
  const mobileLinks = $$('.mobile-nav-link');
  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => {
      state.isMenuOpen = false;
      mobileMenu.classList.add('hidden');
      menuBtn.innerHTML = '<i data-lucide="menu" class="w-6 h-6 text-docito-brown"></i>';
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    });
  });
}

// Smooth Scroll
function initSmoothScroll() {
  const navLinks = $$('a[href^="#"]');
  
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      
      if (href && href.startsWith('#') && href.length > 1) {
        e.preventDefault();
        const target = $(href);
        
        if (target) {
          const headerOffset = 80;
          const elementPosition = target.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth',
          });
        }
      }
    });
  });
}

// Partículas
function createParticles() {
  const container = $('#particles-container');
  if (!container) return;
  
  // Não cria em mobile
  if (window.innerWidth < 768) return;
  
  const { count, colors } = CONFIG.particles;
  
  for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    const size = Math.random() * 8 + 4;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const left = Math.random() * 100;
    const delay = Math.random() * 10;
    const duration = 8 + Math.random() * 6;
    
    particle.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: 50%;
      left: ${left}%;
      opacity: 0.3;
      animation: particle-float ${duration}s infinite linear;
      animation-delay: ${delay}s;
    `;
    
    container.appendChild(particle);
  }
}

// Formata telefone
function formatPhone(value) {
  const numbers = value.replace(/\D/g, '');
  
  if (numbers.length <= 10) {
    return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  }
  
  return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
}

// Formulário de contato
function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;
  
  // Formata telefone
  const phoneInput = form.querySelector('#phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      e.target.value = formatPhone(e.target.value);
    });
  }
  
  // Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(form);
    const name = formData.get('name');
    const phone = formData.get('phone');
    const product = formData.get('product');
    const date = formData.get('date');
    const message = formData.get('message');
    
    const productNames = {
      chantininho: 'Bolo de Chantininho',
      ganache: 'Bolo de Ganache',
      naked: 'Naked Cake',
      vintage: 'Vintage Cake',
      bento: 'Bento Cake',
      docinhos: 'Docinhos Gourmet',
      outro: 'Outro',
    };
    
    let whatsappMessage = `Olá! Vim pelo site e gostaria de fazer um pedido:\n\n`;
    whatsappMessage += `*Nome:* ${name}\n`;
    whatsappMessage += `*Telefone:* ${phone}\n`;
    whatsappMessage += `*Produto:* ${productNames[product] || product}\n`;
    
    if (date) {
      const formattedDate = new Date(date).toLocaleDateString('pt-BR');
      whatsappMessage += `*Data do evento:* ${formattedDate}\n`;
    }
    
    if (message) {
      whatsappMessage += `\n*Mensagem:* ${message}`;
    }
    
    const encodedMessage = encodeURIComponent(whatsappMessage);
    window.open(`https://wa.me/5585981717753?text=${encodedMessage}`, '_blank');
  });
}

// CSS para partículas
function addParticleStyles() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes particle-float {
      0% {
        transform: translateY(100vh) rotate(0deg);
        opacity: 0;
      }
      10% {
        opacity: 0.3;
      }
      90% {
        opacity: 0.3;
      }
      100% {
        transform: translateY(-100vh) rotate(360deg);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
}

// Inicialização
function init() {
  // Inicializa ícones
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
  
  // Loading
  initLoadingScreen();
  
  // Menu
  initMobileMenu();
  
  // Scroll
  initSmoothScroll();
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  
  // Partículas
  addParticleStyles();
  createParticles();
  
  // Formulário
  initContactForm();
  
  // Header inicial
  handleHeaderScroll();
  
  // Animações simples com IntersectionObserver (sem GSAP)
  initSimpleAnimations();
}

// Animações simples sem GSAP
function initSimpleAnimations() {
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1,
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  // Observa elementos para animar
  const animatedElements = $$('.product-card, .testimonial-card, .about-content, .contact-card');
  animatedElements.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
}

// Inicia
document.addEventListener('DOMContentLoaded', init);
