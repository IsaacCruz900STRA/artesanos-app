
const iconosArtesania = [
  'pottery', 'textiles', 'jewelry', 'wood',
  'food', 'art', 'wood', 'textiles'
];

let todosLosArtesanos = [];

// ── UTILIDADES ──
function leerJSON(clave, valorPredeterminado = null) {
  try {
    const dato = JSON.parse(localStorage.getItem(clave));
    return dato ?? valorPredeterminado;
  } catch {
    return valorPredeterminado;
  }
}

function crearElemento(etiqueta, clase, texto = '') {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto !== '') elemento.textContent = String(texto);
  return elemento;
}

const usuario = leerJSON('usuario');
const navSesion = document.getElementById('nav-sesion');
const navChip = document.getElementById('nav-usuario-chip');

// ── NAV DINÁMICO ──
const carrito = leerJSON('carrito', []);
const carritoCount = document.getElementById('carrito-count');

if (carritoCount) {
  const cantidad = Array.isArray(carrito)
    ? carrito.reduce((total, item) => {
        const valor = Number(item?.cantidad);
        return total + (Number.isFinite(valor) && valor > 0 ? valor : 0);
      }, 0)
    : 0;

  carritoCount.textContent = cantidad;
}

if (usuario && typeof usuario.nombre === 'string') {
  const primerNombre = usuario.nombre.trim().split(/\s+/)[0] || 'Usuario';
  const inicial = primerNombre.charAt(0).toUpperCase();

  if (navChip) {
    const enlace = crearElemento('a', 'nav-usuario-chip');
    enlace.href = 'cuenta.html';
    enlace.title = 'Mi cuenta';

    const avatar = crearElemento('div', 'avatar', inicial);
    const nombre = crearElemento('span', 'nombre', primerNombre);

    enlace.append(avatar, nombre);
    navChip.replaceChildren(enlace);
  }

  if (navSesion) {
    const boton = crearElemento('button', 'nav-btn-cerrar', 'Cerrar sesión');
    boton.type = 'button';
    boton.addEventListener('click', cerrarSesion);
    navSesion.replaceChildren(boton);
  }
} else if (navSesion) {
  const enlace = crearElemento('a', 'nav-btn-login', 'Iniciar sesión');
  enlace.href = 'auth.html';
  navSesion.replaceChildren(enlace);
}

function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  window.location.href = '../index.html';
}

// ── ANTIGÜEDAD EN LA RED ──
function añosEnRed(fecha) {
  const registro = new Date(fecha);

  if (!fecha || Number.isNaN(registro.getTime())) {
    return 'Nuevo';
  }

  const años = Math.floor(
    (Date.now() - registro.getTime()) / (1000 * 60 * 60 * 24 * 365)
  );

  return años < 1 ? 'Nuevo' : `${años} año${años > 1 ? 's' : ''}`;
}

// ── CARGAR ARTESANOS ──
async function cargarArtesanos() {
  const grid = document.getElementById('artesanosGrid');

  if (!grid) return;

  try {
    const res = await fetch('/api/artesanos');

    if (!res.ok) {
      throw new Error('Error al consultar artesanos');
    }

    const datos = await res.json();

    if (!Array.isArray(datos)) {
      throw new Error('Respuesta inválida de la API');
    }

    todosLosArtesanos = datos;
    renderArtesanos(todosLosArtesanos);
  } catch (error) {
    const mensaje = crearElemento(
      'div',
      'loading',
      'No se pudo conectar con la API.'
    );

    grid.replaceChildren(mensaje);
  }
}

