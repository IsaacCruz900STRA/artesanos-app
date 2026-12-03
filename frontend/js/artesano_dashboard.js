const usuario   = JSON.parse(localStorage.getItem('usuario'));
    const navSesion = document.getElementById('nav-sesion');
    const navChip   = document.getElementById('nav-usuario-chip');
    const container = document.getElementById('page-container');

    const emojis = { 'Textiles':'🧵','Cerámica':'🏺','Joyería':'💎','Mezcal':'🥃','Alimentos':'🌶️','Madera':'🪆','Otro':'🎨' };
    const emojiDefault = '🎨';

    // ── Acceso solo artesanos ──
    if (!usuario || usuario.rol !== 'artesano') {
      if (!usuario) navSesion.innerHTML = `<a href="auth.html" style="background:var(--verde);color:#fff;border:none;padding:0.5rem 1.1rem;border-radius:6px;font-size:0.9rem;font-weight:600;text-decoration:none;">Iniciar sesión</a>`;
      container.innerHTML = `
        <div class="no-acceso">
          <span class="emoji">🔒</span>
          <h2>Acceso exclusivo para artesanos</h2>
          <p>Esta sección es solo para usuarios registrados como artesanos.</p>
          <a href="cuenta.html" class="btn-back">Volver a mi cuenta</a>
        </div>`;
    } else {

      // ── Nav ──
      const inicial      = usuario.nombre.charAt(0).toUpperCase();
      const primerNombre = usuario.nombre.split(' ')[0];
      navChip.innerHTML  = `
        <a href="cuenta.html" class="nav-usuario-chip" title="Mi cuenta">
          <div class="avatar">${inicial}</div>
          <span class="nombre">${primerNombre}</span>
        </a>`;
      navSesion.innerHTML = `<button class="nav-btn-cerrar" onclick="cerrarSesion()">Cerrar sesión</button>`;

      // ── Estado local ──
      let productos = JSON.parse(localStorage.getItem('artesano_productos')) || [];
      let pedidos   = JSON.parse(localStorage.getItem('artesano_pedidos'))   || generarPedidosDemo();

      function generarPedidosDemo() {
        return [
          { id:'PED-001', cliente:'María García', fecha:'10 mayo 2026', items:[{nombre:'Tapete de lana',cantidad:1,precio:1500}], estado:'nuevo' },
          { id:'PED-002', cliente:'Carlos Ruiz',  fecha:'8 mayo 2026',  items:[{nombre:'Jarra de barro',cantidad:2,precio:680}],   estado:'preparando' },
          { id:'PED-003', cliente:'Ana López',    fecha:'5 mayo 2026',  items:[{nombre:'Pulsera Huichol',cantidad:3,precio:95}],   estado:'enviado' },
        ];
      }

      // Stats
      const totalProductos = productos.length;
      const totalPedidos   = pedidos.length;
      const pedidosNuevos  = pedidos.filter(p => p.estado === 'nuevo').length;
      const ingresoTotal   = pedidos.reduce((a,p) => a + p.items.reduce((b,i) => b + i.precio * i.cantidad, 0), 0);

      container.innerHTML = `
        <div class="sidebar">
          <div class="perfil-mini">
            <div class="perfil-mini-top">
              <div class="avatar-grande">${inicial}</div>
              <div class="perfil-mini-info">
                <strong>${usuario.nombre}</strong>
                <span>${usuario.email}</span>
              </div>
            </div>
            <span class="panel-badge">🏺 Panel Artesano</span>
            <div class="sidebar-stats">
              <div class="sidebar-stat"><span class="num">${totalProductos}</span><span class="lbl">Productos</span></div>
              <div class="sidebar-stat"><span class="num">${pedidosNuevos}</span><span class="lbl">Nuevos pedidos</span></div>
            </div>
          </div>

          <button class="nav-item active" onclick="cambiarTab('resumen',this)"><span class="icon">📊</span> Resumen</button>
          <button class="nav-item" onclick="cambiarTab('productos',this)"><span class="icon">🏺</span> Mis productos</button>
          <button class="nav-item" onclick="cambiarTab('pedidos',this)"><span class="icon">📦</span> Pedidos recibidos</button>
          <button class="nav-item" onclick="cambiarTab('perfil',this)"><span class="icon">✏️</span> Mi perfil artesano</button>

          <hr class="sidebar-divider">
          <a href="cuenta.html" class="btn-volver"><span>←</span> Mi cuenta</a>
          <button class="btn-cerrar-sesion" onclick="cerrarSesion()"><span>🚪</span> Cerrar sesión</button>
        </div>

        <div class="content-area">

          <!-- RESUMEN -->
          <div class="tab-panel active" id="tab-resumen">
            <div class="stats-grid">
              <div class="stat-card"><span class="num">${totalProductos}</span><span class="lbl">Productos activos</span></div>
              <div class="stat-card"><span class="num">${totalPedidos}</span><span class="lbl">Pedidos totales</span></div>
              <div class="stat-card"><span class="num">${pedidosNuevos}</span><span class="lbl">Pedidos nuevos</span></div>
              <div class="stat-card"><span class="num">$${ingresoTotal.toLocaleString('es-MX')}</span><span class="lbl">Ingresos totales</span></div>
            </div>

            <div class="card">
              <div class="card-titulo">Bienvenido, ${primerNombre} 👋</div>
              <div class="card-sub">Desde aquí puedes gestionar tus productos y pedidos en ArtesanosMX.</div>
              <div style="display:flex;gap:0.8rem;flex-wrap:wrap;">
                <button class="btn-guardar" onclick="abrirModal()">+ Agregar producto</button>
                <button class="btn-verde" onclick="cambiarTab('pedidos', document.querySelectorAll('.nav-item')[2])">Ver pedidos nuevos</button>
              </div>
            </div>

            <div class="card">
              <div class="tabla-header">
                <h3>Últimos productos</h3>
                <button class="btn-secundario" onclick="cambiarTab('productos', document.querySelectorAll('.nav-item')[1])">Ver todos</button>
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
                  <div class="card-sub" style="margin-bottom:0;">Gestiona tu catálogo de artesanías.</div>
                </div>
                <button class="btn-guardar" onclick="abrirModal()">+ Agregar producto</button>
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
              <div class="card-sub">Esta información aparece en la sección de Artesanos del sitio.</div>
              <div id="toast-perfil" class="toast-inline"></div>
              <div class="form-grid col-2">
                <div class="form-group col-full">
                  <label>Nombre o taller artesanal</label>
                  <input type="text" id="pa-nombre" value="${usuario.nombre}" />
                </div>
                <div class="form-group col-full">
                  <label>Descripción / historia</label>
                  <textarea id="pa-descripcion" placeholder="Cuéntanos sobre tu trabajo, técnicas, tradición familiar...">${usuario.descripcion_artesano || ''}</textarea>
                </div>
                <div class="form-group">
                  <label>Estado / región</label>
                  <select id="pa-estado">
                    ${['Oaxaca','Chiapas','Guerrero','Puebla','Veracruz','Jalisco','Ciudad de México','Michoacán','Hidalgo','Yucatán'].map(e =>
                      `<option ${(usuario.estado_artesano||'Oaxaca')===e?'selected':''}>${e}</option>`
                    ).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label>Teléfono / WhatsApp</label>
                  <input type="tel" id="pa-tel" value="${usuario.telefono || ''}" placeholder="(000) 000-0000" />
                </div>
                <div class="form-group col-full">
                  <label>Especialidades (separadas por coma)</label>
                  <input type="text" id="pa-especialidades" value="${usuario.especialidades || ''}" placeholder="Ej. Textiles, Bordado en telar, Tintura natural" />
                </div>
              </div>
              <div class="form-actions">
                <button class="btn-guardar" onclick="guardarPerfilArtesano()">Guardar perfil</button>
              </div>
            </div>
          </div>

        </div>`;

      renderTablaProductos();
      renderTablaResumen();
      renderPedidos();

    } // fin else

    // ── TABS ──
    function cambiarTab(tab, btn) {
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      document.getElementById('tab-' + tab).classList.add('active');
      if (btn) btn.classList.add('active');
    }

    // ── TOAST ──
    function showToast(msg, ok = true) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.style.background = ok ? 'var(--verde)' : 'var(--terracota)';
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 2800);
    }

    function toastInline(id, msg, ok) {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = msg;
      el.className = 'toast-inline ' + (ok ? 'ok' : 'error');
      el.style.display = 'block';
      setTimeout(() => el.style.display = 'none', 3500);
    }

    function cerrarSesion() {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '../index.html';
    }

    // ── RENDER TABLA PRODUCTOS ──
    function renderTablaProductos() {
      const productos = JSON.parse(localStorage.getItem('artesano_productos')) || [];
      const c = document.getElementById('tabla-productos-container');
      if (!c) return;
      if (productos.length === 0) {
        c.innerHTML = `<div class="tabla-vacia"><span class="emoji">🏺</span>Aún no tienes productos.<br><small>Usa el botón "+ Agregar producto" para empezar.</small></div>`;
        return;
      }
      c.innerHTML = `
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
            ${productos.map(p => `
              <tr>
                <td>
                  <div class="prod-nombre-cell">
                    <div class="prod-emoji-cell">${emojis[p.categoria] || emojiDefault}</div>
                    <div>
                      <strong>${p.nombre}</strong>
                      <span>${p.descripcion.substring(0,40)}${p.descripcion.length>40?'…':''}</span>
                    </div>
                  </div>
                </td>
                <td class="precio-cell">$${Number(p.precio).toLocaleString('es-MX')}</td>
                <td><span class="cat-tag">${p.categoria || '—'}</span></td>
                <td>${p.stock ?? '—'}</td>
                <td>
                  <div class="acciones-cell">
                    <button class="btn-edit" onclick="editarProducto('${p.id}')">Editar</button>
                    <button class="btn-del"  onclick="eliminarProducto('${p.id}')">Eliminar</button>
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }

    function renderTablaResumen() {
      const productos = JSON.parse(localStorage.getItem('artesano_productos')) || [];
      const c = document.getElementById('tabla-resumen-productos');
      if (!c) return;
      const ultimos = productos.slice(-3).reverse();
      if (ultimos.length === 0) {
        c.innerHTML = `<p style="color:var(--text-light);font-size:0.85rem;">Aún no has agregado productos.</p>`;
        return;
      }
      c.innerHTML = `
        <table class="productos-tabla">
          <thead><tr><th>Producto</th><th>Precio</th><th>Categoría</th></tr></thead>
          <tbody>
            ${ultimos.map(p => `
              <tr>
                <td><div class="prod-nombre-cell">
                  <div class="prod-emoji-cell">${emojis[p.categoria] || emojiDefault}</div>
                  <strong>${p.nombre}</strong>
                </div></td>
                <td class="precio-cell">$${Number(p.precio).toLocaleString('es-MX')}</td>
                <td><span class="cat-tag">${p.categoria || '—'}</span></td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }

    // ── RENDER PEDIDOS ──
    function renderPedidos() {
      const pedidos = JSON.parse(localStorage.getItem('artesano_pedidos')) || generarPedidosDemo();
      const c = document.getElementById('pedidos-lista');
      if (!c) return;
      if (pedidos.length === 0) {
        c.innerHTML = `<div class="tabla-vacia card"><span class="emoji">📭</span>No tienes pedidos aún.</div>`;
        return;
      }
      const badgeMap = { nuevo:'badge-nuevo', preparando:'badge-preparando', enviado:'badge-enviado' };
      const labelMap = { nuevo:'Nuevo', preparando:'Preparando', enviado:'Enviado' };
      c.innerHTML = pedidos.map(p => {
        const total = p.items.reduce((a,i) => a + i.precio * i.cantidad, 0);
        return `
          <div class="pedido-card" id="pedido-${p.id}">
            <div class="pedido-header">
              <div>
                <div class="pedido-num">#${p.id}</div>
                <div class="pedido-fecha">${p.fecha}</div>
              </div>
              <span class="pedido-badge ${badgeMap[p.estado]||'badge-nuevo'}">${labelMap[p.estado]||'Nuevo'}</span>
            </div>
            <div class="pedido-body">
              <div class="pedido-info">
                <strong>Cliente: ${p.cliente}</strong>
                <p>${p.items.map(i => `${i.nombre} ×${i.cantidad}`).join(', ')}</p>
              </div>
              <span class="pedido-total">$${total.toLocaleString('es-MX')} MXN</span>
            </div>
            <div class="pedido-footer">
              <span>${p.items.length} producto${p.items.length>1?'s':''}</span>
              <select class="select-estado" onchange="actualizarEstadoPedido('${p.id}', this.value)">
                <option value="nuevo"      ${p.estado==='nuevo'?'selected':''}>Nuevo</option>
                <option value="preparando" ${p.estado==='preparando'?'selected':''}>Preparando</option>
                <option value="enviado"    ${p.estado==='enviado'?'selected':''}>Enviado</option>
              </select>
            </div>
          </div>`;
      }).join('');
    }

    function actualizarEstadoPedido(id, nuevoEstado) {
      const pedidos = JSON.parse(localStorage.getItem('artesano_pedidos')) || [];
      const p = pedidos.find(x => x.id === id);
      if (p) {
        p.estado = nuevoEstado;
        localStorage.setItem('artesano_pedidos', JSON.stringify(pedidos));
        renderPedidos();
        showToast('Estado actualizado');
      }
    }

    const API   = '/api';
    const token = localStorage.getItem('token');

    // ── MODAL PRODUCTO ──
    let editandoId = null;

    function abrirModal(id = null) {
      editandoId = id;
      document.getElementById('modal-titulo').textContent = id ? 'Editar producto' : 'Agregar producto';
      document.getElementById('toast-modal').style.display = 'none';
      limpiarImagen();

      if (id) {
        const productos = JSON.parse(localStorage.getItem('artesano_productos')) || [];
        const p = productos.find(x => x.id === id);
        if (p) {
          document.getElementById('m-id').value          = p.id;
          document.getElementById('m-nombre').value      = p.nombre;
          document.getElementById('m-descripcion').value = p.descripcion;
          document.getElementById('m-precio').value      = p.precio;
          document.getElementById('m-categoria').value   = p.categoria;
          document.getElementById('m-stock').value       = p.stock || '';
          document.getElementById('m-imagen-url').value  = p.imagen_url || '';
          // Mostrar imagen actual si existe
          if (p.imagen_url) {
            document.getElementById('preview-img').src = 'frontend/**/*.html' + p.imagen_url;
            document.getElementById('preview-img').style.display = 'block';
            document.getElementById('preview-placeholder').style.display = 'none';
            document.getElementById('upload-status').textContent = 'Imagen actual';
          }
        }
      } else {
        ['m-id','m-nombre','m-descripcion','m-precio'].forEach(i => document.getElementById(i).value = '');
        document.getElementById('m-categoria').value  = '';
        document.getElementById('m-stock').value      = '';
        document.getElementById('m-imagen-url').value = '';
      }
      document.getElementById('modal-overlay').classList.add('open');
    }

    function cerrarModal() {
      document.getElementById('modal-overlay').classList.remove('open');
      editandoId = null;
    }

    function previsualizarImagen(input) {
      if (!input.files || !input.files[0]) return;
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = e => {
        document.getElementById('preview-img').src = e.target.result;
        document.getElementById('preview-img').style.display = 'block';
        document.getElementById('preview-placeholder').style.display = 'none';
        document.getElementById('upload-status').textContent = file.name;
      };
      reader.readAsDataURL(file);
    }

    function limpiarImagen() {
      document.getElementById('m-imagen-file').value  = '';
      document.getElementById('m-imagen-url').value   = '';
      document.getElementById('preview-img').src      = '';
      document.getElementById('preview-img').style.display      = 'none';
      document.getElementById('preview-placeholder').style.display = 'flex';
      document.getElementById('upload-status').textContent = '';
    }

    async function subirImagen(file) {
      const formData = new FormData();
      formData.append('imagen', file);
      const res = await fetch(`${API}/upload/productos`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al subir imagen');
      return data.url;
    }

    async function guardarProducto() {
      const id          = document.getElementById('m-id').value;
      const nombre      = document.getElementById('m-nombre').value.trim();
      const descripcion = document.getElementById('m-descripcion').value.trim();
      const precio      = parseFloat(document.getElementById('m-precio').value);
      const categoria   = document.getElementById('m-categoria').value;
      const stock       = document.getElementById('m-stock').value;
      const fileInput   = document.getElementById('m-imagen-file');
      const btnGuardar  = document.getElementById('btn-guardar-producto');

      if (!nombre || !descripcion || !precio || !categoria) {
        toastInline('toast-modal', 'Completa los campos obligatorios.', false);
        return;
      }

      btnGuardar.disabled = true;
      btnGuardar.textContent = 'Guardando...';

      try {
        // Subir imagen si se seleccionó una nueva
        let imagen_url = document.getElementById('m-imagen-url').value || null;
        if (fileInput.files && fileInput.files[0]) {
          document.getElementById('upload-status').textContent = 'Subiendo imagen...';
          imagen_url = await subirImagen(fileInput.files[0]);
          document.getElementById('upload-status').textContent = '✓ Imagen subida';
        }

        const body = { nombre, descripcion, precio, categoria, stock: stock || null, imagen_url };
        const url  = id ? `${API}/productos/${id}` : `${API}/productos`;
        const method = id ? 'PUT' : 'POST';

        const res  = await fetch(url, {
          method,
          headers: { 'Content-Type':'application/json', 'Authorization':`Bearer ${token}` },
          body: JSON.stringify(body),
        });
        const data = await res.json();

        if (!res.ok) { toastInline('toast-modal', data.error || 'Error al guardar.', false); return; }

        // Sync localStorage
        let productos = JSON.parse(localStorage.getItem('artesano_productos')) || [];
        const prodId  = data.id_producto || id;
        if (id) {
          productos = productos.map(p => p.id == id ? { ...p, ...body, id: prodId } : p);
        } else {
          productos.push({ id: prodId, ...body, fecha: new Date().toLocaleDateString('es-MX') });
        }
        localStorage.setItem('artesano_productos', JSON.stringify(productos));

        cerrarModal();
        renderTablaProductos();
        renderTablaResumen();
        showToast(id ? '✓ Producto actualizado' : '✓ Producto agregado');
      } catch(e) {
        toastInline('toast-modal', e.message || 'Error de conexión.', false);
      } finally {
        btnGuardar.disabled = false;
        btnGuardar.textContent = 'Guardar producto';
      }
    }

    function editarProducto(id) { abrirModal(id); }

    function eliminarProducto(id) {
      if (!confirm('¿Eliminar este producto?')) return;
      let productos = JSON.parse(localStorage.getItem('artesano_productos')) || [];
      productos = productos.filter(p => p.id !== id);
      localStorage.setItem('artesano_productos', JSON.stringify(productos));
      renderTablaProductos();
      renderTablaResumen();
      showToast('Producto eliminado', false);
    }

    // ── PERFIL ARTESANO ──
    function guardarPerfilArtesano() {
      const actualizado = {
        ...usuario,
        nombre:               document.getElementById('pa-nombre').value.trim(),
        descripcion_artesano: document.getElementById('pa-descripcion').value.trim(),
        estado_artesano:      document.getElementById('pa-estado').value,
        telefono:             document.getElementById('pa-tel').value.trim(),
        especialidades:       document.getElementById('pa-especialidades').value.trim(),
      };
      localStorage.setItem('usuario', JSON.stringify(actualizado));
      toastInline('toast-perfil', '✓ Perfil guardado correctamente.', true);
      showToast('✓ Perfil artesano actualizado');
    }

    // Cerrar modal al hacer click fuera
    document.getElementById('modal-overlay').addEventListener('click', e => {
      if (e.target === document.getElementById('modal-overlay')) cerrarModal();
    });

    function generarPedidosDemo() {
      return [
        { id:'PED-001', cliente:'María García', fecha:'10 mayo 2026', items:[{nombre:'Tapete de lana',cantidad:1,precio:1500}], estado:'nuevo' },
        { id:'PED-002', cliente:'Carlos Ruiz',  fecha:'8 mayo 2026',  items:[{nombre:'Jarra de barro',cantidad:2,precio:680}],  estado:'preparando' },
        { id:'PED-003', cliente:'Ana López',    fecha:'5 mayo 2026',  items:[{nombre:'Pulsera Huichol',cantidad:3,precio:95}],  estado:'enviado' },
      ];
    }
  
