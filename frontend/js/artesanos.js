const avatares = ['🏺','🧵','🪡','🪘','🌺','🎨','🪆','🧶'];
    let todosLosArtesanos = [];

    // ── NAV DINÁMICO ──
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    const navSesion = document.getElementById('nav-sesion');
    const navChip = document.getElementById('nav-usuario-chip');

    // Actualizar contador del carrito
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    document.getElementById('carrito-count').textContent = carrito.reduce((a, i) => a + i.cantidad, 0);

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

    function añosEnRed(fecha) {
      const años = Math.floor((new Date() - new Date(fecha)) / (1000 * 60 * 60 * 24 * 365));
      return años < 1 ? 'Nuevo' : `${años} año${años > 1 ? 's' : ''}`;
    }

    async function cargarArtesanos() {
      const grid = document.getElementById('artesanosGrid');
      try {
        const res = await fetch('/api/artesanos');
        if (!res.ok) throw new Error();
        todosLosArtesanos = await res.json();
        renderArtesanos(todosLosArtesanos);
      } catch(e) {
        grid.innerHTML = '<div class="loading">No se pudo conectar con la API.</div>';
      }
    }

    function renderArtesanos(artesanos) {
      const grid = document.getElementById('artesanosGrid');
      const info = document.getElementById('results-info');
      info.innerHTML = `Mostrando <strong>${artesanos.length} artesano${artesanos.length !== 1 ? 's' : ''}</strong> en la red ArtesanosMX`;

      if (artesanos.length === 0) {
        grid.innerHTML = '<div class="sin-resultados"><span class="emoji">🔍</span>No se encontraron artesanos.</div>';
        return;
      }

      grid.innerHTML = artesanos.map((a, i) => `
        <div class="artesano-card">
          <div class="artesano-avatar">${avatares[i % avatares.length]}</div>
          <div class="artesano-body">
            <div class="artesano-nombre">${a.nombre}</div>
            <div class="artesano-ubicacion">📍 ${a.estado || 'Oaxaca, México'}</div>
            <div class="artesano-descripcion">${a.descripcion || 'Artesano comprometido con preservar las tradiciones y técnicas ancestrales de México.'}</div>
            <div class="artesano-stats">
              <div class="stat-item">
                <span class="stat-num">${a.total_productos}</span>
                <span class="stat-label">Productos</span>
              </div>
              <div class="stat-item">
                <span class="stat-num">⭐ 5.0</span>
                <span class="stat-label">Calificación</span>
              </div>
              <div class="stat-item">
                <span class="stat-num">${añosEnRed(a.fecha_registro)}</span>
                <span class="stat-label">En red</span>
              </div>
            </div>
            <div class="artesano-actions">
              <button class="btn-perfil">Ver perfil</button>
              <button class="btn-contactar" onclick="contactar('${a.email}')">Contactar</button>
            </div>
          </div>
        </div>
      `).join('');
    }

    function filtrar() {
      const busqueda = document.getElementById('buscador').value.toLowerCase();
      if (!busqueda) { renderArtesanos(todosLosArtesanos); return; }
      const filtrados = todosLosArtesanos.filter(a =>
        a.nombre.toLowerCase().includes(busqueda) ||
        (a.estado && a.estado.toLowerCase().includes(busqueda)) ||
        (a.descripcion && a.descripcion.toLowerCase().includes(busqueda))
      );
      renderArtesanos(filtrados);
    }

    function contactar(email) {
      if (!usuario) {
        alert('Debes iniciar sesión para contactar a un artesano');
        window.location.href = 'auth.html';
        return;
      }
      window.location.href = `mailto:${email}`;
    }

    cargarArtesanos();
  
