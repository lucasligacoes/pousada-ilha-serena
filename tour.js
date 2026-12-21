// ============================================================
//  POUSADA ILHA SERENA — Tour 3D interativo
//  Site de demonstração (pousada fictícia) para apresentar o
//  modelo de tour 3D a pousadas e resorts reais.
// ============================================================

const CONFIG = {
  pousada: 'Ilha Serena',
  // ⚠️ TROCAR PELO NÚMERO REAL DA POUSADA (com DDI+DDD, só dígitos)
  // quando vender este site. Hoje é um número de exemplo.
  whatsappNumero: '5521999999999',
};

// ---------- Ambientes ----------
const AMBIENTES = [
  {
    id: 'sala', num: '01', nome: 'Sala de estar',
    desc: 'Sofás de linho, madeira e o mar como parede. O coração da ilha, aberto para o pôr do sol.',
    img: 'img/pano-sala.jpg', yaw: 5.97,
  },
  {
    id: 'cozinha', num: '02', nome: 'Cozinha',
    desc: 'Cozinha gourmet de mármore e teca, café da manhã com vista para o mar e chef particular.',
    img: 'img/pano-cozinha.jpg', yaw: 3.14,
  },
  {
    id: 'suite', num: '03', nome: 'Suíte de vidro',
    desc: 'Acorde com o mar. Paredes de vidro, cama king e um deck só seu sobre a baía.',
    img: 'img/pano-suite.jpg', yaw: 2.51,
  },
  {
    id: 'spa', num: '04', nome: 'Spa',
    desc: 'Massagem ao som das ondas, piscina de imersão e o pôr do sol como teto.',
    img: 'img/pano-spa.jpg', yaw: 3.77,
  },
];

// ---------- Elementos ----------
const $ = (s) => document.querySelector(s);
const tourEl = $('#tour');
const introEl = $('#intro');
const transicaoEl = $('#transicao');
const dicaEl = $('#dica');
const fallbackEl = $('#fallback');

let indiceAtual = 0;
let viewer = null;          // instância do visualizador 3D (ou fallback 2D)
let introTimer = null;
let dicaTimer = null;

// ---------- Grade de ambientes (página) ----------
const grade = $('#grade-ambientes');
AMBIENTES.forEach((amb, i) => {
  const card = document.createElement('button');
  card.className = 'card';
  card.innerHTML = `
    <img src="${amb.img}" alt="${amb.nome}" loading="lazy">
    <span class="corpo">
      <span class="num">AMBIENTE ${amb.num}</span>
      <h3>${amb.nome}</h3>
      <p>${amb.desc}</p>
      <span class="cta">Entrar no tour →</span>
    </span>`;
  card.addEventListener('click', () => abrirTour(i, true));
  grade.appendChild(card);
});

// ---------- Miniaturas do tour ----------
const listaNav = $('#tour-lista');
AMBIENTES.forEach((amb, i) => {
  const b = document.createElement('button');
  b.className = 'mini';
  b.innerHTML = `<img src="${amb.img}" alt="${amb.nome}"><span>Ambiente ${amb.num} · ${amb.nome}</span>`;
  b.addEventListener('click', () => irParaAmbiente(i));
  listaNav.appendChild(b);
});

// ---------- Abrir / fechar tour ----------
async function abrirTour(indice, comIntro) {
  indiceAtual = indice;
  tourEl.classList.add('aberto');
  document.body.style.overflow = 'hidden';
  if (!viewer) viewer = await criarViewer(); // aguarda o Three.js carregar
  if (comIntro) {
    mostrarIntro(() => entrarAmbiente(indiceAtual, false));
  } else {
    entrarAmbiente(indiceAtual, false);
  }
  mostrarDica();
}

function fecharTour() {
  tourEl.classList.remove('aberto');
  document.body.classList.remove('limpo');
  document.body.style.overflow = '';
  clearTimeout(introTimer);
  if (viewer && typeof viewer.parar === 'function') viewer.parar();
}

$('#btn-iniciar').addEventListener('click', () => abrirTour(0, true));
$('#btn-fechar-tour').addEventListener('click', fecharTour);
$('#btn-proximo').addEventListener('click', () => {
  irParaAmbiente((indiceAtual + 1) % AMBIENTES.length);
});

