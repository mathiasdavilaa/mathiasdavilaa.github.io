(() => {
  const app = window.GZT;
  const { escape, money } = app.utils;
  const icon = (name, size) => app.icons.html(name, size);
  let modal;
  let toastTimer;

  function syncDialogState() {
    document.body.classList.toggle('has-dialog', Boolean(document.querySelector('dialog[open]')));
  }

  function bindDialog(dialog) {
    dialog.addEventListener('close', syncDialogState);
    dialog.addEventListener('click', event => {
      if (event.target.closest('[data-close-dialog]')) dialog.close();
      if (event.target === dialog) {
        const bounds = dialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
      }
    });
  }

  function openModal(content) {
    document.getElementById('modal-content').innerHTML = content;
    app.header?.closeMenus();
    if (!modal.open) modal.showModal();
    syncDialogState();
  }

  app.ui = {
    init() {
      document.getElementById('overlay-root').insertAdjacentHTML('beforeend', `
        <dialog class="modal-dialog" id="modal-dialog" aria-labelledby="modal-title">
          <button class="modal-close icon-button" type="button" data-close-dialog aria-label="Fechar janela">${icon('close')}</button>
          <div id="modal-content"></div>
        </dialog>
        <div class="toast" id="toast" role="status" aria-live="polite" hidden>${icon('check', 'icon-small')}<span id="toast-message"></span></div>
      `);
      modal = document.getElementById('modal-dialog');
      bindDialog(modal);
      modal.addEventListener('submit', event => {
        if (event.target.id !== 'demo-account-form') return;
        event.preventDefault();
        const name = new FormData(event.target).get('name').trim().slice(0, 40);
        if (!app.state.signIn(name)) return;
        modal.close();
        app.ui.toast(`Olá, ${app.state.get().user}!`);
      });
      modal.addEventListener('click', event => {
        const addButton = event.target.closest('[data-modal-add]');
        if (addButton) {
          app.state.addToCart(addButton.dataset.modalAdd);
          modal.close();
          app.cart.open();
        }
      });
    },
    bindDialog,
    openDialog(dialog) {
      app.header?.closeMenus();
      if (!dialog.open) dialog.showModal();
      syncDialogState();
    },
    toast(message) {
      const toast = document.getElementById('toast');
      document.getElementById('toast-message').textContent = message;
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toast.hidden = true; }, 3400);
    },
    showOrders() {
      openModal(`
        <div class="modal-icon">${icon('bag')}</div>
        <p class="eyebrow">DEVOLUÇÕES E PEDIDOS</p>
        <h2 id="modal-title">Tudo sobre suas compras.</h2>
        <p class="modal-description">Aqui você poderá acompanhar pedidos das três lojas, consultar entregas e solicitar uma troca ou devolução, sem precisar mudar de site.</p>
        <div class="demo-warning">Esta página será construída na próxima etapa. O protótipo ainda não acessa pedidos reais.</div>
      `);
    },
    showAccount() {
      openModal(`
        <div class="modal-icon">${icon('user')}</div>
        <h2 id="modal-title">Entrar na minha conta</h2>
        <p class="modal-description">Digite seu nome para criar ou reencontrar seu perfil neste navegador.</p>
        <form class="demo-form" id="demo-account-form">
          <label for="demo-name">Seu nome</label>
          <input id="demo-name" name="name" placeholder="Ex.: Alex" required maxlength="40" autocomplete="given-name" autofocus>
          <button class="button button-primary" type="submit">Entrar</button>
        </form>
      `);
    },
    showProfile() {
      const { user, favorites } = app.state.get();
      openModal(`
        <div class="modal-icon">${icon('user')}</div>
        <h2 id="modal-title">Olá, ${escape(user)}.</h2>
        <p class="modal-description">Seu perfil está salvo neste navegador.</p>
        <div class="account-profile">
          <a class="text-button" href="/carrinho.html">Meu carrinho (${app.utils.cartCount()})</a>
          <a class="text-button" href="${app.catalog.url({ favorites: true })}">Meus favoritos (${favorites.length})</a>
        </div>
      `);
    },
    showProduct(id) {
      const product = app.utils.product(id);
      if (!product) return;
      const store = app.stores[product.store];
      openModal(`
        <div class="product-modal">
          <img src="${product.image}" alt="${escape(product.name)}" width="400" height="400">
          <div>
            <span class="store-icon store-icon-${product.store}"><img src="${store.logo}" alt="${store.name}"></span>
            <h2 id="modal-title">${escape(product.name)}</h2>
            ${product.listPrice > product.price ? `<del class="old-price">${money(product.listPrice)}</del>` : ''}
            <strong class="product-price">${money(product.price)}</strong>
            ${product.unavailable
              ? '<p>Indisponível na loja de origem</p>'
              : `<button class="button button-primary" data-modal-add="${product.id}" type="button">Adicionar ao carrinho ${icon('plus', 'icon-small')}</button>`}
            <p class="demo-warning">Visualização demonstrativa. Tamanhos, cores, estoque e condições de compra ainda não estão disponíveis.</p>
          </div>
        </div>
      `);
    }
  };
})();
