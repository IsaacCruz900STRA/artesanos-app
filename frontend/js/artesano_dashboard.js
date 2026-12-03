
// ── UTILIDADES DE SEGURIDAD ──
function escapeHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[caracter]);
}

function leerJSON(clave, valorDefault = null) {
  try {
    const valor = JSON.parse(localStorage.getItem(clave));
    return valor ?? valorDefault;
  } catch {
    return valorDefault;
  }
}

function leerLista(clave) {
  const valor = leerJSON(clave, []);
  return Array.isArray(valor) ? valor : [];
}

function safeImageUrl(valor) {
  if (typeof valor !== 'string' || !valor.trim()) return '';

  try {
    const url = new URL(valor, window.location.origin);

    if (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      url.origin === window.location.origin &&
      url.pathname.startsWith('/uploads/')
    ) {
      return url.href;
    }
  } catch {
    return '';
  }

  return '';
}

function numeroSeguro(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : 0;
}

// ── DATOS INICIALES ──
const usuario = leerJSON('usuario');
const navSesion = document.getElementById('nav-sesion');
const navChip = document.getElementById('nav-usuario-chip');
const container = document.getElementById('page-container');

const API = '/api';
const token = localStorage.getItem('token');

const iconosCategoria = {
  Textiles: 'textiles',
  Cerámica: 'pottery',
  Joyería: 'jewelry',
  Mezcal: 'mezcal',
  Alimentos: 'food',
  Madera: 'wood',
  Otro: 'art'
};

const iconoCategoriaDefault = 'art';

function generarPedidosDemo() {
  return [
    {
      id: 'PED-001',
      cliente: 'María García',
      fecha: '10 mayo 2026',
      items: [{ nombre: 'Tapete de lana', cantidad: 1, precio: 1500 }],
      estado: 'nuevo'
    },
    {
      id: 'PED-002',
      cliente: 'Carlos Ruiz',
      fecha: '8 mayo 2026',
      items: [{ nombre: 'Jarra de barro', cantidad: 2, precio: 680 }],
      estado: 'preparando'
    },
    {
      id: 'PED-003',
      cliente: 'Ana López',
      fecha: '5 mayo 2026',
      items: [{ nombre: 'Pulsera Huichol', cantidad: 3, precio: 95 }],
      estado: 'enviado'
    }
  ];
}

function obtenerPedidos() {
  const pedidos = leerJSON('artesano_pedidos', null);
  return Array.isArray(pedidos) ? pedidos : generarPedidosDemo();
}