// ---------- Intro: chegada pelo píer ----------
const INTRO_PASSOS = [
  { k: 'Chegada', titulo: 'CHEGANDO PELO PÍER' },
  { k: 'Bem-vindo à ilha', titulo: 'ENTRANDO NO PÁTIO DA PALMEIRA' },
];
function mostrarIntro(done) {
  introEl.classList.add('visivel');
  let passo = 0;
  const mostrarPasso = () => {
    $('#intro-k').textContent = INTRO_PASSOS[passo].k;
    $('#intro-titulo').textContent = INTRO_PASSOS[passo].titulo;
  };
  mostrarPasso();
  introTimer = setTimeout(() => {
    passo = 1;
    mostrarPasso();
    introTimer = setTimeout(() => {
      introEl.classList.remove('visivel');
      done();
    }, 2600);
  }, 2600);
  $('#btn-pular').onclick = () => {
    clearTimeout(introTimer);
    introEl.classList.remove('visivel');
    done();
  };
}

// ---------- Troca de ambiente ----------
function irParaAmbiente(i) {
  if (i === indiceAtual && viewer && viewer.pronto) return;
  const amb = AMBIENTES[i];
  $('#transicao-titulo').textContent = amb.nome.toUpperCase();
  transicaoEl.classList.add('visivel');
  setTimeout(() => {
    indiceAtual = i;
    entrarAmbiente(i, true);
    setTimeout(() => transicaoEl.classList.remove('visivel'), 350);
  }, 500);
}

function entrarAmbiente(i, animar) {
  const amb = AMBIENTES[i];
  $('#tour-amb').textContent = `Ambiente ${amb.num} de 0${AMBIENTES.length}`;
  $('#tour-nome').textContent = amb.nome;
  $('#tour-desc').textContent = amb.desc;
  document.querySelectorAll('.mini').forEach((m, j) => m.classList.toggle('ativo', j === i));
  if (viewer && typeof viewer.mostrar === 'function') viewer.mostrar(amb, animar);
}

// ---------- Dica de arrastar ----------
function mostrarDica() {
  dicaEl.style.opacity = '1';
  clearTimeout(dicaTimer);
  dicaTimer = setTimeout(() => { dicaEl.style.opacity = '0'; }, 3800);
}

// ---------- Tela limpa ----------
$('#btn-limpo').addEventListener('click', () => document.body.classList.add('limpo'));
$('#btn-restaurar').addEventListener('click', () => document.body.classList.remove('limpo'));

// ============================================================
//  VISUALIZADOR 3D (Three.js) — esfera com panorama 360°
// ============================================================
async function criarViewer() {
  try {
    const THREE = await import('three');
    return criarViewer3D(THREE);
  } catch (e) {
    console.warn('WebGL indisponível, usando visualizador 2D:', e);
    return criarViewer2D();
  }
}