// ── MOSTRAR ARTESANOS ──
function renderArtesanos(artesanos) {
  const grid = document.getElementById('artesanosGrid');
  const info = document.getElementById('results-info');

  if (!grid || !info) return;

  const lista = Array.isArray(artesanos) ? artesanos : [];

  info.replaceChildren(
    document.createTextNode('Mostrando '),
    crearElemento(
      'strong',
      '',
      `${lista.length} artesano${lista.length !== 1 ? 's' : ''}`
    ),
    document.createTextNode(' en la red ArtesanosMX')
  );

  if (lista.length === 0) {
    const mensaje = crearElemento(
      'div',
      'sin-resultados'
    );

    const emoji = crearElemento('span', 'emoji');
    emoji.innerHTML = uiIcon('search');

    mensaje.append(
      emoji,
      document.createTextNode('No se encontraron artesanos.')
    );

    grid.replaceChildren(mensaje);
    return;
  }

  const fragmento = document.createDocumentFragment();

  lista.forEach((a, i) => {
    const artesano = a && typeof a === 'object' ? a : {};

    const card = crearElemento('div', 'artesano-card');
    const avatar = crearElemento('div', 'artesano-avatar');
    avatar.innerHTML = uiIcon(
      iconosArtesania[i % iconosArtesania.length]
    );

    const body = crearElemento('div', 'artesano-body');

    const nombre = crearElemento(
      'div',
      'artesano-nombre',
      artesano.nombre || 'Artesano'
    );

    const ubicacion = crearElemento('div', 'artesano-ubicacion');
    const iconoUbicacion = crearElemento('span');
    iconoUbicacion.innerHTML = uiIcon('pin');

    ubicacion.append(
      iconoUbicacion,
      document.createTextNode(
        ` ${artesano.estado || 'Oaxaca, México'}`
      )
    );

    const descripcion = crearElemento(
      'div',
      'artesano-descripcion',
      artesano.descripcion ||
        'Artesano comprometido con preservar las tradiciones y técnicas ancestrales de México.'
    );

    const stats = crearElemento('div', 'artesano-stats');

    const productos = crearElemento('div', 'stat-item');
    productos.append(
      crearElemento(
        'span',
        'stat-num',
        Number.isFinite(Number(artesano.total_productos))
          ? Number(artesano.total_productos)
          : 0
      ),
      crearElemento('span', 'stat-label', 'Productos')
    );

    const calificacion = crearElemento('div', 'stat-item');
    const numeroCalificacion = crearElemento('span', 'stat-num');
    numeroCalificacion.innerHTML = `${uiIcon('star')} 5.0`;

    calificacion.append(
      numeroCalificacion,
      crearElemento('span', 'stat-label', 'Calificación')
    );

    const antiguedad = crearElemento('div', 'stat-item');
    antiguedad.append(
      crearElemento(
        'span',
        'stat-num',
        añosEnRed(artesano.fecha_registro)
      ),
      crearElemento('span', 'stat-label', 'En red')
    );

    stats.append(productos, calificacion, antiguedad);

    const acciones = crearElemento('div', 'artesano-actions');

    const btnPerfil = crearElemento('button', 'btn-perfil', 'Ver perfil');
    btnPerfil.type = 'button';

    const btnContactar = crearElemento(
      'button',
      'btn-contactar',
      'Contactar'
    );

    btnContactar.type = 'button';
    btnContactar.addEventListener('click', () => {
      contactar(artesano.email);
    });

    acciones.append(btnPerfil, btnContactar);

    body.append(
      nombre,
      ubicacion,
      descripcion,
      stats,
      acciones
    );

    card.append(avatar, body);
    fragmento.appendChild(card);
  });

  grid.replaceChildren(fragmento);
}

// ── FILTRAR ──
function filtrar() {
  const buscador = document.getElementById('buscador');
  const busqueda = buscador?.value.trim().toLowerCase() || '';

  if (!busqueda) {
    renderArtesanos(todosLosArtesanos);
    return;
  }

  const filtrados = todosLosArtesanos.filter(a => {
    const nombre = String(a.nombre || '').toLowerCase();
    const estado = String(a.estado || '').toLowerCase();
    const descripcion = String(a.descripcion || '').toLowerCase();

    return (
      nombre.includes(busqueda) ||
      estado.includes(busqueda) ||
      descripcion.includes(busqueda)
    );
  });

  renderArtesanos(filtrados);
}

// ── CONTACTAR ──
function contactar(email) {
  if (!usuario) {
    alert('Debes iniciar sesión para contactar a un artesano');
    window.location.href = 'auth.html';
    return;
  }

  if (
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    alert('El correo electrónico del artesano no es válido');
    return;
  }

  window.location.href = `mailto:${email}`;
}

// ── INICIO ──
cargarArtesanos();
