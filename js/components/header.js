(() => {
  const app = window.GZT;
  const icon = (name, size) => app.icons.html(name, size);
  const { escape } = app.utils;
  let root;
  let searchStore = 'all';

  function storeIcon(id) {
    if (id === 'all') return `<span class="store-icon">${icon('grid', 'icon-small')}</span>`;
    return `<span class="store-icon store-icon-${id}"><img src="${app.stores[id].logo}" alt="${app.stores[id].name}"></span>`;
  }

  function closeMenus() {
    ['store', 'account'].forEach(name => {
      document.getElementById(`${name}-menu`).hidden = true;
      document.getElementById(`${name}-trigger`).setAttribute('aria-expanded', 'false');
    });
  }

  function toggleMenu(name) {
    const menu = document.getElementById(`${name}-menu`);
    const shouldOpen = menu.hidden;
    closeMenus();
    if (shouldOpen) {
      menu.hidden = false;
      document.getElementById(`${name}-trigger`).setAttribute('aria-expanded', 'true');
    }
  }

  function renderAccount() {
    const { user } = app.state.get();
    document.getElementById('account-menu').innerHTML = user ? `
      <p class="dropdown-eyebrow">SUA CONTA, SUAS LOJAS</p>
      <h3>Olá, ${escape(user)}.</h3>
      <a class="account-item" href="carrinho.html">${icon('cart', 'icon-small')} Meu carrinho</a>
      <button class="account-item" data-account-action="profile" type="button">${icon('user', 'icon-small')} Minha conta</button>
      <button class="account-item" data-account-action="orders" type="button">${icon('bag', 'icon-small')} Meus pedidos</button>
      <button class="account-item" data-account-action="favorites" type="button">${icon('heart', 'icon-small')} Meus favoritos</button>
      <div class="account-divider"></div>
      <p class="account-store-label">Explore nossas lojas</p>
      <div class="account-store-options">${['gzt', 'grazziotin', 'tottal'].map(id => `<button type="button" data-header-store="${id}" aria-label="Explorar ${app.stores[id].name}">${storeIcon(id)}</button>`).join('')}</div>
      <div class="account-divider"></div>
      <button class="account-item" data-account-action="logout" type="button">Sair da demonstração ${icon('arrow', 'icon-small')}</button>
    ` : `
      <p class="dropdown-eyebrow">UMA CONTA, TRÊS LOJAS</p>
      <h3>Olá, boas-vindas!</h3>
      <p>Seus pedidos e favoritos, todos aqui.</p>
      <button class="button button-primary" data-account-action="login" type="button">Entrar na minha conta</button>

    `;
  }

  function setSearchStore(id, previous = 'all') {
    searchStore = id;
    const shown = id === 'all' ? previous : id;
    const trigger = document.getElementById('store-trigger');
    trigger.dataset.brand = shown;
    document.getElementById('store-trigger-caption').textContent = shown !== id ? 'Busca atual em' : 'Buscar em';
    document.getElementById('selected-store-label').textContent = app.stores[shown].label;
    const marks = root.querySelectorAll('.mini-brand');
    marks.forEach(mark => { mark.hidden = shown !== 'all' && mark.dataset.brand !== shown; });
    root.querySelectorAll('[data-search-store]').forEach(option => {
      option.setAttribute('aria-pressed', String(option.dataset.searchStore === id));
    });
  }

  function render(state, patch = {}) {
    const count = app.utils.cartCount();
    document.getElementById('cart-count').textContent = count;
    document.getElementById('cart-trigger').setAttribute('aria-label', `Abrir carrinho, ${count} ${count === 1 ? 'item' : 'itens'}`);
    document.getElementById('account-trigger').setAttribute('aria-label', state.user ? `Abrir conta de ${state.user}` : 'Abrir menu da conta');
    if (Object.hasOwn(patch, 'query')) document.getElementById('search-input').value = state.query;
    if (Object.hasOwn(patch, 'user')) renderAccount();
  }

  function bindCategoryMenu() {
    const navigation = root.querySelector('.category-navigation');
    const menu = root.querySelector('#category-menu');
    let active;

    function close() {
      active?.classList.remove('menu-open');
      active?.querySelector('button')?.setAttribute('aria-expanded', 'false');
      active = null;
      menu.hidden = true;
    }

    function open(item) {
      if (item === active) return;
      close();
      const category = item.dataset.navCategory;
      const options = app.subcategories[category];
      if (!options) return;
      active = item;
      item.classList.add('menu-open');
      item.querySelector('button').setAttribute('aria-expanded', 'true');
      const categoryName = app.utils.categoryName(category);
      const links = names => names.map(subcategory =>
        `<li><a href="${app.catalog.url({ category, subcategory })}">${escape(subcategory)}</a></li>`
      ).join('');
      menu.innerHTML = `
        <div class="category-menu-content container">
          <div class="category-menu-heading">
            <h2>${escape(categoryName)}</h2>
            <a href="${app.catalog.url({ category })}">Ver categoria completa</a>
          </div>
          <ul class="category-menu-links">${links(options)}</ul>
        </div>
      `;
      menu.hidden = false;
    }

    navigation.querySelectorAll('[data-nav-category]').forEach(item => {
      item.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') open(item);
      });
      item.querySelector('button')?.addEventListener('click', event => {
        if (active === item) close();
        else {
          open(item);
          if (event.detail === 0) menu.querySelector('a').focus();
        }
      });
    });
    navigation.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && !menu.contains(document.activeElement)) close();
    });
    navigation.addEventListener('focusout', event => {
      if (!navigation.contains(event.relatedTarget)) close();
    });
    navigation.addEventListener('keydown', event => {
      if (event.key === 'Escape' && active) {
        active.querySelector('button').focus();
        close();
      }
    });
    navigation.querySelector('nav').addEventListener('scroll', close, { passive: true });
    document.addEventListener('pointerdown', event => {
      if (!navigation.contains(event.target)) close();
    });
  }

  app.header = {
    storeIcon,
    closeMenus,
    init() {
      root = document.getElementById('site-header');
      root.insertAdjacentHTML('beforebegin', `
        <div class="announcement"><span>Suas lojas favoritas, <strong>agora juntas.</strong></span><span class="announcement-divider" aria-hidden="true"></span><span class="announcement-extra">Mais escolhas. Mais do seu jeito.</span><span class="prototype-label">PROTÓTIPO LOCAL</span></div>
      `);
      root.innerHTML = `
        <div class="header-main container">
          <a class="brand-home" href="index.html" aria-label="GZT — página inicial" id="brand-home"><img id="header-logo" src="assets/logo-gzt.svg" alt="GZT Store" width="96" height="61"></a>
          <form class="search" id="search-form" role="search">
            <label class="sr-only" for="search-input">O que você está procurando?</label>
            <input id="search-input" type="search" placeholder="O que você está procurando?" autocomplete="off">
            <div class="store-picker">
              <button class="store-trigger" id="store-trigger" type="button" aria-expanded="false" aria-controls="store-menu">
                <span class="mini-brands" aria-hidden="true"><span class="mini-brand mini-gzt" data-brand="gzt"><img src="assets/logo-gzt-small.svg" alt=""></span><span class="mini-brand mini-grazziotin" data-brand="grazziotin"><img src="assets/logo-grazziotin.svg" alt=""></span><span class="mini-brand mini-tottal" data-brand="tottal"><img src="assets/logo-tottal-laranja.png" alt=""></span></span>
                <span class="store-trigger-copy"><span id="store-trigger-caption">Buscar em</span><strong id="selected-store-label">todas as lojas</strong></span>${icon('chevron', 'icon-small')}
              </button>
              <div class="store-menu dropdown" id="store-menu" hidden><p class="dropdown-eyebrow">ONDE VAMOS BUSCAR?</p><div id="store-options" role="group" aria-label="Loja da busca">
                ${Object.entries(app.stores).map(([id, item]) => `<button class="store-option" type="button" data-search-store="${id}" aria-pressed="${id === 'all'}">${storeIcon(id)}<span class="store-option-copy">${item.name}</span><span class="radio-indicator" aria-hidden="true"></span></button>`).join('')}
              </div><p class="dropdown-note">Escolha a loja para a próxima pesquisa.</p></div>
            </div>
            <button class="search-submit" type="submit" aria-label="Buscar produtos">${icon('search')}</button>
          </form>
          <div class="header-actions">
            <a class="cart-trigger icon-button" id="cart-trigger" href="carrinho.html" aria-label="Abrir carrinho, 0 itens">${icon('cart')}<span class="cart-count" id="cart-count">0</span></a>
            <button class="orders-trigger" id="orders-trigger" type="button"><span>Devoluções</span><strong>e pedidos</strong></button>
            <div class="account-picker"><button class="account-trigger icon-button" id="account-trigger" type="button" aria-label="Abrir menu da conta" aria-expanded="false" aria-controls="account-menu">${icon('user')}</button><div class="account-menu dropdown" id="account-menu" hidden></div></div>
          </div>
        </div>
        <div class="category-navigation">
          <nav class="main-nav container" aria-label="Categorias principais">
            ${[{ id: 'all', name: 'Todas' }, ...app.categories].map(item => `
              <div class="nav-category" data-nav-category="${item.id}">
                <a data-category="${item.id}" href="${app.catalog.url({ category: item.id })}">${item.shortName ?? item.name}</a>
                ${app.subcategories[item.id] ? `<button class="category-toggle" type="button" aria-label="Subcategorias de ${item.name}" aria-expanded="false" aria-controls="category-menu">${icon('chevron', 'icon-tiny')}</button>` : ''}
              </div>
            `).join('')}
            <a class="nav-offers" id="offers-link" href="${app.catalog.url({ offers: true })}">Ofertas</a>
          </nav>
          <div class="category-menu" id="category-menu" hidden></div>
        </div>
      `;
      bindCategoryMenu();
      renderAccount();
      render(app.state.get(), { query: true });
      const completedSearchStore = app.state.get().query ? app.state.get().store : 'all';
      setSearchStore('all', completedSearchStore);
      app.state.subscribe(render);
      document.getElementById('store-trigger').addEventListener('click', () => toggleMenu('store'));
      document.getElementById('account-trigger').addEventListener('click', () => toggleMenu('account'));
      document.getElementById('orders-trigger').addEventListener('click', () => app.ui.showOrders());
      document.getElementById('search-form').addEventListener('submit', event => {
        event.preventDefault();
        closeMenus();
        const input = document.getElementById('search-input');
        const query = input.value.trim();
        if (!query) {
          input.focus();
          return;
        }
        const url = app.catalog.url({ query, store: searchStore });
        setSearchStore('all', completedSearchStore);
        location.assign(url);
      });
      root.addEventListener('click', event => {
        const searchOption = event.target.closest('[data-search-store]');
        if (searchOption) {
          setSearchStore(searchOption.dataset.searchStore);
          closeMenus();
          document.getElementById('search-input').focus();
          return;
        }
        const option = event.target.closest('[data-header-store]');
        if (option) {
          location.assign(app.catalog.url({ store: option.dataset.headerStore }));
          return;
        }
        const action = event.target.closest('[data-account-action]')?.dataset.accountAction;
        if (!action) return;
        closeMenus();
        if (action === 'login') app.ui.showAccount();
        if (action === 'profile') app.ui.showProfile();
        if (action === 'orders') app.ui.showOrders();
        if (action === 'favorites') location.assign(app.catalog.url({ favorites: true }));
        if (action === 'logout') {
          app.state.signOut();
          document.getElementById('account-trigger').focus();
          app.ui.toast('Você saiu da sua conta.');
        }
      });
      document.addEventListener('click', event => {
        if (!event.target.closest('.store-picker') && !event.target.closest('.account-picker')) closeMenus();
      });
      document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        const active = ['store', 'account'].find(name => !document.getElementById(`${name}-menu`).hidden);
        if (active) {
          closeMenus();
          document.getElementById(`${active}-trigger`).focus();
        }
      });

    }
  };
})();