// ── ACCESO SOLO ARTESANOS ──
if (!usuario || usuario.rol !== 'artesano') {
  if (!usuario && navSesion) {
    navSesion.innerHTML = `
      <a href="auth.html"
        style="background:var(--verde);color:#fff;border:none;padding:0.5rem 1.1rem;border-radius:6px;font-size:0.9rem;font-weight:600;text-decoration:none;">
        Iniciar sesión
      </a>`;
  }

  if (container) {
    container.innerHTML = `
      <div class="no-acceso">
        <span class="emoji">${uiIcon('lock')}</span>
        <h2>Acceso exclusivo para artesanos</h2>
        <p>Esta sección es solo para usuarios registrados como artesanos.</p>
        <a href="cuenta.html" class="btn-back">Volver a mi cuenta</a>
      </div>`;
  }
} else {
  // ── NAV ──
  const nombreUsuario = String(usuario.nombre || 'Artesano');
  const inicial = escapeHTML(nombreUsuario.charAt(0).toUpperCase());
  const primerNombre = escapeHTML(nombreUsuario.split(' ')[0]);

  if (navChip) {
    navChip.innerHTML = `
      <a href="cuenta.html" class="nav-usuario-chip" title="Mi cuenta">
        <div class="avatar">${inicial}</div>
        <span class="nombre">${primerNombre}</span>
      </a>`;
  }

  if (navSesion) {
    navSesion.innerHTML = `
      <button class="nav-btn-cerrar" onclick="cerrarSesion()">Cerrar sesión</button>`;
  }

  // ── ESTADÍSTICAS ──
  const productosIniciales = leerLista('artesano_productos');
  const pedidosIniciales = obtenerPedidos();

  const totalProductos = productosIniciales.length;
  const totalPedidos = pedidosIniciales.length;
  const pedidosNuevos = pedidosIniciales.filter(p => p.estado === 'nuevo').length;

  const ingresoTotal = pedidosIniciales.reduce((acumulado, pedido) => {
    const items = Array.isArray(pedido.items) ? pedido.items : [];

    return acumulado + items.reduce((subtotal, item) => {
      return subtotal +
        numeroSeguro(item.precio) * numeroSeguro(item.cantidad);
    }, 0);
  }, 0);

  // ── ESTRUCTURA DEL PANEL ──
  if (container) {
    container.innerHTML = `
      <div class="sidebar">
        <div class="perfil-mini">
          <div class="perfil-mini-top">
            <div class="avatar-grande">${inicial}</div>
            <div class="perfil-mini-info">
              <strong>${escapeHTML(nombreUsuario)}</strong>
              <span>${escapeHTML(usuario.email || '')}</span>
            </div>
          </div>

          <span class="panel-badge">${uiIcon('pottery')} Panel Artesano</span>

          <div class="sidebar-stats">
            <div class="sidebar-stat">
              <span class="num">${totalProductos}</span>
              <span class="lbl">Productos</span>
            </div>
            <div class="sidebar-stat">
              <span class="num">${pedidosNuevos}</span>
              <span class="lbl">Nuevos pedidos</span>
            </div>
          </div>
        </div>

        <button class="nav-item active" onclick="cambiarTab('resumen',this)">
          <span class="icon">${uiIcon('chart')}</span> Resumen
        </button>
        <button class="nav-item" onclick="cambiarTab('productos',this)">
          <span class="icon">${uiIcon('pottery')}</span> Mis productos
        </button>
        <button class="nav-item" onclick="cambiarTab('pedidos',this)">
          <span class="icon">${uiIcon('package')}</span> Pedidos recibidos
        </button>
        <button class="nav-item" onclick="cambiarTab('perfil',this)">
          <span class="icon">${uiIcon('edit')}</span> Mi perfil artesano
        </button>

        <hr class="sidebar-divider">

        <a href="cuenta.html" class="btn-volver">
          <span>←</span> Mi cuenta
        </a>
        <button class="btn-cerrar-sesion" onclick="cerrarSesion()">
          <span>${uiIcon('logout')}</span> Cerrar sesión
        </button>
      </div>

      <div class="content-area">

        <!-- RESUMEN -->
        <div class="tab-panel active" id="tab-resumen">
          <div class="stats-grid">
            <div class="stat-card">
              <span class="num">${totalProductos}</span>
              <span class="lbl">Productos activos</span>
            </div>
            <div class="stat-card">
              <span class="num">${totalPedidos}</span>
              <span class="lbl">Pedidos totales</span>
            </div>
            <div class="stat-card">
              <span class="num">${pedidosNuevos}</span>
              <span class="lbl">Pedidos nuevos</span>
            </div>
            <div class="stat-card">
              <span class="num">$${ingresoTotal.toLocaleString('es-MX')}</span>
              <span class="lbl">Ingresos totales</span>
            </div>
          </div>

          <div class="card">
            <div class="card-titulo">Bienvenido, ${primerNombre}</div>
            <div class="card-sub">
              Desde aquí puedes gestionar tus productos y pedidos en ArtesanosMX.
            </div>
            <div style="display:flex;gap:0.8rem;flex-wrap:wrap;">
              <button class="btn-guardar" onclick="abrirModal()">
                + Agregar producto
              </button>
              <button class="btn-verde"
                onclick="cambiarTab('pedidos', document.querySelectorAll('.nav-item')[2])">
                Ver pedidos nuevos
              </button>
            </div>
          </div>

          <div class="card">
            <div class="tabla-header">
              <h3>Últimos productos</h3>
              <button class="btn-secundario"
                onclick="cambiarTab('productos', document.querySelectorAll('.nav-item')[1])">
                Ver todos
              </button>
            </div>
            <div id="tabla-resumen-productos"></div>
          </div>
        </div>

        <!-- PRODUCTOS -->
        <div class="tab-panel" id="tab-productos">
          <div class="card">
            <div class="tabla-header">
              <div>
                <div class="card-titulo">Mis productos</div>
                <div class="card-sub" style="margin-bottom:0;">
                  Gestiona tu catálogo de artesanías.
                </div>
              </div>
              <button class="btn-guardar" onclick="abrirModal()">
                + Agregar producto
              </button>
            </div>
            <div id="toast-productos" class="toast-inline"></div>
            <div id="tabla-productos-container"></div>
          </div>
        </div>

        <!-- PEDIDOS -->
        <div class="tab-panel" id="tab-pedidos">
          <div class="card">
            <div class="card-titulo">Pedidos recibidos</div>
            <div class="card-sub">Actualiza el estado de cada pedido.</div>
          </div>
          <div class="pedidos-lista" id="pedidos-lista"></div>
        </div>

        <!-- PERFIL ARTESANO -->
        <div class="tab-panel" id="tab-perfil">
          <div class="card">
            <div class="card-titulo">Perfil público de artesano</div>
            <div class="card-sub">
              Esta información aparece en la sección de Artesanos del sitio.
            </div>

            <div id="toast-perfil" class="toast-inline"></div>

            <div class="form-grid col-2">
              <div class="form-group col-full">
                <label>Nombre o taller artesanal</label>
                <input type="text" id="pa-nombre"
                  value="${escapeHTML(nombreUsuario)}" />
              </div>

              <div class="form-group col-full">
                <label>Descripción / historia</label>
                <textarea id="pa-descripcion"
                  placeholder="Cuéntanos sobre tu trabajo, técnicas, tradición familiar...">${escapeHTML(usuario.descripcion_artesano || '')}</textarea>
              </div>

              <div class="form-group">
                <label>Estado / región</label>
                <select id="pa-estado">
                  ${[
                    'Oaxaca', 'Chiapas', 'Guerrero', 'Puebla', 'Veracruz',
                    'Jalisco', 'Ciudad de México', 'Michoacán', 'Hidalgo', 'Yucatán'
                  ].map(estado => `
                    <option ${((usuario.estado_artesano || 'Oaxaca') === estado) ? 'selected' : ''}>
                      ${estado}
                    </option>
                  `).join('')}
                </select>
              </div>

              <div class="form-group">
                <label>Teléfono / WhatsApp</label>
                <input type="tel" id="pa-tel"
                  value="${escapeHTML(usuario.telefono || '')}"
                  placeholder="(000) 000-0000" />
              </div>

              <div class="form-group col-full">
                <label>Especialidades (separadas por coma)</label>
                <input type="text" id="pa-especialidades"
                  value="${escapeHTML(usuario.especialidades || '')}"
                  placeholder="Ej. Textiles, Bordado en telar, Tintura natural" />
              </div>
            </div>

            <div class="form-actions">
              <button class="btn-guardar" onclick="guardarPerfilArtesano()">
                Guardar perfil
              </button>
            </div>
          </div>
        </div>
      </div>`;

    renderTablaProductos();
    renderTablaResumen();
    renderPedidos();
  }
}

