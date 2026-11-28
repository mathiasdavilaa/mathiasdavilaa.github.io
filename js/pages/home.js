(() => {
  const app = window.GZT;
  const { escape, normalize } = app.utils;
  const icon = (name, size) => app.icons.html(name, size);
  const products = window.GZT_PRODUCTS;
  const catalog = app.catalog.active;
  const filterControls = [];
  let activeSlide = 0;
  let rotationTimer;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pointerOverCarousel = false;
  const campaigns = [
    {},
    { image: 'assets/banner-jeans-desktop.jpg', mobile: 'assets/banner-jeans-mobile.jpg', alt: 'Escolha o seu jeans. A partir de R$ 99,99. Campanha de referência da GZT.', query: 'jeans' },
    { image: 'assets/banner-blusas-desktop.jpg', mobile: 'assets/banner-blusas-mobile.jpg', alt: 'Blusas femininas a partir de R$ 29,99. Campanha de referência da GZT.', category: 'feminino' }
  ];

  function showSlide(index) {
    activeSlide = (index + campaigns.length) % campaigns.length;
    const campaign = campaigns[activeSlide];
    const image = document.getElementById('hero-image');
    document.getElementById('hero-unification').hidden = Boolean(campaign.image);
    document.getElementById('hero-link').hidden = !campaign.image;
    if (campaign.image) {
      document.querySelector('#hero-picture source').srcset = campaign.mobile;
      image.src = campaign.image;
      image.alt = campaign.alt;
      document.getElementById('hero-link').href = app.catalog.url(campaign);
    }
    document.querySelectorAll('[data-slide]').forEach(button => {
      const selected = Number(button.dataset.slide) === activeSlide;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    scheduleRotation();
  }

  function scheduleRotation() {
    window.clearTimeout(rotationTimer);
    const focusInside = document.querySelector('.hero-carousel').contains(document.activeElement);
    if (!reducedMotion.matches && !document.hidden && !focusInside && !pointerOverCarousel) {
      rotationTimer = window.setTimeout(() => showSlide(activeSlide + 1), 10000);
    }
  }

  function filteredProducts(state) {
    const terms = normalize(state.query).split(/\s+/).filter(Boolean);
    const results = products.filter(product => {
      if (state.store !== 'all' && product.store !== state.store) return false;
      if (!['all', 'novidades'].includes(state.category) && product.category !== state.category) return false;
      const subcategories = [product.subcategory, ...(product.extraSubcategories ?? [])];
      if (state.subcategory && !subcategories.includes(state.subcategory)) return false;
      if (state.color && product.color !== state.color) return false;
      if (state.minPrice !== '' && product.price < Number(state.minPrice)) return false;
      if (state.maxPrice !== '' && product.price > Number(state.maxPrice)) return false;
      if (state.offersOnly && (product.unavailable || product.listPrice <= product.price)) return false;
      if (state.favoritesOnly && !state.favorites.includes(product.id)) return false;
      const searchText = normalize(`${product.name} ${subcategories.join(' ')} ${product.color} ${app.utils.categoryName(product.category)} ${app.stores[product.store].name}`);
      return terms.every(term => searchText.includes(term));
    });
    if (state.sort === 'price-asc') results.sort((a, b) => a.price - b.price);
    if (state.sort === 'price-desc') results.sort((a, b) => b.price - a.price);
    if (state.sort === 'name') results.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    return results;
  }

  function render(state) {
    if (!catalog) {
      renderShowcase();
      return;
    }
    const visible = filteredProducts(state);
    document.getElementById('product-grid').innerHTML = visible.map(app.productCard).join('');
    document.getElementById('product-grid').hidden = visible.length === 0;
    document.getElementById('empty-state').hidden = visible.length !== 0;
    document.getElementById('product-count').textContent = `${visible.length} ${visible.length === 1 ? 'produto' : 'produtos'}`;
    renderCatalog(state);

    const chips = [];
    if (state.query) chips.push({ key: 'query', label: `Busca: ${state.query}` });
    if (state.category !== 'all') chips.push({ key: 'category', label: app.utils.categoryName(state.category) });
    if (state.subcategory) chips.push({ key: 'subcategory', label: state.subcategory });
    if (state.offersOnly) chips.push({ key: 'offersOnly', label: 'Em oferta' });
    if (state.favoritesOnly) chips.push({ key: 'favoritesOnly', label: 'Meus favoritos' });
    const filters = document.getElementById('active-filters');
    filters.hidden = chips.length === 0;
    filters.innerHTML = chips.map(chip => `<button class="filter-chip" type="button" data-clear="${chip.key}" aria-label="Remover filtro ${escape(chip.label)}">${escape(chip.label)} ${icon('close', 'icon-tiny')}</button>`).join('');
    document.querySelectorAll('[data-category]').forEach(button => {
      const selected = button.dataset.category === state.category;
      button.classList.toggle('is-selected', selected);
      if (selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  }

  function syncShelfButtons(track) {
    const controls = track.closest('.showcase-shelf').querySelectorAll('[data-shelf-scroll]');
    controls[0].disabled = track.scrollLeft <= 1;
    controls[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  }

  function renderShowcase() {
    const displayed = new Set();
    document.querySelectorAll('[data-shelf]').forEach(track => {
      const shelf = track.dataset.shelf;
      const candidates = products.filter(product => !product.unavailable && !displayed.has(product.id) &&
        (shelf === 'ofertas' ? product.listPrice > product.price : product.category === shelf));
      const selection = [];
      const subcategories = new Set();
      for (const product of candidates) {
        const key = shelf === 'ofertas' ? product.category : product.subcategory;
        if (subcategories.has(key)) continue;
        subcategories.add(key);
        selection.push(product);
        if (selection.length === 8) break;
      }
      selection.push(...candidates.filter(product => !selection.includes(product)).slice(0, 8 - selection.length));
      selection.forEach(product => displayed.add(product.id));
      const position = track.scrollLeft;
      track.innerHTML = selection.map(app.productCard).join('');
      track.scrollLeft = position;
      syncShelfButtons(track);
    });
  }

  function renderCatalog(state) {
    let category = app.utils.categoryName(state.category);
    if (state.category === 'all') {
      category = state.favoritesOnly ? 'Meus favoritos' : state.offersOnly ? 'Ofertas' : 'Catálogo';
    }
    const title = state.query ? `Resultados para “${state.query}”` : state.subcategory || category;
    document.getElementById('products-title').textContent = title;
    document.getElementById('catalog-path').textContent = state.subcategory ? `${category} / ${state.subcategory}` : title;
    const subcategories = app.subcategories[state.category] ?? [];
    document.getElementById('catalog-subcategory').hidden = subcategories.length === 0;
    const subcategorySelect = document.querySelector('[data-filter="subcategory"]');
    if (subcategorySelect.dataset.category !== state.category) {
      subcategorySelect.replaceChildren(new Option('Todas', ''), ...subcategories.map(name => new Option(name)));
      subcategorySelect.dataset.category = state.category;
    }
    document.querySelectorAll('[data-filter]').forEach(input => {
      if (input.type === 'checkbox') input.checked = state[input.dataset.filter];
      else if (input.value !== state[input.dataset.filter]) input.value = state[input.dataset.filter];
    });
    renderFilterControls();
  }

  function renderFilterControls() {
    filterControls.forEach(({ select, text }) => { text.textContent = select.selectedOptions[0]?.textContent ?? ''; });
  }

  function createFilterControl(select) {
    const original = select.parentElement;
    const field = document.createElement('div');
    field.className = 'filter-field';
    field.id = original.id;
    field.hidden = original.hidden;
    const key = select.dataset.filter;
    field.innerHTML = `
      <span id="filter-label-${key}"></span>
      <div class="filter-select">
        <button class="filter-trigger" type="button" aria-expanded="false" aria-controls="filter-panel-${key}" aria-haspopup="listbox" aria-labelledby="filter-label-${key} filter-value-${key}">
          <span id="filter-value-${key}"></span>${icon('chevron', 'icon-small')}
        </button>
        <div class="filter-panel" id="filter-panel-${key}" role="listbox" aria-labelledby="filter-label-${key}" hidden></div>
      </div>`;
    field.firstElementChild.textContent = original.firstChild.textContent.trim();
    select.hidden = true;
    field.append(select);
    original.replaceWith(field);
    const trigger = field.querySelector('.filter-trigger');
    const text = trigger.firstElementChild;
    const panel = field.querySelector('.filter-panel');

    function close(focus = false) {
      trigger.setAttribute('aria-expanded', 'false');
      panel.hidden = true;
      if (focus) trigger.focus();
    }

    function open() {
      filterControls.forEach(control => control.close());
      panel.replaceChildren(...Array.from(select.options, option => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('role', 'option');
        button.setAttribute('aria-selected', String(option.selected));
        button.tabIndex = -1;
        button.textContent = option.textContent;
        button.addEventListener('click', () => {
          select.value = option.value;
          close(true);
          select.dispatchEvent(new Event('change', { bubbles: true }));
        });
        return button;
      }));
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      const selected = panel.querySelector('[aria-selected="true"]') ?? panel.firstElementChild;
      selected?.focus({ preventScroll: true });
      if (panel.getBoundingClientRect().bottom > innerHeight - 8) {
        panel.scrollIntoView({ block: 'nearest' });
      }
    }

    trigger.addEventListener('click', () => panel.hidden ? open() : close(true));
    field.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !panel.hidden) {
        event.preventDefault();
        close(true);
      } else if (event.key === 'Tab' && !panel.hidden) {
        close(true);
      } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        if (panel.hidden) open();
        else {
          const options = Array.from(panel.children);
          const index = options.indexOf(document.activeElement);
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
            : Math.max(0, Math.min(options.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)));
          options[next]?.focus();
        }
      }
    });
    filterControls.push({ select, text, field, close });
  }

  function bindCatalogFilters() {
    const disclosure = document.getElementById('filter-disclosure');
    disclosure.addEventListener('click', () => {
      const expanded = disclosure.getAttribute('aria-expanded') === 'true';
      disclosure.setAttribute('aria-expanded', String(!expanded));
      if (expanded) filterControls.forEach(control => control.close());
    });
    const category = document.querySelector('[data-filter="category"]');
    category.replaceChildren(new Option('Todas', 'all'), ...app.categories.map(item => new Option(item.name, item.id)));
    const stores = document.querySelector('[data-filter="store"]');
    stores.replaceChildren(...Object.entries(app.stores).map(([id, store]) => new Option(store.name, id)));
    const colors = [...new Set(products.map(product => product.color))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    document.querySelector('[data-filter="color"]').replaceChildren(new Option('Todas', ''), ...colors.map(name => new Option(name)));
    document.querySelectorAll('select[data-filter]').forEach(createFilterControl);
    document.addEventListener('pointerdown', event => {
      filterControls.forEach(control => {
        if (!control.field.contains(event.target)) control.close();
      });
    });
    document.getElementById('conteudo').addEventListener('change', event => {
      const input = event.target;
      const key = input.dataset.filter;
      if (!key || !input.checkValidity()) return;
      const patch = { [key]: input.type === 'checkbox' ? input.checked : input.value };
      if (key === 'category') patch.subcategory = '';
      app.state.update(patch);
    });
  }

  function bindEvents() {
    document.addEventListener('click', event => {
      const shelfButton = event.target.closest('[data-shelf-scroll]');
      if (shelfButton) {
        const track = document.getElementById(shelfButton.getAttribute('aria-controls'));
        track.scrollBy({
          left: track.clientWidth * Number(shelfButton.dataset.shelfScroll),
          behavior: reducedMotion.matches ? 'instant' : 'smooth'
        });
      }
      const detail = event.target.closest('[data-product-detail]');
      if (detail) app.ui.showProduct(detail.dataset.productDetail);
      const add = event.target.closest('[data-add]');
      if (add) {
        const id = add.dataset.add;
        app.state.addToCart(id);
        document.querySelector(`[data-add="${id}"]`)?.focus({ preventScroll: true });
      }
      const favorite = event.target.closest('[data-favorite]');
      if (favorite) {
        const id = favorite.dataset.favorite;
        app.state.toggleFavorite(id);
        (document.querySelector(`[data-favorite="${id}"]`) || document.getElementById('reset-filters'))?.focus({ preventScroll: true });
      }
      const chip = event.target.closest('[data-clear]');
      if (chip) {
        const key = chip.dataset.clear;
        const defaults = { query: '', category: 'all', offersOnly: false, favoritesOnly: false };
        const patch = { [key]: key === 'subcategory' ? '' : defaults[key] };
        if (key === 'category') patch.subcategory = '';
        app.state.update(patch);
        (document.querySelector('.filter-chip') || document.getElementById('products-title')).focus({ preventScroll: true });
      }
    });
    ['reset-filters', 'empty-reset'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => {
        app.state.resetFilters();
        app.utils.scrollToProducts();
        document.getElementById('products-title').focus({ preventScroll: true });
      });
    });
  }

  function bindCarousel() {
    document.addEventListener('visibilitychange', scheduleRotation);
    const carousel = document.querySelector('.hero-carousel');
    carousel.addEventListener('focusin', scheduleRotation);
    carousel.addEventListener('focusout', () => window.setTimeout(scheduleRotation, 0));
    reducedMotion.addEventListener('change', scheduleRotation);
    carousel.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      pointerOverCarousel = true;
      scheduleRotation();
    });
    carousel.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse') return;
      pointerOverCarousel = false;
      scheduleRotation();
    });
    document.querySelectorAll('[data-slide]').forEach(button => button.addEventListener('click', () => showSlide(Number(button.dataset.slide))));
    document.querySelectorAll('[data-shelf]').forEach(track => {
      track.addEventListener('scroll', () => syncShelfButtons(track), { passive: true });
    });
    window.addEventListener('resize', () => {
      document.querySelectorAll('[data-shelf]').forEach(syncShelfButtons);
    });
    scheduleRotation();
  }

  app.icons.init();
  app.ui.init();
  app.header.init();
  app.footer.init();
  if (catalog) bindCatalogFilters();
  else bindCarousel();
  render(app.state.get());
  app.state.subscribe((state, patch) => {
    // Carrinho e perfil não alteram os cards; evite recriar a vitrine desnecessariamente.
    if (Object.keys(patch).some(key => !['cart', 'user'].includes(key))) render(state);
  });
  bindEvents();
})();
