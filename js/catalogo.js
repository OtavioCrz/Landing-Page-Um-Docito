(function () {
  const produtos = Array.isArray(window.UM_DOCITO_PRODUTOS) ? window.UM_DOCITO_PRODUTOS : [];
  const STORAGE_KEY = 'umdocito_catalogo_cart_v1';
  const WHATSAPP_NUMBER = '5585981717753';
  const FALLBACK_IMAGE = './assets/images/hero-bg.jpg';

  const filtros = [
    { id: 'todos', label: 'Todos', categorias: null },
    { id: 'cones', label: 'Cones', categorias: ['cones'] },
    { id: 'copos-felicidade', label: 'Copos da Felicidade', categorias: ['copos-felicidade'] },
    { id: 'brownies', label: 'Brownies', categorias: ['brownies'] },
    { id: 'bolos-pote', label: 'Bolos de Pote', categorias: ['bolos-pote'] },
    { id: 'afogadinhos', label: 'Afogadinhos', categorias: ['afogadinhos'] },
    { id: 'salgados', label: 'Salgados', categorias: ['salgados'] },
    { id: 'combos', label: 'Combos', categorias: ['combos'] },
    { id: 'bebidas', label: 'Bebidas', categorias: ['bebidas'] },
    { id: 'presentes', label: 'Para Presentear', categorias: ['presentes'] }
  ];

  const categoriasNomes = {
    cones: 'Cones',
    'copos-felicidade': 'Copos da Felicidade',
    brownies: 'Brownies',
    'bolos-pote': 'Bolos de Pote',
    afogadinhos: 'Afogadinhos',
    salgados: 'Salgados',
    combos: 'Combos',
    bebidas: 'Bebidas',
    presentes: 'Para Presentear',
    sobremesas: 'Sobremesas Especiais',
    'morango-amor': 'Morango do Amor',
    'bolos-grandes': 'Bolos Grandes',
    'mini-marmitas': 'Mini Marmitas',
    'pao-de-mel': 'Pão de Mel',
    'fatias-brownie': 'Fatias Brownie Pizza',
    'sobremesas-compartilhar': 'Sobremesas para Compartilhar',
    extras: 'Extras'
  };

  const refs = {
    header: document.getElementById('main-header'),
    mobileMenuButton: document.getElementById('mobile-menu-button'),
    mobileMenu: document.getElementById('mobile-menu'),
    chipsContainer: document.getElementById('chips-container'),
    searchInput: document.getElementById('search-input'),
    productsGrid: document.getElementById('products-grid'),
    resultCount: document.getElementById('result-count'),
    cartButton: document.getElementById('cart-button'),
    cartCount: document.getElementById('cart-count'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartOverlay: document.getElementById('cart-overlay'),
    closeCart: document.getElementById('close-cart'),
    cartItems: document.getElementById('cart-items'),
    cartTotal: document.getElementById('cart-total'),
    checkout: document.getElementById('checkout-whatsapp'),
    toast: document.getElementById('toast')
  };

  const state = {
    filtroAtivo: 'todos',
    busca: '',
    carrinho: new Map(),
    feedback: new Set(),
    toastTimer: null,
    filterTimer: null,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
  };

  let revealObserver;

  function init() {
    carregarCarrinho();
    configurarRevealObserver();
    renderizarChips();
    renderizarProdutos({ animate: false });
    atualizarCarrinho();
    configurarEventos();
    configurarHeader();
    refreshIcons();
  }

  function configurarEventos() {
    refs.mobileMenuButton.addEventListener('click', toggleMobileMenu);

    refs.searchInput.addEventListener('input', (event) => {
      state.busca = normalizarTexto(event.target.value.trim());
      aplicarFiltroAnimado();
    });

    refs.chipsContainer.addEventListener('click', (event) => {
      const chip = event.target.closest('[data-chip]');
      if (!chip) {
        return;
      }
      state.filtroAtivo = chip.dataset.chip;
      renderizarChips();
      aplicarFiltroAnimado();
    });

    refs.productsGrid.addEventListener('click', (event) => {
      const addButton = event.target.closest('[data-add]');
      if (addButton) {
        adicionarProduto(Number(addButton.dataset.add), { feedback: true, notify: true, shake: true });
        return;
      }

      const increaseButton = event.target.closest('[data-inc]');
      if (increaseButton) {
        adicionarProduto(Number(increaseButton.dataset.inc), { feedback: false, notify: false, shake: false });
        return;
      }

      const decreaseButton = event.target.closest('[data-dec]');
      if (decreaseButton) {
        diminuirProduto(Number(decreaseButton.dataset.dec));
      }
    });

    refs.cartButton.addEventListener('click', abrirCarrinho);
    refs.cartOverlay.addEventListener('click', fecharCarrinho);
    refs.closeCart.addEventListener('click', fecharCarrinho);

    refs.cartItems.addEventListener('click', (event) => {
      const removeButton = event.target.closest('[data-remove]');
      if (!removeButton) {
        return;
      }
      removerProduto(Number(removeButton.dataset.remove));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        fecharCarrinho();
        if (refs.mobileMenu.classList.contains('is-open')) {
          refs.mobileMenu.classList.remove('is-open');
        }
      }
    });

    window.addEventListener('scroll', configurarHeader, { passive: true });
  }

  function configurarHeader() {
    if (window.scrollY > 12) {
      refs.header.classList.add('scrolled');
    } else {
      refs.header.classList.remove('scrolled');
    }
  }

  function toggleMobileMenu() {
    refs.mobileMenu.classList.toggle('is-open');
  }

  function renderizarChips() {
    refs.chipsContainer.innerHTML = filtros
      .map((filtro) => {
        const ativo = filtro.id === state.filtroAtivo ? 'active' : '';
        return `<button type="button" class="filter-chip ${ativo}" data-chip="${filtro.id}" role="tab" aria-selected="${filtro.id === state.filtroAtivo}">${filtro.label}</button>`;
      })
      .join('');
  }

  function aplicarFiltroAnimado() {
    if (state.reducedMotion) {
      renderizarProdutos({ animate: false });
      return;
    }

    const cards = Array.from(refs.productsGrid.querySelectorAll('.product-card'));
    cards.forEach((card) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(10px) scale(0.98)';
      card.style.transition = 'opacity 0.16s cubic-bezier(0.4, 0, 0.2, 1), transform 0.16s cubic-bezier(0.4, 0, 0.2, 1)';
    });

    window.clearTimeout(state.filterTimer);
    state.filterTimer = window.setTimeout(() => {
      renderizarProdutos({ animate: true });
    }, 170);
  }

  function renderizarProdutos({ animate }) {
    const prevRects = new Map();

    if (animate && !state.reducedMotion) {
      refs.productsGrid.querySelectorAll('.product-card').forEach((card) => {
        prevRects.set(card.dataset.id, card.getBoundingClientRect());
      });
    }

    const produtosFiltrados = filtrarProdutos();
    const totalCategorias = new Set(produtosFiltrados.map((produto) => produto.categoria)).size;
    const totalProdutosTexto = `${produtosFiltrados.length} ${produtosFiltrados.length === 1 ? 'produto' : 'produtos'}`;
    refs.resultCount.textContent = state.filtroAtivo === 'todos'
      ? `${totalProdutosTexto} · ${totalCategorias} ${totalCategorias === 1 ? 'categoria' : 'categorias'}`
      : totalProdutosTexto;

    refs.productsGrid.innerHTML = '';
    refs.productsGrid.classList.remove('is-grouped');

    if (!produtosFiltrados.length) {
      refs.productsGrid.innerHTML = `
        <div class="empty-results reveal is-visible">
          <h3>Nenhum produto encontrado</h3>
          <p>Tente outro termo de busca ou selecione outro filtro.</p>
        </div>
      `;
      refreshIcons();
      return;
    }

    if (state.filtroAtivo === 'todos') {
      renderizarProdutosAgrupados(produtosFiltrados);
    } else {
      renderizarProdutosEmGrade(produtosFiltrados);
    }

    inicializarImagens(refs.productsGrid);
    observarReveals(refs.productsGrid);

    if (animate && !state.reducedMotion) {
      executarFlip(prevRects);
    }

    refreshIcons();
  }

  function renderizarProdutosEmGrade(listaProdutos) {
    const fragment = document.createDocumentFragment();
    listaProdutos.forEach((produto) => {
      fragment.appendChild(criarCardProduto(produto));
    });
    refs.productsGrid.appendChild(fragment);
  }

  function renderizarProdutosAgrupados(listaProdutos) {
    refs.productsGrid.classList.add('is-grouped');

    const grupos = agruparProdutosPorCategoria(listaProdutos);
    const fragment = document.createDocumentFragment();

    grupos.forEach((itensCategoria, categoria) => {
      const secao = document.createElement('section');
      secao.className = 'category-section reveal';
      secao.dataset.categoria = categoria;

      const tituloCategoria = obterNomeCategoria(categoria);
      const totalCategoria = itensCategoria.length;
      secao.innerHTML = `
        <header class="category-header">
          <h3 class="category-title">${escapeHtml(tituloCategoria)}</h3>
          <span class="category-count">${totalCategoria} ${totalCategoria === 1 ? 'item' : 'itens'}</span>
        </header>
        <div class="category-grid"></div>
      `;

      const gradeCategoria = secao.querySelector('.category-grid');
      itensCategoria.forEach((produto) => {
        gradeCategoria.appendChild(criarCardProduto(produto));
      });

      fragment.appendChild(secao);
    });

    refs.productsGrid.appendChild(fragment);
  }

  function criarCardProduto(produto) {
    const card = document.createElement('article');
    card.className = 'product-card reveal';
    card.dataset.id = String(produto.id);

    const promocaoAtiva = typeof produto.precoOriginal === 'number' && produto.precoOriginal > produto.preco;
    const badgeHTML = produto.badge
      ? `<span class="product-badge ${classeBadge(produto.badge)}">${escapeHtml(produto.badge)}</span>`
      : '';

    const porcoesTexto = produto.porcoes > 0
      ? `Serve ${produto.porcoes} ${produto.porcoes === 1 ? 'pessoa' : 'pessoas'}`
      : 'Item complementar';

    card.innerHTML = `
      <div class="product-media">
        <div class="media-skeleton"></div>
        <img
          class="product-image is-loading"
          src="${escapeAttr(produto.imagem)}"
          alt="${escapeAttr(produto.nome)}"
          loading="lazy"
          decoding="async"
          data-product-image
        >
        ${badgeHTML}
      </div>
      <div class="product-body">
        <h3 class="product-name">${escapeHtml(produto.nome)}</h3>
        <p class="product-description">${escapeHtml(produto.descricao)}</p>
        <div class="product-meta">
          <i data-lucide="users" class="icon-sm"></i>
          <span>${escapeHtml(porcoesTexto)}</span>
        </div>
        <div class="product-price">
          ${promocaoAtiva ? `<span class="price-original">${formatarMoeda(produto.precoOriginal)}</span>` : ''}
          <strong class="price-current ${promocaoAtiva ? 'is-promo' : ''}">${formatarMoeda(produto.preco)}</strong>
        </div>
        <div class="card-action">${renderizarAcao(produto.id)}</div>
      </div>
    `;

    return card;
  }

  function classeBadge(badge) {
    const normalized = normalizarTexto(String(badge));

    if (normalized.includes('mais pedido')) {
      return 'badge-best';
    }

    if (normalized.includes('promocao')) {
      return 'badge-promo';
    }

    if (normalized.includes('novo')) {
      return 'badge-new';
    }

    return 'badge-gold';
  }

  function renderizarAcao(productId) {
    const quantidade = state.carrinho.get(productId)?.quantidade ?? 0;

    if (state.feedback.has(productId)) {
      return `
        <button class="added-btn" type="button" disabled>
          <i data-lucide="check" class="icon-sm"></i>
          Adicionado
        </button>
      `;
    }

    if (quantidade < 1) {
      return `
        <button class="add-btn" type="button" data-add="${productId}">
          <i data-lucide="plus" class="icon-sm"></i>
          Adicionar
        </button>
      `;
    }

    return `
      <div class="qty-control">
        <button type="button" class="qty-btn" aria-label="Diminuir" data-dec="${productId}">-</button>
        <span class="qty-value">${quantidade}</span>
        <button type="button" class="qty-btn" aria-label="Aumentar" data-inc="${productId}">+</button>
      </div>
    `;
  }

  function atualizarAcaoProduto(productId) {
    const selector = `.product-card[data-id="${productId}"] .card-action`;
    const areas = document.querySelectorAll(selector);

    areas.forEach((actionArea) => {
      actionArea.innerHTML = renderizarAcao(productId);
    });

    refreshIcons();
  }

  function filtrarProdutos() {
    const filtro = filtros.find((item) => item.id === state.filtroAtivo) ?? filtros[0];
    const categoriasPermitidas = filtro.categorias;

    return produtos.filter((produto) => {
      const okCategoria = !categoriasPermitidas || categoriasPermitidas.includes(produto.categoria);
      if (!okCategoria) {
        return false;
      }

      if (!state.busca) {
        return true;
      }

      const textoProduto = normalizarTexto(`${produto.nome} ${produto.descricao} ${produto.categoria}`);
      return textoProduto.includes(state.busca);
    });
  }

  function agruparProdutosPorCategoria(listaProdutos) {
    const grupos = new Map();
    listaProdutos.forEach((produto) => {
      if (!grupos.has(produto.categoria)) {
        grupos.set(produto.categoria, []);
      }
      grupos.get(produto.categoria).push(produto);
    });
    return grupos;
  }

  function obterNomeCategoria(categoria) {
    if (categoriasNomes[categoria]) {
      return categoriasNomes[categoria];
    }

    return categoria
      .split('-')
      .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1))
      .join(' ');
  }

  function adicionarProduto(productId, { feedback, notify, shake }) {
    const produto = produtos.find((item) => item.id === productId);
    if (!produto) {
      return;
    }

    const itemCarrinho = state.carrinho.get(productId);
    if (itemCarrinho) {
      itemCarrinho.quantidade += 1;
      state.carrinho.set(productId, itemCarrinho);
    } else {
      state.carrinho.set(productId, { produto, quantidade: 1 });
    }

    salvarCarrinho();

    if (feedback) {
      state.feedback.add(productId);
      atualizarAcaoProduto(productId);
      window.setTimeout(() => {
        state.feedback.delete(productId);
        atualizarAcaoProduto(productId);
      }, 500);
    } else {
      atualizarAcaoProduto(productId);
    }

    atualizarCarrinho();

    if (shake) {
      chacoalharCarrinho();
    }

    if (notify) {
      mostrarToast('Item adicionado!');
    }
  }

  function diminuirProduto(productId) {
    const itemCarrinho = state.carrinho.get(productId);
    if (!itemCarrinho) {
      return;
    }

    if (itemCarrinho.quantidade <= 1) {
      state.carrinho.delete(productId);
    } else {
      itemCarrinho.quantidade -= 1;
      state.carrinho.set(productId, itemCarrinho);
    }

    salvarCarrinho();
    atualizarAcaoProduto(productId);
    atualizarCarrinho();
  }

  function removerProduto(productId) {
    if (!state.carrinho.has(productId)) {
      return;
    }

    state.carrinho.delete(productId);
    salvarCarrinho();
    atualizarAcaoProduto(productId);
    atualizarCarrinho();
  }

  function atualizarCarrinho() {
    const itens = Array.from(state.carrinho.values());
    const totalItens = itens.reduce((acc, item) => acc + item.quantidade, 0);

    refs.cartCount.textContent = String(totalItens);
    refs.cartCount.classList.toggle('is-hidden', totalItens < 1);

    if (!itens.length) {
      refs.cartItems.innerHTML = `
        <div class="empty-cart">
          <i data-lucide="shopping-bag" class="icon-md"></i>
          <p>Seu carrinho está vazio.</p>
          <small>Adicione produtos do catálogo para continuar.</small>
        </div>
      `;

      refs.cartTotal.textContent = formatarMoeda(0);
      refs.checkout.classList.add('is-disabled');
      refs.checkout.href = '#';
      refs.checkout.setAttribute('aria-disabled', 'true');
      refreshIcons();
      return;
    }

    const html = itens
      .map(({ produto, quantidade }) => {
        const subtotal = produto.preco * quantidade;
        return `
          <article class="cart-item">
            <img class="cart-item-image" src="${escapeAttr(produto.imagem)}" alt="${escapeAttr(produto.nome)}" data-cart-image>
            <div>
              <p class="cart-item-name">${escapeHtml(produto.nome)}</p>
              <p class="cart-item-meta">${quantidade}x ${formatarMoeda(produto.preco)}</p>
            </div>
            <div class="cart-item-right">
              <span class="cart-item-subtotal">${formatarMoeda(subtotal)}</span>
              <button type="button" class="remove-item-btn" data-remove="${produto.id}" aria-label="Remover item">
                <i data-lucide="x" class="icon-sm"></i>
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    refs.cartItems.innerHTML = html;

    refs.cartItems.querySelectorAll('[data-cart-image]').forEach((img) => {
      img.addEventListener('error', () => {
        img.src = FALLBACK_IMAGE;
      }, { once: true });
    });

    const total = itens.reduce((acc, item) => acc + item.produto.preco * item.quantidade, 0);
    refs.cartTotal.textContent = formatarMoeda(total);

    const mensagem = construirMensagemWhatsApp(itens, total);
    refs.checkout.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensagem)}`;
    refs.checkout.classList.remove('is-disabled');
    refs.checkout.setAttribute('aria-disabled', 'false');

    refreshIcons();
  }

  function construirMensagemWhatsApp(itens, total) {
    const linhas = [
      'Olá, Um Docito! Quero finalizar meu pedido:',
      ''
    ];

    itens.forEach(({ produto, quantidade }) => {
      const subtotal = produto.preco * quantidade;
      linhas.push(`- ${quantidade}x ${produto.nome} | ${formatarMoeda(subtotal)}`);
    });

    linhas.push('');
    linhas.push(`Total: ${formatarMoeda(total)}`);
    linhas.push('');
    linhas.push('Entrega em Fortaleza.');

    return linhas.join('\n');
  }

  function abrirCarrinho() {
    refs.cartDrawer.classList.add('is-open');
    refs.cartOverlay.classList.add('is-open');
    refs.cartDrawer.setAttribute('aria-hidden', 'false');
    refs.cartOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function fecharCarrinho() {
    refs.cartDrawer.classList.remove('is-open');
    refs.cartOverlay.classList.remove('is-open');
    refs.cartDrawer.setAttribute('aria-hidden', 'true');
    refs.cartOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function chacoalharCarrinho() {
    refs.cartButton.classList.remove('shake');
    window.requestAnimationFrame(() => {
      refs.cartButton.classList.add('shake');
      window.setTimeout(() => refs.cartButton.classList.remove('shake'), 360);
    });
  }

  function mostrarToast(mensagem) {
    refs.toast.textContent = mensagem;
    refs.toast.classList.add('is-visible');

    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      refs.toast.classList.remove('is-visible');
    }, 1800);
  }

  function executarFlip(prevRects) {
    const cards = Array.from(refs.productsGrid.querySelectorAll('.product-card'));

    window.requestAnimationFrame(() => {
      cards.forEach((card, index) => {
        const previous = prevRects.get(card.dataset.id);
        const delay = Math.min(index * 50, 950);

        card.animate(
          [
            { opacity: 0, transform: 'translateY(24px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          {
            duration: 420,
            delay,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            fill: 'both'
          }
        );

        if (!previous) {
          return;
        }

        const current = card.getBoundingClientRect();
        const deltaX = previous.left - current.left;
        const deltaY = previous.top - current.top;

        if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) {
          return;
        }

        card.animate(
          [
            { transform: `translate(${deltaX}px, ${deltaY}px)` },
            { transform: 'translate(0, 0)' }
          ],
          {
            duration: 360,
            delay,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
          }
        );
      });
    });
  }

  function configurarRevealObserver() {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.15 }
    );

    observarReveals(document);
  }

  function observarReveals(scope) {
    if (!revealObserver) {
      return;
    }
    const elementos = scope.querySelectorAll('.reveal:not([data-reveal-observed])');
    elementos.forEach((elemento) => {
      elemento.dataset.revealObserved = '1';
      revealObserver.observe(elemento);
    });
  }

  function inicializarImagens(scope) {
    const imagens = scope.querySelectorAll('[data-product-image]');
    imagens.forEach((imagem) => {
      const skeleton = imagem.parentElement.querySelector('.media-skeleton');

      const finalizar = () => {
        imagem.classList.remove('is-loading');
        skeleton?.classList.add('is-hidden');
      };

      imagem.addEventListener('load', finalizar, { once: true });

      imagem.addEventListener('error', () => {
        if (imagem.dataset.fallbackApplied === '1') {
          finalizar();
          return;
        }

        imagem.dataset.fallbackApplied = '1';
        imagem.src = FALLBACK_IMAGE;
      });

      if (imagem.complete) {
        if (imagem.naturalWidth > 0) {
          finalizar();
        } else if (imagem.dataset.fallbackApplied !== '1') {
          imagem.dataset.fallbackApplied = '1';
          imagem.src = FALLBACK_IMAGE;
        }
      }
    });
  }

  function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  }

  function normalizarTexto(texto) {
    return String(texto)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function escapeHtml(texto) {
    return String(texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(texto) {
    return escapeHtml(texto);
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function salvarCarrinho() {
    try {
      const plainObject = {};
      state.carrinho.forEach((item, id) => {
        plainObject[id] = item.quantidade;
      });
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plainObject));
    } catch (error) {
      // armazenamento local indisponível
    }
  }

  function carregarCarrinho() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return;
      }

      const parsed = JSON.parse(raw);
      Object.entries(parsed).forEach(([id, quantidade]) => {
        const productId = Number(id);
        const qty = Number(quantidade);
        const produto = produtos.find((item) => item.id === productId);

        if (!produto || !Number.isFinite(qty) || qty < 1) {
          return;
        }

        state.carrinho.set(productId, { produto, quantidade: qty });
      });
    } catch (error) {
      // ignorar carrinho inválido
    }
  }

  init();
})();
