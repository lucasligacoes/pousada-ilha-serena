# Pousada Ilha Serena — Tour 3D interativo

Site de demonstração (pousada fictícia) que apresenta o modelo de **tour 3D
interativo** para pousadas e resorts — igual ao do vídeo de referência
("Explore a ilha privada").

## O que o site faz
- Hero "EXPLORE A ILHA PRIVADA" com botão **INICIAR O TOUR**
- Intro animada: "CHEGANDO PELO PÍER" → "ENTRANDO NO PÁTIO DA PALMEIRA"
- Tour 360° em WebGL (Three.js): arraste para olhar ao redor, com inércia e
  rotação automática quando parado
- 4 ambientes: Sala de estar, Cozinha, Suíte de vidro, Spa — troca com
  transição de "voo" e legenda de entrada
- Botão **TELA LIMPA** (esconde a interface para ver só o ambiente)
- Reserva: modal com datas/hóspedes → abre o WhatsApp com a mensagem pronta
- Funciona no celular (toque para arrastar, botões grandes)

## Arquivos
- `index.html` — página (hero, ambientes, vantagens, CTA)
- `tour.js` — lógica do tour (Three.js, transições, intro, reserva)
- `three.module.min.js` — Three.js r160 (local, sem depender de CDN)
- `img/` — foto aérea da ilha + 4 panoramas 360° gerados por IA

## Antes de vender
Trocar em `tour.js` (objeto `CONFIG`):
- `whatsappNumero`: hoje é um número de exemplo (`5521999999999`) —
  colocar o número real da pousada (DDI+DDD, só dígitos).
- Nome, textos e fotos devem ser trocados pelos dados reais da pousada.

A Ilha Serena é uma pousada fictícia. Nenhum dado real foi usado.