// ── TABS ──
function cambiarTab(tab, btn) {
  const panel = document.getElementById('tab-' + tab);
  if (!panel) return;

  document.querySelectorAll('.tab-panel').forEach(p => {
    p.classList.remove('active');
  });

  document.querySelectorAll('.nav-item').forEach(b => {
    b.classList.remove('active');
  });

  panel.classList.add('active');

  if (btn) btn.classList.add('active');
}

// ── TOAST ──
function showToast(msg, ok = true) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = msg;
  toast.style.background = ok ? 'var(--verde)' : 'var(--terracota)';
  toast.classList.add('show');

  setTimeout(() => toast.classList.remove('show'), 2800);
}

function toastInline(id, msg, ok) {
  const elemento = document.getElementById(id);
  if (!elemento) return;

  elemento.textContent = msg;
  elemento.className = 'toast-inline ' + (ok ? 'ok' : 'error');
  elemento.style.display = 'block';

  setTimeout(() => {
    elemento.style.display = 'none';
  }, 3500);
}

// ── CERRAR SESIÓN ──
function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  window.location.href = '../index.html';
}

// ── RENDER TABLA PRODUCTOS ──
function renderTablaProductos() {
  const productos = leerLista('artesano_productos');
  const contenedor = document.getElementById('tabla-productos-container');

  if (!contenedor) return;

  if (productos.length === 0) {
    contenedor.innerHTML = `
      <div class="tabla-vacia">
        <span class="emoji">${uiIcon('pottery')}</span>
        Aún no tienes productos.<br>
        <small>Usa el botón "+ Agregar producto" para empezar.</small>
      </div>`;
    return;
  }

  contenedor.innerHTML = `
    <table class="productos-tabla">
      <thead>
        <tr>
          <th>Producto</th>
          <th>Precio</th>
          <th>Categoría</th>
          <th>Stock</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        ${productos.map(p => {
          const id = escapeHTML(p.id);
          const nombre = escapeHTML(p.nombre);
          const descripcion = String(p.descripcion || '');
          const categoria = escapeHTML(p.categoria || '—');
          const precio = numeroSeguro(p.precio);
          const stock = p.stock ?? '—';
          const icono = uiIcon(iconosCategoria[p.categoria] || iconoCategoriaDefault);

          return `
            <tr>
              <td>
                <div class="prod-nombre-cell">
                  <div class="prod-emoji-cell">${icono}</div>
                  <div>
                    <strong>${nombre}</strong>
                    <span>${escapeHTML(descripcion.substring(0, 40))}${descripcion.length > 40 ? '…' : ''}</span>
                  </div>
                </div>
              </td>
              <td class="precio-cell">$${precio.toLocaleString('es-MX')}</td>
              <td><span class="cat-tag">${categoria}</span></td>
              <td>${escapeHTML(stock)}</td>
              <td>
                <div class="acciones-cell">
                  <button class="btn-edit" data-editar-producto="${id}">Editar</button>
                  <button class="btn-del" data-eliminar-producto="${id}">Eliminar</button>
                </div>
              </td>
            </tr>`;
        }).join('')}
      </tbody>
    </table>`;

  contenedor.querySelectorAll('[data-editar-producto]').forEach(boton => {
    boton.addEventListener('click', () => {
      editarProducto(boton.dataset.editarProducto);
    });
  });

  contenedor.querySelectorAll('[data-eliminar-producto]').forEach(boton => {
    boton.addEventListener('click', () => {
      eliminarProducto(boton.dataset.eliminarProducto);
    });
  });
}

