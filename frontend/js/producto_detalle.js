const API    = '/api';
    const iconosCategoria = { Textiles:'textiles', Cerámica:'pottery', Joyería:'jewelry', Mezcal:'mezcal', Alimentos:'food', Madera:'wood' };
    const iconoCategoriaDefault = 'art';
    let tipoCambio = null;

    // ── API Tipo de cambio ──
    async function cargarTipoCambio() {
      try {
        const res  = await fetch('https://open.er-api.com/v6/latest/MXN');
        const data = await res.json();
        if (data.result === 'success') {
          tipoCambio = data.rates.USD;
          // Actualizar precio en USD si ya se cargó el producto
          const el = document.getElementById('precio-usd');
          if (el && productoActual) {
            el.textContent = '~$' + (productoActual.precio * tipoCambio).toFixed(2) + ' USD';
          }
        }
      } catch(e) {}
    }

    // ── NAV ──
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    const navSesion = document.getElementById('nav-sesion');
    const navChip   = document.getElementById('nav-usuario-chip');
    const carrito   = JSON.parse(localStorage.getItem('carrito')) || [];
    document.getElementById('carrito-count').textContent = carrito.reduce((a,i) => a + i.cantidad, 0);

    if (usuario) {
      const inicial = usuario.nombre.charAt(0).toUpperCase();
      const primerNombre = usuario.nombre.split(' ')[0];
      navChip.innerHTML = `
        <a href="cuenta.html" class="nav-usuario-chip">
          <div class="avatar">${inicial}</div>
          <span class="nombre">${primerNombre}</span>
        </a>`;
      navSesion.innerHTML = `<button class="nav-btn-cerrar" onclick="cerrarSesion()">Cerrar sesión</button>`;
    } else {
      navSesion.innerHTML = `<a href="auth.html" class="nav-btn-login">Iniciar sesión</a>`;
    }

    function cerrarSesion() {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '../index.html';
    }

    function showToast(msg, ok = true) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.style.background = ok ? 'var(--verde)' : 'var(--terracota)';
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 2500);
    }

    function formatMXN(n) {
      return '$' + Number(n).toLocaleString('es-MX');
    }

    // ── Obtener ID del producto desde la URL ──
    const params     = new URLSearchParams(window.location.search);
    const productoId = params.get('id');

    if (!productoId) {
      window.location.href = 'catalogo.html';
    }

    let cantidad = 1;
    let productoActual = null;

    // ── Cargar producto ──
    async function cargarProducto() {
      try {
        const res  = await fetch(`${API}/productos/${productoId}`);
        const prod = await res.json();
        if (!res.ok || !prod) throw new Error();
        productoActual = prod;
        renderProducto(prod);
        cargarRelacionados(prod.categoria, prod.id_producto);
      } catch(e) {
        document.getElementById('contenido').innerHTML = `
          <div class="loading">
            <div style="font-size:2.5rem;margin-bottom:1rem;">${uiIcon('search')}</div>
            <p>No se encontró el producto.</p>
            <a href="catalogo.html" style="color:var(--terracota);font-weight:600;">← Volver al catálogo</a>
          </div>`;
      }
    }

    function renderProducto(p) {
      document.title = `${p.nombre} — ArtesanosMX`;
      document.getElementById('breadcrumb-nombre').textContent = p.nombre;

      const iconoProducto = uiIcon(iconosCategoria[p.categoria] || iconoCategoriaDefault);
      const imagenHtml = p.imagen_url
        ? `<img src="${API.replace('/api','')}${p.imagen_url}" alt="${p.nombre}" data-fallback='${iconoProducto}' onerror="this.parentElement.innerHTML=this.dataset.fallback" />`
        : iconoProducto;

      document.getElementById('contenido').innerHTML = `
        <div class="producto-grid">

          <!-- GALERÍA -->
          <div class="galeria">
            <div class="imagen-principal">${imagenHtml}</div>
          </div>

          <!-- INFO -->
          <div class="producto-info">
            ${p.categoria ? `<span class="cat-tag">${p.categoria}</span>` : ''}
            <h1 class="producto-nombre">${p.nombre}</h1>
            <div class="producto-precio">${formatMXN(p.precio)} <span style="font-size:0.9rem;color:var(--text-light);font-weight:400;">MXN</span> <span id="precio-usd" style="font-size:0.85rem;color:var(--text-light);font-weight:400;">${tipoCambio ? '~$'+(p.precio*tipoCambio).toFixed(2)+' USD' : ''}</span></div>
            <p class="producto-descripcion">${p.descripcion}</p>

            <!-- Cantidad -->
            <div>
              <div class="cantidad-label">Cantidad</div>
              <div class="cantidad-control">
                <button class="qty-btn" onclick="cambiarCantidad(-1)">−</button>
                <div class="qty-num" id="qty-display">1</div>
                <button class="qty-btn" onclick="cambiarCantidad(1)">+</button>
              </div>
            </div>

            <!-- Botones -->
            <div class="btns-accion">
              <button class="btn-agregar-grande" onclick="agregarAlCarrito()">${uiIcon('cart')} Agregar al carrito</button>
              <button class="btn-carrito-grande" onclick="comprarAhora()">Comprar ahora</button>
            </div>

            <!-- Artesano -->
            ${p.artesano_nombre ? `
            <div class="artesano-chip">
              <div class="artesano-avatar">
                ${p.artesano_foto ? `<img src="${API.replace('/api','')}${p.artesano_foto}" alt="${p.artesano_nombre}" onerror="this.outerHTML='${p.artesano_nombre.charAt(0).toUpperCase()}'" />` : p.artesano_nombre.charAt(0).toUpperCase()}
              </div>
              <div class="artesano-chip-info">
                <strong>${p.artesano_nombre}</strong>
                <span>${p.artesano_region || 'Oaxaca, México'}</span>
                <a href="artesanos.html">Ver perfil del artesano →</a>
              </div>
            </div>` : ''}

            <!-- Detalles -->
            <div class="detalles-card">
              <h4>Detalles del producto</h4>
              <div class="detalles-grid">
                <div class="detalle-item"><span>Categoría</span>${p.categoria || '—'}</div>
                <div class="detalle-item"><span>Disponibilidad</span>${p.stock > 0 ? `${p.stock} en stock` : (p.stock === null ? 'Disponible' : 'Agotado')}</div>
                <div class="detalle-item"><span>Origen</span>${p.artesano_region || 'México'}</div>
                <div class="detalle-item"><span>ID de producto</span>#${p.id_producto}</div>
              </div>
            </div>

            <!-- Garantías -->
            <div class="garantias">
              <div class="garantia">${uiIcon('check')} Comercio justo — el artesano recibe el 100%</div>
              <div class="garantia">${uiIcon('rotate')} Devoluciones en 30 días</div>
              <div class="garantia">${uiIcon('package')} Empaque artesanal y sustentable</div>
              <div class="garantia">${uiIcon('lock')} Pago seguro con cifrado SSL</div>
            </div>
          </div>
        </div>

        <!-- RELACIONADOS -->
        <div class="relacionados-section">
          <h2 class="relacionados-titulo">Productos relacionados</h2>
          <div class="relacionados-grid" id="relacionados-grid">
            <div class="loading" style="grid-column:1/-1;">Cargando...</div>
          </div>
        </div>`;
    }

    // ── Cantidad ──
    function cambiarCantidad(delta) {
      cantidad = Math.max(1, Math.min(99, cantidad + delta));
      document.getElementById('qty-display').textContent = cantidad;
    }

    // ── Carrito ──
    function agregarAlCarrito() {
      if (!productoActual) return;
      let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
      const existe = carrito.find(i => i.id === productoActual.id_producto);
      if (existe) {
        existe.cantidad += cantidad;
      } else {
        carrito.push({
          id:        productoActual.id_producto,
          nombre:    productoActual.nombre,
          precio:    productoActual.precio,
          categoria: productoActual.categoria,
          imagen_url: productoActual.imagen_url || null,
          cantidad,
        });
      }
      localStorage.setItem('carrito', JSON.stringify(carrito));
      document.getElementById('carrito-count').textContent = carrito.reduce((a,i) => a + i.cantidad, 0);
      showToast(`${productoActual.nombre} agregado al carrito`);
    }

    function comprarAhora() {
      agregarAlCarrito();
      setTimeout(() => window.location.href = 'carrito.html', 600);
    }

    // ── Relacionados ──
    async function cargarRelacionados(categoria, idActual) {
      try {
        const res      = await fetch(`${API}/productos`);
        const todos    = await res.json();
        const filtrados = todos
          .filter(p => p.categoria === categoria && p.id_producto !== idActual)
          .slice(0, 4);

        const grid = document.getElementById('relacionados-grid');
        if (!grid) return;

        if (!filtrados.length) {
          grid.innerHTML = '<p style="color:var(--text-light);font-size:0.88rem;">No hay productos relacionados.</p>';
          return;
        }

        grid.innerHTML = filtrados.map(p => {
          const iconoProducto = uiIcon(iconosCategoria[p.categoria] || iconoCategoriaDefault);
          const img = p.imagen_url
            ? `<img src="${API.replace('/api','')}${p.imagen_url}" alt="${p.nombre}" style="width:100%;height:100%;object-fit:cover;" data-fallback='${iconoProducto}' onerror="this.parentElement.innerHTML=this.dataset.fallback" />`
            : iconoProducto;
          return `
            <a href="producto_detalle.html?id=${p.id_producto}" class="rel-card">
              <div class="rel-img">${img}</div>
              <div class="rel-info">
                <h4>${p.nombre}</h4>
                <p>${(p.descripcion||'').substring(0,60)}…</p>
                <div class="rel-precio">${formatMXN(p.precio)} MXN</div>
              </div>
            </a>`;
        }).join('');
      } catch(e) {}
    }

    cargarProducto();
    cargarTipoCambio();
  
