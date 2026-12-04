(() => {
  const app = window.GZT;
  const products = window.GZT_PRODUCTS;
  const productIds = new Set(products.map(product => product.id));
  const unavailableIds = new Set(products.filter(product => product.unavailable).map(product => product.id));
  const listeners = new Set();
  const storageKey = 'gzt-visual-prototype-v1';
  const cleanName = name => typeof name === 'string' ? name.trim().replace(/\s+/g, ' ').slice(0, 40) : '';
  const nameKey = name => name.normalize('NFC').toLocaleLowerCase('pt-BR');

  function cleanSelection(data = {}) {
    const cart = {};
    for (const [id, quantity] of Object.entries(data.cart ?? {})) {
      if (productIds.has(id) && !unavailableIds.has(id) && Number.isInteger(quantity) && quantity > 0) {
        cart[id] = Math.min(quantity, 99);
      }
    }
    const favorites = Array.isArray(data.favorites) ? [...new Set(data.favorites.filter(id => productIds.has(id)))] : [];
    return { cart, favorites };
  }

  function readSession() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) || '{}') ?? {};
    } catch { /* O catálogo também funciona sem armazenamento local. */ }
    if (Array.isArray(saved.profiles)) {
      return {
        active: cleanName(saved.active),
        guest: cleanSelection(saved.guest ?? {}),
        profiles: saved.profiles.filter(profile => cleanName(profile?.name))
          .map(profile => ({ name: cleanName(profile.name), ...cleanSelection(profile) }))
      };
    }
    const name = cleanName(saved.user);
    return {
      active: name,
      guest: name ? cleanSelection() : cleanSelection(saved),
      profiles: name ? [{ name, ...cleanSelection(saved) }] : []
    };
  }

  let session = readSession();

  function currentProfile() {
    return session.profiles.find(profile => nameKey(profile.name) === nameKey(session.active));
  }

  function selectionState() {
    const profile = currentProfile();
    const { cart, favorites } = profile ?? session.guest;
    return { cart, favorites, user: profile?.name ?? '' };
  }

  const catalog = document.body.dataset.page === 'catalog';
  const params = new URLSearchParams(location.search);
  const category = params.get('categoria');
  const query = params.get('q')?.trim() || '';
  const validCategory = category === 'all' || app.categories.some(item => item.id === category);
  const subcategory = params.get('subcategoria');
  const searchStore = params.get('loja');
  const offersOnly = params.get('ofertas') === '1';
  const favoritesOnly = params.get('favoritos') === '1';
  if (catalog && !query && !validCategory && !offersOnly && !favoritesOnly) location.replace('index.html');
  if (!catalog && (offersOnly || favoritesOnly)) location.replace('catalogo.html' + location.search);

  app.catalog = {
    active: catalog,
    url({ query = '', category = 'all', subcategory = '', store = 'all', offers = false, favorites = false } = {}) {
      const filters = new URLSearchParams();
      if (query) filters.set('q', query);
      else if (category !== 'all' || !(offers || favorites)) filters.set('categoria', category);
      if (offers) filters.set('ofertas', '1');
      if (favorites) filters.set('favoritos', '1');
      if (subcategory) filters.set('subcategoria', subcategory);
      if (store !== 'all') filters.set('loja', store);
      return `catalogo.html?${filters}`;
    }
  };

  let state = {
    store: catalog && Object.hasOwn(app.stores, searchStore) ? searchStore : 'all',
    query: catalog ? query : '',
    category: catalog && validCategory ? category : 'all',
    subcategory: catalog && app.subcategories[category]?.includes(subcategory) ? subcategory : '',
    color: '',
    minPrice: '',
    maxPrice: '',
    sort: 'relevance',
    offersOnly: catalog && offersOnly,
    favoritesOnly: catalog && favoritesOnly,
    ...selectionState()
  };

  function writeSession() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(session));
    } catch { /* A sessão permanece disponível enquanto a página estiver aberta. */ }
  }

  function publish(patch) {
    state = { ...state, ...patch };
    listeners.forEach(listener => listener(state, patch));
  }

  function update(patch) {
    if (Object.hasOwn(patch, 'cart') || Object.hasOwn(patch, 'favorites')) {
      const profile = currentProfile() ?? session.guest;
      Object.assign(profile, {
        cart: patch.cart ?? state.cart,
        favorites: patch.favorites ?? state.favorites
      });
      writeSession();
    }
    publish(patch);
  }

  function syncSession() {
    session = readSession();
    publish(selectionState());
  }

  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) syncSession();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) syncSession();
  });

  app.state = {
    get: () => state,
    update,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    signIn(value) {
      const name = cleanName(value);
      if (!name) return false;
      let profile = session.profiles.find(item => nameKey(item.name) === nameKey(name));
      if (!profile) {
        profile = { name, ...cleanSelection() };
        session.profiles.push(profile);
      }
      if (!state.user) {
        for (const [id, quantity] of Object.entries(session.guest.cart)) {
          profile.cart[id] = Math.min((profile.cart[id] || 0) + quantity, 99);
        }
        profile.favorites = [...new Set([...profile.favorites, ...session.guest.favorites])];
        session.guest = cleanSelection();
      }
      session.active = profile.name;
      writeSession();
      publish(selectionState());
      return true;
    },
    signOut() {
      session.active = '';
      writeSession();
      publish(selectionState());
    },
    resetFilters() {
      update({ store: 'all', query: '', category: 'all', subcategory: '', color: '', minPrice: '', maxPrice: '', sort: 'relevance', offersOnly: false, favoritesOnly: false });
    },
    addToCart(id) {
      if (!productIds.has(id) || unavailableIds.has(id)) return;
      const quantity = state.cart[id] || 0;
      if (quantity >= 99) {
        app.ui.toast('Limite de 99 unidades por item nesta simulação.');
        return;
      }
      update({ cart: { ...state.cart, [id]: quantity + 1 } });
      app.ui.toast('Adicionado ao seu carrinho.');
    },
    changeQuantity(id, difference) {
      if (!productIds.has(id) || !state.cart[id]) return;
      const cart = { ...state.cart };
      const quantity = Math.min(cart[id] + difference, 99);
      if (quantity <= 0) delete cart[id];
      else cart[id] = quantity;
      update({ cart });
    },
    removeFromCart(id) {
      const cart = { ...state.cart };
      delete cart[id];
      update({ cart });
    },
    toggleFavorite(id) {
      if (!productIds.has(id)) return;
      const wasFavorite = state.favorites.includes(id);
      update({ favorites: wasFavorite ? state.favorites.filter(item => item !== id) : [...state.favorites, id] });
      app.ui.toast(wasFavorite ? 'Removido dos favoritos.' : 'Salvo nos seus favoritos.');
    }
  };

  app.utils = {
    money: value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value),
    normalize: value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(),
    escape: value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]),
    product: id => products.find(product => product.id === id),
    cartCount: () => Object.values(state.cart).reduce((sum, quantity) => sum + quantity, 0),
    categoryName: id => app.categories.find(category => category.id === id)?.name || 'Todas as categorias',
    scrollToProducts() {
      document.getElementById('produtos')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    }
  };
})();
