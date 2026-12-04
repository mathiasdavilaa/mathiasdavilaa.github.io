(() => {
  const app = window.GZT;
  const { escape, money } = app.utils;
  const icon = (name, size) => app.icons.html(name, size);
  const products = window.GZT_PRODUCTS;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.getElementById('product-root');
  const id = new URLSearchParams(location.search).get('id');
  const product = app.utils.product(id);
  let details = null;
  let images = [];
  let activeImage = 0;
  let selectedSize = '';
  let quantity = 1;

  app.icons.init();
  app.ui.init();
  app.header.init();
  app.footer.init();

  if (!product) {
    renderMissing();
    return;
  }

  function renderMissing() {
    document.title = 'Produto não encontrado | GZT Store';
    root.innerHTML = `
      <section class="product-missing">
        <h1 tabindex="-1">Produto não encontrado</h1>
        <p>O link pode estar incompleto ou o produto saiu do catálogo.</p>
        <a class="button button-dark" href="${app.catalog.url()}">Ver o catálogo</a>
      </section>
    `;
  }

  function renderPath() {
    const category = app.categories.find(item => item.id === product.category);
    const crumbs = ['<a href="index.html">Início</a>'];
    if (category) crumbs.push(`<a href="${app.catalog.url({ category: category.id })}">${escape(category.name)}</a>`);
    if (category && product.subcategory) crumbs.push(`<a href="${app.catalog.url({ category: category.id, subcategory: product.subcategory })}">${escape(product.subcategory)}</a>`);
    crumbs.push(`<span aria-current="page">${escape(product.name)}</span>`);
    document.getElementById('product-path').innerHTML = crumbs.join('<span aria-hidden="true">/</span>');
  }

  function discount() {
    return product.listPrice > product.price ? Math.round((1 - product.price / product.listPrice) * 100) : 0;
  }

  function galleryHtml() {
    const off = discount();
    const many = images.length > 1;
    return `
      <section class="product-gallery" aria-label="Fotos do produto">
        <ul class="product-thumbs" ${many ? '' : 'hidden'}>
          ${images.map((src, index) => `
            <li><button class="product-thumb" type="button" data-image="${index}" aria-current="${index === activeImage}" aria-label="Ver foto ${index + 1} de ${images.length}">
              <img src="${src}" alt="" width="78" height="78" loading="lazy">
            </button></li>`).join('')}
        </ul>
        <div class="product-stage" id="product-stage">
          <img id="product-main-image" src="${images[activeImage]}" alt="${escape(product.name)}, foto ${activeImage + 1} de ${images.length}" width="800" height="800">
          ${off ? `<span class="discount-badge">−${off}%</span>` : ''}
          ${many ? `
            <button class="product-stage-nav" type="button" data-step="-1" aria-label="Foto anterior">${icon('chevron')}</button>
            <button class="product-stage-nav" type="button" data-step="1" aria-label="Próxima foto">${icon('chevron')}</button>` : ''}
        </div>
      </section>
    `;
  }

  function pricingHtml() {
    const off = discount();
    const installments = details?.installments;
    const pix = details?.pixDiscount ? Math.round(product.price * (100 - details.pixDiscount)) / 100 : 0;
    return `
      <div class="product-pricing">
        ${off ? `<del class="old-price">De ${money(product.listPrice)}</del>` : ''}
        <div><strong class="product-price">${money(product.price)}</strong>${off ? `<span class="product-off">${off}% OFF</span>` : ''}</div>
        ${installments ? `<p>ou <strong>${installments.count}x de ${money(installments.value)}</strong> sem juros</p>` : ''}
        ${pix && !product.unavailable ? `<p class="product-pix"><strong>${money(pix)}</strong> no Pix (${details.pixDiscount}% de desconto)</p>` : ''}
      </div>
    `;
  }

  function sizesHtml() {
    const sizes = details?.sizes ?? [];
    if (!sizes.length || product.unavailable) return '';
    const hasTable = details.description.includes('<table');
    return `
      <fieldset class="product-option" id="product-sizes">
        <legend><span><strong>Tamanho:</strong> <span id="product-size-value">${selectedSize ? escape(selectedSize) : 'selecione'}</span></span>
          ${hasTable ? '<a class="text-button" href="#tabela-medidas">Tabela de medidas</a>' : ''}</legend>
        <div class="product-sizes">
          ${sizes.map(size => `
            <button class="product-size" type="button" data-size="${escape(size.name)}" aria-pressed="${size.name === selectedSize}"
              ${size.available ? '' : 'disabled'} aria-label="Tamanho ${escape(size.name)}${size.available ? '' : ', esgotado'}">${escape(size.name)}</button>`).join('')}
        </div>
        <p class="product-size-error" id="product-size-error" role="alert" hidden>Selecione um tamanho para continuar.</p>
      </fieldset>
    `;
  }

  function buyBoxHtml() {
    const store = app.stores[product.store];
    const favorite = app.state.get().favorites.includes(product.id);
    const meta = [
      details?.brand ? `Marca: <strong>${escape(details.brand)}</strong>` : '',
      details?.reference ? `Ref.: <strong>${escape(details.reference)}</strong>` : `Cód.: <strong>${escape(product.id)}</strong>`
    ].filter(Boolean);
    return `
      <section class="product-buy-box" aria-labelledby="product-title">
        <div class="product-buy-top">
          <span class="product-origin"><span class="store-icon store-icon-${product.store}"><img src="${store.logo}" alt="Loja ${store.name}"></span>Seleção ${store.name}</span>
          <button class="favorite-button icon-button" type="button" data-favorite="${product.id}" aria-pressed="${favorite}" aria-label="${favorite ? 'Remover dos' : 'Salvar nos'} favoritos">${icon('heart')}</button>
        </div>
        <h1 id="product-title" tabindex="-1">${escape(product.name)}</h1>
        <p class="product-meta">${meta.join('')}</p>
        ${pricingHtml()}
        <div class="product-option">
          <p class="product-option-label"><span><strong>Cor:</strong> ${escape(product.color)}</span></p>
          <span class="product-swatch">${escape(product.color)}</span>
        </div>
        ${sizesHtml()}
        ${product.unavailable ? `
          <div class="product-unavailable" role="status"><strong>Produto indisponível</strong>Este item está esgotado na loja de origem no momento.</div>
        ` : `
          <div class="product-actions">
            <div class="quantity-control" aria-label="Quantidade">
              <button type="button" data-qty="-1" aria-label="Diminuir quantidade" ${quantity <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
              <span aria-live="polite" id="product-qty">${quantity}</span>
              <button type="button" data-qty="1" aria-label="Aumentar quantidade" ${quantity >= 99 ? 'disabled' : ''}>${icon('plus')}</button>
            </div>
            <button class="button button-primary" type="button" data-buy="cart">Adicionar ao carrinho ${icon('cart', 'icon-small')}</button>
            <button class="button button-outline" type="button" data-buy="now">Comprar agora</button>
          </div>
        `}
        ${product.sourceUrl ? `<p class="product-source">Disponível em <a href="${escape(product.sourceUrl)}" target="_blank" rel="noopener">gztstore.com.br</a></p>` : ''}
        <p class="demo-warning">Preços e estoque de referência.${details?.sizes?.length && !product.unavailable ? ' Neste protótipo, o tamanho escolhido não é guardado no carrinho.' : ''} Frete e pagamento ficam fora da simulação.</p>
      </section>
    `;
  }

  function descriptionHtml() {
    const specs = [
      ['Marca', details?.brand],
      ['Referência', details?.reference],
      ['Cor', product.color],
      ['Gênero', details?.gender],
      ['Categoria', app.utils.categoryName(product.category)],
      ['Tipo', product.subcategory],
      ['Loja', app.stores[product.store].name]
    ].filter(([, value]) => value);
    const body = details?.description
      ? details.description.replace('<table>', '<div class="product-table-wrap" id="tabela-medidas" tabindex="-1"><table>').replace('</table>', '</table></div>')
      : '<p>Descrição indisponível para este produto.</p>';
    return `
      <section class="product-description" id="descricao" aria-labelledby="description-title">
        <h2 id="description-title">Descrição do produto</h2>
        <div class="product-description-grid">
          <div class="product-description-body">${body}</div>
          <aside class="product-specs" aria-labelledby="specs-title">
            <h3 id="specs-title">Informações</h3>
            <dl>${specs.map(([label, value]) => `<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
          </aside>
        </div>
      </section>
    `;
  }

  function relatedProducts() {
    const pool = products.filter(item => item.id !== product.id && !item.unavailable && item.category === product.category);
    const same = pool.filter(item => item.subcategory === product.subcategory);
    return [...same, ...pool.filter(item => !same.includes(item))].slice(0, 8);
  }

  function relatedHtml() {
    const related = relatedProducts();
    if (!related.length) return '';
    return `
      <section class="product-related showcase-shelf" aria-labelledby="related-title">
        <div class="showcase-heading">
          <h2 id="related-title">Você também pode gostar</h2>
          <div class="showcase-actions">
            <a class="showcase-link" href="${app.catalog.url({ category: product.category })}">Ver mais</a>
            <button class="shelf-arrow" type="button" data-shelf-scroll="-1" aria-controls="related-track" aria-label="Produtos anteriores">${icon('chevron')}</button>
            <button class="shelf-arrow" type="button" data-shelf-scroll="1" aria-controls="related-track" aria-label="Próximos produtos">${icon('chevron')}</button>
          </div>
        </div>
        <div class="product-grid showcase-track" id="related-track">${related.map(app.productCard).join('')}</div>
      </section>
    `;
  }

  function syncShelf() {
    const track = document.getElementById('related-track');
    if (!track) return;
    const controls = track.closest('.showcase-shelf').querySelectorAll('[data-shelf-scroll]');
    controls[0].disabled = track.scrollLeft <= 1;
    controls[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  }

  function render() {
    root.innerHTML = `
      <div class="product-detail">${galleryHtml()}${buyBoxHtml()}</div>
      ${descriptionHtml()}
      ${relatedHtml()}
    `;
    const track = document.getElementById('related-track');
    track?.addEventListener('scroll', syncShelf, { passive: true });
    syncShelf();
  }

  function showImage(index) {
    activeImage = (index + images.length) % images.length;
    const main = document.getElementById('product-main-image');
    main.src = images[activeImage];
    main.alt = `${product.name}, foto ${activeImage + 1} de ${images.length}`;
    document.getElementById('product-stage').classList.remove('is-zoomed');
    document.querySelectorAll('[data-image]').forEach(button => {
      button.setAttribute('aria-current', String(Number(button.dataset.image) === activeImage));
    });
  }

  function addToCart() {
    if (details?.sizes?.length && !selectedSize) {
      document.getElementById('product-size-error').hidden = false;
      document.querySelector('.product-size:not(:disabled)')?.focus();
      return false;
    }
    const before = app.state.get().cart[product.id] || 0;
    for (let count = 0; count < quantity; count++) app.state.addToCart(product.id);
    const added = (app.state.get().cart[product.id] || 0) - before;
    if (added > 0) app.ui.toast(`${added} ${added === 1 ? 'item adicionado' : 'itens adicionados'} ao carrinho${selectedSize ? ` (tamanho ${selectedSize})` : ''}.`);
    return added > 0;
  }

  function bindEvents() {
    root.addEventListener('click', event => {
      const target = event.target;
      const thumb = target.closest('[data-image]');
      if (thumb) showImage(Number(thumb.dataset.image));
      const step = target.closest('[data-step]');
      if (step) showImage(activeImage + Number(step.dataset.step));
      const size = target.closest('[data-size]');
      if (size) {
        selectedSize = size.dataset.size;
        document.querySelectorAll('[data-size]').forEach(button => button.setAttribute('aria-pressed', String(button === size)));
        document.getElementById('product-size-value').textContent = selectedSize;
        document.getElementById('product-size-error').hidden = true;
      }
      const qty = target.closest('[data-qty]');
      if (qty) {
        quantity = Math.max(1, Math.min(99, quantity + Number(qty.dataset.qty)));
        document.getElementById('product-qty').textContent = quantity;
        document.querySelector('[data-qty="-1"]').disabled = quantity <= 1;
        document.querySelector('[data-qty="1"]').disabled = quantity >= 99;
      }
      const buy = target.closest('[data-buy]');
      if (buy && addToCart() && buy.dataset.buy === 'now') app.cart.open();
      const favorite = target.closest('[data-favorite]');
      if (favorite) {
        app.state.toggleFavorite(favorite.dataset.favorite);
        const active = app.state.get().favorites.includes(favorite.dataset.favorite);
        root.querySelectorAll(`[data-favorite="${favorite.dataset.favorite}"]`).forEach(button => {
          button.setAttribute('aria-pressed', String(active));
        });
      }
      const add = target.closest('[data-add]');
      if (add) app.state.addToCart(add.dataset.add);
      const shelfButton = target.closest('[data-shelf-scroll]');
      if (shelfButton) {
        const track = document.getElementById(shelfButton.getAttribute('aria-controls'));
        track.scrollBy({ left: track.clientWidth * Number(shelfButton.dataset.shelfScroll), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      }
      const sizeGuide = target.closest('a[href="#tabela-medidas"]');
      if (sizeGuide) {
        event.preventDefault();
        const table = document.getElementById('tabela-medidas');
        table.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center' });
        table.focus({ preventScroll: true });
      }
      const stage = target.closest('#product-stage');
      if (stage && !target.closest('button') && window.matchMedia('(hover: hover)').matches) {
        stage.classList.toggle('is-zoomed');
      }
    });
    root.addEventListener('pointermove', event => {
      const stage = event.target.closest('#product-stage.is-zoomed');
      if (!stage) return;
      const bounds = stage.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) * 100;
      const y = ((event.clientY - bounds.top) / bounds.height) * 100;
      stage.querySelector('img').style.transformOrigin = `${x}% ${y}%`;
    });
    root.addEventListener('pointerleave', event => {
      if (event.target.id === 'product-stage') event.target.classList.remove('is-zoomed');
    }, true);
    window.addEventListener('resize', syncShelf);
    app.state.subscribe((state, patch) => {
      if (!Object.hasOwn(patch, 'favorites')) return;
      root.querySelectorAll('[data-favorite]').forEach(button => {
        const active = state.favorites.includes(button.dataset.favorite);
        button.setAttribute('aria-pressed', String(active));
      });
    });
  }

  async function init() {
    document.title = `${product.name} | GZT Store`;
    document.querySelector('meta[name="description"]').content = `${product.name} por ${money(product.price)} na GZT Store.`;
    renderPath();
    // Carregado por <script> para funcionar também ao abrir o arquivo direto (file://).
    await new Promise(resolve => {
      const script = document.createElement('script');
      script.src = `data/produtos/${encodeURIComponent(product.id)}.js`;
      script.onload = script.onerror = resolve;
      document.head.append(script);
    });
    details = window.GZT_PRODUCT_DETAILS?.[product.id] ?? null;
    images = details?.images?.length ? details.images : [product.image];
    const available = details?.sizes?.filter(size => size.available) ?? [];
    if (available.length === 1 && details.sizes.length === 1) selectedSize = available[0].name;
    render();
    bindEvents();
  }

  init();
})();
