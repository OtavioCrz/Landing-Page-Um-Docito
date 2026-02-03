/**
 * ============================================================================
 * UM DOCITO - CONFEITARIA ARTESANAL
 * Módulo Three.js - Cena 3D
 * ============================================================================
 * Descrição: Elementos 3D interativos usando Three.js
 * Tecnologias: Three.js r128
 * Autor: Desenvolvido para Um Docito Confeitaria
 * Data: 2026
 * ============================================================================
 */

// ============================================================================
// CONFIGURAÇÃO DA CENA 3D
// ============================================================================

/**
 * Configurações da cena 3D
 * @const {Object}
 */
const THREE_CONFIG = {
  // Cores da paleta
  colors: {
    green: 0x8B9A7D,
    gold: 0xC9A962,
    pink: 0xE8B4B8,
    cream: 0xF9F5F0,
    brown: 0x5C4A3D,
    white: 0xFFFFFF,
  },
  
  // Configurações de performance
  performance: {
    maxParticles: 25,
    particleSize: 0.15,
    rotationSpeed: 0.001,
    floatSpeed: 0.5,
  },
  
  // Configurações de câmera
  camera: {
    fov: 75,
    near: 0.1,
    far: 1000,
    position: { x: 0, y: 0, z: 5 },
  },
};

/**
 * Estado da cena 3D
 * @type {Object}
 */
const threeState = {
  scene: null,
  camera: null,
  renderer: null,
  particles: [],
  geometries: [],
  materials: [],
  animationId: null,
  isActive: true,
  mouseX: 0,
  mouseY: 0,
};

// ============================================================================
// INICIALIZAÇÃO DA CENA
// ============================================================================

/**
 * Inicializa a cena 3D Three.js
 */
function initThreeScene() {
  // Verifica se Three.js está disponível
  if (typeof THREE === 'undefined') {
    console.warn('Three.js não disponível');
    return;
  }
  
  // Verifica se é dispositivo móvel (desativa em mobile para performance)
  if (window.matchMedia('(pointer: coarse)').matches) {
    console.log('Three.js desativado em dispositivos touch');
    return;
  }
  
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  
  // Configura renderer
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  
  // Cria cena
  const scene = new THREE.Scene();
  
  // Configura câmera
  const camera = new THREE.PerspectiveCamera(
    THREE_CONFIG.camera.fov,
    window.innerWidth / window.innerHeight,
    THREE_CONFIG.camera.near,
    THREE_CONFIG.camera.far
  );
  camera.position.set(
    THREE_CONFIG.camera.position.x,
    THREE_CONFIG.camera.position.y,
    THREE_CONFIG.camera.position.z
  );
  
  // Salva referências
  threeState.scene = scene;
  threeState.camera = camera;
  threeState.renderer = renderer;
  
  // Cria elementos 3D
  createFloatingParticles();
  createDecorativeShapes();
  createLightRays();
  
  // Configura interatividade
  setupMouseInteraction();
  
  // Inicia loop de animação
  animate();
  
  // Configura resize
  window.addEventListener('resize', onWindowResize, { passive: true });
  
  // Pausa quando não visível
  setupVisibilityObserver();
  
  console.log('🎲 Three.js cena inicializada');
}

// ============================================================================
// PARTÍCULAS FLUTUANTES 3D
// ============================================================================

/**
 * Cria partículas flutuantes em 3D
 */
function createFloatingParticles() {
  const { scene } = threeState;
  const { colors, performance } = THREE_CONFIG;
  
  // Geometria da partícula (esfera)
  const geometry = new THREE.SphereGeometry(performance.particleSize, 8, 8);
  
  // Cria múltiplas partículas
  for (let i = 0; i < performance.maxParticles; i++) {
    // Material com cor aleatória da paleta
    const colorKeys = Object.keys(colors);
    const randomColor = colors[colorKeys[Math.floor(Math.random() * colorKeys.length)]];
    
    const material = new THREE.MeshBasicMaterial({
      color: randomColor,
      transparent: true,
      opacity: 0.3 + Math.random() * 0.4,
    });
    
    const particle = new THREE.Mesh(geometry, material);
    
    // Posição aleatória
    particle.position.x = (Math.random() - 0.5) * 15;
    particle.position.y = (Math.random() - 0.5) * 10;
    particle.position.z = (Math.random() - 0.5) * 5;
    
    // Propriedades de animação
    particle.userData = {
      originalY: particle.position.y,
      floatSpeed: 0.5 + Math.random() * 1,
      floatOffset: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.02,
    };
    
    scene.add(particle);
    threeState.particles.push(particle);
    threeState.materials.push(material);
  }
}

