(() => {
  const app = window.GZT;
  const { money, escape } = app.utils;
  const icon = (name, size) => app.icons.html(name, size);


  function render() {
    const { cart, user } = app.state.get();
    document.getElementById('cart-account').innerHTML = user
      ? `Carrinho de <strong>${escape(user)}</strong>`
      : '<button class="text-button" type="button" data-cart-signin>Entrar para guardar este carrinho</button>';
    const entries = Object.entries(cart).map(([id, quantity]) => ({ product: app.utils.product(id), quantity }));
    document.getElementById('cart-title-count').textContent = `(${app.utils.cartCount()})`;
    document.getElementById('cart-summary').hidden = entries.length === 0;
    if (!entries.length) {
      document.getElementById('cart-items').innerHTML = `
        <div class="cart-empty">${icon('cart')}<h2>Seu carrinho está vazio</h2><a class="button button-dark" href="index.html">Explorar produtos</a></div>
      `;
      return;
    }
    document.getElementById('cart-items').innerHTML = entries.map(({ product, quantity }) => `
      <article class="cart-item">
        <img src="${product.image}" alt="${escape(product.name)}" width="85" height="85">
        <div class="cart-item-copy"><span>${app.stores[product.store].name}</span><h3>${escape(product.name)}</h3><strong>${money(Math.round(product.price * 100) * quantity / 100)}</strong>
          <div class="quantity-control" aria-label="Quantidade de ${escape(product.name)}">
            <button type="button" data-quantity="-1" data-id="${product.id}" aria-label="Diminuir quantidade de ${escape(product.name)}">${icon('minus')}</button>
            <span aria-live="polite">${quantity}</span>
            <button type="button" data-quantity="1" data-id="${product.id}" aria-label="Aumentar quantidade de ${escape(product.name)}" ${quantity >= 99 ? 'disabled' : ''}>${icon('plus')}</button>
          </div>
        </div>
        <button class="cart-remove icon-button" type="button" data-remove="${product.id}" aria-label="Remover ${escape(product.name)}">${icon('trash')}</button>
      </article>
    `).join('');
    const totalInCents = entries.reduce((total, { product, quantity }) => total + Math.round(product.price * 100) * quantity, 0);
    document.getElementById('cart-total').textContent = money(totalInCents / 100);
  }

  app.cart = {
    open() {
      location.assign('carrinho.html');
    }
  };

  if (document.body.dataset.page !== 'cart') return;

  app.icons.init();
  app.ui.init();
  app.header.init();
  app.footer.init();
  render();

  const page = document.querySelector('.cart-page');
  const title = document.getElementById('cart-title');
  app.state.subscribe((state, patch) => {
    if (Object.hasOwn(patch, 'cart') || Object.hasOwn(patch, 'user')) render();
  });

  page.addEventListener('click', event => {
    const control = event.target.closest('[data-quantity], [data-remove], [data-cart-signin]');
    if (!control) return;
    if (control.hasAttribute('data-cart-signin')) {
      app.ui.showAccount();
      return;
    }
    if (control.hasAttribute('data-remove')) {
      app.state.removeFromCart(control.dataset.remove);
      app.ui.toast('Produto removido do carrinho.');
      (page.querySelector('[data-remove]') || title).focus({ preventScroll: true });
      return;
    }
    const { id, quantity } = control.dataset;
    app.state.changeQuantity(id, Number(quantity));
    const next = page.querySelector(`[data-id="${id}"][data-quantity="${quantity}"]:not(:disabled)`);
    (next || page.querySelector(`[data-id="${id}"]:not(:disabled)`) || title).focus({ preventScroll: true });
  });
})();
