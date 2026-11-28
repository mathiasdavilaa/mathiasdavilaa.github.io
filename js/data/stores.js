window.GZT = window.GZT || {};

// Configuração visual compartilhada por todas as páginas.
window.GZT.stores = {
  all: { name: 'Todas as lojas', label: 'todas as lojas', description: 'O catálogo completo, em um só lugar', logo: 'assets/logo-gzt.svg' },
  gzt: { name: 'GZT', label: 'GZT', description: 'Um mundo de escolhas', logo: 'assets/logo-gzt.svg' },
  grazziotin: { name: 'Grazziotin', label: 'Grazziotin', description: 'Moda para a vida real', logo: 'assets/logo-grazziotin.svg' },
  tottal: { name: 'Tottal!', label: 'Tottal!', description: 'Sua casa, mais você', logo: 'assets/logo-tottal-laranja.png' }
};

window.GZT.categories = [
  { id: 'novidades', name: 'Novidades', caption: 'Sempre algo novo', image: 'assets/categoria-novidades.png' },
  { id: 'feminino', name: 'Feminino', caption: 'Seu estilo, suas regras', image: 'assets/categoria-feminino.png' },
  { id: 'masculino', name: 'Masculino', caption: 'Para todos os dias', image: 'assets/categoria-masculino.png' },
  { id: 'infantil', name: 'Infantil', caption: 'Pequenos, grandes estilos', image: 'assets/categoria-infantil.png' },
  { id: 'calcados', name: 'Calçados', caption: 'Vá do seu jeito', image: 'assets/categoria-calcados.png' },
  { id: 'casa', name: 'Casa & decoração', shortName: 'Casa', caption: 'Seu lugar no mundo', image: 'assets/categoria-casa.png' },
  { id: 'acessorios', name: 'Acessórios' },
  { id: 'plus-size', name: 'Plus size' },
  { id: 'moda-intima', name: 'Moda íntima', shortName: 'Íntima', caption: 'Conforto que abraça', image: 'assets/categoria-moda-intima.jpg' }
];

window.GZT.subcategories = {
  feminino: ['Blusas', 'Vestidos', 'Calças', 'Bermudas', 'Saias', 'Camisas', 'Casacos', 'Jaquetas', 'Macacões e jardineiras', 'Tops'],
  masculino: ['Camisetas', 'Camisas', 'Polos', 'Calças', 'Bermudas', 'Casacos', 'Jaquetas', 'Regatas'],
  infantil: ['Conjuntos', 'Camisetas', 'Blusas', 'Bermudas', 'Vestidos', 'Bebês', 'Calças', 'Saias'],
  calcados: ['Tênis', 'Sandálias', 'Chinelos', 'Rasteirinhas', 'Botas', 'Feminino', 'Masculino', 'Infantil'],
  casa: ['Cozinha', 'Cama', 'Banho', 'Decoração', 'Camping e lazer', 'Celulares', 'Churrasco', 'Copos e taças', 'Eletroportáteis', 'Escolar', 'Faqueiros e talheres', 'Higiene e beleza', 'Jogos de cama', 'Limpeza e lavanderia', 'Manutenção para o lar', 'Panelas e frigideiras', 'Toalhas de banho', 'Toalhas de rosto', 'Travesseiros'],
  'moda-intima': ['Calcinhas', 'Cuecas', 'Sutiãs', 'Pijamas', 'Meias', 'Kits'],
  acessorios: ['Acessórios masculinos', 'Bolsas', 'Cachecóis e lenços', 'Guarda-chuvas e sombrinhas', 'Mochilas', 'Para cabelo'],
  'plus-size': ['Feminino', 'Masculino']
};