// ============================================================================
// FORMAS DECORATIVAS 3D
// ============================================================================

/**
 * Cria formas decorativas geométricas
 */
function createDecorativeShapes() {
  const { scene } = threeState;
  const { colors } = THREE_CONFIG;
  
  // Anéis decorativos (torus)
  const torusGeometry = new THREE.TorusGeometry(1.5, 0.02, 16, 100);
  const torusMaterial = new THREE.MeshBasicMaterial({
    color: colors.gold,
    transparent: true,
    opacity: 0.3,
    side: THREE.DoubleSide,
  });
  
  const torus1 = new THREE.Mesh(torusGeometry, torusMaterial);
  torus1.position.set(3, 2, -2);
  torus1.rotation.x = Math.PI / 4;
  torus1.userData = { rotationSpeed: 0.002 };
  scene.add(torus1);
  threeState.geometries.push(torus1);
  
  const torus2 = new THREE.Mesh(torusGeometry, torusMaterial);
  torus2.position.set(-3, -1, -3);
  torus2.rotation.y = Math.PI / 3;
  torus2.userData = { rotationSpeed: -0.003 };
  scene.add(torus2);
  threeState.geometries.push(torus2);
  
  // Icosaedros (formas de doces)
  const icoGeometry = new THREE.IcosahedronGeometry(0.3, 0);
  
  for (let i = 0; i < 5; i++) {
    const icoMaterial = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? colors.pink : colors.green,
      transparent: true,
      opacity: 0.4,
      wireframe: true,
    });
    
    const ico = new THREE.Mesh(icoGeometry, icoMaterial);
    ico.position.x = (Math.random() - 0.5) * 12;
    ico.position.y = (Math.random() - 0.5) * 8;
    ico.position.z = -2 - Math.random() * 3;
    ico.userData = {
      rotationSpeed: (Math.random() - 0.5) * 0.02,
      floatSpeed: 0.3 + Math.random() * 0.5,
      floatOffset: Math.random() * Math.PI * 2,
    };
    
    scene.add(ico);
    threeState.geometries.push(ico);
  }
}

// ============================================================================
// RAIOS DE LUZ
// ============================================================================

/**
 * Cria raios de luz decorativos
 */
function createLightRays() {
  const { scene } = threeState;
  const { colors } = THREE_CONFIG;
  
  // Cria linhas de luz usando BufferGeometry
  const lineCount = 8;
  
  for (let i = 0; i < lineCount; i++) {
    const points = [];
    const startX = (Math.random() - 0.5) * 20;
    const startY = 5 + Math.random() * 3;
    
    points.push(new THREE.Vector3(startX, startY, -5));
    points.push(new THREE.Vector3(startX + (Math.random() - 0.5) * 2, -5, -5));
    
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: colors.gold,
      transparent: true,
      opacity: 0.1,
    });
    
    const line = new THREE.Line(geometry, material);
    line.userData = {
      pulseSpeed: 0.5 + Math.random() * 0.5,
      pulseOffset: Math.random() * Math.PI * 2,
    };
    
    scene.add(line);
    threeState.geometries.push(line);
  }
}

// ============================================================================
// INTERATIVIDADE COM MOUSE
// ============================================================================

/**
 * Configura interação com mouse
 */
function setupMouseInteraction() {
  // Throttle para performance
  let lastMove = 0;
  const throttleDelay = 50; // ms
  
  document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastMove < throttleDelay) return;
    lastMove = now;
    
    // Normaliza posição do mouse (-1 a 1)
    threeState.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    threeState.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });
}

// ============================================================================
// LOOP DE ANIMAÇÃO
// ============================================================================

/**
 * Loop principal de animação
 */