// ── RENDER TABLA RESUMEN ──
function renderTablaResumen() {
  const productos = leerLista('artesano_productos');
  const contenedor = document.getElementById('tabla-resumen-productos');

  if (!contenedor) return;

  const ultimos = productos.slice(-3).reverse();

  if (ultimos.length === 0) {
    contenedor.innerHTML = `
      <p style="color:var(--text-light);font-size:0.85rem;">
        Aún no has agregado productos.
      </p>`;
    return;
  }

  contenedor.innerHTML = `
    <table class="productos-tabla">
      <thead>
        <tr>
          <th>Producto</th>
          <th>Precio</th>
          <th>Categoría</th>
        </tr>
      </thead>
      <tbody>
        ${ultimos.map(p => `
          <tr>
            <td>
              <div class="prod-nombre-cell">
                <div class="prod-emoji-cell">${uiIcon(iconosCategoria[p.categoria] || iconoCategoriaDefault)}</div>
                <strong>${escapeHTML(p.nombre)}</strong>
              </div>
            </td>
            <td class="precio-cell">
              $${numeroSeguro(p.precio).toLocaleString('es-MX')}
            </td>
            <td><span class="cat-tag">${escapeHTML(p.categoria || '—')}</span></td>
          </tr>
        `).join('')}
      </tbody>
    </table>`;
}

