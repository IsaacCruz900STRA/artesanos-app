const usuario   = JSON.parse(localStorage.getItem('usuario'));
    const navSesion = document.getElementById('nav-sesion');
    const navChip   = document.getElementById('nav-usuario-chip');
    const container = document.getElementById('page-container');
    const iconosCategoria = { Textiles:'textiles', Cerámica:'pottery', Joyería:'jewelry', Mezcal:'mezcal', Alimentos:'food', Madera:'wood' };
    const iconoCategoriaDefault = 'art';
    const badges = {
      'entregado':  ['badge-entregado',  'Entregado'],
      'en-camino':  ['badge-en-camino',  'En camino'],
      'procesando': ['badge-procesando', 'Procesando'],
      'cancelado':  ['badge-cancelado',  'Cancelado'],
    };

    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    document.getElementById('carrito-count').textContent = carrito.reduce((a,i) => a + i.cantidad, 0);

    function showToast(msg, ok = true) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.style.background = ok ? 'var(--verde)' : 'var(--terracota)';
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 2800);
    }

    function cerrarSesion() {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '../index.html';
    }

    if (!usuario) {
      navSesion.innerHTML = `<a href="auth.html" class="nav-btn-login">Iniciar sesión</a>`;
      container.innerHTML = `
        <div class="no-sesion">
          <span class="emoji">${uiIcon('lock')}</span>
          <h2>Inicia sesión para ver tu cuenta</h2>
          <p>Necesitas una cuenta para acceder a esta sección.</p>
          <a href="auth.html" class="btn-catalogo">Iniciar sesión</a>
        </div>`;
    } else {

      const inicial      = usuario.nombre.charAt(0).toUpperCase();
      const primerNombre = usuario.nombre.split(' ')[0];

      navChip.innerHTML = `
        <span class="nav-usuario-chip">
          <div class="avatar">${inicial}</div>
          <span class="nombre">${primerNombre}</span>
        </span>`;
      navSesion.innerHTML = `<button class="nav-btn-cerrar" onclick="cerrarSesion()">Cerrar sesión</button>`;

      // Absorber pedido reciente si viene de confirmacion.html
      const pedidosHistorial = JSON.parse(localStorage.getItem('pedidos_historial')) || [];
      const pedidoReciente   = JSON.parse(sessionStorage.getItem('pedido_confirmado'));
      const carritoReciente  = JSON.parse(sessionStorage.getItem('carrito_confirmado'));
      if (pedidoReciente && carritoReciente) {
        pedidosHistorial.unshift({
          id:    'AMX-' + Math.floor(100000 + Math.random() * 900000),
          fecha: new Date().toLocaleDateString('es-MX', { year:'numeric', month:'long', day:'numeric' }),
          estado: 'procesando',
          items:  carritoReciente,
          total:  carritoReciente.reduce((a,i) => a + i.precio * i.cantidad, 0),
          envio:  parseInt(pedidoReciente.envio || 99),
        });
        localStorage.setItem('pedidos_historial', JSON.stringify(pedidosHistorial));
        sessionStorage.removeItem('pedido_confirmado');
        sessionStorage.removeItem('carrito_confirmado');
      }

      const fechaRegistro = usuario.fecha_registro
        ? new Date(usuario.fecha_registro).toLocaleDateString('es-MX', { year:'numeric', month:'long', day:'numeric' })
        : 'No disponible';

      // ── Render pedidos ──
      const renderPedidos = () => pedidosHistorial.length === 0
        ? `<div class="pedidos-vacio">
             <span class="emoji">${uiIcon('inbox')}</span>
             <h3>Aún no tienes pedidos</h3>
             <p>Explora el catálogo y haz tu primera compra.</p>
             <a href="catalogo.html" class="btn-catalogo">Ir al catálogo</a>
           </div>`
        : pedidosHistorial.map(p => {
            const [cls, lbl] = badges[p.estado] || badges['procesando'];
            const iva   = Math.round((p.total + p.envio) * 0.16);
            const total = p.total + p.envio + iva;
            return `
              <div class="pedido-card">
                <div class="pedido-header">
                  <div>
                    <div class="pedido-num">#${p.id}</div>
                    <div class="pedido-fecha">${p.fecha}</div>
                  </div>
                  <span class="pedido-badge ${cls}">${lbl}</span>
                </div>
                <div class="pedido-body">
                  <div class="pedido-emojis">
                    ${p.items.slice(0,4).map(i => `<div class="pedido-emoji-item">${uiIcon(iconosCategoria[i.categoria] || iconoCategoriaDefault)}</div>`).join('')}
                    ${p.items.length > 4 ? `<div class="pedido-emoji-item" style="font-size:0.72rem;color:var(--text-light);">+${p.items.length-4}</div>` : ''}
                  </div>
                  <div class="pedido-info">
                    <strong>${p.items.length} producto${p.items.length > 1 ? 's' : ''}</strong>
                    <p>${p.items.map(i => i.nombre).join(', ')}</p>
                  </div>
                  <span class="pedido-total">$${Math.round(total).toLocaleString('es-MX')} MXN</span>
                </div>
                <div class="pedido-footer">
                  <span>Envío $${p.envio} MXN · IVA incluido</span>
                  <button class="btn-ver-pedido" onclick="showToast('Detalle del pedido #${p.id}')">Ver detalle</button>
                </div>
              </div>`;
          }).join('');

      container.innerHTML = `
        <div class="sidebar">
          <div class="perfil-mini">
            <div class="avatar-grande">${inicial}</div>
            <div class="perfil-mini-info">
              <strong>${usuario.nombre}</strong>
              <span>${usuario.email}</span>
            </div>
          </div>
          <button class="nav-item active" onclick="cambiarTab('perfil',this)"><span class="icon">${uiIcon('user')}</span> Mi perfil</button>
          <button class="nav-item" onclick="cambiarTab('pedidos',this)"><span class="icon">${uiIcon('package')}</span> Mis pedidos</button>
          <button class="nav-item" onclick="cambiarTab('seguridad',this)"><span class="icon">${uiIcon('lock')}</span> Seguridad</button>
          ${usuario.rol === 'artesano' ? `
          <hr class="sidebar-divider">
          <a href="artesano_dashboard.html" class="nav-item" style="background:var(--terracota);color:#fff;text-decoration:none;font-weight:700;">
            <span class="icon">${uiIcon('pottery')}</span> Panel Artesano
          </a>` : ''}
          <hr class="sidebar-divider">
          <button class="btn-cerrar-sesion" onclick="cerrarSesion()"><span>${uiIcon('logout')}</span> Cerrar sesión</button>
        </div>

        <div class="content-area">

          <!-- PERFIL -->
          <div class="tab-panel active" id="tab-perfil">
            <div class="card">
              <div class="card-titulo">Información personal</div>
              <div class="card-sub">Actualiza tu nombre, correo y teléfono.</div>
              <div id="toast-perfil" class="toast-inline"></div>
              <div class="form-grid col-2">
                <div class="form-group">
                  <label>Nombre completo</label>
                  <input type="text" id="p-nombre" value="${usuario.nombre}" />
                </div>
                <div class="form-group">
                  <label>Correo electrónico</label>
                  <input type="email" id="p-email" value="${usuario.email}" />
                  <span class="input-hint">Se usará para iniciar sesión.</span>
                </div>
                <div class="form-group">
                  <label>Teléfono</label>
                  <input type="tel" id="p-tel" value="${usuario.telefono || ''}" placeholder="(000) 000-0000" />
                </div>
                <div class="form-group">
                  <label>Miembro desde</label>
                  <input type="text" value="${fechaRegistro}" disabled />
                </div>
              </div>
              <div class="form-actions">
                <button class="btn-cancelar" onclick="resetPerfil()">Cancelar</button>
                <button class="btn-guardar" onclick="guardarPerfil()">Guardar cambios</button>
              </div>
            </div>

            <div class="card">
              <div class="card-titulo">Dirección de envío predeterminada</div>
              <div class="card-sub">Se usará al hacer un pedido.</div>
              <div class="form-grid col-2">
                <div class="form-group" style="grid-column:1/-1;">
                  <label>Calle y número</label>
                  <input type="text" id="d-calle" value="${usuario.direccion || ''}" placeholder="Ej. Macedonio Alcalá 123, Col. Centro" />
                </div>
                <div class="form-group">
                  <label>Ciudad</label>
                  <input type="text" id="d-ciudad" value="${usuario.ciudad || ''}" placeholder="Ej. Oaxaca de Juárez" />
                </div>
                <div class="form-group">
                  <label>Estado</label>
                  <input type="text" id="d-estado" value="${usuario.estado || ''}" placeholder="Ej. Oaxaca" />
                </div>
                <div class="form-group">
                  <label>Código Postal</label>
                  <input type="text" id="d-cp" value="${usuario.cp || ''}" placeholder="00000" maxlength="5" />
                </div>
              </div>
              <div class="form-actions">
                <button class="btn-guardar" onclick="guardarDireccion()">Guardar dirección</button>
              </div>
            </div>
          </div>

          <!-- PEDIDOS -->
          <div class="tab-panel" id="tab-pedidos">
            <div class="card">
              <div class="card-titulo">Mis pedidos</div>
              <div class="card-sub">Historial de todas tus compras en ArtesanosMX.</div>
            </div>
            <div class="pedidos-lista">${renderPedidos()}</div>
          </div>

          <!-- SEGURIDAD -->
          <div class="tab-panel" id="tab-seguridad">
            <div class="card">
              <div class="card-titulo">Cambiar contraseña</div>
              <div class="card-sub">Elige una contraseña segura de al menos 8 caracteres.</div>
              <div id="toast-pwd" class="toast-inline"></div>
              <div class="form-grid" style="max-width:420px;">
                <div class="form-group">
                  <label>Contraseña actual</label>
                  <input type="password" id="pwd-actual" placeholder="••••••••" />
                </div>
                <div class="form-group">
                  <label>Nueva contraseña</label>
                  <input type="password" id="pwd-nueva" placeholder="Mínimo 8 caracteres" />
                </div>
                <div class="form-group">
                  <label>Confirmar nueva contraseña</label>
                  <input type="password" id="pwd-confirmar" placeholder="Repite la nueva contraseña" />
                </div>
              </div>
              <div class="form-actions">
                <button class="btn-guardar" onclick="cambiarPassword()">Actualizar contraseña</button>
              </div>
            </div>

            <div class="card">
              <div class="card-titulo" style="color:var(--terracota);">Zona de peligro</div>
              <div class="card-sub">Esta acción es permanente y no se puede deshacer.</div>
              <button class="btn-cancelar" style="border-color:#f0c4a8;color:var(--terracota);" onclick="confirmarEliminarCuenta()">
                Eliminar mi cuenta
              </button>
            </div>
          </div>

        </div>`;
    }

    function cambiarTab(tab, btn) {
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      document.getElementById('tab-' + tab).classList.add('active');
      if (btn) btn.classList.add('active');
    }

    function toastInline(id, msg, ok) {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = msg;
      el.className = 'toast-inline ' + (ok ? 'ok' : 'error');
      el.style.display = 'block';
      setTimeout(() => { el.style.display = 'none'; }, 3500);
    }

    function guardarPerfil() {
      const nombre = document.getElementById('p-nombre').value.trim();
      const email  = document.getElementById('p-email').value.trim();
      const tel    = document.getElementById('p-tel').value.trim();
      if (!nombre || !email) { toastInline('toast-perfil','El nombre y el correo son obligatorios.',false); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toastInline('toast-perfil','Ingresa un correo válido.',false); return; }
      localStorage.setItem('usuario', JSON.stringify({ ...usuario, nombre, email, telefono: tel }));
      toastInline('toast-perfil','Cambios guardados correctamente.',true);
      showToast('Perfil actualizado');
    }

    function resetPerfil() {
      document.getElementById('p-nombre').value = usuario.nombre;
      document.getElementById('p-email').value  = usuario.email;
      document.getElementById('p-tel').value    = usuario.telefono || '';
    }

    function guardarDireccion() {
      const datos = {
        ...usuario,
        direccion: document.getElementById('d-calle').value.trim(),
        ciudad:    document.getElementById('d-ciudad').value.trim(),
        estado:    document.getElementById('d-estado').value.trim(),
        cp:        document.getElementById('d-cp').value.trim(),
      };
      localStorage.setItem('usuario', JSON.stringify(datos));
      showToast('Dirección guardada');
    }

    function cambiarPassword() {
      const actual    = document.getElementById('pwd-actual').value;
      const nueva     = document.getElementById('pwd-nueva').value;
      const confirmar = document.getElementById('pwd-confirmar').value;
      if (!actual || !nueva || !confirmar) { toastInline('toast-pwd','Completa todos los campos.',false); return; }
      if (nueva.length < 8) { toastInline('toast-pwd','Mínimo 8 caracteres.',false); return; }
      if (nueva !== confirmar) { toastInline('toast-pwd','Las contraseñas no coinciden.',false); return; }
      document.getElementById('pwd-actual').value    = '';
      document.getElementById('pwd-nueva').value     = '';
      document.getElementById('pwd-confirmar').value = '';
      toastInline('toast-pwd','Contraseña actualizada.',true);
    }

    function confirmarEliminarCuenta() {
      if (confirm('¿Eliminar tu cuenta? Esta acción no se puede deshacer.')) {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        localStorage.removeItem('pedidos_historial');
        window.location.href = '../index.html';
      }
    }
  