function criarViewer3D(THREE) {
  const container = tourEl;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.domElement.style.position = 'absolute';
  renderer.domElement.style.inset = '0';
  container.insertBefore(renderer.domElement, container.firstChild);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(72, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.rotation.order = 'YXZ';

  const esfera = new THREE.Mesh(
    new THREE.SphereGeometry(50, 64, 32),
    new THREE.MeshBasicMaterial({ side: THREE.BackSide })
  );
  esfera.scale.x = -1; // desfaz o espelhamento do panorama
  scene.add(esfera);

  const loader = new THREE.TextureLoader();
  const texturas = {};
  let yaw = 0, pitch = 0, velYaw = 0, velPitch = 0;
  let arrastando = false, ultimoX = 0, ultimoY = 0;
  let ultimaInteracao = Date.now();
  let rodando = true;
  let loopAtivo = false;
  let fovAlvo = 72;
  const v = {
    pronto: false,
    mostrar(amb, animar) {
      if (!texturas[amb.id]) {
        texturas[amb.id] = loader.load(amb.img, (t) => { t.colorSpace = THREE.SRGBColorSpace; });
      }
      esfera.material.map = texturas[amb.id];
      esfera.material.needsUpdate = true;
      yaw = amb.yaw || 0; pitch = 0; velYaw = 0; velPitch = 0;
      ultimaInteracao = Date.now();
      if (animar) {
        // "voo" de entrada: fecha o campo de visão e abre de novo
        camera.fov = 58; camera.updateProjectionMatrix(); fovAlvo = 72;
      }
      v.pronto = true;
      rodando = true;
      if (!loopAtivo) { loopAtivo = true; requestAnimationFrame(loop); }
    },
    parar() { rodando = false; },
  };

  function loop() {
    if (!rodando || !tourEl.classList.contains('aberto')) { loopAtivo = false; return; }
    requestAnimationFrame(loop);
    // inércia
    if (!arrastando) {
      yaw += velYaw; pitch += velPitch;
      velYaw *= 0.94; velPitch *= 0.94;
      // rotação automática suave quando parado há 4s
      if (Date.now() - ultimaInteracao > 4000) yaw += 0.0009;
    }
    pitch = Math.max(-1.15, Math.min(1.15, pitch));
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;
    if (Math.abs(camera.fov - fovAlvo) > 0.1) {
      camera.fov += (fovAlvo - camera.fov) * 0.08;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
  }

  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => {
    arrastando = true; ultimoX = e.clientX; ultimoY = e.clientY;
    velYaw = 0; velPitch = 0; ultimaInteracao = Date.now();
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    if (!arrastando) return;
    const dx = e.clientX - ultimoX, dy = e.clientY - ultimoY;
    ultimoX = e.clientX; ultimoY = e.clientY;
    yaw -= dx * 0.0032; pitch -= dy * 0.0032;
    velYaw = -dx * 0.0032; velPitch = -dy * 0.0032;
    ultimaInteracao = Date.now();
  });
  const fim = () => { arrastando = false; ultimaInteracao = Date.now(); };
  el.addEventListener('pointerup', fim);
  el.addEventListener('pointercancel', fim);

  window.addEventListener('resize', () => {
    if (!tourEl.classList.contains('aberto')) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  return v;
}

// ---------- Fallback 2D (sem WebGL): panorama arrastável ----------
function criarViewer2D() {
  fallbackEl.style.display = 'block';
  let posX = 0, arrastando = false, ultimoX = 0;
  const v = {
    pronto: false,
    mostrar(amb) {
      fallbackEl.style.backgroundImage = `url(${amb.img})`;
      posX = 0;
      fallbackEl.style.backgroundPosition = '0px center';
      v.pronto = true;
    },
    parar() {},
  };
  fallbackEl.addEventListener('pointerdown', (e) => { arrastando = true; ultimoX = e.clientX; fallbackEl.setPointerCapture(e.pointerId); });
  fallbackEl.addEventListener('pointermove', (e) => {
    if (!arrastando) return;
    posX += (e.clientX - ultimoX) * 1.4; ultimoX = e.clientX;
    fallbackEl.style.backgroundPosition = `${posX}px center`;
  });
  const fim = () => { arrastando = false; };
  fallbackEl.addEventListener('pointerup', fim);
  fallbackEl.addEventListener('pointercancel', fim);
  return v;
}

// ============================================================
//  RESERVA (modal → WhatsApp)
// ============================================================
const modal = $('#modal');
function dataISO(dias) {
  const d = new Date(); d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}
document.querySelectorAll('[data-reservar]').forEach((b) => {
  b.addEventListener('click', () => {
    $('#in-checkin').value = dataISO(7);
    $('#in-checkout').value = dataISO(10);
    modal.classList.add('aberto');
  });
});
$('#btn-fechar-modal').addEventListener('click', () => modal.classList.remove('aberto'));
modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('aberto'); });
$('#btn-confirmar-whats').addEventListener('click', () => {
  const ci = $('#in-checkin').value || dataISO(7);
  const co = $('#in-checkout').value || dataISO(10);
  const hosp = $('#in-hospedes').value;
  const msg = `Olá! Quero reservar na Pousada Ilha Serena.\nCheck-in: ${ci}\nCheck-out: ${co}\n${hosp}\nVi o tour 3D no site.`;
  window.open(`https://wa.me/${CONFIG.whatsappNumero}?text=${encodeURIComponent(msg)}`, '_blank');
  modal.classList.remove('aberto');
});

// Tecla ESC fecha o tour
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (modal.classList.contains('aberto')) modal.classList.remove('aberto');
    else if (tourEl.classList.contains('aberto')) fecharTour();
  }
});

// Gancho de autoteste (?teste=1): abre o tour sozinho e registra o
// estado no título, para validar sem interação manual.
if (new URLSearchParams(location.search).has('teste')) {
  setTimeout(() => {
    try {
      abrirTour(0, false);
      setTimeout(() => {
        const canvas = tourEl.querySelector('canvas');
        const fb = fallbackEl.style.display === 'block';
        document.title = `TOUR-OK aberto=${tourEl.classList.contains('aberto')} canvas=${!!canvas} fallback2d=${fb} viewerPronto=${viewer ? viewer.pronto : 'sem-viewer'}`;
        // troca de ambiente automática para validar a transição
        setTimeout(() => {
          irParaAmbiente(2);
          setTimeout(() => {
            document.title += ` sala->suite nome=${document.querySelector('#tour-nome').textContent}`;
          }, 1200);
        }, 800);
      }, 2500);
    } catch (err) {
      document.title = `TOUR-ERRO ${err.message}`;
    }
  }, 600);
}