// ── RENDER PEDIDOS ──
function renderPedidos() {
  const pedidos = obtenerPedidos();
  const contenedor = document.getElementById('pedidos-lista');

  if (!contenedor) return;

  if (pedidos.length === 0) {
    contenedor.innerHTML = `
      <div class="tabla-vacia card">
        <span class="emoji">${uiIcon('inbox')}</span>
        No tienes pedidos aún.
      </div>`;
    return;
  }

  const badgeMap = {
    nuevo: 'badge-nuevo',
    preparando: 'badge-preparando',
    enviado: 'badge-enviado'
  };

  const labelMap = {
    nuevo: 'Nuevo',
    preparando: 'Preparando',
    enviado: 'Enviado'
  };

  contenedor.innerHTML = pedidos.map(p => {
    const items = Array.isArray(p.items) ? p.items : [];
    const estado = Object.hasOwn(labelMap, p.estado) ? p.estado : 'nuevo';

    const total = items.reduce((acumulado, item) => {
      return acumulado +
        numeroSeguro(item.precio) * numeroSeguro(item.cantidad);
    }, 0);

    return `
      <div class="pedido-card" id="pedido-${escapeHTML(p.id)}">
        <div class="pedido-header">
          <div>
            <div class="pedido-num">#${escapeHTML(p.id)}</div>
            <div class="pedido-fecha">${escapeHTML(p.fecha)}</div>
          </div>
          <span class="pedido-badge ${badgeMap[estado]}">
            ${labelMap[estado]}
          </span>
        </div>

        <div class="pedido-body">
          <div class="pedido-info">
            <strong>Cliente: ${escapeHTML(p.cliente)}</strong>
            <p>
              ${items.map(item =>
                `${escapeHTML(item.nombre)} ×${escapeHTML(item.cantidad)}`
              ).join(', ')}
            </p>
          </div>
          <span class="pedido-total">
            $${total.toLocaleString('es-MX')} MXN
          </span>
        </div>

        <div class="pedido-footer">
          <span>${items.length} producto${items.length > 1 ? 's' : ''}</span>
          <select class="select-estado" data-pedido-id="${escapeHTML(p.id)}">
            <option value="nuevo" ${estado === 'nuevo' ? 'selected' : ''}>Nuevo</option>
            <option value="preparando" ${estado === 'preparando' ? 'selected' : ''}>Preparando</option>
            <option value="enviado" ${estado === 'enviado' ? 'selected' : ''}>Enviado</option>
          </select>
        </div>
      </div>`;
  }).join('');

  contenedor.querySelectorAll('[data-pedido-id]').forEach(select => {
    select.addEventListener('change', () => {
      actualizarEstadoPedido(select.dataset.pedidoId, select.value);
    });
  });
}

function actualizarEstadoPedido(id, nuevoEstado) {
  const estadosPermitidos = ['nuevo', 'preparando', 'enviado'];

  if (!estadosPermitidos.includes(nuevoEstado)) return;

  const pedidos = obtenerPedidos();
  const pedido = pedidos.find(p => String(p.id) === String(id));

  if (pedido) {
    pedido.estado = nuevoEstado;

    localStorage.setItem('artesano_pedidos', JSON.stringify(pedidos));
    renderPedidos();
    showToast('Estado actualizado');
  }
}