function animate() {
  if (!threeState.isActive) return;
  
  threeState.animationId = requestAnimationFrame(animate);
  
  const { scene, camera, renderer, particles, geometries } = threeState;
  const time = Date.now() * 0.001;
  
  // Anima partículas
  particles.forEach((particle) => {
    const { originalY, floatSpeed, floatOffset, rotationSpeed } = particle.userData;
    
    // Flutuação vertical
    particle.position.y = originalY + Math.sin(time * floatSpeed + floatOffset) * 0.5;
    
    // Rotação suave
    particle.rotation.x += rotationSpeed;
    particle.rotation.y += rotationSpeed * 0.5;
  });
  
  // Anima geometrias decorativas
  geometries.forEach((geo) => {
    if (geo.userData.rotationSpeed) {
      geo.rotation.x += geo.userData.rotationSpeed;
      geo.rotation.y += geo.userData.rotationSpeed * 0.7;
    }
    
    if (geo.userData.floatSpeed) {
      geo.position.y += Math.sin(time * geo.userData.floatSpeed + geo.userData.floatOffset) * 0.002;
    }
    
    // Efeito de pulso para linhas
    if (geo.userData.pulseSpeed && geo.material) {
      geo.material.opacity = 0.05 + Math.sin(time * geo.userData.pulseSpeed + geo.userData.pulseOffset) * 0.05;
    }
  });
  
  // Movimento suave da câmera baseado no mouse
  camera.position.x += (threeState.mouseX * 0.5 - camera.position.x) * 0.02;
  camera.position.y += (threeState.mouseY * 0.3 - camera.position.y) * 0.02;
  camera.lookAt(scene.position);
  
  // Renderiza cena
  renderer.render(scene, camera);
}

// ============================================================================
// EVENTOS E CONTROLES
// ============================================================================

/**
 * Handler de resize da janela
 */
function onWindowResize() {
  const { camera, renderer } = threeState;
  
  if (!camera || !renderer) return;
  
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

/**
 * Configura observer de visibilidade
 */
function setupVisibilityObserver() {
  // Pausa animação quando aba não está visível
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      threeState.isActive = false;
      if (threeState.animationId) {
        cancelAnimationFrame(threeState.animationId);
      }
    } else {
      threeState.isActive = true;
      animate();
    }
  });
  
  // Intersection Observer para pausar quando não visível na viewport
  const canvas = document.getElementById('hero-canvas');
  if (canvas && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          threeState.isActive = entry.isIntersecting;
          if (entry.isIntersecting && !threeState.animationId) {
            animate();
          }
        });
      },
      { threshold: 0.1 }
    );
    
    observer.observe(canvas);
  }
}

// ============================================================================
// MODELOS 3D DE CONFEITARIA
// ============================================================================

/**
 * Cria um modelo 3D simplificado de bolo
 * @param {Object} options - Opções do bolo
 * @returns {THREE.Group}
 */
function createCakeModel(options = {}) {
  const {
    radius = 1,
    height = 0.8,
    tiers = 2,
    color = THREE_CONFIG.colors.cream,
    decorationColor = THREE_CONFIG.colors.pink,
  } = options;
  
  const cakeGroup = new THREE.Group();
  
  // Cria camadas do bolo
  for (let i = 0; i < tiers; i++) {
    const tierRadius = radius * (1 - i * 0.2);
    const tierHeight = height * (1 - i * 0.1);
    const yPos = i * height * 0.9;
    
    // Base do bolo
    const geometry = new THREE.CylinderGeometry(tierRadius, tierRadius, tierHeight, 32);
    const material = new THREE.MeshStandardMaterial({
      color: color,
      roughness: 0.8,
      metalness: 0.1,
    });
    
    const tier = new THREE.Mesh(geometry, material);
    tier.position.y = yPos;
    cakeGroup.add(tier);
    
    // Decoração (cobertura)
    const decoGeometry = new THREE.TorusGeometry(tierRadius, 0.05, 8, 32);
    const decoMaterial = new THREE.MeshStandardMaterial({
      color: decorationColor,
      roughness: 0.5,
    });
    
    const decoration = new THREE.Mesh(decoGeometry, decoMaterial);
    decoration.position.y = yPos + tierHeight / 2;
    decoration.rotation.x = Math.PI / 2;
    cakeGroup.add(decoration);
  }
  
  return cakeGroup;
}

/**
 * Cria um modelo 3D de cupcake
 * @param {Object} options - Opções do cupcake
 * @returns {THREE.Group
 */
