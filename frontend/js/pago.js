const iconosCategoria = { Textiles:'textiles', Cerámica:'pottery', Joyería:'jewelry', Mezcal:'mezcal', Alimentos:'food', Madera:'wood' };
    const iconoCategoriaDefault = 'art';
    let costoEnvio = 99;
    let descuentoGuardado = 0;

    // ── NAV ──
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    const navSesion = document.getElementById('nav-sesion');
    const navChip   = document.getElementById('nav-usuario-chip');

    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    document.getElementById('carrito-count').textContent = carrito.reduce((a, i) => a + i.cantidad, 0);

    if (usuario) {
      const inicial      = usuario.nombre.charAt(0).toUpperCase();
      const primerNombre = usuario.nombre.split(' ')[0];
      navChip.innerHTML  = `
        <a href="cuenta.html" class="nav-usuario-chip" title="Mi cuenta">
          <div class="avatar">${inicial}</div>
          <span class="nombre">${primerNombre}</span>
        </a>`;
      navSesion.innerHTML = `<button class="nav-btn-cerrar" onclick="cerrarSesion()">Cerrar sesión</button>`;

      // Prellenar email si hay sesión
      const emailInput = document.getElementById('f-email');
      if (emailInput && usuario.email) emailInput.value = usuario.email;

      // Prellenar nombre
      const partes = usuario.nombre.split(' ');
      if (partes[0]) document.getElementById('f-nombre').value = partes[0];
      if (partes[1]) document.getElementById('f-apellido').value = partes[1];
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

    // ── Render resumen desde localStorage ──
    function renderResumen() {
      const items   = document.getElementById('resumen-items');
      const carrito = JSON.parse(localStorage.getItem('carrito')) || [];

      if (carrito.length === 0) {
        items.innerHTML = '<p style="color:var(--text-light);font-size:0.85rem;">No hay productos en tu carrito.</p>';
        recalcular(0);
        return;
      }

      items.innerHTML = carrito.map(item => `
        <div class="resumen-item">
          <div class="resumen-item-img">${uiIcon(iconosCategoria[item.categoria] || iconoCategoriaDefault)}</div>
          <div class="resumen-item-info">
            <strong>${item.nombre}</strong>
            <span>×${item.cantidad}</span>
          </div>
          <span class="resumen-item-precio">${formatMXN(item.precio * item.cantidad)}</span>
        </div>
      `).join('');

      const subtotal = carrito.reduce((a, i) => a + i.precio * i.cantidad, 0);
      recalcular(subtotal);
    }

    function recalcular(subtotal) {
      const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
      const sub     = subtotal ?? carrito.reduce((a, i) => a + i.precio * i.cantidad, 0);
      const base    = sub - descuentoGuardado + costoEnvio;
      const iva     = Math.round(base * 0.16);
      const total   = base + iva;

      document.getElementById('r-subtotal').textContent  = formatMXN(sub);
      document.getElementById('r-envio').textContent     = formatMXN(costoEnvio);
      document.getElementById('r-descuento').textContent = '— ' + formatMXN(descuentoGuardado);
      document.getElementById('r-iva').textContent       = formatMXN(iva);
      document.getElementById('r-total').textContent     = formatMXN(total);
    }

    // ── Cambiar envío ──
    function actualizarEnvio(radio) {
      costoEnvio = parseInt(radio.value);
      recalcular();
    }

    // ── Mostrar/ocultar campos tarjeta ──
    function toggleTarjeta(radio) {
      const campos = document.getElementById('campos-tarjeta');
      campos.classList.toggle('visible', radio.value === 'tarjeta');
    }

    // ── Formatear número tarjeta ──
    function formatTarjeta(input) {
      let v = input.value.replace(/\D/g, '').substring(0, 16);
      input.value = v.replace(/(.{4})/g, '$1 ').trim();
    }

    // ── Formatear vencimiento ──
    function formatVenc(input) {
      let v = input.value.replace(/\D/g, '').substring(0, 4);
      if (v.length >= 2) v = v.substring(0,2) + '/' + v.substring(2);
      input.value = v;
    }

    // ── Validar y confirmar ──
    function confirmarPago() {
      const campos = [
        { id: 'f-nombre',    label: 'Nombre' },
        { id: 'f-apellido',  label: 'Apellido' },
        { id: 'f-email',     label: 'Correo electrónico' },
        { id: 'f-direccion', label: 'Dirección' },
        { id: 'f-cp',        label: 'Código Postal' },
        { id: 'f-ciudad',    label: 'Ciudad' },
        { id: 'f-estado',    label: 'Estado' },
      ];

      for (const c of campos) {
        if (!document.getElementById(c.id).value.trim()) {
          showToast(`El campo "${c.label}" es requerido`);
          document.getElementById(c.id).focus();
          return;
        }
      }

      const metodoPago = document.querySelector('input[name="pago"]:checked').value;
      if (metodoPago === 'tarjeta') {
        const tarjeta = document.getElementById('f-tarjeta').value.replace(/\s/g,'');
        if (tarjeta.length < 16) { showToast('Ingresa un número de tarjeta válido'); return; }
        if (!document.getElementById('f-nombre-tarjeta').value.trim()) { showToast('Ingresa el nombre en la tarjeta'); return; }
        if (!document.getElementById('f-venc').value.trim()) { showToast('Ingresa la fecha de vencimiento'); return; }
        if (!document.getElementById('f-cvv').value.trim()) { showToast('Ingresa el CVV'); return; }
      }

      // Guardar datos del pedido para confirmación
      const carritoActual = JSON.parse(localStorage.getItem('carrito')) || [];
      const subtotal = carritoActual.reduce((a, i) => a + i.precio * i.cantidad, 0);
      const envioSeleccionado = document.querySelector('input[name="envio"]:checked').value;

      sessionStorage.setItem('carrito_confirmado', JSON.stringify(carritoActual));
      sessionStorage.setItem('pedido_confirmado', JSON.stringify({
        nombre:    document.getElementById('f-nombre').value.trim(),
        apellido:  document.getElementById('f-apellido').value.trim(),
        email:     document.getElementById('f-email').value.trim(),
        direccion: document.getElementById('f-direccion').value.trim(),
        cp:        document.getElementById('f-cp').value.trim(),
        ciudad:    document.getElementById('f-ciudad').value.trim(),
        estado:    document.getElementById('f-estado').value,
        envio:     envioSeleccionado,
        subtotal,
        descuento: 0,
      }));

      // Limpiar carrito y redirigir a confirmación
      localStorage.removeItem('carrito');
      showToast('¡Pago procesado! Redirigiendo...');
      setTimeout(() => window.location.href = 'confirmacion.html', 1500);
    }

    // ── API Códigos Postales México ──
    let cpTimer = null;
    async function buscarCP(cp) {
      const status  = document.getElementById('cp-status');
      if (cp.length < 5) { status.textContent = ''; return; }
      status.textContent = 'Buscando...';
      clearTimeout(cpTimer);
      cpTimer = setTimeout(async () => {
        try {
          const res  = await fetch(`https://api.copomex.com/query/info_cp/${cp}?type=simplified&token=pruebas`);
          const data = await res.json();
          if (data.error) { status.textContent = 'CP no encontrado'; return; }
          const info = Array.isArray(data) ? data[0] : data;
          document.getElementById('f-ciudad').value = info.response?.municipio || info.municipio || '';
          const estado  = info.response?.estado || info.estado || '';
          const select  = document.getElementById('f-estado');
          // Intentar seleccionar el estado en el select
          for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].text.toLowerCase().includes(estado.toLowerCase())) {
              select.selectedIndex = i; break;
            }
          }
          status.textContent = `${info.response?.municipio || ''}, ${estado}`;
          status.style.color = 'var(--verde)';
        } catch(e) {
          status.textContent = 'No se pudo verificar el CP';
          status.style.color = 'var(--text-light)';
        }
      }, 600);
    }

    // ── API Tipo de cambio ──
    async function cargarTipoCambioEnvio() {
      try {
        const res  = await fetch('https://open.er-api.com/v6/latest/MXN');
        const data = await res.json();
        if (data.result === 'success') {
          const usd = data.rates.USD;
          // Mostrar equivalente en USD en el resumen
          const totalEl = document.getElementById('r-total');
          if (totalEl) {
            const mxn = totalEl.textContent.replace(/[^0-9.]/g,'');
            if (mxn) {
              const usdEquiv = (parseFloat(mxn) * usd).toFixed(2);
              totalEl.title = `~$${usdEquiv} USD`;
            }
          }
        }
      } catch(e) {}
    }

    // ── Init ──
    renderResumen();
    cargarTipoCambioEnvio();
  