// ── MODAL PRODUCTO ──
let editandoId = null;

function abrirModal(id = null) {
  editandoId = id;

  const titulo = document.getElementById('modal-titulo');
  const toast = document.getElementById('toast-modal');

  if (!titulo || !toast) return;

  titulo.textContent = id ? 'Editar producto' : 'Agregar producto';
  toast.style.display = 'none';

  limpiarImagen();

  if (id !== null) {
    const productos = leerLista('artesano_productos');
    const producto = productos.find(p => String(p.id) === String(id));

    if (producto) {
      document.getElementById('m-id').value = producto.id;
      document.getElementById('m-nombre').value = producto.nombre || '';
      document.getElementById('m-descripcion').value = producto.descripcion || '';
      document.getElementById('m-precio').value = producto.precio ?? '';
      document.getElementById('m-categoria').value = producto.categoria || '';
      document.getElementById('m-stock').value = producto.stock ?? '';
      document.getElementById('m-imagen-url').value = producto.imagen_url || '';

      const imagenSegura = safeImageUrl(producto.imagen_url);

      if (imagenSegura) {
        document.getElementById('preview-img').src = imagenSegura;
        document.getElementById('preview-img').style.display = 'block';
        document.getElementById('preview-placeholder').style.display = 'none';
        document.getElementById('upload-status').textContent = 'Imagen actual';
      }
    }
  } else {
    ['m-id', 'm-nombre', 'm-descripcion', 'm-precio'].forEach(idCampo => {
      document.getElementById(idCampo).value = '';
    });

    document.getElementById('m-categoria').value = '';
    document.getElementById('m-stock').value = '';
    document.getElementById('m-imagen-url').value = '';
  }

  document.getElementById('modal-overlay').classList.add('open');
}

function cerrarModal() {
  const modal = document.getElementById('modal-overlay');

  if (modal) modal.classList.remove('open');

  editandoId = null;
}

// ── PREVISUALIZAR IMAGEN ──
function previsualizarImagen(input) {
  if (!input.files || !input.files[0]) return;

  const file = input.files[0];

  if (!file.type.startsWith('image/')) {
    toastInline('toast-modal', 'Selecciona un archivo de imagen válido.', false);
    input.value = '';
    return;
  }

  const reader = new FileReader();

  reader.onload = e => {
    if (typeof e.target.result !== 'string' ||
        !e.target.result.startsWith('data:image/')) {
      return;
    }

    document.getElementById('preview-img').src = e.target.result;
    document.getElementById('preview-img').style.display = 'block';
    document.getElementById('preview-placeholder').style.display = 'none';
    document.getElementById('upload-status').textContent = file.name;
  };

  reader.readAsDataURL(file);
}

function limpiarImagen() {
  const archivo = document.getElementById('m-imagen-file');
  const url = document.getElementById('m-imagen-url');
  const imagen = document.getElementById('preview-img');
  const placeholder = document.getElementById('preview-placeholder');
  const estado = document.getElementById('upload-status');

  if (archivo) archivo.value = '';
  if (url) url.value = '';

  if (imagen) {
    imagen.removeAttribute('src');
    imagen.style.display = 'none';
  }

  if (placeholder) placeholder.style.display = 'flex';
  if (estado) estado.textContent = '';
}

// ── SUBIR IMAGEN ──
async function subirImagen(file) {
  const formData = new FormData();
  formData.append('imagen', file);

  const res = await fetch(`${API}/upload/productos`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: formData
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Error al subir imagen');
  }

  const urlSegura = safeImageUrl(data.url);

  if (!urlSegura) {
    throw new Error('El servidor devolvió una URL de imagen no válida.');
  }

  return urlSegura;
}

