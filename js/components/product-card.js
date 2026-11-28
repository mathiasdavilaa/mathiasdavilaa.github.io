(() => {
  const app = window.GZT;
  const { escape, money } = app.utils;
  const icon = (name, size) => app.icons.html(name, size);

  app.productCard = product => {
    const store = app.stores[product.store];
    const favorite = app.state.get().favorites.includes(product.id);
    const discount = product.listPrice > product.price ? Math.round((1 - product.price / product.listPrice) * 100) : 0;
    const catalog = app.catalog.active;
    const addButton = product.unavailable ? '' : `<button class="${catalog ? 'button button-dark catalog-add' : 'add-button'}" type="button" data-add="${product.id}" aria-label="Adicionar ao carrinho: ${escape(product.name)}">${catalog ? 'Adicionar ao carrinho' : icon('plus')}</button>`;
    return `
      <article class="product-card" data-product="${product.id}" aria-label="${escape(product.name)}">
        <div class="product-media">
          <span class="product-store store-icon store-icon-${product.store}" title="Loja: ${store.name}"><img src="${store.logo}" alt="Loja ${store.name}"></span>
          <button class="favorite-button icon-button" type="button" data-favorite="${product.id}" aria-pressed="${favorite}" aria-label="${favorite ? 'Remover dos' : 'Salvar nos'} favoritos: ${escape(product.name)}">${icon('heart')}</button>
          <button class="product-image-button" data-product-detail="${product.id}" type="button" aria-label="Ver detalhes: ${escape(product.name)}"><img class="product-image" src="${product.image}" alt="${escape(product.name)}" width="400" height="416" loading="lazy"></button>
          ${discount ? `<span class="discount-badge">−${discount}%</span>` : ''}
        </div>
        <div class="product-info">
          <span class="product-seller">Seleção ${store.name}</span>
          <h3><button class="product-title" type="button" data-product-detail="${product.id}">${escape(product.name)}</button></h3>
          <div class="price-line">
            <div>${discount ? `<del class="old-price">${money(product.listPrice)}</del>` : '<span class="old-price" aria-hidden="true">&nbsp;</span>'}<strong class="product-price">${money(product.price)}</strong></div>
            ${catalog ? '' : addButton}
          </div>
          <p class="installments">${product.unavailable ? 'Indisponível na loja de origem' : 'Preço de referência do catálogo'}</p>
          ${catalog ? addButton : ''}
        </div>
      </article>
    `;
  };
})();
