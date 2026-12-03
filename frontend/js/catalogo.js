const iconosCategoria = { Textiles: 'textiles', Cerámica: 'pottery', Joyería: 'jewelry', Mezcal: 'mezcal', Alimentos: 'food', Madera: 'wood' };
    const iconoCategoriaDefault = 'art';
    let todosLosProductos = [];
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    let tipoCambio = null;

    // ── API Tipo de cambio ──
    async function cargarTipoCambio() {
      try {
        const res  = await fetch('https://open.er-api.com/v6/latest/MXN');
        const data = await res.json();
        if (data.result === 'success') {
          tipoCambio = data.rates.USD;
        }
      } catch(e) { console.log('No se pudo cargar tipo de cambio'); }
    }

    function mxnAusd(precio) {
      if (!tipoCambio) return '';
      return ' (~$' + (precio * tipoCambio).toFixed(2) + ' USD)';
    }

    // ── NAV DINÁMICO ──
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    const navSesion = document.getElementById('nav-sesion');
    const navChip = document.getElementById('nav-usuario-chip');
    const nombreUsuario = document.getElementById('nombre-usuario');

    if (usuario) {
      const inicial = usuario.nombre.charAt(0).toUpperCase();
      const primerNombre = usuario.nombre.split(' ')[0];
      nombreUsuario.textContent = primerNombre;

      // Chip con avatar que lleva a /cuenta
      navChip.innerHTML = `
        <a href="cuenta.html" class="nav-usuario-chip" title="Mi cuenta">
          <div class="avatar">${inicial}</div>
          <span class="nombre">${primerNombre}</span>
        </a>`;

      // Botón cerrar sesión
      navSesion.innerHTML = `<button class="nav-btn-cerrar" onclick="cerrarSesion()">Cerrar sesión</button>`;
    } else {
      nombreUsuario.textContent = 'Visitante';
      navSesion.innerHTML = `<a href="auth.html" class="nav-btn-login">Iniciar sesión</a>`;
    }

    function cerrarSesion() {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '../index.html';
    }

    // Cargar categorías
    async function cargarCategorias() {
      try {
        const res = await fetch('/api/categorias');
        const categorias = await res.json();
        const lista = document.getElementById('lista-categorias');
        lista.innerHTML = categorias.map(c => `
          <div class="categoria-item">
            <input type="checkbox" id="cat-${c.id_categoria}" value="${c.nombre}" onchange="filtrar()">
            <label for="cat-${c.id_categoria}">${c.nombre}</label>
          </div>
        `).join('');
      } catch(e) {
        console.error('Error cargando categorías');
      }
    }

    // Cargar productos
    async function cargarProductos() {
      const grid = document.getElementById('productosGrid');
      try {
        const res = await fetch('/api/productos');
        todosLosProductos = await res.json();
        renderProductos(todosLosProductos);
      } catch(e) {
        grid.innerHTML = '<div class="loading">No se pudo conectar con la API.</div>';
      }
    }

    function renderProductos(productos) {
      const grid = document.getElementById('productosGrid');
      const count = document.getElementById('productos-count');
      count.textContent = `${productos.length} productos`;

      if (productos.length === 0) {
        grid.innerHTML = '<div class="sin-resultados">No se encontraron productos.</div>';
        return;
      }

      grid.innerHTML = productos.map((p, i) => {
        const iconoProducto = uiIcon(iconosCategoria[p.categoria] || iconoCategoriaDefault);
        const imagenHtml = p.imagen_url
          ? `<img src="frontend/**/*.html${p.imagen_url}" alt="${p.nombre}" style="width:100%;height:100%;object-fit:cover;" data-fallback='${iconoProducto}' onerror="this.parentElement.innerHTML=this.dataset.fallback" />`
          : iconoProducto;
        return `
        <div class="producto-card" onclick="window.location.href='producto_detalle.html?id=${p.id_producto}'" style="cursor:pointer;">
          <div class="producto-img" style="padding:0;overflow:hidden;">
            ${imagenHtml}
            ${p.categoria ? `<span class="producto-categoria">${p.categoria}</span>` : ''}
          </div>
          <div class="producto-info">
            <h3>${p.nombre}</h3>
            <p>${p.descripcion}</p>
            <div class="producto-footer">
              <span class="producto-precio">$${Number(p.precio).toLocaleString('es-MX')}<span style="font-size:0.75rem;color:var(--text-light);font-weight:400;">${mxnAusd(p.precio)}</span></span>
              <button class="btn-agregar" onclick="event.stopPropagation(); agregarAlCarrito(${p.id_producto}, '${p.nombre}', ${p.precio}, '${p.categoria || ''}')">+ Agregar</button>
            </div>
          </div>
        </div>`}).join('');
    }

    function filtrar() {
      const busqueda = document.getElementById('buscador').value.toLowerCase();
      const checkboxes = document.querySelectorAll('#lista-categorias input:checked');
      const categoriasActivas = Array.from(checkboxes).map(c => c.value);

      let filtrados = todosLosProductos;
      if (categoriasActivas.length > 0) filtrados = filtrados.filter(p => categoriasActivas.includes(p.categoria));
      if (busqueda) filtrados = filtrados.filter(p => p.nombre.toLowerCase().includes(busqueda) || p.descripcion.toLowerCase().includes(busqueda));

      renderProductos(filtrados);
    }

    function limpiarFiltros() {
      document.querySelectorAll('#lista-categorias input').forEach(c => c.checked = false);
      document.getElementById('buscador').value = '';
      renderProductos(todosLosProductos);
    }

    // CARRITO
    function agregarAlCarrito(id, nombre, precio, categoria) {
      const existe = carrito.find(i => i.id === id);
      if (existe) { existe.cantidad++; }
      else { carrito.push({ id, nombre, precio, categoria, cantidad: 1 }); }
      guardarCarrito();
      renderCarrito();
      toggleCarrito();
    }

    function cambiarCantidad(id, delta) {
      const item = carrito.find(i => i.id === id);
      if (item) {
        item.cantidad += delta;
        if (item.cantidad <= 0) carrito = carrito.filter(i => i.id !== id);
      }
      guardarCarrito();
      renderCarrito();
    }

    function guardarCarrito() {
      localStorage.setItem('carrito', JSON.stringify(carrito));
      document.getElementById('carrito-count').textContent = carrito.reduce((a, i) => a + i.cantidad, 0);
    }

    function renderCarrito() {
      const container = document.getElementById('carritoItems');
      if (carrito.length === 0) {
        container.innerHTML = `<div class="carrito-vacio"><span class="emoji">${uiIcon('cart')}</span>Tu carrito está vacío</div>`;
        document.getElementById('carrito-total').textContent = '$0';
        return;
      }
      container.innerHTML = carrito.map(item => `
        <div class="carrito-item">
          <div class="carrito-item-emoji">${uiIcon(iconosCategoria[item.categoria] || iconoCategoriaDefault)}</div>
          <div class="carrito-item-info">
            <h4>${item.nombre}</h4>
            <p>$${Number(item.precio).toLocaleString('es-MX')}</p>
          </div>
          <div class="carrito-item-qty">
            <button class="qty-btn" onclick="cambiarCantidad(${item.id}, -1)">−</button>
            <span>${item.cantidad}</span>
            <button class="qty-btn" onclick="cambiarCantidad(${item.id}, 1)">+</button>
          </div>
        </div>
      `).join('');
      const total = carrito.reduce((a, i) => a + (i.precio * i.cantidad), 0);
      document.getElementById('carrito-total').textContent = `$${total.toLocaleString('es-MX')}`;
    }

    function toggleCarrito() {
      document.getElementById('carritoPanel').classList.toggle('open');
      document.getElementById('carritoOverlay').classList.toggle('open');
    }

    function checkout() {
      if (!usuario) {
        alert('Debes iniciar sesión para continuar');
        window.location.href = 'auth.html';
        return;
      }
      if (carrito.length === 0) { alert('Tu carrito está vacío'); return; }
      window.location.href = 'carrito.html';
    }

    guardarCarrito();
    renderCarrito();
    cargarCategorias();
    cargarProductos();
    cargarTipoCambio();
  
