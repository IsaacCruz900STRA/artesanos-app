const iconosCategoria = { Textiles:'textiles', Cerámica:'pottery', Joyería:'jewelry', Mezcal:'mezcal', Alimentos:'food', Madera:'wood' };
    const iconoCategoriaDefault = 'art';

    // ── NAV ──
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    document.getElementById('carrito-count').textContent = 0; // carrito ya fue limpiado

    const navSesion = document.getElementById('nav-sesion');
    const navChip   = document.getElementById('nav-usuario-chip');

    if (usuario) {
      const inicial = usuario.nombre.charAt(0).toUpperCase();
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

    function formatMXN(n) {
      return '$' + Math.round(n).toLocaleString('es-MX') + ' MXN';
    }

    // ── Número de pedido aleatorio ──
    const numPedido = 'AMX-' + Math.floor(100000 + Math.random() * 900000);
    document.getElementById('num-pedido').textContent = '#' + numPedido;

    // ── Fecha actual y estimada ──
    const hoy = new Date();
    const opcFecha = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('fecha-pedido').textContent =
      hoy.toLocaleDateString('es-MX', opcFecha);

    // Fecha estimada +7 días hábiles
    const fechaEntrega = new Date(hoy);
    fechaEntrega.setDate(fechaEntrega.getDate() + 7);
    document.getElementById('d-fecha').textContent =
      fechaEntrega.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
    document.getElementById('d-fecha-entrega').textContent =
      'Estimado el ' + fechaEntrega.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });

    // ── Recuperar datos del pedido desde sessionStorage ──
    const pedido = JSON.parse(sessionStorage.getItem('pedido_confirmado')) || null;
    const carritoGuardado = JSON.parse(sessionStorage.getItem('carrito_confirmado')) || [];

    if (pedido) {
      document.getElementById('d-nombre').textContent    = (pedido.nombre + ' ' + pedido.apellido).trim() || '—';
      document.getElementById('d-email').textContent     = pedido.email || '—';
      document.getElementById('d-direccion').textContent = pedido.direccion || '—';
      document.getElementById('d-ciudad').textContent    = [pedido.ciudad, pedido.estado].filter(Boolean).join(', ') || '—';
      document.getElementById('d-cp').textContent        = pedido.cp || '—';

      const metodos = { '99': 'Envío Estándar', '199': 'Envío Express', '0': 'Envío Gratis' };
      const tiempos = { '99': '5–7 días hábiles', '199': '2–3 días hábiles', '0': '7–10 días' };
      const envioVal = pedido.envio || '99';
      document.getElementById('d-metodo-envio').textContent = metodos[envioVal] || 'Envío Estándar';
      document.getElementById('d-tiempo').textContent       = tiempos[envioVal] || '5–7 días hábiles';

      // Resumen financiero
      const subtotal  = pedido.subtotal || 0;
      const envio     = parseInt(envioVal);
      const descuento = pedido.descuento || 0;
      const base      = subtotal - descuento + envio;
      const iva       = Math.round(base * 0.16);
      const total     = base + iva;

      document.getElementById('r-subtotal').textContent  = formatMXN(subtotal);
      document.getElementById('r-envio').textContent     = formatMXN(envio);
      document.getElementById('r-descuento').textContent = '— ' + formatMXN(descuento);
      document.getElementById('r-iva').textContent       = formatMXN(iva);
      document.getElementById('r-total').textContent     = formatMXN(total);
    } else {
      // Si no hay datos guardados (acceso directo), mostrar fallback
      ['r-subtotal','r-envio','r-descuento','r-iva','r-total'].forEach(id => {
        document.getElementById(id).textContent = '—';
      });
      if (usuario) {
        document.getElementById('d-nombre').textContent = usuario.nombre;
        document.getElementById('d-email').textContent  = usuario.email;
      }
    }

    // ── Productos ──
    const lista = document.getElementById('productos-confirmacion');
    if (carritoGuardado.length > 0) {
      lista.innerHTML = carritoGuardado.map(item => `
        <div class="prod-item">
          <div class="prod-emoji">${uiIcon(iconosCategoria[item.categoria] || iconoCategoriaDefault)}</div>
          <div class="prod-info">
            <strong>${item.nombre}</strong>
            <span>${item.categoria || 'Artesanía'} · ×${item.cantidad}</span>
          </div>
          <span class="prod-precio">${formatMXN(item.precio * item.cantidad)}</span>
        </div>
      `).join('');
    } else {
      lista.innerHTML = '<p style="color:var(--text-light);font-size:0.85rem;">No se encontraron productos del pedido.</p>';
    }
  
