let rolSeleccionado = 'cliente';

    function cambiarTab(tab) {
      document.querySelectorAll('.tab').forEach((t, i) => {
        t.classList.toggle('active', (tab === 'login' && i === 0) || (tab === 'register' && i === 1));
      });
      document.getElementById('panel-login').classList.toggle('active', tab === 'login');
      document.getElementById('panel-register').classList.toggle('active', tab === 'register');
    }

    function seleccionarRol(rol) {
      rolSeleccionado = rol;
      document.getElementById('rol-cliente').classList.toggle('selected', rol === 'cliente');
      document.getElementById('rol-artesano').classList.toggle('selected', rol === 'artesano');
      document.getElementById('aviso-artesano').style.display = rol === 'artesano' ? 'block' : 'none';
    }

    function mostrarMensaje(id, texto, tipo) {
      const el = document.getElementById(id);
      el.textContent = texto;
      el.className = `mensaje ${tipo}`;
      el.style.display = 'block';
    }

    function togglePassword(inputId, buttonId) {
      const input = document.getElementById(inputId);
      const button = document.getElementById(buttonId);
      const mostrar = input.type === 'password';

      input.type = mostrar ? 'text' : 'password';
      button.textContent = mostrar ? 'Ocultar' : 'Ver';
      button.setAttribute('aria-label', mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña');
      button.setAttribute('aria-pressed', mostrar ? 'true' : 'false');
    }

    async function login() {
      const email    = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const btn      = document.getElementById('btn-login');

      if (!email || !password) {
        mostrarMensaje('msg-login', 'Por favor llena todos los campos', 'error');
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Ingresando...';

      try {
        const res  = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (!res.ok) {
          // Mensaje específico para pendiente o desactivado
          const tipo = data.estado === 'pendiente' ? 'pendiente' : 'error';
          mostrarMensaje('msg-login', data.error, tipo);
          return;
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('usuario', JSON.stringify(data.usuario));

        // Redirigir según rol
        mostrarMensaje('msg-login', '¡Bienvenido! Redirigiendo...', 'exito');
        setTimeout(() => {
          if (data.usuario.rol === 'admin') {
            window.location.href = 'admin.html';
          } else {
            window.location.href = '../index.html';
          }
        }, 900);

      } catch(e) {
        mostrarMensaje('msg-login', 'No se pudo conectar con el servidor', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Iniciar sesión';
      }
    }

    async function register() {
      const nombre   = document.getElementById('reg-nombre').value.trim();
      const email    = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      const btn      = document.getElementById('btn-register');

      if (!nombre || !email || !password) {
        mostrarMensaje('msg-register', 'Por favor llena todos los campos', 'error');
        return;
      }
      if (password.length < 6) {
        mostrarMensaje('msg-register', 'La contraseña debe tener al menos 6 caracteres', 'error');
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Creando cuenta...';

      try {
        const res  = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre, email, password, rol: rolSeleccionado }),
        });
        const data = await res.json();

        if (!res.ok) {
          mostrarMensaje('msg-register', data.error, 'error');
          return;
        }

        // Artesano pendiente — mostrar confirmación especial
        if (data.pendiente) {
          document.getElementById('form-register-fields').style.display = 'none';
          document.getElementById('pendiente-email').textContent = email;
          document.getElementById('pendiente-confirmacion').style.display = 'block';
          return;
        }

        // Cliente — guardar sesión y redirigir
        localStorage.setItem('token', data.token);
        localStorage.setItem('usuario', JSON.stringify(data.usuario));
        mostrarMensaje('msg-register', '¡Cuenta creada! Redirigiendo...', 'exito');
        setTimeout(() => { window.location.href = '../index.html'; }, 900);

      } catch(e) {
        mostrarMensaje('msg-register', 'No se pudo conectar con el servidor', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Crear cuenta';
      }
    }
  