// ── GUARDAR PRODUCTO ──
async function guardarProducto() {
  const id = document.getElementById('m-id').value;
  const nombre = document.getElementById('m-nombre').value.trim();
  const descripcion = document.getElementById('m-descripcion').value.trim();
  const precio = parseFloat(document.getElementById('m-precio').value);
  const categoria = document.getElementById('m-categoria').value;
  const stock = document.getElementById('m-stock').value;
  const fileInput = document.getElementById('m-imagen-file');
  const btnGuardar = document.getElementById('btn-guardar-producto');

  if (!nombre || !descripcion || !Number.isFinite(precio) ||
      precio <= 0 || !categoria) {
    toastInline('toast-modal', 'Completa los campos obligatorios.', false);
    return;
  }

  btnGuardar.disabled = true;
  btnGuardar.textContent = 'Guardando...';

  try {
    let imagen_url = document.getElementById('m-imagen-url').value || null;

    if (fileInput.files && fileInput.files[0]) {
      document.getElementById('upload-status').textContent = 'Subiendo imagen...';
      imagen_url = await subirImagen(fileInput.files[0]);
      document.getElementById('upload-status').textContent = 'Imagen subida';
    } else if (imagen_url && !safeImageUrl(imagen_url)) {
      toastInline('toast-modal', 'La URL de la imagen no es válida.', false);
      return;
    }

    const body = {
      nombre,
      descripcion,
      precio,
      categoria,
      stock: stock || null,
      imagen_url
    };

    const url = id
      ? `${API}/productos/${encodeURIComponent(id)}`
      : `${API}/productos`;

    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(body)
    });

    const data = await res.json();

    if (!res.ok) {
      toastInline('toast-modal', data.error || 'Error al guardar.', false);
      return;
    }

    // Sincronizar localStorage
    let productos = leerLista('artesano_productos');
    const prodId = data.id_producto || id;

    if (id) {
      productos = productos.map(p =>
        String(p.id) === String(id)
          ? { ...p, ...body, id: prodId }
          : p
      );
    } else {
      productos.push({
        id: prodId,
        ...body,
        fecha: new Date().toLocaleDateString('es-MX')
      });
    }

    localStorage.setItem('artesano_productos', JSON.stringify(productos));

    cerrarModal();
    renderTablaProductos();
    renderTablaResumen();
    showToast(id ? 'Producto actualizado' : 'Producto agregado');
  } catch (error) {
    toastInline('toast-modal', error.message || 'Error de conexión.', false);
  } finally {
    btnGuardar.disabled = false;
    btnGuardar.textContent = 'Guardar producto';
  }
}

function editarProducto(id) {
  abrirModal(id);
}

function eliminarProducto(id) {
  if (!confirm('¿Eliminar este producto?')) return;

  let productos = leerLista('artesano_productos');

  productos = productos.filter(p => String(p.id) !== String(id));

  localStorage.setItem('artesano_productos', JSON.stringify(productos));

  renderTablaProductos();
  renderTablaResumen();
  showToast('Producto eliminado', false);
}

// ── PERFIL ARTESANO ──
function guardarPerfilArtesano() {
  if (!usuario || usuario.rol !== 'artesano') return;

  const actualizado = {
    ...usuario,
    nombre: document.getElementById('pa-nombre').value.trim(),
    descripcion_artesano: document.getElementById('pa-descripcion').value.trim(),
    estado_artesano: document.getElementById('pa-estado').value,
    telefono: document.getElementById('pa-tel').value.trim(),
    especialidades: document.getElementById('pa-especialidades').value.trim()
  };

  localStorage.setItem('usuario', JSON.stringify(actualizado));
  Object.assign(usuario, actualizado);

  toastInline('toast-perfil', 'Perfil guardado correctamente.', true);
  showToast('Perfil artesano actualizado');
}

// ── CERRAR MODAL AL HACER CLICK FUERA ──
const modalOverlay = document.getElementById('modal-overlay');

if (modalOverlay) {
  modalOverlay.addEventListener('click', e => {
    if (e.target === modalOverlay) cerrarModal();
  });
}
