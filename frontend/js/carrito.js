// ── Cupones ──
    const CUPONES = {
      'OAXACA10':   { pct: 10, label: '10% de descuento aplicado' },
      'ARTESANO':   { pct: 15, label: '15% descuento especial' },
      'BIENVENIDO': { pct: 5,  label: '5% descuento de bienvenida' },
    };
    let cuponActivo = 0;

    const iconosCategoria = { Textiles:'textiles', Cerámica:'pottery', Joyería:'jewelry', Mezcal:'mezcal', Alimentos:'food', Madera:'wood' };
    const iconoCategoriaDefault = 'art';

    // ── Nav ──
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    const navSesion = document.getElementById('nav-sesion');
    const navChip   = document.getElementById('nav-usuario-chip');

    if (usuario) {
      const inicial     = usuario.nombre.charAt(0).toUpperCase();
      const primerNombre = usuario.nombre.split(' ')[0];
      navChip.innerHTML = `
        <a href="cuenta.html" class="nav-usuario-chip" title="Mi cuenta">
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

    // ── Toast ──
    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 2800);
    }

    function formatMXN(n) {
      return '$' + Math.round(n).toLocaleString('es-MX') + ' MXN';
    }

    // ── Render carrito desde localStorage ──
    function renderCarrito() {
      const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
      const lista   = document.getElementById('cart-list');
      const empty   = document.getElementById('empty-cart');
      const actions = document.getElementById('bottom-actions');

      lista.innerHTML = carrito.map(item => `
        <div class="cart-item" data-id="${item.id}">
          <div class="item-img">${uiIcon(iconosCategoria[item.categoria] || iconoCategoriaDefault)}</div>
          <div class="item-info">
            <div class="item-nombre">${item.nombre}</div>
            <div class="item-artesano">ArtesanosMX</div>
            <span class="item-tag">${item.categoria || 'Artesanía'}</span>
          </div>
          <div class="item-right">
            <button class="btn-delete" onclick="eliminarItem(${item.id})" title="Eliminar">${uiIcon('close')}</button>
            <span class="item-precio">${formatMXN(item.precio * item.cantidad)}</span>
            <div class="qty-control">
              <button class="qty-btn" onclick="cambiarCantidad(${item.id}, -1)">−</button>
              <span class="qty-display">${item.cantidad}</span>
              <button class="qty-btn" onclick="cambiarCantidad(${item.id}, 1)">+</button>
            </div>
          </div>
        </div>
      `).join('');

      const hayItems = carrito.length > 0;
      empty.style.display   = hayItems ? 'none'  : 'block';
      actions.style.display = hayItems ? 'flex'  : 'none';
      lista.style.display   = hayItems ? 'flex'  : 'none';

      recalcular();
    }

    // ── Recalcular ──
    function recalcular() {
      const carrito  = JSON.parse(localStorage.getItem('carrito')) || [];
      const subtotal = carrito.reduce((a, i) => a + i.precio * i.cantidad, 0);
      const count    = carrito.reduce((a, i) => a + i.cantidad, 0);
      const descuento = Math.round(subtotal * cuponActivo / 100);
      const base      = subtotal - descuento;
      const iva       = Math.round(base * 0.16);
      const total     = base + iva;

      document.getElementById('subtotal-display').textContent  = formatMXN(subtotal);
      document.getElementById('descuento-display').textContent = '— ' + formatMXN(descuento);
      document.getElementById('iva-display').textContent       = formatMXN(iva);
      document.getElementById('total-display').textContent     = formatMXN(total);
      document.getElementById('total-items').textContent       = count;
      document.getElementById('badge-count').textContent       = carrito.length;
      document.getElementById('carrito-count').textContent     = count;

      const btn = document.getElementById('btn-checkout');
      btn.disabled = carrito.length === 0;
    }

    // ── Cambiar cantidad ──
    function cambiarCantidad(id, delta) {
      let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
      const item  = carrito.find(i => i.id === id);
      if (!item) return;
      item.cantidad = Math.max(1, Math.min(99, item.cantidad + delta));
      localStorage.setItem('carrito', JSON.stringify(carrito));
      renderCarrito();
    }

    // ── Eliminar item ──
    function eliminarItem(id) {
      let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
      const item  = carrito.find(i => i.id === id);
      const nombre = item ? item.nombre : 'Producto';

      // Animación
      const el = document.querySelector(`.cart-item[data-id="${id}"]`);
      if (el) {
        el.classList.add('removing');
        el.addEventListener('animationend', () => {
          carrito = carrito.filter(i => i.id !== id);
          localStorage.setItem('carrito', JSON.stringify(carrito));
          renderCarrito();
          showToast(`"${nombre}" eliminado del carrito`);
        }, { once: true });
      }
    }

    // ── Vaciar ──
    document.getElementById('btn-vaciar').addEventListener('click', () => {
      const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
      if (carrito.length === 0) return;
      if (!confirm('¿Vaciar tu carrito?')) return;
      localStorage.setItem('carrito', JSON.stringify([]));
      renderCarrito();
      showToast('Carrito vaciado');
    });

    // ── Cupón ──
    function aplicarCupon() {
      const codigo = document.getElementById('cupon-input').value.trim().toUpperCase();
      const msg    = document.getElementById('cupon-msg');

      if (!codigo) {
        msg.textContent = 'Ingresa un código de cupón.';
        msg.className = 'cupon-msg error';
        msg.style.display = 'block';
        return;
      }
      if (CUPONES[codigo]) {
        cuponActivo = CUPONES[codigo].pct;
        msg.textContent = CUPONES[codigo].label;
        msg.className = 'cupon-msg ok';
        msg.style.display = 'block';
        recalcular();
        showToast(CUPONES[codigo].label);
      } else {
        cuponActivo = 0;
        msg.textContent = 'Código no válido. Prueba: OAXACA10 o ARTESANO';
        msg.className = 'cupon-msg error';
        msg.style.display = 'block';
        recalcular();
      }
    }

    document.getElementById('cupon-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') aplicarCupon();
    });

    // ── Checkout ──
    function irAPago() {
      if (!usuario) {
        showToast('Inicia sesión para continuar');
        setTimeout(() => window.location.href = 'auth.html', 1200);
        return;
      }
      window.location.href = 'pago.html';
    }

    // ── Init ──
    renderCarrito();
  
