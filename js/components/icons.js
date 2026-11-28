(() => {
  const paths = {
    search: '<circle cx="10.8" cy="10.8" r="7.1"/><path d="m16 16 4.6 4.6"/>',
    chevron: '<path d="m7 10 5 5 5-5"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    cart: '<path d="M2 3h3l2.3 12h11.9l2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    bag: '<path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    whatsapp: '<path d="M20.4 3.7a10 10 0 0 0-15.7 12L3 21l5.4-1.5a10 10 0 0 0 12-15.8Z"/><path d="M9.5 7.9c-.4-.3-1.1-.1-1.5.5-.9 1.2.4 3.7 2.1 5.4 1.7 1.7 4.4 2.9 5.5 1.9.6-.5.7-1.2.3-1.5l-1.9-1c-.4-.2-.6 0-1 .5-.4.5-2.3-1.2-2.6-1.6-.3-.4-.9-1.1-.6-1.4l.6-.7c.1-.2.2-.4 0-.7z"/>',
    chat: '<path d="M21 11.5a9 9 0 0 1-13 8l-5 1 1.3-4.5A9 9 0 1 1 21 11.5Z"/><path d="M8 10h8m-8 4h5"/>',
    truck: '<path d="M2 5h12v12H2zM14 9h4l4 4v4h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    shield: '<path d="m12 2 8 3v6c0 5-8 11-8 11S4 16 4 11V5l8-3Z"/><path d="m8 11 3 3 5-6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
    trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>'
  };

  window.GZT.icons = {
    init() {
      const symbols = Object.entries(paths).map(([name, path]) => `<symbol id="i-${name}" viewBox="0 0 24 24">${path}</symbol>`).join('');
      document.body.insertAdjacentHTML('afterbegin', `<svg class="svg-sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${symbols}</svg>`);
    },
    html(name, extraClass = '') {
      return `<svg class="icon ${extraClass}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
    }
  };
})();
