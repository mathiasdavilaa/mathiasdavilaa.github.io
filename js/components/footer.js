(() => {
  const app = window.GZT;
  const whatsappUrl = 'https://wa.me/5554984037361';
  app.footer = {
    init() {
      document.getElementById('site-footer').innerHTML = `
        <div class="container footer-main">
          <a href="index.html" class="footer-logo" aria-label="GZT — página inicial"><img src="assets/logo-gzt.svg" alt="GZT Store" width="65" height="42"></a>
          <p>Suas lojas favoritas, em um só lugar.<br><span>Uma proposta para o novo catálogo do Grupo Grazziotin.</span></p>
          <a href="#conteudo" class="text-button">Voltar ao topo ↑</a>
        </div>
        <div class="container footer-bottom">
          <p>Protótipo · Perfis salvos neste navegador.</p>
          <p>Imagens e preços de referência do catálogo GZT.</p>
        </div>
        <a class="whatsapp-float" data-whatsapp href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" aria-label="Atendimento da GZT Store no WhatsApp (abre em nova aba)">
          ${app.icons.html('whatsapp')}
        </a>
      `;
      document.querySelectorAll('[data-whatsapp]').forEach(link => { link.href = whatsappUrl; });
    }
  };
})();