function createCupcakeModel(options = {}) {
  const {
    color = THREE_CONFIG.colors.brown,
    frostingColor = THREE_CONFIG.colors.pink,
    size = 0.5,
  } = options;
  
  const cupcakeGroup = new THREE.Group();
  
  // Base (forminha)
  const baseGeometry = new THREE.ConeGeometry(size * 0.6, size, 16, 1, true);
  const baseMaterial = new THREE.MeshStandardMaterial({
    color: color,
    side: THREE.DoubleSide,
  });
  const base = new THREE.Mesh(baseGeometry, baseMaterial);
  cupcakeGroup.add(base);
  
  // Cobertura
  const frostingGeometry = new THREE.SphereGeometry(size * 0.5, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const frostingMaterial = new THREE.MeshStandardMaterial({
    color: frostingColor,
    roughness: 0.4,
  });
  const frosting = new THREE.Mesh(frostingGeometry, frostingMaterial);
  frosting.position.y = size * 0.3;
  cupcakeGroup.add(frosting);
  
  // Granulado decorativo
  for (let i = 0; i < 8; i++) {
    const sprinkleGeometry = new THREE.CapsuleGeometry(0.02, 0.08, 4, 8);
    const sprinkleMaterial = new THREE.MeshBasicMaterial({
      color: Math.random() > 0.5 ? THREE_CONFIG.colors.gold : THREE_CONFIG.colors.green,
    });
    const sprinkle = new THREE.Mesh(sprinkleGeometry, sprinkleMaterial);
    
    const angle = (i / 8) * Math.PI * 2;
    sprinkle.position.x = Math.cos(angle) * size * 0.3;
    sprinkle.position.z = Math.sin(angle) * size * 0.3;
    sprinkle.position.y = size * 0.5;
    sprinkle.rotation.z = Math.random() * Math.PI;
    
    cupcakeGroup.add(sprinkle);
  }
  
  return cupcakeGroup;
}

/**
 * Adiciona modelo de bolo à cena (para uso futuro)
 */
function addCakeToScene() {
  const { scene } = threeState;
  if (!scene) return;
  
  const cake = createCakeModel({
    radius: 1.2,
    height: 0.6,
    tiers: 2,
    color: THREE_CONFIG.colors.cream,
    decorationColor: THREE_CONFIG.colors.pink,
  });
  
  cake.position.set(4, 0, -3);
  cake.scale.set(0.8, 0.8, 0.8);
  
  // Animação de rotação
  cake.userData = {
    rotationSpeed: 0.005,
  };
  
  scene.add(cake);
  threeState.geometries.push(cake);
}

// ============================================================================
// LIMPEZA E DESTRUIÇÃO
// ============================================================================

/**
 * Limpa recursos da cena 3D
 */
function disposeThreeScene() {
  const { scene, renderer, particles, geometries, materials } = threeState;
  
  // Cancela animação
  if (threeState.animationId) {
    cancelAnimationFrame(threeState.animationId);
  }
  
  // Remove event listeners
  window.removeEventListener('resize', onWindowResize);
  
  // Dispose geometrias
  geometries.forEach((geo) => {
    if (geo.geometry) geo.geometry.dispose();
  });
  
  // Dispose materiais
  materials.forEach((mat) => {
    mat.dispose();
  });
  
  // Limpa partículas
  particles.forEach((particle) => {
    if (particle.geometry) particle.geometry.dispose();
    if (particle.material) particle.material.dispose();
  });
  
  // Dispose renderer
  if (renderer) {
    renderer.dispose();
    renderer.forceContextLoss();
  }
  
  // Limpa cena
  if (scene) {
    scene.clear();
  }
  
  // Reseta estado
  threeState.scene = null;
  threeState.camera = null;
  threeState.renderer = null;
  threeState.particles = [];
  threeState.geometries = [];
  threeState.materials = [];
  
  console.log('🧹 Three.js cena limpa');
}

// ============================================================================
// INICIALIZAÇÃO
// ============================================================================

// Inicializa quando o site carregar
document.addEventListener('siteLoaded', () => {
  // Delay para não competir com outras animações
  setTimeout(initThreeScene, 500);
});

// Fallback
setTimeout(() => {
  if (typeof THREE !== 'undefined' && !threeState.scene) {
    initThreeScene();
  }
}, 4000);

// ============================================================================
// EXPORTAÇÕES
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    THREE_CONFIG,
    threeState,
    initThreeScene,
    createFloatingParticles,
    createDecorativeShapes,
    createLightRays,
    createCakeModel,
    createCupcakeModel,
    addCakeToScene,
    disposeThreeScene,
  };
}
