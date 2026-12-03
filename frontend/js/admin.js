const API    = '/api/admin';
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    const token   = localStorage.getItem('token');
    const main    = document.getElementById('main-content');

    if (!usuario || usuario.rol !== 'admin') {
      main.innerHTML = `
        <div class="no-acceso">
          <div class="no-acceso-symbol">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"></rect><path d="M8 10V7a4 4 0 0 1 8 0v3"></path></svg>
          </div>
          <h2>Acceso exclusivo para administradores</h2>
          <p>No tienes permisos para ver esta sección.</p>
          <a href="cuenta.html" class="btn-back">Volver</a>
        </div>`;
    } else {
      document.getElementById('admin-nombre').textContent = usuario.nombre;
      construirPanel();
    }

    // ── PANEL ──
    function construirPanel() {
      main.innerHTML = `
        <div class="page-container" style="flex:1;">
          <div class="sidebar">
            <div class="sidebar-label">General</div>
            <a class="nav-item" href="monitor.html"><span class="nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18"></path><path d="m19 9-5 5-4-4-5 5"></path></svg></span> Dashboard</a>
            <button class="nav-item active" onclick="cambiarTab('resumen',this)"><span class="nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect></svg></span> Resumen</button>
            <div class="sidebar-label">Gestión</div>
            <button class="nav-item" onclick="cambiarTab('pendientes',this)">
              <span class="nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg></span> Pendientes
              <span class="nav-badge" id="badge-pendientes">0</span>
            </button>
            <button class="nav-item" onclick="cambiarTab('artesanos',this)"><span class="nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21h8M9 21l1-7a4 4 0 0 1-3-4c0-3 2-6 5-7 3 1 5 4 5 7a4 4 0 0 1-3 4l1 7"></path><path d="M9 10h6"></path></svg></span> Artesanos</button>
            <button class="nav-item" onclick="cambiarTab('usuarios',this)"><span class="nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"></circle><path d="M3 20a6 6 0 0 1 12 0"></path><circle cx="17" cy="9" r="2"></circle><path d="M17 14a4 4 0 0 1 4 4"></path></svg></span> Usuarios</button>
            <button class="nav-item" onclick="cambiarTab('productos',this)"><span class="nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l9-4 9 4-9 4-9-4z"></path><path d="M3 7v10l9 4 9-4V7M12 11v10"></path></svg></span> Productos</button>
          </div>

          <div class="content">

            <!-- RESUMEN -->
            <div class="tab-panel active" id="tab-resumen">
              <div class="stats-grid" id="stats-grid">
                ${['—','—','—','—'].map((n,i) => `<div class="stat-card ${['neutral','ok','alerta','neutral'][i]}"><span class="num">${n}</span><span class="lbl">${['Total usuarios','Artesanos activos','Pendientes','Clientes'][i]}</span></div>`).join('')}
              </div>
              <div class="card">
                <div class="card-header"><div><div class="card-titulo">Artesanos pendientes</div><div class="card-sub">Aprueba o rechaza cada solicitud.</div></div></div>
                <div id="resumen-pendientes"></div>
              </div>
            </div>

            <!-- PENDIENTES -->
            <div class="tab-panel" id="tab-pendientes">
              <div class="card">
                <div class="card-header"><div><div class="card-titulo">Solicitudes de artesanos</div><div class="card-sub">Usuarios registrados como artesanos esperando aprobación.</div></div></div>
                <div id="pendientes-lista"></div>
              </div>
            </div>

            <!-- ARTESANOS -->
            <div class="tab-panel" id="tab-artesanos">
              <div class="card">
                <div class="card-header">
                  <div><div class="card-titulo">Artesanos</div><div class="card-sub">CRUD completo de artesanos.</div></div>
                  <div class="card-actions">
                    <input class="input-buscar" placeholder="Buscar..." oninput="filtrarTabla('tbl-artesanos',this.value)" />
                    <select class="select-filtro" onchange="filtrarEstado('tbl-artesanos',this.value)">
                      <option value="">Todos</option>
                      <option value="activo">Activos</option>
                      <option value="pendiente">Pendientes</option>
                      <option value="desactivado">Desactivados</option>
                    </select>
                    <button class="btn-primary" onclick="abrirModalArtesano()">+ Nuevo</button>
                  </div>
                </div>
                <div id="tbl-artesanos-container"></div>
              </div>
            </div>

            <!-- USUARIOS -->
            <div class="tab-panel" id="tab-usuarios">
              <div class="card">
                <div class="card-header">
                  <div><div class="card-titulo">Usuarios</div><div class="card-sub">Gestión de todos los usuarios de la plataforma.</div></div>
                  <div class="card-actions">
                    <input class="input-buscar" placeholder="Buscar..." oninput="filtrarTabla('tbl-usuarios',this.value)" />
                    <select class="select-filtro" onchange="filtrarEstado('tbl-usuarios',this.value)">
                      <option value="">Todos</option>
                      <option value="activo">Activos</option>
                      <option value="pendiente">Pendientes</option>
                      <option value="desactivado">Desactivados</option>
                    </select>
                    <button class="btn-primary" onclick="abrirModalUsuario()">+ Nuevo</button>
                  </div>
                </div>
                <div id="tbl-usuarios-container"></div>
              </div>
            </div>

            <!-- PRODUCTOS -->
            <div class="tab-panel" id="tab-productos">
              <div class="card">
                <div class="card-header">
                  <div><div class="card-titulo">Productos</div><div class="card-sub">Todos los productos publicados en la plataforma.</div></div>
                  <input class="input-buscar" placeholder="Buscar..." oninput="filtrarTabla('tbl-productos',this.value)" />
                </div>
                <div id="tbl-productos-container"></div>
              </div>
            </div>

          </div>
        </div>`;

      cargarTodo();
    }

    // ── HELPERS ──
    function showToast(msg, ok = true) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.style.background = ok ? 'var(--verde)' : 'var(--terracota)';
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 2800);
    }

    function toastModal(id, msg) {
      const el = document.getElementById(id);
      el.textContent = msg;
      el.className = 'toast-modal error';
      el.style.display = 'block';
    }

    function formatFecha(f) {
      if (!f) return '—';
      return new Date(f).toLocaleDateString('es-MX', { year:'numeric', month:'short', day:'numeric' });
    }

    function badgeEstado(e) {
      const map = { activo:'badge-activo', pendiente:'badge-pendiente', desactivado:'badge-desactivado' };
      const lbl = { activo:'Activo', pendiente:'Pendiente', desactivado:'Desactivado' };
      return `<span class="badge ${map[e]||''}">${lbl[e]||e}</span>`;
    }

    function badgeRol(r) {
      const map = { admin:'badge-admin', cliente:'badge-cliente', artesano:'badge-artesano' };
      return `<span class="badge ${map[r]||''}">${r}</span>`;
    }

    async function apiFetch(url, opts = {}) {
      const res = await fetch('/api/admin' + url, {
        ...opts,
        headers: { 'Content-Type':'application/json', 'Authorization':`Bearer ${token}`, ...(opts.headers||{}) },
      });
      return res.json();
    }

    function cambiarTab(tab, btn) {
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      document.getElementById('tab-' + tab).classList.add('active');
      if (btn) btn.classList.add('active');
    }

    function filtrarTabla(id, texto) {
      document.querySelectorAll(`#${id}-container tbody tr`).forEach(tr => {
        tr.style.display = tr.textContent.toLowerCase().includes(texto.toLowerCase()) ? '' : 'none';
      });
    }

    function filtrarEstado(id, estado) {
      document.querySelectorAll(`#${id}-container tbody tr`).forEach(tr => {
        tr.style.display = (!estado || tr.dataset.estado === estado) ? '' : 'none';
      });
    }

    // ── CARGA ──
    async function cargarTodo() {
      await Promise.all([cargarStats(), cargarArtesanos(), cargarUsuarios(), cargarProductos()]);
    }

    async function cargarStats() {
      try {
        const d = await apiFetch('/stats');
        document.getElementById('stats-grid').innerHTML = `
          <div class="stat-card neutral"><span class="num">${d.total_usuarios||0}</span><span class="lbl">Total usuarios</span></div>
          <div class="stat-card ok"><span class="num">${d.artesanos_activos||0}</span><span class="lbl">Artesanos activos</span></div>
          <div class="stat-card alerta"><span class="num">${d.pendientes||0}</span><span class="lbl">Pendientes</span></div>
          <div class="stat-card neutral"><span class="num">${d.total_clientes||0}</span><span class="lbl">Clientes</span></div>`;
        const b = document.getElementById('badge-pendientes');
        if (b) b.textContent = d.pendientes || 0;
      } catch(e) {}
    }

    // ── ARTESANOS ──
    let artesanosData = [];
    async function cargarArtesanos() {
      try {
        artesanosData = await apiFetch('/artesanos');
        renderArtesanos();
        renderPendientes(artesanosData.filter(a => a.estado === 'pendiente'));
      } catch(e) {}
    }

    function renderArtesanos() {
      const c = document.getElementById('tbl-artesanos-container');
      if (!c) return;
      if (!artesanosData.length) { c.innerHTML = `<div class="empty"><span class="empty-symbol"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M5 21a7 7 0 0 1 14 0"></path></svg></span>No hay artesanos.</div>`; return; }
      c.innerHTML = `
        <table id="tbl-artesanos"><thead>
          <tr><th>Artesano</th><th>Región</th><th>Productos</th><th>Estado</th><th>Registro</th><th>Acciones</th></tr>
        </thead><tbody>
          ${artesanosData.map(a => `
            <tr data-estado="${a.estado}">
              <td><div class="user-cell">
                <div class="user-avatar" style="color:var(--terracota);">${a.nombre.charAt(0).toUpperCase()}</div>
                <div><strong style="font-size:0.88rem;">${a.nombre}</strong><br>
                <span style="font-size:0.75rem;color:var(--text-light);">${a.email}</span></div>
              </div></td>
              <td style="font-size:0.82rem;">${a.region||'—'}</td>
              <td style="font-weight:700;color:var(--terracota);">${a.total_productos||0}</td>
              <td>${badgeEstado(a.estado)}</td>
              <td style="font-size:0.78rem;color:var(--text-light);">${formatFecha(a.fecha_registro)}</td>
              <td><div class="acciones">
                ${a.estado==='pendiente'   ? `<button class="btn-accion btn-aprobar"    onclick="cambiarEstadoUsuario(${a.id_usuario},'activo')">Aprobar</button>` : ''}
                ${a.estado==='activo'      ? `<button class="btn-accion btn-desactivar" onclick="cambiarEstadoUsuario(${a.id_usuario},'desactivado')">Desactivar</button>` : ''}
                ${a.estado==='desactivado' ? `<button class="btn-accion btn-reactivar"  onclick="cambiarEstadoUsuario(${a.id_usuario},'activo')">Reactivar</button>` : ''}
                <button class="btn-accion btn-editar"   onclick="abrirModalArtesano(${a.id_artesano})">Editar</button>
                <button class="btn-accion btn-eliminar" onclick="eliminarArtesano(${a.id_artesano},'${a.nombre}')">Eliminar</button>
              </div></td>
            </tr>`).join('')}
        </tbody></table>`;
    }

    function renderPendientes(pendientes) {
      ['resumen-pendientes','pendientes-lista'].forEach(id => {
        const c = document.getElementById(id);
        if (!c) return;
        if (!pendientes.length) { c.innerHTML = `<div class="empty"><span class="empty-symbol"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M8 12l2.5 2.5L16 9"></path></svg></span>No hay solicitudes pendientes.</div>`; return; }
        c.innerHTML = `<div style="display:flex;flex-direction:column;gap:0.8rem;">
          ${pendientes.map(a => `
            <div class="pendiente-card">
              <div class="pendiente-avatar">${a.nombre.charAt(0).toUpperCase()}</div>
              <div class="pendiente-info">
                <strong>${a.nombre}</strong>
                <p>${a.email}</p>
                <div class="pendiente-fecha">Solicitud: ${formatFecha(a.fecha_registro)}</div>
              </div>
              <div class="acciones">
                <button class="btn-accion btn-aprobar"  onclick="cambiarEstadoUsuario(${a.id_usuario},'activo')">Aprobar</button>
                <button class="btn-accion btn-rechazar" onclick="cambiarEstadoUsuario(${a.id_usuario},'desactivado')">Rechazar</button>
              </div>
            </div>`).join('')}
        </div>`;
      });
    }

    // Modal artesano
    let editArtesanoId = null;
    function abrirModalArtesano(id = null) {
      editArtesanoId = id;
      document.getElementById('modal-artesano-titulo').textContent = id ? 'Editar artesano' : 'Nuevo artesano';
      document.getElementById('toast-modal-artesano').style.display = 'none';
      document.getElementById('a-password-group').style.opacity = id ? '0.6' : '1';

      if (id) {
        const a = artesanosData.find(x => x.id_artesano === id);
        if (a) {
          document.getElementById('a-id').value          = a.id_artesano;
          document.getElementById('a-nombre').value      = a.nombre;
          document.getElementById('a-email').value       = a.email;
          document.getElementById('a-password').value    = '';
          document.getElementById('a-region').value      = a.region || '';
          document.getElementById('a-estado').value      = a.estado || 'activo';
          document.getElementById('a-descripcion').value = a.descripcion || '';
        }
      } else {
        ['a-id','a-nombre','a-email','a-password','a-descripcion'].forEach(i => document.getElementById(i).value = '');
        document.getElementById('a-region').value = '';
        document.getElementById('a-estado').value = 'activo';
      }
      document.getElementById('modal-artesano').classList.add('open');
    }

    async function guardarArtesano() {
      const id          = document.getElementById('a-id').value;
      const nombre      = document.getElementById('a-nombre').value.trim();
      const email       = document.getElementById('a-email').value.trim();
      const password    = document.getElementById('a-password').value;
      const region      = document.getElementById('a-region').value;
      const estado      = document.getElementById('a-estado').value;
      const descripcion = document.getElementById('a-descripcion').value.trim();

      if (!nombre || !email) { toastModal('toast-modal-artesano','Nombre y correo son obligatorios.'); return; }
      if (!id && !password)  { toastModal('toast-modal-artesano','La contraseña es obligatoria al crear.'); return; }

      try {
        let data;
        if (id) {
          data = await apiFetch(`/artesanos/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ nombre, email, descripcion, region, estado }),
          });
        } else {
          data = await apiFetch('/artesanos', {
            method: 'POST',
            body: JSON.stringify({ nombre, email, password, descripcion, region }),
          });
        }
        if (data.error) { toastModal('toast-modal-artesano', data.error); return; }
        cerrarModal('modal-artesano');
        showToast(id ? 'Artesano actualizado' : 'Artesano creado');
        await cargarArtesanos();
        await cargarStats();
      } catch(e) { toastModal('toast-modal-artesano','Error de conexión.'); }
    }

    async function eliminarArtesano(id, nombre) {
      if (!confirm(`¿Eliminar al artesano "${nombre}"? Se eliminará su cuenta y todos sus datos.`)) return;
      try {
        await apiFetch(`/artesanos/${id}`, { method: 'DELETE' });
        showToast(`"${nombre}" eliminado`);
        await cargarArtesanos();
        await cargarStats();
      } catch(e) { showToast('Error al eliminar', false); }
    }

    // ── USUARIOS ──
    let usuariosData = [];
    async function cargarUsuarios() {
      try {
        usuariosData = await apiFetch('/usuarios');
        renderUsuarios();
      } catch(e) {}
    }

    function renderUsuarios() {
      const c = document.getElementById('tbl-usuarios-container');
      if (!c) return;
      if (!usuariosData.length) { c.innerHTML = `<div class="empty"><span class="empty-symbol"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"></circle><path d="M3 20a6 6 0 0 1 12 0"></path><circle cx="17" cy="9" r="2"></circle><path d="M17 14a4 4 0 0 1 4 4"></path></svg></span>No hay usuarios.</div>`; return; }
      c.innerHTML = `
        <table id="tbl-usuarios"><thead>
          <tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Registro</th><th>Acciones</th></tr>
        </thead><tbody>
          ${usuariosData.map(u => `
            <tr data-estado="${u.estado}">
              <td><div class="user-cell">
                <div class="user-avatar">${u.nombre.charAt(0).toUpperCase()}</div>
                <div><strong style="font-size:0.88rem;">${u.nombre}</strong><br>
                <span style="font-size:0.75rem;color:var(--text-light);">${u.email}</span></div>
              </div></td>
              <td>${badgeRol(u.rol)}</td>
              <td>${badgeEstado(u.estado)}</td>
              <td style="font-size:0.78rem;color:var(--text-light);">${formatFecha(u.fecha_registro)}</td>
              <td><div class="acciones">
                ${u.estado==='activo'      ? `<button class="btn-accion btn-desactivar" onclick="cambiarEstadoUsuario(${u.id_usuario},'desactivado')">Desactivar</button>` : ''}
                ${u.estado==='desactivado' ? `<button class="btn-accion btn-reactivar"  onclick="cambiarEstadoUsuario(${u.id_usuario},'activo')">Reactivar</button>` : ''}
                ${u.estado==='pendiente'   ? `<button class="btn-accion btn-aprobar"    onclick="cambiarEstadoUsuario(${u.id_usuario},'activo')">Aprobar</button>` : ''}
                <button class="btn-accion btn-editar"   onclick="abrirModalUsuario(${u.id_usuario})">Editar</button>
                ${u.rol !== 'admin' ? `<button class="btn-accion btn-eliminar" onclick="eliminarUsuario(${u.id_usuario},'${u.nombre}')">Eliminar</button>` : ''}
              </div></td>
            </tr>`).join('')}
        </tbody></table>`;
    }

    let editUsuarioId = null;
    function abrirModalUsuario(id = null) {
      editUsuarioId = id;
      document.getElementById('modal-usuario-titulo').textContent = id ? 'Editar usuario' : 'Nuevo usuario';
      document.getElementById('toast-modal-usuario').style.display = 'none';
      const pwdGroup = document.getElementById('u-password-group');

      if (id) {
        const u = usuariosData.find(x => x.id_usuario === id);
        if (u) {
          document.getElementById('u-id').value     = u.id_usuario;
          document.getElementById('u-nombre').value = u.nombre;
          document.getElementById('u-email').value  = u.email;
          document.getElementById('u-password').value = '';
          document.getElementById('u-rol').value    = u.rol;
          document.getElementById('u-estado').value = u.estado;
          pwdGroup.style.display = 'none'; // No cambiar contraseña al editar
        }
      } else {
        ['u-id','u-nombre','u-email','u-password'].forEach(i => document.getElementById(i).value = '');
        document.getElementById('u-rol').value    = 'cliente';
        document.getElementById('u-estado').value = 'activo';
        pwdGroup.style.display = 'flex';
      }
      document.getElementById('modal-usuario').classList.add('open');
    }

    async function guardarUsuario() {
      const id      = document.getElementById('u-id').value;
      const nombre  = document.getElementById('u-nombre').value.trim();
      const email   = document.getElementById('u-email').value.trim();
      const password= document.getElementById('u-password').value;
      const rol     = document.getElementById('u-rol').value;
      const estado  = document.getElementById('u-estado').value;

      if (!nombre || !email || !rol) { toastModal('toast-modal-usuario','Nombre, correo y rol son obligatorios.'); return; }
      if (!id && !password) { toastModal('toast-modal-usuario','La contraseña es obligatoria al crear.'); return; }

      try {
        let data;
        if (id) {
          data = await apiFetch(`/usuarios/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ nombre, email, rol, estado }),
          });
        } else {
          data = await apiFetch('/usuarios', {
            method: 'POST',
            body: JSON.stringify({ nombre, email, password, rol, estado }),
          });
        }
        if (data.error) { toastModal('toast-modal-usuario', data.error); return; }
        cerrarModal('modal-usuario');
        showToast(id ? 'Usuario actualizado' : 'Usuario creado');
        await cargarUsuarios();
        await cargarStats();
      } catch(e) { toastModal('toast-modal-usuario','Error de conexión.'); }
    }

    async function eliminarUsuario(id, nombre) {
      if (!confirm(`¿Eliminar a "${nombre}"? Esta acción no se puede deshacer.`)) return;
      try {
        await apiFetch(`/usuarios/${id}`, { method: 'DELETE' });
        showToast(`"${nombre}" eliminado`);
        await cargarUsuarios();
        await cargarStats();
      } catch(e) { showToast('Error al eliminar', false); }
    }

    async function cambiarEstadoUsuario(id, estado) {
      try {
        const data = await apiFetch(`/usuarios/${id}/estado`, {
          method: 'PATCH',
          body: JSON.stringify({ estado }),
        });
        if (data.error) { showToast(data.error, false); return; }
        showToast(`Usuario ${estado === 'activo' ? 'aprobado' : estado}`);
        await cargarTodo();
      } catch(e) { showToast('Error de conexión', false); }
    }

    // ── PRODUCTOS ──
    async function cargarProductos() {
      try {
        const productos = await apiFetch('/productos');
        const c = document.getElementById('tbl-productos-container');
        if (!c) return;
        if (!productos.length) { c.innerHTML = `<div class="empty"><span class="empty-symbol"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l9-4 9 4-9 4-9-4z"></path><path d="M3 7v10l9 4 9-4V7M12 11v10"></path></svg></span>No hay productos.</div>`; return; }
        c.innerHTML = `
          <table id="tbl-productos"><thead>
            <tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Acciones</th></tr>
          </thead><tbody>
            ${productos.map(p => `
              <tr>
                <td><strong style="font-size:0.88rem;">${p.nombre}</strong><br>
                  <span style="font-size:0.75rem;color:var(--text-light);">${(p.descripcion||'').substring(0,50)}…</span>
                </td>
                <td><span class="badge badge-artesano">${p.categoria||'—'}</span></td>
                <td style="font-weight:700;color:var(--terracota);">$${Number(p.precio).toLocaleString('es-MX')}</td>
                <td><button class="btn-accion btn-eliminar" onclick="eliminarProducto(${p.id_producto},'${p.nombre}')">Eliminar</button></td>
              </tr>`).join('')}
          </tbody></table>`;
      } catch(e) {}
    }

    async function eliminarProducto(id, nombre) {
      if (!confirm(`¿Eliminar "${nombre}"?`)) return;
      try {
        await apiFetch(`/productos/${id}`, { method: 'DELETE' });
        showToast(`"${nombre}" eliminado`);
        await cargarProductos();
      } catch(e) { showToast('Error al eliminar', false); }
    }

    // ── MODAL ──
    function cerrarModal(id) {
      document.getElementById(id).classList.remove('open');
    }

    document.querySelectorAll('.modal-overlay').forEach(m => {
      m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
    });

    function cerrarSesion() {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '../index.html';
    }
  
